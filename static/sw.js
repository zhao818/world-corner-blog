/* 世界一隅全站轻量离线阅读 Service Worker（仅缓存已阅读的文章/书籍/静态资源，不缓存大音频与 API） */
const CACHE_NAME = 'wc-site-offline-v20261217-atomic1';
const PRECACHE = [
  '/',
  '/offline/',
  '/js/wc-auth.js',
  '/js/wc-reader-sync.js',
  '/favicon-192x192.png'
];

const ARTICLE_CACHE = 'wc-reading-articles-v1';
const SITE_CACHE_PREFIX = 'wc-site-offline-';

function isArticle(url) {
  return url.origin === self.location.origin && url.pathname.startsWith('/posts/') &&
    !url.pathname.includes('/api/') && !url.pathname.endsWith('/version.json') &&
    !url.pathname.endsWith('.apk');
}

function isArticlePage(resp) {
  return resp && resp.ok && !resp.redirected &&
    /^text\/html(?:;|$)/i.test(resp.headers.get('content-type') || '');
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const articles = await caches.open(ARTICLE_CACHE);
    const keys = (await caches.keys()).filter((k) => k.startsWith(SITE_CACHE_PREFIX) && k !== CACHE_NAME);
    for (const name of keys.reverse()) {
      try {
        const previous = await caches.open(name);
        for (const req of await previous.keys()) {
          if (!isArticle(new URL(req.url))) continue;
          const resp = await previous.match(req);
          if (isArticlePage(resp) && !(await articles.match(req))) await articles.put(req, resp);
        }
        await caches.delete(name);
      } catch (_) {
        // Keep the source cache if migration failed (e.g. quota).
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 不接管 /math/（由 /math/sw.js 独立处理）、不缓存大体积音频 MP3、不缓存 API 与更新清单
  if (url.pathname.startsWith('/math/')) return;
  if (url.pathname.startsWith('/audio/') && url.pathname.endsWith('.mp3')) return;
  if (url.pathname.includes('/api/') || url.pathname.endsWith('/version.json') || url.pathname.endsWith('.apk')) return;

  const isStatic =
    url.pathname.startsWith('/js/') ||
    url.pathname.startsWith('/css/') ||
    url.pathname.startsWith('/fonts/') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.woff2');

  if (isStatic) {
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

  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    const article = isArticle(url);
    event.respondWith((async () => {
      let resp;
      try { resp = await fetch(req); } catch (_) {}
      if (resp) {
        if (resp.ok && resp.type === 'basic' && (!article || isArticlePage(resp))) {
          try { await (await caches.open(article ? ARTICLE_CACHE : CACHE_NAME)).put(req, resp.clone()); } catch (_) {}
        }
        return resp;
      }
      if (article) {
        const hit = await caches.match(req, { cacheName: ARTICLE_CACHE });
        if (hit) return hit;
        const keys = await caches.keys();
        for (const name of keys.reverse()) {
          if (!name.startsWith(SITE_CACHE_PREFIX) || name === CACHE_NAME) continue;
          const old = await caches.match(req, { cacheName: name });
          if (isArticlePage(old)) return old;
        }
      }
      return (await caches.match(req, { cacheName: CACHE_NAME })) ||
        (await caches.match('/offline/', { cacheName: CACHE_NAME })) ||
        (await caches.match('/', { cacheName: CACHE_NAME })) || Response.error();
    })());
  }
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'CACHE_PAGE' || !data.url) return;
  try {
    const url = new URL(data.url, self.location.origin);
    if (url.origin !== self.location.origin) return;
    if (url.pathname.startsWith('/math/') || url.pathname.includes('/api/')) return;
    event.waitUntil((async () => {
      const article = isArticle(url);
      const cache = await caches.open(article ? ARTICLE_CACHE : CACHE_NAME);
      if (await cache.match(url.pathname)) return;
      if (!article) { await cache.add(url.pathname); return; }
      const req = new Request(url.pathname, { credentials: 'same-origin' });
      const resp = await fetch(req);
      if (isArticlePage(resp)) await cache.put(req, resp);
    })().catch(() => {}));
  } catch (_) {}
});

// 每日文章提醒推送（主站通道，与数学冒险 /math/ 通道独立）
self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {}
  const title = data.title || '世界一隅 · 今日文章';
  const options = {
    body: data.body || '今天的文章到了，来坐坐。',
    icon: '/favicon-192x192.png',
    badge: '/favicon-192x192.png',
    tag: data.tag || 'wc-site-daily',
    data: { url: data.url || '/' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        const u = new URL(client.url);
        // /math/ 与主站同源但归 /math/sw.js 管，这里跳走会把用户正在闯关的标签页换掉
        if (u.origin === self.location.origin && !u.pathname.startsWith('/math/') && 'focus' in client) {
          client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
