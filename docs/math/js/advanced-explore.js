/* The optional course uses the normal lesson, quiz and review pipeline. */
(function (global) {
  'use strict';
  function fmt(n) { return String(Math.round(n*100)/100).replace('-','−'); }
  function mountIntegral(host) {
    host.innerHTML = '<figure class="adv-graph"><figcaption>水流量每秒增加 1 升/秒，从 0 开始。拖动滑杆，看看前 4 秒的进水量估计怎样变化。</figcaption>' +
      '<svg viewBox="0 0 320 190" role="img" aria-label="流量随时间均匀增加，蓝色矩形表示左端点估计"><g class="adv-bars"></g>' +
      '<path class="adv-axis" d="M36 22V158H302"/><path class="adv-curve" d="M36 158L292 30"/>' +
      '<text x="8" y="15">升/秒</text><text x="20" y="34">4</text><text x="21" y="174">0</text><text x="273" y="177">4 秒</text></svg>' +
      '<div class="adv-controls"><button type="button" aria-label="减少分段">−</button>' +
      '<input type="range" min="1" max="6" step="1" value="2" aria-label="分段精细程度">' +
      '<button type="button" aria-label="增加分段">＋</button></div>' +
      '<p class="adv-readout" aria-live="polite"></p><p class="adv-legend">三角形面积为 4 × 4 ÷ 2 = 8 升。分得越细，蓝色矩形漏掉的面积越小。</p></figure>';
    var slider=host.querySelector('input'), buttons=host.querySelectorAll('button');
    function draw() {
      var n=Math.pow(2,Number(slider.value)), bars='', sum=0;
      for(var i=0;i<n;i++){
        var rate=4*i/n, height=32*rate;
        sum+=rate*4/n;
        bars+='<rect x="'+(36+256*i/n)+'" y="'+(158-height)+'" width="'+256/n+'" height="'+height+'" fill="#89caff" stroke="#1260ba" stroke-width=".7"/>';
      }
      host.querySelector('.adv-bars').innerHTML=bars;
      host.querySelector('.adv-readout').textContent=n+' 段 · 估计 '+sum+' 升 · 少算 '+(8-sum)+' 升';
      slider.setAttribute('aria-valuetext',n+' 段');
      buttons[0].disabled=slider.value===slider.min;
      buttons[1].disabled=slider.value===slider.max;
    }
    slider.oninput=draw;
    buttons[0].onclick=function(){slider.stepDown();draw();};
    buttons[1].onclick=function(){slider.stepUp();draw();};
    draw();
  }
  function mountGraph(host) {
    if (host.getAttribute('data-advanced-graph')==='integral') return mountIntegral(host);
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
    var units = global.MathContent.get('advanced').units;
    var picker = root.querySelector('[data-adv-unit]');
    var start = root.querySelector('[data-adv-start]');
    function next(unit) {
      var completed = global.MathStorage.get().completed;
      return unit.levels.find(function (level) { return !completed[level.id]; });
    }
    function refresh() {
      units.forEach(function (u,i) {
        var completed = global.MathStorage.get().completed;
        var count = u.levels.filter(function (l) { return completed[l.id]; }).length;
        var option = picker.options[i] || document.createElement('option');
        option.value = u.id;
        option.textContent = (i+1)+' · '+u.title+' ('+count+'/'+u.levels.length+')';
        if (!option.parentNode) picker.appendChild(option);
      });
      var level = next(units[picker.selectedIndex]);
      start.textContent = level ? '开始 · '+level.title : '从头复习这个单元';
    }
    refresh();
    picker.selectedIndex = Math.max(0,units.findIndex(next));
    refresh();
    picker.addEventListener('change',refresh);
    root.addEventListener('toggle',refresh);
    start.onclick = function () {
      var u = units[picker.selectedIndex];
      root.open = false;
      go();
      learn((next(u) || u.levels[0]).id);
    };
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
