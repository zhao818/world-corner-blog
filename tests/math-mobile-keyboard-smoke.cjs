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

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
    });
    await mockSite(page);
    await page.goto(origin + '/math/');
    await page.locator('#btn-continue-play').tap();
    await page.locator('#btn-start-quiz').tap();
    const first = page.locator('#quiz-interact .choice-btn').first();
    await first.tap();
    const feedback = page.locator('#feedback-drawer');
    const hearts = page.locator('#play-hearts-num');
    const check = page.locator('#btn-check-answer');
    assert.equal(await check.isEnabled(), true);
    const before = await hearts.textContent();

    await page.locator('#btn-quiz-tutor').tap();
    const tutor = page.locator('#tutor-input');
    await tutor.fill('想问这道题怎么做');
    await tutor.press('Enter');
    assert.equal(await tutor.isVisible(), true);
    assert.equal(await feedback.isVisible(), false, 'asking the tutor must not grade the game answer');
    assert.equal(await hearts.textContent(), before);
    await page.locator('#btn-tutor-close').tap();

    // An open modal owns the keyboard even if focus is elsewhere.
    await page.locator('#btn-quiz-report').tap();
    await page.evaluate(() => document.activeElement.blur());
    await page.keyboard.press('Enter');
    assert.equal(await feedback.isVisible(), false);
    assert.equal(await hearts.textContent(), before);
    await page.locator('#btn-modal-close').tap();

    // Hardware keyboard remains useful in the quiz, but composing Enter does not submit.
    await first.focus();
    await first.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Enter', isComposing: true, bubbles: true, cancelable: true,
    })));
    assert.equal(await feedback.isVisible(), false);
    await first.press('Enter');
    assert.equal(await feedback.isVisible(), true);
    console.log('PASS: tutor Enter, open report dialog, IME and ordinary quiz Enter');
    await checkShortLandscape(browser);
    await checkAnswerRules(browser);
    await checkPartySteps(browser);
    await testFeedbackSubmission(browser);
  } finally {
    await browser.close();
  }
}


async function checkShortLandscape(browser) {
  const page = await browser.newPage({
    viewport: { width: 640, height: 320 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
  });
  await mockSite(page);
  await page.addInitScript(() => localStorage.setItem('wc_math_quest_v1', JSON.stringify({
    completed: { u1_l1: { stars: 3, perfect: true, bestAcc: 100 } }, settings: { mapView: '2d' },
  })));
  await page.goto(origin + '/math/');
  await page.locator('#btn-continue-play').tap();
  await page.locator('#btn-start-quiz').tap();
  const prompt = page.locator('#quiz-prompt');
  const [a, b] = (await prompt.locator('strong').innerText()).split(':').map(Number);
  const gcd = (n, m) => m === 0 ? n : gcd(m, n % m);
  const g = gcd(a, b);
  const scroll = await page.locator('#quiz-scroll').boundingBox();
  const q = await prompt.boundingBox();
  const keypad = await page.locator('#math-keypad').boundingBox();
  const check = page.locator('#btn-check-answer');
  const footer = await check.boundingBox();
  assert(q.y >= scroll.y && q.y + q.height <= scroll.y + scroll.height, 'question must fit initially');
  assert(keypad.x >= scroll.x + scroll.width, 'keypad must not crowd out the question');
  assert(footer.y + footer.height <= 320, 'submit must fit without scrolling');
  for (const key of String(a / g) + ':' + String(b / g)) {
    await page.locator('#math-keypad [data-key="' + key + '"]').tap();
  }
  await check.tap();
  const feedback = page.locator('#feedback-drawer');
  await feedback.waitFor({ state: 'visible' });
  assert(await feedback.evaluate(el => el.classList.contains('is-correct')));
  await page.locator('#btn-next-question').tap();
  await check.waitFor({ state: 'visible' });
  console.log('PASS: 640×320 landscape shows question, keypad and submit; touch answer grades correctly');
}

async function testFeedbackSubmission(browser) {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
  await mockSite(page);
  const messages = [];
  let reply;
  let mode = 'offline';
  const cors = { 'access-control-allow-origin': origin, 'access-control-allow-credentials':'true' };
  const preflight = route => route.fulfill({status:204,headers:{...cors,'access-control-allow-methods':'POST','access-control-allow-headers':'content-type, authorization'}});
  await page.route('https://site.worldcorner.xyz/api/user-auth/verify', route => {
    if (route.request().method() === 'OPTIONS') return preflight(route);
    assert.equal(route.request().postDataJSON().email, 'verified@example.com');
    return route.fulfill({status:200,headers:cors,json:{ok:true,token:'synthetic',user:{email:'verified@example.com'}}});
  });
  await page.route('https://site.worldcorner.xyz/api/user-auth/math-feedback', async route => {
    const body = route.request().postDataJSON();
    if (route.request().method() === 'OPTIONS') return route.fulfill({status:204,headers:{'access-control-allow-origin':origin,'access-control-allow-credentials':'true','access-control-allow-methods':'POST','access-control-allow-headers':'content-type, authorization'}});
    messages.push(body);
    if (mode === 'offline') return route.abort('internetdisconnected');
    if (mode === 'signed-out') return route.fulfill({status:401,headers:cors,json:{ok:false}});
    const approved = mode === 'confirmed';
    if (approved) await new Promise(resolve => { reply = resolve; });
    return route.fulfill({
      status: 200,
      json: { ok: approved },
      headers: { 'access-control-allow-origin': origin, 'access-control-allow-credentials':'true' },
    });
  });
  await page.goto(origin + '/math/');
  await page.locator('#btn-continue-play').tap();
  await page.locator('#btn-start-quiz').tap();
  const open = () => page.locator('#btn-quiz-report').tap();
  await open();
  const submit = page.locator('#btn-fb-submit');
  const field = page.locator('#fb-text');
  const status = page.locator('#fb-status');
  const draftKey = 'wc_math_feedback_draft_v1';
  const historyKey = 'wc_math_feedback_v1';
  const waitText = (selector, text) => page.waitForFunction(([selector,text]) =>
    document.querySelector(selector)?.textContent.includes(text), [selector,text]);
  const report = '离线测试：题目文字建议';
  assert.equal(await page.locator('#btn-fb-copy,#btn-fb-github,#btn-fb-save').count(), 0);
  await submit.tap();
  assert.equal(messages.length, 0);
  await page.locator('.fb-cat-btn').nth(1).tap();
  await field.fill(report);
  await submit.tap();
  await waitText('#fb-status', '未能确认收到');
  assert.equal(await field.inputValue(), report);
  assert.equal(await page.evaluate(k => localStorage.getItem(k), historyKey), null);
  const originalContext = messages[0].context;
  assert.match(originalContext, /题干/);
  await page.locator('#btn-modal-close').tap();
  await open();
  assert.equal(await field.inputValue(), report);
  mode = 'not-confirmed';
  await submit.tap();
  await waitText('#fb-status', '未能确认收到');
  assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).text, draftKey), report);
  mode = 'signed-out';
  await submit.tap();
  const email = page.locator('#wc-sso-email');
  await email.waitFor();
  await email.fill('verified@example.com');
  await page.locator('#wc-sso-code').fill('123456');
  await page.locator('#wc-sso-submit').tap();
  await field.waitFor();
  assert.equal(await field.inputValue(), report);
  assert.equal(messages.length, 3, 'login must not auto-submit');
  mode = 'confirmed';
  await submit.tap();
  await waitText('#btn-fb-submit', '提交中');
  assert.equal(await submit.isEnabled(), false);
  assert.equal(await field.isEditable(), false);
  assert.equal(await page.evaluate(k => localStorage.getItem(k), historyKey), null);
  for (let i = 0; !reply && i < 200; i++) await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(typeof reply, "function");
  reply();
  await submit.waitFor({ state: 'hidden' });
  assert.equal(messages.length, 4);
  assert.equal(new Set(messages.map(m=>m.requestId)).size,1);
  assert.deepEqual(messages.map(m => m.text), [report, report, report, report]);
  assert.deepEqual(messages.map(m => m.context), [originalContext, originalContext, originalContext, originalContext]);
  assert.equal(await page.evaluate(k => localStorage.getItem(k), draftKey), null);
  assert.equal(await page.evaluate(k => JSON.parse(localStorage.getItem(k))[0].text, historyKey), report);
  await page.close();
  console.log('PASS: feedback has one action; offline and unconfirmed responses keep the draft; server receipt clears it');
}


run().catch(error => { console.error(error); process.exitCode = 1; });

async function checkAnswerRules(browser) {
  const page = await browser.newPage({ viewport: {width:360,height:640}, isMobile:true, hasTouch:true });
  await mockSite(page);
  await page.goto(origin + '/math/');
  for (const course of ['alg1','g5']) await page.addScriptTag({url:origin+'/math/js/content/'+course+'.js'});
  await page.evaluate(() => {
    const E=window.MathEngine;
    E.generateLevelQuestions=()=>[
      E.util.keypadQuestion('alg1_u12_l1_s3','求 2 的 −2 次幂，答案写成最简分数。','1/4',{numericValue:0.25}),
      E.util.keypadQuestion('g5_triangle_area','三角形的底为 13 厘米，高为 7 厘米。求面积。','45.5',{unit:'平方厘米',numericValue:45.5}),
      E.generateSkillQuestion('equation_one_step'),
      E.util.keypadQuestion('alg1_u6_l1_s1','f(x) = 2x − 6，求 f(3)。','0',{numericValue:0})
    ];
  });
  await page.locator('#btn-continue-play').tap();
  await page.locator('#btn-start-quiz').tap();
  const submit=page.locator('#btn-check-answer');
  const entry=async keys=>{
    for(const key of keys) await page.locator('#math-keypad [data-key="'+key+'"]').tap();
  };
  const grade=async correct=>{
    await submit.tap();
    await page.locator('#feedback-drawer.'+(correct?'is-correct':'is-wrong')).waitFor();
    if(correct) await page.locator('#btn-next-question').tap();
  };
  const hearts=page.locator('#play-hearts-num');
  const before=await hearts.textContent();
  await entry(['2','/','0']);
  assert.ok(await submit.isDisabled());
  assert.match(await page.locator('#keypad-note').innerText(),/分母不能/);
  await entry(['BACK','8']);
  assert.ok(await submit.isDisabled());
  assert.match(await page.locator('#keypad-note').innerText(),/约分/);
  await page.keyboard.press('Enter');
  assert.equal(await hearts.textContent(),before);
  assert.ok(await page.locator('#feedback-drawer').isHidden());
  await entry(['CLEAR','1','/','4']);
  await grade(true);
  await entry(['4','5','MIXED','1','/','2']);
  await grade(true);
  const bank=page.locator('#blocks-bank');
  for(const label of ['保持平衡',/^两边都[加减]/,'得到 x']) {
    assert.ok(await submit.isDisabled());
    await bank.getByText(label).first().tap();
  }
  assert.equal(await bank.locator('button:enabled').count(),0);
  await page.locator('#blocks-answer-zone .in-answer').last().tap();
  assert.ok(await submit.isDisabled());
  await bank.getByText('得到 x').tap();
  await grade(true);
  await entry([...'1/10001']);
  await grade(false);
  await page.locator('#btn-next-question').tap();
  await submit.waitFor();
  assert.notEqual(await page.locator('#quiz-prompt').innerText(), '');
  console.log('PASS: format correction without heart loss, equivalent measurements, step count, exact zero');
  await page.close();
}

async function checkPartySteps(browser) {
  const p=await browser.newPage({viewport:{width:360,height:720},isMobile:true,hasTouch:true});
  await mockSite(p);
  await p.goto(origin+'/math/');
  await p.locator('#btn-open-party').evaluate(el=>el.click());
  await p.locator('#btn-start-ai-race').waitFor();
  await p.evaluate(()=>{
  const old=MathPartyAI.generatePartyQuestions;
  MathPartyAI.generatePartyQuestions=id=>{
  const qs=old(id); qs[0]=MathEngine.generateSkillQuestion('equation_one_step');qs[1]=MathEngine.generateSkillQuestion('unit_rate');return qs};
  });
  await p.locator('#btn-start-ai-race').tap();
  const bank=p.locator('#pq-blocks-bank'),submit=p.locator('#btn-pq-submit');
  await bank.waitFor({timeout:10000});
  for(const label of ['保持平衡',/^两边都[加减]/,'得到 x']) {
   assert.ok(await submit.isDisabled());await bank.getByText(label).first().tap();
  }
  assert.equal(await bank.locator('button:enabled').count(),0);
  await p.locator('#pq-blocks-zone .in-answer').last().tap();
  assert.ok(await submit.isDisabled());await bank.getByText('得到 x').tap();
  await submit.tap();await p.locator('#pq-keypad-display').waitFor();
  for(const k of ['1','/','0'])await p.locator('[data-pkey="'+k+'"]').tap();
  assert.ok(await submit.isDisabled());assert.match(await p.locator('#pq-keypad-note').innerText(),/分母/);
  console.log('PASS AI race steps, undo, continued to keypad, zero denominator blocked');
  await p.close();
}
