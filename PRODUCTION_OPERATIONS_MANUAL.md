# Nexus AI 生产部署与运营手册

## 预发布部署

1. 在香港服务器准备独立目录和 Docker Compose v2。
2. 从 `deploy/nexus.env.example` 复制到服务器外部安全目录，填写随机 `NEXUS_SESSION_SECRET`、持久化 `NEXUS_CRYPTO_SECRET`、PostgreSQL 密码、HTTPS 域名和证书目录。
3. 使用不可变镜像标签设置 `NEXUS_IMAGE`，禁止使用 `latest`。
4. 执行：

```bash
docker compose --env-file /secure/nexus.env -f docker-compose.nexus.yml config
docker compose --env-file /secure/nexus.env -f docker-compose.nexus.yml up -d
docker compose --env-file /secure/nexus.env -f docker-compose.nexus.yml ps
curl -fsS https://your-domain.example/api/status
```

5. 只暴露 Nginx HTTPS 端口，Gateway、PostgreSQL、Redis 保持内部网络。
6. 检查 `docker compose logs --tail=200 gateway nginx`，确认迁移无错误、健康检查通过、日志不含密钥和支付签名。

## 日常运营

- 添加模型：管理员进入模型/渠道管理，先配置上游渠道和健康状态，再在模型配置中启用；用 `/v1/models` 验证真实返回。
- 配置渠道：填写上游地址、鉴权密钥和模型映射，密钥只进入环境变量或后台密钥字段，不提交 Git。
- 调整售价：通过管理员价格配置修改模型倍率、输入/输出 Token 规则和用户组倍率；先在测试组调用并核对消费日志，再开放给默认组。
- 处理订单：在订单管理核对订单号、支付状态、回调时间和到账余额；重复回调应保持幂等，不手工重复加余额。
- 异常请求：按请求 ID 检查日志、上游状态、用户余额和模型配置；失败请求不得直接手工扣费，必要时按现有退款流程处理。
- 账户安全：发现异常密钥立即禁用并轮换，检查用户调用日志和管理员审计日志，不在工单中粘贴完整密钥。

## 备份与回滚

- PostgreSQL 使用 `scripts/backup-nexus.sh` 生成 custom-format 备份和 SHA-256 校验。
- 使用 `scripts/verify-nexus-restore.sh` 恢复到新数据库验证，不覆盖在线库。
- 保留上一版本镜像标签和对应数据库备份；回滚前停止入口流量，确认 schema 向后兼容，再执行健康检查和业务冒烟。
- Redis 使用 AOF 持久化；恢复后先检查会话、限流和后台任务状态。

## 监控

- 监控 `/api/status`、Gateway 5xx、模型失败率、余额异常、支付回调失败和 PostgreSQL/Redis 健康状态。
- Docker JSON 日志限制为 10 MB、5 个文件；按运营周期归档并限制访问权限。
