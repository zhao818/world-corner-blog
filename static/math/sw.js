/* 数学冒险离线缓存 Service Worker（纯本地运算题库支持断网闯关，API 走实时网络） */
const CACHE_NAME = 'wc-math-shell-6df5f82b0c';
const PRECACHE_URLS = [
  'styles.css?v=b262e883',
  'advanced-explore.css?v=9ecc1bb1',
  'party.css?v=fbee0491',
  'js/app-update.js?v=a83669e5',
  'js/sound.js?v=257ff728',
  'js/study-membership.js?v=e47e2426',
  'js/storage.js?v=06bf04e4',
  'js/content-index.js?v=4e8ca73b',
  'js/curriculum.js?v=7151c262',
  'js/rewards.js?v=ef949faf',
  'js/league.js?v=2de9735a',
  'js/world.js?v=42b1882d',
  'js/map3d.js?v=27848d2b',
  'js/map2d.js?v=17494cdd',
  'js/engine.js?v=4b7e948e',
  'js/content-core.js?v=1236c1aa',
  'js/content/advanced.js?v=a38665c3',
  'js/advanced-explore.js?v=15a9e056',
  'js/vendor/katex-0.19.1.min.js?v=fa140498',
  'js/scratchpad.js?v=eab30cd8',
  'js/placement.js?v=1df5c435',
  'js/sandbox-anim.js?v=39213c54',
  'js/tutor.js?v=9494b101',
  'js/party/scoring.js?v=4d325da5',
  'js/party/costumes.js?v=5e014649',
  'js/peer-hints.js?v=f145a372',
  'js/forum-entry.js?v=f5de0025',
  'js/feedback-viewport.js?v=a03081a5',
  'js/retry-insight.js?v=b2c6bd08',
  'js/app.js?v=40035096'
];


const SHELL_URL = new URL('./index.html', self.location.href);
const COMPLETE_SHELL = new URL('./index.html?wc-shell=complete-v1', self.location.href);
const MATH_PATH = new URL('./', self.location.href).pathname;
function exactShellAssets(html) {
  const urls = new Set();
  const value = (tag, name) => new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]+)"|\'([^\']+)\')','i').exec(tag)?.slice(1).find(Boolean);
  for (const {0:tag} of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
    const script = /^<script\b/i.test(tag);
    if (!script && !/^stylesheet$/i.test(value(tag, 'rel') || '')) continue;
    const raw = value(tag, script ? 'src' : 'href');
    if (!raw) continue;
    const url = new URL(raw, SHELL_URL);
    if (url.origin !== SHELL_URL.origin || !url.pathname.startsWith(MATH_PATH)) continue;
    if (script ? url.pathname.endsWith('.js') : url.pathname.endsWith('.css')) urls.add(url.href);
  }
  for (const path of ['styles.css','js/engine.js','js/app.js','js/content-core.js']) {
    if (![...urls].some(url => new URL(url).pathname === MATH_PATH + path)) {
      throw new Error('Incomplete math shell: ' + path);
    }
  }
  return [...urls];
}

async function prepareShell(cache, response, allowNetwork) {
  if (!response?.ok || !response.headers.get('content-type')?.includes('text/html')) {
    throw new Error('Math shell HTML unavailable');
  }
  const inputs = exactShellAssets(await response.clone().text());
  await Promise.all(inputs.map(async (url) => {
    const usable = (response) => response?.ok && (new URL(url).pathname.endsWith('.css')
      ? /text\/css/i : /(?:java|ecma)script/i).test(response.headers.get('content-type') || '');
    if (usable(await cache.match(url))) return;
    if (!allowNetwork) throw new Error('Missing cached shell dependency');
    const asset = await fetch(new Request(url, {cache:'reload'}));
    if (!usable(asset)) throw new Error('Unavailable shell dependency');
    await cache.put(url, asset);
  }));
  return response;
}

async function rememberCompleteShell(response) {
  const cache = await caches.open(CACHE_NAME);
  await prepareShell(cache, response, true);
  await cache.put(COMPLETE_SHELL, response);
}

async function offlineShell() {
  const cache = await caches.open(CACHE_NAME);
  const complete = await cache.match(COMPLETE_SHELL);
  if (complete) {
    try { return await prepareShell(cache, complete, false); } catch (_) {}
  }
  // Upgrading an existing installation may already have a complete legacy page.
  for (const url of [new URL('./', SHELL_URL), SHELL_URL]) {
    try { return await prepareShell(cache, await cache.match(url), false); } catch (_) {}
  }
  return new Response('数学冒险还未完成离线准备，请联网打开一次。', {
    status: 503, headers: {'Content-Type':'text/plain; charset=utf-8'}
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(new Request(url, {cache:'reload'}))));
    try {
      await rememberCompleteShell(await fetch(new Request(SHELL_URL, {cache:'reload'})));
    } catch (_) {
      // Keep any complete older shell instead of replacing it on a partial download.
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('wc-math-shell-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// 带 ?v=<内容哈希> 的 URL 是不可变的：同一 URL 永远是同一份字节，
// 因此命中缓存后不再重新下载，改动只会通过 index.html 里的新戳自然生效。
// 音频单独成缓存且不随壳版本清除，避免每次发版重下几十 MB 配音。
const AUDIO_CACHE = 'wc-math-audio';
const AUDIO_LIMIT = 1500;

async function trimAudioCache(cache) {
  const reqs = await cache.keys();
  if (reqs.length <= AUDIO_LIMIT) return;
  for (const req of reqs.slice(0, reqs.length - AUDIO_LIMIT)) await cache.delete(req);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith('/math/')) return;
  if (url.pathname.includes('/api/') || url.pathname.endsWith('/version.json')) return;

  const isStaticAsset =
    url.pathname.startsWith('/math/js/') ||
    url.pathname.startsWith('/math/audio/') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.png');

  if (isStaticAsset) {
    const audio = url.pathname.startsWith('/math/audio/');
    event.respondWith((async () => {
      const cache = await caches.open(audio ? AUDIO_CACHE : CACHE_NAME);
      const cached = await cache.match(req);
      if (cached) return cached;
      const resp = await fetch(req).catch(() => null);
      if (resp && resp.ok && resp.type === 'basic') {
        await cache.put(req, resp.clone());
        if (audio) await trimAudioCache(cache);
      }
      return resp || new Response('离线，且该资源尚未缓存。', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    })());
    return;
  }


  if (req.mode !== 'navigate' || ![MATH_PATH, SHELL_URL.pathname].includes(url.pathname)) return;
  const net = fetch(req).catch(() => null);
  event.waitUntil(net.then((response) => {
    if (response?.ok && response.type === 'basic') return rememberCompleteShell(response.clone()).catch(() => {});
  }));
  event.respondWith(net.then((response) => response && response.status < 500 ? response : offlineShell()));
});
