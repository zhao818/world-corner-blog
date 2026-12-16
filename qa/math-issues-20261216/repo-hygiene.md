# 仓库与契约卫生：构建产物入库、三副本分叉、ES5 契约失效、题目随机化偏差

## 1. `docs/` 构建产物提交进 git

`hugo.yml` 每次 push 到 main 都执行 `hugo -d docs` 并把 `docs/` 提交回 main。实测：

- `git ls-files docs | wc -l` = **7,295 个追踪文件**
- `du -sh docs` = **656 MB**；`.git` = **590 MB**
- 最近历史里有 **169 个**「自动构建: Hugo 生成 docs/」提交

每次内容修订都要把整份产物再存一遍，克隆和 diff 都在为此付账。
`deploy.txt` 里能看到 `pages-build-deployment` 流程，说明本来就有走 Pages artifact 的路子。

**改法**：`git rm -r --cached docs/`，改为 Pages 构建或产物分支；
若必须留在 main，至少用 squash 或 artifact 上传，别把二进制历史堆上去。

## 2. 同一项目三份副本

| 位置 | 状态 |
|---|---|
| `I:\仓库\world-corner-blog` | 最新，工作树干净，与 origin 同步（建议定为唯一真源） |
| `H:\world-corner-blog` | main 落后 38 个提交，但持有 `candidate/*` 分支和 Android 外壳 |
| `I:\手机用\math-audit-1212` | 与仓库在 **27 个路径**上不同（engine.js、storage.js、content-core.js…） |

第三份尤其危险：它的 `audit.cjs` 会用 `replace()` 改写 `content-tool.js` 源码再跑校验，
实际验的是旧代码。它 earlier 报出的 tolerance 类问题，仓库里的
`engine.js:192-204` 早已用 BigInt 精确有理数比较修掉了。

**改法**：声明 I: 为唯一真源；把 `H:\capacitor-apps\math-shell` 的壳配置提交进仓库
（如 `mobile/`）；审查副本归档为只读，且不再作为校验输入。

## 3. ES5 契约名存实亡

`scripts/math/CONTENT.md` 明确要求课程文件用 ES5（`var`/`function`，禁模板字符串、
箭头函数、`let/const`）。但应用侧脚本已经在用更新语法：

- `app.js:1510` `response.data?.ok`（可选链，Chrome 80+）
- `app.js:1451` 附近 `async/await`
- `app.js:915` `flatMap`、`app.js:71` `padStart`
- `engine.js:197` `BigInt`（Chrome 67+）

风险不是「不优雅」：一个 `<script>` 标签**解析失败就整段静默失效**，
老 WebView 上表现为功能凭空消失且无报错。

**二选一**（别混着）：
- 真支持老设备：加 lint 规则禁用超集语法，或用 esbuild 输出 ES5/ES2017；
- 放弃老设备：改 `manifest.json` / 外壳的 `minSdk` 与最低 WebView 版本声明，并在文档写清。

注意：选打包会与刚建立的 `bump-cache.js` / `stamp-check.js` 源文件粒度戳体系冲突，
必须一起改。

## 4. 题目随机化存在可利用的确定性

- `engine.js:343` 避免连续重复的方式是 `value = min + ((value-min+1) % range)`——
  确定的 +1。连着出题时，孩子能预期「上一题是 24，这题大概率 25」。
- `engine.js:348-351` `nextPattern` 是 `index % count` 的纯轮播，
  找规律类题目（`patternCalls`）序列**完全可预测**。
- `calls` / `lastPick` / `patternCalls` 是模块级对象，页面存活期间永不重置。

**改法**：重复时用随机重取（最多 N 次）替代 +1；`nextPattern` 改为随机选取并只保留
「不连续重复」约束。加一条属性测试：同 seed 下序列分布均匀，且不存在长度 ≥3 的固定周期。

## 5. 其他待办（优先级低）

- `engine.js:377-379` 选项去重时 `String(answer) + (bump++)` 会造出 `"4π1"` 这类垃圾选项。
- `engine.js:1120-1126` 判分前把输入的 `%` 去掉，但候选答案没去；
  当前所有课程内容里没有任何 keypad 答案带 `%`（已 grep 确认），所以**尚未触发**，
  但属于给未来作者埋的坑：写 `answer: '25%'` 就永远判错。
- `answerFormat()`（`engine.js:174-182`）靠题干正则反推作答格式，换种问法即改变判分规则。
  建议课程文件显式声明 `answerFormat`，正则只作兜底。
- 三套 `escapeHtml` 实现行为不一致：`app.js:59-65` 不转义单引号，
  `engine.js:11-13` / `map2d.js:10-14` 转义。收敛成一个共享工具。
- `scripts/math/map3d-smoke.js:14` 断言硬编码快照 `{ascend:16559, galaxy:16076}`，
  任何布局调整都会失败，且不检验任何语义。
- `tests/math-course-rewards.test.cjs:48` 的门禁依赖 `MATH_COURSE_SNAPSHOT` 环境变量，
  默认**静默跳过**，CI 里等于没跑。

## 验收标准

- `docs/` 不再被追踪，或历史体积明显收敛。
- 只剩一份可作为校验输入的项目副本。
- 语法规则与最低支持 WebView 版本一致，且有 CI 强制。
- 新增的随机性属性测试连续跑 100 次稳定通过。
