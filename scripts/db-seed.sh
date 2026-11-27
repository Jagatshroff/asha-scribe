#!/usr/bin/env bash
# Loads synthetic demonstration data (db/seed/demo.sql). Re-runnable.
# Demo accounts and passwords are listed in the README. Do not use them in a
# deployment that holds real data.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DB_NAME="${DB_NAME:-asha_scribe}"

as_postgres() {
  if [ "$(id -un)" = "postgres" ]; then
    "$@"
  elif [ "$(id -u)" = "0" ] && command -v runuser >/dev/null 2>&1; then
    runuser -u postgres -- "$@"
  else
    sudo -u postgres "$@"
  fi
}

as_postgres psql -v ON_ERROR_STOP=1 -q -d "$DB_NAME" -1 \
  -c "set role asha_owner" \
  -f "$ROOT/db/seed/demo.sql"

echo "Synthetic demo data loaded into $DB_NAME."
