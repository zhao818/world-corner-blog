const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const src = fs.readFileSync('static/js/site-reminder.js', 'utf8');

test('403（未登录/非白名单）时隐藏浮窗，而不是显示“还没上线”', () => {
  assert.match(src, /r\.status === 403/, 'api() 需把状态码交给调用方判定');
  assert.match(src, /wrap\.remove\(\)/, '403 分支必须把浮窗摘掉');
});

test('其他故障（网络/503）仍保留可见的降级文案', () => {
  const i = src.indexOf('提醒服务还没上线');
  assert.ok(i > 0, '需保留非 403 故障的降级提示');
  assert.match(src.slice(i - 260, i), /btn\.textContent/, '降级前先复位按钮文案');
});
