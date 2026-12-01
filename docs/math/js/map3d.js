/* Math Quest: dependency-free 3D canvas map. */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var vec = function (x, y, z) { return { x: x, y: y, z: z }; };
  var add = function (a, b) { return vec(a.x + b.x, a.y + b.y, a.z + b.z); };
  var sub = function (a, b) { return vec(a.x - b.x, a.y - b.y, a.z - b.z); };
  var scale = function (a, n) { return vec(a.x * n, a.y * n, a.z * n); };
  var dot = function (a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; };
  var length = function (a) { return Math.sqrt(dot(a, a)); };
  var norm = function (a) { var n = length(a) || 1; return scale(a, 1 / n); };
  var hash = function (n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function mount(canvas, options) {
    if (!canvas || typeof canvas.getContext !== 'function') throw new TypeError('MathMap3D.mount requires a canvas element');
    options = options || {};
    var ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    if (!ctx) throw new Error('Canvas 2D context is unavailable');
    var units = Array.isArray(options.units) ? options.units : [];
    var completed = options.completed || {};
    var nextLevelId = options.nextLevelId || '';
    var skin = options.skin === 'galaxy' ? 'galaxy' : 'ascend';
    var onSelect = typeof options.onSelectLevel === 'function' ? options.onSelectLevel : function () {};
    var onHover = typeof options.onHoverChange === 'function' ? options.onHoverChange : function () {};
    var destroyed = false;
    var rafId = 0;
    var width = 1, height = 1, dpr = 1;
    var now = 0, lastFrame = 0;
    var hoverLevel = null;
    var pointerMap = Object.create(null);
    var drag = null;
    var pinch = null;
    var movement = { yaw: 0, rise: 0 };
    var flight = null;
    var originalTouchAction = canvas.style ? canvas.style.touchAction : '';
    var nodes = [];
    var unitsById = Object.create(null);
    var levelById = Object.create(null);
    var levelOrder = [];
    var projectedNodes = [];
    var labelRects = [];
    var currentBubbleRect = null;
    var frame = 0;
    var camera = { tx: 0, ty: 5.4, tz: 0, yaw: 0.28, pitch: 0.66, distance: 23 };
    var home = { tx: 0, ty: 5.1, tz: 0, yaw: 0.34, pitch: 0.68, distance: 23 };
    var camBasis = null;
    var color = skin === 'galaxy'
      ? { sky0: '#071226', sky1: '#111d42', sky2: '#321d62', land: '#17264a', path: '#74d9ff', gold: '#ffe59a', glow: '#7df4ff', accent: '#cb8bff', dark: '#101a34' }
      : { sky0: '#102b50', sky1: '#5c91b7', sky2: '#f4bc78', land: '#247b83', path: '#b2fff1', gold: '#ffe398', glow: '#67f5c7', accent: '#f4d17a', dark: '#10263c' };

    if (canvas.style) canvas.style.touchAction = 'none';

    function flatten() {
      nodes = [];
      unitsById = Object.create(null);
      levelById = Object.create(null);
      levelOrder = [];
      units.forEach(function (unit, ui) {
        if (!unit || !Array.isArray(unit.levels)) return;
        unitsById[unit.id] = unit;
        unit.levels.forEach(function (level, li) {
          if (!level || !level.id) return;
          var index = nodes.length;
          var count = unit.levels.length;
          var t = count <= 1 ? 0.5 : li / (count - 1);
          var radii = [4.7, 4.1, 3.55, 3.25, 2.95];
          var unitRadius = radii[ui] || 2.8;
          var turn = t * Math.PI * 2.12 + ui * 0.88 - 0.95;
          var rises = [0.5 + t * 0.7, 4.6 + t * 1.15, 9.0 + t * 1.25, 13.4 + t * 1.25, 17.6 + t * 1.3];
          var rise = rises[ui] != null ? rises[ui] : (17.6 + (ui - 4) * 4.2 + t * 1.2);
          var wobble = Math.sin(li * 2.15 + ui) * 0.44;
          var p = vec(Math.cos(turn) * unitRadius + wobble, rise, Math.sin(turn) * unitRadius * 0.82 + (ui - 2) * 0.9);
          var node = { level: level, unit: unit, unitIndex: ui, localIndex: li, index: index, p: p, radius: level.isBoss ? 0.77 : 0.57 };
          nodes.push(node);
          levelById[level.id] = node;
          levelOrder.push(level.id);
        });
      });
    }
    flatten();

    function resize() {
      if (destroyed) return;
      var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
      var cssW = rect && rect.width ? rect.width : (canvas.clientWidth || canvas.width || 640);
      var cssH = rect && rect.height ? rect.height : (canvas.clientHeight || canvas.height || 480);
      width = Math.max(1, Math.round(cssW));
      height = Math.max(1, Math.round(cssH));
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      var pixelW = Math.max(1, Math.round(width * dpr));
      var pixelH = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== pixelW) canvas.width = pixelW;
      if (canvas.height !== pixelH) canvas.height = pixelH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function basis() {
      var cp = Math.cos(camera.pitch), sp = Math.sin(camera.pitch);
      var sy = Math.sin(camera.yaw), cy = Math.cos(camera.yaw);
      var target = vec(camera.tx, camera.ty, camera.tz);
      var pos = add(target, vec(sy * cp * camera.distance, sp * camera.distance, cy * cp * camera.distance));
      var forward = norm(sub(target, pos));
      var right = norm(vec(cy, 0, -sy));
      var up = norm(vec(-sy * sp, cp, -cy * sp));
      var focal = Math.min(width, height) * 0.91;
      camBasis = { pos: pos, right: right, up: up, forward: forward, focal: focal, cx: width * 0.5, cy: height * 0.54 };
    }

    function project(p) {
      if (!camBasis) basis();
      var rel = sub(p, camBasis.pos);
      var depth = dot(rel, camBasis.forward);
      if (depth < 0.25) return null;
      return { x: camBasis.cx + dot(rel, camBasis.right) * camBasis.focal / depth,
        y: camBasis.cy - dot(rel, camBasis.up) * camBasis.focal / depth, depth: depth,
        scale: camBasis.focal / depth };
    }

    function screenPoly(points, fill, alpha, stroke, lineWidth) {
      var projected = [];
      for (var i = 0; i < points.length; i++) {
        var pp = project(points[i]);
        if (!pp) return;
        projected.push(pp);
      }
      ctx.globalAlpha = alpha == null ? 1 : alpha;
      ctx.beginPath();
      ctx.moveTo(projected[0].x, projected[0].y);
      for (var j = 1; j < projected.length; j++) ctx.lineTo(projected[j].x, projected[j].y);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth || 1; ctx.stroke(); }
      ctx.globalAlpha = 1;
    }

    function face(list, pts, fill, stroke) {
      var center = vec(0, 0, 0);
      pts.forEach(function (p) { center = add(center, p); });
      center = scale(center, 1 / pts.length);
      var pr = project(center);
      if (pr) {
        var e1 = sub(pts[1], pts[0]), e2 = sub(pts[2], pts[0]);
        var normal = norm(vec(e1.y * e2.z - e1.z * e2.y, e1.z * e2.x - e1.x * e2.z, e1.x * e2.y - e1.y * e2.x));
        var sun = norm(vec(-0.48, 0.82, 0.31));
        var lambert = 0.68 + Math.abs(dot(normal, sun)) * 0.48;
        list.push({ pts: pts, fill: /^#[\da-f]{6}$/i.test(fill) ? shade(fill, lambert) : fill, stroke: stroke || null, depth: pr.depth });
      }
    }

    function coneFaces(list, x, y, z, radius, h, sides, palette, seed) {
      var base = [];
      for (var i = 0; i < sides; i++) {
        var a = i * TAU / sides + seed;
        base.push(vec(x + Math.cos(a) * radius, y, z + Math.sin(a) * radius));
      }
      var top = vec(x + (hash(seed * 51) - 0.5) * radius * 0.3, y + h, z + (hash(seed * 92) - 0.5) * radius * 0.3);
      for (var k = 0; k < sides; k++) {
        var light = (Math.sin(seed + k * 1.7) + 1) * 0.5;
        face(list, [base[k], base[(k + 1) % sides], top], palette[Math.floor(light * (palette.length - 0.01))]);
      }
      for (var b = 1; b < sides - 1; b++) face(list, [base[0], base[b], base[b + 1]], palette[0]);
    }

    function terrainFaces(list, time) {
      // Floating archipelago foundations, with faceted shores and layered cliffs.
      var islands = skin === 'galaxy'
        ? [
          { x: -7, y: -0.3, z: -3, r: 5.4 },
          { x: 6, y: 4, z: -4, r: 4.5 },
          { x: 0, y: 8.6, z: -5, r: 4.8 },
          { x: -4.2, y: 13.0, z: -2.2, r: 4.4 },
          { x: 3.6, y: 17.2, z: -1.5, r: 4.2 }
        ]
        : [
          { x: -1, y: -0.8, z: 0, r: 10.7 },
          { x: 0, y: 4.0, z: -1.5, r: 7.7 },
          { x: 0.6, y: 8.5, z: -2.4, r: 6.9 },
          { x: -0.5, y: 12.9, z: -1.2, r: 5.8 },
          { x: 0.4, y: 17.1, z: -0.6, r: 5.2 }
        ];
      islands.forEach(function (island, ii) {
        var seg = 12;
        var ring = [];
        for (var j = 0; j < seg; j++) {
          var a = j * TAU / seg + ii * 0.3;
          var r = island.r * (0.86 + hash(ii * 100 + j) * 0.26);
          ring.push(vec(island.x + Math.cos(a) * r, island.y + Math.sin(a * 2.1) * 0.28, island.z + Math.sin(a) * r * 0.67));
        }
        for (var q = 0; q < seg; q++) {
          var next = (q + 1) % seg;
          var mid = vec(island.x, island.y - 0.42, island.z);
          var landFill = skin === 'galaxy'
            ? (q % 3 === 0 ? '#263b69' : '#1a2b51')
            : (ii === 0 ? (q % 3 === 0 ? '#28a7a0' : '#187985')
              : (ii === 1 ? (q % 3 === 0 ? '#a5e7f3' : '#78bfd7')
                : (ii === 2 ? (q % 3 === 0 ? '#b18ac8' : '#8063ad')
                  : (ii === 3 ? (q % 3 === 0 ? '#5eead4' : '#0f766e')
                    : (q % 3 === 0 ? '#93c5fd' : '#1d4ed8')))));
          face(list, [ring[q], ring[next], mid], landFill);
        }
        // Warm summit plate over the elevated islands.
        if (skin === 'ascend' && ii > 0) {
          var top = vec(island.x, island.y + 0.05, island.z);
          var plates = [
            null,
            ['#d8f6f4', '#91d2e0', '#c6eff2'],
            ['#704a95', '#8e67a9', '#c39773'],
            ['#ccfbf1', '#5eead4', '#2dd4bf'],
            ['#dbeafe', '#93c5fd', '#fcd34d']
          ];
          var pal = plates[ii] || plates[4];
          for (var t = 0; t < seg; t++) face(list, [top, ring[t], ring[(t + 1) % seg]], pal[t % 3]);
        }
      });

      if (skin === 'ascend') {
        // A faceted sea plane, broken into undulating squares.
        var seaSize = 21, step = 2;
        for (var x = -seaSize; x < seaSize; x += step) for (var z = -seaSize; z < seaSize; z += step) {
          var wave = Math.sin(x * 0.38 + time * 0.0012) * 0.08 + Math.cos(z * 0.32 - time * 0.001) * 0.07;
          var pts = [vec(x, -1.22 + wave, z), vec(x + step, -1.22 + wave * 0.7, z), vec(x + step, -1.22 + wave, z + step), vec(x, -1.22 + wave * 0.8, z + step)];
          face(list, pts, ((x / step + z / step) % 2 === 0) ? '#145b78' : '#176b85', '#238da0');
        }
        // Ice ridges and the broad purple-gold summit.
        coneFaces(list, -4.7, 3.9, -3.6, 3.0, 3.1, 7, ['#426f9b', '#8ed5e1', '#b8ebeb', '#689ab8'], 2.7);
        coneFaces(list, 4.8, 4.0, -4.5, 3.2, 3.8, 8, ['#31587d', '#a5ddec', '#d9f4f1', '#5689a9'], 1.8);
        coneFaces(list, 0.3, 8.8, -4.3, 4.0, 5.8, 9, ['#493b73', '#735692', '#9879a7', '#d3a76b', '#b78a5f'], 0.7);
        coneFaces(list, -2.4, 8.7, -2.1, 2.7, 3.8, 7, ['#5c487f', '#9274a4', '#c49a6b'], 3.3);
        // Floating celestial bridge (Unit 4) and golden sky palace spires (Unit 5).
        coneFaces(list, -3.4, 12.9, -2.5, 2.5, 3.6, 7, ['#0f766e', '#2dd4bf', '#99f6e4', '#115e59'], 1.4);
        coneFaces(list, 3.1, 13.0, -1.9, 2.2, 3.1, 7, ['#134e4a', '#5eead4', '#ccfbf1'], 2.9);
        coneFaces(list, 0.2, 17.1, -1.6, 3.2, 4.9, 9, ['#1e3a8a', '#3b82f6', '#93c5fd', '#fbbf24', '#fef08a'], 4.1);
        coneFaces(list, -2.6, 17.0, 0.4, 2.0, 3.0, 7, ['#1d4ed8', '#60a5fa', '#fde68a'], 5.2);
      } else {
        // Galaxy nebulae are rendered as a low-poly ring of colored star clouds.
        for (var n = 0; n < 36; n++) {
          var a2 = n * TAU / 36 + time * 0.000025;
          var rr = 7.5 + hash(n + 70) * 4.4;
          var cx = Math.cos(a2) * rr, cz = Math.sin(a2) * rr * 0.68;
          var cy = 2 + (n % 5) * 4.0;
          coneFaces(list, cx, cy, cz, 0.18 + hash(n) * 0.4, 0.35 + hash(n + 5) * 0.8, 5, ['#443c8c', '#354f94', '#712f87', '#3788a3'], n + 0.3);
        }
        // Five orbital worlds matching Units 1-5.
        sphereFaces(list, vec(-5.8, 0.7, -2), 1.95, ['#255d8d', '#3c9ba4', '#73d6cf', '#825fb0'], 0.1);
        sphereFaces(list, vec(5.4, 4.8, -3), 1.65, ['#24518c', '#54b6df', '#9beaff', '#704bba'], 1.2);
        sphereFaces(list, vec(0.6, 9.6, -3.2), 1.9, ['#553b94', '#9864c4', '#f3cb78', '#be8ce5'], 0.4);
        sphereFaces(list, vec(-4.0, 14.0, -2.0), 1.75, ['#0f766e', '#2dd4bf', '#99f6e4', '#0284c7'], 2.1);
        sphereFaces(list, vec(3.2, 18.2, -1.4), 1.95, ['#1d4ed8', '#60a5fa', '#fcd34d', '#c084fc'], 3.2);
      }
    }

    function sphereFaces(list, c, r, palette, phase) {
      var latitudes = [-0.48, 0, 0.48];
      var seg = 9;
      latitudes.forEach(function (lat, li) {
        for (var i = 0; i < seg; i++) {
          var a = i * TAU / seg + phase;
          var b = (i + 1) * TAU / seg + phase;
          var p1 = vec(c.x + Math.cos(lat) * Math.cos(a) * r, c.y + Math.sin(lat) * r, c.z + Math.cos(lat) * Math.sin(a) * r);
          var p2 = vec(c.x + Math.cos(lat) * Math.cos(b) * r, c.y + Math.sin(lat) * r, c.z + Math.cos(lat) * Math.sin(b) * r);
          var upper = lat + 0.48;
          var p3 = vec(c.x + Math.cos(upper) * Math.cos(b) * r, c.y + Math.sin(upper) * r, c.z + Math.cos(upper) * Math.sin(b) * r);
          var p4 = vec(c.x + Math.cos(upper) * Math.cos(a) * r, c.y + Math.sin(upper) * r, c.z + Math.cos(upper) * Math.sin(a) * r);
          face(list, [p1, p2, p3], palette[(i + li) % palette.length]);
          face(list, [p1, p3, p4], palette[(i + li + 1) % palette.length]);
        }
      });
    }

    function drawSky(time) {
      var g = ctx.createLinearGradient(0, 0, 0, height);
      if (skin === 'galaxy') {
        g.addColorStop(0, '#050b1b'); g.addColorStop(0.52, '#11183c'); g.addColorStop(1, '#33235d');
      } else {
        g.addColorStop(0, '#142b54'); g.addColorStop(0.42, '#3980a2'); g.addColorStop(0.76, '#f0ad72'); g.addColorStop(1, '#ffd69a');
      }
      ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
      if (skin === 'ascend') {
        var sun = ctx.createRadialGradient(width * 0.76, height * 0.18, 3, width * 0.76, height * 0.18, Math.max(width, height) * 0.62);
        sun.addColorStop(0, 'rgba(255,239,182,.56)'); sun.addColorStop(0.2, 'rgba(255,197,125,.2)'); sun.addColorStop(1, 'rgba(255,185,110,0)');
        ctx.fillStyle = sun; ctx.fillRect(0, 0, width, height);
        ctx.save(); ctx.globalAlpha = 0.18;
        for (var c = 0; c < 5; c++) {
          var x = ((c * 0.29 + 0.1) * width + Math.sin(time * 0.00015 + c) * 14) % width;
          var y = height * (0.18 + c * 0.055);
          ctx.fillStyle = c % 2 ? '#f6fbff' : '#fff1ce';
          ctx.beginPath(); ctx.ellipse(x, y, width * 0.14, 7 + c, 0, 0, TAU); ctx.fill();
        }
        ctx.restore();
      } else {
        var nebula = ctx.createRadialGradient(width * 0.55, height * 0.46, 2, width * 0.55, height * 0.46, Math.max(width, height) * 0.6);
        nebula.addColorStop(0, 'rgba(151,88,217,.18)'); nebula.addColorStop(0.42, 'rgba(65,104,199,.11)'); nebula.addColorStop(1, 'rgba(7,12,30,0)');
        ctx.fillStyle = nebula; ctx.fillRect(0, 0, width, height);
      }
      ctx.save();
      for (var s = 0; s < 170; s++) {
        var x2, y2, twinkle = 0.48 + (Math.sin(time * 0.002 + s * 9) + 1) * 0.22;
        if (skin === 'galaxy') {
          var star = project(vec((hash(s + 400) - 0.5) * 72, hash(s + 900) * 26 - 3, (hash(s + 1600) - 0.5) * 72));
          if (!star || star.x < 0 || star.x > width || star.y < 0 || star.y > height) continue;
          x2 = star.x; y2 = star.y;
        } else {
          x2 = hash(s + 17) * width; y2 = hash(s + 88) * height * 0.72;
        }
        ctx.globalAlpha = twinkle * (skin === 'galaxy' ? 0.84 : 0.45);
        ctx.fillStyle = s % 9 === 0 ? '#b7efff' : '#fff8e6';
        ctx.beginPath(); ctx.arc(x2, y2, s % 17 === 0 ? 1.5 : 0.8, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }

    function projectPath(points, stroke, lineWidth, alpha, dash, glow, flow) {
      if (points.length < 2) return;
      ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
      ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (ctx.setLineDash) ctx.setLineDash(dash || []);
      if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = lineWidth * 2.5; }
      ctx.beginPath(); var started = false;
      points.forEach(function (p) { var q = project(p); if (!q) { started = false; return; } if (!started) { ctx.moveTo(q.x, q.y); started = true; } else ctx.lineTo(q.x, q.y); });
      if (flow && ctx.setLineDash) ctx.lineDashOffset = -((now * 0.025) % 32);
      ctx.stroke(); ctx.restore();
    }

    function routeSegments() {
      var arr = [];
      if (nodes.length < 2) return arr;
      for (var i = 0; i < nodes.length - 1; i++) {
        var p0 = nodes[Math.max(0, i - 1)].p;
        var p1 = nodes[i].p;
        var p2 = nodes[i + 1].p;
        var p3 = nodes[Math.min(nodes.length - 1, i + 2)].p;
        var pts = [];
        for (var j = 0; j <= 14; j++) {
          var t = j / 14, u = 1 - t;
          var t2 = t * t, t3 = t2 * t;
          var sample = vec(
            0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
            0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
            0.5 * ((2 * p1.z) + (-p0.z + p2.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3)
          );
          pts.push(sample);
        }
        arr.push({ points: pts, index: i });
      }
      return arr;
    }

    function stateFor(node) {
      var record = completed && completed[node.level.id];
      var cleared = !!record;
      var previous = node.index > 0 ? completed && completed[nodes[node.index - 1].level.id] : true;
      var unlocked = !!(cleared || previous || node.level.id === nextLevelId);
      return { record: record || null, cleared: cleared, unlocked: unlocked, perfect: !!(record && record.perfect), isCurrent: node.level.id === nextLevelId };
    }

    function drawRoads() {
      var routes = routeSegments();
      routes.forEach(function (segment) {
        var start = nodes[segment.index], end = nodes[segment.index + 1];
        var active = !!(completed && completed[start.level.id]);
        var colorRoad = skin === 'galaxy' ? (active ? '#f5db94' : '#8291c7') : (active ? '#ffe291' : '#c3f1ef');
        var widthRoad = skin === 'galaxy' ? 4.2 : 5.8;
        if (active) {
          projectPath(segment.points, colorRoad, widthRoad, 0.92, [], colorRoad, true);
          // Flowing sparks travel along cleared road segments.
          for (var s = 0; s < 3; s++) {
            var t = ((now * 0.00019 + s / 3 + segment.index * 0.13) % 1);
            var p = segment.points[Math.floor(t * (segment.points.length - 1))]; var q = project(p);
            if (q) { ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = colorRoad; ctx.shadowColor = colorRoad; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(q.x, q.y, 2.2 + q.scale * 0.008, 0, TAU); ctx.fill(); ctx.restore(); }
          }
        } else {
          projectPath(segment.points, colorRoad, widthRoad * 0.73, 0.53, [3.5, 8], null, false);
        }
        if (start.unitIndex !== end.unitIndex) {
          var bridge = segment.points;
          projectPath(bridge, skin === 'galaxy' ? '#a581e7' : '#a9edf1', 11, 0.15, [], skin === 'galaxy' ? '#a581e7' : '#a9edf1', false);
          projectPath(bridge, skin === 'galaxy' ? '#a5dfff' : '#d8ffff', 3, 0.86, [], null, false);
        }
      });
    }

    function drawLandmarks() {
      if (skin === 'ascend') {
        // Ratio beacon, icy portals, summit hall, distant sky gate.
        var landmarks = [
          { p: vec(-6.7, 0.2, 3.2), h: 2.25, c: '#8af9e9', label: '比例灯塔' },
          { p: vec(-5.2, 4.2, -1), h: 1.7, c: '#9befff', label: '寒渊' },
          { p: vec(1.1, 9.0, -1.1), h: 2.4, c: '#ffe49c', label: '南天门' },
          { p: vec(9.2, 15.3, -11), h: 2.1, c: '#e7c2ff', label: '穹顶星门' }
        ];
        landmarks.forEach(function (l, i) {
          var pulse = 1 + Math.sin(now * 0.002 + i) * 0.05;
          var top = vec(l.p.x, l.p.y + l.h * pulse, l.p.z);
          projectPath([l.p, top], l.c, 2.6, 0.66, [], l.c, false);
          var p = project(top); if (p) {
            ctx.save(); var grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 24 * p.scale * 0.06);
            grd.addColorStop(0, l.c); grd.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = grd;
            ctx.beginPath(); ctx.arc(p.x, p.y, 25 * p.scale * 0.06, 0, TAU); ctx.fill(); ctx.restore();
          }
        });
        // Stone stair ribbons climbing the summit ridge.
        for (var st = 0; st < 18; st++) {
          var u = st / 18, x = 3.3 - u * 2.1, y = 8.5 + u * 5.0, z = -1.8 - u * 2.1;
          var stair = vec(x, y, z); var sp = project(stair);
          if (sp) { ctx.save(); ctx.globalAlpha = 0.54; ctx.fillStyle = st % 2 ? '#f0d9a5' : '#fff0c8'; ctx.fillRect(sp.x - 6 * sp.scale * 0.08, sp.y - 2, 12 * sp.scale * 0.08, 2.4); ctx.restore(); }
        }
      } else {
        // Planetary rings are elliptical in world-space and projected into perspective.
        var ringWorld = [vec(-5.8, 0.7, -2), vec(5.4, 5, -3), vec(0.6, 10.2, -3.2)];
        ringWorld.forEach(function (c, i) {
          var points = [];
          for (var k = 0; k <= 48; k++) { var a = k * TAU / 48 + now * 0.0001; points.push(vec(c.x + Math.cos(a) * (i === 1 ? 2.5 : 2.7), c.y + Math.sin(a) * 0.26, c.z + Math.sin(a) * (i === 1 ? 1.18 : 1.32))); }
          projectPath(points, ['#f4d68a', '#9cefff', '#f8c98c'][i], 2.4, 0.74, [], ['#f4d68a', '#9cefff', '#f8c98c'][i], false);
        });
        // Orbital hoops around the star-core.
        for (var r = 0; r < 3; r++) {
          var orbit = [], center = vec(0.6, 10.2, -3.2), ang = r * 0.68 + now * 0.00005;
          for (var oi = 0; oi <= 40; oi++) { var oa = oi * TAU / 40; orbit.push(vec(center.x + Math.cos(oa) * (3.0 + r * 0.26), center.y + Math.sin(oa) * 0.54, center.z + Math.sin(oa) * 2.2 + Math.sin(ang) * Math.cos(oa))); }
          projectPath(orbit, r === 1 ? '#f5d788' : '#bc99ff', 1.7, 0.44, [], null, true);
        }
      }
    }

    function drawNode(node) {
      var state = stateFor(node);
      var bob = state.isCurrent ? Math.sin(now * 0.003) * 0.17 : Math.sin(now * 0.0018 + node.index) * 0.045;
      var p = vec(node.p.x, node.p.y + bob, node.p.z);
      var pp = project(p); if (!pp || pp.x < -70 || pp.x > width + 70 || pp.y < -90 || pp.y > height + 90) return;
      var r = clamp(node.radius * pp.scale * 0.74, 5.5, 25);
      var cleared = state.cleared, current = state.isCurrent, boss = !!node.level.isBoss;
      var base = cleared ? '#d8a94e' : (current ? '#57e1ad' : (state.unlocked ? '#6d92a2' : '#5e718c'));
      var glow = cleared ? '#ffd66f' : (current ? '#59ffb8' : (boss ? '#eac86e' : (skin === 'galaxy' ? '#a9bbff' : '#8ad7dc')));
      // Ground shadow and halo.
      ctx.save(); ctx.globalAlpha = 0.32; ctx.fillStyle = '#07111f'; ctx.beginPath(); ctx.ellipse(pp.x + r * 0.12, pp.y + r * 0.52, r * 1.2, r * 0.42, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.save(); ctx.globalAlpha = current ? 0.26 + (Math.sin(now * 0.004) + 1) * 0.13 : 0.16;
      ctx.strokeStyle = glow; ctx.lineWidth = current ? 2.5 : 1.3; ctx.shadowColor = glow; ctx.shadowBlur = current ? 18 : 8;
      ctx.beginPath(); ctx.ellipse(pp.x, pp.y + r * 0.25, r * (current ? 1.56 : 1.25), r * 0.56, 0, 0, TAU); ctx.stroke(); ctx.restore();
      // Faceted hexagonal plinth.
      var sides = 7, topPts = [], bottomPts = [];
      for (var i = 0; i < sides; i++) {
        var a = i * TAU / sides + Math.PI / 7;
        topPts.push({ x: pp.x + Math.cos(a) * r * 1.12, y: pp.y + r * 0.24 + Math.sin(a) * r * 0.43 });
        bottomPts.push({ x: pp.x + Math.cos(a) * r * 0.94, y: pp.y + r * 0.6 + Math.sin(a) * r * 0.34 });
      }
      for (var side = 0; side < sides; side++) {
        var nx = (side + 1) % sides;
        ctx.beginPath(); ctx.moveTo(topPts[side].x, topPts[side].y); ctx.lineTo(topPts[nx].x, topPts[nx].y); ctx.lineTo(bottomPts[nx].x, bottomPts[nx].y); ctx.lineTo(bottomPts[side].x, bottomPts[side].y); ctx.closePath();
        ctx.fillStyle = side % 2 ? base : shade(base, 1.18); ctx.fill();
      }
      ctx.beginPath(); topPts.forEach(function (pt, j) { if (!j) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); }); ctx.closePath();
      ctx.fillStyle = shade(base, 1.35); ctx.fill(); ctx.strokeStyle = glow; ctx.globalAlpha = 0.72; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1;
      // Beacon shaft with glowing crown.
      var shaftH = current ? r * (1.1 + Math.sin(now * 0.003) * 0.12) : (boss ? r * 0.66 : r * 0.48);
      if (current || boss) {
        var beam = ctx.createLinearGradient(pp.x, pp.y - shaftH, pp.x, pp.y + r * 0.2);
        beam.addColorStop(0, rgba(glow, current ? 0.68 : 0.47)); beam.addColorStop(1, rgba(glow, 0));
        ctx.save(); ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(pp.x, pp.y - shaftH); ctx.lineTo(pp.x + r * 0.2, pp.y + r * 0.12); ctx.lineTo(pp.x - r * 0.2, pp.y + r * 0.12); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = current ? 18 : 8;
      var coreY = pp.y - shaftH * 0.53;
      var coreGrad = ctx.createRadialGradient(pp.x - r * 0.2, coreY - r * 0.2, 1, pp.x, coreY, r * 0.75);
      coreGrad.addColorStop(0, '#ffffff'); coreGrad.addColorStop(0.32, glow); coreGrad.addColorStop(1, base);
      ctx.fillStyle = coreGrad; ctx.beginPath(); ctx.arc(pp.x, coreY, r * (boss ? 0.74 : 0.62), 0, TAU); ctx.fill();
      ctx.strokeStyle = rgba(glow, 0.94); ctx.lineWidth = current || boss ? 2.2 : 1.2; ctx.beginPath(); ctx.arc(pp.x, coreY, r * (boss ? 0.84 : 0.72), 0, TAU); ctx.stroke(); ctx.restore();
      if (boss) {
        ctx.save(); ctx.translate(pp.x, coreY); ctx.rotate(now * 0.0006 + node.index);
        ctx.strokeStyle = '#ffe18b'; ctx.globalAlpha = 0.86; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * 0.45, 0, 0, TAU); ctx.stroke(); ctx.restore();
      }
      // Compact progress pip / icon badge.
      ctx.save(); ctx.font = 'bold ' + clamp(r * 0.72, 8, 16) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff'; ctx.shadowColor = '#07111f'; ctx.shadowBlur = 3;
      var symbol = state.perfect ? '✦' : (cleared ? '✓' : (boss ? '♛' : (state.unlocked ? '•' : '⌑')));
      ctx.fillText(symbol, pp.x, coreY + r * 0.02); ctx.restore();
      if (current) {
        pill(pp.x, pp.y - shaftH - r * 0.1, '出 发', '#103b36', '#9affc9', r);
        // 把「出发」气泡登记为已占用矩形，避免后续 BOSS/其它标签压在它上面
        ctx.save(); ctx.font = '800 10px system-ui, sans-serif';
        var goW = ctx.measureText('出 发').width + 15, goH = 20, goR = Math.max(12, r * 0.94);
        var goY = (pp.y - shaftH - r * 0.1) - goH - goR * 0.12;
        ctx.restore();
        currentBubbleRect = { x: pp.x - goW / 2, y: goY, w: goW, h: goH, priority: 5 };
      }
      projectedNodes.push({ node: node, state: state, x: pp.x, y: coreY, groundY: pp.y + r * 0.22, radius: Math.max(12, r * (boss ? 1.12 : 0.94)), scale: pp.scale });
    }

    function shade(hex, amount) {
      var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex) || [0, '70', '92', 'a2'];
      var r = clamp(parseInt(m[1], 16) * amount, 0, 255), g = clamp(parseInt(m[2], 16) * amount, 0, 255), b = clamp(parseInt(m[3], 16) * amount, 0, 255);
      return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
    }
    function rgba(hex, alpha) {
      var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex) || [0, '70', '92', 'a2'];
      return 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + alpha + ')';
    }
    function pill(x, y, text, fill, ink, radius) {
      ctx.save(); ctx.font = '800 10px system-ui, sans-serif';
      var w = ctx.measureText(text).width + 15, h = 20, px = x - w / 2, py = y - h - radius * 0.12;
      roundRect(px, py, w, h, 10); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = rgba(ink, 0.55); ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, py + h / 2 + 0.5); ctx.restore();
    }
    function roundRect(x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }

    function drawLabels() {
      labelRects = [];
      // 当前关上方的「出发」气泡优先级最高，先占用其屏幕矩形
      if (currentBubbleRect) labelRects.push(currentBubbleRect);
      var priorities = projectedNodes.slice().sort(function (a, b) {
        function priority(item) {
          return item.state.isCurrent ? 4 : (item.node.level === hoverLevel ? 3 : (item.node.level.isBoss ? 2 : 1));
        }
        return priority(b) - priority(a) || b.scale - a.scale;
      });
      priorities.forEach(function (item) {
        var node = item.node;
        var current = item.state.isCurrent;
        var hovered = node.level === hoverLevel;
        var boss = !!node.level.isBoss;
        if (!current && !hovered && !boss && item.scale < 18) return;
        var text = node.level.title || ('第 ' + (node.localIndex + 1) + ' 关');
        if (boss) {
          var bossNames = { u1_ratios: '比与百分数', u2_negatives: '负数试炼', u3_equations: '代数试炼', u4_geometry: '几何勾股', u5_algebra1: '代数 I' };
          text = '🏆 ' + (bossNames[node.unit.id] || text.replace(/^单元\s*BOSS[：:]?\s*/, '').replace(/综合|终极|启蒙/g, '').replace(/试炼$/, '试炼'));
        }
        var priority = current ? 4 : (hovered ? 3 : (boss ? 2 : 1));
        ctx.save(); ctx.font = '700 ' + (current || hovered || boss ? '10' : '9') + 'px system-ui, sans-serif';
        var maxWidth = Math.max(62, Math.min(154, width - 12));
        var label = text;
        while (label.length > 3 && ctx.measureText(label).width + 16 > maxWidth) label = label.slice(0, -2) + '…';
        var w = Math.min(maxWidth, ctx.measureText(label).width + 16), h = 21;
        var x = clamp(item.x - w / 2, 6, Math.max(6, width - w - 6));
        var y = item.groundY + 9;
        if (y + h > height - 4) y = item.groundY - h - 9;
        var rect = { x: x, y: y, w: w, h: h, priority: priority };
        var collision = labelRects.some(function (r) {
          return !(rect.x + rect.w + 2 <= r.x || rect.x >= r.x + r.w + 2 || rect.y + rect.h + 2 <= r.y || rect.y >= r.y + r.h + 2);
        });
        if (collision) { ctx.restore(); return; }
        ctx.globalAlpha = current || hovered || boss ? 0.96 : clamp(item.scale / 25, 0.45, 0.84);
        roundRect(x, y, w, h, 8); ctx.fillStyle = current ? '#143c37' : (item.state.cleared ? '#49381f' : 'rgba(12,24,45,.87)'); ctx.fill();
        ctx.strokeStyle = current ? '#7bffc1' : (boss ? '#f3d98d' : 'rgba(210,235,255,.36)'); ctx.lineWidth = current || boss ? 1.25 : 0.7; ctx.stroke();
        ctx.fillStyle = '#f4f8ff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, x + w / 2, y + h / 2 + 0.5, w - 10); ctx.restore();
        labelRects.push(rect);
      });
    }

    function drawHud() {
      // Atmospheric vignette.
      var v = ctx.createRadialGradient(width * 0.5, height * 0.48, Math.min(width, height) * 0.22, width * 0.5, height * 0.48, Math.max(width, height) * 0.75);
      v.addColorStop(0, 'rgba(2,8,24,0)'); v.addColorStop(1, 'rgba(4,8,20,.32)'); ctx.fillStyle = v; ctx.fillRect(0, 0, width, height);
    }

    function draw() {
      if (destroyed || width <= 1 || height <= 1) return;
      basis(); projectedNodes = []; currentBubbleRect = null;
      drawSky(now);
      var faces = []; terrainFaces(faces, now);
      faces.sort(function (a, b) { return b.depth - a.depth; });
      faces.forEach(function (f) { screenPoly(f.pts, f.fill, 1, f.stroke, 0.45); });
      drawLandmarks(); drawRoads();
      var sortedNodes = nodes.slice().sort(function (a, b) {
        var pa = project(a.p), pb = project(b.p); return (pb ? pb.depth : 0) - (pa ? pa.depth : 0);
      });
      sortedNodes.forEach(drawNode);
      drawLabels(); drawHud(); frame++;
    }

    function easeFlight(dt) {
      if (flight) {
        var f = 1 - Math.exp(-dt * 0.0048);
        camera.tx = mix(camera.tx, flight.tx, f); camera.ty = mix(camera.ty, flight.ty, f); camera.tz = mix(camera.tz, flight.tz, f);
        camera.distance = mix(camera.distance, flight.distance, f);
        camera.yaw += angleDelta(camera.yaw, flight.yaw) * f;
        camera.pitch = clamp(mix(camera.pitch, flight.pitch, f), 0.32, 1.18);
        if (Math.abs(camera.tx - flight.tx) + Math.abs(camera.ty - flight.ty) + Math.abs(camera.tz - flight.tz) < 0.025 && Math.abs(camera.distance - flight.distance) < 0.04) flight = null;
      }
      camera.yaw += movement.yaw; movement.yaw *= 0.88;
      camera.ty = clamp(camera.ty + movement.rise, -2.5, 16.5); movement.rise *= 0.88;
      if (Math.abs(movement.yaw) < 0.00002) movement.yaw = 0;
      if (Math.abs(movement.rise) < 0.0005) movement.rise = 0;
    }
    function angleDelta(a, b) { var d = (b - a + Math.PI) % TAU - Math.PI; return d < -Math.PI ? d + TAU : d; }

    function tick(timestamp) {
      if (destroyed) return;
      rafId = requestFrame(tick);
      now = timestamp || Date.now();
      var dt = lastFrame ? clamp(now - lastFrame, 0, 40) : 16; lastFrame = now;
      easeFlight(dt); draw();
    }
    function requestFrame(fn) { return global.requestAnimationFrame ? global.requestAnimationFrame(fn) : global.setTimeout(function () { fn(Date.now()); }, 16); }
    function cancelFrame(id) { if (global.cancelAnimationFrame) global.cancelAnimationFrame(id); else global.clearTimeout(id); }

    function nodeAt(x, y) {
      var best = null, bestD = Infinity;
      for (var i = projectedNodes.length - 1; i >= 0; i--) {
        var p = projectedNodes[i], d = Math.hypot(x - p.x, y - p.y);
        if (d <= p.radius + 8 && d < bestD) { best = p; bestD = d; }
      }
      return best;
    }
    function hitTest(x, y) { var h = nodeAt(x, y); return h ? h.node.level : null; }
    function updateHover(x, y) {
      var hit = nodeAt(x, y), level = hit ? hit.node.level : null;
      if (level !== hoverLevel) { hoverLevel = level; canvas.style && (canvas.style.cursor = level ? 'pointer' : 'grab'); onHover(level); }
    }
    function select(hit, x, y) {
      if (!hit) return;
      var node = hit.node, state = hit.state;
      onSelect(node.level, { unit: node.unit, unlocked: state.unlocked, cleared: state.cleared, perfect: state.perfect,
        isCurrent: state.isCurrent, screenX: x, screenY: y });
    }

    function pointerDown(e) {
      if (destroyed) return;
      if (canvas.setPointerCapture && e.pointerId != null) { try { canvas.setPointerCapture(e.pointerId); } catch (_) {} }
      pointerMap[e.pointerId == null ? 1 : e.pointerId] = { x: e.clientX, y: e.clientY };
      var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0 };
      if (Object.keys(pointerMap).length >= 2) {
        var ps = Object.keys(pointerMap).map(function (id) { return pointerMap[id]; });
        pinch = { distance: Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y), centerY: (ps[0].y + ps[1].y) * 0.5 };
        drag = null; return;
      }
      drag = { id: e.pointerId == null ? 1 : e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false,
        localX: e.clientX - rect.left, localY: e.clientY - rect.top, last: Date.now() };
      flight = null;
    }
    function pointerMove(e) {
      var id = e.pointerId == null ? 1 : e.pointerId;
      if (pointerMap[id]) pointerMap[id] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pointerMap);
      if (ids.length >= 2 && pinch) {
        var p1 = pointerMap[ids[0]], p2 = pointerMap[ids[1]], distance = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        if (pinch.distance > 0) zoomBy((pinch.distance - distance) / Math.max(80, height) * 1.5);
        pinch.distance = distance; return;
      }
      if (drag && drag.id === id) {
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) >= 8) drag.moved = true;
        if (drag.moved) {
          var sensitivity = 0.0053;
          camera.yaw -= dx * sensitivity;
          movement.yaw = -dx * sensitivity * 0.28;
          // One-finger vertical travel follows the ascending world axis while adding a subtle orbit tilt.
          camera.ty = clamp(camera.ty + dy * 0.025, -2.5, 23.5);
          camera.pitch = clamp(camera.pitch + dy * 0.0007, 0.32, 1.18);
          movement.rise = dy * 0.0022;
          drag.x = e.clientX; drag.y = e.clientY; drag.last = Date.now();
        }
      } else {
        var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0 };
        updateHover(e.clientX - rect.left, e.clientY - rect.top);
      }
    }
    function pointerUp(e) {
      var id = e.pointerId == null ? 1 : e.pointerId;
      var wasDrag = drag && drag.id === id ? drag : null;
      delete pointerMap[id];
      if (Object.keys(pointerMap).length < 2) pinch = null;
      if (wasDrag) {
        var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0 };
        var x = e.clientX - rect.left, y = e.clientY - rect.top;
        if (!wasDrag.moved) select(nodeAt(x, y), x, y);
        drag = null;
      }
      updateHover(e.clientX - ((canvas.getBoundingClientRect && canvas.getBoundingClientRect().left) || 0), e.clientY - ((canvas.getBoundingClientRect && canvas.getBoundingClientRect().top) || 0));
    }
    function pointerCancel(e) { delete pointerMap[e.pointerId]; drag = null; pinch = null; }
    function wheel(e) { if (e.preventDefault) e.preventDefault(); zoomBy((e.deltaY > 0 ? 1 : -1) * 0.13); }
    function onResize() { resize(); }
    function onBlur() { drag = null; pointerMap = Object.create(null); pinch = null; }

    function addListener(target, name, fn, opts) { if (target && target.addEventListener) target.addEventListener(name, fn, opts); }
    function removeListener(target, name, fn, opts) { if (target && target.removeEventListener) target.removeEventListener(name, fn, opts); }
    addListener(canvas, 'pointerdown', pointerDown);
    addListener(canvas, 'pointermove', pointerMove);
    addListener(canvas, 'pointerup', pointerUp);
    addListener(canvas, 'pointercancel', pointerCancel);
    addListener(canvas, 'wheel', wheel, { passive: false });
    addListener(canvas, 'contextmenu', preventContext);
    addListener(global, 'resize', onResize);
    addListener(global, 'blur', onBlur);
    function preventContext(e) { if (e.preventDefault) e.preventDefault(); }

    function setSkin(id) {
      skin = id === 'galaxy' ? 'galaxy' : 'ascend';
      color = skin === 'galaxy'
        ? { sky0: '#071226', sky1: '#111d42', sky2: '#321d62', land: '#17264a', path: '#74d9ff', gold: '#ffe59a', glow: '#7df4ff', accent: '#cb8bff', dark: '#101a34' }
        : { sky0: '#102b50', sky1: '#5c91b7', sky2: '#f4bc78', land: '#247b83', path: '#b2fff1', gold: '#ffe398', glow: '#67f5c7', accent: '#f4d17a', dark: '#10263c' };
      draw();
    }
    function updateData(data) {
      data = data || {};
      if (Array.isArray(data.units)) units = data.units;
      if (data.completed && typeof data.completed === 'object') completed = data.completed;
      if (typeof data.nextLevelId === 'string') nextLevelId = data.nextLevelId;
      flatten(); draw();
    }
    function flyTo(target, distance, yaw, pitch) {
      flight = { tx: target.x, ty: target.y, tz: target.z, distance: clamp(distance, 10, 56),
        yaw: yaw == null ? camera.yaw : yaw, pitch: clamp(pitch == null ? camera.pitch : pitch, 0.32, 1.18) };
      movement.yaw = 0; movement.rise = 0;
    }
    function focusCurrent() {
      var node = levelById[nextLevelId] || nodes[0];
      if (node) flyTo(node.p, 14.5, camera.yaw, 0.92);
    }
    function focusUnit(unitId) {
      var group = nodes.filter(function (n) { return n.unit.id === unitId; });
      if (!group.length) return;
      var center = group.reduce(function (acc, n) { return add(acc, n.p); }, vec(0, 0, 0));
      flyTo(scale(center, 1 / group.length), 21.5, camera.yaw, 0.84);
    }
    function resetCamera() { flyTo(vec(home.tx, home.ty, home.tz), home.distance, home.yaw, home.pitch); }
    function zoomBy(delta) {
      if (destroyed || !isFinite(delta)) return;
      var base = flight ? flight.distance : camera.distance;
      var next = clamp(base * Math.exp(-delta * 1.45), 10, 56);
      if (flight) flight.distance = next; else camera.distance = next;
      draw();
    }
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) cancelFrame(rafId);
      removeListener(canvas, 'pointerdown', pointerDown);
      removeListener(canvas, 'pointermove', pointerMove);
      removeListener(canvas, 'pointerup', pointerUp);
      removeListener(canvas, 'pointercancel', pointerCancel);
      removeListener(canvas, 'wheel', wheel, { passive: false });
      removeListener(canvas, 'contextmenu', preventContext);
      removeListener(global, 'resize', onResize);
      removeListener(global, 'blur', onBlur);
      if (canvas.style) { canvas.style.touchAction = originalTouchAction; canvas.style.cursor = ''; }
      pointerMap = Object.create(null); drag = null; pinch = null; flight = null;
    }

    var controller = { setSkin: setSkin, updateData: updateData, focusCurrent: focusCurrent, focusUnit: focusUnit,
      resetCamera: resetCamera, zoomBy: zoomBy, resize: resize, destroy: destroy, hitTest: hitTest };
    resize();
    rafId = requestFrame(tick);
    return controller;
  }

  global.MathMap3D = { mount: mount };
})(window);
