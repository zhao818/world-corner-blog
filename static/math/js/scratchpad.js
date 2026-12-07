/* 答题区透明悬浮草稿板（零依赖 Canvas 涂鸦，切题自动清空） */
(function (global) {
  'use strict';

  var layer = null;
  var canvas = null;
  var ctx = null;
  var penBtn = null;
  var eraserBtn = null;
  var triggerBtn = null;
  var isOpen = false;
  var mode = 'pen';
  var drawing = false;
  var activePointer = null;
  var lastX = 0;
  var lastY = 0;

  function resizeCanvas() {
    if (!canvas || !layer) return;
    var rect = layer.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    if (canvas.width === Math.round(w * dpr) && canvas.height === Math.round(h * dpr)) return;
    var snapshot = null;
    if (canvas.width > 0 && canvas.height > 0) {
      try { snapshot = canvas.toDataURL(); } catch (_) {}
    }
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
    if (snapshot && ctx) {
      var img = new Image();
      img.onload = function () {
        if (ctx) ctx.drawImage(img, 0, 0, w, h);
      };
      img.src = snapshot;
    }
  }

  function updateModeButtons() {
    if (penBtn) penBtn.classList.toggle('active', mode === 'pen');
    if (eraserBtn) eraserBtn.classList.toggle('active', mode === 'eraser');
    if (triggerBtn) triggerBtn.classList.toggle('active', isOpen);
  }

  function ensureLayer() {
    if (layer) return layer;
    var host = document.getElementById('stage-quiz');
    if (!host) return null;

    layer = document.createElement('div');
    layer.id = 'math-scratchpad-layer';
    layer.className = 'scratchpad-layer';
    layer.hidden = true;
    layer.innerHTML =
      '<div class="scratchpad-toolbar">' +
        '<span class="scratchpad-title">✏️ 草稿纸（可直接在题面下方演算）</span>' +
        '<div class="scratchpad-actions">' +
          '<button type="button" class="sp-btn active" data-sp="pen">细笔</button>' +
          '<button type="button" class="sp-btn" data-sp="eraser">橡皮</button>' +
          '<button type="button" class="sp-btn" data-sp="clear">清空</button>' +
          '<button type="button" class="sp-btn sp-close" data-sp="close">收起</button>' +
        '</div>' +
      '</div>' +
      '<canvas class="scratchpad-canvas" id="math-scratchpad-canvas"></canvas>';

    host.appendChild(layer);
    canvas = document.getElementById('math-scratchpad-canvas');
    penBtn = layer.querySelector('[data-sp="pen"]');
    eraserBtn = layer.querySelector('[data-sp="eraser"]');

    layer.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-sp]');
      if (!btn) return;
      var act = btn.getAttribute('data-sp');
      if (act === 'pen' || act === 'eraser') {
        mode = act;
        updateModeButtons();
      } else if (act === 'clear') {
        clear();
      } else if (act === 'close') {
        close();
      }
    });

    function coords(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    canvas.addEventListener('pointerdown', function (e) {
      if (!ctx) return;
      if (activePointer !== null && activePointer !== e.pointerId) return;
      activePointer = e.pointerId;
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
      drawing = true;
      var p = coords(e);
      lastX = p.x;
      lastY = p.y;
      ctx.globalCompositeOperation = mode === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = mode === 'eraser' ? 18 : 2.6;
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(lastX + 0.1, lastY + 0.1);
      ctx.stroke();
    });

    canvas.addEventListener('pointermove', function (e) {
      if (!drawing || activePointer !== e.pointerId || !ctx) return;
      var p = coords(e);
      ctx.globalCompositeOperation = mode === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = mode === 'eraser' ? 18 : 2.6;
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      lastX = p.x;
      lastY = p.y;
    });

    function endStroke(e) {
      if (activePointer !== e.pointerId) return;
      drawing = false;
      activePointer = null;
    }
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);
    global.addEventListener('resize', function () { if (isOpen) resizeCanvas(); });

    return layer;
  }

  function clear() {
    if (!canvas || !ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  function open() {
    if (!ensureLayer()) return;
    isOpen = true;
    layer.hidden = false;
    updateModeButtons();
    global.requestAnimationFrame(resizeCanvas);
  }

  function close() {
    if (!layer) return;
    isOpen = false;
    drawing = false;
    activePointer = null;
    layer.hidden = true;
    updateModeButtons();
  }

  function toggle() {
    if (isOpen) close();
    else open();
  }

  function reset() {
    clear();
    close();
  }

  function bind(btn) {
    triggerBtn = btn;
    if (triggerBtn) {
      triggerBtn.addEventListener('click', toggle);
    }
  }

  global.MathScratchpad = {
    bind: bind,
    open: open,
    close: close,
    toggle: toggle,
    clear: clear,
    reset: reset
  };
})(window);
