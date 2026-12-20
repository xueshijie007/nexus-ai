# Nexus AI release checklist

## Blocking checks

- [ ] Reviewed `AUDIT_REPORT.md` and resolved all P0/P1 findings.
- [ ] Reviewed `git diff` and confirmed no secrets, private keys, production DSNs, or payment credentials are present.
- [ ] Built and scanned a pinned immutable image from the release commit.
- [ ] Validated the private environment file and exact trusted origin.
- [ ] Completed fresh-database migration and upgrade migration on SQLite, MySQL, and PostgreSQL; restarted twice and confirmed idempotency.
- [ ] Restored the latest backup into a new database and compared critical user, order, quota, and token counts.
- [ ] Confirmed PostgreSQL and Redis health, Nginx TLS, security headers, request limits, and log rotation.
- [ ] Completed registration, login/logout, password/MFA policy, API-key create/disable/delete, and user-isolation checks.
- [ ] Completed model routing, upstream failure fallback, rate limiting, token accounting, quota reservation, refund, and concurrent duplicate-charge checks.
- [ ] Completed payment signature, replay, retry-after-failure, duplicate callback, and callback idempotency checks with the real provider test account.
- [ ] Confirmed payment and API logs do not contain credentials, signatures, bodies, query strings, or usable session tokens.
- [ ] Completed operator review of revenue, cost, margin, refunds, and reconciliation reports; no unverified business metrics are shown.
- [ ] Confirmed support/business contact URLs are real and approved; unset consultation links must remain disabled.
- [ ] Prepared monitoring, alerting, incident owner, rollback image, rollback migration, and maintenance window.

## Approval

- [ ] Product owner approval
- [ ] Security review approval
- [ ] Operations approval
- [ ] Database backup and rollback approval
- [ ] Explicit production deployment approval

No production deployment was performed by this change.
