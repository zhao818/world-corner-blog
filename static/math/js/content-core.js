/* Math Quest content runtime: authoring helpers, the course registry and the lazy course loader.
   Course files live in js/content/<courseId>.js and call MathContent.register(id, definition).
   This file must stay DOM-free at load time: scripts/math/content-tool.js runs it in Node. */
(function (global) {
  'use strict';
  var E = global.MathEngine;
  var U = E.util;
  var COURSE_STAMPS = {"advanced":"346b1c29","alg1":"7e65dff4","alg2":"eb2eba39","algb":"f6ccac03","arith":"882c864a","bgeo":"be7870d1","g1":"9bbc9279","g2":"3c4299e1","g3":"98b5cee9","g4":"55ab83c4","g5":"0f4e7f0d","g6":"a6c67414","g7":"c6cd9088","g8":"8c85a458","gk":"d23f26cf","hgeo":"726d9f85","prealg":"6b5411d5","trig":"251e568c"};
  var VERSION = '9d49611c'; // 全部课程文件的组合指纹，由 bump-cache.js 生成
  var LEVEL_STAMPS = {"advanced":"4f67d4d2","alg1":"d2ae5029","alg2":"1a89178e","algb":"fcb32698","arith":"a1084871","bgeo":"81d2bc5b","g1":"feb31f5b","g2":"3631b9ed","g3":"800ece28","g4":"9f7daa44","g5":"81cb2012","g6":"d5c72c61","g7":"6242d45c","g8":"6e944a2a","gk":"6c7ffaa9","hgeo":"6d252806","prealg":"69af95c1","trig":"7f7a6be5"}; // 按课程拆分后的关卡索引戳，由 bump-cache.js 生成
  var defs = Object.create(null);
  var pending = Object.create(null);
  var pendingLevels = Object.create(null);
  var listeners = [];
  var lastInt = Object.create(null);

  /* ====== small deterministic-enough random helpers ====== */
  function int(key, min, max) {
    var range = max - min + 1;
    var value = min + Math.floor(Math.random() * range);
    var last = lastInt[key];
    if (range > 1 && last === value) {
      var attempts = 0;
      while (value === last && attempts < 8) {
        value = min + Math.floor(Math.random() * range);
        attempts += 1;
      }
      if (value === last) value = min + ((last - min + 1 + Math.floor(Math.random() * (range - 1))) % range);
    }
    lastInt[key] = value;
    return value;
  }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function fmtText(value) { return typeof value === 'string' ? E.formatMath(value) : String(value == null ? '' : value); }

  /* ====== extra question types shared by every course ====== */
  function sortQuestion(skillId, promptHtml, ordered, opts) {
    opts = opts || {};
    var chips = ordered.map(function (label, i) { return { id: 's' + i, labelHtml: fmtText(label) }; });
    var order = ordered.map(function (_, i) { return 's' + i; });
    var q = U.stepQuestion(skillId, promptHtml, chips, order, opts.explanationHtml || '正确顺序已给出。', opts.visualHtml || '');
    q.typeLabel = opts.typeLabel || '排序题';
    q.hint = opts.hint || '从最靠前的那一项开始，依次点击。';
    q.zonePrompt = opts.zonePrompt || '按正确顺序，依次点击下方选项 👇';
    q.itemPrefix = opts.itemPrefix || '第 {n} 位：';
    return q;
  }

  function barQuestion(skillId, promptHtml, o) {
    o = o || {};
    var total = o.totalCells || 10;
    var step = o.cellStepValue || 1;
    var cells = o.targetCells;
    return {
      id: U.uniqueId(skillId), skillId: skillId, type: 'visual_bar', typeLabel: o.typeLabel || '互动涂色',
      promptHtml: promptHtml, visualHtml: o.visualHtml || '',
      totalCells: total, cellStepValue: step, unitLabel: o.unitLabel || '%',
      targetCells: cells, hint: o.hint || ('每一格代表 ' + step + (o.unitLabel || '%') + '。'),
      explanationHtml: o.explanationHtml || ('涂 ' + cells + ' 格即可。')
    };
  }

  function multiQuestion(skillId, promptHtml, correct, wrong, opts) {
    opts = opts || {};
    var seen = Object.create(null);
    var options = [];
    correct.forEach(function (v) { var s = String(v); if (!seen[s]) { seen[s] = 1; options.push({ value: s }); } });
    wrong.forEach(function (v) { var s = String(v); if (!seen[s]) { seen[s] = 1; options.push({ value: s }); } });
    options = U.shuffle(options).map(function (o) {
      return { value: o.value, labelHtml: opts.labelFormatter ? opts.labelFormatter(o.value) : fmtText(o.value) };
    });
    return {
      id: U.uniqueId(skillId), skillId: skillId, type: 'multi_select', typeLabel: opts.typeLabel || '多选题',
      promptHtml: promptHtml, visualHtml: opts.visualHtml || '',
      hint: opts.hint || '把所有符合题意的选项都选上，再点检查。',
      options: options, answer: correct.map(String),
      explanationHtml: opts.explanationHtml || ('符合题意的是 <strong>' + correct.map(fmtText).join('、') + '</strong>。')
    };
  }

  function matchQuestion(skillId, promptHtml, pairs, opts) {
    opts = opts || {};
    var left = [], right = [], answer = {};
    pairs.forEach(function (p, i) {
      left.push({ id: 'l' + i, labelHtml: fmtText(p[0]) });
      right.push({ id: 'r' + i, labelHtml: fmtText(p[1]) });
      answer['l' + i] = 'r' + i;
    });
    return {
      id: U.uniqueId(skillId), skillId: skillId, type: 'match', typeLabel: opts.typeLabel || '连线配对',
      promptHtml: promptHtml, visualHtml: opts.visualHtml || '',
      hint: opts.hint || '先点左边一项，再点右边与它对应的一项。',
      left: left, right: U.shuffle(right), answer: answer,
      explanationHtml: opts.explanationHtml || pairs.map(function (p) { return fmtText(p[0]) + ' ↔ ' + fmtText(p[1]); }).join('；') + '。'
    };
  }

  function pointQuestion(skillId, promptHtml, answer, opts) {
    opts = opts || {};
    return {
      id: U.uniqueId(skillId), skillId: skillId, type: 'point', typeLabel: opts.typeLabel || '坐标打点',
      promptHtml: promptHtml,
      hint: opts.hint || '先看横坐标 x，再看纵坐标 y，点击对应的格点。',
      xMin: opts.xMin == null ? -5 : opts.xMin, xMax: opts.xMax == null ? 5 : opts.xMax,
      yMin: opts.yMin == null ? -5 : opts.yMin, yMax: opts.yMax == null ? 5 : opts.yMax,
      answer: { x: Number(answer[0] == null ? answer.x : answer[0]), y: Number(answer[1] == null ? answer.y : answer[1]) },
      marks: (opts.marks || []).map(function (m) {
        return { x: Number(m.x != null ? m.x : m[0]), y: Number(m.y != null ? m.y : m[1]), label: m.label || '', color: m.color || '#ef4444' };
      }),
      // 以原点为圆心的参考圆（如单位圆），半径以格为单位
      rings: (opts.rings || []).slice(0, 3),
      explanationHtml: opts.explanationHtml || ''
    };
  }

  function fracQuestion(skillId, promptHtml, numerator, denominator, opts) {
    opts = opts || {};
    return U.keypadQuestion(skillId, promptHtml, numerator + '/' + denominator, {
      numericValue: numerator / denominator, placeholder: '分子/分母，例如 3/4',
      hint: opts.hint || '用键盘先输入分子，再按 / 输入分母。',
      explanationHtml: opts.explanationHtml || ('答案是 <strong>' + numerator + '/' + denominator + '</strong>。'),
      visualHtml: opts.visualHtml || ''
    });
  }

  // 展示文本里的负号统一成数学负号「−」：JS 拼接出来的负数是键盘减号，和手写的「−」混用不好看。
  // 只处理文字字段；visualHtml 是 SVG（路径里全是负坐标）、answer/value 用于判分，都不能动。
  function fixMinus(text) { return typeof text === 'string' ? text.replace(/-(?=\d)/g, '−') : text; }
  function normalizeQuestion(q) {
    if (!q || typeof q !== 'object') return q;
    ['promptHtml', 'hint', 'explanationHtml', 'placeholder', 'zonePrompt', 'itemPrefix'].forEach(function (k) { q[k] = fixMinus(q[k]); });
    (q.options || []).forEach(function (o) { o.labelHtml = fixMinus(o.labelHtml); });
    (q.left || []).concat(q.right || []).forEach(function (o) { o.labelHtml = fixMinus(o.labelHtml); });
    (q.chips || []).forEach(function (c) { c.labelHtml = fixMinus(c.labelHtml); });
    return q;
  }
  function normalized(builder) { return function () { return normalizeQuestion(builder.apply(null, arguments)); }; }
  function normalizeLesson(lesson) {
    if (!lesson || typeof lesson !== 'object') return lesson;
    ['intro', 'formulaHtml', 'exampleTitle', 'tip'].forEach(function (k) { lesson[k] = fixMinus(lesson[k]); });
    if (Array.isArray(lesson.exampleSteps)) lesson.exampleSteps = lesson.exampleSteps.map(fixMinus);
    return lesson;
  }

  var helpers = {
    esc: U.escapeHtml, fmt: E.formatMath, int: int, pick: pick, shuffle: U.shuffle,
    svg: U.mathSvg,
    svgBox: function (inner, label, w, h) {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (w || 240) + ' ' + (h || 150) + '" role="img" aria-label="' + U.escapeHtml(label || '') + '" class="math-visual">' +
        '<rect x="1" y="1" width="' + ((w || 240) - 2) + '" height="' + ((h || 150) - 2) + '" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>' + inner + '</svg>';
    },
    choice: normalized(U.choiceQuestion), keypad: normalized(U.keypadQuestion), numLine: normalized(U.numberLineQuestion), steps: normalized(U.stepQuestion),
    sort: normalized(sortQuestion), bar: normalized(barQuestion), multi: normalized(multiQuestion), match: normalized(matchQuestion), point: normalized(pointQuestion), frac: normalized(fracQuestion),
    // 常用 SVG 片段：带标签的线段/点，供几何与函数题复用
    dot: function (x, y, color, label, dx, dy) {
      return '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="' + (color || '#ef4444') + '" stroke="#fff" stroke-width="1.5"/>' +
        (label ? '<text x="' + (x + (dx == null ? 7 : dx)) + '" y="' + (y + (dy == null ? -7 : dy)) + '" font-size="13" font-weight="700" fill="#0f172a">' + U.escapeHtml(label) + '</text>' : '');
    }
  };

  /* ====== registry ====== */
  function levelsMapFromDef(def) {
    var map = Object.create(null);
    (def.units || []).forEach(function (u) {
      map[u.id] = (u.levels || []).map(function (l, i) {
        var entry = {
          id: l.id, index: l.index || i + 1, title: l.title, icon: l.icon || (l.isBoss ? '🏆' : '📘'),
          isBoss: !!l.isBoss, skills: Array.isArray(l.skills) ? l.skills.slice() : [],
          questionCount: l.questionCount || (l.isBoss ? 6 : 4),
          lesson: l.lesson ? normalizeLesson(l.lesson) : null
        };
        if (l.playable === false) entry.playable = false;
        return entry;
      });
    });
    return map;
  }
  function applyToCurriculum(def) {
    var C = global.MathCurriculum;
    if (!C || typeof C.getUnitById !== 'function') return;
    var courseId = def.id;
    // 课程文件里带着完整关卡（含讲解），注册时顺手把该课程的地图关卡索引补全，省掉再拉一次 levels 文件
    if (typeof C.registerLevels === 'function' && typeof C.isLevelsReady === 'function' &&
        typeof C.getCourse === 'function' && C.getCourse(courseId) && !C.isLevelsReady(courseId)) {
      C.registerLevels(courseId, levelsMapFromDef(def));
    }
    (def.units || []).forEach(function (u) {
      var cu = C.getUnitById(u.id);
      if (!cu && Array.isArray(C.UNITS)) cu = C.UNITS.filter(function (item) { return item.id === u.id; })[0] || null;
      if (cu) {
        if (u.guidebook) cu.guidebook = u.guidebook.map(function (g) { return { title: fixMinus(g.title), body: fixMinus(g.body) }; });
        if (u.realm) cu.realm = u.realm;
        if (u.subtitle) cu.subtitle = fixMinus(u.subtitle);
      }
      (u.levels || []).forEach(function (l) {
        var cl = C.getLevelById(l.id);
        if (!cl && cu) cl = (cu.levels || []).filter(function (item) { return item.id === l.id; })[0] || null;
        if (cl && l.lesson) cl.lesson = normalizeLesson(l.lesson);
      });
    });
  }

  function register(id, def) {
    if (!def || typeof def !== 'object') throw new Error('MathContent.register requires a definition');
    var courseId = def.id || id;
    if (id && def.id && def.id !== id) throw new Error('Course id mismatch: ' + id + ' vs ' + def.id);
    def.id = courseId;
    defs[courseId] = def;
    E.registerGenerators(def.skills || {});
    applyToCurriculum(def);
    listeners.forEach(function (fn) { fn(def); });
    return def;
  }

  function flush(courseId, err) {
    var cbs = pending[courseId] || [];
    delete pending[courseId];
    cbs.forEach(function (fn) { fn(err || null, defs[courseId]); });
  }

  function load(courseId, cb) {
    cb = typeof cb === 'function' ? cb : function () {};
    if (defs[courseId]) { cb(null, defs[courseId]); return; }
    if (pending[courseId]) { pending[courseId].push(cb); return; }
    pending[courseId] = [cb];
    if (typeof document === 'undefined' || !document.createElement) { flush(courseId, new Error('loader unavailable')); return; }
    var script = document.createElement('script');
    script.src = 'js/content/' + courseId + '.js?v=' + (COURSE_STAMPS[courseId] || VERSION);
    script.async = true;
    script.onload = function () { flush(courseId, defs[courseId] ? null : new Error('course file did not register "' + courseId + '"')); };
    script.onerror = function () { flush(courseId, new Error('failed to load course "' + courseId + '"')); };
    (document.head || document.body).appendChild(script);
  }

  function flushLevels(courseId, err) {
    var cbs = pendingLevels[courseId] || [];
    delete pendingLevels[courseId];
    cbs.forEach(function (fn) { fn(err || null); });
  }

  function levelsReady(courseId) {
    var C = global.MathCurriculum;
    return !!(C && typeof C.isLevelsReady === 'function' && C.isLevelsReady(courseId));
  }

  function loadLevels(courseId, cb) {
    cb = typeof cb === 'function' ? cb : function () {};
    var C = global.MathCurriculum;
    if (!C || typeof C.getCourse !== 'function' || !C.getCourse(courseId)) {
      cb(new Error('unknown course "' + courseId + '"'));
      return;
    }
    if (levelsReady(courseId)) { cb(null); return; }
    if (pendingLevels[courseId]) { pendingLevels[courseId].push(cb); return; }
    pendingLevels[courseId] = [cb];
    if (typeof document === 'undefined' || !document.createElement) {
      flushLevels(courseId, new Error('loader unavailable'));
      return;
    }
    var script = document.createElement('script');
    script.src = 'js/content-levels/' + courseId + '.js?v=' + (LEVEL_STAMPS[courseId] || VERSION);
    script.async = true;
    script.onload = function () {
      flushLevels(courseId, levelsReady(courseId) ? null : new Error('levels file did not register "' + courseId + '"'));
    };
    script.onerror = function () { flushLevels(courseId, new Error('failed to load levels "' + courseId + '"')); };
    (document.head || document.body).appendChild(script);
  }

  global.MathQuestHelpers = helpers;
  global.MathContent = {
    VERSION: VERSION,
    register: register,
    load: load,
    loadLevels: loadLevels,
    get: function (id) { return defs[id] || null; },
    isLoaded: function (id) { return !!defs[id]; },
    onReady: function (fn) { listeners.push(fn); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
