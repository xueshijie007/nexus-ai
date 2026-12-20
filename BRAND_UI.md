# Nexus AI 第一阶段 UI 改造

开发分支：`feature/brand-ui`；基础分支：`nexus-dev`。本次没有修改后端 Go 代码、数据库模型、计费、鉴权接口或渠道管理，没有连接生产服务器或生产数据库。

## 源码分析与实现

前端位于 `web/`，使用 React 19、TypeScript、Rsbuild 2、TanStack Router/Query、Zustand、Base UI 和 Tailwind CSS 4。路由入口在 `web/src/routes/`，首页在 `features/home/`，登录注册共用 `features/auth/auth-layout.tsx`，公共导航在 `components/layout/`。系统名称和 Logo 原本通过 `/api/status` 写入配置 store；首页原本由 `/api/home_page_content` 返回的 Markdown、HTML 或 URL 优先覆盖。

此次新增 Nexus 展示层，保留原始配置、New API 常量、版权头、许可证、QuantumNous 署名和原项目链接。原创 SVG 字标使用连接节点组成的 N，公共页面采用黑白、深蓝和科技紫；样式限定在公共页和认证页，不覆盖控制台的业务主题配置。

- 首页：响应式双栏首屏、支持减少动态效果偏好的轨道动画、模型目录、Python/cURL 切换与复制、接入步骤和源代码入口。
- 模型：复用 `usePricingData` 和现有 `ModelCard`，直接使用 `/api/pricing` 的模型与价格，并遵守模型广场的公开/登录限制。空数据、接口失败、未公开和需要登录分别展示。没有填充虚构模型、在线状态、价格、客户数或运营指标。
- 导航：复用 `PublicHeader`、语言和主题切换，优化外观；关闭的手机导航不可获取焦点，支持 Escape 关闭并回焦，切到桌面宽度会关闭菜单并恢复滚动。
- 认证：复用原 `UserAuthForm`、`SignUpForm`、密码输入、验证码、法律同意、OAuth 和 Passkey 组件，只改布局和触控尺寸。
- 复用的业务组件包括 `CopyButton`、`EmptyState`、`ErrorState`、`LoadingState`、`ModelCard`、`Footer`。新增组件负责品牌内容与组合，没有另造复制、定价或认证逻辑。

## 首页覆盖与品牌开关

这些是 **构建时** 参数，修改后需重启开发服务或重新构建：

- `VITE_NEXUS_HOME=brand`：默认值，直接展示 Nexus 首页，不请求或修改数据库自定义首页，也不受旧的 localStorage 首页缓存影响。
- `VITE_NEXUS_HOME=custom`：恢复原有自定义首页加载、隔离 HTML 和 iframe 行为；自定义内容为空时回退到 Nexus 首页。
- `VITE_NEXUS_BRAND=false`：恢复管理员配置的系统名称和 Logo。默认 `true`，只在展示层应用 Nexus 标识，数据库值保持不变。

已在本地数据库写入临时自定义首页标记，通过两个实际开发服务确认品牌模式不被覆盖、自定义模式仍能显示内容；测试标记已清除。

## 本地运行

预览地址：<http://127.0.0.1:5173/>，登录 `/sign-in`，注册 `/sign-up`。
API 服务：`http://127.0.0.1:3100`，两者仅监听 `127.0.0.1`。

独立数据和本地测试账户保存在已被 Git 忽略的 `.local-tests/brand-ui/`：

- `nexus-ui.db`：全新 SQLite 数据库，不包含生产数据或上游密钥。
- `local-admin.json`：本次本地初始化生成的管理员凭据。
- `local-user.json`：本次浏览器注册测试生成的普通用户凭据。
- `session-secret`：随机生成的本地会话密钥。

本机 Bun 1.4.4 和 Go 1.26.10 安装在忽略目录 `.local-tests/`，未修改全局工具链。启动脚本优先使用 PATH 中的工具，否则使用本次的本地工具。

后续启动时，在仓库根目录分别运行：

```powershell
# 终端一：后端；首次启动或源码变动时会构建
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start-brand-ui.ps1 -Service Backend

# 终端二：前端
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start-brand-ui.ps1 -Service Frontend
```

首次在其他机器使用时，安装 `go.mod` 指定的 Go 和 `web/package.json` 指定的 Bun，在 `web/` 执行 `bun install --frozen-lockfile`、`bun run build`。后端启动脚本在独立工作目录运行，清除继承的 SQL、日志数据库和 Redis 连接变量，不读取仓库根目录的 `.env`。

本地没有配置上游渠道，首页显示“暂无已发布模型”是实际接口结果。没有执行付费模型请求。

## 验证

- `bun install --frozen-lockfile`：成功，依赖和锁文件未改动。
- `bun run typecheck`：通过。
- `bun run build`：通过，生成 `web/dist`。
- 修改文件的 Oxlint：无 error；`use-system-config.ts` 原有图像预加载代码有 4 个 `prefer-add-event-listener` warning。
- 七语言同步与新增 UI 文案键检查：通过。
- `git diff --check`：通过。
- `GOWORK=off CGO_ENABLED=0 go build`：通过；首次下载依赖时官方 Go proxy 连接超时，本地构建使用 `GOPROXY=https://goproxy.cn` 完成，未修改仓库依赖配置。
- Vitest：6 个测试文件、59 项通过，覆盖新页面交互以及既有 OTP、Passkey、安全验证行为。

测试命令（在 `web/`）：

```text
bun run test src/features/home/__tests__/presentation.test.tsx src/features/auth/__tests__/brand-layout.test.tsx src/features/auth/otp/__tests__/login-verification.test.tsx src/features/auth/passkey/__tests__/domain-verification.test.tsx src/features/auth/secure-verification/__tests__
```

浏览器实测：首页、深浅主题、手机导航、桌面登录页、注册表单、注册成功后跳转登录、真实登录成功进入现有控制台。测试用户和状态均来自本地后端。自定义首页切换、空目录和减少动画偏好也已检查。

认证视觉改动参考 [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)、[Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) 与 [ASVS 5.0.0](https://asvs.owasp.org/)。本次保留服务端验证、原错误处理、同意条款、验证码及 MFA/Passkey 的执行路径；未进行全站 ASVS 合规审计，不据此声明全站合规。

## Docker 本地部署方案

新增 `docker-compose.brand-ui.yml`，复用项目原 `Dockerfile` 构建当前源码，使用独立 Compose 项目、PostgreSQL 15 和 Redis 7、独立 volumes，只将网关映射到 `127.0.0.1:3100`。数据库和 Redis 不暴露宿主机端口。

在 `.local-tests/brand-ui/docker.env` 写入自行随机生成的 `BRAND_DB_PASSWORD`（建议十六进制，避免 DSN 转义问题）和 `BRAND_SESSION_SECRET`，不提交此文件。随后运行：

```powershell
# 先停止占用 3100 的原生本地后端；此命令只启动独立本地容器
docker compose --env-file .local-tests/brand-ui/docker.env -f docker-compose.brand-ui.yml up -d --build
```

容器前端：`http://127.0.0.1:3100`；也可继续使用 `5173` 的开发前端代理到它。新的 PostgreSQL 实例需要单独初始化，不会读取 SQLite 的本地测试账号。

本机未安装 Docker，**Docker 镜像构建与 PostgreSQL/Redis 运行尚未验证**。本次没有修改生产数据结构或数据库依赖，也没有执行三数据库兼容性矩阵测试。后续生产发布应另行审批，备份数据，在隔离预发布环境验证镜像与现有配置，使用 HTTPS 和生产安全 Cookie 设置，并保留许可证、署名及对应源代码获取入口。本次未部署生产。

## 文件清单

- `web/rsbuild.config.ts`
- `web/public/nexus-mark.svg`
- `web/src/lib/brand.ts`
- `web/src/main.tsx`
- `web/src/hooks/use-system-config.ts`
- `web/src/components/layout/components/public-header.tsx`
- `web/src/components/layout/components/public-layout.tsx`
- `web/src/components/layout/components/system-brand.tsx`
- `web/src/features/home/index.tsx`
- `web/src/features/home/components/nexus-home.tsx`
- `web/src/features/home/components/model-showcase.tsx`
- `web/src/features/home/components/api-example.tsx`
- `web/src/features/home/__tests__/presentation.test.tsx`
- `web/src/features/auth/auth-layout.tsx`
- `web/src/features/auth/__tests__/brand-layout.test.tsx`
- `web/src/styles/index.css`
- `web/src/styles/nexus.css`
- `web/src/i18n/locales/en.json`
- `web/src/i18n/locales/zh.json`
- `web/src/i18n/locales/zh-TW.json`
- `web/src/i18n/locales/fr.json`
- `web/src/i18n/locales/ja.json`
- `web/src/i18n/locales/ru.json`
- `web/src/i18n/locales/vi.json`
- `scripts/start-brand-ui.ps1`
- `docker-compose.brand-ui.yml`
- `BRAND_UI.md`
