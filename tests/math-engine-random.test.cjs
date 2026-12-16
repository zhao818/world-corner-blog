const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const jsDir = path.join(__dirname, '../static/math/js');
const source = name => fs.readFileSync(path.join(jsDir, name + '.js'), 'utf8');

function seeded(seed) {
  let state = seed >>> 0;
  return function () {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scripted(values, fallback = 0.5) {
  let index = 0;
  function next() {
    next.calls += 1;
    return index < values.length ? values[index++] : fallback;
  }
  next.calls = 0;
  return next;
}

function load({ random = Math.random, extra = [] } = {}) {
  const window = {};
  const math = Object.create(Math);
  math.random = random;
  const context = vm.createContext({ window, Math: math });
  for (const name of ['html-utils', 'engine', ...extra]) vm.runInContext(source(name), context);
  return { window, math, engine: window.MathEngine, helpers: window.MathQuestHelpers };
}

function assertAperiodic(sequence, label) {
  const end = Math.floor(sequence.length / 2);
  for (let period = 3; period <= end; period += 1) {
    let periodic = true;
    for (let i = period; i < sequence.length; i += 1) {
      if (sequence[i] !== sequence[i - period]) { periodic = false; break; }
    }
    assert.equal(periodic, false, label + ' repeats with fixed period ' + period);
  }
}

test('nextInt redraws a collision randomly instead of adding one', () => {
  const random = scripted([0.49, 0.75, 0.25]);
  const { engine } = load({ random });
  assert.equal(engine.util.nextInt('collision', 0, 9), 7);
  // The second base draw lands on 7 again; +1 would return 8, redraw returns 2.
  assert.equal(engine.util.nextInt('collision', 0, 9), 2);
  assert.equal(random.calls, 3);
});

test('nextInt and nextPattern stay bounded when every random draw collides', () => {
  const random = scripted([0.5], 0.85);
  const { engine } = load({ random });
  assert.equal(engine.util.nextInt('stuck', 0, 9), 8);
  const value = engine.util.nextInt('stuck', 0, 9);
  assert.ok(Number.isInteger(value) && value >= 0 && value <= 9);
  assert.notEqual(value, 8);
  assert.ok(random.calls <= 64, 'retry attempts must be capped, got ' + random.calls);

  const patternRandom = scripted([], 0.5);
  const patternEngine = load({ random: patternRandom }).engine;
  let previous = -1;
  for (let i = 0; i < 24; i += 1) {
    const pick = patternEngine.util.nextPattern('stuck-pattern', 4);
    assert.ok(Number.isInteger(pick) && pick >= 0 && pick < 4);
    assert.notEqual(pick, previous);
    previous = pick;
  }
  assert.ok(patternRandom.calls <= 64 * 24);
});

test('nextPattern picks randomly and avoids consecutive repeats with capped retries', () => {
  const random = scripted([0.5, 0.5, 0.25]);
  const { engine } = load({ random });
  assert.equal(engine.util.nextPattern('pick', 4), 2);
  // Second draw repeats 2, so it must redraw instead of cycling to 3.
  assert.equal(engine.util.nextPattern('pick', 4), 1);
  assert.equal(random.calls, 3);
});

test('nextInt streams from one seed are uniform and aperiodic across 100 trials', () => {
  const { engine, math } = load();
  const total = 5000;
  const buckets = 10;
  for (let trial = 0; trial < 100; trial += 1) {
    math.random = seeded((0x12345678 + trial * 0x9e3779b9) >>> 0);
    const id = 'int_prop_' + trial;
    const counts = new Array(buckets).fill(0);
    const sequence = [];
    for (let i = 0; i < total; i += 1) {
      const value = engine.util.nextInt(id, 0, 9);
      assert.ok(Number.isInteger(value) && value >= 0 && value <= 9);
      if (i) assert.notEqual(value, sequence[i - 1]);
      counts[value] += 1;
      sequence.push(value);
    }
    const expected = total / buckets;
    counts.forEach((count, value) => {
      assert.ok(Math.abs(count - expected) <= expected * 0.2,
        'trial ' + trial + ' value ' + value + ' appeared ' + count + ' times');
    });
    assertAperiodic(sequence, 'nextInt trial ' + trial);
  }

  const seed = 0xdeadbeef;
  const first = load({ random: seeded(seed) }).engine;
  const second = load({ random: seeded(seed) }).engine;
  const left = Array.from({ length: 200 }, () => first.util.nextInt('repro', 0, 9));
  const right = Array.from({ length: 200 }, () => second.util.nextInt('repro', 0, 9));
  assert.deepEqual(left, right);
});

test('nextPattern streams from one seed are uniform and aperiodic across 100 trials', () => {
  const { engine, math } = load();
  const total = 4000;
  const choices = 4;
  for (let trial = 0; trial < 100; trial += 1) {
    math.random = seeded((0x2468ace0 + trial * 0x85ebca6b) >>> 0);
    const id = 'pattern_prop_' + trial;
    const counts = new Array(choices).fill(0);
    const sequence = [];
    for (let i = 0; i < total; i += 1) {
      const value = engine.util.nextPattern(id, choices);
      assert.ok(Number.isInteger(value) && value >= 0 && value < choices);
      if (i) assert.notEqual(value, sequence[i - 1]);
      counts[value] += 1;
      sequence.push(value);
    }
    const expected = total / choices;
    counts.forEach((count, value) => {
      assert.ok(Math.abs(count - expected) <= expected * 0.2,
        'trial ' + trial + ' value ' + value + ' appeared ' + count + ' times');
    });
    assertAperiodic(sequence, 'nextPattern trial ' + trial);
  }

  const seed = 0xcafebabe;
  const first = load({ random: seeded(seed) }).engine;
  const second = load({ random: seeded(seed) }).engine;
  const left = Array.from({ length: 200 }, () => first.util.nextPattern('repro', 4));
  const right = Array.from({ length: 200 }, () => second.util.nextPattern('repro', 4));
  assert.deepEqual(left, right);
});

test('content-core authoring int also redraws instead of stepping by one', () => {
  const random = scripted([0.5, 0.5, 0.2]);
  const { helpers } = load({ random, extra: ['content-core'] });
  assert.equal(helpers.int('author_int', 0, 9), 5);
  assert.equal(helpers.int('author_int', 0, 9), 2);
  assert.equal(random.calls, 3);
});
