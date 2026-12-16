# 数学冒险 · 2026-12-16 审查产生的工作项

来源：对 `static/math/`（62,604 行、18 门课、1,056 关、6,154 段配音）、
`workers/math-league/` 与 `H:\projects\smart-project-worker` 的全面审查。
所有结论均带文件行号或实测数据，被推翻的推测在 `first-load.md` 里明确标注了更正。

协作平台当前会话未开放 project / issue / discussion 命令组，因此这些描述先以文件形式留存。
开通后用 `qc-cli issue create --project-id <id> --title '<标题>' --description-file <本目录>/<文件>`
逐条建 Issue；描述已含现象、证据、范围与验收标准，无需二次补写。

| 文件 | 标题 | 状态 |
|---|---|---|
| `wechat-appsecret.md` | 微信公众号 APPSECRET 已进入公开仓库 | 代码侧已完成；**轮换与清历史待本人** |
| `party-token.md` | 联机模式对所有已登录账号失效 | 代码已完成；端上验证待做 |
| `save-corruption.md` | 存档损坏会被静默清零 | 备份已完成；提示与 schema 待做 |
| `stamp-gate.md` | 缓存戳由内容哈希生成并有 CI 门禁 | 已完成 |
| `sw-cache.md` | SW 预热落空 / 重复下载 / 音频无上限 | 已完成；配音缓存迁移待做 |
| `curriculum-index.md` | 关卡索引 O(n²) | 已完成（9.6 ms → 0.20 ms） |
| `first-load.md` | 首屏请求数与 advanced.js | 待做（含前次 6.8 s 结论的更正） |
| `write-coalescing.md` | 每次答错触发 3 次全量写盘 | 待做（依赖 schema 版本化先行） |
| `release-109.md` | 1.0.9 APK 未发布 | 待做（涉及公开站点，需确认） |
| `backend-trust.md` | 后端信任与隐私四项 | 待做（在 smart-project-worker） |
| `repo-hygiene.md` | 仓库与契约卫生五项 | 待做 |

## 本次代码改动清单

```
.github/workflows/hugo.yml        新增 checks 作业，build needs checks
scripts/wx_credentials.py         新增：密钥统一取值
scripts/math/bump-cache.js        重写：全量内容哈希盖章（幂等）
scripts/math/stamp-check.js       新增：戳一致性校验，供 CI 拦截
scripts/push_*.py / gen_and_push.py   5 个脚本改为读环境变量
static/js/wc-auth.js              导出 getToken
static/math/js/party/api.js       改用 WorldCornerAuth.getToken()
static/math/js/storage.js         坏档先备份再降级，导出 corruptBackup()
static/math/js/curriculum.js      level/unit/badge/course 索引
static/math/js/content-core.js    VERSION → COURSE_STAMPS 逐课程戳
static/math/js/app.js             party 懒加载列表盖章
static/math/sw.js                 预热带戳、真 cache-first、音频独立缓存、删别名机制
static/math/index.html            CSP meta + 全部资源内容哈希戳
```

## 落地前的验证结果

同机 Node 22.14 实跑：

```
node scripts/math/stamp-check.js                 ✓ 缓存戳与内容一致
node scripts/math/content-tool.js check          ✓ 18 门课全部通过
node --test tests/math-*.test.cjs                51 通过 / 0 失败 / 1 跳过（824 ms）
node --test --experimental-sqlite test.mjs       2 通过 / 0 失败（联赛 Worker）
```
