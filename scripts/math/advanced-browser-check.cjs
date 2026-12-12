/* Local browser acceptance; no production account, ticket, upload or writes. */
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const { chromium }=require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../../static'));
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  let name=url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname;
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  const file=path.resolve(root,'.'+name);
  if(!file.startsWith(root+path.sep)){res.writeHead(404);res.end();return;}
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Cache-Control':'no-store'});
  if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE || undefined});
 try{
  const ctx=await browser.newContext({viewport:{width:360,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  await ctx.addInitScript(()=>{
    if(sessionStorage.getItem('advanced-qa-seeded'))return;
    sessionStorage.setItem('advanced-qa-seeded','1');
    localStorage.setItem('wc_math_quest_v1',JSON.stringify({xp:37,completed:{u1_l1:{stars:3}},settings:{mapCourse:'core',unlimitedHearts:true}}));
    localStorage.setItem('qa_unrelated_bookshelf','keep');
  });
  const page=await ctx.newPage();
  const origin='http://127.0.0.1:'+server.address().port;
  await page.route('**/*', route=>route.request().url().startsWith(origin+'/') ? route.fallback():route.abort());
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const visible=async s=>page.locator(s).waitFor({state:'visible',timeout:5000});
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('wc_math_quest_v1')));
  const start=async id=>{await page.locator('[data-m2d-level="'+id+'"]').click();await visible('#stage-lesson');};
  await page.goto(origin+'/math/');
  await visible('#advanced-explore-entry');
  assert.ok((await state()).completed.u1_l1);
  assert.equal(await page.locator('.course-chip.active').getAttribute('data-course'),'core');
  assert.equal(await page.locator('[data-course="advanced"]').count(),0);
  const initial = await state();
  const placement = page.locator('#btn-placement-test');
  const oldAnswers = ['160 元','5','(x + 2)(x + 3)','1/2'];
  await placement.click();
  assert.equal(await page.locator('#btn-placement-advanced').count(),0);
  for(const answer of oldAnswers){
    if(await page.locator('#btn-placement-go').isVisible()) break;
    await page.locator('.placement-opt[data-opt="'+answer+'"]').click();
  }
  await visible('#btn-placement-go');
  assert.equal(await page.locator('.placement-rec-title').innerText(),'三角函数');
  await page.locator('#btn-placement-advanced').click();
  assert.equal(await page.locator('#modal-backdrop').isVisible(),false);
  assert.equal(await page.locator('#advanced-explore-entry').evaluate(el=>el.open),true);
  assert.equal(await page.locator('#advanced-explore-entry summary').evaluate(el=>document.activeElement===el),true);
  assert.deepEqual(await state(),initial);
  // Skipping all placement questions leaves the existing recommendation path unchanged.
  await placement.click();
  for(let i=0;i<5 && !await page.locator('#btn-placement-go').isVisible();i++){
    await page.locator('#btn-placement-skip').click();
  }
  await visible('#btn-placement-advanced');
  assert.equal(await page.locator('.placement-rec-title').innerText(),'二年级');
  await page.locator('#btn-placement-go').click();
  assert.equal(await page.locator('.course-chip.active').getAttribute('data-course'),'g2');
  await page.locator('[data-course=core]').click();
  assert.deepEqual((await state()).completed,initial.completed);
  assert.equal((await state()).xp,initial.xp);
  await page.locator('[name=slope]').selectOption('4'); await page.locator('[name=parabola]').selectOption('max');
  await page.locator('[data-adv-warmup] button[type=submit]').click();
  await visible('[data-adv-prep="alg1_u5_l2"]');
  await page.locator('[data-adv-prep="alg1_u5_l2"]').click();
  await visible('#lesson-title'); assert.match(await page.locator('#lesson-title').innerText(),/斜率/);
  await page.locator('#btn-play-close').click();
  assert.equal(await page.locator('.course-chip.active').getAttribute('data-course'),'core');
  await page.locator('[name=slope]').selectOption('2'); await page.locator('[name=parabola]').selectOption('min');
  await page.locator('[data-adv-warmup] button[type=submit]').click();
  assert.match(await page.locator('[data-adv-result]').innerText(),/两题都对/);
  await page.locator('[data-adv-go]').click();
  assert.equal(await page.locator('.course-chip.active').getAttribute('data-course'),'advanced');
  await visible('#map3d-shell');
  await page.locator('[data-view="2d"]').click();
  assert.equal(await page.locator('[data-m2d-level^="adv_u1_"]').count(),3);
  await page.evaluate(()=>{
    const e=window.MathEngine, gen=e.generateLevelQuestions, skill=e.generateSkillQuestion;
    e.generateSkillQuestion=(id)=>{const q=skill(id); window.qaQuestion=q; return q;};
    e.generateLevelQuestions=(l)=>{
      const questions=gen(l);
      if(l.id==='adv_u1_l2'){
        let sample;for(let i=0;i<200;i++){sample=skill('adv_secant');if(Number(sample.answer)<0) break;}
        if(Number(sample.answer)>=0)throw Error('negative sample unavailable');
        questions[0]=sample;
      }
      window.qaLevelQuestions=questions.slice();return questions;
    };
  });
  const submit=async (q,answer)=>{
    if(q.type==='keypad'){
      for(const c of String(answer)) await page.keyboard.press(c);
    }else{
      await page.locator('.choice-btn > span:last-child').filter({hasText:new RegExp('^'+answer+'$')}).click();
    }
    await page.locator('#btn-check-answer').click();
    await page.locator('#btn-next-question').click();
  };
  await start('adv_u1_l1');
  await page.locator('#btn-start-quiz').click();
  for(const q of await page.evaluate(()=>window.qaLevelQuestions)) await submit(q,q.answer);
  await visible('#stage-complete');
  await page.locator('#btn-complete-done').click();
  await start('adv_u1_l2');
  const graph=page.locator('.adv-graph'); await graph.waitFor();
  assert.match(await graph.locator('.adv-readout').innerText(),/2.6/);
  await graph.locator('input').fill('-1'); assert.match(await graph.locator('.adv-readout').innerText(),/1.9/);
  await graph.getByRole('button',{name:'把 B 向右移动一步'}).click(); assert.match(await graph.locator('.adv-readout').innerText(),/2.1/);
  const bounds=await graph.boundingBox(); assert.ok(bounds.x>=0 && bounds.x+bounds.width<=361);
  await page.locator('#btn-start-quiz').click();
  const l2=await page.evaluate(()=>window.qaLevelQuestions);
  assert.ok(Number(l2[0].answer)<0);
  // A real incorrect answer, then an equivalent negative fraction and two normal answers.
  await page.keyboard.press('9');
  await page.locator('#btn-check-answer').click();
  assert.ok(await page.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('wc_math_quest_v1')).mistakes).includes('adv_secant')));
  await page.locator('#btn-play-close').click();
  await page.locator('[data-target=review]').click(); await visible('#btn-start-review');
  await page.locator('#btn-start-review').click(); await visible('#stage-quiz');
  assert.match(await page.locator('#quiz-prompt').innerText(),/横坐标/);
  await page.locator('#btn-play-close').click();
  await page.locator('[data-target=map]').click();
  await start('adv_u1_l2');
  await page.locator('#btn-start-quiz').click();
  const retry=await page.evaluate(()=>window.qaLevelQuestions);
  assert.ok(Number(retry[0].answer)<0);
  await submit(retry[0],2*Number(retry[0].answer)+'/2');
  for(const q of retry.slice(1)) await submit(q,q.answer);
  await visible('#stage-complete');
  await page.locator('#btn-complete-done').click();
  await start('adv_u1_boss');
  await page.locator('#btn-start-quiz').click();
  for(const q of await page.evaluate(()=>window.qaLevelQuestions)) await submit(q,q.answer);
  await visible('#stage-complete'); await page.locator('#btn-complete-done').click();
  assert.ok((await state()).completed.adv_u1_boss);
  await page.waitForFunction(async()=>!!navigator.serviceWorker.controller && !!await caches.match('/math/index.html?wc-shell=complete-v1'));
  await ctx.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await visible('#advanced-explore-entry');
  await start('adv_u1_l2'); await visible('.adv-graph'); await page.locator('#btn-start-quiz').click(); await visible('#quiz-prompt');
  assert.ok((await state()).completed.u1_l1); assert.ok((await state()).xp>=37);
  assert.equal(await page.evaluate(()=>localStorage.getItem('qa_unrelated_bookshelf')),'keep');
  assert.deepEqual(errors,[]);
  console.log('PASS 360px: placement result opt-in, original recommendations, warmup, prerequisite return, 3 native levels, left/right graph, negative equivalent fraction, wrong-answer review, offline reload, prior save');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
