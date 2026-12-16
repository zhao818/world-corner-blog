# 联机模式对所有已登录账号失效（token 键名错位）

## 现象与证据

`static/math/js/party/api.js:28` 读的是 `wc_user_token`，而
`static/js/wc-auth.js:8` 写入用的是 `wc_user_token_v1`：

```
static/js/wc-auth.js:8      var TOKEN_KEY = 'wc_user_token_v1';
static/math/js/party/api.js:28  ssoToken = root.localStorage.getItem('wc_user_token') || '';
```

取到的恒为空串 → `getAuthHeaders()` 只带游客令牌 → 后端按 guest 解析 → 排位请求被拒
（`smart-project-worker` 的 `src/math_pk.ts` 明确拒绝 guest 参与排位）。
同时 `api.js:70-77` 用内存里的用户对象判断，返回 `isGuest:false`，客户端与服务端认知相反。

后果：竞技身份绑在 localStorage 的 UUID 上，清 App 数据即归零；同一孩子可无限造游客身份。

## 已完成

不再让调用方抄键名，改为由 auth 模块自己提供读取口，避免第三次漂移：

- `static/js/wc-auth.js` 导出 `getToken: readToken`。
- `static/math/js/party/api.js` 改为优先 `WorldCornerAuth.getToken()`，
  回退到**正确的** `wc_user_token_v1`。
- 全仓库复查已无 `wc_user_token'` 的错键引用。

## 待办

1. **端上验证**：登录后进联机，确认 `/api/math-pk/v1/*` 的响应是已登录身份而非 guest，
   且能真正进入排位。本仓库无设备侧自动化（`tests/*-mobile.py` 走的是本地静态站 +
   `PLAYWRIGHT_CHROMIUM_EXECUTABLE`，全仓库无 adb），需要手工过一遍。
2. **`credentials:'include'` 评估**：`api.js:53` 仍向 API 源发 cookie。Bearer 头已能完成
   鉴权，去掉更安全，但不能盲改——若后端某些路由仍以 cookie 解析登录态，去掉即静默降级为
   guest。需要先在 `smart-project-worker` 侧确认所有 `math-pk` 路由都接受 Bearer，再改。
3. 游客身份与登录身份的合并策略（清数据后如何找回进度）。

## 验收标准

- 登录态下联机大厅显示真实身份，可发起排位赛。
- 清除 App 数据重新登录后，段位与积分不丢失。
- `grep -rn "wc_user_token" static/` 只出现带 `_v1` 的键名。
