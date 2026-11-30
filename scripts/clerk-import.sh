#!/usr/bin/env bash
# Imports active users into Clerk and links them (db/migrations/005).
# Usage: scripts/clerk-import.sh [email LIKE pattern, default '%']
# Runs psql as the postgres superuser to read password hashes; run it on the
# database host only. Prints no hashes.
set -euo pipefail
# Node fetch honours HTTPS_PROXY only with this flag (Node >= 22.21).
export NODE_USE_ENV_PROXY="${NODE_USE_ENV_PROXY:-1}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DB_NAME="${DB_NAME:-asha_scribe}"
PATTERN="${1:-%}"
as_postgres() { if [ "$(id -u)" = "0" ]; then runuser -u postgres -- "$@"; else sudo -u postgres "$@"; fi; }
cd /tmp
as_postgres psql -d "$DB_NAME" -Atq -v ON_ERROR_STOP=1 -v pat="$PATTERN" <<'SQL' | node "$ROOT/scripts/clerk-import.mjs" > /tmp/clerk-links.$$.jsonl
-- Clerk test accounts (+clerk_test@) get Clerk's reserved test phone
-- numbers (+1 555 555 01xx), because this Clerk instance requires a phone.
select json_build_object('id', id, 'email', email, 'full_name', full_name, 'password_hash', password_hash,
         'phone', case when email like '%+clerk_test@%' then '+1555555' || lpad((100 + row_number() over (order by email))::text, 4, '0') end)
  from users where is_active and clerk_user_id is null and email like :'pat' and email not like 'deleted-%';
SQL
while read -r line; do
  id=$(node -pe "JSON.parse(process.argv[1]).id" "$line"); cid=$(node -pe "JSON.parse(process.argv[1]).clerk_user_id" "$line")
  as_postgres psql -d "$DB_NAME" -qc "update users set clerk_user_id = '$cid' where id = '$id' and clerk_user_id is null" >/dev/null
done < /tmp/clerk-links.$$.jsonl
echo "linked $(wc -l < /tmp/clerk-links.$$.jsonl) users"
rm -f /tmp/clerk-links.$$.jsonl
