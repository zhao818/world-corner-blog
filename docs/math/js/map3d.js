/* Math Quest: dependency-free 3D canvas map. */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var CONTROLS_BOTTOM = 196; // The current HUD shows four 38px buttons with 7px gaps (12 + 4*38 + 3*7 = 185).
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var vec = function (x, y, z) { return { x: x, y: y, z: z }; };
  var add = function (a, b) { return vec(a.x + b.x, a.y + b.y, a.z + b.z); };
  var sub = function (a, b) { return vec(a.x - b.x, a.y - b.y, a.z - b.z); };
  var scale = function (a, n) { return vec(a.x * n, a.y * n, a.z * n); };
  var dot = function (a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; };
  var length = function (a) { return Math.sqrt(dot(a, a)); };
  var distance2D = function (x, y) { return Math.sqrt(x * x + y * y); };
  var norm = function (a) { var n = length(a) || 1; return scale(a, 1 / n); };
  var hash = function (n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  var islandColors = {
    green: ['#83c998', '#4ba787', '#23747a', '#254663', '#bcffe0'],
    blue: ['#91d3ec', '#5a99c9', '#3e679c', '#273e69', '#aeeaff'],
    purple: ['#c1a1e1', '#8b70bc', '#615792', '#3c3d68', '#efd1ff'],
    teal: ['#73dacd', '#35a9a8', '#287b8c', '#235268', '#afffec'],
    amber: ['#e5c082', '#bc8f60', '#896477', '#503b61', '#ffe5a9'],
    pink: ['#e3b0cc', '#bb7da9', '#8e608f', '#533d6a', '#ffd5e9']
  };
  var themes = ['teal', 'amber', 'purple', 'green', 'blue', 'pink'];

  function axes(yaw, pitch) {
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    var sy = Math.sin(yaw), cy = Math.cos(yaw);
    return { right: vec(cy, 0, -sy), up: vec(-sy * sp, cp, -cy * sp), forward: vec(-sy * cp, -sp, -cy * cp) };
  }

  function worldPoint(center, angle, radius, y, aspect) {
    return vec(center.x + Math.cos(angle) * radius, center.y + y, center.z + Math.sin(angle) * radius * (aspect || 1));
  }

  function islandMesh(island, galaxy) {
    var center = island.center, r = island.radius, pal = island.palette;
    var rings = [], faces = [], bounds = [], count = 12;
    var phase = hash(island.index + 62) * TAU;
    var profile = galaxy
      ? [[0.94, 0], [1, -0.58], [0.93, -1.62], [0.61, -2.75], [0.14, -3.31]]
      : [[1, 0], [0.94, -0.40], [0.76, -1.15], [0.44, -2.14], [0.06, -2.91]];
    function panel(points, color, surface) {
      var midpoint = vec(0, 0, 0);
      points.forEach(function (p) { midpoint = add(midpoint, p); });
      var a = sub(points[1], points[0]), b = sub(points[2], points[0]);
      var inward = surface ? vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x) : null;
      faces.push({ pts: points, fill: color, center: scale(midpoint, 1 / points.length), inward: inward });
    }
    profile.forEach(function (band, row) {
      var ring = [];
      for (var i = 0; i < count; i++) {
        var angle = phase + i * TAU / count + (row > 1 ? row * 0.12 : 0);
        var uneven = galaxy ? 1 : 0.92 + hash(island.index * 31 + i) * 0.16;
        var y = band[1] * (galaxy ? r / 4.8 : island.thickness);
        var p = worldPoint(center, angle, r * band[0] * uneven, y, galaxy ? 1 : 0.94);
        ring.push(p);
        bounds.push(p);
      }
      rings.push(ring);
    });
    for (var j = 0; j < count; j++) {
      var next = (j + 1) % count;
      var light = 0.8 + (1 + Math.cos(j * TAU / count + phase + 2)) * 0.13;
      panel([center, rings[0][j], rings[0][next]], shade(pal[j % 4 ? 1 : 0], light), true);
      for (var k = 1; k < rings.length; k++) {
        var upper = rings[k - 1], lower = rings[k];
        var color = pal[Math.min(k, 3)];
        panel([upper[j], lower[j], upper[next]], shade(color, light), true);
        panel([upper[next], lower[j], lower[next]], shade(color, light * (0.72 + hash(j + k * 23) * 0.21)), true);
      }
    }
    if (galaxy && island.index % 3 !== 1) {
      var orbit = function (a, radius) {
        return worldPoint(center, a, radius, -1.15 + Math.cos(a + phase) * 0.56, 0.89);
      };
      for (var s = 0; s < 24; s++) {
        var a = s * TAU / 24, b = (s + 1) * TAU / 24;
        var strip = [orbit(a, r * 1.10), orbit(b, r * 1.10), orbit(b, r * 1.22), orbit(a, r * 1.22)];
        panel(strip, rgba(pal[4], s % 3 ? 0.38 : 0.56));
        bounds = bounds.concat(strip);
      }
    }
    if (!galaxy) {
      for (var t = 0; t < 3; t++) {
        var direction = phase + t * 0.37;
        var foot = worldPoint(center, direction, r * 0.81, 0, 0.94);
        var peak = add(foot, vec(0.08, 0.45 + hash(island.index * 4 + t) * 0.84, -0.14));
        var left = add(foot, vec(-0.35, 0, 0.12));
        var right = add(foot, vec(0.32, 0, 0.12));
        var front = add(foot, vec(0.03, 0, 0.37));
        panel([left, peak, front], pal[4]);
        panel([front, peak, right], pal[2]);
        panel([right, peak, left], pal[1]);
        bounds.push(left, peak, right, front);
      }
    }
    island.faces = faces;
    island.bounds = bounds;
    island.rim = rings[0].concat(rings[0][0]);
  }

  function shade(hex, amount) {
    var m = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i) || [0, '70', '92', 'a2'];
    var r = clamp(parseInt(m[1], 16) * amount, 0, 255), g = clamp(parseInt(m[2], 16) * amount, 0, 255), b = clamp(parseInt(m[3], 16) * amount, 0, 255);
    return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
  }

  function rgba(hex, alpha) {
    var m = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i) || [0, '70', '92', 'a2'];
    return 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + alpha + ')';
  }

  function mount(canvas, options) {
    if (!canvas || typeof canvas.getContext !== 'function') throw new TypeError('MathMap3D.mount requires a canvas element');
    options = options || {};
    var ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    if (!ctx) throw new Error('Canvas 2D context is unavailable');
    var units = Array.isArray(options.units) ? options.units.slice() : [];
    var completed = options.completed || {};
    var nextLevelId = options.nextLevelId || '';
    var skin = options.skin === 'galaxy' ? 'galaxy' : 'ascend';
    var onSelect = typeof options.onSelectLevel === 'function' ? options.onSelectLevel : function () {};
    var onHover = typeof options.onHoverChange === 'function' ? options.onHoverChange : function () {};
    var onToggleLayerMenu = typeof options.onToggleLayerMenu === 'function' ? options.onToggleLayerMenu : null;
    var destroyed = false;
    var rafId = 0;
    var celebration = null;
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
    var topY = 20;
    var levelById = Object.create(null);
    var projectedNodes = [];
    var labelRects = [];
    var currentBubbleRect = null;
    var progressRect = null;
    var legacyOpening = { tx: 0, ty: 5.4, tz: 0, yaw: 0.28, pitch: 0.66, distance: 23, cx: 0.5, cy: 0.54 };
    var camera = blendShot(legacyOpening, legacyOpening, 0);
    var camBasis = null;

    if (canvas.style) canvas.style.touchAction = 'none';

    var legacy = false;
    var islands = [];
    var routes = [];
    var overview = null;
    var view = 'current';
    var viewedUnit = '';
    var cacheKey = '';
    var layer = createLayer();
    var layerContext = layer && layer.getContext('2d', { alpha: false });
    if (!layerContext && canvas.ownerDocument) {
      layer = canvas.ownerDocument.createElement('canvas');
      layerContext = layer.getContext('2d', { alpha: false });
    }

    function createLayer() {
      if (typeof global.OffscreenCanvas === 'function') {
        try { return new global.OffscreenCanvas(1, 1); } catch (_) {}
      }
      var document = canvas.ownerDocument;
      return document && document.createElement ? document.createElement('canvas') : null;
    }

    function islandLayout() {
      return skin === 'galaxy'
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
    }

    function orbWorlds() {
      return [
        { c: vec(-5.8, 0.7, -2), r: 1.95, pal: ['#255d8d', '#3c9ba4', '#73d6cf', '#825fb0'], ph: 0.1 },
        { c: vec(5.4, 4.8, -3), r: 1.65, pal: ['#24518c', '#54b6df', '#9beaff', '#704bba'], ph: 1.2 },
        { c: vec(0.6, 9.6, -3.2), r: 1.9, pal: ['#553b94', '#9864c4', '#f3cb78', '#be8ce5'], ph: 0.4 },
        { c: vec(-4.0, 14.0, -2.0), r: 1.75, pal: ['#0f766e', '#2dd4bf', '#99f6e4', '#0284c7'], ph: 2.1 },
        { c: vec(3.2, 18.2, -1.4), r: 1.95, pal: ['#1d4ed8', '#60a5fa', '#fcd34d', '#c084fc'], ph: 3.2 }
      ];
    }

    function makeIsland(unit, index) {
      var count = units.length;
      // 单元多的课程上下排不开，就压低层距；层距最小 2.95，最高不超过 5.15
      var step = clamp(46 / Math.max(1, count - 1), 2.95, 5.15);
      // 所有单元数都用左右交错的双列：同列相邻两座岛隔两层，左右两列间距 13，
      // 无论从哪个高度看都不会有岛被挡住（螺旋排布会让背面的岛完全看不见）。
      var center = vec((index % 2 ? 1 : -1) * 6.5, index * step, Math.sin(index * 0.72) * 1.45);
      var palette = Object.prototype.hasOwnProperty.call(islandColors, unit.theme)
        ? islandColors[unit.theme] : islandColors[themes[index % themes.length]];
      var island = { center: center, index: index, palette: palette, nodes: [],
        radius: 4.75 + hash(index + 17) * 0.42, thickness: 0.78 + hash(index + 38) * 0.25 };
      islandMesh(island, skin === 'galaxy');
      return island;
    }

    function flatten() {
      legacy = units.length === 5 && units[0].id === 'u1_ratios';
      nodes = [];
      islands = [];
      levelById = Object.create(null);
      var radii = [4.7, 4.1, 3.55, 3.25, 2.95], base = [0.5, 4.6, 9.0, 13.4, 17.6], lift = [0.7, 1.15, 1.25, 1.25, 1.3];
      units.forEach(function (unit, ui) {
        var island = legacy ? { index: ui, nodes: [], bounds: [] } : makeIsland(unit, ui);
        islands.push(island);
        var levels = Array.isArray(unit.levels) ? unit.levels.filter(function (level) { return level && level.id; }) : [];
        var regular = levels.filter(function (level) { return !level.isBoss; }).length;
        var ringIndex = 0;
        levels.forEach(function (level, li) {
          var p;
          if (legacy) {
            var t = levels.length <= 1 ? 0.5 : li / (levels.length - 1);
            var turn = t * Math.PI * 2.12 + ui * 0.88 - 0.95;
            var wobble = Math.sin(li * 2.15 + ui) * 0.44;
            p = vec(Math.cos(turn) * radii[ui] + wobble, base[ui] + t * lift[ui], Math.sin(turn) * radii[ui] * 0.82 + (ui - 2) * 0.9);
          } else {
            var angle = -Math.PI * 0.74 + (level.isBoss ? 0 : ringIndex++ / regular * TAU);
            p = worldPoint(island.center, angle, level.isBoss || levels.length === 1 ? 0 : island.radius * 0.71, 0.07);
          }
          var node = { level: level, unit: unit, unitIndex: ui, localIndex: li, index: nodes.length,
            p: p, crown: add(p, vec(0, level.isBoss ? 1.32 : 0.64, 0)), radius: level.isBoss ? 0.77 : 0.57 };
          nodes.push(node);
          island.nodes.push(node);
          levelById[level.id] = node;
        });
      });
      topY = legacy ? 18.9 : (islands.length ? islands[islands.length - 1].center.y + 1.6 : 1);
      routes = legacy ? routeSegments() : [];
      cacheKey = '';
    }

    function resize() {
      if (destroyed) return;
      var rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
      var cssW = rect && rect.width ? rect.width : (canvas.clientWidth || canvas.width || 640);
      var cssH = rect && rect.height ? rect.height : (canvas.clientHeight || canvas.height || 480);
      var oldWidth = width, oldHeight = height, oldDpr = dpr;
      width = Math.max(1, Math.round(cssW));
      height = Math.max(1, Math.round(cssH));
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      var pixelW = Math.max(1, Math.round(width * dpr));
      var pixelH = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== pixelW) canvas.width = pixelW;
      if (canvas.height !== pixelH) canvas.height = pixelH;
      if (oldWidth === width && oldHeight === height && oldDpr === dpr) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (layerContext) {
        layer.width = pixelW;
        layer.height = pixelH;
        layerContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      overview = overviewShot();
      if (oldWidth === 1 && oldHeight === 1) {
        var current = levelById[nextLevelId] || nodes[0];
        var island = current && islands[current.unitIndex];
        if (legacy && island && legacyOpeningFits(island)) {
          viewedUnit = units[island.index].id;
          invalidate();
        } else {
          camera = blendShot(overview, overview, 0);
          showView(!!current);
        }
        return;
      }
      if (view === 'manual') {
        invalidate();
      } else {
        showView(false);
      }
    }

    function basis() {
      var orientation = axes(camera.yaw, camera.pitch);
      var target = vec(camera.tx, camera.ty, camera.tz);
      camBasis = orientation;
      camBasis.target = target;
      camBasis.pos = add(target, scale(orientation.forward, -camera.distance));
      camBasis.focal = focalLength();
      camBasis.cx = width * camera.cx;
      camBasis.cy = height * camera.cy;
    }

    function project(p) {
      if (!legacy) {
        var relative = sub(p, camBasis.target);
        var pixels = camBasis.focal / camera.distance;
        return { x: camBasis.cx + dot(relative, camBasis.right) * pixels,
          y: camBasis.cy - dot(relative, camBasis.up) * pixels, depth: dot(relative, camBasis.forward), scale: pixels };
      }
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
      var islands = islandLayout();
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
          var landFill = (function () {
            // 岛体配色按单元序号循环；书山五岛保持原先逐岛调好的颜色
            var LAND = skin === 'galaxy'
              ? [['#263b69', '#1a2b51'], ['#3a2a72', '#241c52'], ['#1d4f66', '#123548'], ['#4a2370', '#2c1548'], ['#233d7a', '#152450'], ['#2d5a5a', '#173434']]
              : [['#28a7a0', '#187985'], ['#a5e7f3', '#78bfd7'], ['#b18ac8', '#8063ad'], ['#5eead4', '#0f766e'], ['#93c5fd', '#1d4ed8'], ['#fcd34d', '#b45309'], ['#f9a8d4', '#be185d'], ['#86efac', '#15803d'], ['#c4b5fd', '#6d28d9']];
            var landPal = skin === 'galaxy' ? LAND[0] : LAND[ii];
            return q % 3 === 0 ? landPal[0] : landPal[1];
          })();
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
        // Orbital worlds, one per unit (hand-tuned positions for the five legacy units).
        orbWorlds().forEach(function (w) { sphereFaces(list, w.c, w.r, w.pal, w.ph); });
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
          var t = j / 14;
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
      var previous = node.index > 0 && completed && completed[nodes[node.index - 1].level.id];
      var unlocked = !!(cleared || previous || node.level.id === nextLevelId || node.level.index === 1);
      return { record: record || null, cleared: cleared, unlocked: unlocked, perfect: !!(record && record.perfect), isCurrent: node.level.id === nextLevelId };
    }

    function drawRoads() {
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
      projectedNodes.push({ node: node, state: state, x: pp.x, y: coreY, groundY: pp.y + r * 0.22,
        radius: Math.max(23, r * (boss ? 1.12 : 0.94) + 8), scale: pp.scale,
        bubbleY: pp.y - shaftH - r * 0.22 - 20 });
    }

    function roundRect(x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }

    function drawBackdrop() {
      var galaxy = skin === 'galaxy';
      var sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, galaxy ? '#101b42' : '#1b4776');
      sky.addColorStop(0.58, galaxy ? '#232d68' : '#347ea6');
      sky.addColorStop(1, galaxy ? '#49387c' : '#d9b68c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      var mist = ctx.createRadialGradient(width * 0.68, height * 0.68, 1,
        width * 0.68, height * 0.68, Math.max(width, height) * 0.72);
      mist.addColorStop(0, galaxy ? 'rgba(176,138,255,.34)' : 'rgba(255,222,175,.38)');
      mist.addColorStop(1, 'rgba(255,226,188,0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, width, height);
      ctx.save();
      for (var i = 0; i < (galaxy ? 90 : 36); i++) {
        var x = hash(i * 2 + 30) * width, y = hash(i * 2 + 91) * height;
        ctx.globalAlpha = 0.16 + hash(i + 7) * (galaxy ? 0.55 : 0.3);
        ctx.fillStyle = i % 8 ? '#d6f3ff' : '#ffedb8';
        ctx.fillRect(x, y, i % 8 ? 1 : 2, i % 8 ? 1 : 2);
        if (galaxy && i % 16 === 0) {
          ctx.fillRect(x - 2, y + 0.5, 6, 1);
          ctx.fillRect(x + 0.5, y - 2, 1, 6);
        }
      }
      ctx.restore();
    }

    function drawIslands() {
      var active = levelById[nextLevelId];
      var focus = viewedUnit && islandFor(viewedUnit);
      var flightColor = skin === 'galaxy' ? '#abbbff' : '#bdfff0';
      for (var i = 1; i < islands.length; i++) {
        var from = islands[i - 1].center, to = islands[i].center;
        var points = [];
        for (var j = 0; j <= 12; j++) {
          var t = j / 12, bend = Math.sin(t * Math.PI);
          points.push(vec(mix(from.x, to.x, t), mix(from.y, to.y, t) + 0.20 + bend * 0.45,
            mix(from.z, to.z, t) + bend * 1.4));
        }
        var nearby = !focus || focus.index === i || focus.index === i - 1;
        projectPath(points, flightColor, 6, nearby ? 0.11 : 0.035);
        projectPath(points, flightColor, 1.65, nearby ? 0.83 : 0.22, [5, 5]);
      }
      var visible = islands.map(function (island) {
        return { island: island, p: project(island.center) };
      }).filter(function (item) {
        var pad = item.p.scale * (item.island.radius * 1.25 + 1.5);
        return item.p.x + pad > 0 && item.p.x - pad < width && item.p.y + pad > 0 && item.p.y - pad < height;
      });
      visible.sort(function (a, b) {
        return (a.island === focus ? 1 : 0) - (b.island === focus ? 1 : 0) || b.p.depth - a.p.depth;
      });
      visible.forEach(function (item) {
        var island = item.island;
        var alpha = focus && island !== focus ? 0.26 : 1;
        var faces = [];
        island.faces.forEach(function (face) {
          if (!face.inward || dot(face.inward, camBasis.forward) > 0) {
            faces.push({ geometry: face, depth: dot(face.center, camBasis.forward) });
          }
        });
        faces.sort(function (a, b) { return b.depth - a.depth; });
        faces.forEach(function (face) {
          screenPoly(face.geometry.pts, face.geometry.fill, alpha);
        });
        var current = active && active.unitIndex === island.index;
        var clearedOnIsland = island.nodes.filter(function (nd) { return !!(completed && completed[nd.level.id]); }).length;
        var islandRatio = island.nodes.length ? clearedOnIsland / island.nodes.length : 0;
        var edge = current ? '#b5ffdd' : (islandRatio > 0 ? '#fde68a' : island.palette[4]);
        projectPath(island.rim, edge, current ? 2.2 : 1.2, alpha * (current ? 0.96 : 0.78));
        if (islandRatio > 0 && island.rim && island.rim.length > 2) {
          var arcLimit = Math.max(2, Math.round(island.rim.length * islandRatio));
          projectPath(island.rim.slice(0, arcLimit), '#fde047', 2.8, alpha * 0.85, [], '#fde047', false);
        }
        if (focus === island && island.nodes.length > 1) {
          var track = [];
          for (var k = 0; k <= 36; k++) {
            track.push(worldPoint(island.center, k * TAU / 36, island.radius * 0.71, 0.09));
          }
          projectPath(track, '#243c58', 5, 0.33);
          projectPath(track, '#e1ffff', 1.3, 0.75, [3, 5]);
        }
        if (!focus && islands.length > 1) drawLayerNumber(item, current);
      });
    }

    function drawLayerNumber(item, current) {
      var island = item.island;
      var left = item.p.x <= width * 0.5;
      var x = item.p.x + (left ? -1 : 1) * island.radius * item.p.scale * 0.78;
      var y = item.p.y + 3;
      var rect = { x: x - 9, y: y - 8, w: 18, h: 16 };
      if (!safeRect(rect)) return;
      ctx.save();
      roundRect(rect.x, rect.y, rect.w, rect.h, 6);
      ctx.fillStyle = current ? '#a9ffd0' : '#182c49';
      ctx.fill();
      ctx.fillStyle = current ? '#12443e' : '#ebf5ff';
      ctx.font = '800 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(island.index + 1), x, y + 0.5);
      ctx.restore();
    }

    function projectBeacons() {
      var focus = viewedUnit && islandFor(viewedUnit);
      var current = levelById[nextLevelId];
      nodes.forEach(function (node) {
        var local = focus && focus.index === node.unitIndex;
        if (focus && !local && current !== node) return;
        var ground = project(node.p), crown = project(node.crown);
        if (crown.x < -24 || crown.x > width + 24 || crown.y < -24 || ground.y > height + 24) return;
        projectedNodes.push({ node: node, state: stateFor(node), x: crown.x, y: crown.y, groundY: ground.y,
          bubbleY: crown.y - 39, radius: local ? 22 : clamp(crown.scale * 0.37, 7, 14),
          scale: crown.scale, depth: crown.depth, local: local });
      });
      projectedNodes.sort(function (a, b) {
        return Number(a.local) - Number(b.local) || b.depth - a.depth;
      });
      projectedNodes.forEach(function (item) {
        if (!item.local) return;
        ctx.fillStyle = item.state.isCurrent ? 'rgba(172,255,206,.23)' : 'rgba(28,50,74,.13)';
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.radius, 0, TAU);
        ctx.fill();
      });
      projectedNodes.forEach(drawBeacon);
    }

    function drawBeacon(item) {
      var state = item.state, boss = item.node.level.isBoss;
      var accent = state.isCurrent ? '#a9ffd0' : (state.cleared || boss ? '#ffe0a1' : (state.unlocked ? '#e3fbff' : '#a3bad4'));
      var r = clamp(item.scale * (boss ? 0.38 : 0.26), 1.6, boss ? 13 : 12);
      var x = item.x, y = item.y, foot = item.groundY;
      ctx.fillStyle = rgba(accent, state.isCurrent ? 0.35 : 0.15);
      ctx.beginPath();
      ctx.arc(x, y, r * 1.72, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - r * 0.38, y);
      ctx.lineTo(x + r * 0.38, y);
      ctx.lineTo(x + r * 0.75, foot);
      ctx.lineTo(x, foot + r * 0.37);
      ctx.lineTo(x - r * 0.75, foot);
      ctx.closePath();
      ctx.fillStyle = '#1b3651';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, foot + r * 0.37);
      ctx.lineTo(x - r * 0.75, foot);
      ctx.closePath();
      ctx.fillStyle = rgba(accent, 0.52);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r * 0.93, y);
      ctx.lineTo(x, y + r * 0.72);
      ctx.lineTo(x - r * 0.93, y);
      ctx.closePath();
      ctx.fillStyle = accent;
      ctx.fill();
      if (item.local && (boss || state.cleared || state.isCurrent)) {
        ctx.fillStyle = '#16364b';
        ctx.font = '800 ' + Math.max(8, Math.round(r)) + 'px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.perfect ? '✦' : (boss ? '♛' : (state.cleared ? '✓' : '›')), x, y);
      }
    }

    function safeRect(rect) {
      return rect.x >= 4 && rect.x + rect.w <= width - 4 && rect.y >= 44 &&
        rect.y + rect.h <= height - 38 && (rect.y >= CONTROLS_BOTTOM || rect.x + rect.w <= width - 50);
    }

    function drawCurrentBubble() {
      var current = levelById[nextLevelId];
      if (!current) return;
      var item = projectedNodes.filter(function (node) { return node.state.isCurrent; })[0];
      var anchor = item || project(legacy ? current.p : current.crown);
      if (!anchor) anchor = { x: width / 2, y: height / 2 };
      ctx.save();
      ctx.font = legacy ? '800 10px system-ui, sans-serif' : '900 12px system-ui, sans-serif';
      var w = ctx.measureText('出 发').width + (legacy ? 15 : 27), h = legacy ? 20 : 26;
      // 新世界左下角有层数牌，气泡最低停在层数牌上方
      var yMax = Math.max(47, height - (legacy ? 43 : 72) - h);
      var y = clamp(item ? item.bubbleY : anchor.y - h - 10, 47, yMax);
      var maxRight = y < CONTROLS_BOTTOM ? width - 54 : width - 7;
      var x = clamp(anchor.x - w / 2, 7, Math.max(7, maxRight - w));
      if (!legacy) {
        var positions = [
          { x: x, y: y }, { x: x, y: anchor.y + 24 },
          { x: anchor.x + 24, y: anchor.y - h / 2 },
          { x: anchor.x - w - 24, y: anchor.y - h / 2 },
          { x: width - w - 8, y: height - h - 43 }
        ];
        var place = positions.filter(function (p) {
          var box = { x: p.x, y: p.y, w: w, h: h };
          var onProgress = progressRect && box.x < progressRect.x + progressRect.w + 4 && box.x + box.w > progressRect.x - 4 &&
            box.y < progressRect.y + progressRect.h + 4 && box.y + box.h > progressRect.y - 4;
          return safeRect(box) && !onProgress && !projectedNodes.some(function (beacon) {
            return beacon.x >= p.x - 10 && beacon.x <= p.x + w + 10 &&
              beacon.y >= p.y - 10 && beacon.y <= p.y + h + 10;
          });
        })[0];
        if (place) { x = place.x; y = place.y; }
      }
      currentBubbleRect = { x: x, y: y, w: w, h: h, item: item, node: current };
      var centerX = x + w / 2;
      if (!legacy && item && safeRect({ x: item.x, y: item.y, w: 0, h: 0 })) {
        ctx.beginPath();
        ctx.moveTo(centerX, y + h);
        ctx.lineTo(item.x, item.y - 7);
        ctx.strokeStyle = '#a9ffd0';
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
      roundRect(x, y, w, h, h / 2);
      ctx.fillStyle = legacy ? '#103b36' : '#b6ffda';
      ctx.fill();
      ctx.strokeStyle = legacy ? 'rgba(154,255,201,.55)' : '#effff4';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = legacy ? '#9affc9' : '#104336';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('出 发', centerX, y + h / 2 + 0.5);
      ctx.restore();
    }

    function drawProgress() {
      if (islands.length < 2) return;
      var focused = viewedUnit && islandFor(viewedUnit);
      var current = levelById[nextLevelId];
      var index = focused ? focused.index : (current ? current.unitIndex : 0);
      ctx.save();
      ctx.font = '700 11px system-ui, sans-serif';
      var text = '第 ' + (index + 1) + ' 层 / 共 ' + islands.length + ' 层 ▾';
      var w = ctx.measureText(text).width + 22, y = height - 66;
      progressRect = { x: 11, y: y, w: w, h: 24, priority: 4 };
      roundRect(11, y, w, 24, 8);
      ctx.fillStyle = 'rgba(11,24,45,.90)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(182,226,255,.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#e6f5ff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 21, y + 12.5);
      ctx.restore();
    }

    function drawLabels() {
      labelRects = [];
      // 当前关上方的「出发」气泡优先级最高，先占用其屏幕矩形；左下角的层数牌也不能被标签压住
      if (currentBubbleRect) labelRects.push(currentBubbleRect);
      if (progressRect) labelRects.push(progressRect);
      var currentNode = levelById[nextLevelId];
      var currentUnit = currentNode ? currentNode.unitIndex : -1;
      var focusedIsland = !legacy && viewedUnit && islandFor(viewedUnit);
      var bossUnit = focusedIsland ? focusedIsland.index : currentUnit;
      var priorities = projectedNodes.slice().sort(function (a, b) {
        function priority(item) {
          if (!legacy && item.node.level.isBoss && item.node.unitIndex === bossUnit) return 5;
          return item.state.isCurrent ? 4 : (item.node.level === hoverLevel ? 3 : (item.node.level.isBoss ? 2 : 1));
        }
        return priority(b) - priority(a) || b.scale - a.scale;
      });
      priorities.forEach(function (item) {
        var node = item.node;
        var current = item.state.isCurrent;
        var hovered = node.level === hoverLevel;
        var boss = !!node.level.isBoss;
        var currentBoss = boss && node.unitIndex === bossUnit;
        if (legacy) {
          if (!current && !hovered && !boss && item.scale < 18) return;
        } else {
          // 单岛取景时每个灯塔都要带名字（和老世界一致）；只有缩得很远时才收起普通关的名字
          if (!currentBoss && (boss ? !item.local || !hovered : !item.local || item.scale < (hovered ? 16 : 20))) return;
        }
        var text = node.level.title || ('第 ' + (node.localIndex + 1) + ' 关');
        if (boss) {
          var bossNames = { u1_ratios: '比与百分数', u2_negatives: '负数试炼', u3_equations: '代数试炼', u4_geometry: '几何勾股', u5_algebra1: '代数 I' };
          text = '🏆 ' + ((legacy && bossNames[node.unit.id]) || node.unit.title || text.replace(/^单元\s*BOSS[：:]?\s*/, ''));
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
        function free(rect) {
          return (legacy || safeRect(rect)) && !labelRects.some(function (r) {
            return !(rect.x + rect.w + 2 <= r.x || rect.x >= r.x + r.w + 2 || rect.y + rect.h + 2 <= r.y || rect.y >= r.y + r.h + 2);
          });
        }
        var rect = { x: x, y: y, w: w, h: h, priority: priority };
        if (!legacy && !free(rect)) {
          var positions = [
            { x: x, y: item.y - h - 16, w: w, h: h },
            { x: item.x + 14, y: item.y + 9, w: w, h: h },
            { x: item.x - w - 14, y: item.y + 9, w: w, h: h }
          ];
          rect = positions.filter(free)[0];
        }
        if (!rect || !free(rect)) { ctx.restore(); return; }
        x = rect.x; y = rect.y;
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

    function drawStatic() {
      if (!legacy) {
        drawBackdrop();
        drawIslands();
        return;
      }
      drawSky(now);
      var faces = [];
      terrainFaces(faces, now);
      faces.sort(function (a, b) { return b.depth - a.depth; });
      faces.forEach(function (f) { screenPoly(f.pts, f.fill, 1, f.stroke, 0.45); });
      drawLandmarks();
    }

    function draw() {
      if (destroyed || width <= 1 || height <= 1) return;
      basis();
      projectedNodes = [];
      currentBubbleRect = null;
      progressRect = null;
      if (layerContext) {
        var key = [width, height, dpr, skin, viewedUnit, camera.tx, camera.ty, camera.tz,
          camera.yaw, camera.pitch, camera.distance, camera.cx, camera.cy].join('|');
        if (key !== cacheKey) {
          var mainContext = ctx;
          ctx = layerContext;
          try { drawStatic(); } finally { ctx = mainContext; }
          cacheKey = key;
        }
        ctx.drawImage(layer, 0, 0, width, height);
      } else {
        drawStatic();
      }
      if (legacy) {
        drawRoads();
        var ordered = nodes.map(function (node) {
          var point = project(node.p);
          return { node: node, depth: point ? point.depth : 0 };
        });
        ordered.sort(function (a, b) { return b.depth - a.depth; });
        ordered.forEach(function (item) { drawNode(item.node); });
      } else {
        projectBeacons();
        drawProgress();
      }
      drawCurrentBubble();
      drawLabels();
      if (celebration && celebration.levelId) {
        var cNode = levelById[celebration.levelId];
        var cPt = cNode ? project(cNode.crown) : null;
        if (cPt) {
          var cp = clamp(celebration.elapsed / celebration.duration, 0, 1);
          var ringR = 14 + cp * 42;
          ctx.save();
          ctx.globalAlpha = (1 - cp) * 0.85;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cPt.x + ringR, cPt.y);
          for (var a = 1; a <= 16; a++) {
            var ang = a * TAU / 16;
            ctx.lineTo(cPt.x + Math.cos(ang) * ringR, cPt.y + Math.sin(ang) * ringR);
          }
          ctx.stroke();
          for (var sp = 0; sp < 6; sp++) {
            var sa = sp * TAU / 6 + cp * 2.4;
            var sr = 10 + cp * 34;
            var sx = cPt.x + Math.cos(sa) * sr;
            var sy = cPt.y + Math.sin(sa) * sr * 0.65 - cp * 18;
            ctx.fillStyle = sp % 2 ? '#a7f3d0' : '#fef08a';
            ctx.fillRect(sx - 2.5, sy - 2.5, 5, 5);
          }
          ctx.restore();
        }
      }
      if (legacy) drawHud();
    }

    function angleDelta(a, b) {
      return ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI;
    }

    function blendShot(from, to, t) {
      return { tx: mix(from.tx, to.tx, t), ty: mix(from.ty, to.ty, t), tz: mix(from.tz, to.tz, t),
        yaw: from.yaw + angleDelta(from.yaw, to.yaw) * t, pitch: mix(from.pitch, to.pitch, t),
        distance: mix(from.distance, to.distance, t), cx: mix(from.cx, to.cx, t), cy: mix(from.cy, to.cy, t) };
    }

    var paused = typeof document !== 'undefined' && document.hidden === true;
    function invalidate() {
      if (!destroyed && !paused && !rafId) rafId = requestFrame(tick);
    }

    function tick(timestamp) {
      rafId = 0;
      if (destroyed) return;
      now = typeof timestamp === 'number' ? timestamp : Date.now();
      var dt = lastFrame ? clamp(now - lastFrame, 0, 44) : 16;
      lastFrame = now;
      if (flight) {
        flight.elapsed += dt;
        if (flight.elapsed >= flight.duration) {
          camera = blendShot(flight.target, flight.target, 0);
          flight = null;
        } else {
          camera = blendShot(flight.start, flight.target, smooth(flight.elapsed / flight.duration));
        }
      } else if (movement.yaw || movement.rise) {
        camera.yaw += movement.yaw;
        camera.ty = clamp(camera.ty + movement.rise, -2.5, topY + 6);
        movement.yaw = Math.abs(movement.yaw) > 0.0002 ? movement.yaw * 0.84 : 0;
        movement.rise = Math.abs(movement.rise) > 0.001 ? movement.rise * 0.84 : 0;
      }
      if (celebration) {
        celebration.elapsed += dt;
        if (celebration.elapsed >= celebration.duration) celebration = null;
      }
      draw();
      if (flight || movement.yaw || movement.rise || celebration) invalidate();
      else lastFrame = 0;
    }

    function requestFrame(fn) { return global.requestAnimationFrame ? global.requestAnimationFrame(fn) : global.setTimeout(function () { fn(Date.now()); }, 16); }
    function cancelFrame(id) { if (global.cancelAnimationFrame) global.cancelAnimationFrame(id); else global.clearTimeout(id); }

    // allowNear：全景里远处的灯塔很小，手指点到附近（24px 内）也算点到，由调用方决定飞过去还是直接打开
    function nodeAt(x, y, allowNear) {
      var bubble = currentBubbleRect;
      if (bubble && x >= bubble.x && x <= bubble.x + bubble.w && y >= bubble.y && y <= bubble.y + bubble.h) {
        return bubble.item || { node: bubble.node, state: stateFor(bubble.node) };
      }
      var best = null, bestD = Infinity, bestLocal = false;
      var near = null, nearD = 24 * 24;
      for (var i = projectedNodes.length - 1; i >= 0; i--) {
        var p = projectedNodes[i], d = distance2D(x - p.x, y - p.y);
        var local = p.node.unit.id === viewedUnit;
        if (d <= p.radius && ((local && !bestLocal) || (local === bestLocal && d < bestD))) {
          best = p;
          bestD = d;
          bestLocal = local;
        }
        if (allowNear && !legacy && !local && d < nearD) {
          nearD = d;
          near = p;
        }
      }
      if (best) return best;
      return near ? { node: near.node, state: near.state, near: true } : null;
    }
    function hitProgress(x, y) {
      return progressRect && x >= progressRect.x && x <= progressRect.x + progressRect.w &&
        y >= progressRect.y && y <= progressRect.y + progressRect.h;
    }
    function hitTest(x, y) { var h = nodeAt(x, y); return h ? h.node.level : null; }
    function updateHover(x, y) {
      var onLayer = hitProgress(x, y);
      var hit = onLayer ? null : nodeAt(x, y), level = hit ? hit.node.level : null;
      if (canvas.style) canvas.style.cursor = (onLayer || level) ? 'pointer' : 'grab';
      if (level !== hoverLevel) {
        hoverLevel = level;
        onHover(level);
        invalidate();
      }
    }
    function select(hit, x, y) {
      if (!hit) return;
      var node = hit.node, state = hit.state;
      onSelect(node.level, { unit: node.unit, record: state.record, unlocked: state.unlocked, cleared: state.cleared, perfect: state.perfect,
        isCurrent: state.isCurrent, screenX: x, screenY: y });
    }

    function pointerDown(e) {
      if (destroyed) return;
      if (canvas.setPointerCapture && e.pointerId != null) { try { canvas.setPointerCapture(e.pointerId); } catch (_) {} }
      pointerMap[e.pointerId == null ? 1 : e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pointerMap).length >= 2) {
        var ps = Object.keys(pointerMap).map(function (id) { return pointerMap[id]; });
        pinch = { distance: distance2D(ps[0].x - ps[1].x, ps[0].y - ps[1].y) };
        drag = null; return;
      }
      drag = { id: e.pointerId == null ? 1 : e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
    }
    function pointerMove(e) {
      var id = e.pointerId == null ? 1 : e.pointerId;
      if (pointerMap[id]) pointerMap[id] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pointerMap);
      if (ids.length >= 2 && pinch) {
        var p1 = pointerMap[ids[0]], p2 = pointerMap[ids[1]], distance = distance2D(p1.x - p2.x, p1.y - p2.y);
        if (pinch.distance > 0 && distance > 0) zoomBy(Math.log(distance / pinch.distance) / 1.45);
        pinch.distance = distance; return;
      }
      if (drag && drag.id === id) {
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (distance2D(e.clientX - drag.sx, e.clientY - drag.sy) >= 8) drag.moved = true;
        if (drag.moved) {
          flight = null;
          view = 'manual';
          viewedUnit = '';
          var sensitivity = 0.0053;
          camera.yaw -= dx * sensitivity;
          movement.yaw = -dx * sensitivity * 0.28;
          // One-finger vertical travel follows the ascending world axis while adding a subtle orbit tilt.
          camera.ty = clamp(camera.ty + dy * 0.025, -2.5, topY + 6);
          camera.pitch = clamp(camera.pitch + dy * 0.0007, legacy ? 0.32 : 0.12, 1.18);
          movement.rise = dy * 0.0022;
          drag.x = e.clientX; drag.y = e.clientY;
          invalidate();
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
        if (!wasDrag.moved) {
          if (hitProgress(x, y) && onToggleLayerMenu) {
            var curIdx = viewedUnit && islandFor(viewedUnit) ? islandFor(viewedUnit).index : ((levelById[nextLevelId] && levelById[nextLevelId].unitIndex) || 0);
            onToggleLayerMenu({ currentIndex: curIdx, units: units });
          } else {
            var hit = nodeAt(x, y, true);
            // 全景里点到远处岛上的灯塔：先飞到那座岛，再在近景里挑关卡
            if (hit && hit.near) focusUnit(hit.node.unit.id);
            else select(hit, x, y);
          }
        }
        drag = null;
      }
      updateHover(e.clientX - ((canvas.getBoundingClientRect && canvas.getBoundingClientRect().left) || 0), e.clientY - ((canvas.getBoundingClientRect && canvas.getBoundingClientRect().top) || 0));
    }
    function pointerCancel(e) { delete pointerMap[e.pointerId == null ? 1 : e.pointerId]; drag = null; pinch = null; }
    function wheel(e) { if (e.preventDefault) e.preventDefault(); if (e.deltaY) zoomBy((e.deltaY > 0 ? -1 : 1) * 0.13); }
    function onResize() { resize(); }
    function onBlur() { drag = null; pointerMap = Object.create(null); pinch = null; }
    function onVisibilityChange() {
      if (typeof document === 'undefined') return;
      paused = document.hidden === true;
      if (paused) {
        if (rafId) { cancelFrame(rafId); rafId = 0; }
        lastFrame = 0;
        drag = null; pointerMap = Object.create(null); pinch = null;
      } else if (!destroyed && (flight || movement.yaw || movement.rise)) {
        invalidate();
      }
    }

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
    if (typeof document !== 'undefined') addListener(document, 'visibilitychange', onVisibilityChange);
    function preventContext(e) { if (e.preventDefault) e.preventDefault(); }

    function focalLength() { return Math.min(width, height) * 0.91; }

    function islandFor(unitId) {
      for (var i = 0; i < units.length; i++) {
        if (units[i].id === unitId) return islands[i];
      }
      return null;
    }

    function fitShot(points, yaw, pitch, close) {
      var orientation = axes(yaw, pitch);
      var minU = Infinity, minV = Infinity, minD = Infinity;
      var maxU = -Infinity, maxV = -Infinity, maxD = -Infinity;
      var coords = points.map(function (p) {
        var u = dot(p, orientation.right), v = dot(p, orientation.up), d = dot(p, orientation.forward);
        minU = Math.min(minU, u); maxU = Math.max(maxU, u);
        minV = Math.min(minV, v); maxV = Math.max(maxV, v);
        minD = Math.min(minD, d); maxD = Math.max(maxD, d);
        return { u: u, v: v, d: d };
      });
      if (!points.length) return blendShot(legacyOpening, legacyOpening, 0);
      var u = (minU + maxU) / 2, v = (minV + maxV) / 2, d = (minD + maxD) / 2;
      var center = add(add(scale(orientation.right, u), scale(orientation.up, v)), scale(orientation.forward, d));
      // Reserve room for both the start bubble and the entire vertical control strip.
      var left = 13, right = width - 58, top = close ? 82 : 102, bottom = height - 72;
      if (width < 190) { left = 8; right = width - 14; }
      if (height < 260) { top = height * 0.24; bottom = height * 0.80; }
      var halfW = Math.max(1, (right - left) / 2), halfH = Math.max(1, (bottom - top) / 2);
      var focal = focalLength(), distance = legacy ? 10 : 5;
      coords.forEach(function (p) {
        var needed = Math.max(Math.abs(p.u - u) * focal / halfW, Math.abs(p.v - v) * focal / halfH);
        distance = Math.max(distance, needed + (legacy ? d - p.d : 0));
      });
      return { tx: center.x, ty: center.y, tz: center.z, yaw: yaw, pitch: pitch,
        distance: distance * (legacy ? 1.16 : 1.02), cx: (left + right) / (2 * width), cy: (top + bottom) / (2 * height) };
    }

    function islandPoints(island) {
      var points = island.bounds.slice();
      island.nodes.forEach(function (node) {
        points.push(node.p, node.crown);
        if (legacy) points.push(add(node.p, vec(0, -0.6, 0)));
      });
      return points;
    }

    function overviewShot() {
      var points = [];
      islands.forEach(function (island) { points = points.concat(islandPoints(island)); });
      if (legacy) {
        islandLayout().forEach(function (island) {
          for (var i = 0; i < 8; i++) {
            points.push(worldPoint(island, i * TAU / 8, island.r, -0.42, 0.67));
          }
        });
        points.push(vec(0.3, 14.6, -4.3), vec(0.2, 22.1, -1.6));
      }
      return fitShot(points, legacy ? 0.34 : 0,
        legacy ? 0.68 : (units.length >= 10 ? 0.2 : 0.3), false);
    }

    function unitShot(island, closer) {
      if (!island.shot || island.shotWidth !== width || island.shotHeight !== height) {
        island.shot = fitShot(islandPoints(island), legacy ? 0.28 : 0.06, legacy ? 0.84 : 0.99, true);
        island.shotWidth = width;
        island.shotHeight = height;
      }
      if (!closer) return island.shot;
      var shot = blendShot(island.shot, island.shot, 0);
      shot.distance *= legacy ? 0.975 : 0.96;
      return shot;
    }

    function legacyOpeningFits(island) {
      if (island.index !== 0) return false;
      basis();
      return island.nodes.every(function (node) {
        var point = project(node.p);
        return point && safeRect({ x: point.x - 24, y: point.y - 58, w: 48, h: 78 });
      });
    }

    function flyTo(shot, animate) {
      if (destroyed) return;
      movement.yaw = 0;
      movement.rise = 0;
      lastFrame = 0;
      if (animate) {
        flight = { start: camera, target: shot, elapsed: 0, duration: 580 };
      } else {
        flight = null;
        camera = blendShot(shot, shot, 0);
      }
      invalidate();
    }

    function showView(animate, closer) {
      var current = levelById[nextLevelId] || nodes[0];
      var island = view === 'unit' ? islandFor(viewedUnit) : (current && islands[current.unitIndex]);
      if (!island || view === 'overview') {
        viewedUnit = '';
        flyTo(overview, animate);
      } else {
        viewedUnit = units[island.index].id;
        flyTo(unitShot(island, closer), animate);
      }
    }

    function setSkin(id) {
      if (destroyed) return;
      var next = id === 'galaxy' ? 'galaxy' : 'ascend';
      if (next === skin) return;
      skin = next;
      flatten();
      overview = overviewShot();
      if (view === 'manual' || (legacy && view !== 'overview')) invalidate();
      else showView(false);
    }

    function updateData(data) {
      if (destroyed) return;
      data = data || {};
      var changed = false, oldNext = nextLevelId;
      if (Array.isArray(data.units)) {
        changed = units.length !== data.units.length || units.some(function (unit, i) { return unit.id !== data.units[i].id; });
        if (changed || units.some(function (unit, i) { return unit !== data.units[i]; })) {
          units = data.units.slice();
          flatten();
          overview = overviewShot();
          projectedNodes = [];
          currentBubbleRect = null;
        }
      }
      if (data.completed && typeof data.completed === 'object') completed = data.completed;
      if (typeof data.nextLevelId === 'string') nextLevelId = data.nextLevelId;
      if (changed || oldNext !== nextLevelId) {
        hoverLevel = null;
        if (canvas.style) canvas.style.cursor = '';
        cacheKey = '';
        view = 'current';
        showView(true);
      }
      invalidate();
    }

    function focusCurrent() {
      view = 'current';
      showView(true, true);
    }

    function focusUnit(unitId) {
      var island = islandFor(unitId);
      if (!island || !island.nodes.length) return;
      viewedUnit = unitId;
      view = 'unit';
      showView(true);
    }

    function resetCamera() {
      view = 'overview';
      showView(true);
    }

    function zoomBy(delta) {
      if (destroyed || !isFinite(delta) || delta === 0) return;
      var base = flight ? flight.target.distance : camera.distance;
      var focus = islandFor(viewedUnit);
      var near = legacy ? 9 : (focus ? unitShot(focus, false).distance * 0.78 : 7);
      var far = Math.max(near * 1.35, overview.distance);
      var next = clamp(base * Math.exp(-delta * 1.45), near, far);
      if (delta < 0 && next >= far) {
        if (view !== 'overview') resetCamera();
        return;
      }
      if (!flight && next === camera.distance) return;
      if (flight) {
        if (!flight.elapsed) camera = blendShot(flight.target, flight.target, 0);
        flight = null;
      }
      view = 'manual';
      camera.distance = next;
      invalidate();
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
      if (typeof document !== 'undefined') removeListener(document, 'visibilitychange', onVisibilityChange);
      if (canvas.style) { canvas.style.touchAction = originalTouchAction; canvas.style.cursor = ''; }
      pointerMap = Object.create(null); drag = null; pinch = null; flight = null;
    }

    function celebrateLevel(levelId) {
      if (destroyed || !levelId) return;
      var target = levelById[levelId];
      if (target && target.unit) focusUnit(target.unit.id);
      celebration = { levelId: levelId, elapsed: 0, duration: 1800 };
      invalidate();
    }

    var controller = { setSkin: setSkin, updateData: updateData, focusCurrent: focusCurrent, focusUnit: focusUnit,
      resetCamera: resetCamera, zoomBy: zoomBy, resize: resize, destroy: destroy, hitTest: hitTest,
      celebrateLevel: celebrateLevel };
    flatten();
    resize();
    return controller;
  }

  global.MathMap3D = { mount: mount };
})(window);
