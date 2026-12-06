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
        const completed = {};
        for (let i = 1; i <= 6; i++) completed['g7_u1_l'+i] = { stars: 3, perfect: true, bestAcc: 100 };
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
        return {
          all: checks.every(q => q.promptHtml.includes('m-frac') && q.explanationHtml.includes('m-frac') &&
            /^-?\d+(?:\/\d+)?$/.test(q.answer) && E.checkAnswer(q, q.answer).correct),
          signed: checks.some(q => q.answer.startsWith('-'))
        };
      });
      assert.deepEqual(result, {all:true,signed:true});
      if (process.env.FRACTION_QA_SCREENSHOT && width === 390) await page.screenshot({path:process.env.FRACTION_QA_SCREENSHOT});
      console.log('PASS: '+width+'px negative fraction lesson, aligned signs and fraction bars, answer grading');
      await page.close();
    }
  } finally { await browser.close(); }
}
main().catch(err => { console.error(err); process.exitCode = 1; });
