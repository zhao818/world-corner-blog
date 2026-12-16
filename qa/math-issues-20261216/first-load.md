# 首屏请求数与 advanced.js 急切加载（含前次结论更正）

## 更正声明

上一轮审查我给出「冷启动 FCP 6.8 秒，27 个同步脚本串行化」的结论。
**该数字不成立，已用受控复测推翻**：那次测量取自浏览器首次启动，混入了
DNS + TLS + 代理建冷连接的开销，不是页面自身的成本。

受控复测方法：注销 Service Worker、清空全部 Cache Storage、带 cache-buster 参数导航，
确保字节级冷加载：

| 指标 | 冷加载（受控） | 热缓存 |
|---|---|---|
| TTFB | 806 ms | 194 ms |
| DCL | **1,572 ms** | 534 ms |
| 全部资源结束 | 2,463 ms | — |
| 资源数 | 41 | 32 命中缓存 |

关键证据：41 个资源的 `startTime` 全部落在 817–819 ms 区间，即**浏览器是并行下载的，
没有串行化**。渲染阻塞资源只有 4 个样式表（styles / advanced-explore / wc-share-app / party）。

所以真实结论是：首屏不是「慢」，而是「请求多 + 建连敏感」。在弱网或代理链路上，
41 个请求的放大效应仍然真实存在，但优先级应从 P1 降到 P2，不应按 6.8 秒去排工期。

## 仍然成立的问题

1. **`content-index.js` 带错了东西**：405 KB 原始 / 57 KB 压缩，其中 `levels[]` 占 163 KB，
   而走到第 1 题只需约 22 KB。pretty-print 的空格额外浪费 150 KB。
   18 门课 / 175 单元 / 1,056 关全部在解析期实体化（curriculum.js:171-197），
   而 app.js:266 一次只渲染一门课。
2. **`content/advanced.js` 被急切加载**（index.html:812，14,786 B 压缩），
   它本身也在懒加载索引里。
3. **katex（77 KB 压缩，单个最大资源）原先完全没有 `?v=`**，
   在 cache-first 的 SW 下等于永久钉死。已由 bump-cache.js 补上内容哈希。

## advanced.js 不能直接删标签（已验证，故本次未做）

`app.js:2606` 已有前置门：

```js
if (advanced && global.MathAdvancedExplore && global.MathCurriculum.getCourse('advanced') &&
    global.MathContent.isLoaded('advanced')) { advanced.hidden = false; ... }
```

而 `advanced-explore.js:148` 的 `bindWarmup` 同步读
`global.MathContent.get('advanced').units`，无守卫。
若只是删掉 script 标签，`isLoaded('advanced')` 启动时为 false →
「探索」入口**静默消失**，除非先 `MathContent.load('advanced', cb)` 再绑定。
这是一处功能回归，不是省 14 KB 的买卖，因此挪到本 Issue 处理。

## 建议做法

1. `MathAdvancedExplore.bindWarmup` 内部自行 `ensureCourse` 后再取 units，
   调用方不再假设已加载；然后从 index.html 移除该标签。
2. `content-index.js` 拆分：课程骨架留在首屏，`levels[]` 独立成按需文件。
3. 若要继续压请求数，考虑合并小包（retry-insight / forum-entry / feedback-viewport /
   peer-hints 各 1–3 KB，共 4 个请求换 1 个）。
   **注意**：引入打包器会与刚建好的 `bump-cache.js` / `stamp-check.js` 冲突
   （它们按源文件粒度盖章）。真要打包，戳体系必须一起改，别做成半套。

## 验收标准

- 受控冷加载 DCL 保持 ≤1.6 s，资源数下降。
- 「探索」入口在未预加载 advanced 的情况下仍正常出现。
- 首屏 JS 解析期实体化的关卡数显著下降（可用 `performance.memory` 或堆快照佐证）。
