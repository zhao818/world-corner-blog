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

run().catch(error => { console.error(error); process.exitCode = 1; });
