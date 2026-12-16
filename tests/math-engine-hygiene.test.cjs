const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const jsDir = path.join(__dirname, '../static/math/js');
const source = name => fs.readFileSync(path.join(jsDir, name + '.js'), 'utf8');
const escapeRegExp = text => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function loadEngine() {
  const window = {};
  const context = vm.createContext({ window });
  for (const file of ['html-utils', 'engine']) vm.runInContext(source(file), context);
  return window.MathEngine;
}

test('choice fallback never fabricates answer-prefixed garbage options', () => {
  const engine = loadEngine();
  const q = engine.util.choiceQuestion('choice_garbage', '圆的周长等于？', '4π', ['2π', '4π'], { optionLimit: 4 });
  const values = Array.from(q.options, option => option.value);
  assert.equal(values.length, 4);
  assert.equal(new Set(values).size, 4);
  assert.equal(values.filter(value => value === '4π').length, 1);
  values.forEach(value => {
    assert.ok(String(value).trim() !== '');
    if (value !== '4π') assert.ok(!new RegExp('^' + escapeRegExp('4π') + '\\d+$').test(value), 'garbage option ' + value);
  });
  assert.ok(q.options.every(option => String(option.labelHtml || '').trim() !== ''));
  assert.equal(engine.checkAnswer(q, '4π').correct, true);

  const collapsed = engine.util.choiceQuestion('choice_collapsed', '能整除吗？', '能', ['能', '能'], { optionLimit: 4 });
  const collapsedValues = Array.from(collapsed.options, option => option.value);
  assert.equal(collapsedValues.length, 4);
  assert.equal(new Set(collapsedValues).size, 4);
  assert.equal(collapsedValues.filter(value => value === '能').length, 1);
  assert.ok(collapsedValues.every(value => !/^能\d+$/.test(value)));

  const small = engine.util.choiceQuestion('choice_small', '是或否？', '是', ['是'], { optionLimit: 2 });
  assert.equal(new Set(small.options.map(option => option.value)).size, 2);
});

test('explicit answerFormat wins over prompt regex and requireExactRatio', () => {
  const engine = loadEngine();
  const explicit = engine.util.keypadQuestion('format_explicit', '请用最简分数表示结果', '3/4', {
    requireExactRatio: true,
    answerFormat: 'any'
  });
  assert.equal(explicit.answerFormat, 'any');
  assert.equal(engine.nextKeypadValue('3', ':', 15, explicit), '3');
  assert.equal(engine.checkAnswer(explicit, '0.75').correct, true);

  const ratio = engine.util.keypadQuestion('format_ratio', '请用最简分数表示结果', '3:4', { answerFormat: 'ratio' });
  assert.equal(ratio.answerFormat, 'ratio');
  assert.equal(engine.nextKeypadValue('3', ':', 15, ratio), '3:');
  assert.equal(engine.checkAnswer(ratio, '3:4').correct, true);

  const inferred = engine.util.keypadQuestion('format_inferred', '请用最简分数表示结果', '3/4');
  assert.equal(inferred.answerFormat, 'reduced');
  assert.match(engine.keypadIssue('6/8', inferred) || '', /约分/);
});

test('keypad scoring strips percent from input and reference candidates alike', () => {
  const engine = loadEngine();
  const q = engine.util.keypadQuestion('percent_answer', '求这个数', '25%', { unit: '%' });
  assert.equal(q.answerFormat, 'percent');
  assert.equal(engine.checkAnswer(q, '25').correct, true);
  assert.equal(engine.checkAnswer(q, '25%').correct, true);
  assert.equal(engine.checkAnswer(q, '25％').correct, true);
  assert.equal(engine.checkAnswer(q, '0.25').correct, false);

  const accepted = engine.util.keypadQuestion('percent_accepted', '求这个数', '1', { unit: '%', accepted: ['100%'] });
  assert.equal(engine.checkAnswer(accepted, '100').correct, true);
  assert.equal(engine.checkAnswer(accepted, '100%').correct, true);

  const fullwidth = { type: 'keypad', answer: '50％', answerFormat: 'percent' };
  assert.equal(engine.checkAnswer(fullwidth, '50').correct, true);
});

test('shared strict escapeHtml replaces every local copy and map2d renders apostrophes safely', () => {
  const htmlPath = path.join(jsDir, 'html-utils.js');
  assert.ok(fs.existsSync(htmlPath), 'static/math/js/html-utils.js must exist');
  const window = {};
  vm.runInNewContext(fs.readFileSync(htmlPath, 'utf8'), { window });
  assert.equal(typeof window.MathHtml.escapeHtml, 'function');
  const raw = '<a href="x" data-y=\'z\'>&';
  const escaped = '&lt;a href=&quot;x&quot; data-y=&#39;z&#39;&gt;&amp;';
  assert.equal(window.MathHtml.escapeHtml(raw), escaped);
  assert.equal(window.MathHtml.escapeHtml(null), '');
  assert.equal(window.MathHtml.escapeHtml(undefined), '');
  assert.equal(window.MathHtml.escapeHtml(0), '0');

  for (const file of ['app', 'engine', 'map2d', 'tutor', 'party/party-app', 'sandbox-anim']) {
    const text = source(file);
    assert.ok(!/function\s+escapeHtml\s*\(/.test(text), file + '.js still defines a local escapeHtml');
    assert.ok(!/function\s+esc\s*\(/.test(text), file + '.js still defines a local esc helper');
    assert.match(text, /MathHtml\.escapeHtml/, file + '.js must use the shared MathHtml.escapeHtml');
  }

  const browser = {};
  const context = vm.createContext({ window: browser });
  for (const file of ['html-utils', 'engine', 'map2d']) vm.runInContext(source(file), context);
  assert.equal(browser.MathEngine.util.escapeHtml(raw), escaped);
  const container = { innerHTML: '', onclick: null };
  browser.MathMap2D.render(container, {
    units: [{ id: 'u', title: "Tom's unit", levels: [{ id: 'l1', title: "A's level", index: 1 }] }],
    completed: {},
    nextLevelId: 'l1'
  });
  assert.match(container.innerHTML, /Tom&#39;s unit/);
  assert.ok(!container.innerHTML.includes("Tom's unit"));
});
