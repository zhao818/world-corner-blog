# 1.0.9 版 APK 卡在审查副本里没发布

## 现象与证据

- `static/downloads/apps/` 目录里的数学冒险安装包止于 **math-v1.0.8.apk**。
- `static/downloads/apps/version.json` 仍是：

```json
"math": { "appId": "xyz.worldcorner.math", "versionCode": 9,
          "versionName": "1.0.8", "fileName": "math-v1.0.8.apk", ... }
```

- 而 1.0.9（versionCode 10，2026-12-12 构建）只存在于
  `I:\手机用\math-audit-1212\league\math-v1.0.9.apk`，
  md5 与 `H:\capacitor-apps\math-shell\android\app\build\outputs\apk\release\app-release.apk` 一致。

结果：已装 App 的用户走 `app-update.js` 检查更新时永远看不到 1.0.9，
线上站点内容与已安装外壳静默分叉——用户看到的界面比代码旧一周以上。

## 待办（需本人确认后执行，涉及公开站点）

1. 复制 `math-v1.0.9.apk` 到 `static/downloads/apps/`。
2. 更新 `version.json` 的 `versionCode` / `versionName` / `fileName` / `sizeBytes` /
   `sha256` / `updatedAt`。sha256 必须本地重算填入，不能沿用旧值。
3. 走一次 Hugo 构建与发布。
4. 在装了 1.0.8 的设备上确认能收到更新提示并完成升级。

## 顺带修

`static/math/js/app-update.js:9-15` 的 `FALLBACK_LATEST` 还钉在 **1.0.4 / code 5**。
一旦 `version.json` 拉取失败，用 1.0.9 的设备会看到 1.0.4 的更新说明和流程。
要么随每次发版同步，要么去掉回退、直接显示「检查失败，请稍后重试」——后者更诚实。

## 验收标准

- 线上 `version.json` 的 math 段为 versionCode 10，sha256 与实际文件匹配。
- 1.0.8 设备收到升级并能装成 1.0.9。
- 断网触发 `version.json` 失败时不显示任何过期版本号。

## 发布顺序约定

本次前端改动（缓存戳体系 + SW + curriculum + party 身份）需要**先发静态站，
再验证 Worker**；联赛 Worker 的 `build.cjs` 会读 `static/math/js/` 下的
content-index / curriculum / study-membership / rewards 重新生成 catalog，
所以静态侧定型后要重跑 `node build.cjs` 并部署 Worker，否则服务端计分规则与客户端不一致。
