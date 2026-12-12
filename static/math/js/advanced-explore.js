/* The optional course uses the normal lesson, quiz and review pipeline. */
(function (global) {
  'use strict';
  function fmt(n) { return String(Math.round(n*100)/100).replace('-','−'); }
  function mountGraph(host) {
    host.innerHTML =
      '<figure class="adv-graph"><figcaption>拖动滑杆，或点按钮，让 B 从左右两边靠近 A(1, 1)。</figcaption>' +
      '<svg viewBox="0 0 320 210" role="img" aria-label="抛物线、固定点 A、活动点 B、蓝色割线和虚线切线。变化数值见图下。">' +
      '<defs><clipPath id="adv-graph-crop"><rect x="35" y="15" width="264" height="166"/></clipPath></defs>' +
      '<path class="adv-grid" d="M35 58H299 M35 97H299 M35 136H299 M166 15V175 M276 15V175"/>' +
      '<path class="adv-axis" d="M55 15V175H299"/>' +
      '<text x="44" y="195">0</text><text x="161" y="195">1</text><text x="271" y="195">2</text><text x="305" y="180">x</text><text x="42" y="18">y</text>' +
      '<g clip-path="url(#adv-graph-crop)"><path class="adv-curve" d="M55 175 Q165.5 175 276 19"/><line class="adv-tangent"/><line class="adv-secant"/>' +
      '<circle class="adv-fixed" cx="165.5" cy="136" r="5"/><circle class="adv-point" r="5"/></g>' +
      '<text x="155" y="158">A</text><text class="adv-b">B</text></svg>' +
      '<div class="adv-controls"><button type="button" aria-label="把 B 向左移动一步">←</button><input type="range" aria-label="B 的位置" min="-10" max="9" step="1" value="5"><button type="button" aria-label="把 B 向右移动一步">→</button></div>' +
      '<p class="adv-legend">蓝色实线：割线　棕色虚线：A 点切线</p><p class="adv-readout" aria-live="polite"></p></figure>';
    var range = host.querySelector('input'), buttons = host.querySelectorAll('button');
    var secant=host.querySelector('.adv-secant'), tangent=host.querySelector('.adv-tangent');
    var point=host.querySelector('.adv-point'), label=host.querySelector('.adv-b');
    var readout=host.querySelector('.adv-readout');
    function X(x) { return 55+110.5*x; }
    function Y(y) { return 175-39*y; }
    function line(el,s) {
      el.setAttribute('x1',X(-0.2)); el.setAttribute('x2',X(2.2));
      el.setAttribute('y1',Y(1-1.2*s)); el.setAttribute('y2',Y(1+1.2*s));
    }
    function redraw() {
      var raw=Number(range.value), h=(raw<0?raw:raw+1)/10, x=1+h, y=x*x;
      var slope=2+h;
      point.setAttribute('cx',X(x)); point.setAttribute('cy',Y(y));
      label.setAttribute('x',X(x)+(h<0?-14:8)); label.setAttribute('y',Math.max(16,Y(y)-8));
      line(secant,slope);
      buttons[0].disabled=raw===Number(range.min); buttons[1].disabled=raw===Number(range.max);
      range.setAttribute('aria-valuetext','B 在 A 的'+(h<0?'左':'右')+'侧，横坐标 '+fmt(x));
      readout.textContent='B ('+fmt(x)+', '+fmt(y)+') · 割线斜率 '+fmt(slope);
    }
    line(tangent,2);
    range.addEventListener('input',redraw);
    buttons[0].onclick=function () { range.stepDown(); redraw(); };
    buttons[1].onclick=function () { range.stepUp(); redraw(); };
    redraw();
  }
  function bindWarmup(root, go, learn) {
    root.querySelector('[data-adv-go]').onclick=go;
    root.querySelector('[data-adv-warmup]').addEventListener('submit',function (event) {
      event.preventDefault();
      var fields=event.currentTarget.elements, flags=[fields.slope.value==='2',fields.parabola.value==='min'];
      var help=root.querySelector('[data-adv-help]');
      help.hidden=flags.every(Boolean);
      help.querySelector('[data-adv-prep="alg1_u5_l2"]').hidden=flags[0];
      help.querySelector('[data-adv-prep="alg1_u16_l8"]').hidden=flags[1];
      root.querySelector('[data-adv-result]').textContent=flags.every(Boolean) ?
        '两题都对了，可以直接开始。' : '建议先补下面的基础关。也可以跳过，直接进入进阶星图。';
    });
    root.querySelectorAll('[data-adv-prep]').forEach(function (btn) {
      btn.onclick=function () { learn(btn.getAttribute('data-adv-prep')); };
    });
  }
  global.MathAdvancedExplore={ mountGraph:mountGraph, bindWarmup:bindWarmup };
})(window);
