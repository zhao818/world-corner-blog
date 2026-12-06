
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../static/math/js/app.js'), 'utf8');
const start = source.indexOf('  function handleKeypadPress(');
const end = source.indexOf('  function checkCurrentAnswer(', start);
assert.ok(start !== -1 && end > start);
function keypad(value = '') {
  const buttons = {
    'keypad-display': { classList: { add() {}, remove() {} } },
    'keypad-value': {},
    'btn-check-answer': { disabled: true }
  };
  const session = { checked: false, currentQ: { type: 'keypad' }, userAnswer: value };
  const code = fs.readFileSync(path.join(__dirname, '../static/math/js/engine.js'), 'utf8');
  const browser = { window: {} };
  vm.runInNewContext(code, browser);
  const c = { session, global: browser.window, Sound: { tap() {} }, $: key => buttons[key] };
  vm.runInNewContext(source.slice(start, end), c);
  return { session, press: c.handleKeypadPress, display: buttons['keypad-value'], check: buttons['btn-check-answer'], engine: browser.window.MathEngine };
}
test('negative sign can be entered first but sign alone is not an answer', () => {
  const x = keypad();
  x.press('-');
  assert.equal(x.display.textContent, '-');
  assert.equal(x.check.disabled, true);
  x.press('6');
  assert.equal(x.session.userAnswer, '-6');
  assert.equal(x.check.disabled, false);
  x.press('-');
  assert.equal(x.session.userAnswer, '6');
});
test('negative fraction, backspace, clear, and ratio logic remain intact', () => {
  const x = keypad();
  x.press('/');
  assert.equal(x.session.userAnswer, '');
  for (const key of ['-', '3', '/']) x.press(key);
  assert.equal(x.check.disabled, true);
  assert.match(x.display.innerHTML, /typedDenomEmpty/);
  x.press('/');
  assert.equal(x.session.userAnswer, '-3/');
  x.press('4');
  assert.equal(x.check.disabled, false);
  assert.match(x.display.innerHTML, /4分之3/);
  assert.equal(x.session.userAnswer, '-3/4');
  x.press('CLEAR');
  x.press('-');
  x.press('BACK');
  assert.equal(x.session.userAnswer, '');
  assert.equal(x.check.disabled, true);
  for (const key of ['2', ':', '3', '-']) x.press(key);
  assert.equal(x.session.userAnswer, '2:3');
});

test('mixed input keeps whole, numerator and denominator separate, and negative applies to all of it', () => {
  const x = keypad();
  for (const k of ['-', '1','8','MIXED']) x.press(k);
  assert.match(x.display.innerHTML, /typedWhole">18/);
  assert.equal(x.check.disabled, true);
  x.press('1');
  assert.match(x.display.innerHTML, /m-num">1/);
  for (const k of ['/','0']) x.press(k);
  assert.equal(x.check.disabled, true);
  x.press('BACK');
  x.press('3');
  assert.match(x.display.innerHTML, /负18又3分之1/);
  assert.equal(x.session.userAnswer, '-18 1/3');
  assert.equal(x.check.disabled, false);
  assert.equal(x.engine.answerForTransport(x.session.userAnswer), '-55/3');
  const q={type:'keypad', answer:'-55/3'};
  assert.equal(x.engine.checkAnswer(q,x.session.userAnswer).correct,true);
  assert.equal(x.engine.checkAnswer(q,'18 1/3').correct,false);
  assert.equal(x.engine.checkAnswer({type:'keypad',answer:'181/3'},'18 1/3').correct,false);
  assert.equal(x.engine.checkAnswer({type:'keypad',answer:'4:3',requireExactRatio:true},'1 1/3').correct,false);
  assert.equal(x.engine.keypadValueReady('1 4/3'),false);
  assert.equal(x.engine.parseNumeric('−18 1/3'),-55/3);
  x.press('CLEAR');
  assert.equal(x.session.userAnswer,'');
});
