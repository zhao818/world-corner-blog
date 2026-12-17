const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const src = fs.readFileSync('static/sw.js', 'utf8');

test('主站通知点击不得跳走 /math/ 标签页', () => {
  const i = src.indexOf("addEventListener('notificationclick'");
  assert.ok(i > 0, 'notificationclick 处理器需存在');
  const body = src.slice(i, i + 900);
  assert.match(body, /pathname\.startsWith\('\/math\/'\)/, '候选窗口必须排除 /math/');
  assert.match(body, /openWindow\(target\)/, '无合格窗口时回落到 openWindow');
});

test('math 侧 SW 仍按自己的 scope 过滤，不受主站改动影响', () => {
  const math = fs.readFileSync('static/math/sw.js', 'utf8');
  const i = math.indexOf("addEventListener('notificationclick'");
  assert.ok(i > 0);
  assert.match(math.slice(i, i + 900), /\/math\//);
});
