# Nexus AI test report

Date: 2026-12-19  
Branch: `feature/brand-ui`  
Environment: local Windows workspace with disposable Docker services; no production resources used.

## Passed

- Frontend presentation tests: `bun run test --maxWorkers=2 src/features/home/__tests__/presentation.test.tsx` — 1 file, 17 tests passed.
- Frontend type check: `bun run typecheck` — 1,513 files, no type errors.
- Frontend production build: `bun run build` — Rsbuild completed successfully.
- Backend build: `go build ./...` — completed successfully with the local Go toolchain and module cache.
- Changed-file frontend lint: oxlint passed for the modified public-home, auth-layout, navigation, and presentation-test files.
- Docker disposable services: PostgreSQL 15 Alpine, MySQL 8.0, and Redis 7 Alpine all reached `healthy` status on loopback ports 15432, 13306, and 16379.
- Production Compose syntax: `docker compose -f docker-compose.nexus.yml config --quiet` — passed with non-secret placeholder values.
- Shell deployment scripts: `bash -n scripts/backup-nexus.sh scripts/verify-nexus-restore.sh` — passed.
- Local frontend preview: `http://127.0.0.1:5173/` returned HTTP 200 from the isolated Rsbuild dev server. The preview server is frontend-only; start `scripts/start-brand-ui.ps1 -Service Backend` separately for local API-backed flows.
- Payment log regression test: `go test ./controller -run '^TestPaymentWebhookLogsExcludeRequestSecrets$' -count=1` — passed.

## Partial or blocked

- A broad Windows Go test run reached 4,967 passing, 328 failing, and 81 skipped. The failures were dominated by existing Windows file-handle cleanup failures for temporary SQLite/log files; one HTTP/2 retry assertion also depends on the Windows network error text. This is not reported as a full backend pass.
- The repository-wide frontend lint command currently fails on pre-existing violations in unrelated files. It was not treated as a clean repository-wide lint pass; the changed files lint cleanly.
- The Stripe retry/idempotency regression test compiles, but its SQLite subtest cannot be accepted on Windows because the existing temporary SQLite/audit database cleanup leaves a file handle open. MySQL/PostgreSQL test instances are healthy inside WSL Docker but are not reachable through loopback from the Windows Go process. This remains unverified rather than being reported as passed.
- The three-database service containers are healthy, but the complete application migration and billing matrix has not yet been accepted as passed. Tests requiring `TEST_MYSQL_DSN` and `TEST_POSTGRES_DSN` need to be run against the disposable ports and recorded with their exact results.
- Registration/login, real API-key relay calls, real upstream providers, payment-provider callbacks, concurrency stress, and production-like HTTPS were not executed because no external credentials or production access were provided.

## Security validation

Payment callback logs were tested with marker values for signatures, bodies, request parameters, and callback URLs; the markers were absent from captured logs. Stripe settlement errors now return HTTP 503 so providers can retry, while already-successful orders are acknowledged idempotently. This is focused regression coverage, not an ASVS certification.

## Release decision

The branch is buildable locally, but it is **not yet approved for production release** until the remaining targeted Go tests, the disposable MySQL/PostgreSQL migration matrix, operator configuration review, backup restore drill, and real payment/upstream acceptance tests are completed.
# 2026-12-19 品牌重构增量验证

- `vitest run --maxWorkers=2 src/features/home/__tests__/presentation.test.tsx`: 17/17 passed。
- `rsbuild build`: passed，生成生产构建产物。
- 目标文件 `oxlint`: docs、路由、公共导航、首页文档入口均无新增 lint 错误；页脚保留的既有 `dangerouslySetInnerHTML` 和数组索引 key 警告未改动。
- 本地浏览器 `http://127.0.0.1:5174/docs`：简体中文文档、API 示例、导航本地链接正常；页面截图见 `.local-tests/docs-zh.png`。
- 首页此前已验证简体中文、繁体中文、英文和移动端渲染；截图见 `.local-tests/home-zh-fixed.png`、`.local-tests/home-zh-tw-mobile-fixed.png`。
- 未连接生产服务器，未修改生产数据库。

## V1.0 试运营验收增量

- 本地后端 `127.0.0.1:3101` 使用独立 SQLite 数据库实际启动。
- 首次迁移、系统初始化、二次重启迁移均成功。
- 注册、密码登录、Bearer 会话、传统 API Token 创建/列表/密钥显示成功。
- `/v1/models` 无渠道时返回空实时列表；缺失模型调用返回 404，未伪造上游结果。
- 用户资料、用户模型、调用日志、充值记录接口成功返回。
- root 访问渠道管理返回 200，普通用户返回 403。
- SQLite 备份文件复制和 SHA-256 恢复文件校验通过。
- Docker 命令不可用，PostgreSQL/MySQL/Redis 矩阵、支付沙盒、真实上游和 Nginx TLS 标记为未验证。
