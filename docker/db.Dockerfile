# PostgreSQL 16 with ASHA Scribe's roles, migrations and (optionally) demo
# data baked in. Used where the database cannot be given a mounted folder,
# such as a Render private service. Runs initdb.sh once, on an empty disk.
FROM postgres:16-bookworm
COPY docker/initdb.sh /docker-entrypoint-initdb.d/10-asha.sh
COPY db /asha-db
