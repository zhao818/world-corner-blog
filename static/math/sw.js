/* 数学冒险离线缓存 Service Worker（纯本地运算题库支持断网闯关，API 走实时网络） */
const CACHE_NAME = 'wc-math-shell-288664064a';
const SHELL_CACHE = CACHE_NAME + '-atomic1';
const PRECACHE_URLS = [
  'styles.css?v=bfdd7cf8',
  'advanced-explore.css?v=1bde4db8',
  'industry-paths.css?v=2b491e1c',
  'party.css?v=c3051e4e',
  'theme.css?v=c5a503f3',
  'js/theme.js?v=c5a976d7',
  'js/app-update.js?v=e3d954da',
  'js/sound.js?v=a1f4db8d',
  'js/study-membership.js?v=f77b6d02',
  'js/storage.js?v=12d025c6',
  'js/content-index.js?v=d062cfee',
  'js/curriculum.js?v=f62999fa',
  'js/rewards.js?v=c746aae5',
  'js/league.js?v=c3a2f564',
  'js/world.js?v=3bcb5587',
  'js/html-utils.js?v=06e1edb7',
  'js/map3d.js?v=3c83601c',
  'js/map2d.js?v=a453088a',
  'js/engine.js?v=abfdcc07',
  'js/content-core.js?v=85cda370',
  'js/advanced-explore.js?v=07eca000',
  'js/vendor/katex-0.19.1.min.js?v=fa140498',
  'js/scratchpad.js?v=f7d809fa',
  'js/placement.js?v=470a8ba5',
  'js/sandbox-anim.js?v=c06cf993',
  'js/tutor.js?v=b61621d4',
  'js/party/scoring.js?v=99dd0baa',
  'js/party/costumes.js?v=d317ac8c',
  'js/small-bundle.js?v=ff1170f3',
  'js/app.js?v=789ad60e',
  'js/industry-paths.js?v=58d4b1f6',
  'js/push-reminder.js?v=d041a338'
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
  const cache = await caches.open(SHELL_CACHE);
  await prepareShell(cache, response, true);
  await cache.put(COMPLETE_SHELL, response);
}

async function offlineShell() {
  const cache = await caches.open(SHELL_CACHE);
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

// Course URLs are keyed by content hash. Carry over only exact current URLs.
async function migrateCurrentCourses(target, html) {
  const assets = exactShellAssets(await html.text());
  const core = assets.find(url => new URL(url).pathname === MATH_PATH + 'js/content-core.js');
  const source = await target.match(core);
  const body = await source.text();
  const stamps = name => JSON.parse(new RegExp('\\bvar ' + name + '\\s*=\\s*(\\{[^;\\r\\n]+\\})\\s*;').exec(body)?.[1] || '{}');
  const courses = stamps('COURSE_STAMPS'), levels = stamps('LEVEL_STAMPS');
  const legacy = (await caches.keys()).filter(k => k.startsWith('wc-math-shell-') && k !== SHELL_CACHE).reverse();
  const usable = response => response?.ok && /(?:java|ecma)script/i.test(response.headers.get('content-type') || '');
  async function adopt(url, required = false) {
    if (usable(await target.match(url))) return true;
    for (const name of legacy) {
      const response = await (await caches.open(name)).match(url);
      if (!usable(response)) continue;
      await target.put(url, response);
      return true;
    }
    if (!required) return false;
    const response = await fetch(new Request(url, {cache:'reload'}));
    if (!usable(response)) throw new Error('Previously cached course could not be migrated');
    await target.put(url, response);
    return true;
  }
  const pathFor = (folder, id, stamp) => new URL('js/' + folder + '/' + id + '.js?v=' + stamp, SHELL_URL);
  for (const [id, stamp] of Object.entries(courses)) {
    if (!/^[a-z][a-z0-9]*$/.test(id) || !/^[a-f0-9]{8}$/.test(stamp)) continue;
    const cached = await adopt(pathFor('content', id, stamp));
    const level = levels[id];
    // Old releases stored all level lists in the shell. Preserve offline access
    // for previously downloaded courses; do not fetch every course on first install.
    if (/^[a-f0-9]{8}$/.test(level || '')) {
      await adopt(pathFor('content-levels', id, level), cached);
    }
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(new Request(url, {cache:'reload'}))));
    // Keep the old worker if the new HTML or any referenced file is missing.
    const html = await fetch(new Request(SHELL_URL, {cache:'reload'}));
    await rememberCompleteShell(html.clone());
    await migrateCurrentCourses(cache, html);
    await self.skipWaiting();
  })());
});

// 带 ?v=<内容哈希> 的 URL 是不可变的：同一 URL 永远是同一份字节，
// 因此命中缓存后不再重新下载，改动只会通过 index.html 里的新戳自然生效。
// 音频单独成缓存且不随壳版本清除，避免每次发版重下几十 MB 配音。
const AUDIO_CACHE = 'wc-math-audio-v2';
const AUDIO_LIMIT = 1500;

async function trimAudioCache(cache) {
  const reqs = await cache.keys();
  if (reqs.length <= AUDIO_LIMIT) return;
  for (const req of reqs.slice(0, reqs.length - AUDIO_LIMIT)) await cache.delete(req);
}

function isMathAudioRequest(req) {
  try {
    return new URL(req.url).pathname.startsWith('/math/audio/');
  } catch {
    return typeof req.url === 'string' && req.url.includes('/math/audio/');
  }
}

async function migrateLegacyAudio(oldKeys) {
  if (!oldKeys.length) return;
  const audioCache = await caches.open(AUDIO_CACHE);
  let migrated = false;
  // 只搬最近一个上限内的条目，避免首次激活时长时间阻塞 fetch（WebView 看似卡死）
  let budget = AUDIO_LIMIT;
  for (const key of oldKeys) {
    try {
      const oldCache = await caches.open(key);
      const reqs = await oldCache.keys();
      for (const req of reqs) {
        if (!isMathAudioRequest(req)) continue;
        if (budget <= 0) break;
        try {
          if (await audioCache.match(req)) continue;
          const res = await oldCache.match(req);
          if (res) {
            await audioCache.put(req, res);
            migrated = true;
            budget -= 1;
          }
        } catch {
          // 单个损坏条目不阻塞其余配音迁移与旧壳缓存清理
        }
      }
    } catch {
      // 旧缓存读取异常时不阻塞 activate 清理
    }
  }
  if (migrated) await trimAudioCache(audioCache);
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(async (keys) => {
      const oldKeys = keys.filter((k) => k.startsWith('wc-math-shell-') && k !== SHELL_CACHE);
      // 迁移失败（如配额不足）只会损失旧配音，绝不能阻断旧壳清理与 clients.claim()
      try { await migrateLegacyAudio(oldKeys); } catch {}
      await Promise.all(oldKeys.map((k) => caches.delete(k)));
    }).then(() => self.clients.claim())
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
    const audio = url.pathname.startsWith('/math/audio/');
    event.respondWith((async () => {
      const cache = await caches.open(audio ? AUDIO_CACHE : SHELL_CACHE);
      const cached = await cache.match(req);
      if (cached && cached.status === 200) return cached;
      if (cached) await cache.delete(req); // 旧版可能缓存了 206 残片，播不出，删掉重拉
      const resp = await fetch(req).catch(() => null);
      // 音频元素发 Range 请求，服务器回 206；cache.put 拒绝 206 会让 respondWith 整体失败、语音播不出。
      // 只缓存完整 200，且缓存失败绝不阻断响应。
      if (resp && resp.status === 200 && resp.type === 'basic' && !req.headers.has('range')) {
        try {
          await cache.put(req, resp.clone());
          if (audio) await trimAudioCache(cache);
        } catch {}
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
