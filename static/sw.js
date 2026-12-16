/* 世界一隅全站轻量离线阅读 Service Worker（仅缓存已阅读的文章/书籍/静态资源，不缓存大音频与 API） */
const CACHE_NAME = 'wc-site-offline-v20261216-push';
const PRECACHE = [
  '/',
  '/offline/',
  '/js/wc-auth.js',
  '/js/wc-reader-sync.js',
  '/favicon-192x192.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(PRECACHE.map((u) => cache.add(new Request(u, { cache: 'reload' }))))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('wc-site-offline-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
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

  // 页面导航与文章阅读：Network-First，断网时回退缓存文章或离线书架页
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req).then((resp) => {
        if (resp && resp.ok && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return resp;
      }).catch(() =>
        caches.match(req).then((cached) => cached || caches.match('/offline/').then((off) => off || caches.match('/')))
      )
    );
  }
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'CACHE_PAGE' || !data.url) return;
  try {
    const url = new URL(data.url, self.location.origin);
    if (url.origin !== self.location.origin) return;
    if (url.pathname.startsWith('/math/') || url.pathname.includes('/api/')) return;
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(url.pathname).then((hit) => hit || cache.add(url.pathname))
      ).catch(() => {})
    );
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
        if (new URL(client.url).origin === self.location.origin && 'focus' in client) {
          client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
