# Nexus AI deployment

This guide describes an isolated deployment path for the Nexus AI branch. It does not authorize or perform a production deployment.

## Prerequisites

- Docker Engine and Docker Compose v2.
- A pinned application image built from the reviewed commit.
- PostgreSQL 15+ and Redis 7+ are supplied by `docker-compose.nexus.yml`.
- A real TLS certificate and a private environment file kept outside Git.

Generate the environment file from `deploy/nexus.env.example`, replace every placeholder, and validate it before starting. `SESSION_SECRET`, `SQL_DSN`, payment secrets, upstream credentials, and SMTP credentials must be supplied through the environment or a secret manager. Never put them in the repository.

## Configuration validation

```bash
docker compose --env-file /secure/nexus.env -f docker-compose.nexus.yml config
docker compose --env-file /secure/nexus.env -f docker-compose.nexus.yml pull
docker compose --env-file /secure/nexus.env -f docker-compose.nexus.yml up -d
docker compose --env-file /secure/nexus.env -f docker-compose.nexus.yml ps
```

The gateway is internal to the Compose network. Nginx is the only published service. Configure `deploy/nginx/nexus.conf.template` with the real hostname and certificate paths, then mount the rendered file and certificate directory read-only. The template disables proxy retries for payment and API requests and does not log query strings or request bodies.

Use an immutable image tag through `NEXUS_IMAGE`; do not deploy `latest`. Keep `BATCH_UPDATE_ENABLED=false` until the batch settlement design has a durable queue, replay, and reconciliation proof.

## Disposable validation stack

`docker-compose.test.yml` starts PostgreSQL, MySQL, and Redis on loopback-only ports. It uses named disposable volumes and must never receive production credentials:

```bash
TEST_DB_PASSWORD='local-only-password' \
TEST_SESSION_SECRET='local-only-session-secret' \
docker compose -f docker-compose.test.yml up -d --wait postgres mysql redis
```

The current validation run used PostgreSQL 15 Alpine, MySQL 8.0, and Redis 7 Alpine. Stop and remove the disposable stack with `docker compose -f docker-compose.test.yml down -v` after collecting test results.

## Migration and health checks

Start the application once, inspect logs for migration errors, restart it, and inspect logs again. This verifies migration idempotency at the process level. Check `/api/status` through Nginx and confirm Redis and database health before accepting traffic. Register a test account, create and revoke a test API key, call a non-billed health endpoint, and verify that access logs contain no credentials or payment signatures.

## Backups and restore

Run `scripts/backup-nexus.sh` with `PGHOST`, `PGPORT`, `PGUSER`, `PGDATABASE`, and `PGPASSWORD` supplied by the secret manager. The script writes a PostgreSQL custom-format dump and SHA-256 checksum, then validates the archive with `pg_restore`. Use `scripts/verify-nexus-restore.sh` against a newly created database before relying on a backup. Do not restore over the live database during validation.

## Rollback

Keep the previous immutable image tag and the matching database backup. Stop accepting traffic at Nginx, snapshot the database, deploy the previous image, and run the health and smoke checks. A schema migration that is not backward compatible requires a tested rollback migration; do not assume image rollback alone is safe.

## Not completed by this change

No production server, production database, payment provider, DNS record, or certificate was accessed or modified. Real upstream model calls, payment callbacks, and a full three-database application migration matrix require operator-provided credentials and an approved test window.
