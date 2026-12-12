/* Math Quest: 沙盘互动数学动画引擎 · 微课语音字幕 · 课内可交互棱柱组件 */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var SPEEDS = [0.5, 1, 1.5, 2];

  var ANIM_LIST = [
    {
      id: 'number-line',
      title: '有理数数轴与绝对值',
      tag: '有理数 · 互动数轴',
      icon: '📏',
      durationSec: 30,
      concept: '拖动点 a 与增量 Δb，直观看到负数、相反数 −a 与到原点距离 |a| 的变化。',
      interactiveHint: '可拖动点 a / 调增量 Δb'
    },
    {
      id: 'prism-3d',
      title: '可旋转展开棱柱与点线面',
      tag: '几何图形 · 3D 展开',
      icon: '📐',
      durationSec: 35,
      concept: '拖拽旋转 3D n 棱柱、滑块展开侧面，并切换对比线段、射线与直线。',
      interactiveHint: '可 3D 旋转 / 调边数与展开度'
    },
    {
      id: 'balance-scale',
      title: '一元一次方程 · 等式天平',
      tag: '方程与等式 · 配平',
      icon: '⚖️',
      durationSec: 35,
      concept: '调节 ax + b = c 的系数，按步移项与同除，观察天平两端如何始终保持平衡。',
      interactiveHint: '可调参数 / 分步消元'
    },
    {
      id: 'angle-split',
      title: '角的拆分、余补角与平行线',
      tag: '几何角度 · 动态射线',
      icon: '📐',
      durationSec: 30,
      concept: '拖动射线实时改变角 α，切换互余 90°、互补 180° 与平行截线同位角。',
      interactiveHint: '可拖射线调角度 / 切换场景'
    },
    {
      id: 'sci-notation',
      title: '科学记数法与四舍五入',
      tag: '记数法 · 近似数',
      icon: '🔬',
      durationSec: 25,
      concept: '动态演示小数点移动 k 位与 10 的幂次对应关系，以及数轴放大四舍五入。',
      interactiveHint: '可调原数 / 保留位数'
    },
    {
      id: 'fraction-ratio',
      title: '分数切片与比值等价',
      tag: '比与分数 · 面积模型',
      icon: '🍕',
      durationSec: 30,
      concept: '调节分子、分母与扩倍倍数，直观看到涂色面积不变而分份变细的等价性。',
      interactiveHint: '可调分子 / 分母 / 扩倍系数'
    },
    {
      id: 'coord-linear',
      title: '一次函数图像与斜率截距',
      tag: '坐标系 · y = kx + b',
      icon: '📈',
      durationSec: 30,
      concept: '滑动改变斜率 k 和截距 b，实时观看直线旋转、上下平移与格点交点变化。',
      interactiveHint: '可调斜率 k 与截距 b'
    },
    {
      id: 'pythagoras',
      title: '勾股定理面积拼接演示',
      tag: '几何证明 · a²+b²=c²',
      icon: '🔺',
      durationSec: 35,
      concept: '改变直角边 a、b 长度，随时间轴观看两个小正方形面积如何拼合进斜边正方形。',
      interactiveHint: '可调直角边 a、b 长度'
    },
    {
      id: 'polynomial-terms',
      title: '整式认项与代值',
      tag: '整式 · 系数与代值',
      icon: '🧮',
      durationSec: 30,
      concept: '点一项看它的系数与次数，拖动 x 的取值，一步步看代值怎么算。',
      interactiveHint: '可点选单项 / 拖 x 代值'
    }
  ];

  var SUBTITLE_TRACKS = {
    'number-line': [
      [0.00, 0.25, '0 是原点，正数在 0 的右侧，负数在 0 的左侧。'],
      [0.25, 0.50, '相反数 −a 与 a 到原点的距离完全相等，只是方向相反。'],
      [0.50, 0.75, '绝对值 |a| 表示点到原点的距离，因此永远大于或等于 0。'],
      [0.75, 1.00, '加上正数向右移动，加上负数（或减去正数）向左移动。']
    ],
    'prism-3d': [
      [0.00, 0.25, '棱柱拥有上下两个互相平行且全等的多边形底面。'],
      [0.25, 0.50, '连接两个底面对应顶点的侧面全都是矩形（长方形）。'],
      [0.50, 0.75, '沿着侧棱剪开并铺平，n 棱柱会展开成 2 个 n 边形和 n 个矩形。'],
      [0.75, 1.00, '切换到点线面模式：线段有 2 个端点，射线有 1 个端点，直线无端点。']
    ],
    'balance-scale': [
      [0.00, 0.25, '把等式 ax + b = c 看作一架平衡的天平，左边和右边一样重。'],
      [0.25, 0.50, '第一阶：天平两边同时减去 b，常数移走，天平依然平衡。'],
      [0.50, 0.75, '第二阶：天平两边同时除以正系数 a，每份重量相等。'],
      [0.75, 1.00, '解得 x = (c − b) / a，代回原方程可验证左右确实相等。']
    ],
    'angle-split': [
      [0.00, 0.30, '互余的两个角相加等于 90°（直角）；改变其中一个，另一个同步补足 90°。'],
      [0.30, 0.65, '互补的两个角相加等于 180°（平角），非公共边成一条直线。'],
      [0.65, 1.00, '两平行线被第三条直线所截，同位角相等、内错角相等、同旁内角互补。']
    ],
    'sci-notation': [
      [0.00, 0.35, '科学记数法写成 a × 10ⁿ 的形式，其中 1 ≤ |a| ＜ 10。'],
      [0.35, 0.70, '小数点向左移动几位，10 的指数 n 就增加几；向右移动则指数为负。'],
      [0.70, 1.00, '四舍五入看目标位右侧相邻的一位：小于 5 舍去，大于等于 5 进 1。']
    ],
    'fraction-ratio': [
      [0.00, 0.35, '分数表示把一个整体平均分成若干份，取其中的几份。'],
      [0.35, 0.70, '分子和分母同时乘或除以同一个非零数 k，涂色面积不变，分数值相等。'],
      [0.70, 1.00, '比 a : b 与分数 a/b、百分数之间可以互相转化，本质都是两数之比。']
    ],
    'coord-linear': [
      [0.00, 0.35, '一次函数 y = kx + b 中，b 决定了直线与 y 轴交点的纵坐标（截距）。'],
      [0.35, 0.70, '斜率 k 表示每向右走 1 格，纵坐标 y 上升或下降的格数。'],
      [0.70, 1.00, 'k ＞ 0 时直线从左下向右上倾斜；k ＜ 0 时从左上向右下倾斜。']
    ],
    'pythagoras': [
      [0.00, 0.30, '在直角三角形中，两条直角边为 a 和 b，斜边为 c。'],
      [0.30, 0.65, '以三条边向外作正方形，小正方形面积分别为 a² 和 b²。'],
      [0.65, 1.00, '把 a² 与 b² 的图形重新拼接，恰好严丝合缝填满斜边上的大正方形 c²！']
    ],
    'polynomial-terms': [
      [0.00, 0.25, '一个整式由几个单项式相加组成，每一个单项式叫作这个整式的一项。'],
      [0.25, 0.50, '系数就是某一项前面的数字因数，包括前面的符号，不含字母。'],
      [0.50, 0.75, '单项式的次数是它所有字母的指数之和，常数项的次数是 0。'],
      [0.75, 1.00, '代值就是把 x 的具体数值代入整式，一步一步算出结果。']
    ]
  };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function findAnimMeta(id) {
    for (var i = 0; i < ANIM_LIST.length; i++) {
      if (ANIM_LIST[i].id === id) return ANIM_LIST[i];
    }
    return ANIM_LIST[0];
  }

  function matchForContext(ctx) {
    // University lessons use their own inline graphs, never a title-based school animation.
    if (ctx && (ctx.unit?.courseId==='advanced' || /^adv_/.test(ctx.unit?.id) || /^adv_/.test(ctx.level?.id))) return null;
    ctx = ctx || {};
    var text = [
      ctx.unit && ctx.unit.id,
      ctx.unit && ctx.unit.title,
      ctx.level && ctx.level.id,
      ctx.level && ctx.level.title,
      ctx.title
    ].filter(Boolean).join(' ');

    if (/科学记数|记数法|近似|四舍五入/.test(text)) return 'sci-notation';
    if (/棱柱|棱锥|立体|点线面|射线|线段|认识图形元素|展开/.test(text)) return 'prism-3d';
    if (/余角|补角|平行|垂直|相交|对顶角|角的度量/.test(text)) return 'angle-split';
    if (/方程|天平|移项|等式/.test(text)) return 'balance-scale';
    if (/勾股|直角三角/.test(text)) return 'pythagoras';
    if (/整式|单项式|多项式|系数|合并同类项|同类项|代值|g7_u2/.test(text)) return 'polynomial-terms';
    if (/一次函数|二次函数|坐标|函数|斜率|截距|alg1|alg2/.test(text)) return 'coord-linear';
    if (/分数|百分|比例|比值/.test(text)) return 'fraction-ratio';
    if (/有理数|负数|数轴|相反数|绝对值|u2_negatives|g7_u1/.test(text)) return 'number-line';
    return null;
  }

  /* ====== 语音朗读与字幕控制器（全局单实例，保证页面切换不残留） ====== */
  var speechState = {
    timer: 0,
    active: false,
    paused: false,
    idx: 0,
    rate: 1,
    sentences: [],
    onTick: null,
    onDone: null
  };
  var sharedAudio = null;
  var audioUnlocked = false;

  function ensureAudioEl() {
    if (typeof Audio === 'undefined') return null;
    if (!sharedAudio) {
      sharedAudio = new Audio();
      sharedAudio.preload = 'auto';
    }
    return sharedAudio;
  }

  function unlockAudio() {
    if (global.MathSound && typeof global.MathSound.unlock === 'function') {
      global.MathSound.unlock();
    }
    if (audioUnlocked) return;
    var a = ensureAudioEl();
    if (!a) return;
    audioUnlocked = true;
    try {
      a.muted = true;
      a.src = 'audio/sandbox/number-line_0.mp3';
      var p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(function () {
          a.pause();
          a.currentTime = 0;
          a.muted = false;
        }).catch(function () {
          a.muted = false;
        });
      } else {
        a.muted = false;
      }
    } catch (_) {}
  }

  function hasSpeechApi() {
    return typeof global !== 'undefined' && global.speechSynthesis && typeof global.SpeechSynthesisUtterance === 'function';
  }

  function hasChineseSpeechVoice() {
    if (!hasSpeechApi()) return false;
    try {
      var voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
      return voices.some(function (v) { return /zh|cmn/i.test(v.lang || ''); });
    } catch (_) {
      return false;
    }
  }

  function stopSpeech() {
    if (speechState.timer) {
      clearTimeout(speechState.timer);
      speechState.timer = 0;
    }
    speechState.active = false;
    speechState.paused = false;
    if (sharedAudio) {
      try {
        sharedAudio.onended = null;
        sharedAudio.onerror = null;
        sharedAudio.pause();
      } catch (_) {}
    }
    if (hasSpeechApi()) {
      try { global.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function playMp3(url, rate, onEnd, onFail) {
    var a = ensureAudioEl();
    if (!a) { if (onFail) onFail(); return; }
    try {
      a.onended = null;
      a.onerror = null;
      a.pause();
      a.muted = false;
      a.src = url;
      a.playbackRate = clamp(rate || 1, 0.5, 2);
      var done = false;
      a.onended = function () {
        if (done) return;
        done = true;
        if (onEnd) onEnd();
      };
      a.onerror = function () {
        if (done) return;
        done = true;
        if (onFail) onFail();
      };
      var p = a.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          if (done) return;
          done = true;
          if (onFail) onFail();
        });
      }
    } catch (_) {
      if (onFail) onFail();
    }
  }

  function speakText(text, rate, onEnd) {
    if (speechState.timer) {
      clearTimeout(speechState.timer);
      speechState.timer = 0;
    }
    var ms = clamp(Math.round((text.length * 190 + 900) / Math.max(0.5, rate)), 1400, 9000);
    if (hasChineseSpeechVoice()) {
      try {
        global.speechSynthesis.cancel();
        var u = new global.SpeechSynthesisUtterance(text);
        u.lang = 'zh-CN';
        u.rate = clamp(rate, 0.5, 2);
        var finished = false;
        var done = function () {
          if (finished) return;
          finished = true;
          if (speechState.timer) { clearTimeout(speechState.timer); speechState.timer = 0; }
          if (onEnd) onEnd();
        };
        u.onend = done;
        u.onerror = done;
        global.speechSynthesis.speak(u);
        // 兜底定时器：部分内置 WebView 不触发 onend
        speechState.timer = setTimeout(done, ms + 1200);
        return;
      } catch (_) {}
    }
    speechState.timer = setTimeout(function () {
      if (onEnd) onEnd();
    }, ms);
  }

  /* 已录制微课 MP3 的关卡：键为关卡 id，值为字幕句数。播放器优先放 MP3，缺失时回退到设备语音/静音字幕。 */
  var LESSON_AUDIO = {
    'g1_u1_l1': 6,
    'g1_u1_l2': 6,
    'g1_u1_boss': 6,
    'g1_u2_l1': 6,
    'g1_u2_l2': 6,
    'g1_u2_l3': 6,
    'g1_u2_l4': 6,
    'g1_u2_l5': 6,
    'g1_u2_l6': 6,
    'g1_u2_boss': 6,
    'g1_u3_l1': 6,
    'g1_u3_l2': 6,
    'g1_u3_l3': 6,
    'g1_u3_l4': 6,
    'g1_u3_l5': 6,
    'g1_u3_l6': 6,
    'g1_u3_boss': 6,
    'g1_u4_l1': 6,
    'g1_u4_l2': 6,
    'g1_u4_l3': 6,
    'g1_u4_l4': 6,
    'g1_u4_l5': 6,
    'g1_u4_boss': 6,
    'g1_u5_l1': 6,
    'g1_u5_l2': 6,
    'g1_u5_boss': 6,
    'g1_u6_l1': 6,
    'g1_u6_l2': 6,
    'g1_u6_l3': 6,
    'g1_u6_boss': 6,
    'g2_u1_l1': 6,
    'g2_u1_l2': 6,
    'g2_u1_l3': 6,
    'g2_u1_boss': 6,
    'g2_u2_l1': 6,
    'g2_u2_l2': 6,
    'g2_u2_l3': 6,
    'g2_u2_l4': 6,
    'g2_u2_l5': 6,
    'g2_u2_l6': 6,
    'g2_u2_boss': 6,
    'g2_u3_l1': 6,
    'g2_u3_l2': 6,
    'g2_u3_l3': 6,
    'g2_u3_boss': 6,
    'g2_u4_l1': 6,
    'g2_u4_l2': 6,
    'g2_u4_l3': 6,
    'g2_u4_l4': 6,
    'g2_u4_l5': 6,
    'g2_u4_l6': 6,
    'g2_u4_l7': 6,
    'g2_u4_boss': 6,
    'g2_u5_l1': 6,
    'g2_u5_l2': 6,
    'g2_u5_l3': 6,
    'g2_u5_l4': 6,
    'g2_u5_boss': 6,
    'g2_u6_l1': 6,
    'g2_u6_l2': 6,
    'g2_u6_l3': 6,
    'g2_u6_l4': 6,
    'g2_u6_l5': 6,
    'g2_u6_l6': 6,
    'g2_u6_boss': 6,
    'g2_u7_l1': 6,
    'g2_u7_l2': 6,
    'g2_u7_l3': 6,
    'g2_u7_boss': 6,
    'g2_u8_l1': 6,
    'g2_u8_l2': 6,
    'g2_u8_l3': 6,
    'g2_u8_boss': 6,
    'g2_u9_l1': 6,
    'g2_u9_l2': 6,
    'g2_u9_l3': 6,
    'g2_u9_l4': 6,
    'g2_u9_boss': 6,
    'g2_u10_l1': 6,
    'g2_u10_l2': 6,
    'g2_u10_l3': 6,
    'g2_u10_boss': 6,
    'g3_u1_l1': 6,
    'g3_u1_l2': 6,
    'g3_u1_l3': 6,
    'g3_u1_boss': 6,
    'g3_u2_l1': 6,
    'g3_u2_l2': 6,
    'g3_u2_l3': 6,
    'g3_u2_l4': 6,
    'g3_u2_l5': 6,
    'g3_u2_boss': 6,
    'g3_u3_l1': 6,
    'g3_u3_l2': 6,
    'g3_u3_l3': 6,
    'g3_u3_boss': 6,
    'g3_u4_l1': 6,
    'g3_u4_l2': 6,
    'g3_u4_l3': 6,
    'g3_u4_boss': 6,
    'g3_u5_l1': 6,
    'g3_u5_l2': 6,
    'g3_u5_l3': 6,
    'g3_u5_boss': 6,
    'g3_u6_l1': 6,
    'g3_u6_l2': 6,
    'g3_u6_l3': 6,
    'g3_u6_l4': 6,
    'g3_u6_l5': 6,
    'g3_u6_l6': 6,
    'g3_u6_l7': 6,
    'g3_u6_boss': 6,
    'g3_u7_l1': 6,
    'g3_u7_l2': 6,
    'g3_u7_l3': 6,
    'g3_u7_boss': 6,
    'g3_u8_l1': 6,
    'g3_u8_l2': 6,
    'g3_u8_l3': 6,
    'g3_u8_l4': 6,
    'g3_u8_boss': 6,
    'g3_u9_l1': 6,
    'g3_u9_l2': 6,
    'g3_u9_l3': 6,
    'g3_u9_boss': 6,
    'g3_u10_l1': 6,
    'g3_u10_l2': 6,
    'g3_u10_l3': 6,
    'g3_u10_boss': 6,
    'g3_u11_l1': 6,
    'g3_u11_l2': 6,
    'g3_u11_l3': 6,
    'g3_u11_l4': 6,
    'g3_u11_l5': 6,
    'g3_u11_boss': 6,
    'g4_u1_l1': 6,
    'g4_u1_l2': 6,
    'g4_u1_l3': 6,
    'g4_u1_boss': 6,
    'g4_u2_l1': 6,
    'g4_u2_l2': 6,
    'g4_u2_l3': 7,
    'g4_u2_l4': 6,
    'g4_u2_boss': 6,
    'g4_u3_l1': 6,
    'g4_u3_l2': 6,
    'g4_u3_l3': 6,
    'g4_u3_boss': 6,
    'g4_u4_l1': 6,
    'g4_u4_l2': 6,
    'g4_u4_boss': 6,
    'g4_u5_l1': 6,
    'g4_u5_l2': 6,
    'g4_u5_l3': 6,
    'g4_u5_boss': 6,
    'g4_u6_l1': 6,
    'g4_u6_l2': 6,
    'g4_u6_l3': 6,
    'g4_u6_boss': 6,
    'g4_u7_l1': 6,
    'g4_u7_l2': 6,
    'g4_u7_l3': 6,
    'g4_u7_l4': 6,
    'g4_u7_l5': 6,
    'g4_u7_boss': 6,
    'g4_u8_l1': 6,
    'g4_u8_l2': 6,
    'g4_u8_boss': 6,
    'g4_u9_l1': 6,
    'g4_u9_l2': 6,
    'g4_u9_l3': 6,
    'g4_u9_l4': 6,
    'g4_u9_l5': 6,
    'g4_u9_l6': 6,
    'g4_u9_l7': 6,
    'g4_u9_l8': 6,
    'g4_u9_l9': 6,
    'g4_u9_boss': 6,
    'g4_u10_l1': 6,
    'g4_u10_l2': 6,
    'g4_u10_boss': 6,
    'g4_u11_l1': 6,
    'g4_u11_l2': 6,
    'g4_u11_l3': 6,
    'g4_u11_l4': 6,
    'g4_u11_l5': 6,
    'g4_u11_l6': 7,
    'g4_u11_l7': 6,
    'g4_u11_boss': 6,
    'g4_u12_l1': 6,
    'g4_u12_l2': 6,
    'g4_u12_l3': 6,
    'g4_u12_boss': 6,
    'g4_u13_l1': 6,
    'g4_u13_l2': 6,
    'g4_u13_l3': 6,
    'g4_u13_boss': 6,
    'g5_u1_l1': 6,
    'g5_u1_l2': 6,
    'g5_u1_l3': 6,
    'g5_u1_boss': 6,
    'g5_u2_l1': 6,
    'g5_u2_l2': 6,
    'g5_u2_l3': 6,
    'g5_u2_l4': 6,
    'g5_u2_l5': 6,
    'g5_u2_boss': 6,
    'g5_u3_l1': 6,
    'g5_u3_l2': 6,
    'g5_u3_l3': 6,
    'g5_u3_l4': 6,
    'g5_u3_l5': 6,
    'g5_u3_l6': 6,
    'g5_u3_l7': 6,
    'g5_u3_boss': 6,
    'g5_u4_l1': 6,
    'g5_u4_l2': 6,
    'g5_u4_l3': 6,
    'g5_u4_l4': 6,
    'g5_u4_l5': 6,
    'g5_u4_boss': 6,
    'g5_u5_l1': 6,
    'g5_u5_l2': 6,
    'g5_u5_boss': 6,
    'g5_u6_l1': 6,
    'g5_u6_l2': 6,
    'g5_u6_l3': 6,
    'g5_u6_l4': 6,
    'g5_u6_boss': 6,
    'g5_u7_l1': 6,
    'g5_u7_l2': 6,
    'g5_u7_l3': 6,
    'g5_u7_l4': 6,
    'g5_u7_l5': 6,
    'g5_u7_l6': 6,
    'g5_u7_l7': 7,
    'g5_u7_l8': 6,
    'g5_u7_l9': 6,
    'g5_u7_l10': 6,
    'g5_u7_l11': 6,
    'g5_u7_l12': 6,
    'g5_u7_l13': 6,
    'g5_u7_boss': 6,
    'g5_u8_l1': 6,
    'g5_u8_l2': 6,
    'g5_u8_l3': 6,
    'g5_u8_l4': 6,
    'g5_u8_l5': 6,
    'g5_u8_l6': 6,
    'g5_u8_boss': 6,
    'g5_u9_l1': 6,
    'g5_u9_l2': 6,
    'g5_u9_l3': 6,
    'g5_u9_boss': 6,
    'g6_u1_l1': 6,
    'g6_u1_l2': 6,
    'g6_u1_l3': 6,
    'g6_u1_l4': 6,
    'g6_u1_l5': 6,
    'g6_u1_l6': 6,
    'g6_u1_boss': 6,
    'g6_u2_l1': 6,
    'g6_u2_l2': 6,
    'g6_u2_l3': 6,
    'g6_u2_boss': 6,
    'g6_u3_l1': 6,
    'g6_u3_l2': 6,
    'g6_u3_l3': 6,
    'g6_u3_boss': 6,
    'g6_u4_l1': 6,
    'g6_u4_l2': 6,
    'g6_u4_l3': 6,
    'g6_u4_boss': 6,
    'g6_u5_l1': 6,
    'g6_u5_l2': 6,
    'g6_u5_l3': 6,
    'g6_u5_boss': 6,
    'g6_u6_l1': 6,
    'g6_u6_l2': 6,
    'g6_u6_boss': 6,
    'g6_u7_l1': 6,
    'g6_u7_l2': 6,
    'g6_u7_boss': 6,
    'g6_u8_l1': 6,
    'g6_u8_l2': 6,
    'g6_u8_l3': 6,
    'g6_u8_l4': 6,
    'g6_u8_l5': 6,
    'g6_u8_l6': 6,
    'g6_u8_boss': 6,
    'g6_u9_l1': 6,
    'g6_u9_l2': 6,
    'g6_u9_l3': 6,
    'g6_u9_l4': 6,
    'g6_u9_l5': 6,
    'g6_u9_l6': 6,
    'g6_u9_l7': 6,
    'g6_u9_l8': 6,
    'g6_u9_l9': 6,
    'g6_u9_l10': 6,
    'g6_u9_l11': 6,
    'g6_u9_l12': 6,
    'g6_u9_boss': 6,
    'g7_u1_l1': 6,
    'g7_u1_l2': 6,
    'g7_u1_l3': 6,
    'g7_u1_l4': 6,
    'g7_u1_l5': 6,
    'g7_u1_l6': 6,
    'g7_u1_l7': 6,
    'g7_u1_l8': 6,
    'g7_u1_l9': 6,
    'g7_u1_l10': 6,
    'g7_u1_l11': 6,
    'g7_u1_boss': 6,
    'g7_u2_l1': 6,
    'g7_u2_l2': 6,
    'g7_u2_l3': 6,
    'g7_u2_l4': 6,
    'g7_u2_boss': 6,
    'g7_u3_l1': 6,
    'g7_u3_l2': 6,
    'g7_u3_l3': 6,
    'g7_u3_l4': 6,
    'g7_u3_l5': 6,
    'g7_u3_boss': 6,
    'g7_u4_l1': 6,
    'g7_u4_l2': 6,
    'g7_u4_l3': 6,
    'g7_u4_boss': 6,
    'g7_u5_l1': 6,
    'g7_u5_l2': 6,
    'g7_u5_l3': 6,
    'g7_u5_boss': 6,
    'g7_u6_l1': 6,
    'g7_u6_l2': 6,
    'g7_u6_l3': 6,
    'g7_u6_boss': 6,
    'g7_u7_l1': 6,
    'g7_u7_l2': 6,
    'g7_u7_l3': 6,
    'g7_u7_boss': 6,
    'g7_u8_l1': 6,
    'g7_u8_l2': 6,
    'g7_u8_l3': 6,
    'g7_u8_l4': 6,
    'g7_u8_l5': 6,
    'g7_u8_boss': 6,
    'g7_u9_l1': 6,
    'g7_u9_l2': 6,
    'g7_u9_l3': 6,
    'g7_u9_boss': 6,
    'g7_u10_l1': 6,
    'g7_u10_l2': 6,
    'g7_u10_l3': 6,
    'g7_u10_l4': 6,
    'g7_u10_boss': 6,
    'g8_u1_l1': 6,
    'g8_u1_l2': 6,
    'g8_u1_l3': 6,
    'g8_u1_l4': 6,
    'g8_u1_boss': 6,
    'g8_u2_l1': 6,
    'g8_u2_l2': 6,
    'g8_u2_boss': 6,
    'g8_u3_l1': 6,
    'g8_u3_l2': 6,
    'g8_u3_l3': 6,
    'g8_u3_boss': 6,
    'g8_u4_l1': 6,
    'g8_u4_l2': 6,
    'g8_u4_l3': 6,
    'g8_u4_l4': 6,
    'g8_u4_l5': 6,
    'g8_u4_l6': 6,
    'g8_u4_l7': 6,
    'g8_u4_l8': 6,
    'g8_u4_boss': 6,
    'g8_u5_l1': 6,
    'g8_u5_l2': 6,
    'g8_u5_l3': 6,
    'g8_u5_l4': 6,
    'g8_u5_l5': 6,
    'g8_u5_l6': 6,
    'g8_u5_boss': 6,
    'g8_u6_l1': 6,
    'g8_u6_l2': 6,
    'g8_u6_boss': 6,
    'g8_u7_l1': 6,
    'g8_u7_l2': 6,
    'g8_u7_boss': 6,
    'g8_u8_l1': 6,
    'g8_u8_l2': 6,
    'g8_u8_boss': 6,
    'g8_u9_l1': 6,
    'g8_u9_l2': 6,
    'g8_u9_l3': 6,
    'g8_u9_l4': 6,
    'g8_u9_l5': 6,
    'g8_u9_boss': 6,
    'g8_u10_l1': 6,
    'g8_u10_l2': 6,
    'g8_u10_boss': 6,
    'gk_u1_l1': 6,
    'gk_u1_l2': 6,
    'gk_u1_l3': 6,
    'gk_u1_l4': 6,
    'gk_u1_l5': 6,
    'gk_u1_boss': 6,
    'gk_u2_l1': 6,
    'gk_u2_l2': 6,
    'gk_u2_l3': 6,
    'gk_u2_l4': 6,
    'gk_u2_l5': 6,
    'gk_u2_boss': 6,
    'gk_u3_l1': 6,
    'gk_u3_l2': 6,
    'gk_u3_l3': 6,
    'gk_u3_l4': 6,
    'gk_u3_boss': 6,
    'arith_u1_l1': 6,
    'arith_u1_l2': 6,
    'arith_u1_l3': 6,
    'arith_u1_l4': 6,
    'arith_u1_l5': 6,
    'arith_u1_l6': 6,
    'arith_u1_l7': 6,
    'arith_u1_l8': 6,
    'arith_u1_l9': 6,
    'arith_u1_l10': 6,
    'arith_u1_l11': 6,
    'arith_u1_l12': 6,
    'arith_u1_l13': 6,
    'arith_u1_boss': 6,
    'arith_u2_l1': 6,
    'arith_u2_l2': 6,
    'arith_u2_l3': 6,
    'arith_u2_l4': 6,
    'arith_u2_l5': 6,
    'arith_u2_l6': 6,
    'arith_u2_l7': 6,
    'arith_u2_l8': 6,
    'arith_u2_l9': 6,
    'arith_u2_l10': 6,
    'arith_u2_l11': 6,
    'arith_u2_l12': 6,
    'arith_u2_l13': 6,
    'arith_u2_l14': 6,
    'arith_u2_boss': 6,
    'arith_u3_l1': 6,
    'arith_u3_l2': 6,
    'arith_u3_l3': 6,
    'arith_u3_l4': 6,
    'arith_u3_l5': 6,
    'arith_u3_l6': 6,
    'arith_u3_l7': 6,
    'arith_u3_l8': 6,
    'arith_u3_l9': 6,
    'arith_u3_l10': 6,
    'arith_u3_l11': 6,
    'arith_u3_l12': 6,
    'arith_u3_l13': 6,
    'arith_u3_l14': 6,
    'arith_u3_l15': 6,
    'arith_u3_l16': 6,
    'arith_u3_boss': 6,
    'arith_u4_l1': 6,
    'arith_u4_l2': 6,
    'arith_u4_l3': 6,
    'arith_u4_l4': 6,
    'arith_u4_l5': 6,
    'arith_u4_l6': 6,
    'arith_u4_l7': 6,
    'arith_u4_boss': 6,
    'arith_u5_l1': 6,
    'arith_u5_l2': 6,
    'arith_u5_l3': 6,
    'arith_u5_l4': 6,
    'arith_u5_l5': 6,
    'arith_u5_l6': 6,
    'arith_u5_l7': 6,
    'arith_u5_l8': 6,
    'arith_u5_l9': 6,
    'arith_u5_l10': 6,
    'arith_u5_l11': 6,
    'arith_u5_l12': 6,
    'arith_u5_l13': 6,
    'arith_u5_l14': 6,
    'arith_u5_l15': 6,
    'arith_u5_l16': 6,
    'arith_u5_l17': 6,
    'arith_u5_boss': 6,
    'arith_u6_l1': 6,
    'arith_u6_l2': 6,
    'arith_u6_l3': 6,
    'arith_u6_l4': 6,
    'arith_u6_l5': 6,
    'arith_u6_l6': 6,
    'arith_u6_l7': 6,
    'arith_u6_boss': 6,
    'prealg_u1_l1': 7,
    'prealg_u1_l2': 6,
    'prealg_u1_l3': 6,
    'prealg_u1_l4': 7,
    'prealg_u1_boss': 6,
    'prealg_u2_l1': 6,
    'prealg_u2_l2': 6,
    'prealg_u2_l3': 6,
    'prealg_u2_boss': 6,
    'prealg_u3_l1': 6,
    'prealg_u3_l2': 6,
    'prealg_u3_l3': 6,
    'prealg_u3_l4': 6,
    'prealg_u3_l5': 6,
    'prealg_u3_l6': 6,
    'prealg_u3_l7': 6,
    'prealg_u3_l8': 6,
    'prealg_u3_l9': 6,
    'prealg_u3_l10': 6,
    'prealg_u3_l11': 6,
    'prealg_u3_l12': 6,
    'prealg_u3_boss': 6,
    'prealg_u4_l1': 6,
    'prealg_u4_l2': 6,
    'prealg_u4_l3': 6,
    'prealg_u4_l4': 6,
    'prealg_u4_boss': 6,
    'prealg_u5_l1': 6,
    'prealg_u5_l2': 6,
    'prealg_u5_boss': 6,
    'prealg_u6_l1': 6,
    'prealg_u6_l2': 6,
    'prealg_u6_l3': 6,
    'prealg_u6_l4': 6,
    'prealg_u6_l5': 6,
    'prealg_u6_l6': 6,
    'prealg_u6_boss': 6,
    'prealg_u7_l1': 6,
    'prealg_u7_l2': 6,
    'prealg_u7_l3': 6,
    'prealg_u7_l4': 6,
    'prealg_u7_l5': 6,
    'prealg_u7_l6': 6,
    'prealg_u7_l7': 6,
    'prealg_u7_l8': 6,
    'prealg_u7_boss': 6,
    'prealg_u8_l1': 6,
    'prealg_u8_l2': 6,
    'prealg_u8_boss': 6,
    'prealg_u9_l1': 6,
    'prealg_u9_l2': 6,
    'prealg_u9_l3': 6,
    'prealg_u9_l4': 6,
    'prealg_u9_boss': 6,
    'prealg_u10_l1': 6,
    'prealg_u10_l2': 6,
    'prealg_u10_l3': 6,
    'prealg_u10_l4': 6,
    'prealg_u10_l5': 6,
    'prealg_u10_l6': 6,
    'prealg_u10_l7': 6,
    'prealg_u10_boss': 6,
    'prealg_u11_l1': 6,
    'prealg_u11_l2': 6,
    'prealg_u11_l3': 6,
    'prealg_u11_l4': 6,
    'prealg_u11_l5': 6,
    'prealg_u11_l6': 6,
    'prealg_u11_l7': 6,
    'prealg_u11_boss': 6,
    'prealg_u12_l1': 6,
    'prealg_u12_l2': 6,
    'prealg_u12_l3': 6,
    'prealg_u12_l4': 6,
    'prealg_u12_boss': 6,
    'prealg_u13_l1': 6,
    'prealg_u13_l2': 6,
    'prealg_u13_l3': 6,
    'prealg_u13_l4': 6,
    'prealg_u13_l5': 6,
    'prealg_u13_l6': 6,
    'prealg_u13_boss': 6,
    'prealg_u14_l1': 6,
    'prealg_u14_l2': 6,
    'prealg_u14_l3': 6,
    'prealg_u14_l4': 6,
    'prealg_u14_l5': 6,
    'prealg_u14_l6': 6,
    'prealg_u14_boss': 6,
    'prealg_u15_l1': 6,
    'prealg_u15_l2': 6,
    'prealg_u15_l3': 6,
    'prealg_u15_boss': 6,
    'algb_u1_l1': 6,
    'algb_u1_l2': 6,
    'algb_u1_l3': 8,
    'algb_u1_l4': 6,
    'algb_u1_l5': 6,
    'algb_u1_l6': 6,
    'algb_u1_l7': 6,
    'algb_u1_l8': 6,
    'algb_u1_l9': 6,
    'algb_u1_l10': 6,
    'algb_u1_l11': 6,
    'algb_u1_l12': 6,
    'algb_u1_boss': 6,
    'algb_u2_l1': 6,
    'algb_u2_l2': 6,
    'algb_u2_l3': 6,
    'algb_u2_l4': 6,
    'algb_u2_l5': 6,
    'algb_u2_boss': 6,
    'algb_u3_l1': 6,
    'algb_u3_l2': 6,
    'algb_u3_l3': 6,
    'algb_u3_l4': 6,
    'algb_u3_l5': 6,
    'algb_u3_l6': 6,
    'algb_u3_boss': 6,
    'algb_u4_l1': 6,
    'algb_u4_l2': 6,
    'algb_u4_l3': 6,
    'algb_u4_l4': 6,
    'algb_u4_l5': 6,
    'algb_u4_l6': 6,
    'algb_u4_l7': 6,
    'algb_u4_boss': 6,
    'algb_u5_l1': 6,
    'algb_u5_l2': 6,
    'algb_u5_l3': 6,
    'algb_u5_l4': 6,
    'algb_u5_boss': 6,
    'algb_u6_l1': 6,
    'algb_u6_l2': 6,
    'algb_u6_l3': 6,
    'algb_u6_l4': 6,
    'algb_u6_l5': 6,
    'algb_u6_l6': 6,
    'algb_u6_boss': 6,
    'algb_u7_l1': 6,
    'algb_u7_l2': 6,
    'algb_u7_l3': 6,
    'algb_u7_l4': 6,
    'algb_u7_l5': 6,
    'algb_u7_l6': 6,
    'algb_u7_l7': 6,
    'algb_u7_l8': 6,
    'algb_u7_l9': 6,
    'algb_u7_boss': 6,
    'algb_u8_l1': 6,
    'algb_u8_l2': 6,
    'algb_u8_l3': 6,
    'algb_u8_l4': 6,
    'algb_u8_l5': 6,
    'algb_u8_l6': 6,
    'algb_u8_boss': 6,
    'alg1_u1_l1': 6,
    'alg1_u1_l2': 6,
    'alg1_u1_l3': 6,
    'alg1_u1_l4': 6,
    'alg1_u1_l5': 6,
    'alg1_u1_boss': 6,
    'alg1_u2_l1': 6,
    'alg1_u2_l2': 6,
    'alg1_u2_l3': 6,
    'alg1_u2_l4': 6,
    'alg1_u2_l5': 6,
    'alg1_u2_boss': 6,
    'alg1_u3_l1': 6,
    'alg1_u3_l2': 6,
    'alg1_u3_l3': 6,
    'alg1_u3_boss': 6,
    'alg1_u4_l1': 6,
    'alg1_u4_l2': 6,
    'alg1_u4_boss': 6,
    'alg1_u5_l1': 6,
    'alg1_u5_l2': 6,
    'alg1_u5_l3': 6,
    'alg1_u5_l4': 6,
    'alg1_u5_boss': 6,
    'alg1_u6_l1': 6,
    'alg1_u6_l2': 6,
    'alg1_u6_l3': 6,
    'alg1_u6_l4': 6,
    'alg1_u6_l5': 6,
    'alg1_u6_boss': 6,
    'alg1_u7_l1': 6,
    'alg1_u7_l2': 6,
    'alg1_u7_l3': 6,
    'alg1_u7_boss': 6,
    'alg1_u8_l1': 6,
    'alg1_u8_l2': 6,
    'alg1_u8_l3': 6,
    'alg1_u8_boss': 6,
    'alg1_u9_l1': 6,
    'alg1_u9_l2': 6,
    'alg1_u9_l3': 6,
    'alg1_u9_l4': 6,
    'alg1_u9_boss': 6,
    'alg1_u10_l1': 6,
    'alg1_u10_l2': 6,
    'alg1_u10_l3': 6,
    'alg1_u10_boss': 6,
    'alg1_u11_l1': 6,
    'alg1_u11_l2': 6,
    'alg1_u11_boss': 6,
    'alg1_u12_l1': 6,
    'alg1_u12_l2': 6,
    'alg1_u12_l3': 6,
    'alg1_u12_l4': 6,
    'alg1_u12_boss': 6,
    'alg1_u13_l1': 6,
    'alg1_u13_l2': 6,
    'alg1_u13_l3': 6,
    'alg1_u13_boss': 6,
    'alg1_u14_l1': 6,
    'alg1_u14_l2': 6,
    'alg1_u14_l3': 6,
    'alg1_u14_l4': 6,
    'alg1_u14_l5': 6,
    'alg1_u14_boss': 6,
    'alg1_u15_l1': 6,
    'alg1_u15_l2': 6,
    'alg1_u15_l3': 6,
    'alg1_u15_l4': 6,
    'alg1_u15_l5': 6,
    'alg1_u15_boss': 6,
    'alg1_u16_l1': 6,
    'alg1_u16_l2': 6,
    'alg1_u16_l3': 6,
    'alg1_u16_l4': 6,
    'alg1_u16_l5': 6,
    'alg1_u16_l6': 6,
    'alg1_u16_l7': 6,
    'alg1_u16_l8': 6,
    'alg1_u16_l9': 6,
    'alg1_u16_l10': 6,
    'alg1_u16_boss': 6,
    'alg1_u17_l1': 6,
    'alg1_u17_l2': 6,
    'alg1_u17_boss': 6,
    'alg2_u1_l1': 6,
    'alg2_u1_l2': 6,
    'alg2_u1_l3': 6,
    'alg2_u1_l4': 6,
    'alg2_u1_l5': 6,
    'alg2_u1_l6': 6,
    'alg2_u1_l7': 6,
    'alg2_u1_l8': 6,
    'alg2_u1_boss': 6,
    'alg2_u2_l1': 6,
    'alg2_u2_l2': 6,
    'alg2_u2_l3': 6,
    'alg2_u2_l4': 6,
    'alg2_u2_l5': 6,
    'alg2_u2_boss': 6,
    'alg2_u3_l1': 6,
    'alg2_u3_l2': 6,
    'alg2_u3_l3': 6,
    'alg2_u3_l4': 6,
    'alg2_u3_boss': 6,
    'alg2_u4_l1': 6,
    'alg2_u4_l2': 6,
    'alg2_u4_l3': 6,
    'alg2_u4_l4': 6,
    'alg2_u4_l5': 6,
    'alg2_u4_l6': 6,
    'alg2_u4_l7': 6,
    'alg2_u4_l8': 6,
    'alg2_u4_l9': 6,
    'alg2_u4_l10': 6,
    'alg2_u4_l11': 6,
    'alg2_u4_boss': 6,
    'alg2_u5_l1': 6,
    'alg2_u5_l2': 6,
    'alg2_u5_l3': 6,
    'alg2_u5_boss': 6,
    'alg2_u6_l1': 6,
    'alg2_u6_l2': 6,
    'alg2_u6_l3': 6,
    'alg2_u6_l4': 6,
    'alg2_u6_l5': 6,
    'alg2_u6_l6': 6,
    'alg2_u6_l7': 6,
    'alg2_u6_l8': 6,
    'alg2_u6_l9': 6,
    'alg2_u6_boss': 6,
    'alg2_u7_l1': 6,
    'alg2_u7_l2': 6,
    'alg2_u7_l3': 6,
    'alg2_u7_l4': 6,
    'alg2_u7_l5': 6,
    'alg2_u7_l6': 6,
    'alg2_u7_boss': 6,
    'alg2_u8_l1': 6,
    'alg2_u8_l2': 6,
    'alg2_u8_l3': 6,
    'alg2_u8_l4': 6,
    'alg2_u8_l5': 6,
    'alg2_u8_l6': 6,
    'alg2_u8_l7': 6,
    'alg2_u8_boss': 6,
    'alg2_u9_l1': 6,
    'alg2_u9_l2': 6,
    'alg2_u9_l3': 6,
    'alg2_u9_l4': 6,
    'alg2_u9_l5': 6,
    'alg2_u9_l6': 6,
    'alg2_u9_l7': 6,
    'alg2_u9_l8': 6,
    'alg2_u9_boss': 6,
    'alg2_u10_l1': 6,
    'alg2_u10_l2': 6,
    'alg2_u10_l3': 6,
    'alg2_u10_l4': 6,
    'alg2_u10_boss': 6,
    'alg2_u11_l1': 6,
    'alg2_u11_l2': 6,
    'alg2_u11_l3': 6,
    'alg2_u11_l4': 6,
    'alg2_u11_l5': 6,
    'alg2_u11_l6': 6,
    'alg2_u11_boss': 6,
    'alg2_u12_l1': 6,
    'alg2_u12_l2': 6,
    'alg2_u12_boss': 6,
    'alg2_u13_l1': 6,
    'alg2_u13_l2': 6,
    'alg2_u13_l3': 6,
    'alg2_u13_l4': 6,
    'alg2_u13_boss': 6,
    'bgeo_u1_l1': 6,
    'bgeo_u1_l2': 6,
    'bgeo_u1_boss': 6,
    'bgeo_u2_l1': 6,
    'bgeo_u2_l2': 6,
    'bgeo_u2_l3': 6,
    'bgeo_u2_l4': 6,
    'bgeo_u2_l5': 6,
    'bgeo_u2_boss': 6,
    'bgeo_u3_l1': 6,
    'bgeo_u3_l2': 6,
    'bgeo_u3_l3': 6,
    'bgeo_u3_l4': 6,
    'bgeo_u3_boss': 6,
    'bgeo_u4_l1': 6,
    'bgeo_u4_l2': 6,
    'bgeo_u4_boss': 6,
    'bgeo_u5_l1': 6,
    'bgeo_u5_l2': 6,
    'bgeo_u5_l3': 6,
    'bgeo_u5_l4': 6,
    'bgeo_u5_l5': 6,
    'bgeo_u5_l6': 6,
    'bgeo_u5_l7': 6,
    'bgeo_u5_boss': 6,
    'bgeo_u6_l1': 6,
    'bgeo_u6_l2': 6,
    'bgeo_u6_l3': 6,
    'bgeo_u6_boss': 6,
    'bgeo_u7_l1': 6,
    'bgeo_u7_l2': 6,
    'bgeo_u7_l3': 6,
    'bgeo_u7_boss': 6,
    'bgeo_u8_l1': 6,
    'bgeo_u8_l2': 6,
    'bgeo_u8_l3': 6,
    'bgeo_u8_l4': 6,
    'bgeo_u8_l5': 6,
    'bgeo_u8_l6': 6,
    'bgeo_u8_l7': 6,
    'bgeo_u8_boss': 6,
    'hgeo_u1_l1': 6,
    'hgeo_u1_l2': 6,
    'hgeo_u1_l3': 6,
    'hgeo_u1_l4': 6,
    'hgeo_u1_l5': 6,
    'hgeo_u1_boss': 6,
    'hgeo_u2_l1': 6,
    'hgeo_u2_l2': 6,
    'hgeo_u2_l3': 6,
    'hgeo_u2_l4': 6,
    'hgeo_u2_l5': 6,
    'hgeo_u2_boss': 6,
    'hgeo_u3_l1': 6,
    'hgeo_u3_l2': 6,
    'hgeo_u3_l3': 6,
    'hgeo_u3_l4': 6,
    'hgeo_u3_l5': 6,
    'hgeo_u3_l6': 6,
    'hgeo_u3_boss': 6,
    'hgeo_u4_l1': 6,
    'hgeo_u4_l2': 6,
    'hgeo_u4_l3': 6,
    'hgeo_u4_l4': 6,
    'hgeo_u4_l5': 6,
    'hgeo_u4_boss': 6,
    'hgeo_u5_l1': 6,
    'hgeo_u5_l2': 6,
    'hgeo_u5_l3': 6,
    'hgeo_u5_l4': 6,
    'hgeo_u5_l5': 6,
    'hgeo_u5_l6': 6,
    'hgeo_u5_boss': 6,
    'hgeo_u6_l1': 6,
    'hgeo_u6_l2': 6,
    'hgeo_u6_l3': 6,
    'hgeo_u6_l4': 6,
    'hgeo_u6_l5': 6,
    'hgeo_u6_boss': 6,
    'hgeo_u7_l1': 6,
    'hgeo_u7_l2': 6,
    'hgeo_u7_l3': 6,
    'hgeo_u7_l4': 6,
    'hgeo_u7_boss': 6,
    'hgeo_u8_l1': 6,
    'hgeo_u8_l2': 6,
    'hgeo_u8_l3': 6,
    'hgeo_u8_l4': 6,
    'hgeo_u8_l5': 6,
    'hgeo_u8_l6': 6,
    'hgeo_u8_boss': 6,
    'hgeo_u9_l1': 6,
    'hgeo_u9_l2': 6,
    'hgeo_u9_l3': 6,
    'hgeo_u9_l4': 6,
    'hgeo_u9_boss': 6,
    'trig_u1_l1': 6,
    'trig_u1_l2': 6,
    'trig_u1_l3': 6,
    'trig_u1_l4': 6,
    'trig_u1_l5': 6,
    'trig_u1_l6': 6,
    'trig_u1_l7': 6,
    'trig_u1_boss': 6,
    'trig_u2_l1': 6,
    'trig_u2_l2': 6,
    'trig_u2_l3': 6,
    'trig_u2_l4': 6,
    'trig_u2_l5': 6,
    'trig_u2_l6': 6,
    'trig_u2_l7': 7,
    'trig_u2_l8': 6,
    'trig_u2_boss': 7,
    'trig_u3_l1': 6,
    'trig_u3_l2': 6,
    'trig_u3_l3': 6,
    'trig_u3_boss': 6,
    'trig_u4_l1': 6,
    'trig_u4_l2': 6,
    'trig_u4_l3': 6,
    'trig_u4_l4': 6,
    'trig_u4_l5': 6,
    'trig_u4_boss': 6
  };

  function bindLessonSpeech(containerEl, sentences, enabledGetter, lessonId) {
    stopSpeech();
    if (!containerEl) return { stop: stopSpeech };
    var clean = (sentences || []).map(function (s) {
      return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    }).filter(Boolean);
    if (!clean.length) {
      containerEl.hidden = true;
      return { stop: stopSpeech };
    }
    containerEl.hidden = false;
    var lessonAudioKey = (lessonId && (LESSON_AUDIO[lessonId] || /^adv_u(?:1_(?:l[12]|boss)|(?:[2-9]|1[0-4])_(?:l[1-4]|boss))$/.test(lessonId))) ? lessonId : null;
    speechState.sentences = clean;
    speechState.idx = 0;
    speechState.paused = false;
    speechState.active = false;

    containerEl.innerHTML =
      '<div class="lesson-speech-controls">' +
        '<button type="button" class="ls-btn ls-play" data-ls-action="toggle">🔊 朗读微课</button>' +
        '<button type="button" class="ls-btn" data-ls-action="replay">↺ 重播</button>' +
        '<button type="button" class="ls-btn ls-rate" data-ls-action="rate">1×</button>' +
        '<span class="ls-step-badge" data-ls-badge>1 / ' + clean.length + '</span>' +
      '</div>' +
      '<div class="lesson-subtitle" data-ls-subtitle>' + esc(clean[0]) + '</div>';

    var playBtn = containerEl.querySelector('[data-ls-action="toggle"]');
    var rateBtn = containerEl.querySelector('[data-ls-action="rate"]');
    var badgeEl = containerEl.querySelector('[data-ls-badge]');
    var subEl = containerEl.querySelector('[data-ls-subtitle]');

    function updateUi() {
      var i = clamp(speechState.idx, 0, clean.length - 1);
      if (badgeEl) badgeEl.textContent = (i + 1) + ' / ' + clean.length;
      if (subEl) {
        var speaking=speechState.active && !speechState.paused;
        if (/^adv_/.test(lessonId)) {
          subEl.hidden = !speechState.active;
          document.getElementById('lesson-intro')?.classList.toggle('adv-speaking', speaking && i===0);
        }
        subEl.textContent = clean[i];
        subEl.classList.toggle('is-speaking', speechState.active && !speechState.paused);
      }
      if (playBtn) {
        var hasVoice = hasChineseSpeechVoice() || !!lessonAudioKey;
        var playing = speechState.active && !speechState.paused;
        playBtn.textContent = playing ? (hasVoice ? '⏸ 暂停朗读' : '⏸ 暂停字幕')
          : (hasVoice ? '🔊 朗读微课' : '▶ 播放字幕');
        playBtn.title = hasVoice ? '' : '设备暂无中文语音，只播放本课字幕。';
      }
      if (rateBtn) rateBtn.textContent = speechState.rate + '×';
    }

    function playFrom(index) {
      if (typeof enabledGetter === 'function' && !enabledGetter()) {
        speechState.active = false;
        speechState.paused = false;
        speechState.idx = clamp(index, 0, clean.length - 1);
        updateUi();
        return;
      }
      speechState.idx = clamp(index, 0, clean.length - 1);
      speechState.active = true;
      speechState.paused = false;
      updateUi();
      var currentToken = {};
      speechState._token = currentToken;
      var advance = function () {
        if (speechState._token !== currentToken || !speechState.active || speechState.paused) return;
        if (speechState.idx + 1 < clean.length) {
          playFrom(speechState.idx + 1);
        } else {
          speechState.active = false;
          speechState.paused = false;
          updateUi();
        }
      };
      // Only ever speak the exact sentence shown as this lesson's subtitle.
      // Prefer the pre-recorded lesson MP3; fall back to device TTS.
      // speakText advances the subtitle by timer when no Chinese voice is available.
      if (lessonAudioKey) {
        playMp3('audio/lesson/' + lessonAudioKey + '_' + speechState.idx + '.mp3', speechState.rate, advance, function () {
          speakText(clean[speechState.idx], speechState.rate, advance);
        });
      } else {
        speakText(clean[speechState.idx], speechState.rate, advance);
      }
    }

    containerEl.onclick = function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-ls-action]') : null;
      if (!btn) return;
      var act = btn.getAttribute('data-ls-action');
      if (act === 'toggle') {
        if (speechState.active && !speechState.paused) {
          stopSpeech();
          speechState.paused = true;
          updateUi();
        } else {
          playFrom(speechState.paused ? speechState.idx : 0);
        }
      } else if (act === 'replay') {
        playFrom(0);
      } else if (act === 'rate') {
        var nextIdx = (SPEEDS.indexOf(speechState.rate) + 1) % SPEEDS.length;
        speechState.rate = SPEEDS[nextIdx];
        if (speechState.active && !speechState.paused) playFrom(speechState.idx);
        else updateUi();
      }
    };

    updateUi();
    return {
      stop: stopSpeech,
      play: function () { playFrom(0); }
    };
  }

  /* ====== 3D 棱柱绘制器（供沙盘动画与课内可旋转棱柱组件复用） ====== */
  function drawPrismScene(ctx, w, h, opts) {
    var sides = clamp(Math.round(opts.sides || 5), 3, 12);
    var yaw = opts.yaw == null ? 0.55 : opts.yaw;
    var pitch = opts.pitch == null ? 0.42 : opts.pitch;
    var unfold = clamp(opts.unfold || 0, 0, 1);

    ctx.clearRect(0, 0, w, h);
    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#f8fbff');
    bg.addColorStop(1, '#eef5ff');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (unfold > 0.04) {
      // 左侧小窗显示 3D 形态，右侧主区域展示逐步展开的 2D 展开图
      var leftW = Math.round(w * (1 - 0.55 * unfold));
      var netLeft = leftW + 10;
      var netW = w - netLeft - 14;
      if (netW > 60) {
        var faceW = Math.min(26, (netW - 12) / sides);
        var faceH = Math.min(h * 0.42, 92);
        var startX = netLeft + (netW - faceW * sides) / 2;
        var midY = (h - faceH) / 2;
        ctx.save();
        ctx.globalAlpha = unfold;
        for (var k = 0; k < sides; k++) {
          ctx.fillStyle = k % 2 ? '#dbeafe' : '#eff6ff';
          ctx.strokeStyle = '#2563eb';
          ctx.lineWidth = 1.6;
          ctx.fillRect(startX + k * faceW, midY, faceW, faceH);
          ctx.strokeRect(startX + k * faceW, midY, faceW, faceH);
        }
        // 上下两个全等正 n 边形底面随 unfold 翻开
        var r2 = Math.min(24, faceW / (2 * Math.sin(Math.PI / sides)));
        [midY - r2 - 8, midY + faceH + r2 + 8].forEach(function (cy) {
          var cx = startX + faceW * 0.5;
          ctx.beginPath();
          for (var j = 0; j < sides; j++) {
            var ang = -Math.PI / 2 + j * TAU / sides;
            var px = cx + Math.cos(ang) * r2;
            var py = cy + Math.sin(ang) * r2;
            if (j === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = '#fde68a';
          ctx.fill();
          ctx.strokeStyle = '#d97706';
          ctx.stroke();
        });
        ctx.fillStyle = '#1e3a8a';
        ctx.font = '700 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('展开图：2个全等' + sides + '边形 + ' + sides + '个矩形', netLeft + netW / 2, h - 14);
        ctx.restore();
      }
      w = leftW;
    }

    var cx = w * 0.5, cy = h * 0.5;
    var radius = Math.min(w, h) * 0.27;
    var halfH = Math.min(w, h) * 0.21;
    var sy = Math.sin(yaw), cyaw = Math.cos(yaw);
    var sp = Math.sin(pitch), cp = Math.cos(pitch);

    function proj(x, y, z) {
      var rx = x * cyaw - z * sy;
      var rz = x * sy + z * cyaw;
      var ry = y * cp - rz * sp;
      return { x: cx + rx, y: cy - ry, depth: y * sp + rz * cp };
    }

    var topPts = [], botPts = [];
    for (var i = 0; i < sides; i++) {
      var a = i * TAU / sides - Math.PI / 2;
      var px = Math.cos(a) * radius;
      var pz = Math.sin(a) * radius;
      topPts.push(proj(px, halfH, pz));
      botPts.push(proj(px, -halfH, pz));
    }

    // 侧面多边形按深度排序绘制
    var sideFaces = [];
    for (var s = 0; s < sides; s++) {
      var nx = (s + 1) % sides;
      var d = (topPts[s].depth + topPts[nx].depth + botPts[nx].depth + botPts[s].depth) / 4;
      sideFaces.push({ s: s, nx: nx, depth: d });
    }
    sideFaces.sort(function (a, b) { return a.depth - b.depth; });
    sideFaces.forEach(function (f) {
      var p1 = topPts[f.s], p2 = topPts[f.nx], p3 = botPts[f.nx], p4 = botPts[f.s];
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
      ctx.closePath();
      ctx.fillStyle = f.depth >= 0 ? 'rgba(147, 197, 253, 0.52)' : 'rgba(191, 219, 254, 0.28)';
      ctx.fill();
      ctx.strokeStyle = f.depth >= 0 ? '#1d4ed8' : 'rgba(37, 99, 235, 0.35)';
      ctx.lineWidth = f.depth >= 0 ? 1.8 : 1;
      if (ctx.setLineDash) ctx.setLineDash(f.depth >= 0 ? [] : [4, 4]);
      ctx.stroke();
    });
    if (ctx.setLineDash) ctx.setLineDash([]);

    // 上下全等平行底面高亮
    [botPts, topPts].forEach(function (ring, idx) {
      ctx.beginPath();
      ring.forEach(function (pt, k) {
        if (k === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.fillStyle = idx === 1 ? 'rgba(253, 224, 71, 0.62)' : 'rgba(251, 191, 36, 0.38)';
      ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sides + ' 棱柱（两底面平行且全等）', cx, 18);
  }

  function mountPrismWidget(containerEl, initialSides) {
    if (!containerEl) return;
    var sides = clamp(Number(initialSides) || 5, 3, 15);
    var existing = containerEl.querySelector('.prism-interactive-wrap');
    if (existing) return;

    var wrap = document.createElement('div');
    wrap.className = 'prism-interactive-wrap';
    wrap.innerHTML =
      '<canvas class="prism-interactive-canvas" width="280" height="175" aria-label="可拖拽旋转的棱柱示意图"></canvas>' +
      '<div class="prism-interactive-bar">' +
        '<span>🖱️ 拖拽或滑动旋转观察 ' + sides + ' 棱柱</span>' +
        '<input type="range" class="prism-yaw-slider" min="0" max="628" value="55" aria-label="旋转棱柱角度">' +
      '</div>';

    // 保留回退静态图在兜底情形不可见，若 Canvas 可用则隐藏静态 SVG，避免重复展示
    var staticSvg = containerEl.querySelector('svg');
    if (staticSvg && typeof wrap.querySelector('canvas').getContext === 'function') {
      staticSvg.hidden = true;
    }
    containerEl.insertBefore(wrap, containerEl.firstChild);

    var canvas = wrap.querySelector('canvas');
    var slider = wrap.querySelector('.prism-yaw-slider');
    var ctx = canvas.getContext('2d');
    if (!ctx) {
      if (staticSvg) staticSvg.hidden = false;
      wrap.remove();
      return;
    }
    var yaw = 0.55, pitch = 0.42, dragging = false, lastX = 0, lastY = 0;

    function render() {
      var dpr = Math.min(global.devicePixelRatio || 1, 2);
      var cssW = canvas.clientWidth || 280;
      var cssH = 175;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawPrismScene(ctx, cssW, cssH, { sides: sides, yaw: yaw, pitch: pitch, unfold: 0 });
    }

    slider.addEventListener('input', function () {
      yaw = Number(slider.value) / 100;
      render();
    });
    canvas.addEventListener('pointerdown', function (e) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (_) {} }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      yaw += (e.clientX - lastX) * 0.015;
      pitch = clamp(pitch + (e.clientY - lastY) * 0.01, -0.9, 1.1);
      lastX = e.clientX;
      lastY = e.clientY;
      slider.value = String(Math.round(((yaw % TAU) + TAU) % TAU * 100));
      render();
    });
    canvas.addEventListener('pointerup', function () { dragging = false; });
    canvas.addEventListener('pointercancel', function () { dragging = false; });
    setTimeout(render, 0);
  }

  /* ====== 8 套沙盘互动动画场景渲染器 ====== */
  function createSceneRenderer(animId) {
    if (animId === 'number-line') {
      return {
        state: { a: -4, delta: 6, showOpp: true, showAbs: true },
        buildControls: function (box, onChange) {
          box.innerHTML =
            '<label>起点 a: <strong data-val="a">-4</strong><input type="range" data-param="a" min="-8" max="8" step="1" value="-4"></label>' +
            '<label>移动 Δb: <strong data-val="delta">+6</strong><input type="range" data-param="delta" min="-7" max="7" step="1" value="6"></label>' +
            '<div class="sa-toggle-row">' +
              '<button type="button" class="sa-chip active" data-toggle="showOpp">显示相反数 −a</button>' +
              '<button type="button" class="sa-chip active" data-toggle="showAbs">显示距离 |a|</button>' +
            '</div>';
          box.oninput = function (e) {
            var k = e.target.getAttribute('data-param');
            if (!k) return;
            var val = Number(e.target.value);
            this.state[k] = val;
            box.querySelector('[data-val="' + k + '"]').textContent = k === 'delta' && val > 0 ? '+' + val : String(val);
            onChange();
          }.bind(this);
          box.onclick = function (e) {
            var btn = e.target.closest('[data-toggle]');
            if (!btn) return;
            var k = btn.getAttribute('data-toggle');
            this.state[k] = !this.state[k];
            btn.classList.toggle('active', this.state[k]);
            onChange();
          }.bind(this);
        },
        draw: function (ctx, w, h, p) {
          var s = this.state;
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(0, 0, w, h);
          var y = h * 0.56, pad = 28, span = w - pad * 2;
          function xOf(v) { return pad + ((v + 10) / 20) * span; }
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(pad - 8, y); ctx.lineTo(w - pad + 8, y); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(w - pad + 8, y); ctx.lineTo(w - pad, y - 5); ctx.lineTo(w - pad, y + 5); ctx.closePath(); ctx.fillStyle = '#334155'; ctx.fill();
          for (var n = -10; n <= 10; n++) {
            var x = xOf(n);
            ctx.beginPath(); ctx.moveTo(x, y - (n === 0 ? 10 : 5)); ctx.lineTo(x, y + (n === 0 ? 10 : 5));
            ctx.strokeStyle = n === 0 ? '#0f172a' : '#94a3b8';
            ctx.lineWidth = n === 0 ? 2.5 : 1.2;
            ctx.stroke();
            if (n % 2 === 0) {
              ctx.fillStyle = n === 0 ? '#0f172a' : '#64748b';
              ctx.font = (n === 0 ? '800' : '600') + ' 11px system-ui, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(String(n).replace('-', '−'), x, y + 22);
            }
          }
          var stepT = clamp((p - 0.55) / 0.35, 0, 1);
          var cur = s.a + s.delta * stepT;
          // 绝对值距离弧
          if (s.showAbs && s.a !== 0) {
            ctx.beginPath();
            ctx.moveTo(xOf(0), y - 14);
            ctx.quadraticCurveTo((xOf(0) + xOf(s.a)) / 2, y - 48, xOf(s.a), y - 14);
            ctx.strokeStyle = '#0ea5e9';
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.fillStyle = '#0369a1';
            ctx.font = '800 12px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('|' + String(s.a).replace('-', '−') + '| = ' + Math.abs(s.a), (xOf(0) + xOf(s.a)) / 2, y - 42);
          }
          // 相反数 −a
          if (s.showOpp) {
            var ox = xOf(-s.a);
            ctx.beginPath(); ctx.arc(ox, y, 7, 0, TAU);
            ctx.fillStyle = '#f59e0b'; ctx.fill();
            ctx.fillStyle = '#b45309'; ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('−a = ' + String(-s.a).replace('-', '−'), ox, y + 40);
          }
          // 当前点与移动弧
          var ax = xOf(s.a), cx = xOf(cur);
          if (stepT > 0.02 && s.delta !== 0) {
            ctx.beginPath();
            ctx.moveTo(ax, y + 4);
            ctx.quadraticCurveTo((ax + cx) / 2, y + 42, cx, y + 4);
            ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2.5; ctx.stroke();
          }
          ctx.beginPath(); ctx.arc(cx, y, 9, 0, TAU);
          ctx.fillStyle = '#16a34a'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#0f172a'; ctx.font = '900 14px system-ui, sans-serif'; ctx.textAlign = 'center';
          var endVal = s.a + s.delta;
          ctx.fillText(
            '表达式：' + String(s.a).replace('-', '−') + (s.delta >= 0 ? ' + ' + s.delta : ' − ' + Math.abs(s.delta)) +
            ' = ' + String(endVal).replace('-', '−'),
            w / 2, 26
          );
        }
      };
    }

    if (animId === 'prism-3d') {
      return {
        state: { sides: 5, unfold: 0, mode: 'prism', yaw: 0.6, pitch: 0.42 },
        buildControls: function (box, onChange) {
          box.innerHTML =
            '<div class="sa-toggle-row">' +
              '<button type="button" class="sa-chip active" data-mode="prism">3D 棱柱与展开</button>' +
              '<button type="button" class="sa-chip" data-mode="lines">点线面（线段/射线/直线）</button>' +
            '</div>' +
            '<label>底面边数 n: <strong data-val="sides">5</strong><input type="range" data-param="sides" min="3" max="10" step="1" value="5"></label>' +
            '<label>侧面展开度: <strong data-val="unfold">0%</strong><input type="range" data-param="unfold" min="0" max="100" step="5" value="0"></label>';
          box.oninput = function (e) {
            var k = e.target.getAttribute('data-param');
            if (!k) return;
            var val = Number(e.target.value);
            this.state[k] = k === 'unfold' ? val / 100 : val;
            this.state._manualUnfold = (k === 'unfold');
            box.querySelector('[data-val="' + k + '"]').textContent = k === 'unfold' ? (val + '%') : String(val);
            onChange();
          }.bind(this);
          box.onclick = function (e) {
            var btn = e.target.closest('[data-mode]');
            if (!btn) return;
            this.state.mode = btn.getAttribute('data-mode');
            box.querySelectorAll('[data-mode]').forEach(function (b) { b.classList.toggle('active', b === btn); });
            onChange();
          }.bind(this);
        },
        draw: function (ctx, w, h, p) {
          var s = this.state;
          if (s.mode === 'lines') {
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(0, 0, w, h);
            var ext = Math.sin(p * Math.PI);
            var rows = [
              { name: '线段 AB（2 个端点，不可延伸）', y: h * 0.25, leftArrow: false, rightArrow: false },
              { name: '射线 AB（从 A 出发经 B 无限延伸）', y: h * 0.52, leftArrow: false, rightArrow: true },
              { name: '直线 AB（向 A、B 两端无限延伸）', y: h * 0.79, leftArrow: true, rightArrow: true }
            ];
            rows.forEach(function (r) {
              var ax = w * 0.32, bx = w * 0.65;
              var lx = r.leftArrow ? mix(ax, 26, ext) : ax;
              var rx = r.rightArrow ? mix(bx, w - 26, ext) : bx;
              ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3;
              ctx.beginPath(); ctx.moveTo(lx, r.y); ctx.lineTo(rx, r.y); ctx.stroke();
              if (r.rightArrow) {
                ctx.beginPath(); ctx.moveTo(rx, r.y); ctx.lineTo(rx - 9, r.y - 5); ctx.lineTo(rx - 9, r.y + 5); ctx.closePath();
                ctx.fillStyle = '#2563eb'; ctx.fill();
              }
              if (r.leftArrow) {
                ctx.beginPath(); ctx.moveTo(lx, r.y); ctx.lineTo(lx + 9, r.y - 5); ctx.lineTo(lx + 9, r.y + 5); ctx.closePath();
                ctx.fillStyle = '#2563eb'; ctx.fill();
              }
              [ax, bx].forEach(function (px, idx) {
                ctx.beginPath(); ctx.arc(px, r.y, 5, 0, TAU);
                ctx.fillStyle = '#ef4444'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
                ctx.fillStyle = '#0f172a'; ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'center';
                ctx.fillText(idx === 0 ? 'A' : 'B', px, r.y - 10);
              });
              ctx.fillStyle = '#334155'; ctx.font = '700 12px system-ui, sans-serif'; ctx.textAlign = 'left';
              ctx.fillText(r.name, 16, r.y - 22);
            });
            return;
          }
          var autoUnfold = s._manualUnfold ? s.unfold : clamp((p - 0.42) / 0.45, 0, 1);
          drawPrismScene(ctx, w, h, { sides: s.sides, yaw: s.yaw + p * TAU, pitch: s.pitch, unfold: autoUnfold });
        }
      };
    }

    if (animId === 'balance-scale') {
      return {
        state: { a: 2, b: 3, x: 4, step: -1 },
        buildControls: function (box, onChange) {
          box.innerHTML =
            '<label>系数 a: <strong data-val="a">2</strong><input type="range" data-param="a" min="1" max="5" step="1" value="2"></label>' +
            '<label>常数 b: <strong data-val="b">3</strong><input type="range" data-param="b" min="1" max="8" step="1" value="3"></label>' +
            '<label>真解 x: <strong data-val="x">4</strong><input type="range" data-param="x" min="1" max="6" step="1" value="4"></label>' +
            '<div class="sa-toggle-row">' +
              '<button type="button" class="sa-chip active" data-step="-1">随动画演示</button>' +
              '<button type="button" class="sa-chip" data-step="0">原方程</button>' +
              '<button type="button" class="sa-chip" data-step="1">两边减 b</button>' +
              '<button type="button" class="sa-chip" data-step="2">两边除 a</button>' +
            '</div>';
          box.oninput = function (e) {
            var k = e.target.getAttribute('data-param');
            if (!k) return;
            this.state[k] = Number(e.target.value);
            box.querySelector('[data-val="' + k + '"]').textContent = e.target.value;
            onChange();
          }.bind(this);
          box.onclick = function (e) {
            var btn = e.target.closest('[data-step]');
            if (!btn) return;
            this.state.step = Number(btn.getAttribute('data-step'));
            box.querySelectorAll('[data-step]').forEach(function (b) { b.classList.toggle('active', b === btn); });
            onChange();
          }.bind(this);
        },
        draw: function (ctx, w, h, p) {
          var s = this.state;
          var c = s.a * s.x + s.b;
          var st = s.step >= 0 ? s.step : (p < 0.33 ? 0 : (p < 0.66 ? 1 : 2));
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#0f172a'; ctx.font = '900 15px system-ui, sans-serif'; ctx.textAlign = 'center';
          var eq = st === 0 ? (s.a + 'x + ' + s.b + ' = ' + c) :
                   st === 1 ? (s.a + 'x = ' + (c - s.b)) : ('x = ' + s.x);
          ctx.fillText('当前平衡式：' + eq, w / 2, 26);

          // 天平底座与横梁
          var bx = w / 2, by = h * 0.82;
          ctx.fillStyle = '#475569';
          ctx.beginPath(); ctx.moveTo(bx - 36, by); ctx.lineTo(bx + 36, by); ctx.lineTo(bx + 6, by - 58); ctx.lineTo(bx - 6, by - 58); ctx.closePath(); ctx.fill();
          var beamY = by - 60, leftX = w * 0.27, rightX = w * 0.73;
          ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(leftX, beamY); ctx.lineTo(rightX, beamY); ctx.stroke();

          // 托盘
          [leftX, rightX].forEach(function (px) {
            ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(px - 42, beamY + 18); ctx.lineTo(px + 42, beamY + 18); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(px, beamY); ctx.lineTo(px - 36, beamY + 18); ctx.moveTo(px, beamY); ctx.lineTo(px + 36, beamY + 18); ctx.stroke();
          });

          // 左盘：x 砝码与 1 砝码
          var xCount = st === 2 ? 1 : s.a;
          for (var i = 0; i < xCount; i++) {
            var wx = leftX - (xCount - 1) * 14 + i * 28;
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(wx - 11, beamY - 22, 22, 24);
            ctx.fillStyle = '#fff'; ctx.font = '800 12px system-ui, sans-serif';
            ctx.fillText('x', wx, beamY - 6);
          }
          if (st === 0) {
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(leftX - 18, beamY - 46, 36, 18);
            ctx.fillStyle = '#fff'; ctx.font = '800 11px system-ui, sans-serif';
            ctx.fillText('+' + s.b, leftX, beamY - 33);
          }
          // 右盘：常数总重
          var rightVal = st === 0 ? c : (st === 1 ? c - s.b : s.x);
          ctx.fillStyle = '#10b981';
          ctx.fillRect(rightX - 30, beamY - 28, 60, 30);
          ctx.fillStyle = '#fff'; ctx.font = '900 14px system-ui, sans-serif';
          ctx.fillText(String(rightVal), rightX, beamY - 8);
        }
      };
    }

    if (animId === 'angle-split') {
      return {
        state: { alpha: 35, mode: 'comp' },
        buildControls: function (box, onChange) {
          box.innerHTML =
            '<div class="sa-toggle-row">' +
              '<button type="button" class="sa-chip active" data-mode="comp">互余 (90°)</button>' +
              '<button type="button" class="sa-chip" data-mode="supp">互补 (180°)</button>' +
              '<button type="button" class="sa-chip" data-mode="parallel">平行同位角</button>' +
            '</div>' +
            '<label>角 α: <strong data-val="alpha">35°</strong><input type="range" data-param="alpha" min="15" max="75" step="1" value="35"></label>';
          box.oninput = function (e) {
            this.state.alpha = Number(e.target.value);
            this.state._manual = true;
            box.querySelector('[data-val="alpha"]').textContent = e.target.value + '°';
            onChange();
          }.bind(this);
          box.onclick = function (e) {
            var btn = e.target.closest('[data-mode]');
            if (!btn) return;
            this.state.mode = btn.getAttribute('data-mode');
            box.querySelectorAll('[data-mode]').forEach(function (b) { b.classList.toggle('active', b === btn); });
            onChange();
          }.bind(this);
        },
        draw: function (ctx, w, h, p) {
          var s = this.state;
          var a = s._manual ? s.alpha : Math.round(25 + (Math.sin(p * TAU) + 1) * 20);
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
          var rad = a * Math.PI / 180;
          if (s.mode === 'parallel') {
            var y1 = h * 0.36, y2 = h * 0.68, xMid = w * 0.52;
            ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(30, y1); ctx.lineTo(w - 30, y1); ctx.moveTo(30, y2); ctx.lineTo(w - 30, y2); ctx.stroke();
            var dx = Math.cos(rad) * 95, dy = Math.sin(rad) * 95;
            ctx.strokeStyle = '#ef4444';
            ctx.beginPath(); ctx.moveTo(xMid - dx, y2 + dy * 0.5); ctx.lineTo(xMid + dx * 0.9, y1 - dy * 0.7); ctx.stroke();
            ctx.fillStyle = '#0f172a'; ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('平行线被截：同位角相等 = ' + a + '°，同旁内角 = ' + (180 - a) + '°', w / 2, 24);
            return;
          }
          var ox = w * 0.45, oy = h * 0.74, L = Math.min(w, h) * 0.48;
          ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(ox, oy); ctx.lineTo(ox + L, oy);
          if (s.mode === 'comp') {
            ctx.moveTo(ox, oy); ctx.lineTo(ox, oy - L);
          } else {
            ctx.moveTo(ox, oy); ctx.lineTo(ox - L, oy);
          }
          ctx.stroke();
          ctx.strokeStyle = '#f97316';
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(rad) * L, oy - Math.sin(rad) * L); ctx.stroke();
          var total = s.mode === 'comp' ? 90 : 180;
          ctx.fillStyle = '#0f172a'; ctx.font = '900 14px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('α = ' + a + '°    另一角 = ' + total + '° − ' + a + '° = ' + (total - a) + '°', w / 2, 26);
        }
      };
    }

    if (animId === 'sci-notation') {
      return {
        state: { k: 4, digit: 13 },
        buildControls: function (box, onChange) {
          box.innerHTML =
            '<label>有效数字: <strong data-val="digit">1.3</strong><input type="range" data-param="digit" min="11" max="98" step="1" value="13"></label>' +
            '<label>指数 k: <strong data-val="k">4</strong><input type="range" data-param="k" min="1" max="6" step="1" value="4"></label>';
          box.oninput = function (e) {
            var param = e.target.getAttribute('data-param');
            if (!param) return;
            this.state[param] = Number(e.target.value);
            box.querySelector('[data-val="' + param + '"]').textContent = param === 'digit' ? (this.state.digit / 10).toFixed(1) : String(this.state[param]);
            onChange();
          }.bind(this);
        },
        draw: function (ctx, w, h, p) {
          var s = this.state;
          var a = (s.digit / 10).toFixed(1);
          var fullNum = Math.round((s.digit / 10) * Math.pow(10, s.k));
          var str = String(fullNum);
          var move = clamp(p * 1.25, 0, 1);
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#0f172a'; ctx.font = '900 28px ui-monospace, monospace'; ctx.textAlign = 'center';
          ctx.fillText(str, w / 2, h * 0.44);
          var dotX = mix(w / 2 + str.length * 8.5, w / 2 - (str.length * 8.5) + 17, move);
          ctx.beginPath(); ctx.arc(dotX, h * 0.47, 5, 0, TAU);
          ctx.fillStyle = '#ef4444'; ctx.fill();
          ctx.fillStyle = '#2563eb'; ctx.font = '800 15px system-ui, sans-serif';
          ctx.fillText('左移 ' + Math.round(move * s.k) + ' 位 → ' + a + ' × 10^' + s.k, w / 2, h * 0.72);
        }
      };
    }

    if (animId === 'fraction-ratio') {
      return {
        state: { num: 2, den: 3, k: 2 },
        buildControls: function (box, onChange) {
          box.innerHTML =
            '<label>分子: <strong data-val="num">2</strong><input type="range" data-param="num" min="1" max="5" step="1" value="2"></label>' +
            '<label>分母: <strong data-val="den">3</strong><input type="range" data-param="den" min="2" max="6" step="1" value="3"></label>' +
            '<label>扩倍 k: <strong data-val="k">2</strong><input type="range" data-param="k" min="1" max="4" step="1" value="2"></label>';
          box.oninput = function (e) {
            var param = e.target.getAttribute('data-param');
            if (!param) return;
            this.state[param] = Number(e.target.value);
            if (this.state.num > this.state.den) this.state.num = this.state.den;
            box.querySelector('[data-val="num"]').textContent = String(this.state.num);
            box.querySelector('[data-val="den"]').textContent = String(this.state.den);
            box.querySelector('[data-val="k"]').textContent = String(this.state.k);
            onChange();
          }.bind(this);
        },
        draw: function (ctx, w, h, p) {
          var s = this.state;
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
          var barW = w - 64, barH = 38;
          [
            { y: h * 0.32, parts: s.den, filled: s.num, label: s.num + '/' + s.den },
            { y: h * 0.64, parts: s.den * s.k, filled: s.num * s.k, label: (s.num * s.k) + '/' + (s.den * s.k) }
          ].forEach(function (row, idx) {
            var cw = barW / row.parts;
            var animFill = idx === 1 ? row.filled * clamp(p * 1.4, 0.1, 1) : row.filled;
            for (var i = 0; i < row.parts; i++) {
              ctx.fillStyle = i < animFill ? '#38bdf8' : '#e2e8f0';
              ctx.fillRect(32 + i * cw, row.y, cw - 1.5, barH);
            }
            ctx.fillStyle = '#0f172a'; ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'left';
            ctx.fillText('分数 ' + row.label + '（涂色比例相同：' + Math.round((s.num / s.den) * 100) + '%）', 32, row.y - 8);
          });
        }
      };
    }

    if (animId === 'coord-linear') {
      return {
        state: { k: 1, b: 1 },
        buildControls: function (box, onChange) {
          box.innerHTML =
            '<label>斜率 k: <strong data-val="k">1</strong><input type="range" data-param="k" min="-3" max="3" step="0.5" value="1"></label>' +
            '<label>截距 b: <strong data-val="b">1</strong><input type="range" data-param="b" min="-3" max="3" step="1" value="1"></label>';
          box.oninput = function (e) {
            var param = e.target.getAttribute('data-param');
            if (!param) return;
            this.state[param] = Number(e.target.value);
            box.querySelector('[data-val="' + param + '"]').textContent = String(this.state[param]);
            onChange();
          }.bind(this);
        },
        draw: function (ctx, w, h, p) {
          var s = this.state;
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
          var cx = w * 0.5, cy = h * 0.54, unit = Math.min(w, h) / 11;
          ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
          for (var g = -5; g <= 5; g++) {
            ctx.beginPath(); ctx.moveTo(cx + g * unit, cy - 5 * unit); ctx.lineTo(cx + g * unit, cy + 5 * unit); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx - 5 * unit, cy - g * unit); ctx.lineTo(cx + 5 * unit, cy - g * unit); ctx.stroke();
          }
          ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx - 5 * unit, cy); ctx.lineTo(cx + 5 * unit, cy); ctx.moveTo(cx, cy - 5 * unit); ctx.lineTo(cx, cy + 5 * unit); ctx.stroke();
          ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx - 4 * unit, cy - (s.k * -4 + s.b) * unit);
          ctx.lineTo(cx + 4 * unit, cy - (s.k * 4 + s.b) * unit);
          ctx.stroke();
          var px = mix(-3, 3, p), py = s.k * px + s.b;
          ctx.beginPath(); ctx.arc(cx + px * unit, cy - py * unit, 6, 0, TAU);
          ctx.fillStyle = '#ef4444'; ctx.fill();
          ctx.fillStyle = '#0f172a'; ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('y = ' + s.k + 'x ' + (s.b >= 0 ? '+ ' + s.b : '− ' + Math.abs(s.b)) + ' · 动点 (' + px.toFixed(1) + ', ' + py.toFixed(1) + ')', w / 2, 20);
        }
      };
    }

    if (animId === 'polynomial-terms') {
      // 整式 −7x² + 5x − 3：点选单项看系数/次数，拖 x 看代值
      var POLY_TERMS = [
        { box: '−7x²', name: '−7x²', coef: -7, deg: 2, info: '−7x² 的系数是 −7，次数是 2' },
        { box: '+ 5x', name: '5x', coef: 5, deg: 1, info: '5x 的系数是 5，次数是 1' },
        { box: '− 3', name: '−3', coef: -3, deg: 0, info: '−3 是常数项，系数是 −3，次数是 0' }
      ];
      function polyMinus(n) { return String(n).replace('-', '−'); }
      function polyJoin(vals) {
        var out = polyMinus(vals[0]);
        for (var i = 1; i < vals.length; i++) {
          out += vals[i] < 0 ? ' − ' + Math.abs(vals[i]) : ' + ' + vals[i];
        }
        return out;
      }
      function polyRoundRect(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r, y);
        c.lineTo(x + w - r, y);
        c.quadraticCurveTo(x + w, y, x + w, y + r);
        c.lineTo(x + w, y + h - r);
        c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        c.lineTo(x + r, y + h);
        c.quadraticCurveTo(x, y + h, x, y + h - r);
        c.lineTo(x, y + r);
        c.quadraticCurveTo(x, y, x + r, y);
        c.closePath();
      }
      return {
        state: { selected: 0, x: 2 },
        buildControls: function (box, onChange) {
          var self = this;
          box.innerHTML =
            '<div class="sa-toggle-row">' +
              '<button type="button" class="sa-chip active" data-term="0">−7x²</button>' +
              '<button type="button" class="sa-chip" data-term="1">+ 5x</button>' +
              '<button type="button" class="sa-chip" data-term="2">− 3</button>' +
            '</div>' +
            '<label>x 的取值: <strong data-val="x">2</strong><input type="range" data-param="x" min="-3" max="3" step="1" value="2"></label>';
          box.oninput = function (e) {
            var k = e.target.getAttribute('data-param');
            if (!k) return;
            self.state[k] = Number(e.target.value);
            box.querySelector('[data-val="x"]').textContent = String(self.state.x);
            onChange();
          };
          box.onclick = function (e) {
            var btn = e.target.closest('[data-term]');
            if (!btn) return;
            self.state.selected = Number(btn.getAttribute('data-term'));
            box.querySelectorAll('[data-term]').forEach(function (b) { b.classList.toggle('active', b === btn); });
            onChange();
          };
          // 画布点选：点某一项就选中它；守卫保证切到别的动画后旧处理器不生效
          var canvas = document.getElementById('sa-canvas');
          if (canvas) {
            canvas.onclick = function (e) {
              if (playerState.renderer !== self) return;
              var boxes = self._termBoxes;
              if (!boxes) return;
              var r = canvas.getBoundingClientRect();
              var px = e.clientX - r.left, py = e.clientY - r.top;
              for (var i = 0; i < boxes.length; i++) {
                var b = boxes[i];
                if (px >= b.x0 && px <= b.x1 && py >= b.y0 && py <= b.y1) {
                  self.state.selected = i;
                  box.querySelectorAll('[data-term]').forEach(function (el) {
                    el.classList.toggle('active', Number(el.getAttribute('data-term')) === i);
                  });
                  onChange();
                  return;
                }
              }
            };
          }
        },
        draw: function (ctx, w, h, p) {
          var s = this.state;
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(0, 0, w, h);
          var termFont = clamp(w * 0.055, 22, 34);
          var infoFont = clamp(w * 0.04, 15, 22);
          var evalFont = clamp(w * 0.036, 14, 20);
          var termY = h * 0.22, infoY = h * 0.46, evalTitleY = h * 0.64, eval1Y = h * 0.79, eval2Y = h * 0.93;
          // 阶段底色：0 认项 / 1 系数 / 2 次数 / 3 代值
          var seg = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
          ctx.fillStyle = 'rgba(254, 243, 199, 0.85)';
          if (seg === 0) ctx.fillRect(10, termY - termFont * 0.75, w - 20, termFont * 1.5);
          else if (seg === 3) ctx.fillRect(10, evalTitleY - evalFont, w - 20, (eval2Y - evalTitleY) + evalFont * 1.1);
          else ctx.fillRect(10, infoY - infoFont * 0.75, w - 20, infoFont * 1.5);
          // 三项方块（居中排布）
          ctx.font = '900 ' + termFont + 'px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          var gap = 14, widths = [], total = 0, i;
          for (i = 0; i < POLY_TERMS.length; i++) {
            var tw = ctx.measureText(POLY_TERMS[i].box).width + 28;
            widths.push(tw);
            total += tw;
          }
          total += gap * (POLY_TERMS.length - 1);
          var cx = (w - total) / 2, boxes = [];
          for (i = 0; i < POLY_TERMS.length; i++) {
            var bx = cx, by = termY - termFont * 0.75, bw = widths[i], bh = termFont * 1.5;
            polyRoundRect(ctx, bx, by, bw, bh, 10);
            if (i === s.selected) {
              ctx.fillStyle = '#16a34a';
              ctx.fill();
              ctx.fillStyle = '#ffffff';
            } else {
              ctx.fillStyle = '#e2e8f0';
              ctx.fill();
              ctx.fillStyle = '#0f172a';
            }
            ctx.fillText(POLY_TERMS[i].box, bx + 14, termY);
            boxes.push({ x0: bx, x1: bx + bw, y0: by, y1: by + bh });
            cx += bw + gap;
          }
          this._termBoxes = boxes;
          // 选中项的系数与次数
          ctx.fillStyle = '#0f172a';
          ctx.font = '800 ' + infoFont + 'px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(POLY_TERMS[s.selected].info, w / 2, infoY);
          // 代值：x 取值时一步步算
          var x = s.x, x2 = x * x, t1 = -7 * x2, t2 = 5 * x, res = t1 + t2 - 3;
          var px = x < 0 ? '(−' + Math.abs(x) + ')' : String(x);
          var line1 = '−7×' + px + '² + 5×' + px + ' − 3';
          var line2 = '= −7×' + x2 + (t2 < 0 ? ' − ' + Math.abs(t2) : ' + ' + t2) + ' − 3 = ' + polyJoin([t1, t2, -3]) + ' = ' + polyMinus(res);
          ctx.fillStyle = '#334155';
          ctx.font = '700 ' + evalFont + 'px system-ui, sans-serif';
          ctx.fillText('x = ' + polyMinus(x) + ' 时，把 x 代进去：', w / 2, evalTitleY);
          // 窄屏时缩小字号，保证两行都放得下
          var f1 = evalFont;
          ctx.font = '700 ' + f1 + 'px system-ui, sans-serif';
          while (f1 > 11 && ctx.measureText(line1).width > w - 24) { f1 -= 1; ctx.font = '700 ' + f1 + 'px system-ui, sans-serif'; }
          ctx.fillStyle = '#0f172a';
          ctx.fillText(line1, w / 2, eval1Y);
          var f2 = evalFont;
          ctx.font = '700 ' + f2 + 'px system-ui, sans-serif';
          while (f2 > 11 && ctx.measureText(line2).width > w - 24) { f2 -= 1; ctx.font = '700 ' + f2 + 'px system-ui, sans-serif'; }
          ctx.fillStyle = '#166534';
          ctx.fillText(line2, w / 2, eval2Y);
        }
      };
    }

    // pythagoras
    return {
      state: { a: 3, b: 4 },
      buildControls: function (box, onChange) {
        box.innerHTML =
          '<label>直角边 a: <strong data-val="a">3</strong><input type="range" data-param="a" min="2" max="6" step="1" value="3"></label>' +
          '<label>直角边 b: <strong data-val="b">4</strong><input type="range" data-param="b" min="2" max="6" step="1" value="4"></label>';
        box.oninput = function (e) {
          var param = e.target.getAttribute('data-param');
          if (!param) return;
          this.state[param] = Number(e.target.value);
          box.querySelector('[data-val="' + param + '"]').textContent = String(this.state[param]);
          onChange();
        }.bind(this);
      },
      draw: function (ctx, w, h, p) {
        var s = this.state;
        var c = Math.sqrt(s.a * s.a + s.b * s.b);
        var scale = Math.min(w, h) / ((s.a + s.b) * 1.45);
        var side = (s.a + s.b) * scale;
        var ox = (w - side) / 2, oy = (h - side) / 2 + 10;
        var aPx = s.a * scale, bPx = s.b * scale;
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
        ctx.strokeRect(ox, oy, side, side);

        var t = clamp(p * 1.35, 0, 1);
        // 4 个全等直角三角形从左图拼成右图
        ctx.fillStyle = 'rgba(59, 130, 246, 0.35)';
        ctx.strokeStyle = '#2563eb';
        var shift = t * 0.5;
        ctx.beginPath();
        ctx.moveTo(ox + aPx, oy);
        ctx.lineTo(ox + side, oy + aPx);
        ctx.lineTo(ox + bPx, oy + side);
        ctx.lineTo(ox, oy + bPx);
        ctx.closePath();
        ctx.fillStyle = 'rgba(250, 204, 21, ' + (0.25 + 0.55 * t) + ')';
        ctx.fill();
        ctx.strokeStyle = '#ca8a04';
        ctx.stroke();

        // 小正方形示意块
        ctx.fillStyle = 'rgba(16, 185, 129, ' + (0.7 - shift * 0.4) + ')';
        ctx.fillRect(ox, oy, aPx * (1 - shift * 0.4), aPx * (1 - shift * 0.4));
        ctx.fillStyle = '#0f172a'; ctx.font = '800 13px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(s.a + '² + ' + s.b + '² = ' + (s.a * s.a + s.b * s.b) + ' ≈ ' + c.toFixed(2) + '²', w / 2, 20);
      }
    };
  }

  /* ====== 沙盘交互动画弹窗播放器 ====== */
  var modalEl = null;
  var playerState = {
    animId: 'number-line',
    playing: true,
    progress: 0,
    speed: 1,
    voice: true,
    rafId: 0,
    lastTs: 0,
    renderer: null,
    lastTrackIdx: -1
  };

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.id = 'sandbox-anim-backdrop';
    modalEl.className = 'sa-backdrop';
    modalEl.hidden = true;
    modalEl.innerHTML =
      '<div class="sa-sheet" role="dialog" aria-modal="true" aria-label="沙盘互动动画播放器">' +
        '<div class="sa-head">' +
          '<div>' +
            '<div class="sa-kicker" id="sa-kicker">🎬 沙盘互动动画</div>' +
            '<h3 class="sa-title" id="sa-title">有理数数轴</h3>' +
          '</div>' +
          '<button type="button" class="modal-close" id="btn-sa-close" aria-label="关闭动画">✕</button>' +
        '</div>' +
        '<div class="sa-tabs" id="sa-tabs" role="tablist"></div>' +
        '<div class="sa-stage">' +
          '<canvas id="sa-canvas" class="sa-canvas" width="460" height="240"></canvas>' +
        '</div>' +
        '<div class="sa-subtitle" id="sa-subtitle"></div>' +
        '<div class="sa-transport">' +
          '<button type="button" class="sa-tbtn primary" id="btn-sa-play">⏸ 暂停</button>' +
          '<button type="button" class="sa-tbtn" id="btn-sa-replay">↺ 重播</button>' +
          '<input type="range" class="sa-scrubber" id="sa-scrubber" min="0" max="1000" value="0" aria-label="动画进度条">' +
          '<button type="button" class="sa-tbtn" id="btn-sa-speed">1×</button>' +
          '<button type="button" class="sa-tbtn" id="btn-sa-voice" aria-pressed="true">🔊 语音</button>' +
        '</div>' +
        '<div class="sa-params" id="sa-params"></div>' +
      '</div>';
    document.body.appendChild(modalEl);

    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl) close();
    });
    document.getElementById('btn-sa-close').addEventListener('click', close);
    document.getElementById('btn-sa-play').addEventListener('click', function () {
      unlockAudio();
      playerState.playing = !playerState.playing;
      if (playerState.playing && playerState.progress >= 1) playerState.progress = 0;
      if (!playerState.playing) stopSpeech();
      else playerState.lastTrackIdx = -1;
      syncTransport();
      if (playerState.playing) {
        updateSubtitle();
        startLoop();
      }
    });
    document.getElementById('btn-sa-replay').addEventListener('click', function () {
      unlockAudio();
      playerState.progress = 0;
      playerState.playing = true;
      playerState.lastTrackIdx = -1;
      syncTransport();
      updateSubtitle();
      drawCurrentFrame();
      startLoop();
    });
    document.getElementById('btn-sa-speed').addEventListener('click', function () {
      var idx = (SPEEDS.indexOf(playerState.speed) + 1) % SPEEDS.length;
      playerState.speed = SPEEDS[idx];
      if (sharedAudio) sharedAudio.playbackRate = playerState.speed;
      syncTransport();
    });
    document.getElementById('btn-sa-voice').addEventListener('click', function () {
      unlockAudio();
      playerState.voice = !playerState.voice;
      if (!playerState.voice) stopSpeech();
      else playerState.lastTrackIdx = -1;
      syncTransport();
      updateSubtitle();
    });
    document.getElementById('sa-scrubber').addEventListener('input', function (e) {
      playerState.progress = Number(e.target.value) / 1000;
      drawCurrentFrame();
      updateSubtitle();
    });
    return modalEl;
  }

  function syncTransport() {
    var playBtn = document.getElementById('btn-sa-play');
    var speedBtn = document.getElementById('btn-sa-speed');
    var voiceBtn = document.getElementById('btn-sa-voice');
    var scrub = document.getElementById('sa-scrubber');
    if (playBtn) playBtn.textContent = playerState.playing ? '⏸ 暂停' : '▶ 播放';
    if (speedBtn) speedBtn.textContent = playerState.speed + '×';
    if (voiceBtn) {
      voiceBtn.textContent = playerState.voice ? '🔊 语音' : '🔇 字幕';
      voiceBtn.setAttribute('aria-pressed', playerState.voice ? 'true' : 'false');
    }
    if (scrub) scrub.value = String(Math.round(playerState.progress * 1000));
  }

  function updateSubtitle() {
    var tracks = SUBTITLE_TRACKS[playerState.animId] || [];
    var subEl = document.getElementById('sa-subtitle');
    if (!subEl || !tracks.length) return;
    var p = playerState.progress;
    var activeIdx = 0;
    for (var i = 0; i < tracks.length; i++) {
      if (p >= tracks[i][0] && p <= tracks[i][1] + 0.01) { activeIdx = i; break; }
    }
    subEl.textContent = tracks[activeIdx][2];
    if (playerState.voice && playerState.playing && activeIdx !== playerState.lastTrackIdx) {
      playerState.lastTrackIdx = activeIdx;
      var mp3Url = 'audio/sandbox/' + playerState.animId + '_' + activeIdx + '.mp3';
      playMp3(mp3Url, playerState.speed, null, function () {
        speakText(tracks[activeIdx][2], playerState.speed);
      });
    }
  }

  function drawCurrentFrame() {
    var canvas = document.getElementById('sa-canvas');
    if (!canvas || !playerState.renderer) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var cssW = canvas.clientWidth || 440;
    var cssH = 240;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    playerState.renderer.draw(ctx, cssW, cssH, playerState.progress);
  }

  function startLoop() {
    if (playerState.rafId) return;
    playerState.lastTs = 0;
    var step = function (ts) {
      playerState.rafId = 0;
      if (!modalEl || modalEl.hidden || !playerState.playing) return;
      var meta = findAnimMeta(playerState.animId);
      var dt = playerState.lastTs ? clamp(ts - playerState.lastTs, 0, 60) : 16;
      playerState.lastTs = ts;
      playerState.progress += (dt / 1000) * playerState.speed / meta.durationSec;
      if (playerState.progress >= 1) {
        playerState.progress = 1;
        playerState.playing = false;
      }
      syncTransport();
      updateSubtitle();
      drawCurrentFrame();
      if (playerState.playing) playerState.rafId = global.requestAnimationFrame(step);
    };
    playerState.rafId = global.requestAnimationFrame(step);
  }

  function loadAnim(animId) {
    var meta = findAnimMeta(animId);
    playerState.animId = meta.id;
    playerState.progress = 0;
    playerState.playing = true;
    playerState.lastTrackIdx = -1;
    stopSpeech();

    document.getElementById('sa-kicker').textContent = '🎬 ' + meta.tag + ' · ' + meta.durationSec + ' 秒';
    document.getElementById('sa-title').textContent = meta.icon + ' ' + meta.title;

    var tabs = document.getElementById('sa-tabs');
    tabs.innerHTML = ANIM_LIST.map(function (item) {
      return '<button type="button" class="sa-tab' + (item.id === meta.id ? ' active' : '') + '" data-sa-id="' + item.id + '">' +
        item.icon + ' ' + esc(item.title.split('·')[0].trim()) + '</button>';
    }).join('');
    tabs.onclick = function (e) {
      var btn = e.target.closest('[data-sa-id]');
      if (btn) loadAnim(btn.getAttribute('data-sa-id'));
    };

    playerState.renderer = createSceneRenderer(meta.id);
    var paramsBox = document.getElementById('sa-params');
    playerState.renderer.buildControls(paramsBox, function () {
      drawCurrentFrame();
    });

    syncTransport();
    updateSubtitle();
    drawCurrentFrame();
    startLoop();
  }

  function open(animId, context) {
    unlockAudio();
    ensureModal();
    var targetId = animId || matchForContext(context);
    if (!targetId) return;
    modalEl.hidden = false;
    loadAnim(targetId);
  }

  function close() {
    if (playerState.rafId && global.cancelAnimationFrame) {
      global.cancelAnimationFrame(playerState.rafId);
      playerState.rafId = 0;
    }
    playerState.playing = false;
    stopSpeech();
    if (modalEl) modalEl.hidden = true;
  }

  function renderGallery(containerEl, context) {
    if (!containerEl) return;
    var recommended = matchForContext(context);
    var sorted = ANIM_LIST.slice().sort(function (a, b) {
      return (a.id === recommended ? -1 : 0) - (b.id === recommended ? -1 : 0);
    });
    containerEl.innerHTML = sorted.map(function (item) {
      var isRec = item.id === recommended;
      return (
        '<button type="button" class="sa-card' + (isRec ? ' is-rec' : '') + '" data-open-anim="' + item.id + '">' +
          '<div class="sa-card-top">' +
            '<span class="sa-card-ico">' + item.icon + '</span>' +
            '<span class="sa-card-badge">' + (isRec ? '当前推荐 · ' : '') + item.durationSec + 's</span>' +
          '</div>' +
          '<div class="sa-card-title">' + esc(item.title) + '</div>' +
          '<div class="sa-card-desc">' + esc(item.concept) + '</div>' +
          '<div class="sa-card-foot">🎛️ ' + esc(item.interactiveHint) + '</div>' +
        '</button>'
      );
    }).join('');
    containerEl.onclick = function (e) {
      var card = e.target.closest('[data-open-anim]');
      if (card) open(card.getAttribute('data-open-anim'), context);
    };
  }

  global.MathSandboxAnim = {
    list: function () { return ANIM_LIST.slice(); },
    matchForContext: matchForContext,
    open: open,
    close: close,
    renderGallery: renderGallery,
    bindLessonSpeech: bindLessonSpeech,
    stopSpeech: stopSpeech,
    mountPrismWidget: mountPrismWidget
  };
})(window);
