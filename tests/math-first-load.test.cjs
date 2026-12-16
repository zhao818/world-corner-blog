const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const INDEX_HTML = fs.readFileSync(path.join(ROOT, 'static', 'math', 'index.html'), 'utf8');
const ADV_EXPLORE_JS = fs.readFileSync(path.join(ROOT, 'static', 'math', 'js', 'advanced-explore.js'), 'utf8');
const PLACEMENT_JS = fs.readFileSync(path.join(ROOT, 'static', 'math', 'js', 'placement.js'), 'utf8');

test('index.html does not eagerly load js/content/advanced.js', () => {
  assert.equal(/src=["']js\/content\/advanced\.js/.test(INDEX_HTML), false);
});

function createElementStub() {
  const listeners = new Map();
  return {
    options: [],
    selectedIndex: 0,
    textContent: '',
    value: '',
    hidden: false,
    open: false,
    parentNode: null,
    listeners,
    appendChild(child) {
      child.parentNode = this;
      this.options.push(child);
      return child;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, ev = {}) {
      for (const fn of listeners.get(type) || []) fn(ev);
    },
    querySelectorAll() {
      return [];
    },
  };
}

test('bindWarmup defers loading advanced.js until details opens, then binds units', () => {
  const picker = createElementStub();
  const start = createElementStub();
  const goBtn = createElementStub();
  const form = createElementStub();
  const root = createElementStub();
  root.querySelector = (sel) => {
    if (sel === '[data-adv-unit]') return picker;
    if (sel === '[data-adv-start]') return start;
    if (sel === '[data-adv-go]') return goBtn;
    if (sel === '[data-adv-warmup]') return form;
    return null;
  };

  let loaded = false;
  let loadCalls = 0;
  const fakeDef = {
    id: 'advanced',
    units: [
      {
        id: 'adv_u1',
        title: '极限与连续',
        levels: [{ id: 'adv_u1_l1', title: '数列极限' }],
      },
    ],
  };

  const window = {
    MathStorage: { get: () => ({ completed: {} }) },
    MathContent: {
      isLoaded: (id) => id === 'advanced' && loaded,
      get: (id) => (id === 'advanced' && loaded ? fakeDef : null),
      load(id, cb) {
        loadCalls += 1;
        loaded = true;
        cb(null, fakeDef);
      },
    },
  };

  const document = {
    createElement: () => createElementStub(),
  };

  vm.runInNewContext(ADV_EXPLORE_JS, { window, document, console });

  let failed = false;
  const refresh = window.MathAdvancedExplore.bindWarmup(
    root,
    () => {},
    () => {},
    () => { failed = true; }
  );

  // 启动阶段不应发请求，也不应报失败
  assert.equal(loadCalls, 0);
  assert.equal(failed, false);
  refresh();

  // 展开 <details> 后触发按需加载并填充单元
  root.open = true;
  root.dispatch('toggle');
  assert.equal(loadCalls, 1);
  assert.equal(picker.options.length, 1);
  assert.match(picker.options[0].textContent, /极限与连续/);
  assert.match(start.textContent, /数列极限/);
});

test('bindWarmup invokes onFail when advanced.js fails to load', () => {
  const start = createElementStub();
  const goBtn = createElementStub();
  const root = createElementStub();
  root.querySelector = (sel) => {
    if (sel === '[data-adv-start]') return start;
    if (sel === '[data-adv-go]') return goBtn;
    return createElementStub();
  };

  const window = {
    MathContent: {
      isLoaded: () => false,
      get: () => null,
      load(_id, cb) {
        cb(new Error('network error'));
      },
    },
  };

  vm.runInNewContext(ADV_EXPLORE_JS, { window, document: { createElement: () => createElementStub() } });

  let failCount = 0;
  window.MathAdvancedExplore.bindWarmup(root, () => {}, () => {}, () => { failCount += 1; });
  root.open = true;
  root.dispatch('toggle');
  assert.equal(failCount, 1);
});

test('MathPlacement.open loads advanced.js on demand when not yet loaded', () => {
  let loadCalls = 0;
  let loaded = false;
  const elements = {
    'modal-backdrop': { hidden: true },
    'modal-title': { textContent: '' },
    'modal-body': {
      innerHTML: '',
      scrollTop: 0,
      querySelectorAll: () => [],
      querySelector: () => ({}),
    },
  };
  const window = {
    MathQuestHelpers: { shuffle: (arr) => arr.slice() },
    MathEngine: {
      typesetFractions() {},
      util: { shuffle: (arr) => (arr || []).slice(), escapeHtml: (s) => String(s) },
      generate: () => ({ promptHtml: '1+1=?', answer: '2', options: ['1', '2', '3'] }),
    },
    MathCurriculum: {
      getCourse: () => ({ id: 'arith', title: '算术' }),
      getUnitByLevelId: () => ({ id: 'u1', title: 'Unit 1', courseId: 'arith' }),
      getLevel: (id) => ({ id, title: 'Level 1', skillIds: ['s1'] }),
    },
    MathContent: {
      isLoaded: (id) => id === 'advanced' && loaded,
      get: () => null,
      load(id, cb) {
        loadCalls += 1;
        loaded = true;
        cb(null, null);
      },
    },
  };
  const document = {
    getElementById: (id) => elements[id] || null,
  };

  vm.runInNewContext(PLACEMENT_JS, { window, document, MathQuestHelpers: window.MathQuestHelpers });
  window.MathPlacement.open({});
  assert.equal(loadCalls, 1);
  assert.equal(elements['modal-backdrop'].hidden, false);
});
