'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const MATH_JS = path.join(ROOT, 'static', 'math', 'js');
const MODULE_SRC = fs.readFileSync(path.join(MATH_JS, 'industry-paths.js'), 'utf8');
const INDEX_SRC = fs.readFileSync(path.join(MATH_JS, 'content-index.js'), 'utf8');
const LEVELS_DIR = path.join(MATH_JS, 'content-levels');

function loadIndexSource(src) {
  const windowObj = {};
  const ctx = vm.createContext({ window: windowObj });
  vm.runInContext(src, ctx, { filename: 'content-index.js' });
  return windowObj.MathContentIndex;
}

const REAL_INDEX = loadIndexSource(INDEX_SRC);

let FULL_INDEX_CACHE = null;

function buildFullIndex() {
  if (FULL_INDEX_CACHE) return FULL_INDEX_CACHE;
  const maps = {};
  const windowObj = {
    MathContentLevels: {
      register(courseId, map) { maps[courseId] = map; }
    }
  };
  const ctx = vm.createContext({ window: windowObj });
  const files = fs.readdirSync(LEVELS_DIR).filter((f) => f.endsWith('.js')).sort();
  files.forEach((f) => {
    const src = fs.readFileSync(path.join(LEVELS_DIR, f), 'utf8');
    vm.runInContext(src, ctx, { filename: f });
  });

  const full = JSON.parse(JSON.stringify(REAL_INDEX));
  full.courses.forEach((c) => {
    const courseMap = maps[c.id] || {};
    c.units.forEach((u) => {
      const list = courseMap[u.id] ? Array.from(courseMap[u.id]) : [];
      u.levels = list.map((l) => ({ id: l.id, title: l.title, index: l.index, isBoss: !!l.isBoss }));
    });
  });
  FULL_INDEX_CACHE = full;
  return full;
}

function createLocalStorage(options) {
  const opts = options || {};
  const store = {};
  const calls = { get: [], set: [], remove: [] };
  return {
    calls,
    store,
    getItem(key) {
      calls.get.push(key);
      if (opts.throwGet) throw new Error('SecurityError');
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key, value) {
      calls.set.push({ key, value });
      if (opts.throwSet) {
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      store[key] = String(value);
    },
    removeItem(key) {
      calls.remove.push(key);
      delete store[key];
    }
  };
}

function createMathStorage(completed) {
  const state = { completed: completed || {} };
  const calls = { get: 0, save: 0, setSetting: 0, completeLevel: 0, loseHeart: 0 };
  return {
    state,
    calls,
    get() { calls.get++; return state; },
    save() { calls.save++; },
    setSetting(k, v) { calls.setSetting++; state.lastSetting = [k, v]; },
    completeLevel() { calls.completeLevel++; },
    loseHeart() { calls.loseHeart++; }
  };
}

function loadEnv(opts) {
  const options = opts || {};
  const windowObj = {};
  const timers = [];
  let timerSeq = 0;
  const sandbox = {
    console: options.console || { warn() {}, log() {}, error() {} },
    setTimeout(fn, ms) {
      if (options.runTimers) { fn(); return ++timerSeq; }
      const id = ++timerSeq;
      timers.push({ id, fn, ms, cleared: false });
      return id;
    },
    clearTimeout(id) {
      for (let i = 0; i < timers.length; i++) {
        if (timers[i].id === id) timers[i].cleared = true;
      }
    },
    __random: options.random || function () { return 0.5; }
  };
  if (options.document !== undefined) sandbox.document = options.document;
  sandbox.window = windowObj;
  if (options.fetch !== undefined) {
    sandbox.fetch = options.fetch;
    windowObj.fetch = options.fetch;
  }
  if (options.AbortController !== undefined) {
    sandbox.AbortController = options.AbortController;
    windowObj.AbortController = options.AbortController;
  }
  if (options.TextDecoder !== undefined) {
    sandbox.TextDecoder = options.TextDecoder;
    windowObj.TextDecoder = options.TextDecoder;
  } else {
    sandbox.TextDecoder = TextDecoder;
    windowObj.TextDecoder = TextDecoder;
  }
  if (options.confirm !== undefined) {
    sandbox.confirm = options.confirm;
    windowObj.confirm = options.confirm;
  }
  const ctx = vm.createContext(sandbox);
  vm.runInContext('Math.random = function () { return __random(); };', ctx);

  windowObj.console = sandbox.console;
  if (options.index !== false) windowObj.MathContentIndex = options.index || REAL_INDEX;
  if (options.localStorage !== undefined) windowObj.localStorage = options.localStorage;
  if (options.MathStorage !== undefined) windowObj.MathStorage = options.MathStorage;
  if (options.MathCurriculum !== undefined) windowObj.MathCurriculum = options.MathCurriculum;
  if (options.MathAppBridge !== undefined) windowObj.MathAppBridge = options.MathAppBridge;
  if (options.MathTutor !== undefined) windowObj.MathTutor = options.MathTutor;

  vm.runInContext(MODULE_SRC, ctx, { filename: 'industry-paths.js' });

  return {
    paths: windowObj.MathIndustryPaths,
    windowObj,
    ctx,
    sandbox,
    timers
  };
}

function makeElement(tag) {
  const listeners = new Map();
  const el = {
    tagName: tag || 'div',
    id: '',
    className: '',
    hidden: false,
    open: false,
    style: {},
    dataset: {},
    innerHTML: '',
    textContent: '',
    scrollTop: 0,
    children: [],
    classList: {
      _set: new Set(),
      add(c) { this._set.add(c); },
      remove(c) { this._set.delete(c); },
      contains(c) { return this._set.has(c); }
    },
    _listeners: listeners,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, ev) {
      const event = ev || { target: el };
      (listeners.get(type) || []).slice().forEach((fn) => fn(event));
    },
    appendChild(child) {
      el.children.push(child);
      child.parentNode = el;
      if (child.id && el._registry) el._registry.set(child.id, child);
      return child;
    },
    removeChild(child) {
      el.children = el.children.filter((c) => c !== child);
      return child;
    },
    insertAdjacentElement(pos, child) {
      child.parentNode = el;
      if (child.id && el._registry) el._registry.set(child.id, child);
      return child;
    },
    setAttribute(k, v) { el['__attr_' + k] = String(v); },
    getAttribute(k) { return el['__attr_' + k] != null ? el['__attr_' + k] : null; },
    closest(sel) { return typeof el._closest === 'function' ? el._closest(sel) : null; },
    querySelector(sel) {
      if (typeof el._query === 'function') {
        const found = el._query(sel);
        if (found !== undefined) return found;
      }
      return null;
    },
    querySelectorAll() { return []; },
    contains(target) { return typeof el._contains === 'function' ? el._contains(target) : target === el; },
    focus() { el.focused = true; },
    click() { el.clicked = (el.clicked || 0) + 1; },
    scrollIntoView() { el.scrolled = (el.scrolled || 0) + 1; }
  };
  return el;
}

function createDom() {
  const registry = new Map();
  const docListeners = new Map();
  const body = makeElement('body');
  body._registry = registry;

  const document = {
    readyState: 'complete',
    body,
    _registry: registry,
    _selectors: new Map(),
    createElement(tag) {
      const el = makeElement(tag);
      el._registry = registry;
      return el;
    },
    getElementById(id) { return registry.get(id) || null; },
    querySelector(sel) { return document._selectors.get(sel) || null; },
    querySelectorAll() { return []; },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    dispatch(type, ev) {
      (docListeners.get(type) || []).slice().forEach((fn) => fn(ev || {}));
    }
  };

  const entry = makeElement('details');
  entry.id = 'industry-paths-entry';
  entry._registry = registry;
  registry.set(entry.id, entry);

  const bodyHost = makeElement('div');
  bodyHost.id = 'industry-paths-body';
  bodyHost._registry = registry;
  bodyHost._contains = function () { return true; };
  registry.set(bodyHost.id, bodyHost);

  const toastEl = makeElement('div');
  toastEl.id = 'toast';
  toastEl.hidden = true;
  registry.set(toastEl.id, toastEl);

  const noteEl = makeElement('p');
  noteEl.id = 'ind-route-note';
  registry.set(noteEl.id, noteEl);

  return { document, registry, entry, bodyHost, toastEl, noteEl, body };
}

function patchSheet(dom) {
  const modal = dom.registry.get('industry-paths-modal');
  assert.ok(modal, 'modal should be created during init');
  const title = makeElement('h4');
  const sub = makeElement('p');
  const body = makeElement('div');
  const foot = makeElement('div');
  const close = makeElement('button');
  const focusBtn = makeElement('button');
  foot._query = (sel) => (sel === '.ind-btn:not(:disabled)' ? focusBtn : undefined);
  modal._query = (sel) => {
    if (sel === '.ind-sheet-title') return title;
    if (sel === '.ind-sheet-sub') return sub;
    if (sel === '.ind-sheet-body') return body;
    if (sel === '.ind-sheet-foot') return foot;
    if (sel === '.ind-sheet-close') return close;
    return undefined;
  };
  return { modal, title, sub, body, foot, close, focusBtn };
}

function actionEvent(attrs) {
  const el = {
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? String(attrs[name]) : null;
    }
  };
  return {
    target: {
      closest(sel) { return sel === '[data-ind-action]' ? el : null; }
    }
  };
}

function visibleNodeList(P, industry, map) {
  const itemMap = map || P._debug.buildIndexMap();
  return industry.nodes.filter((n) => {
    const item = itemMap[n.unitId];
    if (!item || item.courseId !== n.courseId) return false;
    if (item.hasLevels) return Array.from(item.levels).indexOf(n.primaryLevelId) !== -1;
    return item.levelCount > 0 || Array.from(item.levelTitles).length > 0;
  });
}

function visibleCounts(P) {
  const map = P._debug.buildIndexMap();
  return Array.from(P.industries).map((ind) => visibleNodeList(P, ind, map).length);
}

function countOccurrences(text, needle) {
  if (!text) return 0;
  let count = 0;
  let idx = 0;
  while ((idx = text.indexOf(needle, idx)) !== -1) {
    count++;
    idx += needle.length;
  }
  return count;
}

function findIndustryById(P, id) {
  for (let i = 0; i < P.industries.length; i++) {
    if (P.industries[i].id === id) return P.industries[i];
  }
  return null;
}

function findNodeByUnitId(P, industryId, unitId) {
  const ind = findIndustryById(P, industryId);
  const list = visibleNodeList(P, ind);
  for (let i = 0; i < list.length; i++) {
    if (list[i].unitId === unitId) return list[i];
  }
  return null;
}

/* ---------------- A. 全量索引 + 精简索引双格式 ---------------- */

test('A1 精简真实 content-index：buildIndexMap 字段、validate 与可见数量', () => {
  const P = loadEnv({ index: REAL_INDEX }).paths;
  const map = P._debug.buildIndexMap();
  assert.ok(map);

  let unitCount = 0;
  REAL_INDEX.courses.forEach((c) => {
    c.units.forEach((u) => {
      unitCount++;
      const item = map[u.id];
      assert.ok(item, 'missing unit ' + u.id);
      assert.equal(item.courseId, c.id);
      assert.equal(item.hasLevels, false);
      assert.equal(item.levelCount, u.levelCount);
      assert.deepEqual(Array.from(item.levelTitles), Array.from(u.levelTitles));
      assert.equal(Array.from(item.levels).length, 0);
    });
  });
  assert.equal(unitCount, Object.keys(map).length);
  assert.ok(unitCount > 0);

  const res = P._debug.validate();
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  assert.deepEqual(JSON.parse(JSON.stringify(res)), {
    ok: true,
    errors: [],
    industries: 6,
    nodes: 56,
    quiz: 36
  });
  assert.deepEqual(visibleCounts(P), [11, 10, 10, 9, 8, 8]);
});

test('A2 全量索引：走 u.levels 分支，节点可见性与主关卡在双格式下一致', () => {
  const fullIndex = buildFullIndex();
  const slimP = loadEnv({ index: REAL_INDEX }).paths;
  const fullP = loadEnv({ index: fullIndex }).paths;
  const slimMap = slimP._debug.buildIndexMap();
  const fullMap = fullP._debug.buildIndexMap();

  let fullUnitCount = 0;
  fullIndex.courses.forEach((c) => {
    c.units.forEach((u) => {
      fullUnitCount++;
      assert.ok(Array.isArray(u.levels) && u.levels.length > 0, 'unit lacks levels: ' + u.id);
      const item = fullMap[u.id];
      assert.ok(item, 'missing full unit ' + u.id);
      assert.equal(item.courseId, c.id);
      assert.equal(item.hasLevels, true);
      assert.deepEqual(Array.from(item.levels), u.levels.map((l) => l.id));
      assert.equal(item.levelCount, u.levelCount);
      assert.deepEqual(Array.from(item.levelTitles), Array.from(u.levelTitles));
    });
  });
  assert.equal(fullUnitCount, Object.keys(fullMap).length);
  assert.ok(fullUnitCount > 0);

  const res = fullP._debug.validate();
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  assert.equal(res.industries, 6);
  assert.equal(res.nodes, 56);
  assert.equal(res.quiz, 36);
  assert.deepEqual(visibleCounts(fullP), [11, 10, 10, 9, 8, 8]);

  fullP.industries.forEach((ind) => {
    const slimInd = findIndustryById(slimP, ind.id);
    const slimVisible = visibleNodeList(slimP, slimInd, slimMap);
    const fullVisible = visibleNodeList(fullP, ind, fullMap);
    assert.deepEqual(Array.from(fullVisible).map((n) => n.unitId), Array.from(slimVisible).map((n) => n.unitId), ind.id);
    fullVisible.forEach((n) => {
      const item = fullMap[n.unitId];
      assert.ok(Array.from(item.levels).indexOf(n.primaryLevelId) !== -1, ind.id + '/' + n.unitId + ' primaryLevelId missing in levels');
      assert.ok(n.primaryLevelId, 'primaryLevelId should exist');
    });
  });

  // 逐个节点比较可见节点集合（同一行业/节点判定一致）
  fullP.industries.forEach((ind) => {
    const slimInd = findIndustryById(slimP, ind.id);
    ind.nodes.forEach((n) => {
      const inFull = visibleNodeList(fullP, ind, fullMap).some((x) => x.unitId === n.unitId);
      const inSlim = visibleNodeList(slimP, slimInd, slimMap).some((x) => x.unitId === n.unitId);
      assert.equal(inFull, inSlim, ind.id + '/' + n.unitId);
    });
  });
});

/* ---------------- B. 27 种定级门槛与 skippedFor ---------------- */

test('B1 27 种 basic/core/extend 组合的 levelFromScore 规则', () => {
  const P = loadEnv({ index: REAL_INDEX }).paths;
  for (let b = 0; b <= 2; b++) {
    for (let c = 0; c <= 2; c++) {
      for (let e = 0; e <= 2; e++) {
        const score = { basic: b, core: c, extend: e };
        let expected;
        if (b === 2 && c === 2 && e >= 1) expected = 'extend';
        else if (b === 2) expected = 'core';
        else expected = 'basic';
        assert.equal(P._debug.levelFromScore(score), expected, JSON.stringify(score));
      }
    }
  }
});

test('B2 skippedFor 在真实精简索引下的具体 unitId 列表与数量', () => {
  const P = loadEnv({ index: REAL_INDEX }).paths;
  const map = P._debug.buildIndexMap();
  const expected = {
    engineering: {
      basic: ['g6_u3', 'g6_u8', 'g6_u4', 'g6_u7'],
      core: ['bgeo_u7', 'trig_u1', 'alg1_u4', 'hgeo_u4']
    },
    software_ai: {
      basic: ['g7_u7', 'alg1_u6', 'alg1_u8'],
      core: ['alg2_u8', 'adv_u14', 'adv_u10', 'adv_u12']
    },
    finance: {
      basic: ['g6_u5', 'prealg_u8', 'g7_u8'],
      core: ['alg1_u13', 'alg2_u11', 'alg2_u8', 'g8_u10']
    },
    product_ops: {
      basic: ['g6_u3', 'g6_u6', 'g4_u13'],
      core: ['alg1_u7', 'g7_u9', 'g8_u10']
    },
    medical_research: {
      basic: ['g6_u5', 'prealg_u11', 'g7_u10'],
      core: ['g8_u10', 'alg2_u7', 'adv_u12']
    },
    general_life: {
      basic: ['prealg_u4', 'prealg_u3', 'g4_u13'],
      core: ['alg1_u13', 'g8_u10', 'adv_u12']
    }
  };

  Object.keys(expected).forEach((industryId) => {
    const ind = findIndustryById(P, industryId);
    assert.ok(ind, 'missing industry ' + industryId);
    const basicList = expected[industryId].basic;
    const coreList = expected[industryId].core;
    const extendList = basicList.concat(coreList);

    assert.deepEqual(Array.from(P._debug.skippedFor(ind, 'basic', map)), []);
    assert.deepEqual(Array.from(P._debug.skippedFor(ind, 'core', map)), basicList);
    assert.deepEqual(Array.from(P._debug.skippedFor(ind, 'extend', map)), extendList);
    assert.equal(Array.from(P._debug.skippedFor(ind, 'core', map)).length, basicList.length);
    assert.equal(Array.from(P._debug.skippedFor(ind, 'extend', map)).length, basicList.length + coreList.length);
  });
});

/* ---------------- C. 洗牌映射 ---------------- */

test('C1 确定性 Math.random 下 shuffleQuizItem 的 order/options/answer 映射准确', () => {
  const P = loadEnv({
    index: REAL_INDEX,
    random: function () { return 0; }
  }).paths;
  const orig = { options: ['A', 'B', 'C', 'D'], answer: 2 };
  const snapshot = JSON.stringify(orig);
  const res = P._debug.shuffleQuizItem(orig);
  assert.deepEqual(Array.from(res.order), [1, 2, 3, 0]);
  assert.deepEqual(Array.from(res.options), ['B', 'C', 'D', 'A']);
  assert.equal(res.answer, 1);
  assert.equal(res.options[res.answer], orig.options[orig.answer]);
  res.options.forEach((opt, i) => {
    assert.equal(opt, orig.options[res.order[i]]);
  });
  assert.equal(res.answer, res.order.indexOf(orig.answer));
  assert.equal(JSON.stringify(orig), snapshot, 'original item should not be mutated');

  const P2 = loadEnv({
    index: REAL_INDEX,
    random: function () { return 0.999999; }
  }).paths;
  const res2 = P2._debug.shuffleQuizItem({ options: ['A', 'B', 'C'], answer: 0 });
  assert.deepEqual(Array.from(res2.order), [0, 1, 2]);
  assert.deepEqual(Array.from(res2.options), ['A', 'B', 'C']);
  assert.equal(res2.answer, 0);
});

test('C2 全部 36 道定级测题多轮洗牌：排列合法、多重集合不变、正确项唯一', () => {
  let seed = 123456789;
  const lcg = function () {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const P = loadEnv({ index: REAL_INDEX, random: lcg }).paths;
  const quiz = [];
  P.industries.forEach((ind) => {
    ind.quiz.forEach((q) => quiz.push({ industryId: ind.id, q }));
  });
  assert.equal(quiz.length, 36);

  quiz.forEach((entry) => {
    const orig = entry.q;
    const origOptions = Array.from(orig.options);
    const origAnswerText = origOptions[orig.answer];
    assert.equal(origOptions.filter((o) => o === origAnswerText).length, 1, 'fixture answer not unique: ' + entry.industryId);
    const snapshot = JSON.stringify(orig);

    for (let round = 0; round < 30; round++) {
      const res = P._debug.shuffleQuizItem(orig);
      const order = Array.from(res.order);
      const options = Array.from(res.options);

      assert.equal(order.length, origOptions.length);
      const sortedOrder = order.slice().sort((a, b) => a - b);
      assert.deepEqual(sortedOrder, origOptions.map((_, i) => i), 'order must be a permutation');
      assert.equal(options.length, origOptions.length);
      assert.deepEqual(options.slice().sort(), origOptions.slice().sort(), 'option multiset must be conserved');
      options.forEach((opt, i) => {
        assert.equal(opt, origOptions[order[i]]);
      });
      assert.equal(res.answer, order.indexOf(orig.answer));
      assert.equal(options[res.answer], origAnswerText);
      assert.equal(options.filter((o) => o === origAnswerText).length, 1, 'answer must be unique');
      assert.ok(res.answer >= 0 && res.answer < options.length);
    }
    assert.equal(JSON.stringify(orig), snapshot, 'shuffle must not mutate original quiz item');
  });
});

/* ---------------- D. 存储配额异常与损坏读取兜底 ---------------- */

test('D1 localStorage.setItem 抛出 QuotaExceededError：persist 失败但内存状态仍更新', () => {
  const ls = createLocalStorage({ throwSet: true });
  const P = loadEnv({ index: REAL_INDEX, localStorage: ls }).paths;

  assert.equal(P._debug.persist(), false);
  assert.equal(P._debug.lastPersistOk(), false);

  let thrown = null;
  try {
    const now = P._debug.toggleMastered('engineering', 'g6_u3');
    assert.equal(now, true);
  } catch (e) { thrown = e; }
  assert.equal(thrown, null, 'toggleMastered must not throw on quota failure');
  assert.equal(P._debug.lastPersistOk(), false);
  assert.ok(Array.from(P._debug.getState().paths.engineering.mastered).indexOf('g6_u3') !== -1);

  let resetResult = null;
  let resetThrown = null;
  try {
    resetResult = P._debug.resetIndustry('engineering');
  } catch (e) { resetThrown = e; }
  assert.equal(resetThrown, null, 'resetIndustry must not throw on quota failure');
  assert.equal(resetResult, false);
  assert.deepEqual(Array.from(P._debug.getState().paths.engineering.mastered), []);
  assert.equal(P._debug.lastPersistOk(), false);
});

test('D2 localStorage 不可用时 persist 失败但内存可用', () => {
  const P = loadEnv({ index: REAL_INDEX }).paths;
  assert.equal(P._debug.persist(), false);
  assert.equal(P._debug.lastPersistOk(), false);
  assert.equal(P._debug.toggleMastered('engineering', 'g6_u8'), true);
  assert.ok(Array.from(P._debug.getState().paths.engineering.mastered).indexOf('g6_u8') !== -1);
  assert.equal(P._debug.resetIndustry('engineering'), false);
});

test('D3 读取兜底：getItem 抛错 / 非法 JSON / 非法内容均不崩溃并规范化', () => {
  const throwP = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage({ throwGet: true })
  }).paths;
  assert.equal(throwP._debug.getState().version, 1);
  assert.equal(throwP._debug.getState().activeIndustry, null);
  assert.equal(throwP._debug.validate().ok, true);

  const lsBadJson = createLocalStorage();
  lsBadJson.store.mq_industry_paths_v1 = '{not valid json';
  const badJsonP = loadEnv({ index: REAL_INDEX, localStorage: lsBadJson }).paths;
  assert.equal(badJsonP._debug.getState().activeIndustry, null);
  assert.equal(badJsonP._debug.validate().ok, true);

  const dirty = {
    version: 99,
    activeIndustry: 'unknown_industry',
    paths: {
      unknown_industry: { placementLevel: 'core', mastered: ['whatever'] },
      engineering: {
        placementLevel: 'super',
        placementScore: { basic: 9, core: -3, extend: 'abc' },
        testedAt: 12345,
        mastered: ['g6_u3', 'bogus', 42, 'g6_u3', 'g6_u8'],
        skipped: ['g6_u4', 'nope', null, 'g6_u4']
      },
      finance: {
        placementLevel: 'core',
        placementScore: { basic: 2, core: 2, extend: 9 },
        testedAt: '2026-12-24',
        mastered: 'not-array',
        skipped: { bad: true }
      }
    }
  };
  const lsDirty = createLocalStorage();
  lsDirty.store.mq_industry_paths_v1 = JSON.stringify(dirty);
  const dirtyP = loadEnv({ index: REAL_INDEX, localStorage: lsDirty }).paths;
  const st = dirtyP._debug.getState();

  assert.equal(st.activeIndustry, null);
  assert.equal(st.paths.unknown_industry, undefined);
  assert.ok(st.paths.engineering);
  assert.equal(st.paths.engineering.placementLevel, null);
  assert.deepEqual(JSON.parse(JSON.stringify(st.paths.engineering.placementScore)), {
    basic: 2,
    core: 0,
    extend: 0
  });
  assert.equal(st.paths.engineering.testedAt, null);
  assert.deepEqual(Array.from(st.paths.engineering.mastered), ['g6_u3', 'g6_u8']);
  assert.deepEqual(Array.from(st.paths.engineering.skipped), ['g6_u4']);
  assert.equal(st.paths.finance.placementLevel, 'core');
  assert.deepEqual(JSON.parse(JSON.stringify(st.paths.finance.placementScore)), {
    basic: 2,
    core: 2,
    extend: 2
  });
  assert.equal(st.paths.finance.testedAt, '2026-12-24');
  assert.deepEqual(Array.from(st.paths.finance.mastered), []);
  assert.deepEqual(Array.from(st.paths.finance.skipped), []);

  const normNull = JSON.parse(JSON.stringify(dirtyP._debug.normalizeState(null)));
  assert.deepEqual(normNull, { version: 1, activeIndustry: null, customPaths: [], paths: {} });
  const normBad = JSON.parse(JSON.stringify(dirtyP._debug.normalizeState('bad')));
  assert.deepEqual(normBad, { version: 1, activeIndustry: null, customPaths: [], paths: {} });
  const normActive = dirtyP._debug.normalizeState({ activeIndustry: 'finance', paths: {} });
  assert.equal(normActive.activeIndustry, 'finance');
});

test('D4 UI 提示：配额失败时掌握下一课与重置行业显示本地存储不可用', () => {
  const ls = createLocalStorage({ throwSet: true });
  const ms = createMathStorage({});
  const toasts = [];
  const dom = createDom();
  const env = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: ms,
    document: dom.document,
    MathAppBridge: { showToast(msg) { toasts.push(msg); } }
  });
  const P = env.paths;
  patchSheet(dom);
  P.open('engineering');

  // 重置行业失败提示
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'reset-path' }));
  assert.ok(dom.noteEl.textContent.indexOf('本地存储不可用') !== -1, dom.noteEl.textContent);
  assert.ok(toasts.some((t) => t.indexOf('已临时重置（本地存储写入失败）') !== -1));

  // 自检后标记掌握：状态提示带「刷新后将丢失」
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-node', 'data-unit': 'g6_u3' }));
  const sheet = patchSheet(dom);
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'selfcheck-answer', 'data-unit': 'g6_u3', 'data-choice': '1' }));
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'mastered-next', 'data-unit': 'g6_u3' }));
  assert.ok(sheet.foot.innerHTML.indexOf('本地存储不可用，刷新后将丢失') !== -1, sheet.foot.innerHTML);
  assert.ok(sheet.foot.innerHTML.indexOf('ind-sheet-status') !== -1);
  assert.equal(P._debug.lastPersistOk(), false);
  assert.ok(Array.from(P._debug.getState().paths.engineering.mastered).indexOf('g6_u3') !== -1);
});

/* ---------------- E. jumpSeq 取消竞态 ---------------- */

function makeJumpStubs() {
  const callbacks = [];
  const levels = {
    g6_u3_l1: { id: 'g6_u3_l1', title: '比的意义' }
  };
  let ready = false;
  const curriculum = {
    calls: { isCourseReady: 0, ensureCourse: [] },
    setReady(v) { ready = v; },
    getLevelById(id) { return levels[id] || null; },
    getUnitById() { return null; },
    getUnitByLevelId() { return null; },
    getCourse(id) { return { id: id, title: id === 'g6' ? '六年级' : id }; },
    isCourseReady() { curriculum.calls.isCourseReady++; return ready; },
    ensureCourse(courseId, cb) {
      curriculum.calls.ensureCourse.push(courseId);
      callbacks.push(cb);
    }
  };
  return { curriculum, callbacks };
}

test('E1 jumpSeq 取消：cancelPendingJump / return-plan / return-dismiss 使旧回调静默失效', () => {
  const dom = createDom();
  const ms = createMathStorage({});
  const toasts = [];
  const { curriculum, callbacks } = makeJumpStubs();

  const navBtn = makeElement('button');
  const chip = makeElement('button');
  const tabMap = makeElement('div');
  const advancedEntry = makeElement('details');
  dom.registry.set('tab-map', tabMap);
  dom.registry.set('advanced-explore-entry', advancedEntry);
  dom.document._selectors.set('.nav-item[data-target="map"]', navBtn);
  dom.document._selectors.set('#course-rail .course-chip[data-course="g6"]', chip);

  const P = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    MathStorage: ms,
    MathCurriculum: curriculum,
    MathAppBridge: { showToast(msg) { toasts.push(msg); } },
    document: dom.document
  }).paths;
  P.open('engineering');
  const toastsBefore = toasts.length;

  // 1) 挂起后 cancelPendingJump
  P._debug.jumpToLevel('g6_u3_l1', 'g6_u3', 'g6');
  assert.equal(callbacks.length, 1);
  assert.equal(toasts.length, toastsBefore + 1);
  assert.ok(toasts[toasts.length - 1].indexOf('正在加载课程内容') !== -1);
  const afterJumpToastCount = toasts.length;

  P._debug.cancelPendingJump();
  callbacks[0]();
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(navBtn.clicked || 0, 0);
  assert.equal(chip.clicked || 0, 0);
  assert.equal(tabMap.classList.contains('active'), false);
  assert.equal(toasts.length, afterJumpToastCount, 'cancelled callback must not toast');

  // 2) 通过返回条 return-plan 取消
  P._debug.jumpToLevel('g6_u3_l1', 'g6_u3', 'g6');
  assert.equal(callbacks.length, 2);
  const bar = dom.registry.get('ind-return-bar');
  assert.ok(bar, 'return bar should exist');
  const toastAfterSecondJump = toasts.length;
  bar.dispatch('click', actionEvent({ 'data-ind-action': 'return-plan' }));
  assert.equal(bar.hidden, true);
  callbacks[1]();
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(navBtn.clicked || 0, 0);
  assert.equal(chip.clicked || 0, 0);
  assert.equal(toasts.length, toastAfterSecondJump, 'return-plan cancelled callback must not toast');

  // 3) 通过返回条 return-dismiss 取消
  P._debug.jumpToLevel('g6_u3_l1', 'g6_u3', 'g6');
  assert.equal(callbacks.length, 3);
  bar.dispatch('click', actionEvent({ 'data-ind-action': 'return-dismiss' }));
  assert.equal(bar.hidden, true);
  const toastBeforeDismissCb = toasts.length;
  callbacks[2]();
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(navBtn.clicked || 0, 0);
  assert.equal(chip.clicked || 0, 0);
  assert.equal(toasts.length, toastBeforeDismissCb, 'return-dismiss cancelled callback must not toast');
});

test('E2 jumpSeq 取消：新一次 jumpToLevel 作废旧回调，最新回调可正常 proceed', () => {
  const dom = createDom();
  const ms = createMathStorage({});
  const toasts = [];
  const { curriculum, callbacks } = makeJumpStubs();

  const navBtn = makeElement('button');
  const chip = makeElement('button');
  const tabMap = makeElement('div');
  dom.registry.set('tab-map', tabMap);
  dom.document._selectors.set('.nav-item[data-target="map"]', navBtn);
  dom.document._selectors.set('#course-rail .course-chip[data-course="g6"]', chip);

  const P = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    MathStorage: ms,
    MathCurriculum: curriculum,
    MathAppBridge: { showToast(msg) { toasts.push(msg); } },
    document: dom.document
  }).paths;
  P.open('engineering');

  P._debug.jumpToLevel('g6_u3_l1', 'g6_u3', 'g6');
  assert.equal(callbacks.length, 1);
  const toastsAfterFirst = toasts.length;
  P._debug.jumpToLevel('g6_u3_l1', 'g6_u3', 'g6');
  assert.equal(callbacks.length, 2);

  // 旧回调即使课程已 ready 也必须静默失效
  curriculum.setReady(true);
  callbacks[0]();
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(navBtn.clicked || 0, 0);
  assert.equal(chip.clicked || 0, 0);
  assert.equal(toasts.length, toastsAfterFirst + 1, 'second jump should only add its loading toast');

  // 最新回调正常 proceed
  callbacks[1]();
  assert.equal(ms.calls.setSetting, 1);
  assert.equal(ms.state.lastSetting[0], 'mapCourse');
  assert.equal(ms.state.lastSetting[1], 'g6');
  assert.equal(navBtn.clicked || 0, 1);
  assert.equal(chip.clicked || 0, 1);
});

test('E3 jumpToLevel 关闭弹层自增令牌但不会自取消', () => {
  const dom = createDom();
  const ms = createMathStorage({});
  const { curriculum, callbacks } = makeJumpStubs();
  const navBtn = makeElement('button');
  const chip = makeElement('button');
  const tabMap = makeElement('div');
  tabMap.classList.add('active');
  dom.registry.set('tab-map', tabMap);
  dom.document._selectors.set('.nav-item[data-target="map"]', navBtn);
  dom.document._selectors.set('#course-rail .course-chip[data-course="g6"]', chip);

  const P = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    MathStorage: ms,
    MathCurriculum: curriculum,
    MathAppBridge: { showToast() {} },
    document: dom.document
  }).paths;
  patchSheet(dom);
  P.open('engineering');
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-node', 'data-unit': 'g6_u3' }));
  const sheet = patchSheet(dom);
  // 先打开弹层，再触发跳关；closeModal 会递增 jumpSeq，但随后应获取新 seq 而不自取消
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'jump-level', 'data-unit': 'g6_u3' }));
  assert.equal(sheet.modal.hidden, true);
  assert.equal(callbacks.length, 1);
  curriculum.setReady(true);
  callbacks[0]();
  assert.equal(ms.calls.setSetting, 1);
  assert.equal(chip.clicked || 0, 1);
  assert.equal(navBtn.clicked || 0, 0, 'tab already active so nav should not be clicked');
});

/* ---------------- F. 自检数据与只读联动 ---------------- */

test('F1 全部 56 个节点 selfCheck 合法且质量约束成立', () => {
  const P = loadEnv({ index: REAL_INDEX }).paths;
  const quizPrompts = new Set();
  const answerIndexes = new Set();
  let nodeCount = 0;

  P.industries.forEach((ind) => {
    assert.equal(ind.quiz.length, 6);
    ind.quiz.forEach((q) => quizPrompts.add(q.prompt));
    ind.nodes.forEach((n) => {
      nodeCount++;
      const sc = n.selfCheck;
      assert.ok(sc && typeof sc === 'object', ind.id + '/' + n.unitId + ' selfCheck missing');
      assert.equal(typeof sc.prompt, 'string');
      assert.ok(sc.prompt.trim().length > 0, ind.id + '/' + n.unitId + ' prompt empty');
      assert.equal(typeof sc.explain, 'string');
      assert.ok(sc.explain.trim().length > 0, ind.id + '/' + n.unitId + ' explain empty');
      assert.ok(Array.isArray(sc.options), ind.id + '/' + n.unitId + ' options not array');
      assert.ok(sc.options.length >= 2 && sc.options.length <= 4, ind.id + '/' + n.unitId + ' options length');
      const uniqueOpts = new Set();
      sc.options.forEach((opt) => {
        assert.equal(typeof opt, 'string');
        assert.ok(opt.trim().length > 0, ind.id + '/' + n.unitId + ' empty option');
        uniqueOpts.add(opt);
      });
      assert.equal(uniqueOpts.size, sc.options.length, ind.id + '/' + n.unitId + ' duplicate options');
      assert.equal(typeof sc.answer, 'number');
      assert.ok(Number.isInteger(sc.answer), ind.id + '/' + n.unitId + ' answer not int');
      assert.ok(sc.answer >= 0 && sc.answer < sc.options.length, ind.id + '/' + n.unitId + ' answer out of range');
      assert.equal(quizPrompts.has(sc.prompt), false, ind.id + '/' + n.unitId + ' duplicates placement quiz prompt');
      answerIndexes.add(sc.answer);
    });
  });

  assert.equal(nodeCount, 56);
  assert.ok(answerIndexes.size > 1, 'answer indices must not all be fixed');
  assert.equal(answerIndexes.has(0), true);
  assert.equal(answerIndexes.has(1), true);

  const res = P._debug.validate();
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  assert.equal(res.nodes, 56);
});

test('F2 篡改 selfCheck 后 validateData 给出带行业/unitId 的错误定位', () => {
  const P = loadEnv({ index: REAL_INDEX }).paths;
  const node = P.industries[0].nodes[0];
  assert.equal(P.industries[0].id, 'engineering');
  assert.equal(node.unitId, 'g6_u3');
  const backup = node.selfCheck;

  const expectInvalid = (mutate, errText) => {
    node.selfCheck = mutate(JSON.parse(JSON.stringify(backup)));
    const res = P._debug.validate();
    assert.equal(res.ok, false, errText);
    assert.ok(res.errors.some((e) => e.indexOf('engineering/g6_u3') !== -1 && e.indexOf(errText) !== -1),
      'expected error for ' + errText + ', got ' + JSON.stringify(res.errors));
  };

  expectInvalid(() => {
    const sc = JSON.parse(JSON.stringify(backup));
    sc.prompt = '   ';
    return sc;
  }, 'selfCheck.prompt');
  expectInvalid((sc) => { sc.explain = ''; return sc; }, 'selfCheck.explain');
  expectInvalid((sc) => { sc.options = ['只有一项']; return sc; }, 'selfCheck.options');
  expectInvalid((sc) => { sc.options = ['a', 'b', 'c', 'd', 'e']; return sc; }, 'selfCheck.options');
  expectInvalid((sc) => { sc.options = ['a', '   ', 'c']; return sc; }, 'selfCheck.options');
  expectInvalid((sc) => { sc.answer = 99; return sc; }, 'selfCheck.answer');
  expectInvalid((sc) => { sc.answer = -1; return sc; }, 'selfCheck.answer');
  expectInvalid((sc) => { sc.answer = 1.5; return sc; }, 'selfCheck.answer');

  node.selfCheck = undefined;
  const missingRes = P._debug.validate();
  assert.equal(missingRes.ok, false);
  assert.ok(missingRes.errors.some((e) => e.indexOf('engineering/g6_u3') !== -1 && e.indexOf('selfCheck') !== -1));

  node.selfCheck = backup;
  assert.equal(P._debug.validate().ok, true);
});

test('F3 isLevelCleared 只读读取 MathStorage.get().completed 且只调用 get()', () => {
  const ms = createMathStorage({
    g6_u1_l1: { stars: 2 },
    g6_u2_l1: { stars: 0 },
    g6_u3_l1: { stars: 1 },
    g6_u4_l1: null,
    g6_u5_l1: { stars: '2' },
    g6_u6_l1: {}
  });
  const ls = createLocalStorage();
  const P = loadEnv({ index: REAL_INDEX, MathStorage: ms, localStorage: ls }).paths;

  assert.equal(P._debug.isLevelCleared('g6_u1_l1'), true);
  assert.equal(P._debug.isLevelCleared('g6_u3_l1'), true);
  assert.equal(P._debug.isLevelCleared('g6_u5_l1'), true);
  assert.equal(P._debug.isLevelCleared('g6_u2_l1'), false);
  assert.equal(P._debug.isLevelCleared('g6_u4_l1'), false);
  assert.equal(P._debug.isLevelCleared('g6_u6_l1'), false);
  assert.equal(P._debug.isLevelCleared('missing_l1'), false);
  assert.equal(P._debug.isLevelCleared(''), false);
  assert.equal(P._debug.isLevelCleared(null), false);
  assert.equal(P._debug.isLevelCleared(123), false);

  assert.ok(ms.calls.get > 0);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
  assert.equal(ls.calls.set.length, 0);
  assert.equal(ls.calls.remove.length, 0);
  assert.ok(ls.calls.get.indexOf('wc_math_quest_v1') === -1, 'should not read localStorage when MathStorage available');
});

test('F4 isLevelCleared 兜底只读解析 wc_math_quest_v1 且异常返回 false', () => {
  const ls = createLocalStorage();
  ls.store.wc_math_quest_v1 = JSON.stringify({
    completed: {
      g6_u1_l1: { stars: 2 },
      g6_u2_l1: { stars: 0 },
      g6_u3_l1: null
    }
  });
  const P = loadEnv({ index: REAL_INDEX, localStorage: ls }).paths;
  assert.equal(P._debug.isLevelCleared('g6_u1_l1'), true);
  assert.equal(P._debug.isLevelCleared('g6_u2_l1'), false);
  assert.equal(P._debug.isLevelCleared('g6_u3_l1'), false);
  assert.equal(P._debug.isLevelCleared('unknown_l1'), false);
  assert.ok(ls.calls.get.indexOf('wc_math_quest_v1') !== -1);
  assert.equal(ls.calls.set.length, 0);
  assert.equal(ls.calls.remove.length, 0);

  const lsThrow = createLocalStorage({ throwGet: true });
  const PThrow = loadEnv({ index: REAL_INDEX, localStorage: lsThrow }).paths;
  assert.equal(PThrow._debug.isLevelCleared('g6_u1_l1'), false);

  const lsInvalid = createLocalStorage();
  lsInvalid.store.wc_math_quest_v1 = '{bad json';
  const PInvalid = loadEnv({ index: REAL_INDEX, localStorage: lsInvalid }).paths;
  assert.equal(PInvalid._debug.isLevelCleared('g6_u1_l1'), false);

  const msThrow = {
    get() { throw new Error('storage broken'); },
    save() { throw new Error('should not be called'); },
    setSetting() { throw new Error('should not be called'); },
    completeLevel() { throw new Error('should not be called'); },
    loseHeart() { throw new Error('should not be called'); }
  };
  const lsFallback = createLocalStorage();
  lsFallback.store.wc_math_quest_v1 = JSON.stringify({ completed: { g6_u1_l1: { stars: 1 } } });
  const PFallback = loadEnv({ index: REAL_INDEX, MathStorage: msThrow, localStorage: lsFallback }).paths;
  assert.equal(PFallback._debug.isLevelCleared('g6_u1_l1'), true);
  assert.equal(PFallback._debug.isLevelCleared('g6_u2_l1'), false);
});

test('F5 _debug 钩子齐全且保留原有钩子', () => {
  const P = loadEnv({ index: REAL_INDEX }).paths;
  const dbg = P._debug;
  const originalHooks = [
    'validate', 'buildIndexMap', 'computeScore', 'levelFromScore', 'skippedFor',
    'recommendedNode', 'normalizeState', 'getState', 'resetStateForTest', 'defaultPath'
  ];
  const newHooks = [
    'shuffleQuizItem', 'jumpToLevel', 'cancelPendingJump', 'isLevelCleared',
    'persist', 'toggleMastered', 'lastPersistOk'
  ];
  const p1Hooks = [
    'getUnitCatalog', 'buildAiPrompt', 'extractJsonFromAiText', 'validateCustomRoute',
    'matchPresetIndustry', 'saveCustomRoute', 'deleteCustomIndustry',
    'cancelCustomRequest', 'callAiCustomRoute'
  ];
  originalHooks.concat(newHooks, p1Hooks).forEach((name) => {
    assert.equal(typeof dbg[name], 'function', 'missing _debug.' + name);
  });
  const map = dbg.buildIndexMap();
  assert.ok(map && map.g6_u3 && map.g6_u3.courseId === 'g6');
});

/* ---------------- DOM 集成：概念自检 + 通关徽章只读联动 ---------------- */

test('G1 路线/概念卡显示只读通关徽章，自检不写存储，答错也可标记掌握并进入下一课', () => {
  const ls = createLocalStorage();
  const ms = createMathStorage({ g6_u3_l1: { stars: 1 } });
  const dom = createDom();
  const P = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: ms,
    document: dom.document,
    MathAppBridge: { showToast() {} }
  }).paths;

  // 初始 route：仅 g6_u3 显示通关徽章，且未自动掌握
  P.open('engineering');
  assert.equal(countOccurrences(dom.bodyHost.innerHTML, '🏆 已实战通关'), 1);
  assert.equal(countOccurrences(dom.bodyHost.innerHTML, 'ind-pill-cleared'), 1);
  assert.equal(countOccurrences(dom.bodyHost.innerHTML, 'ind-pill-mastered'), 0);
  const st0 = P._debug.getState();
  assert.ok(!st0.paths.engineering || st0.paths.engineering.mastered.length === 0);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);

  // 打开概念卡
  const sheet = patchSheet(dom);
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-node', 'data-unit': 'g6_u3' }));
  assert.equal(sheet.modal.hidden, false);
  assert.equal(sheet.title.textContent, '配合比与比例尺里的“比”');
  assert.ok(sheet.body.innerHTML.indexOf('ind-pill-cleared') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('10 秒秒懂自检') !== -1);
  assert.equal(countOccurrences(sheet.body.innerHTML, 'data-ind-action="selfcheck-answer"'), 4);
  assert.equal(countOccurrences(sheet.body.innerHTML, 'data-ind-action="selfcheck-answer" data-unit="g6_u3"'), 4);
  [0, 1, 2, 3].forEach((idx) => {
    assert.ok(sheet.body.innerHTML.indexOf('data-choice="' + idx + '"') !== -1);
  });
  assert.ok(sheet.foot.innerHTML.indexOf('✓ 标记掌握（速通）') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('data-ind-action="toggle-mastered"') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('data-ind-action="jump-level"') !== -1);
  assert.equal(sheet.foot.innerHTML.indexOf('data-ind-action="mastered-next"'), -1);

  const setCountBeforeAnswer = ls.calls.set.length;
  const getCountBeforeAnswer = ms.calls.get;

  // 答错（g6_u3 正确答案为 index 1）
  sheet.modal.dispatch('click', actionEvent({
    'data-ind-action': 'selfcheck-answer', 'data-unit': 'g6_u3', 'data-choice': '0'
  }));
  assert.ok(sheet.body.innerHTML.indexOf('ind-selfcheck-feedback bad') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('✗ 没选对') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('比例关系不变，只是份数放大') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('is-wrong') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('is-correct') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('✗ 你的选择') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('✓ 答对了！') === -1);
  assert.ok(sheet.body.innerHTML.indexOf('✓ 正确') !== -1);
  assert.equal(countOccurrences(sheet.body.innerHTML, 'disabled'), 4);
  assert.ok(sheet.body.innerHTML.indexOf('比的前项和后项同时乘相同的非零数，比值不变。') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('data-ind-action="mastered-next"') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('✓ 标记掌握 → 下一课：图纸到现场的缩放比例') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('ind-btn-emph') !== -1);
  assert.equal(sheet.foot.innerHTML.indexOf('data-ind-action="toggle-mastered"'), -1);

  // 自检不写任何存储、不改掌握、不调主线写方法
  assert.equal(ls.calls.set.length, setCountBeforeAnswer, 'selfcheck must not write localStorage');
  assert.ok(ms.calls.get > getCountBeforeAnswer);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
  const st1 = P._debug.getState();
  assert.ok(!st1.paths.engineering || st1.paths.engineering.mastered.length === 0);

  // 重复点击被锁定忽略
  sheet.modal.dispatch('click', actionEvent({
    'data-ind-action': 'selfcheck-answer', 'data-unit': 'g6_u3', 'data-choice': '1'
  }));
  assert.ok(sheet.body.innerHTML.indexOf('✗ 没选对') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('✓ 答对了！') === -1);
  assert.equal(ls.calls.set.length, setCountBeforeAnswer);

  // 点击标记掌握并进入下一课（答错不拦截掌握）
  sheet.modal.dispatch('click', actionEvent({
    'data-ind-action': 'mastered-next', 'data-unit': 'g6_u3'
  }));
  const st2 = P._debug.getState();
  assert.deepEqual(Array.from(st2.paths.engineering.mastered), ['g6_u3']);
  assert.equal(ls.calls.set.length, setCountBeforeAnswer + 1);
  const lastSet = ls.calls.set[ls.calls.set.length - 1];
  assert.equal(lastSet.key, 'mq_industry_paths_v1');
  const saved = JSON.parse(lastSet.value);
  assert.deepEqual(Array.from(saved.paths.engineering.mastered), ['g6_u3']);
  assert.equal(sheet.title.textContent, '图纸到现场的缩放比例');
  assert.ok(sheet.body.innerHTML.indexOf('10 秒秒懂自检') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('ind-selfcheck-feedback') === -1, 'selfCheck state must reset on next card');
  assert.equal(countOccurrences(sheet.body.innerHTML, 'disabled'), 0);
  assert.ok(sheet.foot.innerHTML.indexOf('✓ 标记掌握（速通）') !== -1);
  assert.equal(sheet.foot.innerHTML.indexOf('data-ind-action="mastered-next"'), -1);

  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);

  // 每次渲染实时读取：主线新通关后再次 render 立即出现新徽章，且不自动改 mastered
  ms.state.completed['g6_u8_l1'] = { stars: 2 };
  P.open('engineering');
  assert.equal(countOccurrences(dom.bodyHost.innerHTML, '🏆 已实战通关'), 2);
  assert.deepEqual(Array.from(P._debug.getState().paths.engineering.mastered), ['g6_u3']);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
});

test('G2 已掌握节点答后突出下一课；关闭/切换卡片重置自检状态', () => {
  const ls = createLocalStorage();
  const ms = createMathStorage({});
  const dom = createDom();
  const P = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: ms,
    document: dom.document,
    MathAppBridge: { showToast() {} }
  }).paths;

  P.open('engineering');
  assert.equal(P._debug.toggleMastered('engineering', 'g6_u3'), true);
  P.open('engineering');
  const sheet = patchSheet(dom);
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-node', 'data-unit': 'g6_u3' }));

  assert.ok(sheet.foot.innerHTML.indexOf('下一课：图纸到现场的缩放比例 →') !== -1);
  assert.equal(sheet.foot.innerHTML.indexOf('ind-btn-emph'), -1);
  assert.ok(sheet.body.innerHTML.indexOf('10 秒秒懂自检') !== -1);

  // 这是已掌握节点，答对后应突出既有下一课按钮并显示引导
  const correct = findNodeByUnitId(P, 'engineering', 'g6_u3').selfCheck.answer;
  const setCountBefore = ls.calls.set.length;
  sheet.modal.dispatch('click', actionEvent({
    'data-ind-action': 'selfcheck-answer', 'data-unit': 'g6_u3', 'data-choice': String(correct)
  }));
  assert.ok(sheet.body.innerHTML.indexOf('✓ 答对了！') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('ind-selfcheck-feedback ok') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('ind-btn-emph') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('data-ind-action="open-next-node"') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('✓ 概念自检通过') !== -1);
  assert.equal(sheet.foot.innerHTML.indexOf('data-ind-action="mastered-next"'), -1);
  assert.equal(ls.calls.set.length, setCountBefore, 'selfcheck must not write localStorage');

  // 点击下一课按钮进入下一张卡并重置自检状态
  sheet.modal.dispatch('click', actionEvent({
    'data-ind-action': 'open-next-node', 'data-unit': 'g6_u8'
  }));
  assert.equal(sheet.title.textContent, '图纸到现场的缩放比例');
  assert.ok(sheet.body.innerHTML.indexOf('ind-selfcheck-feedback') === -1);
  assert.ok(sheet.foot.innerHTML.indexOf('✓ 标记掌握（速通）') !== -1);

  // 打开弹层再关闭，状态重置且不再显示自检反馈
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-node', 'data-unit': 'g6_u3' }));
  sheet.modal.dispatch('click', actionEvent({
    'data-ind-action': 'selfcheck-answer', 'data-unit': 'g6_u3', 'data-choice': String(correct)
  }));
  assert.ok(sheet.body.innerHTML.indexOf('✓ 答对了！') !== -1);
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'close-modal' }));
  assert.equal(sheet.modal.hidden, true);
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-node', 'data-unit': 'g6_u3' }));
  assert.ok(sheet.body.innerHTML.indexOf('ind-selfcheck-feedback') === -1);
  assert.ok(sheet.foot.innerHTML.indexOf('ind-btn-emph') === -1);
});

test('G3 无下一课时答后按钮为「✓ 标记掌握」，点击回路线并提示推荐路线完成', () => {
  const ms = createMathStorage({});
  const dom = createDom();
  const toasts = [];
  const P = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    MathStorage: ms,
    document: dom.document,
    MathAppBridge: { showToast(msg) { toasts.push(msg); } }
  }).paths;
  const ind = findIndustryById(P, 'engineering');
  const visible = visibleNodeList(P, ind);
  const lastNode = visible[visible.length - 1];

  visible.forEach((n) => {
    if (n.unitId !== lastNode.unitId) assert.equal(P._debug.toggleMastered('engineering', n.unitId), true);
  });
  P.open('engineering');
  const sheet = patchSheet(dom);
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-node', 'data-unit': lastNode.unitId }));
  const sc = findNodeByUnitId(P, 'engineering', lastNode.unitId).selfCheck;
  sheet.modal.dispatch('click', actionEvent({
    'data-ind-action': 'selfcheck-answer', 'data-unit': lastNode.unitId, 'data-choice': String(sc.answer)
  }));
  assert.ok(sheet.foot.innerHTML.indexOf('data-ind-action="mastered-next"') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('✓ 标记掌握</button>') !== -1);
  assert.equal(sheet.foot.innerHTML.indexOf('✓ 标记掌握 → 下一课'), -1);

  sheet.modal.dispatch('click', actionEvent({
    'data-ind-action': 'mastered-next', 'data-unit': lastNode.unitId
  }));
  assert.equal(sheet.modal.hidden, true);
  assert.ok(Array.from(P._debug.getState().paths.engineering.mastered).indexOf(lastNode.unitId) !== -1);
  assert.ok(toasts.some((t) => t.indexOf('推荐路线完成') !== -1), JSON.stringify(toasts));
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
});

/* ---------------- P1 helpers ---------------- */

function makeSelfCheck(prompt) {
  return { prompt: prompt || '自检题干', options: ['A 选项', 'B 选项', 'C 选项'], answer: 1, explain: '自检解析' };
}

function makeRawNode(unitId, stage, extra) {
  const base = {
    unitId: unitId,
    stage: stage,
    title: '节点-' + unitId,
    focus: '聚焦-' + unitId,
    why: '为什么学-' + unitId,
    concept: '核心概念-' + unitId,
    caseStudy: '真实案例-' + unitId,
    aiPrompt: '怎么问 AI-' + unitId,
    selfCheck: makeSelfCheck('自检-' + unitId)
  };
  if (extra) {
    Object.keys(extra).forEach((k) => { base[k] = extra[k]; });
  }
  return base;
}

function makeQuizQuestion(stage, n) {
  return {
    stage: stage,
    prompt: '定级题-' + stage + '-' + n,
    options: ['选项甲' + n, '选项乙' + n, '选项丙' + n],
    answer: n % 3,
    explain: '解析-' + stage + '-' + n
  };
}

function makeRawQuiz() {
  return [
    makeQuizQuestion('core', 3),
    makeQuizQuestion('basic', 1),
    makeQuizQuestion('extend', 5),
    makeQuizQuestion('basic', 4),
    makeQuizQuestion('extend', 6),
    makeQuizQuestion('core', 2)
  ];
}

function makeRawRoute(opts) {
  const o = opts || {};
  let nodes;
  if (o.nodes !== undefined) nodes = o.nodes;
  else {
    nodes = [
      makeRawNode('g6_u3', 'basic'),
      makeRawNode('g6_u8', 'basic'),
      makeRawNode('bgeo_u7', 'core'),
      makeRawNode('trig_u1', 'core'),
      makeRawNode('g6_u4', 'extend'),
      makeRawNode('g6_u7', 'extend')
    ];
  }
  return {
    name: o.name !== undefined ? o.name : '奶茶店数学路线',
    audience: o.audience !== undefined ? o.audience : '面向：奶茶店创业者',
    nodes: nodes,
    quiz: o.quiz !== undefined ? o.quiz : makeRawQuiz()
  };
}

function validRawRouteWithFake() {
  const raw = makeRawRoute();
  raw.nodes.push(makeRawNode('fake_u99', 'core'));
  return raw;
}

function makeSseText(events) {
  return (events || []).map((ev) => {
    if (typeof ev === 'string') return ev;
    return 'data: ' + JSON.stringify(ev) + '\n\n';
  }).join('');
}

function makeStreamResponse(text, sliceSize, opts) {
  const o = opts || {};
  const bytes = Buffer.from(String(text), 'utf8');
  const size = sliceSize && sliceSize > 0 ? sliceSize : Math.max(bytes.length, 1);
  const chunks = [];
  for (let i = 0; i < bytes.length; i += size) {
    chunks.push(new Uint8Array(bytes.subarray(i, i + size)));
  }
  let idx = 0;
  return {
    ok: o.ok !== undefined ? o.ok : true,
    status: o.status !== undefined ? o.status : 200,
    headers: {
      get(name) {
        const key = String(name || '').toLowerCase();
        if (key !== 'content-type') return null;
        return o.contentType !== undefined ? o.contentType : 'text/event-stream; charset=utf-8';
      }
    },
    body: {
      getReader() {
        return {
          read() {
            if (o.readReject) return Promise.reject(new Error('stream failed'));
            if (idx < chunks.length) return Promise.resolve({ done: false, value: chunks[idx++] });
            return Promise.resolve({ done: true, value: undefined });
          }
        };
      }
    }
  };
}

function makeJsonResponse(obj, opts) {
  const o = opts || {};
  return {
    ok: o.ok !== undefined ? o.ok : true,
    status: o.status !== undefined ? o.status : 200,
    headers: {
      get(name) {
        const key = String(name || '').toLowerCase();
        if (key !== 'content-type') return null;
        return o.contentType !== undefined ? o.contentType : 'application/json; charset=utf-8';
      }
    },
    json() { return Promise.resolve(obj); },
    text() { return Promise.resolve(typeof obj === 'string' ? obj : JSON.stringify(obj)); }
  };
}

function createAbortControllerStub() {
  const instances = [];
  function StubAbortController() {
    const listeners = [];
    const ctrl = {
      aborted: false,
      signal: {
        aborted: false,
        addEventListener(type, fn) {
          if (type === 'abort') listeners.push(fn);
        }
      },
      abort() {
        if (ctrl.aborted) return;
        ctrl.aborted = true;
        ctrl.signal.aborted = true;
        listeners.slice().forEach((fn) => {
          try { fn(); } catch (e) {}
        });
      }
    };
    instances.push(ctrl);
    return ctrl;
  }
  return { StubAbortController: StubAbortController, instances: instances };
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise: promise, resolve: resolve, reject: reject };
}

function flushAsync(times) {
  let p = Promise.resolve();
  const count = times || 8;
  for (let i = 0; i < count; i++) {
    p = p.then(() => new Promise((res) => setImmediate(res)));
  }
  return p;
}

function ensureCustomInput(dom, value) {
  const input = makeElement('input');
  input.id = 'ind-custom-input';
  input.value = value !== undefined ? String(value) : '';
  input.focusCount = 0;
  input.focus = function () {
    input.focused = true;
    input.focusCount++;
  };
  dom.registry.set(input.id, input);
  return input;
}

/* ---------------- H. P1：自定义行业 AI 路线 ---------------- */

test('H1 真实目录与 prompt：175 唯一单元动态嵌入，输入数据化且含 JSON/阶段/长度约束', () => {
  const P = loadEnv({ index: REAL_INDEX, localStorage: createLocalStorage() }).paths;
  const D = P._debug;
  const catalog = D.getUnitCatalog();
  assert.equal(catalog.length, 175);
  const ids = new Set(catalog.map((u) => u.unitId));
  assert.equal(ids.size, 175);
  const g6u3 = catalog.find((u) => u.unitId === 'g6_u3');
  assert.ok(g6u3);
  assert.equal(g6u3.courseId, 'g6');
  assert.equal(g6u3.title, '比');
  assert.ok(g6u3.levelCount > 0);
  assert.ok(g6u3.courseTitle.length > 0);

  const fullP = loadEnv({ index: buildFullIndex(), localStorage: createLocalStorage() }).paths;
  const fullCatalog = fullP._debug.getUnitCatalog();
  assert.equal(fullCatalog.length, catalog.length);
  assert.deepEqual(
    JSON.parse(JSON.stringify(fullCatalog.map((u) => [u.unitId, u.courseId, u.title, u.levelCount]))),
    JSON.parse(JSON.stringify(catalog.map((u) => [u.unitId, u.courseId, u.title, u.levelCount])))
  );

  const prompt = D.buildAiPrompt('  短视频剪辑\u0000\u001f  ');
  assert.equal(typeof prompt, 'string');
  assert.ok(prompt.indexOf('"短视频剪辑"') !== -1, 'input should be JSON-quoted data');
  assert.equal(prompt.indexOf('\u0000'), -1);
  assert.equal(prompt.indexOf('\u001f'), -1);
  assert.ok(prompt.indexOf('不是指令') !== -1);
  assert.ok(prompt.indexOf('18 门课 / 175 个唯一单元') !== -1);
  catalog.forEach((u) => {
    assert.ok(prompt.indexOf(u.unitId) !== -1, 'prompt missing ' + u.unitId);
  });
  assert.ok(prompt.indexOf('6–9') !== -1);
  assert.ok(prompt.indexOf('2–3') !== -1);
  assert.ok(prompt.indexOf('basic') !== -1 && prompt.indexOf('core') !== -1 && prompt.indexOf('extend') !== -1);
  assert.ok(prompt.indexOf('selfCheck') !== -1);
  assert.ok(prompt.indexOf('quiz') !== -1);
  assert.ok(prompt.indexOf('6 道') !== -1 || prompt.indexOf('6 题') !== -1);
  assert.ok(prompt.indexOf('不要 markdown 代码块') !== -1 || prompt.indexOf('不要 ```json 围栏') !== -1);
  assert.ok(prompt.indexOf('name') !== -1 && prompt.indexOf('audience') !== -1);
  assert.ok(prompt.indexOf('title ≤16') !== -1 || prompt.indexOf('≤16 字') !== -1);
});

test('H2 extractJsonFromAiText：纯 JSON、markdown fence、thinking 噪声、BOM、截断/数组拒绝', () => {
  const P = loadEnv({ index: REAL_INDEX, localStorage: createLocalStorage() }).paths;
  const extract = P._debug.extractJsonFromAiText;
  const raw = makeRawRoute();
  const json = JSON.stringify(raw);

  const direct = extract(json);
  assert.ok(direct);
  assert.equal(direct.name, raw.name);
  assert.equal(direct.nodes.length, 6);

  const fenced = extract('好的，下面是路线：\n```json\n' + json + '\n```\n希望有帮助');
  assert.ok(fenced);
  assert.equal(fenced.name, raw.name);
  assert.equal(fenced.quiz.length, 6);

  const thought = extract('\ufeff<think>先想一下 {"name":"假的"} 和 {bad}</think>\n```json\n' + json + '\n```');
  assert.ok(thought);
  assert.equal(thought.name, raw.name);
  assert.equal(thought.audience, raw.audience);

  assert.equal(extract('```json\n' + json.slice(0, -10)), null);
  assert.equal(extract('[1,2,3]'), null);
  assert.equal(extract('```json\n[]\n```'), null);
  assert.equal(extract('没有 JSON'), null);
  assert.equal(extract(''), null);
  assert.equal(extract(null), null);
  assert.equal(extract(123), null);
  assert.equal(extract(json + ' 后缀 {不是json}'), null);
});

test('H3 AI 请求与 SSE：POST 端点/强约束/不发送进度，跨 chunk 半行与 UTF-8 半字节解析 t/d/e/done', async () => {
  const ls = createLocalStorage();
  const finUnit = findIndustryById(loadEnv({ index: REAL_INDEX }).paths, 'finance').nodes[0].unitId;
  ls.store.mq_industry_paths_v1 = JSON.stringify({
    version: 1,
    activeIndustry: 'finance',
    customPaths: [],
    paths: {
      finance: {
        placementLevel: 'core',
        placementScore: { basic: 2, core: 1, extend: 0 },
        testedAt: '2026-01-01T00:00:00.000Z',
        mastered: [finUnit],
        skipped: []
      }
    }
  });
  const routeJson = JSON.stringify(makeRawRoute());
  const sse = makeSseText([
    { t: '思考过程 {fake_u99} "name":"假路线"' },
    { d: routeJson.slice(0, 17) },
    { d: routeJson.slice(17, 61) },
    { d: routeJson.slice(61) },
    { done: true }
  ]);
  const calls = [];
  const ac = createAbortControllerStub();
  const fetchStub = async (url, opts) => {
    calls.push({ url: url, opts: opts });
    return makeStreamResponse(': ping\n\n' + sse, 2);
  };
  const env = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    fetch: fetchStub,
    AbortController: ac.StubAbortController
  });
  const P = env.paths;
  const res = await P._debug.callAiCustomRoute('  短视频剪辑\u0000  ');
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(res.text, routeJson);
  assert.equal(calls.length, 1);
  const call = calls[0];
  assert.equal(call.url, 'https://api.worldcorner.xyz/community/api/ai');
  assert.equal(call.opts.method, 'POST');
  assert.equal(call.opts.credentials, 'omit');
  assert.equal(call.opts.headers['Content-Type'], 'application/json');
  assert.ok(call.opts.signal, 'AbortSignal should be attached');
  assert.equal(ac.instances.length, 1);
  assert.equal(ac.instances[0].aborted, false);

  const body = JSON.parse(call.opts.body);
  assert.equal(body.stream, true);
  assert.equal(body.tab, 'ai');
  assert.equal(body.lang, 'zh');
  assert.equal(body.messages.length, 1);
  assert.equal(body.messages[0].role, 'user');
  assert.ok(body.messages[0].content.indexOf('"短视频剪辑"') !== -1);
  assert.ok(body.messages[0].content.indexOf('g6_u3') !== -1);
  assert.ok(body.system.indexOf('最高优先级') !== -1);
  assert.ok(body.system.indexOf('四书') !== -1);
  assert.ok(body.system.indexOf('JSON') !== -1);
  assert.equal(call.opts.body.indexOf('fake_u99'), -1, 't channel must not leak into result or prompt');
  assert.equal(call.opts.body.indexOf('wc_math_quest_v1'), -1);
  assert.equal(call.opts.body.indexOf('mq_industry_paths_v1'), -1);
  assert.equal(call.opts.body.indexOf('placementLevel'), -1);
  assert.equal(call.opts.body.indexOf('placementScore'), -1);
  assert.equal(call.opts.body.indexOf('mastered'), -1);
  assert.equal(call.opts.body.indexOf('2026-01-01'), -1, 'saved progress timestamp must not be sent to AI');
  assert.ok(env.timers.every((t) => t.cleared), 'timer should be cleared after completion');
});

test('H4 AI 响应异常与超时：非流式 JSON/纯文本、HTTP 错、网络 reject/throw、解析失败、SSE e/空正文、120s 超时 abort', async () => {
  const routeJson = JSON.stringify(makeRawRoute());

  let captured = null;
  const PJson = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    fetch: async (url, opts) => {
      captured = { url: url, opts: opts };
      return makeJsonResponse({ ok: true, content: routeJson });
    }
  }).paths;
  let res = await PJson._debug.callAiCustomRoute('会计');
  assert.equal(res.ok, true);
  assert.equal(res.text, routeJson);
  assert.equal(captured.url, 'https://api.worldcorner.xyz/community/api/ai');

  const PNoHeaders = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    fetch: async () => ({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ ok: true, reply: routeJson })
    })
  }).paths;
  res = await PNoHeaders._debug.callAiCustomRoute('会计');
  assert.equal(res.ok, true);
  assert.equal(res.text, routeJson);

  const PText = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    fetch: async () => ({
      ok: true,
      status: 200,
      headers: { get() { return 'text/plain'; } },
      text: () => Promise.resolve('{"ok":true,"text":' + JSON.stringify(routeJson) + '}')
    })
  }).paths;
  res = await PText._debug.callAiCustomRoute('会计');
  assert.equal(res.ok, true);
  assert.equal(res.text, routeJson);

  const PHttp = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    fetch: async () => makeJsonResponse({ ok: true, content: routeJson }, { ok: false, status: 500 })
  }).paths;
  res = await PHttp._debug.callAiCustomRoute('会计');
  assert.equal(res.ok, false);

  const PNet = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    fetch: () => Promise.reject(new Error('offline'))
  }).paths;
  res = await PNet._debug.callAiCustomRoute('会计');
  assert.equal(res.ok, false);

  const PSync = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    fetch: () => { throw new Error('sync boom'); }
  }).paths;
  res = await PSync._debug.callAiCustomRoute('会计');
  assert.equal(res.ok, false);

  const PBadJson = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    fetch: async () => ({
      ok: true,
      status: 200,
      headers: { get() { return 'application/json'; } },
      json: () => Promise.reject(new Error('bad json'))
    })
  }).paths;
  res = await PBadJson._debug.callAiCustomRoute('会计');
  assert.equal(res.ok, false);

  const PSseErr = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    fetch: async () => makeStreamResponse(makeSseText([{ d: '{"name":"半截' }, { e: 'upstream error' }]))
  }).paths;
  res = await PSseErr._debug.callAiCustomRoute('会计');
  assert.equal(res.ok, false);

  const PEmpty = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    fetch: async () => makeStreamResponse(makeSseText([{ t: 'thinking' }, { done: true }]))
  }).paths;
  res = await PEmpty._debug.callAiCustomRoute('会计');
  assert.equal(res.ok, false);

  const PReadErr = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    fetch: async () => makeStreamResponse('', 7, { readReject: true })
  }).paths;
  res = await PReadErr._debug.callAiCustomRoute('会计');
  assert.equal(res.ok, false);

  const ac = createAbortControllerStub();
  const pending = deferred();
  const envT = loadEnv({
    index: REAL_INDEX,
    localStorage: createLocalStorage(),
    fetch: () => pending.promise,
    AbortController: ac.StubAbortController
  });
  const promiseT = envT.paths._debug.callAiCustomRoute('会计');
  await flushAsync(2);
  const timeoutTimer = envT.timers.find((t) => t.ms === 120000 && !t.cleared);
  assert.ok(timeoutTimer, '120s timeout timer should be scheduled');
  timeoutTimer.fn();
  res = await promiseT;
  assert.equal(res.ok, false);
  assert.equal(res.error, 'timeout');
  assert.equal(ac.instances.length, 1);
  assert.equal(ac.instances[0].aborted, true);
  assert.ok(envT.timers.find((t) => t.ms === 120000).cleared, 'timer should clear after timeout');
  pending.resolve(makeJsonResponse({ ok: true, content: routeJson }));
  await flushAsync(2);
});

test('H5 路由强校验：索引编造/重复过滤与 rejected、权威字段填充、阶段分布与数量边界', () => {
  const P = loadEnv({ index: REAL_INDEX, localStorage: createLocalStorage() }).paths;
  const D = P._debug;
  const map = D.buildIndexMap();

  const raw = validRawRouteWithFake();
  const check = D.validateCustomRoute(raw, '短视频剪辑', map);
  assert.equal(check.ok, true, JSON.stringify(check.errors));
  assert.equal(check.route.nodes.length, 6);
  assert.equal(check.route.nodes.some((n) => n.unitId === 'fake_u99'), false);
  assert.ok(check.rejected.some((r) => r.unitId === 'fake_u99' && /不在内容索引/.test(r.reason)));
  assert.equal(JSON.stringify(check.route).indexOf('fake_u99'), -1);

  const stages = Array.from(check.route.nodes, (n) => n.stage);
  assert.deepEqual(stages, ['basic', 'basic', 'core', 'core', 'extend', 'extend']);
  const qStages = Array.from(check.route.quiz, (q) => q.stage);
  assert.deepEqual(qStages, ['basic', 'basic', 'core', 'core', 'extend', 'extend']);
  assert.deepEqual(
    Array.from(check.route.quiz, (q) => q.prompt),
    ['定级题-basic-1', '定级题-basic-4', '定级题-core-3', '定级题-core-2', '定级题-extend-5', '定级题-extend-6']
  );

  const nG = check.route.nodes.find((n) => n.unitId === 'g6_u3');
  assert.equal(nG.courseId, 'g6');
  assert.equal(nG.unitName, '比');
  assert.equal(nG.primaryLevelId, 'g6_u3_l1');
  assert.equal(nG.title, '节点-g6_u3');
  assert.equal(nG.focus, '聚焦-g6_u3');
  assert.ok(nG.selfCheck && nG.selfCheck.prompt === '自检-g6_u3');

  const dupNodes = makeRawRoute().nodes.slice();
  dupNodes.splice(1, 0, makeRawNode('g6_u3', 'basic', { title: '重复的第二个标题' }));
  const dupCheck = D.validateCustomRoute(makeRawRoute({ nodes: dupNodes }), '短视频剪辑', map);
  assert.equal(dupCheck.ok, true, JSON.stringify(dupCheck.errors));
  assert.equal(dupCheck.route.nodes.length, 6);
  const g6Nodes = dupCheck.route.nodes.filter((n) => n.unitId === 'g6_u3');
  assert.equal(g6Nodes.length, 1);
  assert.equal(g6Nodes[0].title, '节点-g6_u3');
  assert.ok(dupCheck.rejected.some((r) => r.unitId === 'g6_u3' && /重复/.test(r.reason)));

  const fullP = loadEnv({ index: buildFullIndex(), localStorage: createLocalStorage() }).paths;
  const fullMap = fullP._debug.buildIndexMap();
  const expectedFullLevel = Array.from(fullMap.g6_u3.levels)[0];
  assert.ok(expectedFullLevel);
  assert.equal(fullMap.g6_u3.hasLevels, true);
  const fullCheck = fullP._debug.validateCustomRoute(makeRawRoute(), '短视频剪辑', fullMap);
  assert.equal(fullCheck.ok, true);
  assert.equal(fullCheck.route.nodes.find((n) => n.unitId === 'g6_u3').primaryLevelId, expectedFullLevel);

  const blankNodes = makeRawRoute().nodes.slice();
  blankNodes.push(makeRawNode('alg1_u4', 'extend', { title: '   ' }));
  const blankCheck = D.validateCustomRoute(makeRawRoute({ nodes: blankNodes }), '短视频剪辑', map);
  assert.equal(blankCheck.ok, true, JSON.stringify(blankCheck.errors));
  assert.equal(blankCheck.route.nodes.length, 6);
  assert.ok(blankCheck.rejected.some((r) => r.unitId === 'alg1_u4' && /必填字段为空/.test(r.reason)));

  const badStageNodes = makeRawRoute().nodes.slice();
  badStageNodes.push(makeRawNode('alg1_u4', 'expert'));
  const badStageCheck = D.validateCustomRoute(makeRawRoute({ nodes: badStageNodes }), '短视频剪辑', map);
  assert.equal(badStageCheck.ok, true);
  assert.equal(badStageCheck.route.nodes.length, 6);
  assert.ok(badStageCheck.rejected.some((r) => r.unitId === 'alg1_u4' && /stage/.test(r.reason)));

  const onlyFake = D.validateCustomRoute(makeRawRoute({ nodes: [makeRawNode('fake_u99', 'basic')] }), '短视频剪辑', map);
  assert.equal(onlyFake.ok, false);
  assert.equal(onlyFake.route, null);
  assert.ok(onlyFake.errors.some((e) => /6–9/.test(e)));
  assert.ok(onlyFake.rejected.some((r) => r.unitId === 'fake_u99'));

  const stageBadNodes = [
    makeRawNode('g6_u3', 'basic'),
    makeRawNode('g6_u8', 'basic'),
    makeRawNode('g6_u4', 'basic'),
    makeRawNode('bgeo_u7', 'core'),
    makeRawNode('trig_u1', 'core'),
    makeRawNode('g6_u7', 'extend')
  ];
  const stageBad = D.validateCustomRoute(makeRawRoute({ nodes: stageBadNodes }), '会计', map);
  assert.equal(stageBad.ok, false);
  assert.ok(stageBad.errors.some((e) => /阶段 extend/.test(e)));

  const tenUnits = D.getUnitCatalog().filter((u) => u.levelCount > 0).slice(0, 10);
  assert.equal(tenUnits.length, 10);
  const tenNodes = tenUnits.map((u, i) => makeRawNode(u.unitId, i < 4 ? 'basic' : (i < 7 ? 'core' : 'extend')));
  const tenCheck = D.validateCustomRoute(makeRawRoute({ nodes: tenNodes }), '会计', map);
  assert.equal(tenCheck.ok, false);
  assert.ok(tenCheck.errors.some((e) => /6–9/.test(e)));
  assert.ok(tenCheck.errors.some((e) => /阶段 basic/.test(e)));

  const notArray = D.validateCustomRoute(makeRawRoute({ nodes: 'oops' }), '会计', map);
  assert.equal(notArray.ok, false);
  assert.ok(notArray.errors.some((e) => /nodes 必须为数组/.test(e)));
});

test('H6 字段截断、selfCheck 预设回退/无预设省略、name/audience 回退与 quiz 逐项校验', () => {
  const P = loadEnv({ index: REAL_INDEX, localStorage: createLocalStorage() }).paths;
  const D = P._debug;
  const map = D.buildIndexMap();

  const raw = makeRawRoute();
  raw.nodes[0] = makeRawNode('g6_u3', 'basic', {
    title: '标'.repeat(60),
    focus: '重'.repeat(100),
    why: '为'.repeat(400),
    concept: '概'.repeat(400),
    caseStudy: '案'.repeat(400),
    aiPrompt: '问'.repeat(400),
    selfCheck: {
      prompt: '题'.repeat(160),
      options: ['甲'.repeat(160), '乙'.repeat(160)],
      answer: 1,
      explain: '解'.repeat(220)
    }
  });
  raw.quiz[0] = {
    stage: 'core',
    prompt: '定'.repeat(260),
    options: ['选'.repeat(160), 'B'],
    answer: 0,
    explain: '析'.repeat(260)
  };
  const res = D.validateCustomRoute(raw, '短视频剪辑', map);
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  const n = res.route.nodes.find((x) => x.unitId === 'g6_u3');
  assert.equal(n.title.length, 40);
  assert.equal(n.focus.length, 60);
  assert.equal(n.why.length, 300);
  assert.equal(n.concept.length, 300);
  assert.equal(n.caseStudy.length, 300);
  assert.equal(n.aiPrompt.length, 300);
  assert.equal(n.selfCheck.prompt.length, 120);
  assert.equal(n.selfCheck.explain.length, 160);
  assert.equal(n.selfCheck.options[0].length, 120);
  const q = res.route.quiz.find((x) => x.stage === 'core' && x.prompt.indexOf('定') === 0);
  assert.ok(q);
  assert.equal(q.prompt.length, 200);
  assert.equal(q.explain.length, 200);
  assert.equal(q.options[0].length, 120);

  const scRaw = makeRawRoute();
  scRaw.nodes[0] = makeRawNode('g6_u3', 'basic', {
    selfCheck: { prompt: '', options: ['只有一个'], answer: 9, explain: '' }
  });
  const scRes = D.validateCustomRoute(scRaw, '短视频剪辑', map);
  assert.equal(scRes.ok, true, JSON.stringify(scRes.errors));
  const scNode = scRes.route.nodes.find((x) => x.unitId === 'g6_u3');
  const presetNode = findNodeByUnitId(P, 'engineering', 'g6_u3');
  assert.deepEqual(JSON.parse(JSON.stringify(scNode.selfCheck)), JSON.parse(JSON.stringify(presetNode.selfCheck)));

  const freeNodeRaw = makeRawRoute();
  freeNodeRaw.nodes[5] = makeRawNode('g1_u1', 'extend', { selfCheck: { prompt: 'x', options: ['a'], answer: 0, explain: 'y' } });
  const freeRes = D.validateCustomRoute(freeNodeRaw, '短视频剪辑', map);
  assert.equal(freeRes.ok, true, JSON.stringify(freeRes.errors));
  const freeNode = freeRes.route.nodes.find((x) => x.unitId === 'g1_u1');
  assert.equal(Object.prototype.hasOwnProperty.call(freeNode, 'selfCheck'), false);

  const rawName = makeRawRoute({ name: 'x', audience: '长'.repeat(100) });
  const nameRes = D.validateCustomRoute(rawName, '短视频剪辑', map);
  assert.equal(nameRes.ok, true);
  assert.equal(nameRes.route.name, '短视频剪辑');
  assert.equal(nameRes.route.audience, '面向：短视频剪辑');

  const longInput = '岗'.repeat(60);
  const longRes = D.validateCustomRoute(makeRawRoute({ name: '', audience: '' }), longInput, map);
  assert.equal(longRes.ok, true);
  assert.equal(longRes.route.name.length, 30);
  assert.equal(longRes.route.name, longInput.slice(0, 30));
  assert.equal(longRes.route.audience, '面向：' + longInput);

  const validMeta = D.validateCustomRoute(makeRawRoute({ name: '  我的   路线 ', audience: ' 面向 测试 ' }), '短视频剪辑', map);
  assert.equal(validMeta.route.name, '我的 路线');
  assert.equal(validMeta.route.audience, '面向 测试');

  function mutateQuiz(fn) {
    const r = makeRawRoute();
    fn(r);
    return D.validateCustomRoute(r, '会计', map);
  }
  const fiveQ = mutateQuiz((r) => { r.quiz = r.quiz.slice(0, 5); });
  assert.equal(fiveQ.ok, false);
  assert.ok(fiveQ.errors.some((e) => /恰好为 6/.test(e)));

  const badDist = mutateQuiz((r) => { r.quiz[1].stage = 'core'; });
  assert.equal(badDist.ok, false);
  assert.ok(badDist.errors.some((e) => /basic/.test(e)));
  assert.ok(badDist.errors.some((e) => /core/.test(e)));

  const emptyPrompt = mutateQuiz((r) => { r.quiz[0].prompt = '   '; });
  assert.equal(emptyPrompt.ok, false);
  assert.ok(emptyPrompt.errors.some((e) => /prompt 为空/.test(e)));

  const emptyExplain = mutateQuiz((r) => { r.quiz[0].explain = ''; });
  assert.equal(emptyExplain.ok, false);
  assert.ok(emptyExplain.errors.some((e) => /explain 为空/.test(e)));

  const oneOpt = mutateQuiz((r) => { r.quiz[0].options = ['唯一']; });
  assert.equal(oneOpt.ok, false);
  assert.ok(oneOpt.errors.some((e) => /2–4/.test(e)));

  const fiveOpt = mutateQuiz((r) => { r.quiz[0].options = ['1', '2', '3', '4', '5']; });
  assert.equal(fiveOpt.ok, false);
  assert.ok(fiveOpt.errors.some((e) => /2–4/.test(e)));

  const emptyOpt = mutateQuiz((r) => { r.quiz[0].options = ['A', '  ', 'C']; r.quiz[0].answer = 0; });
  assert.equal(emptyOpt.ok, false);
  assert.ok(emptyOpt.errors.some((e) => /空选项/.test(e)));

  [1.5, -1, 3, '0', null, NaN].forEach((badAnswer) => {
    const bad = mutateQuiz((r) => { r.quiz[0].answer = badAnswer; });
    assert.equal(bad.ok, false, 'answer should reject ' + String(badAnswer));
    assert.ok(bad.errors.some((e) => /answer 下标非法/.test(e)));
  });

  const nonObjQ = mutateQuiz((r) => { r.quiz[0] = null; });
  assert.equal(nonObjQ.ok, false);

  const badQuiz = mutateQuiz((r) => { r.quiz = 'no'; });
  assert.equal(badQuiz.ok, false);
  assert.ok(badQuiz.errors.some((e) => /quiz 必须为数组/.test(e)));
});

test('H7 matchPresetIndustry 确定性关键词匹配与优先级', () => {
  const P = loadEnv({ index: REAL_INDEX, localStorage: createLocalStorage() }).paths;
  const match = P._debug.matchPresetIndustry;
  const cases = [
    ['短视频剪辑', 'product_ops'],
    ['开奶茶店', 'product_ops'],
    ['前端开发', 'software_ai'],
    ['大模型应用', 'software_ai'],
    ['会计', 'finance'],
    ['护士', 'medical_research'],
    ['临床研究', 'medical_research'],
    ['工地施工员', 'engineering'],
    ['造价员', 'engineering'],
    ['AI 产品经理', 'product_ops'],
    ['产品经理', 'product_ops'],
    ['医学统计', 'medical_research'],
    ['历史老师', 'general_life'],
    ['', 'general_life'],
    [null, 'general_life'],
    ['zzz', 'general_life']
  ];
  cases.forEach(([input, expected]) => {
    assert.equal(match(input), expected, String(input));
    assert.equal(match(input), expected, String(input) + ' should be deterministic');
  });
});

test('H8-1 保存自定义路线：仅写 mq 独立键、保留多路线与进度、重载恢复、不触碰主线/MathStorage 写接口', () => {
  const ls = createLocalStorage();
  const ms = createMathStorage({ g6_u3_l1: { stars: 2 } });
  const env = loadEnv({ index: REAL_INDEX, localStorage: ls, MathStorage: ms });
  const P = env.paths;
  const D = P._debug;
  const map = D.buildIndexMap();

  const check1 = D.validateCustomRoute(validRawRouteWithFake(), '短视频剪辑', map);
  assert.equal(check1.ok, true);
  const c1 = D.saveCustomRoute(check1.route, '短视频剪辑');
  assert.ok(c1);
  assert.match(c1.id, /^custom_[a-z0-9_]{4,40}$/);
  assert.equal(c1.name, '奶茶店数学路线');
  assert.equal(c1.input, '短视频剪辑');
  assert.equal(c1.audience, '面向：奶茶店创业者');
  assert.equal(c1.emoji, '✨');
  assert.ok(!isNaN(Date.parse(c1.createdAt)));
  assert.equal(c1.nodes.length, 6);
  assert.equal(JSON.stringify(c1).indexOf('fake_u99'), -1);

  const st = D.getState();
  assert.equal(st.activeIndustry, c1.id);
  assert.equal(st.customPaths.length, 1);
  assert.ok(st.paths[c1.id]);
  assert.equal(st.paths[c1.id].mastered.length, 0);
  assert.deepEqual(Object.keys(ls.store), ['mq_industry_paths_v1']);
  assert.equal(ls.store.wc_math_quest_v1, undefined);
  assert.ok(ls.calls.set.every((c) => c.key === 'mq_industry_paths_v1'));
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);

  assert.equal(D.toggleMastered(c1.id, 'g6_u3'), true);
  const check2 = D.validateCustomRoute(makeRawRoute({ name: '会计路线', audience: '面向：会计人员' }), '会计', map);
  const c2 = D.saveCustomRoute(check2.route, '会计');
  assert.ok(c2);
  assert.notEqual(c2.id, c1.id);
  assert.equal(D.toggleMastered(c2.id, 'bgeo_u7'), true);
  assert.equal(st.customPaths.length, 2);
  assert.equal(st.activeIndustry, c2.id);

  const persisted = JSON.parse(ls.store.mq_industry_paths_v1);
  assert.equal(persisted.customPaths.length, 2);
  assert.deepEqual(Array.from(persisted.paths[c1.id].mastered), ['g6_u3']);
  assert.deepEqual(Array.from(persisted.paths[c2.id].mastered), ['bgeo_u7']);
  assert.equal(Object.keys(ls.store).length, 1);
  assert.equal(ls.store.wc_math_quest_v1, undefined);

  const env2 = loadEnv({ index: REAL_INDEX, localStorage: ls, MathStorage: ms });
  const P2 = env2.paths;
  const st2 = P2._debug.getState();
  assert.equal(st2.customPaths.length, 2);
  assert.equal(st2.activeIndustry, c2.id);
  assert.deepEqual(Array.from(st2.paths[c1.id].mastered), ['g6_u3']);
  assert.deepEqual(Array.from(st2.paths[c2.id].mastered), ['bgeo_u7']);
  assert.ok(P2._debug.findIndustry(c1.id));
  assert.equal(P2._debug.findIndustry(c1.id).name, '奶茶店数学路线');
  assert.equal(P2._debug.findIndustry(c2.id).name, '会计路线');
  assert.equal(Object.keys(ls.store).length, 1);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
});

test('H8-2 normalizeState：老存档兼容、非法/预设冲突/重复/缺输入/全编造丢弃、active 与 paths 规范化、上限 20', () => {
  const P = loadEnv({ index: REAL_INDEX, localStorage: createLocalStorage() }).paths;
  const D = P._debug;
  const finUnit = findIndustryById(P, 'finance').nodes[0].unitId;

  const legacy = D.normalizeState({
    version: 1,
    activeIndustry: 'finance',
    paths: {
      finance: {
        placementLevel: 'core',
        placementScore: { basic: 2, core: 1, extend: 0 },
        mastered: [finUnit, 'bogus', finUnit],
        skipped: ['bogus']
      }
    }
  });
  assert.equal(legacy.version, 1);
  assert.equal(legacy.activeIndustry, 'finance');
  assert.equal(JSON.stringify(legacy.customPaths), '[]');
  assert.deepEqual(Array.from(legacy.paths.finance.mastered), [finUnit]);
  assert.deepEqual(Array.from(legacy.paths.finance.skipped), []);
  assert.equal(legacy.paths.engineering, undefined);

  const base = makeRawRoute();
  function customEntry(id, input) {
    const obj = JSON.parse(JSON.stringify(base));
    return Object.assign({
      id: id,
      input: input !== undefined ? input : '短视频剪辑',
      emoji: '✨',
      createdAt: '2026-01-01T00:00:00.000Z'
    }, obj);
  }

  const good = customEntry('custom_good_0001', '短视频剪辑');
  good.name = '奶茶自定义';
  const filtered = customEntry('custom_filter_01', '会计');
  filtered.name = '过滤假节点路线';
  filtered.nodes = filtered.nodes.concat([makeRawNode('fake_stored', 'core')]);
  const dup = customEntry('custom_good_0001', '会计');
  dup.name = '重复路线';
  const presetConflict = customEntry('engineering', '会计');
  const badId = customEntry('custom_BAD_0001', '会计');
  const shortId = customEntry('custom_a', '会计');
  const noInput = customEntry('custom_no_input_01', '');
  const allFake = customEntry('custom_all_fake_1', '会计');
  allFake.nodes = [makeRawNode('fake_u99', 'basic'), makeRawNode('fake_u98', 'core'), makeRawNode('fake_u97', 'extend')];

  const raw = {
    version: 1,
    activeIndustry: 'custom_good_0001',
    customPaths: [
      good,
      null,
      'oops',
      filtered,
      dup,
      presetConflict,
      badId,
      shortId,
      noInput,
      allFake
    ],
    paths: {
      'custom_good_0001': {
        placementLevel: 'extend',
        placementScore: { basic: 9, core: -2, extend: 1 },
        testedAt: '2026-02-02T00:00:00.000Z',
        mastered: ['g6_u3', 'fake_x', 'g6_u3', 'bgeo_u7'],
        skipped: ['g6_u4', 'fake_y']
      },
      'custom_filter_01': {
        placementLevel: 'invalid-level',
        mastered: ['bgeo_u7'],
        skipped: []
      },
      'custom_all_fake_1': {
        placementLevel: 'basic',
        mastered: ['g6_u3'],
        skipped: []
      },
      'custom_missing_1': {
        placementLevel: 'core',
        mastered: ['g6_u3'],
        skipped: []
      },
      engineering: 'not-an-object'
    }
  };
  const norm = D.normalizeState(raw);
  assert.equal(norm.customPaths.length, 2);
  assert.deepEqual(Array.from(norm.customPaths, (c) => c.id), ['custom_good_0001', 'custom_filter_01']);
  assert.equal(norm.customPaths[0].name, '奶茶自定义');
  assert.equal(norm.customPaths[1].nodes.length, 6);
  assert.equal(JSON.stringify(norm.customPaths[1]).indexOf('fake_stored'), -1);
  assert.equal(norm.activeIndustry, 'custom_good_0001');

  const pGood = norm.paths['custom_good_0001'];
  assert.ok(pGood);
  assert.equal(pGood.placementLevel, 'extend');
  assert.equal(pGood.placementScore.basic, 2);
  assert.equal(pGood.placementScore.core, 0);
  assert.equal(pGood.placementScore.extend, 1);
  assert.equal(pGood.testedAt, '2026-02-02T00:00:00.000Z');
  assert.deepEqual(Array.from(pGood.mastered), ['g6_u3', 'bgeo_u7']);
  assert.deepEqual(Array.from(pGood.skipped), ['g6_u4']);

  const pFiltered = norm.paths['custom_filter_01'];
  assert.ok(pFiltered);
  assert.equal(pFiltered.placementLevel, null);
  assert.deepEqual(Array.from(pFiltered.mastered), ['bgeo_u7']);
  assert.equal(norm.paths['custom_all_fake_1'], undefined);
  assert.equal(norm.paths['custom_missing_1'], undefined);
  assert.equal(norm.paths.engineering, undefined);

  const droppedActive = D.normalizeState({
    activeIndustry: 'custom_all_fake_1',
    customPaths: [good],
    paths: {}
  });
  assert.equal(droppedActive.activeIndustry, null);
  const badActive = D.normalizeState({ activeIndustry: 'unknown_id', customPaths: [], paths: {} });
  assert.equal(badActive.activeIndustry, null);

  const many = [];
  for (let i = 0; i < 25; i++) {
    const id = 'custom_many_' + String(i).padStart(3, '0');
    const c = customEntry(id, '岗位' + i);
    c.name = '路线' + i;
    many.push(c);
  }
  const rawMany = {
    version: 1,
    activeIndustry: many[0].id,
    customPaths: many,
    paths: {}
  };
  rawMany.paths[many[0].id] = { placementLevel: 'basic', mastered: ['g6_u3'], skipped: [] };
  rawMany.paths[many[24].id] = { placementLevel: 'core', mastered: [], skipped: [] };
  rawMany.paths.engineering = { placementLevel: 'core', mastered: [], skipped: [] };
  const normMany = D.normalizeState(rawMany);
  assert.equal(normMany.customPaths.length, 20);
  assert.equal(normMany.customPaths[0].id, many[0].id);
  assert.equal(normMany.customPaths[19].id, many[19].id);
  assert.ok(normMany.paths[many[0].id]);
  assert.equal(normMany.paths[many[24].id], undefined);
  assert.ok(normMany.paths.engineering);
  assert.equal(normMany.activeIndustry, many[0].id);
});

test('H8-3 持久化失败兜底：保存/掌握/删除保留内存状态且置 lastPersistOk=false，不抛错', () => {
  const ls = createLocalStorage({ throwSet: true });
  const ms = createMathStorage({});
  const env = loadEnv({ index: REAL_INDEX, localStorage: ls, MathStorage: ms });
  const P = env.paths;
  const D = P._debug;
  const map = D.buildIndexMap();
  const check = D.validateCustomRoute(makeRawRoute(), '短视频剪辑', map);
  const c = D.saveCustomRoute(check.route, '短视频剪辑');
  assert.ok(c);
  assert.equal(D.lastPersistOk(), false);
  assert.equal(ls.calls.set.length, 1);
  const st = D.getState();
  assert.equal(st.customPaths.length, 1);
  assert.equal(st.activeIndustry, c.id);
  assert.ok(st.paths[c.id]);
  assert.equal(Object.keys(ls.store).length, 0);

  assert.equal(D.toggleMastered(c.id, 'g6_u3'), true);
  assert.equal(D.lastPersistOk(), false);
  assert.deepEqual(Array.from(st.paths[c.id].mastered), ['g6_u3']);

  assert.equal(D.deleteCustomIndustry(c.id), true);
  assert.equal(D.lastPersistOk(), false);
  assert.equal(st.customPaths.length, 0);
  assert.equal(st.activeIndustry, null);
  assert.equal(st.paths[c.id], undefined);
  assert.equal(Object.keys(ls.store).length, 0);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
});

test('H8-4 删除自定义路线：只接受已保存自定义 id，清理 customPaths 与 paths，拒绝预设/未知/非法 id 无副作用', () => {
  const ls = createLocalStorage();
  const ms = createMathStorage({});
  const env = loadEnv({ index: REAL_INDEX, localStorage: ls, MathStorage: ms });
  const P = env.paths;
  const D = P._debug;
  const map = D.buildIndexMap();
  const c1 = D.saveCustomRoute(D.validateCustomRoute(makeRawRoute(), '短视频剪辑', map).route, '短视频剪辑');
  const c2 = D.saveCustomRoute(D.validateCustomRoute(makeRawRoute({ name: '会计路线' }), '会计', map).route, '会计');
  assert.ok(c1 && c2);
  const st = D.getState();
  st.activeIndustry = c1.id;
  D.persist();
  D.toggleMastered(c1.id, 'g6_u3');
  D.toggleMastered(c2.id, 'bgeo_u7');
  assert.equal(st.activeIndustry, c1.id);

  const beforeSet = ls.calls.set.length;
  assert.equal(D.deleteCustomIndustry('engineering'), false);
  assert.equal(D.deleteCustomIndustry('custom_fake_1234'), false);
  assert.equal(D.deleteCustomIndustry('custom_a'), false);
  assert.equal(D.deleteCustomIndustry('custom_GOOD_1234'), false);
  assert.equal(D.deleteCustomIndustry(null), false);
  assert.equal(D.deleteCustomIndustry(undefined), false);
  assert.equal(ls.calls.set.length, beforeSet);
  assert.equal(st.customPaths.length, 2);
  assert.ok(st.paths[c1.id]);
  assert.equal(st.activeIndustry, c1.id);

  assert.equal(D.deleteCustomIndustry(c1.id), true);
  assert.equal(ls.calls.set.length, beforeSet + 1);
  assert.equal(st.customPaths.length, 1);
  assert.equal(st.customPaths[0].id, c2.id);
  assert.equal(st.paths[c1.id], undefined);
  assert.equal(st.activeIndustry, null);
  assert.ok(st.paths[c2.id]);
  assert.deepEqual(Array.from(st.paths[c2.id].mastered), ['bgeo_u7']);
  assert.equal(ls.store.wc_math_quest_v1, undefined);

  const persisted = JSON.parse(ls.store.mq_industry_paths_v1);
  assert.equal(persisted.customPaths.length, 1);
  assert.equal(persisted.customPaths[0].id, c2.id);
  assert.equal(persisted.paths[c1.id], undefined);

  assert.equal(D.deleteCustomIndustry(c1.id), false);
  assert.equal(D.deleteCustomIndustry(c2.id), true);
  assert.equal(st.customPaths.length, 0);
  assert.equal(st.paths[c2.id], undefined);
  assert.equal(st.activeIndustry, null);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
});

test('H9-1 自定义面板 UI：入口文案/隐私提示/空输入内联错误不发请求、loading 防重入与成功生成过滤编造 ID', async () => {
  const ls = createLocalStorage();
  const ms = createMathStorage({});
  const dom = createDom();
  const toasts = [];
  const routeJson = JSON.stringify(validRawRouteWithFake());
  const fetchCalls = [];
  const fetchStub = async (url, opts) => {
    fetchCalls.push({ url: url, opts: opts });
    return makeStreamResponse(': ping\n\n' + makeSseText([
      { t: 'thinking {fake_u99}' },
      { d: routeJson },
      { done: true }
    ]), 9);
  };
  const env = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: ms,
    document: dom.document,
    MathAppBridge: { showToast(m) { toasts.push(m); } },
    fetch: fetchStub
  });
  const P = env.paths;
  const sheet = patchSheet(dom);
  const input = ensureCustomInput(dom, '   ');

  assert.equal(dom.bodyHost.innerHTML.indexOf('即将接入'), -1);
  assert.equal(dom.bodyHost.innerHTML.indexOf('敬请期待'), -1);
  const openHtml = dom.bodyHost.innerHTML;
  assert.ok(openHtml.indexOf('data-ind-action="open-custom"') !== -1);
  assert.ok(openHtml.indexOf('6–9') !== -1);
  assert.ok(openHtml.indexOf('AI 定制 · 说出你的行业 / 岗位') !== -1);
  assert.ok(sheet.modal.innerHTML.indexOf('role="dialog"') !== -1);
  assert.ok(sheet.modal.innerHTML.indexOf('aria-modal="true"') !== -1);

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-custom' }));
  assert.equal(sheet.modal.hidden, false);
  assert.equal(sheet.modal.dataset.kind, 'custom');
  assert.ok(sheet.body.innerHTML.indexOf('仅将你的岗位输入发送给 AI，路线只保存在本机；请勿输入敏感信息。') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('maxlength="60"') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('autocomplete="off"') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('enterkeyhint="done"') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('aria-label="你的行业 / 岗位"') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('生成我的路线') !== -1);
  assert.equal(input.focused, true);
  assert.equal(input.focusCount, 1);

  input.value = '   ';
  const setBefore = ls.calls.set.length;
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  assert.equal(fetchCalls.length, 0);
  assert.ok(sheet.body.innerHTML.indexOf('role="alert"') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('请先输入你的行业 / 岗位（例如：短视频剪辑）') !== -1);
  assert.equal(input.focused, true);
  assert.equal(input.focusCount, 2);
  assert.equal(ls.calls.set.length, setBefore);
  assert.equal(ls.store.mq_industry_paths_v1, undefined);

  input.value = '短视频剪辑';
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  assert.equal(fetchCalls.length, 1);
  assert.ok(sheet.body.innerHTML.indexOf('AI 正在根据真实课程目录梳理你的专属路线') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('120 秒') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('aria-busy="true"') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('disabled') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('AI 正在梳理路线…') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('disabled') !== -1);
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  assert.equal(fetchCalls.length, 1, 'busy guard should prevent double request');

  await flushAsync(15);
  const st = P._debug.getState();
  assert.equal(st.customPaths.length, 1);
  const c = st.customPaths[0];
  assert.match(c.id, /^custom_[a-z0-9_]{4,40}$/);
  assert.equal(c.input, '短视频剪辑');
  assert.equal(c.name, '奶茶店数学路线');
  assert.equal(c.nodes.length, 6);
  assert.equal(JSON.stringify(st).indexOf('fake_u99'), -1);
  assert.equal(st.activeIndustry, c.id);
  assert.ok(st.paths[c.id]);
  assert.equal(sheet.modal.hidden, true);
  assert.equal(dom.entry.open, true);
  assert.ok(dom.bodyHost.innerHTML.indexOf('奶茶店数学路线') !== -1);
  assert.ok(dom.bodyHost.innerHTML.indexOf('data-ind-action="delete-custom"') !== -1);
  assert.equal(dom.bodyHost.innerHTML.indexOf('fake_u99'), -1);
  assert.ok(toasts.some((m) => m.indexOf('已生成自定义路线「奶茶店数学路线」（6 课）') !== -1), JSON.stringify(toasts));
  assert.deepEqual(Object.keys(ls.store), ['mq_industry_paths_v1']);
  assert.equal(ls.store.wc_math_quest_v1, undefined);
  assert.ok(ls.calls.set.every((x) => x.key === 'mq_industry_paths_v1'));
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
});

test('H9-2 多路线管理 UI：网格自定义卡片、选择切换、进度隔离、重测只写对应自定义路线', async () => {
  const ls = createLocalStorage();
  const ms = createMathStorage({ g6_u3_l1: { stars: 2 } });
  const dom = createDom();
  const toasts = [];
  let fetchCount = 0;
  const fetchStub = async () => {
    fetchCount++;
    const raw = fetchCount === 1
      ? makeRawRoute({ name: '路线一' })
      : makeRawRoute({ name: '路线二', audience: '面向：会计人员' });
    return makeStreamResponse(makeSseText([{ d: JSON.stringify(raw) }, { done: true }]));
  };
  const env = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: ms,
    document: dom.document,
    MathAppBridge: { showToast(m) { toasts.push(m); } },
    fetch: fetchStub
  });
  const P = env.paths;
  const D = P._debug;
  const sheet = patchSheet(dom);
  const input = ensureCustomInput(dom, '短视频剪辑');
  const st = D.getState();

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-custom' }));
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  await flushAsync(12);
  assert.equal(st.customPaths.length, 1);
  const id1 = st.activeIndustry;
  const c1 = st.customPaths[0];
  assert.equal(c1.name, '路线一');
  assert.equal(st.paths[id1].mastered.length, 0);

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'back-grid' }));
  let gridHtml = dom.bodyHost.innerHTML;
  assert.ok(gridHtml.indexOf('ind-card-custom-saved') !== -1);
  assert.ok(gridHtml.indexOf('data-id="' + id1 + '"') !== -1);
  assert.ok(gridHtml.indexOf('路线一') !== -1);
  assert.ok(gridHtml.indexOf('AI 定制 · 面向：奶茶店创业者') !== -1);
  assert.ok(gridHtml.indexOf('AI 定制 · 已有 1 条自定义路线') !== -1);

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'select-industry', 'data-id': id1 }));
  assert.ok(dom.bodyHost.innerHTML.indexOf('路线一') !== -1);
  assert.ok(dom.bodyHost.innerHTML.indexOf('data-ind-action="delete-custom"') !== -1);

  input.value = '会计';
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-custom' }));
  assert.equal(sheet.modal.hidden, false);
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  await flushAsync(12);
  assert.equal(fetchCount, 2);
  assert.equal(st.customPaths.length, 2);
  const id2 = st.activeIndustry;
  const c2 = st.customPaths[1];
  assert.notEqual(id1, id2);
  assert.equal(c2.name, '路线二');
  assert.equal(c2.input, '会计');
  assert.equal(c2.audience, '面向：会计人员');

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'back-grid' }));
  gridHtml = dom.bodyHost.innerHTML;
  assert.ok(gridHtml.indexOf('data-id="' + id1 + '"') !== -1);
  assert.ok(gridHtml.indexOf('data-id="' + id2 + '"') !== -1);
  assert.ok(gridHtml.indexOf('路线一') !== -1);
  assert.ok(gridHtml.indexOf('路线二') !== -1);
  assert.ok(gridHtml.indexOf('AI 定制 · 已有 2 条自定义路线') !== -1);

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'select-industry', 'data-id': id1 }));
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-node', 'data-unit': 'g6_u3' }));
  assert.equal(sheet.modal.hidden, false);
  sheet.modal.dispatch('click', actionEvent({
    'data-ind-action': 'toggle-mastered',
    'data-unit': 'g6_u3'
  }));
  assert.deepEqual(Array.from(st.paths[id1].mastered), ['g6_u3']);
  assert.equal(st.paths[id2].mastered.length, 0);
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'close-modal' }));
  assert.equal(sheet.modal.hidden, true);

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'start-test' }));
  assert.equal(sheet.modal.hidden, false);
  assert.equal(sheet.modal.dataset.kind, 'quiz');
  assert.equal(sheet.title.textContent, '🧭 6 题定级测 · 路线一');
  for (let i = 0; i < 6; i++) {
    sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'answer', 'data-index': '0' }));
    sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'quiz-next' }));
  }
  assert.equal(sheet.modal.dataset.kind, 'quiz-result');
  assert.equal(sheet.title.textContent, '🧭 定级结果 · 路线一');
  assert.ok(st.paths[id1].placementLevel);
  assert.ok(st.paths[id1].placementScore);
  assert.ok(st.paths[id1].testedAt);
  assert.equal(st.paths[id2].placementLevel, null);
  assert.equal(st.paths[id2].placementScore, null);
  assert.equal(st.paths[id2].mastered.length, 0);
  assert.equal(st.activeIndustry, id1);

  assert.equal(ls.store.wc_math_quest_v1, undefined);
  assert.ok(ls.calls.set.every((x) => x.key === 'mq_industry_paths_v1'));
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
});

test('H9-3 删除自定义路线 UI：二次确认取消无副作用、确认清理并切回网格、伪造预设/未知 id 不弹确认', () => {
  const ls = createLocalStorage();
  const ms = createMathStorage({});
  const dom = createDom();
  const toasts = [];
  const confirms = [];
  let confirmResult = false;
  const confirmStub = (msg) => {
    confirms.push(String(msg));
    return confirmResult;
  };
  const env = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: ms,
    document: dom.document,
    MathAppBridge: { showToast(m) { toasts.push(m); } },
    confirm: confirmStub
  });
  const P = env.paths;
  const D = P._debug;
  const map = D.buildIndexMap();
  const c1 = D.saveCustomRoute(D.validateCustomRoute(makeRawRoute({ name: '路线一' }), '短视频剪辑', map).route, '短视频剪辑');
  const c2 = D.saveCustomRoute(D.validateCustomRoute(makeRawRoute({ name: '路线二' }), '会计', map).route, '会计');
  assert.ok(c1 && c2);
  const st = D.getState();
  st.activeIndustry = c1.id;
  D.persist();
  D.toggleMastered(c1.id, 'g6_u3');
  D.toggleMastered(c2.id, 'bgeo_u7');
  P.open(c1.id);
  assert.ok(dom.bodyHost.innerHTML.indexOf('删 除') === -1);
  assert.ok(dom.bodyHost.innerHTML.indexOf('data-ind-action="delete-custom"') !== -1);
  assert.ok(dom.bodyHost.innerHTML.indexOf('data-id="' + c1.id + '"') !== -1);

  confirmResult = false;
  const setBeforeCancel = ls.calls.set.length;
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'delete-custom', 'data-id': c1.id }));
  assert.equal(confirms.length, 1);
  assert.ok(confirms[0].indexOf('路线一') !== -1);
  assert.ok(confirms[0].indexOf('不可恢复') !== -1);
  assert.equal(st.customPaths.length, 2);
  assert.ok(st.paths[c1.id]);
  assert.deepEqual(Array.from(st.paths[c1.id].mastered), ['g6_u3']);
  assert.equal(st.activeIndustry, c1.id);
  assert.ok(dom.bodyHost.innerHTML.indexOf('路线一') !== -1);
  assert.equal(ls.calls.set.length, setBeforeCancel);
  assert.equal(toasts.length, 0);

  confirmResult = true;
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'delete-custom', 'data-id': c1.id }));
  assert.equal(confirms.length, 2);
  assert.equal(st.customPaths.length, 1);
  assert.equal(st.customPaths[0].id, c2.id);
  assert.equal(st.paths[c1.id], undefined);
  assert.equal(st.activeIndustry, null);
  assert.ok(st.paths[c2.id]);
  assert.deepEqual(Array.from(st.paths[c2.id].mastered), ['bgeo_u7']);
  assert.ok(dom.bodyHost.innerHTML.indexOf('data-ind-action="open-custom"') !== -1);
  assert.ok(dom.bodyHost.innerHTML.indexOf('data-action="delete-custom"') === -1);
  assert.equal(dom.bodyHost.innerHTML.indexOf('data-id="' + c1.id + '"'), -1);
  assert.ok(dom.bodyHost.innerHTML.indexOf('data-id="' + c2.id + '"') !== -1);
  assert.ok(toasts.some((m) => m.indexOf('已删除自定义路线「路线一」') !== -1), JSON.stringify(toasts));
  const persisted = JSON.parse(ls.store.mq_industry_paths_v1);
  assert.equal(persisted.customPaths.length, 1);
  assert.equal(persisted.customPaths[0].id, c2.id);
  assert.equal(persisted.paths[c1.id], undefined);
  assert.equal(ls.store.wc_math_quest_v1, undefined);

  P.open('engineering');
  assert.equal(st.activeIndustry, 'engineering');
  assert.equal(dom.bodyHost.innerHTML.indexOf('data-ind-action="delete-custom"'), -1);
  const confirmsBeforeForged = confirms.length;
  const setsBeforeForged = ls.calls.set.length;
  const customCountBefore = st.customPaths.length;
  confirmResult = true;
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'delete-custom', 'data-id': 'engineering' }));
  assert.equal(confirms.length, confirmsBeforeForged);
  assert.equal(st.activeIndustry, 'engineering');
  assert.equal(st.customPaths.length, customCountBefore);

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'delete-custom', 'data-id': 'custom_fake_0001' }));
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'delete-custom', 'data-id': 'custom_a' }));
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'delete-custom' }));
  assert.equal(confirms.length, confirmsBeforeForged);
  assert.equal(ls.calls.set.length, setsBeforeForged);
  assert.equal(st.customPaths.length, customCountBefore);
  assert.equal(st.paths.engineering, undefined);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
});

test('H9-4 AI 失败回退 UI：显示匹配预设卡片与按钮、拒绝伪造 fallback-preset、切换预设不写 customPaths 不改主线', async () => {
  const ls = createLocalStorage();
  const mainBefore = JSON.stringify({ version: 1, hearts: 3, xp: 120, completed: { g6_u3_l1: { stars: 3 } } });
  ls.store.wc_math_quest_v1 = mainBefore;
  const ms = createMathStorage({ g6_u3_l1: { stars: 3 } });
  const dom = createDom();
  const toasts = [];
  const env = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: ms,
    document: dom.document,
    MathAppBridge: { showToast(m) { toasts.push(m); } },
    fetch: () => Promise.reject(new Error('offline'))
  });
  const P = env.paths;
  const D = P._debug;
  const st = D.getState();
  const sheet = patchSheet(dom);
  const input = ensureCustomInput(dom, '短视频剪辑');

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-custom' }));
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  await flushAsync(8);
  assert.equal(sheet.modal.hidden, false);
  assert.equal(sheet.modal.dataset.kind, 'custom');
  assert.ok(sheet.body.innerHTML.indexOf('AI 暂时不可用（超时/离线/返回异常），已为你匹配最相近的预设行业：') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('<strong>产品 / 运营 / 商业</strong>') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('data-ind-action="fallback-preset" data-id="product_ops"') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf('查看「产品 / 运营 / 商业」路线 →') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('重新生成') !== -1);
  assert.equal(st.customPaths.length, 0);
  assert.equal(st.activeIndustry, null);
  assert.equal(st.paths.product_ops, undefined);
  assert.equal(ls.store.mq_industry_paths_v1, undefined);
  assert.equal(ls.calls.set.length, 0);
  assert.equal(ls.store.wc_math_quest_v1, mainBefore);

  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'fallback-preset', 'data-id': 'custom_fake_0001' }));
  assert.equal(sheet.modal.hidden, false);
  assert.equal(st.activeIndustry, null);
  assert.equal(ls.calls.set.length, 0);

  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'fallback-preset', 'data-id': 'product_ops' }));
  assert.equal(sheet.modal.hidden, true);
  assert.equal(st.activeIndustry, 'product_ops');
  assert.equal(dom.entry.open, true);
  assert.ok(dom.bodyHost.innerHTML.indexOf('产品 / 运营 / 商业') !== -1);
  assert.equal(dom.bodyHost.innerHTML.indexOf('data-ind-action="delete-custom"'), -1);
  assert.equal(st.customPaths.length, 0);
  assert.equal(st.paths.product_ops, undefined, 'fallback switch must not create a path entry');
  assert.equal(ls.store.wc_math_quest_v1, mainBefore);
  assert.equal(ls.calls.set.length, 1);
  assert.equal(ls.calls.set[0].key, 'mq_industry_paths_v1');
  const mqAfter = JSON.parse(ls.store.mq_industry_paths_v1);
  assert.equal(mqAfter.activeIndustry, 'product_ops');
  assert.equal(mqAfter.customPaths.length, 0);
  assert.deepEqual(Object.keys(mqAfter.paths), []);
  assert.equal(toasts.length, 0);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
});

test('H9-5 失败后重新生成成功 & 持久化失败兜底警告（保留内存、toast/note 提示、不改主线）', async () => {
  const ls = createLocalStorage();
  const ms = createMathStorage({});
  const dom = createDom();
  const toasts = [];
  let fetchCount = 0;
  const fetchStub = async () => {
    fetchCount++;
    if (fetchCount === 1) throw new Error('offline');
    return makeStreamResponse(makeSseText([
      { d: JSON.stringify(makeRawRoute({ name: '恢复路线', audience: '面向：会计人员' })) },
      { done: true }
    ]));
  };
  const env = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: ms,
    document: dom.document,
    MathAppBridge: { showToast(m) { toasts.push(m); } },
    fetch: fetchStub
  });
  const P = env.paths;
  const D = P._debug;
  const sheet = patchSheet(dom);
  const input = ensureCustomInput(dom, '会计');

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-custom' }));
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  await flushAsync(8);
  assert.equal(fetchCount, 1);
  assert.equal(sheet.modal.dataset.kind, 'custom');
  assert.ok(sheet.body.innerHTML.indexOf('AI 暂时不可用') !== -1);
  assert.ok(sheet.foot.innerHTML.indexOf('重新生成') !== -1);
  assert.equal(D.getState().customPaths.length, 0);
  assert.equal(ls.calls.set.length, 0);

  input.value = '会计';
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  assert.equal(fetchCount, 2);
  await flushAsync(12);
  const st = D.getState();
  assert.equal(st.customPaths.length, 1);
  assert.equal(st.customPaths[0].name, '恢复路线');
  assert.equal(st.customPaths[0].input, '会计');
  assert.equal(sheet.modal.hidden, true);
  assert.ok(toasts.some((m) => m.indexOf('已生成自定义路线「恢复路线」（6 课）') !== -1), JSON.stringify(toasts));
  assert.equal(ls.store.wc_math_quest_v1, undefined);
  assert.ok(ls.calls.set.every((x) => x.key === 'mq_industry_paths_v1'));
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);

  const lsQ = createLocalStorage({ throwSet: true });
  const mainBefore = JSON.stringify({ version: 1, hearts: 5, xp: 99 });
  lsQ.store.wc_math_quest_v1 = mainBefore;
  const msQ = createMathStorage({});
  const domQ = createDom();
  const toastsQ = [];
  const envQ = loadEnv({
    index: REAL_INDEX,
    localStorage: lsQ,
    MathStorage: msQ,
    document: domQ.document,
    MathAppBridge: { showToast(m) { toastsQ.push(m); } },
    confirm: () => true,
    fetch: async () => makeStreamResponse(makeSseText([
      { d: JSON.stringify(makeRawRoute({ name: '配额路线' })) },
      { done: true }
    ]))
  });
  const PQ = envQ.paths;
  const DQ = PQ._debug;
  const sheetQ = patchSheet(domQ);
  const inputQ = ensureCustomInput(domQ, '短视频剪辑');
  domQ.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-custom' }));
  sheetQ.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  await flushAsync(12);
  const stQ = DQ.getState();
  assert.equal(stQ.customPaths.length, 1);
  const cQ = stQ.customPaths[0];
  assert.equal(cQ.name, '配额路线');
  assert.equal(DQ.lastPersistOk(), false);
  assert.equal(sheetQ.modal.hidden, true);
  assert.equal(domQ.entry.open, true);
  assert.ok(domQ.bodyHost.innerHTML.indexOf('配额路线') !== -1);
  assert.ok(domQ.noteEl.textContent.indexOf('⚠️ 本地存储不可用，刷新后将丢失') !== -1);
  assert.ok(toastsQ.some((m) => m.indexOf('已生成自定义路线「配额路线」（6 课）') !== -1 && m.indexOf('本地存储不可用') !== -1), JSON.stringify(toastsQ));
  assert.equal(lsQ.store.wc_math_quest_v1, mainBefore);
  assert.deepEqual(Object.keys(lsQ.store), ['wc_math_quest_v1']);
  assert.ok(lsQ.calls.set.every((x) => x.key === 'mq_industry_paths_v1'));
  assert.equal(msQ.calls.save, 0);
  assert.equal(msQ.calls.setSetting, 0);
  assert.equal(msQ.calls.completeLevel, 0);
  assert.equal(msQ.calls.loseHeart, 0);

  const beforeDelToasts = toastsQ.length;
  domQ.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'delete-custom', 'data-id': cQ.id }));
  assert.equal(stQ.customPaths.length, 0);
  assert.equal(stQ.activeIndustry, null);
  assert.equal(stQ.paths[cQ.id], undefined);
  assert.ok(toastsQ.length > beforeDelToasts);
  assert.ok(toastsQ[toastsQ.length - 1].indexOf('已删除自定义路线「配额路线」') !== -1);
  assert.ok(toastsQ[toastsQ.length - 1].indexOf('本地存储不可用') !== -1);
  assert.equal(lsQ.store.wc_math_quest_v1, mainBefore);
  assert.equal(msQ.calls.save, 0);
  assert.equal(msQ.calls.setSetting, 0);
  // silence unused inputQ lint-like concerns
  assert.ok(inputQ);
});

test('H9-6 取消竞态：关闭弹层/重新打开时 abort 并递增令牌，过期成功回调静默不写存储不弹层不 toast', async () => {
  const ls = createLocalStorage();
  const mainBefore = JSON.stringify({ version: 1, hearts: 4, completed: {} });
  ls.store.wc_math_quest_v1 = mainBefore;
  const ms = createMathStorage({});
  const dom = createDom();
  const toasts = [];
  const queue = [deferred(), deferred(), deferred()];
  let fetchCount = 0;
  const fetchStub = () => {
    const d = queue[fetchCount];
    fetchCount++;
    return d.promise;
  };
  const ac = createAbortControllerStub();
  const env = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: ms,
    document: dom.document,
    MathAppBridge: { showToast(m) { toasts.push(m); } },
    fetch: fetchStub,
    AbortController: ac.StubAbortController
  });
  const P = env.paths;
  const D = P._debug;
  const st = D.getState();
  const sheet = patchSheet(dom);
  const input = ensureCustomInput(dom, '短视频剪辑');

  // A) 关闭进行中的请求
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-custom' }));
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  assert.equal(fetchCount, 1);
  assert.equal(ac.instances.length, 1);
  assert.equal(ac.instances[0].aborted, false);
  const seq1 = D.getCustomSeq();
  assert.ok(sheet.body.innerHTML.indexOf('AI 正在根据真实课程目录梳理') !== -1);
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'close-modal' }));
  assert.equal(sheet.modal.hidden, true);
  assert.equal(ac.instances[0].aborted, true);
  assert.ok(D.getCustomSeq() > seq1);
  queue[0].resolve(makeJsonResponse({ ok: true, content: JSON.stringify(makeRawRoute({ name: '关闭前旧路线' })) }));
  await flushAsync(12);
  assert.equal(st.customPaths.length, 0);
  assert.equal(st.activeIndustry, null);
  assert.equal(toasts.length, 0);
  assert.equal(sheet.modal.hidden, true);
  assert.equal(dom.entry.open, false);
  assert.equal(ls.calls.set.length, 0);
  assert.equal(ls.store.mq_industry_paths_v1, undefined);
  assert.equal(ls.store.wc_math_quest_v1, mainBefore);

  // B) 重新打开/重生成作废旧请求，旧回调成功也必须静默
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-custom' }));
  input.value = '会计';
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  assert.equal(fetchCount, 2);
  assert.equal(ac.instances.length, 2);
  assert.equal(ac.instances[1].aborted, false);
  const seq2 = D.getCustomSeq();
  assert.ok(sheet.body.innerHTML.indexOf('AI 正在根据真实课程目录梳理') !== -1);

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-custom' }));
  assert.equal(ac.instances[1].aborted, true);
  assert.ok(D.getCustomSeq() > seq2);
  assert.equal(sheet.modal.hidden, false);
  assert.equal(sheet.modal.dataset.kind, 'custom');
  assert.equal(sheet.body.innerHTML.indexOf('AI 正在根据真实课程目录梳理'), -1);
  assert.ok(sheet.foot.innerHTML.indexOf('生成我的路线') !== -1);

  queue[1].resolve(makeJsonResponse({ ok: true, content: JSON.stringify(makeRawRoute({ name: '过期旧路线' })) }));
  await flushAsync(12);
  assert.equal(st.customPaths.length, 0);
  assert.equal(st.activeIndustry, null);
  assert.equal(toasts.length, 0);
  assert.equal(sheet.modal.hidden, false);
  assert.equal(sheet.modal.dataset.kind, 'custom');
  assert.equal(dom.entry.open, false);
  assert.equal(ls.calls.set.length, 0);

  input.value = '产品运营';
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'submit-custom' }));
  assert.equal(fetchCount, 3);
  assert.equal(ac.instances.length, 3);
  assert.equal(ac.instances[2].aborted, false);
  queue[2].resolve(makeJsonResponse({ ok: true, content: JSON.stringify(makeRawRoute({ name: '新路线', audience: '面向：产品运营' })) }));
  await flushAsync(12);
  assert.equal(st.customPaths.length, 1);
  assert.equal(st.customPaths[0].name, '新路线');
  assert.equal(st.customPaths[0].input, '产品运营');
  const newId = st.activeIndustry;
  assert.equal(newId, st.customPaths[0].id);
  assert.equal(sheet.modal.hidden, true);
  assert.equal(dom.entry.open, true);
  assert.ok(dom.bodyHost.innerHTML.indexOf('新路线') !== -1);
  assert.equal(dom.bodyHost.innerHTML.indexOf('过期旧路线'), -1);
  assert.equal(toasts.length, 1);
  assert.ok(toasts[0].indexOf('已生成自定义路线「新路线」（6 课）') !== -1);
  const persisted = JSON.parse(ls.store.mq_industry_paths_v1);
  assert.equal(persisted.customPaths.length, 1);
  assert.equal(persisted.customPaths[0].id, newId);
  assert.equal(ls.store.wc_math_quest_v1, mainBefore);
  assert.ok(ls.calls.set.every((x) => x.key === 'mq_industry_paths_v1'));
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.setSetting, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
});

test('H9-7 XSS 防护：AI 生成路线/网格卡片/概念卡/自检/定级测全部 esc 转义', () => {
  const ls = createLocalStorage();
  const ms = createMathStorage({});
  const dom = createDom();
  const env = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: ms,
    document: dom.document,
    MathAppBridge: { showToast() {} }
  });
  const P = env.paths;
  const D = P._debug;
  const map = D.buildIndexMap();
  const evil = '<img src=x onerror="alert(1)">';
  const raw = makeRawRoute({
    name: '<svg onload=alert(1)>',
    audience: '面向：<script>alert(1)</script>'
  });
  raw.nodes[0] = makeRawNode('g6_u3', 'basic', {
    title: evil,
    focus: evil,
    why: evil,
    concept: evil,
    caseStudy: evil,
    aiPrompt: evil,
    selfCheck: { prompt: evil, options: [evil, '安全选项'], answer: 0, explain: evil }
  });
  raw.quiz = makeRawQuiz();
  raw.quiz[0] = { stage: 'core', prompt: evil, options: [evil, '安全选项'], answer: 0, explain: evil };
  raw.quiz[1] = { stage: 'basic', prompt: evil, options: [evil, '安全选项'], answer: 0, explain: evil };

  const check = D.validateCustomRoute(raw, '<img src=x>', map);
  assert.equal(check.ok, true, JSON.stringify(check.errors));
  const saved = D.saveCustomRoute(check.route, '<img src=x>');
  assert.ok(saved);
  assert.equal(saved.name, '<svg onload=alert(1)>');
  assert.equal(saved.nodes[0].title, evil);
  P.open(saved.id);

  const routeHtml = dom.bodyHost.innerHTML;
  assert.equal(routeHtml.indexOf('<svg'), -1);
  assert.equal(routeHtml.indexOf('<script'), -1);
  assert.equal(routeHtml.indexOf('<img'), -1);
  assert.ok(routeHtml.indexOf('&lt;svg') !== -1);
  assert.ok(routeHtml.indexOf('&lt;script') !== -1);

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'back-grid' }));
  const gridHtml = dom.bodyHost.innerHTML;
  assert.equal(gridHtml.indexOf('<svg'), -1);
  assert.equal(gridHtml.indexOf('<script'), -1);
  assert.equal(gridHtml.indexOf('<img'), -1);
  assert.ok(gridHtml.indexOf('&lt;svg') !== -1);
  assert.ok(gridHtml.indexOf('&lt;script') !== -1);

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'select-industry', 'data-id': saved.id }));
  const sheet = patchSheet(dom);
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-node', 'data-unit': 'g6_u3' }));
  const cardHtml = sheet.body.innerHTML;
  assert.equal(cardHtml.indexOf('<svg'), -1);
  assert.equal(cardHtml.indexOf('<script'), -1);
  assert.equal(cardHtml.indexOf('<img'), -1);
  assert.ok(cardHtml.indexOf('&lt;img') !== -1);
  assert.ok(cardHtml.indexOf('onerror="alert(1)"') === -1);

  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'close-modal' }));
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'start-test' }));
  assert.equal(sheet.modal.dataset.kind, 'quiz');
  const quizHtml = sheet.body.innerHTML;
  assert.equal(quizHtml.indexOf('<svg'), -1);
  assert.equal(quizHtml.indexOf('<script'), -1);
  assert.equal(quizHtml.indexOf('<img'), -1);
  assert.ok(quizHtml.indexOf('&lt;img') !== -1);
  assert.equal(ls.store.wc_math_quest_v1, undefined);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
});

test('H9-8 自定义路线继承 P0：selfCheck 预设回退、只读通关徽章不写主线、custom jump 先 ensureCourse', () => {
  const dom = createDom();
  const ms = createMathStorage({ g6_u3_l1: { stars: 3 } });
  const ls = createLocalStorage();
  const toasts = [];
  const { curriculum, callbacks } = makeJumpStubs();
  const navBtn = makeElement('button');
  const chip = makeElement('button');
  const tabMap = makeElement('div');
  dom.registry.set('tab-map', tabMap);
  dom.document._selectors.set('.nav-item[data-target="map"]', navBtn);
  dom.document._selectors.set('#course-rail .course-chip[data-course="g6"]', chip);

  const env = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: ms,
    MathCurriculum: curriculum,
    MathAppBridge: { showToast(msg) { toasts.push(msg); } },
    document: dom.document
  });
  const P = env.paths;
  const D = P._debug;
  const map = D.buildIndexMap();
  const raw = makeRawRoute();
  raw.nodes[0] = makeRawNode('g6_u3', 'basic', {
    selfCheck: { prompt: '', options: ['只有一个'], answer: 9, explain: '' }
  });
  const check = D.validateCustomRoute(raw, '短视频剪辑', map);
  assert.equal(check.ok, true, JSON.stringify(check.errors));
  const presetNode = findNodeByUnitId(P, 'engineering', 'g6_u3');
  assert.equal(check.route.nodes.find((n) => n.unitId === 'g6_u3').selfCheck.prompt, presetNode.selfCheck.prompt);
  const saved = D.saveCustomRoute(check.route, '短视频剪辑');
  assert.ok(saved);
  P.open(saved.id);

  const routeHtml = dom.bodyHost.innerHTML;
  assert.ok(routeHtml.indexOf('🏆 已实战通关') !== -1);
  assert.ok(ms.calls.get > 0);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
  assert.equal(ls.store.wc_math_quest_v1, undefined);

  const sheet = patchSheet(dom);
  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-node', 'data-unit': 'g6_u3' }));
  assert.ok(sheet.body.innerHTML.indexOf('🏆 已实战通关') !== -1);
  assert.ok(sheet.body.innerHTML.indexOf(presetNode.selfCheck.prompt) !== -1);
  const setBefore = ls.calls.set.length;
  const msSetBefore = ms.calls.setSetting;
  sheet.modal.dispatch('click', actionEvent({
    'data-ind-action': 'selfcheck-answer',
    'data-unit': 'g6_u3',
    'data-choice': String(presetNode.selfCheck.answer)
  }));
  assert.ok(sheet.foot.innerHTML.indexOf('data-ind-action="mastered-next"') !== -1);
  assert.equal(ls.calls.set.length, setBefore);
  assert.equal(ms.calls.setSetting, msSetBefore);
  assert.equal(ms.calls.save, 0);
  assert.equal(ms.calls.completeLevel, 0);
  assert.equal(ms.calls.loseHeart, 0);
  assert.equal(ls.store.wc_math_quest_v1, undefined);

  // 自定义路线节点跳转：沿用节点权威 primaryLevelId/courseId，并先 ensureCourse
  sheet.modal.dispatch('click', actionEvent({ 'data-ind-action': 'jump-level', 'data-unit': 'g6_u3' }));
  assert.equal(sheet.modal.hidden, true);
  assert.equal(curriculum.calls.ensureCourse.length, 1);
  assert.equal(curriculum.calls.ensureCourse[0], 'g6');
  assert.equal(callbacks.length, 1);
  curriculum.setReady(true);
  callbacks[0]();
  assert.equal(ms.calls.setSetting, 1);
  assert.equal(ms.state.lastSetting[0], 'mapCourse');
  assert.equal(ms.state.lastSetting[1], 'g6');
  assert.equal(chip.clicked || 0, 1);
  assert.ok(toasts.some((t) => t.indexOf('正在加载课程内容') !== -1));
});

test('H9-9 自定义输入键盘：Enter 提交并 preventDefault，Escape 关闭，关闭后不误触发', async () => {
  const ls = createLocalStorage();
  const dom = createDom();
  const toasts = [];
  const fetchCalls = [];
  const env = loadEnv({
    index: REAL_INDEX,
    localStorage: ls,
    MathStorage: createMathStorage({}),
    document: dom.document,
    MathAppBridge: { showToast(m) { toasts.push(m); } },
    fetch: async () => {
      fetchCalls.push(1);
      return makeStreamResponse(makeSseText([
        { d: JSON.stringify(makeRawRoute({ name: '键盘路线' })) },
        { done: true }
      ]));
    }
  });
  const P = env.paths;
  const sheet = patchSheet(dom);
  const input = ensureCustomInput(dom, '短视频剪辑');

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-custom' }));
  let prevented = 0;
  dom.document.activeElement = input;
  dom.document.dispatch('keydown', {
    key: 'Enter',
    keyCode: 13,
    target: input,
    preventDefault() { prevented++; }
  });
  assert.equal(prevented, 1);
  assert.equal(fetchCalls.length, 1);
  await flushAsync(12);
  assert.equal(P._debug.getState().customPaths.length, 1);
  assert.equal(P._debug.getState().customPaths[0].name, '键盘路线');
  assert.equal(sheet.modal.hidden, true);

  dom.bodyHost.dispatch('click', actionEvent({ 'data-ind-action': 'open-custom' }));
  assert.equal(sheet.modal.hidden, false);
  dom.document.activeElement = input;
  dom.document.dispatch('keydown', { key: 'Escape', keyCode: 27, target: input });
  assert.equal(sheet.modal.hidden, true);
  assert.equal(fetchCalls.length, 1);
  // 弹层关闭后 Enter 不应再提交
  dom.document.dispatch('keydown', {
    key: 'Enter',
    keyCode: 13,
    target: input,
    preventDefault() { prevented++; }
  });
  assert.equal(prevented, 1);
  assert.equal(fetchCalls.length, 1);
  assert.ok(toasts.some((m) => m.indexOf('已生成自定义路线「键盘路线」（6 课）') !== -1));
});
