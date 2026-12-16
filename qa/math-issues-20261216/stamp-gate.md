# 缓存戳必须由内容哈希生成，且有 CI 门禁

## 现象与证据

懒加载课程文件的唯一刷新开关是 `static/math/js/content-core.js` 里的 `VERSION` 常量，
而 `static/math/sw.js` 是 cache-first、无 TTL、无 revalidate。

git 实证（已发生的静默错版）：提交 `dbc4d021`（2026-12-07）修改了
`static/math/js/content/g7.js` 共 18 行，但 `VERSION` 在该提交与其父提交中完全相同
（均为 `20261207-frac1`）。已安装 Service Worker 的客户端因此继续拿到修复前的 g7，
直到 4 个提交之后 `f746485e` 偶然重新盖章才恢复。

旧 `scripts/math/bump-cache.js` 的 `tracked` 列表只覆盖 33 个资源中的 12 个，且完全不看
`js/content/*`。手改的 `index.html` 戳里，`adv-review-1212c` 这类共享 token 同时挂在 6 个
标签上，无法证明任何文件的内容状态。

## 已完成

- `scripts/math/bump-cache.js` 重写为唯一真源：按 SHA-256 前 8 位重算并写回
  `index.html`（含 `/js/` 下的站级资源，保留前导斜杠）、`app.js` 的 party 懒加载列表、
  `content-core.js` 的逐课程戳表 `COURSE_STAMPS`、`sw.js` 的 `PRECACHE_URLS` 与 `CACHE_NAME`。
  重复运行结果一致（已验证幂等）。
- `VERSION` 从「单一全局字符串」改为「课程 id → 哈希」映射：某门课改动只影响它自己的 URL，
  未改动的课程继续命中缓存。
- 新增 `scripts/math/stamp-check.js`：戳与内容不符、戳不是内容哈希、资源缺戳、引用不存在的
  文件，一律 exit 1 并列出全部问题。首跑即报出 36 处不一致（含 katex、engagement.v1.js、
  android-device.v1.js 三个完全无戳的资源）。现已归零。
- `.github/workflows/hugo.yml` 增加 `checks` 作业，`build` 通过 `needs: checks` 依赖它：
  stamp-check → content-tool check → 前端单测 → 联赛 Worker 单测。
  Worker 测试需要 `node:sqlite`，故 Node 固定 22 并带 `--experimental-sqlite`（Node 20 会
  报 `ERR_UNKNOWN_BUILTIN_MODULE`，已实测）。

## 验收标准

- `node scripts/math/stamp-check.js` 退出码 0。
- 故意改动任一 `js/content/*.js` 一个字节而不跑 bump-cache，`stamp-check.js` 必须失败并指名该文件。
- CI 的 `checks` 作业在 `build` 之前变绿；任一检查失败时不产生「自动构建」提交。
- 连续两次 `bump-cache.js` 的目标文件 md5 完全一致。

## 影响面

已改用户可见文件的加载 URL，发版后所有客户端会重新拉取一次全部 JS/CSS（约 400 KB 压缩）；
课程音频不受影响。
