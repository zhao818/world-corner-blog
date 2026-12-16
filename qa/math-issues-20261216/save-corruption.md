# 存档损坏会被静默清零，且没有 schema 版本迁移

## 现象与证据

`static/math/js/storage.js:240` 原实现：

```js
try {
  var text = global.localStorage.getItem(STORAGE_KEY);
  if (text) { state = normalize(JSON.parse(text)); }
  else { state = defaultState(); }
} catch (e) {
  state = defaultState();   // 坏文本就地丢弃
}
```

Android WebView 被系统在写入途中回收，`localStorage` 里就会留下截断文本。上面这段把它
直接判为默认档，而下一次 `save()`（几乎每个交互都会调用）就把这份唯一可恢复的原文覆盖了。
用户表现为「进度全没了」，且无任何提示。

另外 `version: 1` 只在 `storage.js:25` 写入过，**全代码库没有任何地方读它**——没有迁移机制，
未来的字段变更只能靠 `normalize()` 兜底。

## 已完成

解析失败时先把原文另存为 `wc_math_quest_corrupt_v1`，再降级到默认档，并导出
`MathStorage.corruptBackup()` 供界面提示与后续恢复使用。核心改动：

```js
} catch (e) {
  state = defaultState();
  if (text) {
    corruptText = text;
    try { global.localStorage.setItem(CORRUPT_KEY, text); } catch (_) {}
  }
}
```

## 待办（本 Issue 不关闭）

1. 界面提示：检测到 `corruptBackup()` 非空时，在个人页给一条「发现损坏的旧存档，可尝试恢复」，
   走既有 `MQ1:` 存档码路径恢复，不要新增格式。
2. `version` 真正落地：读取 → 比对 → 按版本链迁移，每次大改保留 `.bak`。
   必须在写盘合帧之前完成，顺序不能颠倒。

## 验收标准

- 手工向 `wc_math_quest_v1` 写入截断 JSON 后重载页面：出现可恢复提示，
  且 `wc_math_quest_corrupt_v1` 中的文本与写坏的原文逐字节相同。
- 连续崩溃恢复不覆盖已有备份（保留最早的一份或提示冲突）。
- `node --test tests/math-progress.test.cjs` 保持通过。
