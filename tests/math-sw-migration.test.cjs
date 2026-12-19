const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SW_SOURCE = fs.readFileSync(
  path.join(__dirname, '..', 'static', 'math', 'sw.js'),
  'utf8'
);

function createMockCache(initialEntries = []) {
  const store = new Map();
  for (const [url, res] of initialEntries) {
    store.set(url, res);
  }
  return {
    _store: store,
    async keys() {
      return Array.from(store.keys(), (url) => ({ url }));
    },
    async match(req) {
      const url = typeof req === 'string' ? req : req.url;
      return store.get(url);
    },
    async put(req, res) {
      const url = typeof req === 'string' ? req : req.url;
      store.set(url, res);
    },
    async delete(req) {
      const url = typeof req === 'string' ? req : req.url;
      return store.delete(url);
    },
  };
}

function loadSw(cacheMap = {}, opts = {}) {
  const stores = new Map();
  for (const [name, entries] of Object.entries(cacheMap)) {
    stores.set(name, createMockCache(entries));
  }
  const listeners = new Map();
  let claimed = false;

  const caches = {
    async keys() {
      return Array.from(stores.keys());
    },
    async open(name) {
      if (opts.failOpen && opts.failOpen.has(name)) {
        throw new Error(`open failed: ${name}`);
      }
      if (!stores.has(name)) stores.set(name, createMockCache());
      return stores.get(name);
    },
    async delete(name) {
      return stores.delete(name);
    },
  };

  const self = {
    location: {
      origin: 'https://worldcorner.xyz',
      href: 'https://worldcorner.xyz/math/sw.js',
    },
    clients: {
      async claim() {
        claimed = true;
      },
    },
    addEventListener(type, fn) {
      listeners.set(type, fn);
    },
    skipWaiting() {},
  };

  const context = {
    self,
    caches,
    URL,
    Promise,
    Response: class MockResponse {},
    fetch: async () => ({ ok: true }),
    console,
  };
  vm.runInNewContext(SW_SOURCE, context, { filename: 'sw.js' });

  async function triggerActivate() {
    const fn = listeners.get('activate');
    assert.equal(typeof fn, 'function', 'activate listener must be registered');
    let pending;
    fn({
      waitUntil(p) {
        pending = p;
      },
    });
    await pending;
  }

  return {
    stores,
    triggerActivate,
    isClaimed: () => claimed,
  };
}

test('activate migrates /math/audio/ entries from old shell cache and deletes old shell', async () => {
  const audio1 = { body: 'old-audio-1' };
  const audio2 = { body: 'old-audio-2' };
  const html = { body: 'old-html' };
  const sw = loadSw({
    'wc-math-shell-legacy-v1': [
      ['https://worldcorner.xyz/math/audio/q1.mp3?v=abc', audio1],
      ['https://worldcorner.xyz/math/audio/q2.mp3?v=def', audio2],
      ['https://worldcorner.xyz/math/index.html', html],
    ],
  });

  await sw.triggerActivate();

  assert.equal(sw.stores.has('wc-math-shell-legacy-v1'), false);
  const audioCache = sw.stores.get('wc-math-audio-v2');
  assert.ok(audioCache);
  assert.equal(audioCache._store.get('https://worldcorner.xyz/math/audio/q1.mp3?v=abc'), audio1);
  assert.equal(audioCache._store.get('https://worldcorner.xyz/math/audio/q2.mp3?v=def'), audio2);
  assert.equal(audioCache._store.has('https://worldcorner.xyz/math/index.html'), false);
  assert.equal(sw.isClaimed(), true);
});

test('activate preserves existing entries in wc-math-audio-v2 without overwriting', async () => {
  const existingAudio = { body: 'newer-audio' };
  const legacyAudio = { body: 'older-audio' };
  const sw = loadSw({
    'wc-math-audio-v2': [
      ['https://worldcorner.xyz/math/audio/q1.mp3?v=abc', existingAudio],
    ],
    'wc-math-shell-legacy-v1': [
      ['https://worldcorner.xyz/math/audio/q1.mp3?v=abc', legacyAudio],
    ],
  });

  await sw.triggerActivate();

  assert.equal(sw.stores.has('wc-math-shell-legacy-v1'), false);
  const audioCache = sw.stores.get('wc-math-audio-v2');
  assert.equal(audioCache._store.get('https://worldcorner.xyz/math/audio/q1.mp3?v=abc'), existingAudio);
});

test('activate trims wc-math-audio-v2 to AUDIO_LIMIT (1500) after migration', async () => {
  const existing = [];
  for (let i = 0; i < 1495; i++) {
    existing.push([`https://worldcorner.xyz/math/audio/existing-${i}.mp3`, { id: i }]);
  }
  const legacy = [];
  for (let i = 0; i < 10; i++) {
    legacy.push([`https://worldcorner.xyz/math/audio/legacy-${i}.mp3`, { legacy: i }]);
  }
  const sw = loadSw({
    'wc-math-audio-v2': existing,
    'wc-math-shell-legacy-v1': legacy,
  });

  await sw.triggerActivate();

  const audioCache = sw.stores.get('wc-math-audio-v2');
  assert.equal(audioCache._store.size, 1500);
  assert.equal(audioCache._store.has('https://worldcorner.xyz/math/audio/existing-0.mp3'), false);
  assert.equal(audioCache._store.has('https://worldcorner.xyz/math/audio/existing-4.mp3'), false);
  assert.equal(audioCache._store.has('https://worldcorner.xyz/math/audio/existing-5.mp3'), true);
  assert.equal(audioCache._store.has('https://worldcorner.xyz/math/audio/legacy-9.mp3'), true);
});

test('activate handles empty or failing legacy cache entries without blocking cleanup', async () => {
  const validAudio = { body: 'valid' };
  const sw = loadSw(
    {
      'wc-math-shell-corrupt': [
        ['https://worldcorner.xyz/math/audio/missing.mp3', undefined],
        ['https://worldcorner.xyz/math/audio/good.mp3', validAudio],
      ],
      'wc-math-shell-broken-open': [
        ['https://worldcorner.xyz/math/audio/unreachable.mp3', { body: 'x' }],
      ],
    },
    { failOpen: new Set(['wc-math-shell-broken-open']) }
  );

  await sw.triggerActivate();

  assert.equal(sw.stores.has('wc-math-shell-corrupt'), false);
  assert.equal(sw.stores.has('wc-math-shell-broken-open'), false);
  const audioCache = sw.stores.get('wc-math-audio-v2');
  assert.equal(audioCache._store.has('https://worldcorner.xyz/math/audio/missing.mp3'), false);
  assert.equal(audioCache._store.get('https://worldcorner.xyz/math/audio/good.mp3'), validAudio);
  assert.equal(sw.isClaimed(), true);
});

test('activate still deletes old shells and claims clients when the audio cache cannot open', async () => {
  const sw = loadSw(
    {
      'wc-math-shell-legacy-v1': [
        ['https://worldcorner.xyz/math/audio/q1.mp3', { body: 'a' }],
      ],
    },
    { failOpen: new Set(['wc-math-audio-v2']) }
  );

  await sw.triggerActivate();

  assert.equal(sw.stores.has('wc-math-shell-legacy-v1'), false);
  assert.equal(sw.isClaimed(), true);
});
