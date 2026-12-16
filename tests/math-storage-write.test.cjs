const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const dir = join(__dirname, '../static/math/js');
const studySource = readFileSync(join(dir, 'study-membership.js'), 'utf8');
const storageSource = readFileSync(join(dir, 'storage.js'), 'utf8');
const KEY = 'wc_math_quest_v1';
const BACKUP_KEY = KEY + '.bak';

function open(seed, opts = {}) {
  const data = opts.data || new Map();
  if (seed !== undefined) data.set(KEY, typeof seed === 'string' ? seed : JSON.stringify(seed));
  if (opts.filler && !data.has(opts.filler.key)) data.set(opts.filler.key, opts.filler.value);
  const control = { writes: 0, failing: !!opts.failing, quotaBytes: opts.quotaBytes || 0 };

  function mount() {
    const localStorage = {
      getItem(key) { return data.has(key) ? data.get(key) : null; },
      setItem(key, value) {
        control.writes += 1;
        value = String(value);
        let total = String(key).length + value.length;
        for (const [k, v] of data) {
          if (k !== key) total += String(k).length + String(v).length;
        }
        if (control.failing || (control.quotaBytes && total > control.quotaBytes)) {
          const err = new Error('QuotaExceededError');
          err.name = 'QuotaExceededError';
          throw err;
        }
        data.set(key, value);
      },
      removeItem(key) { data.delete(key); }
    };
    const winListeners = {};
    const docListeners = {};
    const document = {
      visibilityState: 'visible',
      hidden: false,
      addEventListener(type, fn) { (docListeners[type] = docListeners[type] || []).push(fn); }
    };
    const window = {
      localStorage,
      document,
      addEventListener(type, fn) { (winListeners[type] = winListeners[type] || []).push(fn); }
    };
    const ctx = { window, Date, atob, btoa };
    vm.runInNewContext(studySource, ctx);
    vm.runInNewContext(storageSource, ctx);
    return { store: window.MathStorage, window, winListeners, docListeners };
  }

  let current = mount();
  return {
    data,
    control,
    store: current.store,
    writes: () => control.writes,
    reload: () => {
      current = mount();
      return current.store;
    },
    setFailing: (value) => { control.failing = value; },
    firePageHide: () => (current.winListeners.pagehide || []).forEach((fn) => fn({})),
    fireHidden: () => {
      current.window.document.visibilityState = 'hidden';
      current.window.document.hidden = true;
      (current.docListeners.visibilitychange || []).forEach((fn) => fn({}));
    }
  };
}

const tick = () => new Promise((resolve) => setImmediate(resolve));
const question = { skillId: 'ratio', type: 'choice', promptHtml: '3:4 = ?', answer: '1' };

test('a wrong answer coalesces its three saves into one write per event loop turn', async () => {
  const h = open();
  assert.equal(h.writes(), 0);
  h.store.recordStudyAnswer(question, false, true);
  h.store.loseHeart();
  h.store.recordMistake('ratio', '比例入门', '3:4 = ?', '交叉相乘');
  assert.equal(h.writes(), 0);
  await tick();
  assert.equal(h.writes(), 1);
  const loaded = h.reload().get();
  assert.equal(loaded.hearts, 4);
  assert.equal(loaded.mistakes.length, 1);
  assert.equal(loaded.mistakes[0].skillId, 'ratio');
  assert.equal(loaded.studyMembership.skills.ratio.wrong.length > 0, true);
});

test('pagehide and hidden visibility flush pending writes synchronously', async () => {
  const h = open();
  h.store.completeLevel('u1_1', 100, false, null);
  assert.equal(h.writes(), 0);
  h.firePageHide();
  assert.equal(h.writes(), 1);
  const reloaded = h.reload();
  assert.equal(reloaded.get().completed.u1_1.perfect, true);

  reloaded.loseHeart();
  assert.equal(h.writes(), 1);
  h.fireHidden();
  assert.equal(h.writes(), 2);
  assert.equal(h.reload().get().hearts, 4);
  await tick();
  assert.equal(h.writes(), 2);
});

test('v1 saves migrate to v2, shed legacy mistake fields and keep the original backup', () => {
  const original = JSON.stringify({
    version: 1,
    xp: 321,
    completed: { u1_1: { stars: 3, bestAcc: 100, plays: 1 } },
    mistakes: [{
      id: 'old', skillId: 'ratio', levelTitle: '比例', promptText: '3:4 = ?',
      tip: '交叉相乘', count: 2, updatedAt: 1000, legacyPayload: 'x'.repeat(256)
    }]
  });
  const h = open(original);
  const migrated = h.store.get();
  assert.equal(migrated.version, 2);
  assert.equal(migrated.xp, 321);
  assert.equal(migrated.completed.u1_1.stars, 3);
  assert.equal(migrated.mistakes[0].legacyPayload, undefined);
  assert.equal(migrated.mistakes[0].promptText, '3:4 = ?');

  const persisted = JSON.parse(h.data.get(KEY));
  assert.equal(persisted.version, 2);
  assert.equal(persisted.mistakes[0].legacyPayload, undefined);
  assert.equal(h.data.get(BACKUP_KEY), original);
});

test('legacy saves without a version migrate like v1 and never overwrite the earliest backup', () => {
  const first = JSON.stringify({ xp: 10, mistakes: [{ id: 'a', skillId: 'ratio', updatedAt: 1, junk: 1 }] });
  const second = JSON.stringify({ xp: 20, mistakes: [{ id: 'b', skillId: 'ratio', updatedAt: 2, junk: 2 }] });
  const h = open(first);
  assert.equal(h.store.get().version, 2);
  assert.equal(h.data.get(BACKUP_KEY), first);

  h.data.set(KEY, second);
  const again = h.reload();
  assert.equal(again.get().version, 2);
  assert.equal(again.get().xp, 20);
  assert.equal(h.data.get(BACKUP_KEY), first);
});

test('unparsable saves keep the earliest corrupt backup byte-for-byte', () => {
  const first = '{"version":1,"xp":';
  const h = open(first);
  assert.equal(h.store.corruptBackup(), first);
  assert.equal(h.data.get('wc_math_quest_corrupt_v1'), first);

  h.data.set(KEY, '{"version":1,"xp":2');
  const again = h.reload();
  assert.equal(again.corruptBackup(), first);
  assert.equal(h.data.get('wc_math_quest_corrupt_v1'), first);
});

test('quota failure warns once and keeps the completion pending until space is freed', async () => {
  const quotaBytes = 1200;
  const filler = 'x'.repeat(quotaBytes - 120);
  const h = open(undefined, { quotaBytes, filler: { key: 'wc_other_key', value: filler } });
  const warnings = [];
  h.store.setPersistErrorHandler((info) => warnings.push(info));

  const result = h.store.completeLevel('u1_1', 100, false, null);
  assert.equal(result.xpEarned, 35);
  await tick();
  assert.equal(warnings.length, 1);
  assert.match(warnings[0].message, /本机空间不足/);
  assert.match(warnings[0].message, /云存档/);
  assert.equal(h.store.get().xp, 35);
  assert.equal(h.store.get().completed.u1_1.perfect, true);

  h.store.loseHeart();
  await tick();
  assert.equal(warnings.length, 1);

  h.data.delete('wc_other_key');
  assert.equal(h.store.flush(), true);
  const loaded = h.reload().get();
  assert.equal(loaded.xp, 35);
  assert.equal(loaded.completed.u1_1.perfect, true);
  assert.equal(loaded.hearts, 4);
});
