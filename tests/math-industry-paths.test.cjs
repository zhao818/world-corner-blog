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
  const sandbox = {
    console: options.console || { warn() {}, log() {}, error() {} },
    setTimeout(fn, ms) {
      if (options.runTimers) fn();
      else timers.push({ fn, ms });
      return timers.length;
    },
    clearTimeout() {},
    __random: options.random || function () { return 0.5; }
  };
  if (options.document !== undefined) sandbox.document = options.document;
  sandbox.window = windowObj;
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
  assert.deepEqual(normNull, { version: 1, activeIndustry: null, paths: {} });
  const normBad = JSON.parse(JSON.stringify(dirtyP._debug.normalizeState('bad')));
  assert.deepEqual(normBad, { version: 1, activeIndustry: null, paths: {} });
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
  originalHooks.concat(newHooks).forEach((name) => {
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
