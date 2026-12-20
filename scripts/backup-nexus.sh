#!/bin/sh
# Back up the independent Nexus PostgreSQL service; never prints credentials.
set -eu
umask 077
cd "$(dirname "$0")/.."
env_file=${1:?Usage: backup-nexus.sh /absolute/path/nexus.env}
test -f "$env_file"
mkdir -p backups
backup_file="$PWD/backups/nexus-$(date -u +%Y%m%dT%H%M%SZ).dump"
test ! -e "$backup_file"
partial_file="$backup_file.partial"
trap 'rm -f "$partial_file"' EXIT HUP INT TERM
docker compose --env-file "$env_file" -f docker-compose.nexus.yml exec -T postgres \
  sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" exec pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom' > "$partial_file"
test -s "$partial_file"
docker compose --env-file "$env_file" -f docker-compose.nexus.yml exec -T postgres \
  pg_restore --list < "$partial_file" > /dev/null
mv "$partial_file" "$backup_file"
sha256sum "$backup_file" > "$backup_file.sha256"
printf 'Backup created and archive structure checked: %s\n' "$backup_file"
printf 'A restore rehearsal is still required; copy this backup to restricted off-host storage.\n'
