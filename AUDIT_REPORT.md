# Nexus AI 商业化审计

日期：2026-12-19。基线：`04dfcbb71`，工作分支 `feature/brand-ui`。审计开始时已有品牌 UI 未提交改动，已保留；差异快照位于忽略目录 `.local-tests/commercial-audit/before.patch`。

## 范围与证据

本报告是源码检查及本地测试记录，不是生产渗透测试或全站安全认证。实际源码使用 Go 1.26、React 19、Rsbuild 2，不能按照早期 New API rc.52 的架构假设发布。

- 管理 API：`router/api-router.go`，`middleware/auth.go`，`service/authz/`；管理权限、个人访问令牌作用域与普通模型密钥分离。
- 登录与账号：`controller/auth_flow*`、`controller/security_*`、`model/user_session*`；已有密码、MFA、Passkey、会话轮换及吊销机制。原组件与 API 应复用。
- 模型密钥：`controller/token.go`、`model/token.go`；已有创建、禁用、删除、用户归属与配额限制。
- 模型与路由：`router/relay-router.go`、`middleware/distributor.go`、`relay/`；已有多渠道选择、重试、模型映射与限流。真实上游验收需要独立测试密钥及真实扣费授权。
- 账务：`common/quota_math.go`、`model/quota_reserve.go`、`service/quota.go`、`model/topup.go`；已有边界转换、原子预扣、充值事务与订单状态校验。不能将“已有防护”视为所有并发故障场景均安全。
- 数据：`model/main.go` 负责 SQLite/MySQL/PostgreSQL 初始化和迁移，Redis 用于缓存及限流。现有测试有独立数据库夹具；未指定的外部数据库用例会跳过。
- 前端：已有控制台、钱包、充值订单、模型价格、密钥、日志、Playground、用户与渠道管理。继续复用，未重建这些业务。
- SSRF：`common/ssrf_protection.go` 和相关测试；XSS、日志脱敏、会话 Origin 校验需要分别测试，不能互相替代。

## 分级问题

P0：目前没有完成复现并确认的 P0；这不等于不存在 P0。

### P1-01：Docker 构建上下文包含本地敏感文件

原 `.dockerignore` 未排除 `.local-tests`、`.env`、数据库和私钥；`Dockerfile` 的 `COPY . .` 会将其送入构建阶段和缓存。最终镜像只复制可执行文件不代表构建缓存安全。修复：补充排除规则；只检查路径及规则，不输出密钥内容。

### P1-02：支付日志记录完整回调与签名

`controller/topup_stripe.go`、`topup_creem.go`、`topup_waffo*.go`、`topup.go` 包含 `signature/body/params` 原文日志，部分 `RequestURI` 也包含查询参数。修复目标：保留事件类型、订单号、处理结果与请求关联信息，移除回调签名、支付链接和原始数据。回归用例先验证泄露，再验证修复。

### P1-03：Stripe 处理失败仍确认成功

`StripeWebhook → sessionCompleted → fulfillOrder` 原实现丢弃充值/订阅处理错误，最后统一响应 HTTP 200。数据库暂时失败可能导致平台停止重试、用户已付款但未到账。必须验证失败返回可重试响应、重复成功事件不重复入账，以及延迟支付事件；支付平台真实投递仍需独立验收。

### P1-04：内存批量账务持久化存在故障窗口

`model/utils.go` 的批量队列在进程内，清空队列后更新数据库，失败主要记日志；进程退出或数据库失败时可能丢失尚未持久化的增量。`model/quota_reserve.go` 在 Redis 异常时回退数据库，批量未落库的余额可能滞后。部署应明确禁用 `BATCH_UPDATE_ENABLED`，但这只是降低已知风险，不证明 Redis/数据库跨存储写入具备原子性；可靠结算账本与故障恢复仍需专项设计和验证。

### P1-05：现有 Compose 为示例，不适合直接生产发布

原 `docker-compose.yml` 含示例口令、浮动镜像、公网映射和默认关闭的安全 Cookie。保留原项目配置与标识，新增独立 Nexus 部署文件，要求显式凭据、HTTPS Origin、镜像版本、健康检查、日志轮转、备份与回滚。

### P1-06：发布验收与运维条件缺口

生产拓扑、当前生产版本/迁移基线、支付商户测试配置、上游测试授权、真实商务入口尚未齐备。不能连接生产数据库补足这些信息。所有跳过项必须在 TEST_REPORT.md 和 RELEASE_CHECKLIST.md 明示。

### P2-01：企业业务展示与咨询入口缺失

首页目前以 API 聚合为主，缺少知识库、智能体、自动化及培训咨询范围。新增明确的咨询展示，未配置联系方式时不生成可点击的虚假入口。保留开源归属。

### P2-02：收入、成本与毛利需要可核对的数据口径

充值金额、消费额度、上游成本不是同一个指标。当前已定位消费与充值记录，但尚未验证一个完整的逐调用成本快照与对账账本，不能直接将消费额度减充值额当作毛利。暂不添加虚假的经营数据。

## 安全参照

采用 [OWASP ASVS 5.0.0](https://asvs.owasp.org/) 为检查框架，参考 [Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)、[Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)、[CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)。本轮重点是日志排除凭据、服务端权限/会话控制及回调处理可靠性，不声明完整 ASVS 合规。

最终执行状态以 TASKS.md 和 TEST_REPORT.md 为准。
