# 后端信任与隐私四项（需改 smart-project-worker）

后端不在本仓库：`H:\projects\smart-project-worker`（路由 `site.worldcorner.xyz/*`）。
联赛 Worker 在 `I:\仓库\world-corner-blog\workers\math-league`，那一份质量良好，不在本 Issue 范围。

## 1. 公开排行榜返回真实 user_id

`src/math_pk.ts:1051` 从 `math_pk_ratings` 里 `SELECT user_id AS id`，
而 `user_id` 就是账号真实 ID（`migrations/0010_math_pk.sql:61-67` 写入）。
`/api/math-pk/v1/leaderboard` **无需鉴权**即可访问（`src/auth.ts:111`）。
这等于向任意调用者广播未成年学习者的持久标识符，可跨产品关联、可做账号枚举。

前端根本不用这个字段——`party-app.js:309` 只渲染 `row.name || row.nickname`。

**改法**：直接删掉 `id`，或返回 `hash(['board', season, user_id])` 这类每榜独立的别名。

## 2. Ghost 录像信任客户端自报的正确性

`src/math_pk.ts:944-964`：`ok = Boolean(ev.correct) && sec <= TIME_LIMIT[type]`，
服务端只按 POST 体里的 `correct` 复算分数，而 `POST /ghosts` 是公开端点
（`src/auth.ts:109`）。任何人都能造一个全对的幽灵对手。

**改法**：带 `sourceRoomId` 的请求，从 `math_pk_submissions` 反查真实作答；
查不到就把该录像标为「未验证」展示，不进入匹配池。

## 3. 用时得分信任客户端 elapsedMs

`src/math_pk.ts:745,797` 使用客户端上报的 `elapsedMs`。
虽有 350 ms 下限钳制（`math_pk_questions.ts:268-269`）且会记 `anomaly`，
但 **anomaly 从不影响 `scoreDelta`**——全部 0 ms 作答可稳定吃满速度分。

**改法**：服务端按出题时刻自己算用时；或 `anomaly_count` 超阈值时把 `speedScore` 归零。

## 4. 防嵌入头无法在 GitHub Pages 设置

全站没有 `_headers`，`src/` 里零 `X-Frame-Options` / `frame-ancestors` / CSP。
收集邮箱的登录弹窗（`wc-auth.js:484-516`）可被嵌套 → 面向儿童站点的点框架劫持面。

**实测纠正**：`worldcorner.xyz` 直接由 GitHub Pages 服务
（响应头 `Server: GitHub.com`、`Via: 1.1 varnish`、Fastly 边缘，**前面没有 Cloudflare**）。
所以既没有 `_headers` 支持，也没有 Cloudflare 转换规则可用。
本仓库已给 `/math/` 加了 meta 形式的 CSP
（`script-src 'self'` 等，已确认全站无 `eval` / `new Function`、无跨源脚本、无内联脚本，
故不会打断功能），但 **meta CSP 规范上不生效 `frame-ancestors`**。

**可行路径**（择一）：
- 把 `/math/` 迁到 Cloudflare Pages，用 `_headers` 下发真响应头（你们已在用 Cloudflare Workers）；
- 或域名整体切到 Cloudflare 代理后加响应头规则；
- 客户端自毁式 framebust 只能算缓解，且必须放外部 JS（否则违反刚上的 `script-src 'self'`）。

## 验收标准

- 未登录请求 `/leaderboard`，响应体不含任何账号 ID 形态字段。
- 构造 `correct:true` 但无对应 submission 的 ghost 提交，被拒或被标未验证。
- 全部 0 ms 作答的会话，速度分被削平而非吃满。
- `curl -I` 能看到 `Content-Security-Policy` 含 `frame-ancestors` 或 `X-Frame-Options: DENY`。
