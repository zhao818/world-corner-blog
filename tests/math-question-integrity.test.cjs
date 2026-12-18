const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const source = name => readFileSync(join(__dirname, '..', 'static', 'math', 'js', name + '.js'), 'utf8');
function game(random = () => 0.25) {
  const window = {};
  const math = Object.create(Math);
  math.random = random;
  const context = vm.createContext({ window, Math: math });
  vm.runInContext(source('html-utils'), context);
  vm.runInContext(source('engine'), context);
  vm.runInContext(source('curriculum'), context);
  return window;
}
function coefficients(factors) {
  const terms = Array.from(factors.matchAll(/\(x(?: ([+−]) (\d+))?\)/g));
  assert.equal(terms.length, 2, 'every option must be two well-formed factors');
  const [a, b] = terms.map(term => term[1] ? Number(term[2]) * (term[1] === '−' ? -1 : 1) : 0);
  return (a + b) + ',' + (a * b);
}

test('difference-of-squares choice does not mark an equivalent factorization wrong', () => {
  const rng = [0.4, 0]; // p=+2, q=−2, exercising commutative equivalent distractor
  const { MathEngine } = game(() => rng.length ? rng.shift() : 0.25);
  const q = MathEngine.generateSkillQuestion('quadratic_factor');
  assert.equal(q.type, 'choice');
  assert.match(q.promptHtml.replace(/<[^>]*>/g, ''), /x² − 4/);
  const expanded = Array.from(q.options, option => coefficients(option.value));
  assert.equal(expanded.length, 4);
  assert.equal(new Set(expanded).size, 4);
  assert.equal(expanded.filter(pair => pair === '0,-4').length, 1);
  assert.equal(MathEngine.checkAnswer(q, q.answer).correct, true);
});

test('generated quadratic choice options have exactly one polynomial equivalent to the answer', () => {
  let state = 20261204;
  const { MathEngine } = game(() => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2**32;
  });
  for (let i = 0; i < 500; i += 1) {
    const q = MathEngine.generateSkillQuestion('quadratic_factor');
    if (q.type === 'keypad') {
      assert.equal(q.visualHtml, '', 'a roots diagram must not reveal the larger root');
    } else {
      const expanded = Array.from(q.options, option => coefficients(option.value));
      assert.equal(new Set(expanded).size, 4, q.promptHtml);
      assert.equal(q.visualHtml, '', 'a labeled roots diagram must not reveal the factors');
    }
  }
});

test('triangle diagrams mark unknown quantities while preserving the givens', () => {
  const { MathEngine } = game();
  for (const skill of ['angle_sum', 'pythagorean_hyp', 'pythagorean_leg']) {
    const q = MathEngine.generateSkillQuestion(skill);
    assert.equal(q.type, 'keypad');
    const labels = Array.from(q.visualHtml.matchAll(/<text[^>]*>([^<]+)<\/text>/g), m => m[1]);
    const givens = Array.from(q.promptHtml.matchAll(/<strong>(\d+°?)<\/strong>/g), m => m[1]);
    assert.deepEqual(labels.filter(label => label !== '?').sort(), givens.sort(), skill);
    assert.equal(labels.filter(label => label === '?').length, 1, skill);
  }
});

test('every lesson generates playable questions and accepts the declared answers', () => {
  const { MathEngine, MathCurriculum } = game();
  const levels = MathCurriculum.getAllLevels();
  assert.ok(levels.length > 0);
  for (const level of levels) {
    const questions = MathEngine.generateLevelQuestions(level);
    assert.ok(questions.length > 0, level.id);
    for (const q of questions) {
      const expected = q.type === 'step_blocks' ? q.answerOrder : q.type === 'visual_bar' ? q.targetCells : q.answer;
      assert.equal(MathEngine.checkAnswer(q, expected).correct, true, level.id + ' / ' + q.skillId);
      if (q.type === 'choice') assert.equal(q.options.filter(option => option.value === q.answer).length, 1, q.promptHtml);
      if (q.type === 'number_line') assert.ok(q.answer >= q.min && q.answer <= q.max, q.promptHtml);
    }
  }
});