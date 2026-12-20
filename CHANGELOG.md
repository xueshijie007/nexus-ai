# Changelog

## 2026-12-19 — commercial audit and Nexus UI phase

- Added a P0/P1/P2 audit, task list, deployment guide, test report, and release checklist.
- Added the isolated `docker-compose.nexus.yml` deployment profile, disposable PostgreSQL/MySQL/Redis validation stack, Nginx template, environment template, backup script, and restore verification script.
- Hardened Docker build exclusions for local databases, environment files, keys, certificates, backups, test toolchains, and dependency directories.
- Redacted payment callback signatures, request bodies, query strings, parameters, checkout URLs, and other sensitive callback data from logs.
- Changed Stripe settlement failures to return retryable HTTP 503 responses and preserved idempotent handling of already-completed orders.
- Added regression coverage for payment log redaction and Stripe retry/idempotency behavior.
- Added Nexus AI public-home branding, responsive model/API presentation, dark/light styling, and an enterprise consultation section that only links to an explicitly configured real HTTPS or mailto contact.
- Preserved New API and QuantumNous attribution, AGPLv3 notices, existing API routes, and administrative functionality.

Production deployment, real provider callbacks, real upstream calls, and full database acceptance remain operator-gated.
