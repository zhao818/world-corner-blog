'use strict';

var assert = require('node:assert/strict');
var fs = require('node:fs');
var path = require('node:path');
global.window = global;
require('../../static/math/js/content-index.js');
require('../../static/math/js/curriculum.js');
fs.readdirSync(path.join(__dirname, '../../static/math/js/content-levels')).filter(function (file) {
  return file.endsWith('.js');
}).sort().forEach(function (file) {
  require('../../static/math/js/content-levels/' + file);
});
require('../../static/math/js/map3d.js');

var queued = Object.create(null);
var timestamp = 0;
var frameId = 0;
var layer;
var totals = { cases: 0, islands: 0, targets: 0, safe: 0, overview: 0, switched: 0, idle: 0, input: 0 };

global.requestAnimationFrame = function (callback) {
  queued[++frameId] = callback;
  return frameId;
};
global.cancelAnimationFrame = function (id) { delete queued[id]; };
global.OffscreenCanvas = function (width, height) {
  layer = new Canvas(width, height);
  return layer;
};

function Canvas(width, height) {
  this.width = width;
  this.height = height;
  this.style = {};
  this.widthCSS = width;
  this.heightCSS = height;
  this.events = Object.create(null);
  this.frames = 0;
  this.pending = [];
  this.calls = 0;
  var canvas = this;
  var state = {};
  var stack = [];
  var path = [];
  function count() { canvas.calls++; }
  function record(type, args) {
    canvas.pending.push({ type: type, args: Array.prototype.slice.call(args), fill: state.fillStyle });
  }
  this.context = new Proxy({}, {
    set: function (_, name, value) { state[name] = value; return true; },
    get: function (_, name) {
      return function () {
        count();
        var args = arguments;
        if (name === 'save') stack.push(Object.assign({}, state));
        if (name === 'restore') state = stack.pop();
        if (name === 'beginPath') path = [];
        if (name === 'arc') path.push({ args: Array.prototype.slice.call(args), type: 'arc' });
        if (name === 'fill') {
          path.forEach(function (entry) { record(entry.type, entry.args); });
        }
        if (name === 'fillText') record(name, args);
        if (name === 'drawImage') {
          canvas.frames++;
          canvas.pending = [];
        }
        if (name === 'measureText') return { width: args[0].length * 7 };
        if (name.indexOf('Gradient') >= 0) return { addColorStop: count };
      };
    }
  });
}
Canvas.prototype.getContext = function () { return this.context; };
Canvas.prototype.getBoundingClientRect = function () { return { width: this.widthCSS, height: this.heightCSS, left: 0, top: 0 }; };
Canvas.prototype.addEventListener = function (name, callback) { this.events[name] = callback; };
Canvas.prototype.removeEventListener = function (name) { delete this.events[name]; };
Canvas.prototype.emit = function (name, x, y, id, delta) {
  this.events[name]({ clientX: x, clientY: y, pointerId: id || 1, deltaY: delta, preventDefault: function () {} });
};

function flush() {
  var frames = 0, ids = Object.keys(queued);
  while (ids.length) {
    assert.ok(frames++ < 90, 'a camera flight should settle within 90 frames');
    timestamp += 16;
    ids.forEach(function (id) {
      var callback = queued[id];
      delete queued[id];
      if (callback) callback(timestamp);
    });
    ids = Object.keys(queued);
  }
  return frames;
}

function course(id) {
  return MathCurriculum.getCourse(id).units.map(function (key) { return MathCurriculum.getUnitById(key); });
}

function synthetic(count) {
  return Array.from({ length: count }, function (_, i) {
    var levels = count === 1 ? 1 : i % 12 + 1;
    return {
      id: 'island-' + i,
      title: '测试单元 ' + (i + 1),
      levels: Array.from({ length: levels }, function (_, j) {
        return { id: 'island-' + i + '-' + j, title: '关卡 ' + (j + 1), isBoss: j === levels - 1, index: j + 1 };
      })
    };
  });
}

function isLegacy(units) { return units.length === 5 && units[0].id === 'u1_ratios'; }
function beaconCores(canvas, legacy) {
  return canvas.pending.filter(function (entry) {
    if (legacy) return entry.type === 'fillText' && '✦✓♛•⌑'.indexOf(entry.args[0]) >= 0;
    var opacity = String(entry.fill).slice(-6);
    return entry.type === 'arc' && (opacity === ',0.15)' || opacity === ',0.35)');
  }).map(function (entry) {
    return legacy ? entry.args.slice(1, 3) : entry.args.slice(0, 2);
  });
}

function safe(x, y, width, height, padX, padY) {
  return x - padX >= 0 && x + padX <= width && y - padY >= 44 && y + padY <= height - 38 &&
    (x + padX <= width - 50 || y - padY >= 195);
}

function checkCurrent(canvas, map, level, legacy) {
  var w = canvas.widthCSS, h = canvas.heightCSS;
  var bubbles = canvas.pending.filter(function (entry) { return entry.type === 'fillText' && entry.args[0] === '出 发'; });
  assert.equal(bubbles.length, 1, 'exactly one start bubble');
  var x = bubbles[0].args[1], y = bubbles[0].args[2];
  assert.ok(safe(x, y, w, h, legacy ? 18 : 24, legacy ? 10 : 13), 'start pill is safe: ' + [x, y, w, h]);
  assert.equal(map.hitTest(x, y), level, 'start pill selects current level');
  var point = beaconCores(canvas, legacy).filter(function (p) { return map.hitTest(p[0], p[1]) === level; })[0];
  assert.ok(point && safe(point[0], point[1], w, h, 10, 12), 'current beacon is safe: ' + (point || 'missing'));
  totals.safe++;
}

function checkOverview(canvas, units, legacy) {
  var points = beaconCores(canvas, legacy);
  var count = units.reduce(function (sum, unit) { return sum + unit.levels.length; }, 0);
  assert.equal(points.length, count, 'overview draws every beacon: ' + units.length);
  points.forEach(function (p) {
    assert.ok(p[0] >= 6 && p[0] <= canvas.widthCSS - 6 && p[1] >= 6 && p[1] <= canvas.heightCSS - 6,
      'overview beacon has a 6px margin: ' + p);
    totals.overview++;
  });
}

function checkFocus(canvas, map, unit, legacy) {
  map.focusUnit(unit.id);
  flush();
  var points = beaconCores(canvas, legacy);
  var seen = new Set();
  var targets = points.map(function (p) {
    return { p: p, level: map.hitTest(p[0], p[1]) };
  }).filter(function (hit) {
    if (unit.levels.indexOf(hit.level) < 0 || seen.has(hit.level.id)) return false;
    seen.add(hit.level.id);
    return true;
  });
  assert.equal(targets.length, unit.levels.length,
    'each focused beacon can be selected at its center: ' + unit.id);
  if (!legacy) {
    var pads = canvas.pending.filter(function (entry) {
      return entry.type === 'arc' && (entry.fill === 'rgba(172,255,206,.23)' || entry.fill === 'rgba(28,50,74,.13)');
    });
    assert.equal(pads.length, unit.levels.length, 'focused beacons have individual interaction halos');
    pads.forEach(function (entry) { assert.ok(entry.args[2] >= 22, 'interaction halo radius'); });
    if (unit.levels.some(function (level) { return level.isBoss; })) {
      assert.ok(canvas.pending.some(function (entry) {
        return entry.type === 'fillText' && entry.args[0].indexOf('🏆 ') === 0;
      }), 'focused island displays its boss label');
    }
  }
  targets.forEach(function (hit) {
    var found = false;
    for (var i = 0; i < 32; i++) {
      var angle = i * Math.PI / 16;
      if (map.hitTest(hit.p[0] + Math.cos(angle) * 21.9, hit.p[1] + Math.sin(angle) * 21.9) === hit.level) found = true;
    }
    assert.ok(found, 'beacon has a selectable edge at radius 21.9: ' + hit.level.id);
    totals.targets++;
  });
  totals.islands++;
}

function checkIdle(canvas, map) {
  var frames = canvas.frames;
  assert.equal(flush(), 0, 'no callbacks remain after the flight');
  assert.equal(canvas.frames, frames, 'idle leaves the frame untouched');
  var before = canvas.calls, staticBefore = layer.calls;
  map.updateData({ completed: {} });
  assert.equal(flush(), 1, 'a data-only update draws one frame');
  assert.equal(layer.calls, staticBefore, 'a data-only repaint reuses the static layer');
  totals.idle++;
  return canvas.calls - before;
}

function checkInput(canvas, map, level, unit, index) {
  var bubble = canvas.pending.filter(function (entry) { return entry.type === 'fillText' && entry.args[0] === '出 发'; })[0];
  var x = bubble.args[1], y = bubble.args[2];
  canvas.selected = [];
  canvas.emit('pointerdown', x, y);
  canvas.emit('pointerup', x, y);
  assert.equal(canvas.selected.length, 1, 'a tap selects one level');
  assert.equal(canvas.selected[0].level, level);
  assert.equal(canvas.selected[0].meta.isCurrent, true);
  assert.equal(canvas.selected[0].meta.unlocked, true);
  var record = { perfect: true };
  var completed = {};
  completed[level.id] = record;
  map.updateData({ completed: completed });
  flush();
  canvas.emit('pointerdown', x, y);
  canvas.emit('pointerup', x, y);
  assert.equal(canvas.selected[1].meta.record, record);
  assert.equal(canvas.selected[1].meta.perfect, true);
  assert.equal(canvas.selected[1].meta.cleared, true);
  assert.equal(canvas.selected[1].meta.unit, unit);
  var selected = canvas.selected.length;
  canvas.emit('pointerdown', 100, 230);
  canvas.emit('pointermove', 130, 250);
  canvas.emit('pointerup', 130, 250);
  assert.ok(flush() > 1, 'drag and inertia repaint');
  canvas.emit('wheel', 100, 230, 1, -120);
  assert.ok(flush() >= 1, 'wheel zoom repaints');
  canvas.emit('pointerdown', 90, 250, 1);
  canvas.emit('pointerdown', 180, 250, 2);
  canvas.emit('pointermove', 210, 250, 2);
  canvas.emit('pointerup', 210, 250, 2);
  canvas.emit('pointerup', 90, 250, 1);
  assert.ok(flush() >= 1, 'pinch zoom repaints');
  assert.equal(canvas.selected.length, selected, 'gestures do not produce taps');
  if (unit.levels.length > 1) {
    var next = unit.levels[(index + 1) % unit.levels.length];
    map.updateData({ nextLevelId: next.id });
    assert.ok(flush() > 1, 'progress-only nextLevelId change starts a flight');
    checkCurrent(canvas, map, next, false);
  }
  totals.input++;
}

function mount(canvas, units, level, skin) {
  canvas.selected = [];
  return MathMap3D.mount(canvas, {
    units: units, nextLevelId: level.id, skin: skin,
    onSelectLevel: function (selected, meta) { canvas.selected.push({ level: selected, meta: meta }); }
  });
}

var core = MathCurriculum.UNITS.filter(function (unit) { return unit.courseId === 'core'; });
var alg2 = course('alg2');
var courses = [synthetic(1), course('trig'), core, course('bgeo'), course('hgeo'), alg2, synthetic(20)];
assert.deepEqual(courses.map(function (units) { return units.length; }), [1, 4, 5, 8, 9, 13, 20]);

['ascend', 'galaxy'].forEach(function (skin) {
  [[358, 486], [390, 790]].forEach(function (size) {
    courses.forEach(function (units) {
      var count = units.length, legacy = isLegacy(units);
      var unit = units[count - 1], level = unit.levels[unit.levels.length - 1];
      var canvas = new Canvas(size[0], size[1]);
      var map = mount(canvas, units, level, skin);
      try {
        flush();
        checkCurrent(canvas, map, level, legacy);
        map.resetCamera();
        flush();
        checkOverview(canvas, units, legacy);
        checkCurrent(canvas, map, level, legacy);
        var overviewCalls = count === 13 && size[0] === 358 ? checkIdle(canvas, map) : 0;
        units.forEach(function (island) { checkFocus(canvas, map, island, legacy); });
        map.focusCurrent();
        flush();
        checkCurrent(canvas, map, level, legacy);
        checkIdle(canvas, map);
        if (count === 13) checkInput(canvas, map, level, unit, unit.levels.length - 1);

        var first = core[0].levels[0];
        map.updateData({ units: core, completed: {}, nextLevelId: first.id });
        flush();
        checkCurrent(canvas, map, first, true);
        var incoming = alg2[0].levels[0];
        map.updateData({ units: alg2, completed: {}, nextLevelId: incoming.id });
        assert.ok(flush() > 1, 'course switch animates the camera');
        checkCurrent(canvas, map, incoming, false);
        totals.switched++;
        if (count === 13) {
          map.zoomBy(100);
          flush();
          canvas.emit('wheel', 100, 230, 1, 120);
          flush();
          map.zoomBy(-100);
          flush();
          checkOverview(canvas, alg2, false);
          map.setSkin(skin === 'ascend' ? 'galaxy' : 'ascend');
          flush();
          checkOverview(canvas, alg2, false);
          canvas.widthCSS = size[0] === 358 ? 390 : 358;
          canvas.heightCSS = size[1] === 486 ? 790 : 486;
          map.resize();
          flush();
          checkOverview(canvas, alg2, false);
          checkCurrent(canvas, map, incoming, false);
          canvas.widthCSS = size[0];
          canvas.heightCSS = size[1];
          map.resize();
          map.setSkin(skin);
          map.focusCurrent();
          flush();
          assert.ok(flush() === 0, 'skin and canvas resize settle');
        }
        if (count === 13 && size[0] === 358) {
          var after = checkIdle(canvas, map);
          assert.ok(after > 0, 'stationary repaint still draws the map');
          assert.ok(after < overviewCalls, 'stationary repaint reuses the static layer instead of a full overview');
          console.log(skin + ' · 13 units / 90 beacons · stationary repaint: ' + after +
            ' Canvas calls (full overview: ' + overviewCalls + '); idle: 0 frames');
        }
        map.resetCamera();
        assert.equal(Object.keys(queued).length, 1, 'destroy test has a pending frame');
        map.destroy();
        assert.equal(Object.keys(queued).length, 0, 'destroy cancels pending frame');
        assert.equal(Object.keys(canvas.events).length, 0, 'destroy unregisters canvas input');
        assert.equal(flush(), 0, 'destroyed map cannot render');
        totals.cases++;
      } catch (error) {
        console.error(skin + ' ' + size.join('×') + ' N=' + count);
        throw error;
      } finally {
        map.destroy();
      }
    });
  });
});

console.log(JSON.stringify(totals));
