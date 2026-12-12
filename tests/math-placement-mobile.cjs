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
    await p.addInitScript(()=>localStorage.setItem('wc_math_quest_v1',JSON.stringify({
      completed:{adv_u1_boss:{stars:3,bestAcc:100,plays:1}},xp:150,settings:{mapView:'2d'}
    })));
    await p.goto(origin+'/math/');
    const progress=()=>p.evaluate(()=>{const s=MathStorage.get();return [s.xp,s.completed,s.hearts,s.settings.mapCourse];});
    const old=await progress();
    const shot=async name=>{
      if(process.env.MATH_PREVIEW) await p.screenshot({path:path.join(process.env.MATH_PREVIEW,name+'.png')});
    };
    const watch=()=>p.evaluate(()=>{
      const generate=MathEngine.generateSkillQuestion;
      MathEngine.generateSkillQuestion=function(id){
        const q=generate(id);
        window.lastProbe=q;
        return q;
      };
    });
    await watch();
    await p.locator('#btn-placement-test').tap();
    await p.locator('#placement-auto').waitFor();
    await p.waitForTimeout(300);
    await shot('placement-start');
    await p.locator('#placement-auto').tap();
    const tap=async answer=>p.locator('.placement-opt[data-opt="'+answer+'"]').tap();
    for(const a of ['8','(x + 2)(x + 3)','5','1/2']) await tap(a);
    for (const skill of ['adv_hole','adv_power','adv_ftc','adv_rectangles']) {
      const q=await p.evaluate(()=>window.lastProbe);
      assert.equal(q.skillId,skill);
      if(skill==='adv_ftc') {
        await shot('placement-integral');
        await p.locator('.placement-opt:not([data-opt="'+q.answer+'"])').first().tap();
      } else await tap(q.answer);
    }
    assert.match(await p.locator('.placement-rec-title').innerText(),/微积分基本定理/);
    assert.deepEqual(await progress(),old);
    await shot('placement-result');
    await p.locator('#btn-placement-go').tap();
    assert.match(await p.locator('#lesson-title').innerText(),/微积分基本定理/);
    await p.locator('#btn-start-quiz').tap();
    await p.locator('#keypad-display').waitFor();
    await p.reload();
    await watch();
    await p.locator('#btn-placement-test').tap();
    await p.locator('#placement-unit').selectOption('adv_u11');
    await p.locator('#placement-specific').tap();
    for(let i=0;i<4;i++){
      if(i===2) await p.locator('#btn-placement-skip').tap();
      else await tap(await p.evaluate(()=>lastProbe.answer));
    }
    assert.match(await p.locator('.placement-rec-title').innerText(),/特征向量/);
    assert.match(await p.locator('.placement-rec-sub').innerText(),/跳过 1 题/);
    await p.locator('#btn-placement-go').tap();
    assert.match(await p.locator('#lesson-title').innerText(),/特征向量/);
    assert.deepEqual(errors,[]);
    console.log('PASS mobile placement, preserved save, integral lesson and quiz, linear algebra skip and jump');
  } finally { await browser.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
