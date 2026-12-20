#!/bin/sh
# Restore only into a newly created verification database; never overwrite one.
set -eu
cd "$(dirname "$0")/.."
env_file=${1:?Usage: verify-nexus-restore.sh /absolute/path/nexus.env /absolute/path/backup.dump}
backup_file=${2:?Provide a PostgreSQL custom-format archive}
test -f "$env_file"
test -s "$backup_file"
restore_db="nexus_restore_check_$(date -u +%Y%m%dT%H%M%SZ)"
docker compose --env-file "$env_file" -f docker-compose.nexus.yml exec -T postgres \
  sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" exec createdb -U "$POSTGRES_USER" "$1"' sh "$restore_db"
docker compose --env-file "$env_file" -f docker-compose.nexus.yml exec -T postgres \
  sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" exec pg_restore -U "$POSTGRES_USER" --exit-on-error --no-owner --dbname="$1"' sh "$restore_db" < "$backup_file"
docker compose --env-file "$env_file" -f docker-compose.nexus.yml exec -T postgres \
  sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" exec psql -U "$POSTGRES_USER" --dbname="$1" -v ON_ERROR_STOP=1 -c "SELECT count(*) AS user_count FROM users; SELECT count(*) AS order_count FROM top_ups;"' sh "$restore_db"
printf 'Restored into %s. Retained for reconciliation; no databases were deleted.\n' "$restore_db"
