/* 数学冒险离线缓存 Service Worker（纯本地运算题库支持断网闯关，API 走实时网络） */
const CACHE_NAME = 'wc-math-shell-20261215-push1';
const PRECACHE_URLS = [
  './styles.css',
  './party.css',
  './manifest.json',
  './js/vendor/katex-0.19.1.min.js',
  './js/sound.js',
  './js/study-membership.js',
  './js/storage.js',
  './js/content-index.js',
  './js/curriculum.js',
  './js/rewards.js',
  './js/world.js',
  './js/map3d.js',
  './js/map2d.js',
  './js/engine.js',
  './js/content-core.js',
  './js/scratchpad.js',
  './js/placement.js',
  './js/sandbox-anim.js',
  './js/tutor.js',
  './js/peer-hints.js',
  './js/forum-entry.js',
  './js/feedback-viewport.js',
  './js/retry-insight.js',
  './js/app.js'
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

// December 12 content build changed only the eagerly loaded advanced course.
// The 17 existing lazy-loaded course payloads are byte-identical across these two stamps.
const SAME_COURSE_BUILDS = ['mxen9w8r', 'mxk6nupb'];
const SAME_COURSE_FILES = new Set(["alg1","alg2","algb","arith","bgeo","g1","g2","g3","g4","g5","g6","g7","g8","gk","hgeo","prealg","trig"]);
async function readCachedStatic(req, url) {
  const exact = await caches.match(req);
  if (exact) return exact;
  const stamp = url.searchParams.get('v');
  if (!SAME_COURSE_BUILDS.includes(stamp) || [...url.searchParams].length !== 1) return undefined;
  const file = /^js\/content\/([a-z0-9]+)\.js$/.exec(url.pathname.slice(MATH_PATH.length));
  if (!file || !SAME_COURSE_FILES.has(file[1])) return undefined;
  const alias = new URL(url.href);
  alias.searchParams.set('v', SAME_COURSE_BUILDS.find((v) => v !== stamp));
  const match = await caches.match(alias.href);
  return match?.ok && /(?:java|ecma)script/i.test(match.headers.get('content-type') || '') ? match : undefined;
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
    event.respondWith(
      readCachedStatic(req, url).then((cached) => {
        const net = fetch(req).then((resp) => {
          if (resp && resp.ok && resp.type === 'basic') {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return resp;
        }).catch(() => cached);
        return cached || net;
      })
    );
    return;
  }


  if (req.mode !== 'navigate' || ![MATH_PATH, SHELL_URL.pathname].includes(url.pathname)) return;
  const net = fetch(req).catch(() => null);
  event.waitUntil(net.then((response) => {
    if (response?.ok && response.type === 'basic') return rememberCompleteShell(response.clone()).catch(() => {});
  }));
  event.respondWith(net.then((response) => response && response.status < 500 ? response : offlineShell()));
});

/* Web Push 每日提醒（试点）：收到推送弹通知，点击打开数学冒险 */
self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {
    data = { title: '数学冒险', body: event.data ? event.data.text() : '' };
  }
  const title = data.title || '数学冒险';
  const options = {
    body: data.body || '今天还没闯关，连续打卡别断了！',
    icon: '/math/icon-192.png',
    badge: '/math/icon-192.png',
    tag: data.tag || 'wc-math-reminder',
    data: { url: data.url || '/math/' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/math/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes('/math/') && 'focus' in client) return client.focus();
      }
      return clients.openWindow(url);
    })
  );
});
