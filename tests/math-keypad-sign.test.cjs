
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
  const htmlUtils = fs.readFileSync(path.join(__dirname, '../static/math/js/html-utils.js'), 'utf8');
  const browser = { window: {} };
  vm.runInNewContext(htmlUtils, browser);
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
  x.session.currentQ.requireExactRatio = true;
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

test('ordinary measurements accept exact equivalent forms, even with units', () => {
  const E = keypad().engine;
  const q = E.util.keypadQuestion('area', '求三角形面积。', '45.5', {unit:'平方厘米', numericValue:45.5});
  for (const v of ['45 1/2','91/2','182/4','45.50']) assert.ok(E.checkAnswer(q,v).correct,v);
  for (const v of ['45.50001','45 2/2','45 1/0','45.5%','45:5']) assert.ok(!E.checkAnswer(q,v).correct,v);
  const zero = {type:'keypad',answer:'0',numericValue:0};
  for (const v of ['1/10001','0.00001','-0.00001']) assert.ok(!E.checkAnswer(zero,v).correct,v);
  assert.ok(E.checkAnswer({type:'keypad',answer:'1/3'},'2/6').correct);
  assert.ok(!E.checkAnswer({type:'keypad',answer:'1/3'},'0.333333333333').correct);
});
test('explicit form requirements produce editable feedback before scoring', () => {
  const E = keypad().engine;
  for (const [prompt,answer,good,bad] of [
    ['写成最简分数','1/4','1/4',['2/8','0.25','1/0','0 1/4']],
    ['用最简假分数作答','7/3','7/3',['2 1/3','14/6']],
    ['用分数表示','2/20','1/10',['0.1']],
    ['保留两位小数','1.2','1.20',['1.2','1.200','6/5']],
    ['用一位小数表示','1','1.0',['1','1.00']],
    ['100% 写成小数','1','1',['1/1']],
    ['输入百分号前的数','25','25%',['25%%','%','2:5']]
  ]) {
    const q=E.util.keypadQuestion('format',prompt,answer);
    assert.ok(E.checkAnswer(q,good).correct,good);
    for(const v of bad) {
      assert.equal(E.keypadValueReady(v,q),false,v);
      assert.equal(E.checkAnswer(q,v).invalid,true,v);
    }
  }
  const ratio={type:'keypad',answer:'2:3',requireExactRatio:true};
  assert.ok(E.checkAnswer(ratio,'2：3').correct);
  for(const v of ['4:6','2:0','2:','2/3','2.0:3']) assert.ok(E.checkAnswer(ratio,v).invalid,v);
  assert.equal(E.checkAnswer(ratio,'3:2').correct,false);
});
test('incomplete or malformed entry never enables scoring', () => {
  const x=keypad();
  for(const v of ['', '-', '.', '1.', ':', '%', '1:', '1/0','1/00','1..2','2 3/2','1/2/3']) {
    assert.equal(x.engine.keypadValueReady(v,x.session.currentQ),false,v);
  }
  for(const k of ['1','.','.','2',':','%']) x.press(k);
  assert.equal(x.session.userAnswer,'1.2');
  x.press('CLEAR');
  for(const k of ['1','/','0']) x.press(k);
  assert.equal(x.check.disabled,true);
  x.press('BACK'); x.press('2');
  assert.equal(x.check.disabled,false);
});
test('integer race transport preserves exact answers without rounding near misses',()=>{
  const E=keypad().engine, q={type:'keypad'};
  assert.equal(E.answerForTransport('6/2',q),'3');
  assert.equal(E.answerForTransport('-3.00',q),'-3');
  assert.equal(E.answerForTransport('3.00001',q),'300001/100000');
  assert.equal(E.answerForTransport('6/2',{type:'choice'}),'6/2');
});
