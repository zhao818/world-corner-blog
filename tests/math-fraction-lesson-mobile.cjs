// Run with Playwright Core and a Chromium executable, like math-mobile-keyboard-smoke.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');
const root = path.resolve(__dirname, '../static');
const origin = 'http://math-local.test';

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  try {
    for (const width of [320, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 680 }, isMobile: true, hasTouch: true });
      page.setDefaultTimeout(10000);
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) return route.abort();
        const file = path.resolve(root, '.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''));
        return file.startsWith(root + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()
          ? route.fulfill({ path: file }) : route.fulfill({ status: 404 });
      });
      await page.addInitScript(() => {
        if (localStorage.getItem('wc_math_quest_v1')) return;
        const completed = {};
        for (let i = 1; i <= 8; i++) completed['g7_u1_l'+i] = { stars: 3, perfect: true, bestAcc: 100 };
        localStorage.setItem('wc_math_quest_v1', JSON.stringify({ completed, settings: { mapView: '2d' } }));
      });
      await page.goto(origin + '/math/');
      await page.locator('[data-course=g7]').tap();
      await page.waitForFunction(() => MathContent.isLoaded('g7'));
      await page.locator('[data-view="2d"]').tap();
      const card = page.locator('[data-m2d-level=g7_u1_l7]');
      await card.tap();
      const example = page.locator('#lesson-example');
      await example.waitFor({ state: 'visible' });
      assert.match(await example.innerText(), /不用通分/);
      const fractions = await example.locator('.lesson-fraction').evaluateAll(els => els.map(el => ({
        name: el.getAttribute('aria-label'), sign: el.firstChild.nodeValue, outer: el.getBoundingClientRect().width,
        top: el.querySelector('.m-num').getBoundingClientRect().top,
        bottom: el.querySelector('.m-den').getBoundingClientRect().top,
      })));
      assert.deepEqual(fractions.map(x => x.name), ['负6分之7','负6分之5','负6分之7','6分之5','负6分之2','负3分之1']);
      assert.ok(fractions.every(x => x.top < x.bottom && x.outer > 0));
      assert.equal(fractions[0].sign, '−');
      assert.equal(await example.evaluate(el => el.scrollWidth <= el.clientWidth), true);
      const result = await page.evaluate(() => {
        const E = MathEngine;
        const checks = Array.from({length: 40}, () => E.generateSkillQuestion('g7_u1_l7_s1'));
        const box = document.createElement('div');
        function rendered(html) {
          box.innerHTML = html;
          E.typesetFractions(box);
          return box.querySelectorAll('.lesson-fraction').length;
        }
        return {
          all: checks.every(q => rendered(q.promptHtml) >= 2 && rendered(q.explanationHtml) >= 3 &&
            /^-?\d+(?:\/\d+)?$/.test(q.answer) && E.checkAnswer(q, q.answer).correct),
          signed: checks.some(q => q.answer.startsWith('-'))
        };
      });
      assert.deepEqual(result, {all:true,signed:true});
      const safety = await page.evaluate(() => {
        const E = MathEngine, node = document.createElement('div');
        node.innerHTML = '<b>−5/6</b>；3:5；2026/12/7；1.5/2；https://example.com/?q=1/2 <code>7/8</code>' +
          '<svg viewBox="0 0 12 12"><text>1/3</text></svg>' + E.formatMath('-7/6');
        E.typesetFractions(node);
        E.typesetFractions(node);
        const old = E.formatMath('-7/6');
        MathStorage.recordMistake('g7_u1_l7_s1', 'fractions', old, 'answer: -1/3');
        const saved = MathStorage.get().mistakes.find(m => m.skillId === 'g7_u1_l7_s1');
        return { count: node.querySelectorAll('.lesson-fraction').length, text: E.mathPlainText(node.innerHTML), saved: saved.promptText };
      });
      assert.deepEqual(safety, { count: 2, text: '−5/6；3:5；2026/12/7；1.5/2；https://example.com/?q=1/2 7/81/3−7/6', saved: '-7/6' });
      if (process.env.FRACTION_QA_SCREENSHOT && width === 390) await page.screenshot({path:process.env.FRACTION_QA_SCREENSHOT});
      console.log('PASS: '+width+'px negative fraction lesson, aligned signs and fraction bars, answer grading');
      await page.reload();
      await page.locator('[data-target=review]').tap();
      await page.locator('.mistake-q .lesson-fraction').waitFor({ state: 'visible' });
      assert.equal(await page.locator('.mistake-q .lesson-fraction').getAttribute('aria-label'), '负6分之7');
      assert.equal(await page.locator('.mistake-tip .lesson-fraction').getAttribute('aria-label'), '负3分之1');
      await page.locator('[data-target=map]').tap();
      await page.locator('[data-course=g7]').tap();
      await page.locator('[data-view="2d"]').tap();
      await page.evaluate(() => {
        const E=MathEngine, previous=E.generateLevelQuestions;
        const params={a:6,b:3,c:7,d:2};
        E.generateLevelQuestions=function(level){
          if(level.id!=='g7_u1_l9')return previous.apply(this,arguments);
          const skills = MathContent.get('g7').skills;
          const make = (id, args) => skills[id].make(Object.assign({}, MathQuestHelpers, {
            int: key => args[key.slice(-1)]
          }));
          return [make('g7_u1_l9_s3',params), make('g7_u1_l9_s1',{a:11,b:7,c:4,d:2})];
        };
      });
      await page.locator('[data-m2d-level=g7_u1_l9]').tap();
      const formula = page.locator('#lesson-formula');
      await formula.waitFor({state:'visible'});
      const terms = await formula.locator('.lesson-fraction').evaluateAll(nodes => nodes.map(el => {
        const num=el.querySelector('.m-num'), den=el.querySelector('.m-den');
        return [num.textContent,den.textContent,num.getBoundingClientRect().top<den.getBoundingClientRect().top,
          num.getBoundingClientRect().width===den.getBoundingClientRect().width];
      }));
      assert.deepEqual(terms,[['(−a)','(−b)',true,true],['a','b',true,true],['a','(−b)',true,true],['a','b',true,true]]);
      assert.equal(await page.locator('#lesson-intro .lesson-fraction').count(),4);
      assert.equal(await formula.evaluate(el=>el.scrollWidth<=el.clientWidth),true);
      const pair = await page.evaluate(()=>{
        const e=document.createElement('div');
        e.innerHTML=MathEngine.formatMath('(x+1)/(x−2)')+'；m/s；kg/m；2026/12/7；3:5';
        MathEngine.typesetFractions(e);
        return [e.querySelectorAll('.lesson-fraction').length,MathEngine.mathPlainText(e.innerHTML)];
      });
      assert.deepEqual(pair,[1,'(x+1)/(x−2)；m/s；kg/m；2026/12/7；3:5']);
      const polish=await page.evaluate(()=>{
        const root=document.createElement('div');
        root.innerHTML='<p>化简 (x² − 9)/(x − 3)，再看 (x + 1)/((x − 1)(x + 2))、16x / 11x。</p>'+
          '<p>2 又 3/5 和 −3 又 1/4；x^7；3/4x；100 km/h；m/s；2026/12/7；3:5。</p>';
        MathEngine.typesetFractions(root);
        MathEngine.typesetFractions(root);
        return {
          fractions:Array.from(root.querySelectorAll('p:first-child .lesson-fraction'),e=>MathEngine.mathPlainText(e.outerHTML)),
          mixed:Array.from(root.querySelectorAll('.mixedNumber'),e=>MathEngine.mathPlainText(e.outerHTML)),
          text:MathEngine.mathPlainText(root.innerHTML)
        };
      });
      assert.deepEqual(polish.fractions,['(x² − 9)/(x − 3)','(x + 1)/((x − 1)(x + 2))','16x/11x']);
      assert.deepEqual(polish.mixed,['2 3/5','−3 1/4']);
      assert.match(polish.text,/x⁷；3\/4x；100 km\/h；m\/s；2026\/12\/7；3:5/);
      if(process.env.SYMBOL_QA_SCREENSHOT && width===390) await page.screenshot({path:process.env.SYMBOL_QA_SCREENSHOT});
      console.log('PASS: '+width+'px grade 7 level 9 symbolic formula and untouched units/dates');
      await page.locator('#btn-start-quiz').tap();
      const prompt=page.locator('#quiz-prompt');
      const mix=prompt.locator('.mixedNumber');
      assert.equal(await mix.evaluate(el=>getComputedStyle(el).whiteSpace),'nowrap');
      assert.equal(await mix.locator('.m-num').innerText(),'1');
      assert.equal(await mix.locator('.m-den').innerText(),'9');
      assert.equal(await prompt.evaluate(el=>MathEngine.mathPlainText(el.innerHTML)),'计算：−6 1/9 ÷ 1/3 = ？');
      const keyTap=key=>page.locator('[data-key="'+key+'"]').tap();
      for (const key of ['-','5','5','/']) await keyTap(key);
      const preview=page.locator('#keypad-value .typedFraction');
      assert.equal(await preview.locator('.m-num').innerText(),'55');
      assert.equal(await preview.locator('.typedDenomEmpty').innerText(),'□');
      assert.equal(await page.locator('#btn-check-answer').isEnabled(),false);
      await keyTap('3');
      assert.equal(await preview.locator('.m-den').innerText(),'3');
      assert.equal(await preview.evaluate(el=>MathEngine.mathPlainText(el.outerHTML)),'−55/3');
      assert.equal(await preview.evaluate(el=>el.querySelector('.m-num').getBoundingClientRect().top < el.querySelector('.m-den').getBoundingClientRect().top), true);
      await keyTap('BACK');
      assert.equal(await preview.locator('.m-den').innerText(),'□');
      await keyTap('CLEAR');
      for(const key of ['-','1','8','MIXED']) await keyTap(key);
      assert.equal(await preview.locator('.typedWhole').innerText(),'18');
      assert.equal(await preview.locator('.typedDenomEmpty').count(),2);
      for(const key of ['1','/','0']) await keyTap(key);
      assert.equal(await page.locator('#btn-check-answer').isEnabled(),false);
      for(const key of ['BACK','3']) await keyTap(key);
      assert.equal(await preview.getAttribute('aria-label'),'负18又3分之1');
      assert.equal(await preview.locator('.m-den').innerText(),'3');
      await page.locator('#btn-check-answer').tap();
      await page.locator('.feedback-drawer.is-correct').waitFor({ state:'visible' });
      await page.locator('#btn-next-question').tap();
      await page.evaluate(()=>{
        const grade=MathEngine.checkAnswer;
        MathEngine.checkAnswer=(q, answer)=>{
          const result=grade(q,answer);
          window.__matchGrade={left:q.left,right:q.right,expected:q.answer,answer,result};
          return result;
        };
      });
      const match = page.locator('.match-item');
      const stacked = async () => {
        assert.equal(await match.count(),4);
        assert.equal(await match.locator('.m-frac').count(),4);
        assert.equal(await match.evaluateAll(nodes=>nodes.every(n=>!n.textContent.includes('/'))),true);
      };
      await stacked();
      const left = page.locator('.match-item.left');
      const right = page.locator('.match-item.right');
      for (let i=0;i<2;i++) {
        await left.nth(i).tap();
        await stacked();
        const matchSign = (i === 0 ? '11/7' : '−11/7');
        const texts = await right.evaluateAll(nodes=>nodes.map(n=>{
          const label=n.cloneNode(true);
          label.querySelector('.match-badge')?.remove();
          return MathEngine.mathPlainText(label.innerHTML);
        }));
        const target = texts.indexOf(matchSign);
        assert.notEqual(target, -1, JSON.stringify(texts));
        await right.nth(target).tap();
        await stacked();
      }
      await left.first().tap();
      await stacked();
      await right.locator('xpath=./self::button[not(contains(@class,"paired"))]').tap();
      await stacked();
      await page.locator('#btn-check-answer').tap();
      assert.equal(await page.evaluate(()=>window.__matchGrade?.result.correct), true, JSON.stringify(await page.evaluate(()=>window.__matchGrade)));
      await page.locator('.feedback-drawer.is-correct').waitFor({ state:'visible' });
      console.log('PASS: '+width+'px mixed-number entry and scoring; fraction cards stay stacked through pairing and re-pairing');
      await page.close();
    }
  } finally { await browser.close(); }
}
main().catch(err => { console.error(err); process.exitCode = 1; });
