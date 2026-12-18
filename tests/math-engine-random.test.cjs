const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const JS_DIR = path.join(__dirname, '..', 'static', 'math', 'js');
const HTML_UTILS_JS = fs.readFileSync(path.join(JS_DIR, 'html-utils.js'), 'utf8');
const ENGINE_JS = fs.readFileSync(path.join(JS_DIR, 'engine.js'), 'utf8');
const CORE_JS = fs.readFileSync(path.join(JS_DIR, 'content-core.js'), 'utf8');

function loadEngine() {
  const window = {};
  const ctx = vm.createContext({ window, Math, Date, console });
  vm.runInContext(HTML_UTILS_JS, ctx);
  vm.runInContext(ENGINE_JS, ctx);
  vm.runInContext(CORE_JS, ctx);
  return { H: window.MathQuestHelpers, E: window.MathEngine };
}

test('nextInt and nextPattern avoid consecutive repeats and fixed short periods over 100 runs', () => {
  const { E } = loadEngine();
  const ints = [];
  const patterns = [];
  for (let i = 0; i < 100; i++) {
    ints.push(E.util.nextInt('rand_skill', 10, 15));
    patterns.push(E.util.nextPattern('pat_skill', 4));
  }
  for (let i = 1; i < ints.length; i++) {
    assert.notEqual(ints[i], ints[i - 1], 'nextInt should not repeat consecutively');
    assert.notEqual(patterns[i], patterns[i - 1], 'nextPattern should not repeat consecutively');
  }
  assert.equal(new Set(ints).size, 6);
  assert.equal(new Set(patterns).size, 4);
  const notPureCycle4 = patterns.some((v, idx) => idx >= 4 && v !== patterns[idx - 4]);
  assert.equal(notPureCycle4, true);
});

test('keypad check accepts percentage answers even when candidate carries trailing %', () => {
  const { E } = loadEngine();
  const q = {
    type: 'keypad',
    unit: '%',
    promptHtml: '0.25 写成百分数（填百分号前的数）是多少？',
    answer: '25%',
  };
  assert.equal(E.checkAnswer(q, '25%').correct, true);
  assert.equal(E.checkAnswer(q, '25').correct, true);
  assert.equal(E.checkAnswer(q, '30%').correct, false);
});
