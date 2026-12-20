# Nexus AI development tasks

Status distinguishes implementation from verification. A checked item has code or documentation changes; it does not imply production approval.

## P0

- [x] No reproducible P0 issue was confirmed during this source audit.
- [ ] Repeat the audit against the final release commit and external infrastructure configuration.

## P1

- [x] P1-01 — Exclude local tests, environment files, databases, keys, certificates, backups, and dependency directories from Docker build context.
- [x] P1-02 — Remove payment callback secrets, bodies, query strings, and signed URLs from logs; add redaction regression coverage.
- [x] P1-03 — Return retryable errors when Stripe settlement fails; retry safely and acknowledge already-successful duplicate callbacks.
- [ ] P1-04 — Replace the in-memory batch billing failure window with a durable queue, replay, and reconciliation design. Deployments keep `BATCH_UPDATE_ENABLED=false` until this is verified.
- [x] P1-05 — Add a separate pinned-image Compose profile, Nginx template, environment template, health checks, backup and restore verification scripts.
- [ ] P1-06 — Complete operator acceptance: database matrix, migration drill, backup restore, real upstream/payment tests, monitoring, and rollback rehearsal.

## P2

- [x] P2-01 — Add honest enterprise service descriptions and a consultation entry that is disabled until a real HTTPS or mailto URL is configured.
- [ ] P2-02 — Define and verify a reconciled revenue, upstream cost, refund, and margin ledger before publishing commercial metrics.
- [ ] P2-03 — Run a complete accessibility and browser/device review for the new public home.

## UI phase delivered

- [x] Created `feature/brand-ui` from the existing `nexus-dev` baseline while preserving existing uncommitted brand work.
- [x] Updated public navigation, logo, brand styling, theme handling, login/register presentation, model cards, API example, responsive layout, and i18n locales.
- [x] Preserved existing management routes, API routes, AGPLv3 notices, New API attribution, and QuantumNous attribution.
- [x] Verified frontend type checking, production build, and focused presentation tests.

## Release documents

- [x] `AUDIT_REPORT.md`
- [x] `DEPLOYMENT.md`
- [x] `TEST_REPORT.md`
- [x] `RELEASE_CHECKLIST.md`
- [x] `CHANGELOG.md`

Production deployment, real payment, and destructive database operations remain outside the current authorization.
