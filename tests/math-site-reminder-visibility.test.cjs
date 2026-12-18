const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const src = fs.readFileSync('static/js/site-reminder.js', 'utf8');

test('403（未登录/非白名单）显示授权提示，而不是把浮窗整块摘掉', () => {
  assert.match(src, /登录状态已失效或当前账号未获授权/, 'forbidden 需映射为可见的授权提示文案');
  assert.doesNotMatch(src, /wrap\.remove\(\)/, '不得静默移除浮窗：未登录访客也要能看到订阅入口');
  assert.match(src, /failureText/, '错误码需经 failureText 统一映射为中文提示');
});

test('其他故障（网络/503）仍保留可见的降级文案', () => {
  const i = src.indexOf('提醒服务还没上线');
  assert.ok(i > 0, '需保留非 403 故障的降级提示');
  assert.match(src.slice(i - 260, i), /btn\.textContent/, '降级前先复位按钮文案');
});
