// Run: PLAYWRIGHT_CHROMIUM_EXECUTABLE=<optional installed browser> node tests/math-mobile-keyboard-smoke.cjs
// Browser dependencies: playwright-core plus Chromium (bundled or installed).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || 'playwright-core');
const root = path.resolve(__dirname, '../static');
const origin = 'http://math-local.test';

async function mockSite(page) {
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort(); // No live tutor or sync calls.
    const file = path.resolve(root, '.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      return route.fulfill({ status: 404, body: 'Not found' });
    }
    return route.fulfill({ path: file });
  });
}
async function run(){
  const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
  try {
    const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:360,height:740}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await mockSite(p);
    await p.addInitScript(()=>{
      if (!localStorage.getItem('wc_math_quest_v1')) {
        const done={stars:3,bestAcc:100,plays:1,perfect:true};
        localStorage.setItem('wc_math_quest_v1',JSON.stringify({
          completed:{adv_u1_l1:done,adv_u1_l2:done,adv_u1_boss:done},settings:{mapView:'2d'}
        }));
      }
    });
    await p.goto(origin+'/math/');
    const summary=p.locator('#advanced-explore-entry summary');
    const picker=p.locator('[data-adv-unit]');
    await summary.tap();
    assert.equal(await picker.locator('option').count(),14);
    assert.equal(await picker.inputValue(),'adv_u2');
    await picker.selectOption('adv_u5');
    await p.locator('[data-adv-start]').tap();
    await p.locator('#stage-lesson').waitFor();
    assert.match(await p.locator('#lesson-title').innerText(),/矩形和/);
    const readout=p.locator('#lesson-visual .adv-readout');
    assert.match(await readout.innerText(),/4 段 · 估计 6 升/);
    await p.locator('[aria-label="增加分段"]').tap();
    assert.match(await readout.innerText(),/8 段 · 估计 7 升/);
    if(process.env.MATH_PREVIEW) await p.screenshot({path:process.env.MATH_PREVIEW});
    await p.locator('#btn-start-quiz').tap();
    for (let i=0;i<3;i++){
      const prompt=await p.locator('#quiz-prompt').innerText();
      const [time,a,b]=prompt.match(/[0-9]+/g).map(Number);
      for(const k of String(time*(a+b))) await p.locator('#math-keypad [data-key="'+k+'"]').tap();
      await p.locator('#btn-check-answer').tap();
      await p.locator('#feedback-drawer.is-correct').waitFor();
      await p.locator('#btn-next-question').tap();
    }
    await p.locator('#btn-complete-done').tap();
    await summary.tap();
    assert.match(await p.locator('[data-adv-start]').innerText(),/有向面积/);
    assert.equal(await p.evaluate(()=>MathStorage.get().completed.adv_u1_boss.stars),3);
    await picker.selectOption('adv_u14');
    await p.locator('[data-adv-start]').tap();
    await p.locator('#stage-lesson').waitFor();
    assert.match(await p.locator('#lesson-title').innerText(),/有序选择/);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
    console.log('PASS old progress, 14 units, integral quiz, unlock next lesson, jump to discrete math');
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
