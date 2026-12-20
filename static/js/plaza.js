(function() {
  var cfg = window.__WC_PLAZA_CFG || {};
  var isEn = Boolean(cfg.isEn);
  var INNER_URL = cfg.innerUrl || (isEn ? '/en/inner/' : '/inner/');
  var API_ORIGIN = 'https://api.worldcorner.xyz';
  var API_BASE = API_ORIGIN + '/community';
  var AVA = ['#244B3E', '#D9822B', '#4B6B8A', '#7E5E8E', '#9B4F4F', '#3C7A69'];
  var PAGE_BATCH = 12;

  var CURATED_CREDITS = {
    yunnan_terraces: { a: 'chensiyuan', l: 'CC BY-SA' },
    donghu_sunset: { a: 'Александр Байдуков', l: 'CC BY-SA 4.0' },
    quiet_study: { a: 'Dr. Marcus Gossler', l: 'CC BY-SA 3.0' },
    balcony_rose: { a: 'Igal Marcelo Zimmt', l: 'CC BY 3.0' },
    cherry_tomato: { a: 'JS', l: 'CC BY-SA 3.0' },
    honeysuckle_vine: { a: 'Mokkie', l: 'CC BY-SA 3.0' },
    dawn_bamboo: { a: 'Basile Morin', l: 'CC BY-SA 4.0' },
    sunrise_lake_dock: { a: 'Citoxo6521', l: 'CC0' },
    morning_window_book: { a: 'Shixart1985', l: 'CC BY 2.0' },
    tea_and_book: { a: 'freestocks.org', l: 'CC0' },
    alpine_meadow: { a: 'Shaswat Nimesh', l: 'CC BY-SA 4.0' },
    coastal_path: { a: 'Dietmar Rabich', l: 'CC BY-SA 4.0' },
    indie_bookstore: { a: 'Nick-D', l: 'CC BY-SA 4.0' },
    park_reading_shade: { a: 'David Saddler', l: 'CC BY 4.0' },
    golden_wheat_field: { a: 'Silke Sohler', l: 'CC BY-SA 3.0' },
    dusk_harbor: { a: 'PattayaPatrol', l: 'CC BY-SA 4.0' },
    sunset_balcony_read: { a: 'Shixart1985', l: 'CC BY 2.0' },
    rainy_window_cafe: { a: 'Kevin Kandlbinder', l: 'CC BY 4.0' },
    starry_mountain_night: { a: 'Vian', l: 'CC BY-SA 4.0' },
    lantern_old_town: { a: 'PattayaPatrol', l: 'CC BY-SA 4.0' },
    night_desk_lamp: { a: 'Sihyeon0621', l: 'CC BY-SA 4.0' },
    handwritten_notebook: { a: 'Aaron Burden', l: 'CC0' }
  };

  var CURATED_EN = {
    'official-scenery-1': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Erhai Eco-corridor',
      quote: 'Look at distant clouds and water, and let your mind come home from the screen.',
      note: 'Morning wind along Erhai stays light, joining sky and tree shadows on the water. Which window or tree are you reading beside today? Feel free to leave a sentence you are reading.'
    },
    'official-scenery-2': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Yuanyang Terraces at Dawn',
      quote: 'The earth never rushes; season by season it fills the terraced fields with sky.',
      note: 'As morning mist drifts across the slope, layers of water terraces open like wide pages. Pause your eyes here for a minute between tasks.'
    },
    'official-scenery-3': {
      nickname: 'World Corner · Reading Nook',
      spot_name: 'Old Library Long Table',
      book_title: 'Meditations',
      quote: '“Nowhere can man find a quieter or more untroubled retreat than in his own soul.” — Marcus Aurelius, Meditations IV',
      note: 'Sitting half an hour in a public reading room surrounded by strangers somehow felt quieter than scrolling at home alone. Stillness rarely comes from locking the world out — it comes from pulling your mind back from noise.'
    },
    'official-scenery-4': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Sunset on the Rocks',
      quote: 'Waves repeat the same calm cadence, making it easier to quiet down.',
      note: 'Late amber light across coastal rocks is made for closing the laptop and breathing slowly. Which book would you carry down to the shore?'
    },
    'official-scenery-5': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Misty Pine Valley',
      quote: 'Before mountain mist spills over the ridge, it shields the valley from daily clamor.',
      note: 'First sunlight catches half a sea of pine and cloud. Lifting your gaze toward distant ridges works much like opening a good book — it widens the scale.'
    },
    'official-curated-6': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Morning Bamboo Grove',
      quote: 'Wind through bamboo asks nowhere to go; when early light touches the leaves, the heart clears a little.',
      note: 'Step into quiet green early in the morning without rushing to check a single message thread.'
    },
    'official-curated-7': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Misty Lake Pier',
      quote: 'Still water mirrors the opening sky; at the end of the wooden dock lies unbroken calm.',
      note: 'Almost no visitors stand by the lake at seven in the morning — only wooden planks underfoot and soft water lapping.'
    },
    'official-curated-8': {
      nickname: 'World Corner · Reading Nook',
      spot_name: 'Corner Window Cafe',
      book_title: 'Walden',
      quote: '“Morning brings back the heroic ages... Morning is when I am awake and there is a dawn in me.” — Henry David Thoreau, Walden',
      note: 'What drains me most in busy project weeks is waking straight into notifications and task lists. Leaving twenty screen-free minutes by a window with paper pages returns the steering wheel to my own hands.'
    },
    'official-curated-9': {
      nickname: 'World Corner · Reading Nook',
      spot_name: 'Sunlit Wooden Desk',
      book_title: 'Inner Cultivation',
      quote: '“Outward striving has no finish line; inward settlement requires only pausing for one step today.” — Inner Cultivation, Prologue',
      note: 'I wrote this prologue after a stretch of non-stop work that somehow left me emptier each night. Friction often comes not from lack of skill, but from keeping the throttle pressed without letting the engine cool.'
    },
    'official-curated-10': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Alpine Meadow & Drifting Clouds',
      quote: 'Mountain wind sweeps across the green ridge; stand and watch clouds for three minutes and trivial worries shrink.',
      note: 'Pulling your eyes away from small glass screens toward peaks ten kilometers out quietly restores focus.'
    },
    'official-curated-11': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Coastal Cliff Trail',
      quote: 'Coastline stone stays steady under centuries of salt wind; a person does not have to stay braced every hour.',
      note: 'Walk a stretch of blue coastal trail and watch the swell untangle stagnant thoughts.'
    },
    'official-curated-12': {
      nickname: 'World Corner · Reading Nook',
      spot_name: 'Corner Independent Bookshop',
      book_title: 'Sapiens',
      quote: 'Large-scale human cooperation rests on shared stories and mutual trust — order, law, and markets all stand on shared credibility. — Yuval Noah Harari, Sapiens (Reading Note)',
      note: 'Re-reading this chapter in a quiet corner bookshop made engineering and life experience click: technical bugs can be traced line by line, whereas broken human trust costs ten times more to rebuild.'
    },
    'official-curated-13': {
      nickname: 'World Corner · Reading Nook',
      spot_name: 'Central Park Shaded Slope',
      book_title: 'Into the Fields',
      quote: '“Pivot away from hollow competition, and feed your time and warmth into real soil.” — Into the Fields, Prologue',
      note: 'Reading outdoors under tree shade reminds you how quickly noisy feed arguments evaporate five minutes after locking your phone — while real trees, honest work, and people beside you keep growing.'
    },
    'official-curated-14': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Golden Wheat Field at Dusk',
      quote: 'When sunset grazes the tips of wheat, the whole day’s fatigue finds a gentle landing spot.',
      note: 'Evening light never hurries anyone; stand at the field edge and watch golden stalks sway in the breeze.'
    },
    'official-curated-15': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Dusk Harbor & Lighthouse',
      quote: 'Fishing boats settle back into the harbor under dusk wind — the shoreline itself tells you work can wait.',
      note: 'Walking along the pier as sky dims from amber to slate blue leaves an unexpected sense of steadiness.'
    },
    'official-curated-16': {
      nickname: 'World Corner · Reading Nook',
      spot_name: 'Window Wooden Desk',
      book_title: 'The Little Prince',
      quote: '“It is the time you have spent for your rose that makes your rose so important.” — Antoine de Saint-Exupéry, The Little Prince',
      note: 'At twenty this sounded merely romantic; past thirty it reads like a law of compounded attention. Giving half an evening hour to a real book, walk, or craft outweighs hours of forgettable short clips.'
    },
    'official-curated-17': {
      nickname: 'World Corner · Reading Nook',
      spot_name: 'Rainy Window Cafe at Dusk',
      book_title: 'The Inner Architecture of Happiness',
      quote: '“True happiness is not a stack of external trophies, but self-consistent order inside.” — The Inner Architecture of Happiness, Ch. 1',
      note: 'Delayed by a sudden evening downpour after work, I gained forty quiet minutes indoors. Happiness stays fragile when postponed until every goal is finished; internal alignment settles today first.'
    },
    'official-curated-18': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Milky Way Above Pine Ridges',
      quote: 'Look up at starlight traveling tens of thousands of light-years, and the worry keeping you awake shrinks to scale.',
      note: 'Late at night we sometimes need a larger horizon to step outside one cramped thought.'
    },
    'official-curated-19': {
      nickname: 'World Corner · Public Scenery',
      spot_name: 'Old Lantern Alley at Night',
      quote: 'Warm porch lanterns staying lit late whisper to night walkers: you are not walking alone.',
      note: 'Stepping off work into an old alley lit by warm amber paper lanterns melts chill away.'
    },
    'official-curated-20': {
      nickname: 'World Corner · Reading Nook',
      spot_name: 'Night Desk Lamp Corner',
      book_title: 'Origins of Trust',
      quote: '“Trust is not an abstract moral slogan; it is our existential reliance on the predictability of others’ actions.” — Origins of Trust',
      note: 'Turning off ceiling glare before sleep for one warm desk lamp helps audit the day cleanly. Most exhaustion in teams or daily life comes from broken expectations — keeping your word removes half the friction.'
    },
    'official-curated-21': {
      nickname: 'World Corner · Reading Nook',
      spot_name: 'Handwritten Night Journal',
      book_title: 'The Analects',
      quote: '“Each day I examine myself on three counts: Have I been faithful in acting for others, trustworthy with friends, and practicing what I learned?” — Confucius, Analects I.4',
      note: 'Writing three lines by hand with ink slows thought down compared to fast typing. Treat nightly reflection as a clear engineering balance sheet rather than self-blame — verify premises, settle promises, and sleep lightly.'
    }
  };

  var BOOK_LINKS = {
    '内心的修炼': { read: '/read/neixin/', audio: '/audiobook/#book-neixin' },
    '幸福的内在': { read: '/read/happiness/', audio: '/audiobook/#book-xingfu' },
    '走向田间': { read: '/read/xiangjian/', audio: '/audiobook/#book-xiangjian' },
    '信任本源论': { read: '/posts/era-observation/2026-09-02-trust-origin/', audio: '/audiobook/#book-benyuan' }
  };

  var SANCTUARY_DECK = [
    {
      kind: 'audio',
      eyebrow: isEn ? '🎧 Sanctuary Audio · 03:19' : '🎧 静室试听 · 03:19',
      title: isEn ? 'Inner Cultivation · Prologue: Why do we feel empty after busy days?' : '《内心的修炼·序言》：忙碌一天为什么依然空虚？',
      quote: isEn ? '“Outward striving has no finish line; inward settlement requires only pausing for one step today.”' : '“向外追逐没有止境，向内安顿只需在今天停下一步。”',
      src: '/audio/neixin/01.mp3',
      link: '/audiobook/#book-neixin',
      linkText: isEn ? 'Full Book & Audio →' : '听全集 / 读原文 →'
    },
    {
      kind: 'soul',
      eyebrow: isEn ? '🔮 Soul Inquiry #806' : '🔮 灵魂之觅 · 第 806 问',
      title: isEn ? 'Why do good habits fail — weak willpower or payment-term mismatch?' : '有没有哪件「明明知道极好却总是无法坚持」的事？',
      quote: isEn ? 'If failure is not weak willpower but payment-term mismatch, how can you shorten the payout into instant daily feedback?' : '如果坚持不住不是意志力问题而是账期错配，你能如何把远期收益改成当天到账的小反馈？',
      href: isEn ? 'https://api.worldcorner.xyz/community/?tab=soul&q=806&lang=en' : 'https://api.worldcorner.xyz/community/?tab=soul&q=806',
      btnText: isEn ? 'Answer Inquiry #806 →' : '直接答这道 #806 题 →'
    },
    {
      kind: 'audio',
      eyebrow: isEn ? '🌿 Sanctuary Audio · Inner Happiness' : '🌿 静室试听 ·《幸福的内在》',
      title: isEn ? 'The Inner Architecture of Happiness' : '真正的幸福不是条件堆叠，而是内在秩序自洽',
      quote: isEn ? '“True happiness is internal self-consistency built day by day.”' : '“真正的幸福不是外在条件的堆叠，而是内在秩序的自洽。”',
      src: '/audio/happiness.mp3',
      link: '/audiobook/#book-xingfu',
      linkText: isEn ? 'Full Book & Audio →' : '听全集 / 读原文 →'
    },
    {
      kind: 'soul',
      eyebrow: isEn ? '🌾 Essay · Into the Fields' : '🌾 原文阅读 ·《走向田间》',
      title: isEn ? 'Pivot away from hollow exhaustion to real nourishment' : '从虚耗的争夺中转向，把注意力喂养给真实生活',
      quote: isEn ? '“Feed your warmth to real soil instead of chasing noise.”' : '“从虚耗的争夺中转向，把时间与深情喂养给真实的土地。”',
      href: isEn ? '/audiobook/#book-xiangjian' : '/read/xiangjian/',
      btnText: isEn ? 'Open Into the Fields →' : '直接读《走向田间》原文 →'
    },
    {
      kind: 'soul',
      eyebrow: isEn ? '📖 Deep Essay · 8 min read' : '📖 长文精读 · 8 分钟',
      title: isEn ? 'Why Does Modern Rest Leave You More Exhausted?' : '为什么现代人越休息越累？辨识「假性休息」与被动耗能',
      quote: isEn ? 'Real rest is not turning off work while scrolling on neutral gear — it is reclaiming control of your own rhythm.' : '真正的休息不是停下工作却继续挂着空档耗电，而是夺回对自己身心节奏的控制权。',
      href: isEn ? '/en/posts/systems-thinking/pseudo-rest-cognitive-drain/' : '/posts/systems-thinking/pseudo-rest-cognitive-drain/',
      btnText: isEn ? 'Read Full Essay →' : '直接读这篇长文 →'
    },
    {
      kind: 'soul',
      eyebrow: isEn ? '🔮 Soul Inquiry #807' : '🔮 灵魂之觅 · 第 807 问',
      title: isEn ? 'What if tonight’s reflection is a balance-sheet audit, not self-blame?' : '如果今晚的自省不是道德记账，而是一次理性查账？',
      quote: isEn ? 'Were the premises of your decisions true? What false anxiety distorted your weights? Did you rehearse the real cost?' : '你今天做决定的前提是真的吗？权重被哪种虚假焦虑绑架了？行动前的真实代价你预演过没有？',
      href: isEn ? 'https://api.worldcorner.xyz/community/?tab=soul&q=807&lang=en' : 'https://api.worldcorner.xyz/community/?tab=soul&q=807',
      btnText: isEn ? 'Answer Inquiry #807 →' : '直接答这道 #807 题 →'
    }
  ];

  var PUB_PROMPTS = isEn ? [
    'This week’s theme: one honest sentence you underlined (note book & author)',
    'Walk-home theme: a spot of light or shadow worth pausing three seconds for',
    'Light & shadow by your window desk right now',
    'The page you paused on tonight — snap the open book'
  ] : [
    '本期共读：这周划下来的一句真话（注明书名与作者）',
    '本期共拍：下班路上值得停下三秒钟的一处光影',
    '此刻窗外斜照进来的那一束光，或手边的茶与书',
    '今晚正在读的那一页书——顺手写下它为什么停住了你'
  ];

  var posts = [];
  var orderedPosts = [];
  var filterType = 'all';
  var sortMode = 'discover';
  var topicFilter = '';
  var visibleCount = PAGE_BATCH;
  var sessionSeed = Math.floor(Math.random() * 99991) + 1;
  var visitCount = 1;
  var lastCols = 0;
  var user = null;
  var authMode = 'login';
  var pendingPublish = false;
  var pendingSubmitAfterAuth = false;
  var pubType = 'scenery';
  var pubItems = [];
  var uploadingCount = 0;
  var pubPromptIdx = 0;
  var activeDetailId = null;
  var miniAudio = null;
  var miniAudioSrc = '';

  var likedSet = new Set();
  try {
    likedSet = new Set(JSON.parse(localStorage.getItem('cc_liked') || '[]'));
  } catch (e) {}

  try {
    visitCount = (parseInt(localStorage.getItem('wc_visits_v1') || '0', 10) || 0) + 1;
    localStorage.setItem('wc_visits_v1', String(visitCount));
  } catch (e) {}

  function loadSeenMap() {
    var now = Date.now();
    var ttl = 7 * 86400000;
    try {
      var raw = JSON.parse(localStorage.getItem('wc_seen_v1') || '{}');
      var out = {};
      Object.keys(raw || {}).forEach(function(k) {
        if (raw[k] && (now - raw[k]) < ttl) out[k] = raw[k];
      });
      return out;
    } catch (e) {
      return {};
    }
  }

  var seenMap = loadSeenMap();
  var seenSnapshot = Object.assign({}, seenMap);

  function saveSeenMap() {
    try {
      localStorage.setItem('wc_seen_v1', JSON.stringify(seenMap));
    } catch (e) {}
  }

  function wcMarkSeen(id) {
    if (!id) return;
    seenMap[id] = Date.now();
    saveSeenMap();
  }

  function wcRecordDisplayedImpressions() {
    var slice = orderedPosts.slice(0, Math.min(visibleCount, 18));
    if (!slice.length) return;
    var now = Date.now();
    slice.forEach(function(p) { seenMap[p.id] = now; });
    saveSeenMap();
  }

  function maybeResetSeenPool(allPosts) {
    var imgPosts = allPosts.filter(function(p) { return p.images && p.images.length; });
    if (imgPosts.length < 6) return;
    var seenCount = imgPosts.filter(function(p) { return !!seenMap[p.id]; }).length;
    if (seenCount >= Math.floor(imgPosts.length * 0.85)) {
      var sortedIds = Object.keys(seenMap).sort(function(a, b) { return seenMap[b] - seenMap[a]; }).slice(0, 4);
      var kept = {};
      sortedIds.forEach(function(k) { kept[k] = seenMap[k]; });
      seenMap = kept;
      seenSnapshot = Object.assign({}, seenMap);
      saveSeenMap();
    }
  }

  window.addEventListener('pagehide', wcRecordDisplayedImpressions);
  document.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'hidden') {
      wcRecordDisplayedImpressions();
      if (miniAudio && !miniAudio.paused) {
        miniAudio.pause();
        syncMiniAudioButtons();
      }
    }
  });

  function esc(s) {
    return String(s || '').replace(/[&<>"]/g, function(c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function resolveImg(u) {
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    if (u.charAt(0) === '/') return API_ORIGIN + u;
    return API_BASE + '/' + u;
  }

  function hash01(str, seed) {
    var h = (2166136261 ^ seed) >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return (h % 10000) / 10000;
  }

  function getCurrentMood() {
    var h = new Date().getHours();
    if (h >= 5 && h < 10) return 'morning';
    if (h >= 10 && h < 17) return 'day';
    if (h >= 17 && h < 21) return 'evening';
    return 'night';
  }

  function getPostMood(p) {
    var t = String(p.tag || '');
    var m = t.match(/mood:(morning|day|evening|night)/);
    if (m) return m[1];
    var img = (p.images && p.images[0]) || '';
    if (/dawn|sunrise|morning|bamboo|rose|honeysuckle|tea_and/.test(img)) return 'morning';
    if (/sunset|dusk|wheat|rainy/.test(img)) return 'evening';
    if (/starry|lantern|night|handwritten|library/.test(img)) return 'night';
    return 'day';
  }

  var ADJ_MOOD = {
    morning: { day: 1, night: 1 },
    day: { morning: 1, evening: 1 },
    evening: { day: 1, night: 1 },
    night: { evening: 1, morning: 1 }
  };

  function isRealUserPost(p) {
    var ow = String(p.owner_id || '');
    return ow && ow !== 'official-curated' && ow.indexOf('seed-') !== 0;
  }

  function getColsCount() {
    var w = window.innerWidth || 1024;
    if (w <= 580) return 1;
    if (w <= 960) return 2;
    return 3;
  }

  function apiFetch(path, opts) {
    opts = opts || {};
    var headers = Object.assign({}, opts.headers || {});
    if (!(opts.body instanceof ArrayBuffer) && !(opts.body instanceof Blob) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    var tok = '';
    try { tok = localStorage.getItem('cc_token') || ''; } catch (e) {}
    if (tok) headers['Authorization'] = 'Bearer ' + tok;
    opts.headers = headers;
    return fetch(API_BASE + path, opts).then(function(r) {
      return r.json().then(function(j) {
        if (r.status === 401 && user) {
          user = null;
          drawUser();
          updatePubAuthNote();
        }
        return j;
      });
    });
  }

  function drawUser() {
    var box = document.getElementById('wc-user-area');
    if (!box) return;
    var ssoUser = (window.WorldCornerAuth && window.WorldCornerAuth.getCurrentUser()) || null;
    var isDev = Boolean(window.WorldCornerAuth && typeof window.WorldCornerAuth.isDeveloper === 'function' && window.WorldCornerAuth.isDeveloper());
    if (ssoUser || user) {
      var display = ssoUser ? (ssoUser.email || ssoUser.nickname) : user.nickname;
      box.innerHTML =
        '<span class="wc-user-pill" style="cursor:default">👤 ' + esc(display) + '</span>' +
        (isDev ? '<a class="wc-user-pill" href="https://site.worldcorner.xyz/admin/" style="border-color:rgba(167,139,250,.55);color:#c4b5fd;text-decoration:none;">⚡ ' + (isEn ? 'Admin' : '总后台') + '</a>' : '') +
        '<button type="button" class="wc-user-logout" onclick="wcLogout()">' + (isEn ? 'Log out' : '退出') + '</button>';
    } else {
      box.innerHTML =
        '<button type="button" class="wc-user-pill" onclick="wcOpenEmailAuth()">' +
          '<span>' + (isEn ? 'Login / Sign up' : '登录 / 免费注册') + '</span>' +
        '</button>';
    }
    updatePubAuthNote();
  }

  function updatePubAuthNote() {
    var n = document.getElementById('wc-pub-auth-note');
    if (n) n.style.display = user ? 'none' : 'block';
  }

  function refreshUser() {
    var tok = '';
    try { tok = localStorage.getItem('cc_token') || ''; } catch (e) {}
    if (!tok) { user = null; drawUser(); return; }
    apiFetch('/api/me').then(function(j) {
      user = j && j.user ? j.user : null;
      drawUser();
    }).catch(function() {
      user = null;
      drawUser();
    });
  }

  window.addEventListener('wc-auth-change', drawUser);

  window.wcOpenEmailAuth = function() {
    if (window.WorldCornerAuth && typeof window.WorldCornerAuth.openModal === 'function') {
      window.WorldCornerAuth.openModal({
        app: 'worldcorner',
        title: isEn ? 'World Corner · Email Sign In' : '世界一隅 · 邮箱验证码登录',
        subtitle: isEn
          ? 'One account across World Corner, Audiobooks & Math Quest'
          : '一次登录，全平台（世界一隅、静室听书、数学冒险）统一互通',
        fallbackText: isEn
          ? 'Use legacy community password login (for photo uploads)'
          : '使用旧社区用户名密码登录（广场晒图用）',
        onFallback: function() { wcOpenAuth('login'); },
        onSuccess: function() { drawUser(); }
      });
      return;
    }
    wcOpenAuth('login');
  };

  window.wcLogout = function() {
    apiFetch('/api/logout', { method: 'POST' }).catch(function() {});
    try { localStorage.removeItem('cc_token'); } catch (e) {}
    user = null;
    if (window.WorldCornerAuth && window.WorldCornerAuth.getCurrentUser()) {
      window.WorldCornerAuth.logout().then(drawUser);
      return;
    }
    drawUser();
  };

  window.wcOpenAuth = function(mode, hintText) {
    wcSetAuthMode(mode || 'login');
    var hint = document.getElementById('wc-auth-hint');
    if (hint) {
      hint.textContent = hintText || (isEn
        ? 'Browsing, likes and comments are open to everyone. Sign up free (no invite code) to upload photos.'
        : '浏览、点赞、评论无需登录；免费注册后即可晒图分享（已取消邀请码限制）。');
    }
    document.getElementById('wc-a-msg').textContent = '';
    document.getElementById('wc-auth-modal').classList.add('open');
    setTimeout(function() { document.getElementById('wc-a-user').focus(); }, 60);
  };

  window.wcCloseAuth = function() {
    document.getElementById('wc-auth-modal').classList.remove('open');
    pendingPublish = false;
    pendingSubmitAfterAuth = false;
  };

  window.wcSetAuthMode = function(m) {
    authMode = m === 'reg' ? 'reg' : 'login';
    document.getElementById('wc-tab-login').classList.toggle('on', authMode === 'login');
    document.getElementById('wc-tab-reg').classList.toggle('on', authMode === 'reg');
    document.getElementById('wc-a-reg-extra').style.display = authMode === 'reg' ? 'block' : 'none';
    document.getElementById('wc-a-go').textContent = authMode === 'reg'
      ? (isEn ? 'Sign up & Enter' : '免费注册并登录')
      : (isEn ? 'Login' : '登录');
  };

  function uploadBlobItem(blob, tok) {
    return fetch(API_BASE + '/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': blob.type || 'image/jpeg',
        'Authorization': 'Bearer ' + tok
      },
      body: blob
    }).then(function(r) { return r.json(); });
  }

  window.wcAuthSubmit = function() {
    var username = document.getElementById('wc-a-user').value.trim();
    var password = document.getElementById('wc-a-pass').value;
    var nickname = document.getElementById('wc-a-nick').value.trim();
    var msg = document.getElementById('wc-a-msg');
    msg.textContent = isEn ? 'Please wait…' : '正在提交…';

    var endpoint = authMode === 'reg' ? '/api/register' : '/api/login';
    var payload = authMode === 'reg'
      ? { username: username, password: password, nickname: nickname }
      : { username: username, password: password };

    apiFetch(endpoint, { method: 'POST', body: JSON.stringify(payload) }).then(function(r) {
      if (r.error) { msg.textContent = r.error; return null; }
      if (r.token) return r;
      return apiFetch('/api/login', { method: 'POST', body: JSON.stringify({ username: username, password: password }) });
    }).then(function(r) {
      if (!r) return;
      if (r.error) { msg.textContent = r.error; return; }
      try { localStorage.setItem('cc_token', r.token); } catch (e) {}
      user = r.user;
      drawUser();
      var shouldSubmit = pendingSubmitAfterAuth;
      var shouldPub = pendingPublish;
      pendingSubmitAfterAuth = false;
      pendingPublish = false;
      document.getElementById('wc-auth-modal').classList.remove('open');

      if (shouldSubmit) {
        var pubMsg = document.getElementById('wc-pub-msg');
        var blobs = pubItems.filter(function(it) { return !it.url && it.blob; });
        if (blobs.length) {
          if (pubMsg) pubMsg.textContent = isEn ? 'Uploading your photos…' : '登录成功，正在同步上传照片…';
          var tok = r.token;
          Promise.all(pubItems.map(function(it) {
            if (it.url || !it.blob) return Promise.resolve();
            return uploadBlobItem(it.blob, tok).then(function(uj) {
              if (uj && uj.ok && uj.url) {
                it.url = uj.url;
                it.blob = null;
              } else {
                throw new Error((uj && uj.error) || 'upload failed');
              }
            });
          })).then(function() {
            drawPreviews();
            wcSubmitPost();
          }).catch(function(err) {
            if (pubMsg) pubMsg.textContent = (err && err.message) || (isEn ? 'Upload failed, please retry' : '上传失败，请再点一次发布');
          });
        } else {
          wcSubmitPost();
        }
      } else if (shouldPub) {
        wcOpenPublish();
      }
    }).catch(function() {
      msg.textContent = isEn ? 'Network error, please try again.' : '网络异常，请稍后再试';
    });
  };

  function displayPost(p) {
    if (isEn && p && CURATED_EN[p.id]) return Object.assign({}, p, CURATED_EN[p.id]);
    return p;
  }

  function getCardTypeLabel(p) {
    if (p.owner_id === 'official-curated') {
      return p.type === 'book'
        ? (isEn ? '📖 Reading Nook' : '📖 阅读角落')
        : (isEn ? '✦ Public Scenery' : '✦ 公共景色');
    }
    if (p.type === 'book') return isEn ? '📖 Reading' : '📖 读书';
    if (p.type === 'garden') return isEn ? '🌿 Garden' : '🌿 田园';
    return isEn ? '🏞️ Scenery' : '🏞️ 风景';
  }

  function getCardTag(p) {
    var dp = displayPost(p);
    var bt = dp.type === 'book' ? String(dp.book_title || '').trim().replace(/^《|》$/g, '') : '';
    if (bt) {
      return {
        icon: '📖',
        raw: bt,
        label: isEn ? bt : ('《' + bt + '》')
      };
    }
    if (dp.spot_name) return { icon: '📍', raw: dp.spot_name, label: dp.spot_name };
    if (dp.plant_name) return { icon: '🌿', raw: dp.plant_name, label: dp.plant_name };
    if (dp.district) return { icon: '📍', raw: dp.district, label: dp.district };
    return null;
  }

  function computeOrderedPosts() {
    var list = posts.slice();
    if (filterType === 'scenery') {
      list = list.filter(function(p) { return p.type === 'scenery' || p.type === 'garden'; });
    } else if (filterType === 'book') {
      list = list.filter(function(p) { return p.type === 'book'; });
    }

    if (topicFilter) {
      var q = topicFilter.toLowerCase();
      list = list.filter(function(p) {
        var dp = displayPost(p);
        return [p, dp].some(function(x) {
          return (x.book_title && x.book_title.toLowerCase().indexOf(q) !== -1) ||
                 (x.spot_name && x.spot_name.toLowerCase().indexOf(q) !== -1) ||
                 (x.plant_name && x.plant_name.toLowerCase().indexOf(q) !== -1) ||
                 (x.district && x.district.toLowerCase().indexOf(q) !== -1) ||
                 (x.quote && x.quote.toLowerCase().indexOf(q) !== -1) ||
                 (x.note && x.note.toLowerCase().indexOf(q) !== -1);
        });
      });
    }

    if (sortMode === 'latest') {
      list.sort(function(a, b) {
        var ha = (a.images && a.images.length) ? 1 : 0;
        var hb = (b.images && b.images.length) ? 1 : 0;
        if (ha !== hb) return hb - ha;
        return (b.create_time || 0) - (a.create_time || 0);
      });
      return list;
    }

    if (sortMode === 'popular') {
      list.sort(function(a, b) {
        var ha = (a.images && a.images.length) ? 1 : 0;
        var hb = (b.images && b.images.length) ? 1 : 0;
        if (ha !== hb) return hb - ha;
        var sa = (a.likes || 0) * 2 + (a.comments || 0) * 3;
        var sb = (b.likes || 0) * 2 + (b.comments || 0) * 3;
        if (sa !== sb) return sb - sa;
        return (b.create_time || 0) - (a.create_time || 0);
      });
      return list;
    }

    // 默认「✨ 漫游」动态排序：有图 + 48h内真人新帖保鲜 + 未看过降权重置 + 时段氛围 + 会话种子打散
    var now = Date.now();
    var moodNow = getCurrentMood();
    var adj = ADJ_MOOD[moodNow] || {};

    var scored = list.map(function(p) {
      var score = 0;
      if (p.images && p.images.length) score += 100;
      var cTime = Number(p.create_time || 0);
      if (isRealUserPost(p)) {
        score += 12;
        if (cTime > 0 && Math.abs(now - cTime) < 48 * 3600 * 1000) score += 45;
      }
      if (!seenSnapshot[p.id]) score += 26;
      if (isEn && CURATED_EN[p.id]) score += 18;
      var pm = getPostMood(p);
      if (pm === moodNow) score += 12;
      else if (adj[pm]) score += 4;
      score += hash01(p.id + ':' + sessionSeed, sessionSeed) * 14;
      return { p: p, s: score };
    });

    scored.sort(function(a, b) { return b.s - a.s; });
    list = scored.map(function(x) { return x.p; });

    // 全部视图下，48h内新帖置顶保鲜；其余按「风景→读书→风景」交错排布，确保首屏首卡见风景
    if (filterType === 'all' && !topicFilter && list.length > 4) {
      var freshHead = [];
      var rest = [];
      list.forEach(function(p) {
        var cTime = Number(p.create_time || 0);
        if (isRealUserPost(p) && cTime > 0 && Math.abs(now - cTime) < 48 * 3600 * 1000) freshHead.push(p);
        else rest.push(p);
      });
      var sc = rest.filter(function(p) { return p.type !== 'book'; });
      var bk = rest.filter(function(p) { return p.type === 'book'; });
      var mixed = [];
      var i = 0, j = 0;
      while (i < sc.length || j < bk.length) {
        if (i < sc.length) mixed.push(sc[i++]);
        if (j < bk.length) mixed.push(bk[j++]);
      }
      list = freshHead.concat(mixed);
    }

    return list;
  }

  function updateMoodHint() {
    var box = document.getElementById('wc-mood-hint');
    if (!box) return;
    if (!posts.length) { box.style.display = 'none'; return; }
    var m = getCurrentMood();
    var unseen = posts.filter(function(p) { return p.images && p.images.length && !seenSnapshot[p.id]; }).length;
    var labelsZh = {
      morning: '🌅 早安漫游 · 优先为你挑了晨光山海与尚未看过的新图',
      day: '☀️ 午后漫游 · 优先呈现明亮风景与阅读角落',
      evening: '🌆 黄昏漫游 · 优先为你铺上落日余晖与晚读角落',
      night: '🌙 夜读漫游 · 优先为你挑了静夜星河与暖光书桌'
    };
    var labelsEn = {
      morning: '🌅 Morning Discover · Morning light & unseen frames first',
      day: '☀️ Afternoon Discover · Bright landscapes & reading corners first',
      evening: '🌆 Dusk Discover · Golden hour views & reading desks first',
      night: '🌙 Late-Night Discover · Night skies & warm study lamps first'
    };
    if (sortMode === 'discover') {
      var tail = isEn
        ? (unseen > 0 ? unseen + ' unseen left' : 'New round cycled')
        : (unseen > 0 ? '还有 ' + unseen + ' 张尚未逛过' : '已开启新一轮漫游');
      box.innerHTML = '<span>' + (isEn ? labelsEn[m] : labelsZh[m]) + '</span><span>' + tail + '</span>';
    } else if (sortMode === 'latest') {
      box.innerHTML = '<span>' + (isEn ? '🕒 Ordered strictly by newest shares first' : '🕒 按最新发布时间倒序排列') + '</span><span>' + posts.length + (isEn ? ' shares' : ' 条分享') + '</span>';
    } else {
      box.innerHTML = '<span>' + (isEn ? '♥ Ordered by reader likes & comments' : '♥ 按站内书友点赞与互动热度排列') + '</span><span>' + posts.length + (isEn ? ' shares' : ' 条分享') + '</span>';
    }
    box.style.display = 'flex';
  }

  function buildPostCardHtml(p, idx) {
    var dp = displayPost(p);
    var imgs = dp.images || [];
    var cover = imgs.length ? resolveImg(imgs[0]) : '';
    var tagObj = getCardTag(p);
    var snippet = dp.quote ? ('“' + dp.quote + '”') : (dp.note || '');
    var isQuote = !!dp.quote;
    var nick = dp.nickname || (isEn ? 'Reader' : '书友');
    var avaColor = AVA[nick.charCodeAt(0) % AVA.length];
    var badgeCls = p.owner_id === 'official-curated' ? 'official' : (p.type === 'book' ? 'book' : '');
    var liked = likedSet.has(p.id);

    return '<article class="wc-card" data-id="' + esc(p.id) + '">' +
      (cover
        ? '<div class="wc-card-media"><img class="wc-card-img" src="' + esc(cover) + '" alt="' + esc(tagObj ? tagObj.label : nick) + '" loading="' + (idx < 3 ? 'eager' : 'lazy') + '"' + (idx === 0 ? ' fetchpriority="high"' : '') + ' decoding="async"><span class="wc-badge ' + badgeCls + '">' + esc(getCardTypeLabel(p)) + '</span></div>'
        : '') +
      '<div class="wc-card-body">' +
        (!cover ? '<div style="margin-bottom:8px;font-size:11.5px;font-weight:700;color:var(--zen-amber);">' + esc(getCardTypeLabel(p)) + '</div>' : '') +
        (tagObj ? '<div class="wc-card-tag" data-act="topic" data-topic="' + esc(tagObj.raw) + '">' + tagObj.icon + ' ' + esc(tagObj.label) + '</div>' : '') +
        (snippet ? '<p class="wc-card-snippet ' + (isQuote ? 'is-quote' : '') + '">' + esc(snippet) + '</p>' : '') +
        '<div class="wc-card-foot">' +
          '<span class="wc-author">' +
            '<span class="wc-avatar" style="background:' + avaColor + '">' + esc(nick.charAt(0)) + '</span>' +
            '<span class="wc-author-name">' + esc(nick) + '</span>' +
          '</span>' +
          '<span class="wc-actions">' +
            '<button type="button" class="wc-stat-btn ' + (liked ? 'liked' : '') + '" data-act="like" data-like-btn="' + esc(p.id) + '">♥ ' + (p.likes || 0) + '</button>' +
            '<span class="wc-stat-btn" data-cmt-count="' + esc(p.id) + '">💬 ' + (p.comments || 0) + '</span>' +
          '</span>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function buildSanctuaryCardHtml(item) {
    var actionHtml = '';
    if (item.kind === 'audio') {
      var playing = miniAudio && !miniAudio.paused && miniAudioSrc === item.src;
      actionHtml =
        '<div class="wc-sc-actions">' +
          '<button type="button" class="wc-sc-btn" data-act="sc-audio" data-audio-src="' + esc(item.src) + '" data-audio-title="' + esc(item.title) + '">' +
            (playing ? (isEn ? '❚❚ Pause' : '❚❚ 暂停试听') : (isEn ? '▶ Listen' : '▶ 听一段')) +
          '</button>' +
          '<a href="' + esc(item.link) + '" class="wc-sc-sublink" data-act="sc-link">' + esc(item.linkText) + '</a>' +
        '</div>';
    } else {
      var isExt = item.href.indexOf('http') === 0;
      actionHtml =
        '<div class="wc-sc-actions">' +
          '<a href="' + esc(item.href) + '"' + (isExt ? ' target="_blank" rel="noopener"' : '') + ' class="wc-sc-btn" data-act="sc-link">' + esc(item.btnText) + '</a>' +
        '</div>';
    }
    return '<aside class="wc-sanctuary-card">' +
      '<span class="wc-sc-eyebrow">' + esc(item.eyebrow) + '</span>' +
      '<h3 class="wc-sc-title">' + esc(item.title) + '</h3>' +
      '<blockquote class="wc-sc-quote">' + esc(item.quote) + '</blockquote>' +
      actionHtml +
    '</aside>';
  }

  function renderWall(animateFade) {
    var wall = document.getElementById('wc-wall');
    var status = document.getElementById('wc-wall-status');
    var moreBox = document.getElementById('wc-wall-more');
    orderedPosts = computeOrderedPosts();
    updateMoodHint();

    if (!orderedPosts.length) {
      wall.innerHTML = '';
      if (moreBox) moreBox.style.display = 'none';
      status.className = 'wc-empty';
      status.style.display = 'block';
      status.textContent = isEn ? 'No shares under this filter yet — be the first to share a photo!' : '这一栏暂时空着，来做第一个晒出照片的人吧 📷';
      return;
    }

    status.style.display = 'none';
    var slice = orderedPosts.slice(0, visibleCount);
    var cardsHtmlList = slice.map(function(p, idx) { return buildPostCardHtml(p, idx); });

    if (filterType === 'all' && !topicFilter && slice.length >= 4) {
      var sItem = SANCTUARY_DECK[(sessionSeed + visitCount) % SANCTUARY_DECK.length];
      cardsHtmlList.splice(4, 0, buildSanctuaryCardHtml(sItem));
    }

    var nCols = getColsCount();
    lastCols = nCols;
    var cols = [];
    for (var ci = 0; ci < nCols; ci++) cols.push([]);
    for (var k = 0; k < cardsHtmlList.length; k++) {
      cols[k % nCols].push(cardsHtmlList[k]);
    }

    wall.innerHTML = cols.map(function(colCards) {
      return '<div class="wc-col">' + colCards.join('') + '</div>';
    }).join('');

    wall.querySelectorAll('.wc-card-img').forEach(function(img) {
      if (img.complete) {
        img.classList.add('loaded');
      } else {
        img.addEventListener('load', function() { img.classList.add('loaded'); });
        img.addEventListener('error', function() { img.classList.add('loaded'); });
      }
    });

    if (animateFade) {
      wall.classList.remove('wc-wall-fade');
      void wall.offsetWidth;
      wall.classList.add('wc-wall-fade');
    }

    var remaining = Math.max(0, orderedPosts.length - slice.length);
    if (moreBox) {
      if (remaining > 0) {
        moreBox.innerHTML =
          '<button type="button" class="wc-more-btn" onclick="wcLoadMore()">' +
            (isEn ? 'Explore more · ' + remaining + ' left ↓' : '继续漫游 · 还有 ' + remaining + ' 张 ↓') +
          '</button>' +
          '<button type="button" class="wc-shuffle-btn" onclick="wcShuffleWall()">' +
            '<span class="wc-shuffle-icon">↻</span> ' + (isEn ? 'Fresh batch' : '换一组新的') +
          '</button>';
        moreBox.style.display = 'flex';
      } else if (orderedPosts.length > PAGE_BATCH) {
        moreBox.innerHTML =
          '<button type="button" class="wc-shuffle-btn" onclick="wcShuffleWall()">' +
            '<span class="wc-shuffle-icon">↻</span> ' + (isEn ? 'Seen them all — shuffle order' : '这一轮看完了，换个顺序重逛') +
          '</button>';
        moreBox.style.display = 'flex';
      } else {
        moreBox.style.display = 'none';
      }
    }
  }

  function syncMiniAudioButtons() {
    document.querySelectorAll('[data-act="sc-audio"]').forEach(function(btn) {
      var s = btn.getAttribute('data-audio-src');
      var active = miniAudio && !miniAudio.paused && miniAudioSrc === s;
      btn.textContent = active ? (isEn ? '❚❚ Pause' : '❚❚ 暂停试听') : (isEn ? '▶ Listen' : '▶ 听一段');
    });
  }

  function formatSec(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function renderReturnBar() {
    var bar = document.getElementById('wc-return-bar');
    if (!bar) return;
    try {
      if (sessionStorage.getItem('wc_return_dismissed') === '1') {
        bar.style.display = 'none';
        return;
      }
    } catch (e) {}

    var rData = null, aData = null;
    try {
      var rawR = localStorage.getItem('zen_last_read');
      if (rawR) {
        var pr = JSON.parse(rawR);
        var u = String(pr.url || '').replace(/^["'\s]+|["'\s]+$/g, '');
        var t = String(pr.title || '').replace(/^["'\s]+|["'\s]+$/g, '');
        var skip = /^\/(?:en\/)?(?:downloads|search|offline|email-updates|about|archives|tags|categories)(?:\/|$)/i;
        if (t && u && u.charAt(0) === '/' && !skip.test(u)) rData = { title: t, url: u };
      }
    } catch (e) {}
    try {
      var rawA = localStorage.getItem('zen_last_audio');
      if (rawA) {
        var pa = JSON.parse(rawA);
        if (pa && pa.src && pa.title) aData = pa;
      }
    } catch (e) {}

    if (!rData && !aData) {
      bar.style.display = 'none';
      return;
    }

    var textHtml = '';
    var extraAudioHtml = '';
    if (rData) {
      textHtml = '<span class="wc-return-text">📖 ' + esc(isEn ? 'Continue reading: ' : '上次读到：') +
        '<a class="wc-return-link" href="' + esc(rData.url) + '">' + esc(rData.title) + ' →</a></span>';
      if (aData) {
        extraAudioHtml = '<a class="wc-return-pill" href="' + esc(INNER_URL + '#zen-instant-listen') + '">🎧 ' +
          esc(isEn ? 'Audio' : '续听') + (aData.time > 5 ? ' ' + formatSec(aData.time) : '') + '</a>';
      }
    } else if (aData) {
      textHtml = '<span class="wc-return-text">🎧 ' + esc(isEn ? 'Continue listening: ' : '上次听到：') +
        '<a class="wc-return-link" href="' + esc(INNER_URL + '#zen-instant-listen') + '">' + esc(aData.title) +
        (aData.time > 5 ? ' (' + formatSec(aData.time) + ')' : '') + ' →</a></span>';
    }

    bar.innerHTML = textHtml +
      '<span class="wc-return-actions">' + extraAudioHtml +
        '<button type="button" class="wc-return-close" id="wc-return-close" aria-label="Dismiss">✕</button>' +
      '</span>';
    bar.style.display = 'flex';
    var closeBtn = document.getElementById('wc-return-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function() {
        bar.style.display = 'none';
        try { sessionStorage.setItem('wc_return_dismissed', '1'); } catch (e) {}
      });
    }
  }

  function wcToggleMiniAudio(src, title) {
    if (!src) return;
    if (!miniAudio) {
      miniAudio = new Audio();
      miniAudio.addEventListener('ended', syncMiniAudioButtons);
      miniAudio.addEventListener('pause', syncMiniAudioButtons);
      miniAudio.addEventListener('play', syncMiniAudioButtons);
    }
    if (miniAudioSrc === src && !miniAudio.paused) {
      miniAudio.pause();
    } else {
      if (miniAudioSrc !== src) {
        miniAudio.src = src;
        miniAudioSrc = src;
      }
      miniAudio.play().catch(function() {});
      try {
        var prevA = localStorage.getItem('zen_last_audio');
        var parsedA = prevA ? JSON.parse(prevA) : null;
        if (!parsedA || parsedA.src !== src) {
          localStorage.setItem('zen_last_audio', JSON.stringify({
            title: title || src,
            src: src,
            time: 0
          }));
        }
      } catch (e) {}
    }
    syncMiniAudioButtons();
  }

  // 事件委托处理卡片点击/点赞/话题/静室迷你音频，彻底规避属性转义风险
  var wallEl = document.getElementById('wc-wall');
  if (wallEl) {
    wallEl.addEventListener('click', function(e) {
      var linkEl = e.target.closest('[data-act="sc-link"]');
      if (linkEl) return;
      var audioBtn = e.target.closest('[data-act="sc-audio"]');
      if (audioBtn) {
        e.preventDefault();
        wcToggleMiniAudio(audioBtn.getAttribute('data-audio-src'), audioBtn.getAttribute('data-audio-title'));
        return;
      }
      var likeBtn = e.target.closest('[data-act="like"]');
      if (likeBtn) {
        e.stopPropagation();
        wcLike(likeBtn.getAttribute('data-like-btn'));
        return;
      }
      var topicEl = e.target.closest('[data-act="topic"]');
      if (topicEl) {
        e.stopPropagation();
        wcFilterByTopic(topicEl.getAttribute('data-topic'));
        return;
      }
      var card = e.target.closest('.wc-card[data-id]');
      if (card) {
        wcOpenDetail(card.getAttribute('data-id'));
      }
    });
  }

  var resizeTimer = null;
  window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
      if (posts.length && getColsCount() !== lastCols) renderWall(false);
    }, 150);
  });

  var FALLBACK_POSTS = [
    { id: 'fb-1', type: 'scenery', owner_id: 'official-curated', tag: 'mind,mood:day', nickname: isEn ? 'World Corner · Public Scenery' : '世界一隅 · 公共景色', spot_name: isEn ? 'Erhai Eco-corridor' : '洱海生态廊道', quote: isEn ? 'Look at distant clouds and water, and let your mind come home from the screen.' : '看一眼远处的云和水面，把心从屏幕里收回来。', images: ['/images/plaza/erhai_lake.jpg'], likes: 0, comments: 0, create_time: 5, offline: true },
    { id: 'fb-2', type: 'book', owner_id: 'official-curated', tag: 'thought,mood:night', nickname: isEn ? 'World Corner · Reading Nook' : '世界一隅 · 阅读角落', spot_name: isEn ? 'Old library long table' : '老图书馆长桌', quote: isEn ? 'One lamp, one long table, quiet strangers around you.' : '一盏台灯、一张长桌，和周围互不打扰的陌生人。', images: ['/images/plaza/library_room.jpg'], likes: 0, comments: 0, create_time: 4, offline: true },
    { id: 'fb-3', type: 'scenery', owner_id: 'official-curated', tag: 'mind,mood:morning', nickname: isEn ? 'World Corner · Public Scenery' : '世界一隅 · 公共景色', spot_name: isEn ? 'Yuanyang terraces at dawn' : '元阳晨雾梯田', quote: isEn ? 'The earth never rushes; season by season it fills the fields with sky.' : '大地不争抢时间，一季一季把水田盛满天光。', images: ['/images/plaza/yunnan_terraces.jpg'], likes: 0, comments: 0, create_time: 3, offline: true },
    { id: 'fb-4', type: 'book', owner_id: 'official-curated', tag: 'mind,mood:day', nickname: isEn ? 'World Corner · Reading Nook' : '世界一隅 · 阅读角落', spot_name: isEn ? 'Coffee and a book' : '一杯咖啡一本书', quote: isEn ? 'Read a few pages, and the day slows down.' : '翻几页书，一天就慢下来了。', images: ['/images/plaza/reading_coffee.jpg'], likes: 0, comments: 0, create_time: 2, offline: true },
    { id: 'fb-5', type: 'scenery', owner_id: 'official-curated', tag: 'mind,mood:evening', nickname: isEn ? 'World Corner · Public Scenery' : '世界一隅 · 公共景色', spot_name: isEn ? 'Sunset on the rocks' : '海边日落礁石', quote: isEn ? 'The waves repeat the same rhythm, and somehow that calms you.' : '海浪一直重复相同的节奏，反而让人更容易静下来。', images: ['/images/plaza/ocean_sunset.jpg'], likes: 0, comments: 0, create_time: 1, offline: true }
  ];

  function showOfflineWall() {
    if (!posts.length) posts = FALLBACK_POSTS.slice();
    renderWall(false);
    var status = document.getElementById('wc-wall-status');
    status.className = 'wc-empty';
    status.style.display = 'block';
    status.innerHTML = (isEn ? 'Live feed is unavailable — showing editor picks. ' : '实时内容暂时没加载出来，先看看编辑精选。') +
      ' <button type="button" class="wc-mini-btn" onclick="wcRetryPosts()">' + (isEn ? 'Retry' : '重试') + '</button>';
  }

  window.wcRetryPosts = function() {
    var status = document.getElementById('wc-wall-status');
    status.className = 'wc-empty';
    status.style.display = 'block';
    status.textContent = isEn ? 'Loading…' : '加载中…';
    loadPosts();
  };

  function renderInlinePosts() {
    try {
      var el = document.getElementById('wc-inline-posts');
      if (!el) return false;
      var list = JSON.parse(el.textContent || '[]');
      if (!Array.isArray(list) || !list.length) return false;
      posts = list;
      renderWall(false);
      return true;
    } catch (e) { return false; }
  }

  function loadPosts() {
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function() { ctrl.abort(); }, 6000) : null;
    fetch(API_BASE + '/api/posts', ctrl ? { signal: ctrl.signal } : undefined)
      .then(function(r) {
        if (timer) clearTimeout(timer);
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      })
      .then(function(j) {
        posts = j.posts || [];
        if (!posts.length) { showOfflineWall(); return; }
        maybeResetSeenPool(posts);
        renderWall(false);
        try {
          var pid = new URLSearchParams(location.search).get('post');
          if (pid && !activeDetailId) {
            var exists = posts.some(function(x) { return x.id === pid; });
            if (exists) wcOpenDetail(pid);
          }
        } catch (e) {}
      })
      .catch(function() { if (timer) clearTimeout(timer); showOfflineWall(); });
  }

  window.wcSetFilter = function(f) {
    filterType = f;
    visibleCount = PAGE_BATCH;
    document.querySelectorAll('#wc-filters .wc-pill').forEach(function(el) {
      el.classList.toggle('on', el.getAttribute('data-f') === f);
    });
    renderWall(true);
  };

  function syncSortCycleLabel() {
    var el = document.getElementById('wc-sort-cycle-label');
    if (!el) return;
    var map = isEn
      ? { discover: '✨ Discover ▾', latest: '🕒 Latest ▾', popular: '♥ Popular ▾' }
      : { discover: '✨ 漫游 ▾', latest: '🕒 最新 ▾', popular: '♥ 热门 ▾' };
    el.textContent = map[sortMode] || map.discover;
  }

  window.wcCycleSort = function() {
    var order = ['discover', 'latest', 'popular'];
    var idx = order.indexOf(sortMode);
    wcSetSort(order[(idx + 1) % order.length]);
  };

  window.wcSetSort = function(s) {
    sortMode = s || 'discover';
    visibleCount = PAGE_BATCH;
    document.querySelectorAll('#wc-sorts .wc-sort-pill').forEach(function(el) {
      el.classList.toggle('on', el.getAttribute('data-s') === sortMode);
    });
    syncSortCycleLabel();
    renderWall(true);
  };

  window.wcShuffleWall = function() {
    wcRecordDisplayedImpressions();
    seenSnapshot = Object.assign({}, seenMap);
    maybeResetSeenPool(posts);
    sessionSeed++;
    if (sortMode !== 'discover') {
      sortMode = 'discover';
      document.querySelectorAll('#wc-sorts .wc-sort-pill').forEach(function(el) {
        el.classList.toggle('on', el.getAttribute('data-s') === 'discover');
      });
      syncSortCycleLabel();
    }
    visibleCount = PAGE_BATCH;
    var btn = document.getElementById('wc-shuffle-btn');
    if (btn) {
      btn.classList.remove('spinning');
      void btn.offsetWidth;
      btn.classList.add('spinning');
      setTimeout(function() { btn.classList.remove('spinning'); }, 400);
    }
    renderWall(true);
  };

  window.wcLoadMore = function() {
    visibleCount += PAGE_BATCH;
    renderWall(false);
  };

  window.wcFilterByTopic = function(t) {
    topicFilter = t || '';
    visibleCount = PAGE_BATCH;
    var bar = document.getElementById('wc-topic-bar');
    var txt = document.getElementById('wc-topic-text');
    if (topicFilter) {
      txt.textContent = (isEn ? 'Filtering: ' : '正在看：') + topicFilter;
      bar.style.display = 'flex';
    } else {
      bar.style.display = 'none';
    }
    renderWall(true);
  };

  window.wcClearTopic = function() {
    wcFilterByTopic('');
  };

  function syncLikeButtonsDom(id, likesVal, isLiked) {
    document.querySelectorAll('[data-like-btn]').forEach(function(btn) {
      if (btn.getAttribute('data-like-btn') === id) {
        btn.classList.toggle('liked', isLiked);
        var isDetail = btn.hasAttribute('data-detail-like');
        btn.textContent = isDetail
          ? ('♥ ' + (isEn ? 'Like' : '赞') + ' (' + likesVal + ')')
          : ('♥ ' + likesVal);
      }
    });
  }

  window.wcLike = function(id) {
    if (likedSet.has(id)) return;
    likedSet.add(id);
    try { localStorage.setItem('cc_liked', JSON.stringify(Array.from(likedSet))); } catch (e) {}
    var targetPost = null;
    posts = posts.map(function(p) {
      if (p.id !== id) return p;
      targetPost = Object.assign({}, p, { likes: (p.likes || 0) + 1 });
      return targetPost;
    });
    if (targetPost) syncLikeButtonsDom(id, targetPost.likes, true);
    if (/^fb-/.test(id)) return;
    function rollback() {
      likedSet.delete(id);
      try { localStorage.setItem('cc_liked', JSON.stringify(Array.from(likedSet))); } catch (e) {}
      var reverted = null;
      posts = posts.map(function(p) {
        if (p.id !== id) return p;
        reverted = Object.assign({}, p, { likes: Math.max(0, (p.likes || 0) - 1) });
        return reverted;
      });
      if (reverted) syncLikeButtonsDom(id, reverted.likes, false);
    }
    fetch(API_BASE + '/api/like', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId: id })
    }).then(function(r) { if (!r.ok) rollback(); }).catch(rollback);
  };

  function updateDetailNav() {
    var navBar = document.getElementById('wc-detail-nav-bar');
    var prevBtn = document.getElementById('wc-d-prev');
    var nextBtn = document.getElementById('wc-d-next');
    var ctr = document.getElementById('wc-d-counter');
    var idx = orderedPosts.findIndex(function(x) { return x.id === activeDetailId; });
    if (idx === -1 || orderedPosts.length <= 1) {
      if (navBar) navBar.style.display = 'none';
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
      if (ctr) ctr.textContent = '';
      return;
    }
    if (navBar) navBar.style.display = 'flex';
    if (prevBtn) { prevBtn.style.display = 'inline-flex'; prevBtn.disabled = (idx <= 0); }
    if (nextBtn) { nextBtn.style.display = 'inline-flex'; nextBtn.disabled = (idx >= orderedPosts.length - 1); }
    if (ctr) ctr.textContent = (idx + 1) + ' / ' + orderedPosts.length;
  }

  window.wcOpenDetail = function(id) {
    activeDetailId = id;
    wcMarkSeen(id);
    renderDetailBody(id);
    updateDetailNav();
    var modal = document.getElementById('wc-detail-modal');
    modal.classList.add('open');
    var box = document.getElementById('wc-detail-box');
    if (box) box.scrollTop = 0;
    try {
      var u = new URL(location.href);
      u.searchParams.set('post', id);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) {}
    loadDetailComments(id);
  };

  window.wcStepDetail = function(delta) {
    if (!activeDetailId || !orderedPosts.length) return;
    var idx = orderedPosts.findIndex(function(x) { return x.id === activeDetailId; });
    var nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= orderedPosts.length) return;
    wcOpenDetail(orderedPosts[nextIdx].id);
  };

  window.wcCloseDetail = function() {
    activeDetailId = null;
    document.getElementById('wc-detail-modal').classList.remove('open');
    try {
      var u = new URL(location.href);
      if (u.searchParams.has('post')) {
        u.searchParams.delete('post');
        history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
      }
    } catch (e) {}
  };

  window.wcSharePost = function(id, btnEl) {
    var shareUrl = location.origin + location.pathname + '?post=' + encodeURIComponent(id);
    var orig = btnEl.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(function() {
        btnEl.textContent = isEn ? '✓ Link copied' : '✓ 已复制链接';
        setTimeout(function() { btnEl.textContent = orig; }, 2000);
      }).catch(function() {
        btnEl.textContent = shareUrl;
      });
    } else {
      btnEl.textContent = shareUrl;
    }
  };

  function creditFor(p) {
    var img = (p.images && p.images[0]) || '';
    var m = img.match(/\/curated\/([^\/.?#]+)\.jpg/i);
    if (m && CURATED_CREDITS[m[1]]) {
      var info = CURATED_CREDITS[m[1]];
      return isEn
        ? ('Editor pick · Photo: ' + info.a + ' · Wikimedia Commons · ' + info.l + '.')
        : ('编辑精选 · 摄影：' + info.a + ' · Wikimedia Commons · ' + info.l + ' 授权。');
    }
    return isEn
      ? 'Editor pick. Image from public-licence sources; copyright stays with the original author. Contact us to credit or remove.'
      : '编辑精选。图片来自公共授权素材，版权归原作者所有，如需署名或撤下请联系我们。';
  }

  function renderDetailBody(id) {
    var p = posts.find(function(x) { return x.id === id; });
    if (!p) return;
    var dp = displayPost(p);
    var nick = dp.nickname || (isEn ? 'Reader' : '书友');
    var avaColor = AVA[nick.charCodeAt(0) % AVA.length];
    document.getElementById('wc-d-author').innerHTML =
      '<span class="wc-avatar" style="width:32px;height:32px;font-size:14px;background:' + avaColor + '">' + esc(nick.charAt(0)) + '</span>' +
      '<div><div style="font-weight:700;font-size:14.5px;color:var(--zen-ink-deep)">' + esc(nick) + '</div>' +
      '<div style="font-size:12px;color:var(--zen-ink-muted)">' + esc(dp.district || getCardTypeLabel(p)) + (dp.address ? ' · ' + esc(dp.address) : '') + '</div></div>';

    var tagObj = getCardTag(p);
    var imgsHtml = (dp.images && dp.images.length)
      ? '<div class="wc-detail-imgs">' + dp.images.map(function(u) {
          var full = resolveImg(u);
          return '<img src="' + esc(full) + '" data-lightbox-src="' + esc(full) + '" alt="">';
        }).join('') + '</div>'
      : '';
    var liked = likedSet.has(p.id);

    var bookKey = String(p.book_title || '').trim().replace(/^《|》$/g, '');
    var bookSrc = BOOK_LINKS[bookKey];
    var sourceHtml = bookSrc
      ? '<div class="wc-detail-source">' +
          '<span>📚 ' + esc(isEn ? 'World Corner Original:' : '出自世界一隅原著：') + '</span>' +
          '<a href="' + esc(bookSrc.read) + '">' + esc(isEn ? 'Read Original →' : '阅读原文 →') + '</a>' +
          '<a href="' + esc(bookSrc.audio) + '">' + esc(isEn ? 'Listen Audiobook →' : '收听有声书 →') + '</a>' +
        '</div>'
      : '';

    var hasCuratedEn = isEn && !!CURATED_EN[p.id];
    var trBtnLabel = p.tr_note
      ? (isEn ? (hasCuratedEn ? '↺ Hide Chinese' : '↺ Hide Translation') : '↺ 收起译文')
      : (isEn ? (hasCuratedEn ? '🇨🇳 Original Chinese' : '🌐 Translate') : '🌐 翻译');

    var dBody = document.getElementById('wc-d-body');
    dBody.innerHTML =
      imgsHtml +
      (tagObj ? '<div style="margin-bottom:10px;"><span class="wc-card-tag" style="cursor:pointer" data-detail-topic="' + esc(tagObj.raw) + '">' + tagObj.icon + ' ' + esc(tagObj.label) + '</span></div>' : '') +
      (dp.quote ? '<div class="wc-detail-quote">“' + esc(dp.quote) + '”</div>' : '') +
      (dp.note ? '<div class="wc-detail-note">' + esc(dp.note) + '</div>' : '') +
      (p.tr_note ? '<div class="wc-detail-tr">' + esc(p.tr_note) + '</div>' : '') +
      sourceHtml +
      (p.owner_id === 'official-curated' ? '<div style="margin:10px 0;font-size:12px;color:var(--zen-ink-muted)">' + creditFor(p) + '</div>' : '') +
      '<div class="wc-detail-bar">' +
        '<button type="button" class="wc-mini-btn ' + (liked ? 'liked' : '') + '" data-detail-like="1" data-like-btn="' + esc(p.id) + '" onclick="wcLike(\'' + esc(p.id) + '\')">♥ ' + (isEn ? 'Like' : '赞') + ' (' + (p.likes || 0) + ')</button>' +
        '<button type="button" class="wc-mini-btn" onclick="wcTranslatePost(\'' + esc(p.id) + '\')">' + trBtnLabel + '</button>' +
        '<button type="button" class="wc-mini-btn" onclick="wcSharePost(\'' + esc(p.id) + '\', this)">🔗 ' + (isEn ? 'Share link' : '分享这张') + '</button>' +
      '</div>' +
      '<div class="wc-cmts-wrap" id="wc-cmts-box"><div style="font-size:13px;color:var(--zen-ink-muted)">' + (isEn ? 'Loading comments…' : '正在加载评论…') + '</div></div>';
  }

  var detailBodyEl = document.getElementById('wc-d-body');
  if (detailBodyEl) {
    detailBodyEl.addEventListener('click', function(e) {
      var imgEl = e.target.closest('img[data-lightbox-src]');
      if (imgEl) {
        wcOpenLightbox(imgEl.getAttribute('data-lightbox-src'));
        return;
      }
      var tagEl = e.target.closest('[data-detail-topic]');
      if (tagEl) {
        wcFilterByTopic(tagEl.getAttribute('data-detail-topic'));
        wcCloseDetail();
      }
    });
  }

  function loadDetailComments(id) {
    fetch(API_BASE + '/api/comments?postId=' + encodeURIComponent(id))
      .then(function(r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      })
      .then(function(j) {
        var box = document.getElementById('wc-cmts-box');
        if (!box || activeDetailId !== id) return;
        var cmts = j.comments || [];
        var listHtml = cmts.length
          ? cmts.map(function(c) {
              return '<div class="wc-cmt-item">' +
                '<div><span class="wc-cmt-author">' + esc(c.nickname) + '</span><span class="wc-cmt-body" data-cid="' + esc(c.id) + '">' + esc(c.text) + '</span></div>' +
                '<span class="wc-cmt-tr" onclick="wcTranslateCmt(\'' + esc(c.id) + '\')">🌐</span>' +
              '</div>';
            }).join('')
          : '<div style="font-size:13px;color:var(--zen-ink-muted);padding:6px 0;">' + (isEn ? 'No comments yet — leave a line from your day or book.' : '还没有留言，留下你的一句想法或正在读的书吧。') + '</div>';

        var savedNick = '';
        try { savedNick = localStorage.getItem('cc_guest_nick') || ''; } catch (e) {}
        var nickInput = user ? '' : '<input id="wc-cmt-nick" class="wc-input wc-cmt-nick" value="' + esc(savedNick) + '" placeholder="' + (isEn ? 'Nickname (opt.)' : '昵称(选填)') + '">';

        box.innerHTML =
          '<div style="font-size:13px;font-weight:700;color:var(--zen-ink-deep);margin-bottom:6px;">💬 ' + (isEn ? 'Comments' : '留言与共鸣') + ' (' + cmts.length + ')</div>' +
          listHtml +
          '<div class="wc-cmt-form">' +
            nickInput +
            '<input id="wc-cmt-input" class="wc-input wc-cmt-text" placeholder="' + (isEn ? 'Say something gentle or share a book line…' : '留下一句书摘或心情…') + '" onkeydown="if(event.key===\'Enter\')wcSendCmt(\'' + esc(id) + '\')">' +
            '<button type="button" class="wc-primary-btn" onclick="wcSendCmt(\'' + esc(id) + '\')">' + (isEn ? 'Send' : '发送') + '</button>' +
          '</div>';
      })
      .catch(function() {
        var box = document.getElementById('wc-cmts-box');
        if (!box || activeDetailId !== id) return;
        box.innerHTML =
          '<div style="font-size:13px;color:var(--zen-amber);padding:8px 0;">' +
            (isEn ? 'Could not load comments. ' : '评论暂时没加载出来。') +
            '<button type="button" class="wc-mini-btn" onclick="wcRetryComments(\'' + esc(id) + '\')">' + (isEn ? 'Retry' : '重试') + '</button>' +
          '</div>';
      });
  }

  window.wcRetryComments = function(id) {
    var box = document.getElementById('wc-cmts-box');
    if (box) box.innerHTML = '<div style="font-size:13px;color:var(--zen-ink-muted)">' + (isEn ? 'Loading comments…' : '正在加载评论…') + '</div>';
    loadDetailComments(id);
  };

  window.wcSendCmt = function(id) {
    var inp = document.getElementById('wc-cmt-input');
    var text = inp ? inp.value.trim() : '';
    if (!text) return;
    var nickname = '';
    if (!user) {
      var nEl = document.getElementById('wc-cmt-nick');
      nickname = (nEl ? nEl.value.trim() : '') || (isEn ? 'Passerby' : '过路书友');
      if (nEl && nEl.value.trim()) {
        try { localStorage.setItem('cc_guest_nick', nEl.value.trim()); } catch (e) {}
      }
    }
    if (/^fb-/.test(id)) return;
    inp.disabled = true;
    function failCmt() {
      var el = document.getElementById('wc-cmt-input');
      if (el) {
        el.disabled = false;
        el.value = text;
        el.placeholder = isEn ? 'Failed to send — your text is kept, please retry' : '发送失败，内容已保留，请再点一次发送';
      }
    }
    apiFetch('/api/comments', {
      method: 'POST',
      body: JSON.stringify({ postId: id, text: text, nickname: nickname })
    }).then(function(j) {
      if (!j || !j.ok) { failCmt(); return; }
      var newCount = 0;
      posts = posts.map(function(p) {
        if (p.id !== id) return p;
        newCount = (p.comments || 0) + 1;
        return Object.assign({}, p, { comments: newCount });
      });
      document.querySelectorAll('[data-cmt-count]').forEach(function(el) {
        if (el.getAttribute('data-cmt-count') === id) el.textContent = '💬 ' + newCount;
      });
      loadDetailComments(id);
    }).catch(failCmt);
  };

  window.wcTranslatePost = function(id) {
    var p = posts.find(function(x) { return x.id === id; });
    if (!p) return;
    if (p.tr_note) {
      p.tr_note = null;
      renderDetailBody(id);
      loadDetailComments(id);
      return;
    }
    var text = (p.quote ? p.quote + '\n' : '') + (p.note || '');
    if (!text.trim()) return;
    if (isEn && CURATED_EN[p.id]) {
      p.tr_note = text;
      renderDetailBody(id);
      loadDetailComments(id);
      return;
    }
    p.tr_note = isEn ? 'Translating…' : '正在翻译…';
    renderDetailBody(id);
    loadDetailComments(id);
    fetch(API_BASE + '/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text, target: isEn ? 'en' : 'zh' })
    }).then(function(r) { return r.json(); }).then(function(j) {
      p.tr_note = j.translated || j.error || '';
      if (activeDetailId === id) {
        renderDetailBody(id);
        loadDetailComments(id);
      }
    });
  };

  window.wcTranslateCmt = function(cid) {
    var el = document.querySelector('.wc-cmt-body[data-cid="' + cid + '"]');
    if (!el) return;
    if (el.dataset.orig) {
      el.textContent = el.dataset.orig;
      delete el.dataset.orig;
      return;
    }
    var orig = el.textContent;
    el.dataset.orig = orig;
    el.textContent = isEn ? 'Translating…' : '翻译中…';
    fetch(API_BASE + '/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: orig, target: isEn ? 'en' : 'zh' })
    }).then(function(r) { return r.json(); }).then(function(j) {
      el.textContent = j.translated || orig;
    }).catch(function() {
      el.textContent = orig;
    });
  };

  window.wcOpenLightbox = function(url) {
    document.getElementById('wc-lightbox-img').src = url;
    document.getElementById('wc-lightbox').classList.add('open');
  };

  window.wcCloseLightbox = function() {
    document.getElementById('wc-lightbox').classList.remove('open');
  };

  // 全局快捷键：Esc 逐层关闭弹窗；← / → 在详情里翻页
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      if (document.getElementById('wc-lightbox').classList.contains('open')) { wcCloseLightbox(); return; }
      if (document.getElementById('wc-auth-modal').classList.contains('open')) { wcCloseAuth(); return; }
      if (document.getElementById('wc-pub-modal').classList.contains('open')) { wcClosePublish(); return; }
      if (document.getElementById('wc-detail-modal').classList.contains('open')) { wcCloseDetail(); return; }
    }
    if (activeDetailId && document.getElementById('wc-detail-modal').classList.contains('open')) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') wcStepDetail(-1);
      else if (e.key === 'ArrowRight') wcStepDetail(1);
    }
  });

  /* ---- 极简发布弹窗（先填后登 + 前端 Canvas 压缩） ---- */
  function drawPubPrompt() {
    var el = document.getElementById('wc-pub-prompt-text');
    if (el) el.textContent = (isEn ? '💡 Prompt: ' : '💡 今日灵感：') + PUB_PROMPTS[pubPromptIdx % PUB_PROMPTS.length];
  }

  window.wcNextPubPrompt = function() {
    pubPromptIdx = (pubPromptIdx + 1) % PUB_PROMPTS.length;
    drawPubPrompt();
  };

  window.wcOpenPublish = function() {
    wcSetPubType(pubType);
    drawPubPrompt();
    updatePubAuthNote();
    document.getElementById('wc-pub-msg').textContent = '';
    document.getElementById('wc-pub-modal').classList.add('open');
  };

  window.wcClosePublish = function() {
    document.getElementById('wc-pub-modal').classList.remove('open');
  };

  window.wcSetPubType = function(pt) {
    pubType = pt === 'book' ? 'book' : 'scenery';
    document.querySelectorAll('#wc-pub-types .wc-type-opt').forEach(function(el) {
      el.classList.toggle('on', el.getAttribute('data-pt') === pubType);
    });
    var lbl = document.getElementById('wc-pub-topic-label');
    var inp = document.getElementById('wc-pub-topic');
    if (pubType === 'book') {
      lbl.textContent = isEn ? 'Book Title' : '正在读的书名';
      inp.placeholder = isEn ? 'e.g. Walden, The Little Prince' : '如：瓦尔登湖、小王子、沉思录';
    } else {
      lbl.textContent = isEn ? 'Place / Scenery Name' : '地点 / 风景名字';
      inp.placeholder = isEn ? 'e.g. Erhai Lake, Corner Bookstore, Park Bench' : '如：洱海边、街角书店、楼下银杏道';
    }
  };

  function drawPreviews() {
    var box = document.getElementById('wc-pub-previews');
    box.innerHTML = pubItems.map(function(it, idx) {
      return '<div class="wc-prev-item"><img src="' + esc(it.previewUrl) + '" alt=""><button type="button" class="wc-prev-del" onclick="wcRemoveImg(' + idx + ')">×</button></div>';
    }).join('');
  }

  window.wcRemoveImg = function(idx) {
    pubItems.splice(idx, 1);
    drawPreviews();
  };

  function compressImageFile(file) {
    return new Promise(function(resolve) {
      if (file.size <= 260 * 1024 && file.type === 'image/jpeg') {
        resolve(file);
        return;
      }
      var objUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function() {
        try {
          var maxSide = 1600;
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (w > maxSide || h > maxSide) {
            if (w >= h) { h = Math.round(h * maxSide / w); w = maxSide; }
            else { w = Math.round(w * maxSide / h); h = maxSide; }
          }
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob(function(blob) {
            URL.revokeObjectURL(objUrl);
            resolve(blob || file);
          }, 'image/jpeg', 0.82);
        } catch (e) {
          URL.revokeObjectURL(objUrl);
          resolve(file);
        }
      };
      img.onerror = function() {
        URL.revokeObjectURL(objUrl);
        resolve(file);
      };
      img.src = objUrl;
    });
  }

  window.wcHandleFiles = function(input) {
    var files = Array.from(input.files || []).slice(0, 3 - pubItems.length);
    if (!files.length) return;
    var msg = document.getElementById('wc-pub-msg');
    var tok = '';
    try { tok = localStorage.getItem('cc_token') || ''; } catch (e) {}

    files.forEach(function(file) {
      if (file.size > 16 * 1024 * 1024) {
        msg.textContent = isEn ? 'Original image must be ≤ 16MB.' : '单张原图不能超过 16MB';
        return;
      }
      uploadingCount++;
      msg.textContent = isEn ? 'Optimizing photo…' : '正在轻量压缩处理照片…';
      compressImageFile(file).then(function(blob) {
        if (!user || !tok) {
          uploadingCount--;
          var previewUrl = URL.createObjectURL(blob);
          pubItems.push({ blob: blob, previewUrl: previewUrl });
          drawPreviews();
          if (uploadingCount === 0) msg.textContent = '';
          return;
        }
        msg.textContent = isEn ? 'Uploading photo…' : '正在上传照片…';
        uploadBlobItem(blob, tok).then(function(j) {
          uploadingCount--;
          if (j && j.ok && j.url) {
            pubItems.push({ url: j.url, previewUrl: resolveImg(j.url) });
            drawPreviews();
            if (uploadingCount === 0) msg.textContent = '';
          } else {
            msg.textContent = (j && j.error) || (isEn ? 'Upload failed' : '上传失败');
          }
        }).catch(function() {
          uploadingCount--;
          msg.textContent = isEn ? 'Upload failed' : '上传失败';
        });
      });
    });
    input.value = '';
  };

  window.wcSubmitPost = function() {
    var msg = document.getElementById('wc-pub-msg');
    if (uploadingCount > 0) {
      msg.textContent = isEn ? 'Still optimizing/uploading photos, please wait…' : '照片还在处理中，请稍等几秒…';
      return;
    }
    var topic = document.getElementById('wc-pub-topic').value.trim();
    var feeling = document.getElementById('wc-pub-feeling').value.trim();
    var spot = document.getElementById('wc-pub-spot').value.trim();
    var quote = document.getElementById('wc-pub-quote').value.trim();

    if (!topic) {
      msg.textContent = pubType === 'book'
        ? (isEn ? 'Please enter a book title.' : '请先写上书名')
        : (isEn ? 'Please enter a place name.' : '请先写上地点或风景名字');
      return;
    }
    if (!pubItems.length && !feeling && !quote) {
      msg.textContent = isEn ? 'Please upload a photo or write one line.' : '请至少传一张照片，或写下一句话感受';
      return;
    }

    if (!user) {
      pendingSubmitAfterAuth = true;
      wcOpenAuth('reg', isEn
        ? 'Your photos & draft are saved! Sign up in 10 seconds to publish immediately.'
        : '照片与文字已为你保留！10 秒免费注册或登录后，将自动提交上墙。');
      return;
    }

    var btn = document.getElementById('wc-pub-submit');
    btn.disabled = true;
    msg.textContent = isEn ? 'Publishing…' : '正在发布…';

    var nowTs = Date.now();
    var payload = {
      type: pubType,
      bookTitle: pubType === 'book' ? topic : '',
      spotName: pubType === 'scenery' ? topic : spot,
      quote: quote,
      note: feeling,
      tag: 'mood:' + getCurrentMood(),
      images: pubItems.map(function(it) { return it.url; }).filter(Boolean),
      createTime: nowTs
    };

    apiFetch('/api/posts', { method: 'POST', body: JSON.stringify(payload) }).then(function(j) {
      btn.disabled = false;
      if (j.error) { msg.textContent = j.error; return; }
      posts.unshift({
        id: j.id,
        type: payload.type,
        owner_id: user.username || 'me',
        nickname: user.nickname || '书友',
        book_title: payload.bookTitle,
        spot_name: payload.spotName,
        quote: payload.quote,
        note: payload.note,
        tag: payload.tag,
        images: payload.images,
        likes: 0,
        comments: 0,
        create_time: nowTs
      });
      pubItems = [];
      drawPreviews();
      document.getElementById('wc-pub-topic').value = '';
      document.getElementById('wc-pub-feeling').value = '';
      document.getElementById('wc-pub-spot').value = '';
      document.getElementById('wc-pub-quote').value = '';
      wcClosePublish();
      renderWall(true);
      loadPosts();
    }).catch(function() {
      btn.disabled = false;
      msg.textContent = isEn ? 'Publish failed, please retry.' : '发布失败，请稍后重试';
    });
  };

  renderReturnBar();
  refreshUser();
  renderInlinePosts();
  loadPosts();
})();
