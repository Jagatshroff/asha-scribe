#!/usr/bin/env bash
# Creates the ASHA Scribe database, its two roles, and applies migrations.
# Usage: scripts/db-setup.sh [--reset]
#   --reset  drops the database and roles first (local development only).
# Needs a local PostgreSQL 16 server and permission to run psql as the
# postgres superuser (sudo or root).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="$ROOT/.env.local"
DB_NAME="${DB_NAME:-asha_scribe}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"

as_postgres() {
  if [ "$(id -un)" = "postgres" ]; then
    "$@"
  elif [ "$(id -u)" = "0" ] && command -v runuser >/dev/null 2>&1; then
    runuser -u postgres -- "$@"
  else
    sudo -u postgres "$@"
  fi
}
psql_admin() { as_postgres psql -v ON_ERROR_STOP=1 -q "$@"; }

# Generate secrets once. .env.local is git-ignored.
if [ ! -f "$ENV_FILE" ]; then
  APP_PW="$(openssl rand -hex 24)"
  cat > "$ENV_FILE" <<EOF
DATABASE_URL=postgres://asha_app:${APP_PW}@${DB_HOST}:${DB_PORT}/${DB_NAME}
DB_APP_PASSWORD=${APP_PW}
SESSION_TTL_HOURS=12
EOF
  chmod 600 "$ENV_FILE"
  echo "Created $ENV_FILE with a new random database password."
fi
# shellcheck disable=SC1090
set -a; . "$ENV_FILE"; set +a

if [ "${1:-}" = "--reset" ]; then
  echo "Dropping database $DB_NAME and roles."
  psql_admin -d postgres -c "drop database if exists ${DB_NAME} with (force)"
  psql_admin -d postgres -c "drop role if exists asha_app"
  psql_admin -d postgres -c "drop role if exists asha_owner"
fi

psql_admin -d postgres -v app_pw="$DB_APP_PASSWORD" <<'SQL'
select 'create role asha_owner nologin bypassrls'
where not exists (select 1 from pg_roles where rolname = 'asha_owner') \gexec
select 'create role asha_app login nosuperuser nocreatedb nocreaterole nobypassrls'
where not exists (select 1 from pg_roles where rolname = 'asha_app') \gexec
alter role asha_app with password :'app_pw';
alter role asha_app set timezone = 'Asia/Kolkata';
SQL

if ! psql_admin -d postgres -tAc "select 1 from pg_database where datname = '${DB_NAME}'" | grep -q 1; then
  psql_admin -d postgres -c "create database ${DB_NAME} owner asha_owner"
fi
psql_admin -d postgres -c "revoke connect on database ${DB_NAME} from public"
psql_admin -d postgres -c "grant connect on database ${DB_NAME} to asha_app"

psql_admin -d "$DB_NAME" <<'SQL'
alter schema public owner to asha_owner;
revoke create on schema public from public;
create schema if not exists extensions;
revoke create on schema extensions from public;
grant usage on schema extensions to asha_owner;
create extension if not exists pgcrypto with schema extensions;
create table if not exists schema_migrations (
  version    text primary key,
  applied_at timestamptz not null default now()
);
alter table schema_migrations owner to asha_owner;
SQL

for file in "$ROOT"/db/migrations/*.sql; do
  version="$(basename "$file" .sql)"
  applied="$(psql_admin -d "$DB_NAME" -tAc "select 1 from schema_migrations where version = '${version}'")"
  if [ "$applied" = "1" ]; then
    echo "skip  $version (already applied)"
    continue
  fi
  echo "apply $version"
  # One transaction per migration, run as the owning role.
  as_postgres psql -v ON_ERROR_STOP=1 -q -d "$DB_NAME" -1 \
    -c "set role asha_owner" \
    -f "$file" \
    -c "insert into schema_migrations (version) values ('${version}')"
done

echo "Database $DB_NAME is ready."
