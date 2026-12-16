# 关卡索引 O(n²)，每次渲染重建上千元素数组

## 现象与证据

`static/math/js/curriculum.js` 的 `getLevelById()` 原本每次都调用 `getAllLevels()`
重建一个 1,000+ 元素的数组再线性查找：

```js
function getAllLevels() {
  var all = [];
  units.forEach(function (u) { u.levels.forEach(function (l) { all.push(l); }); });
  return all;
}
function getLevelById(id) {
  var all = getAllLevels();                       // 每次重建
  for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  return null;
}
```

`getUnitByLevelId` / `getCourseOfLevel` 建立在其上，于是
`app.js:114 getNextPlayableLevel()` 的 `getAllLevels().filter(l => getCourseOfLevel(l.id))`
变成 O(n²)：每次调用产生 1,000+ 个临时数组。

触发点密集：`renderMapTab`（app.js:263）、每次云同步后（1260-1261）、每关结束（2454→2465）、
3056、3081。审查实测旧实现 **9.6 ms/次**（桌面 Node），估算中低端 Android WebView 50–150 ms，
正好卡在地图重渲染那一刻。

## 已完成

载入时构建一次索引，查找降为 O(1)：

```js
var levelIndex = Object.create(null);   // 同理 unitIndex / badgeIndex / courseIndex
units.forEach(function (u) {
  unitIndex[u.id] = u;
  u.levels.forEach(function (l) { levelIndex[l.id] = l; allLevels.push(l); });
});
function getLevelById(id) { return levelIndex[id] || null; }
```

共享 `allLevels` 前已确认安全：`getAllLevels()` 仅 3 个调用点
（app.js:117 `.filter`、curriculum.js:206、retry-insight.js:65），
无任何调用方对返回数组做 `sort/push/splice/reverse` 改写。

## 实测收益

同机同数据（1,056 关）：

| | 旧 | 新 |
|---|---|---|
| `getLevelById` 单次 | 重建 1,000+ 数组后线性扫描 | 0.0001 ms |
| `getNextPlayableLevel` 等价整轮遍历 | ~9.6 ms | **0.20 ms** |

约 **48 倍**。`node --test tests/math-*.test.cjs` 51 通过 0 失败。

## 验收标准

- 上述基准保持。
- 地图重渲染时不出现长任务（DevTools Performance 无 >50 ms 的 Scripting 块）。
