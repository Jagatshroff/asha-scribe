#!/usr/bin/env bash
# Runs once, the first time the PostgreSQL container starts with an empty
# data volume. Creates the two roles, the database, the extensions schema,
# applies every migration as the owning role, and loads synthetic demo data.
set -euo pipefail

: "${DB_APP_PASSWORD:?DB_APP_PASSWORD must be set}"
DB_NAME="${APP_DB_NAME:-asha_scribe}"

psql -v ON_ERROR_STOP=1 -q --username "$POSTGRES_USER" --dbname postgres -v app_pw="$DB_APP_PASSWORD" <<'SQL'
create role asha_owner nologin bypassrls;
create role asha_app login nosuperuser nocreatedb nocreaterole nobypassrls password :'app_pw';
alter role asha_app set timezone = 'Asia/Kolkata';
SQL

psql -v ON_ERROR_STOP=1 -q --username "$POSTGRES_USER" --dbname postgres <<SQL
create database ${DB_NAME} owner asha_owner;
revoke connect on database ${DB_NAME} from public;
grant connect on database ${DB_NAME} to asha_app;
SQL

psql -v ON_ERROR_STOP=1 -q --username "$POSTGRES_USER" --dbname "$DB_NAME" <<'SQL'
alter schema public owner to asha_owner;
revoke create on schema public from public;
create schema extensions;
revoke create on schema extensions from public;
grant usage on schema extensions to asha_owner;
create extension pgcrypto with schema extensions;
create table schema_migrations (version text primary key, applied_at timestamptz not null default now());
alter table schema_migrations owner to asha_owner;
SQL

for file in /asha-db/migrations/*.sql; do
  version="$(basename "$file" .sql)"
  echo "apply $version"
  psql -v ON_ERROR_STOP=1 -q --username "$POSTGRES_USER" --dbname "$DB_NAME" -1 \
    -c "set role asha_owner" -f "$file" \
    -c "insert into schema_migrations (version) values ('${version}')"
done

# First administrator for a real deployment (no demo seed). The password is
# random and unknown: this person signs in with Clerk using this email, and
# the account is linked by that verified email on first sign-in.
if [ -n "${INITIAL_ADMIN_EMAIL:-}" ]; then
  psql -v ON_ERROR_STOP=1 -q --username "$POSTGRES_USER" --dbname "$DB_NAME" -1 -v email="$INITIAL_ADMIN_EMAIL" <<'SQL'
set role asha_owner;
set search_path = public, extensions;
insert into users (email, full_name, password_hash, role)
values (lower(btrim(:'email')), 'Administrator', crypt(encode(gen_random_bytes(32), 'hex'), gen_salt('bf')), 'admin')
on conflict (email) do update set role = 'admin', is_active = true;
SQL
  echo "Initial administrator created."
fi

if [ "${SEED_DEMO:-true}" = "true" ]; then
  psql -v ON_ERROR_STOP=1 -q --username "$POSTGRES_USER" --dbname "$DB_NAME" -1 \
    -c "set role asha_owner" -f /asha-db/seed/demo.sql
  echo "Synthetic demo data loaded."
fi
