/* 数学冒险离线缓存 Service Worker（纯本地运算题库支持断网闯关，API 走实时网络） */
const CACHE_NAME = 'wc-math-shell-20261209-voice4';
const PRECACHE_URLS = [
  './',
  './index.html',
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

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(PRECACHE_URLS.map((u) => cache.add(new Request(u, { cache: 'reload' }))))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('wc-math-shell-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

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
      caches.match(req).then((cached) => {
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

  // Navigation / index.html: Network-First with offline cache fallback
  event.respondWith(
    fetch(req).then((resp) => {
      if (resp && resp.ok && resp.type === 'basic') {
        const copy = resp.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy));
      }
      return resp;
    }).catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
