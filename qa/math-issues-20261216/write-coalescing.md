# 每个错误答案触发 3 次全量同步写盘，且写失败几乎不可见

## 现象与证据

一次「答错」在同一个点击回调里连续触发三次完整存档序列化：

```
app.js:2265  recordStudyAnswer  → storage.js:312  save()
app.js:2335  loseHeart          → storage.js:341  save()
app.js:2339  recordMistake      → storage.js:384  save()
```

每次都是 `JSON.stringify(state)` + `localStorage.setItem`，实测存档约 **31.6 KB**
（200 次通关 + 30 条错题规模）。`app.js` 全文无 debounce、无批量写。
写入正好卡在反馈抽屉做动画的那一帧，是 Android WebView 上可感知的卡顿来源。
答对一次也有 2 次写（312 + 417）。

更严重的是失败不可见：`save()` 返回 false，但 19 个调用点里 **18 个忽略返回值**
（storage.js 内部 288/312/323/329/335/341/345/417/422/426/436/485/503/604/615/624/691/710/720），
只有 app.js:2366 一处会提示。配额写满时，`completeLevel` 的写入（485）会静默丢掉 XP 和通关记录。

另有 6 个游离 key 挤占同一配额：app.js:1238/1272/1373/1475、retry-insight.js:25、
tutor.js:453、party/api.js:20。

## 建议做法

1. 同一事件循环内合并写入：`save()` 置脏标记，microtask 里真正落盘一次。
   注意与 `pagehide` / `visibilitychange` 配合，退出前必须强制刷一次，否则丢最后一步。
2. 18 个忽略返回值的调用点收敛到一个 `persistOrWarn()`；失败时明确告诉用户
   「本机空间不足，进度未保存」，并引导登录走云存档。
3. 存档瘦身：错题只留必要字段，配音登记表等静态数据移出 localStorage。

## 验收标准

- 连续答错一题，`setItem` 调用次数为 1（可用包装 localStorage 计数验证）。
- 模拟配额写满（预先塞满其他 key）：出现明确提示，且不丢本次通关。
- 退到后台再杀进程，最后一次作答仍被记录。

## 依赖顺序

**先做存档 schema 版本化**（见 save-corruption.md），再改写入策略。
顺序颠倒会让迁移逻辑和合帧逻辑互相掩盖问题，出错时无法定位是哪一层丢的数据。
