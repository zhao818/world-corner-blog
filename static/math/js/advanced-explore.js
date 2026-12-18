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
  function derivativePractice(host) {
    var cards=[
      ['sin x','cos x','−cos x','正弦求导变成余弦。'],
      ['cos x','−sin x','sin x','余弦求导要带负号。'],
      ['eˣ','eˣ','x eˣ','自然指数函数的导数仍是它本身。'],
      ['ln x（x ＞ 0）','1/x','1/ln x','自然对数求导得到自变量的倒数。'],
      ['sin(3x)','3 cos(3x)','cos(3x)','外层正弦求导，再乘内层 3x 的导数 3。']
    ];
    var i=0;
    function show(){
      var card=cards[i], choices=[card[1],card[2]];
      if(i%2)choices.reverse();
      host.innerHTML='<div class="adv-graph"><strong>随堂自测 · '+(i+1)+' / '+cards.length+'</strong><p>求 '+card[0]+' 的导数（角度用弧度）。</p><div class="adv-picks"></div><p role="status">选一项试试，不扣心。</p></div>';
      var picks=host.querySelector('.adv-picks'), status=host.querySelector('p[role]');
      choices.forEach(function(c){
        var b=document.createElement('button');
        b.type='button'; b.textContent=c;
        b.onclick=function(){
          if(c!==card[1]){status.textContent='再想想。'+card[3];return;}
          status.textContent='答对了！'+card[3];
          picks.textContent='';
          var next=document.createElement('button');
          next.type='button'; next.textContent=i===cards.length-1?'再练一轮':'下一题';
          next.onclick=function(){i=(i+1)%cards.length;show();};
          picks.appendChild(next);
        };
        picks.appendChild(b);
      });
    }
    show();
  }
  function explore(host,kind){
    var config={
      limit:['左右靠近 x = 2，观察 x² 的变化。','靠近程度',1,4,1],
      partial:['在曲面 z = x² + xy 上固定 y，观察截线在 x = 1 处的切线。','固定的 y 值',-2,2,0],
      bayes:['A 袋有 80% 红球，B 袋有 20% 红球。随机选袋抽到红球，来自 A 袋的可能性多大？','选中 A 袋的概率（每格 10%）',1,9,5]
    }[kind];
    host.innerHTML='<figure class="adv-graph"><figcaption>'+config[0]+'</figcaption><svg viewBox="0 0 300 160" role="img" aria-label="'+config[0]+'"></svg>'+
      '<div class="adv-controls"><button type="button" aria-label="减小">−</button><input type="range" aria-label="'+config[1]+'" min="'+config[2]+'" max="'+config[3]+'" value="'+config[4]+'"><button type="button" aria-label="增大">＋</button></div><p class="adv-readout" aria-live="polite"></p></figure>';
    var range=host.querySelector('input'), buttons=host.querySelectorAll('button');
    function draw(){
      var n=Number(range.value),svg='',out='';
      if(kind==='bayes'){
        var a=8*n,b=2*(10-n),p=fmt(100*a/(a+b));
        svg='<text x="15" y="24">每 100 次，预计抽到红球</text><text x="15" y="53">A 袋 '+a+' 次</text><rect x="15" y="62" width="'+3.6*a+'" height="19" fill="#1476ba"/><text x="15" y="110">B 袋 '+b+' 次</text><rect x="15" y="119" width="'+3.6*b+'" height="19" fill="#db8029"/>';
        out='选 A 的概率 '+n*10+'% → 已知红球，来自 A 的概率为 '+a+' / '+(a+b)+' ≈ '+p+'%。';
      }else{
        var limit=kind==='limit',x0=limit?2:1, h=limit?[0,1,0.5,0.2,0.1][n]:0;
        var f=x=>x*x+(limit?0:n*x), X=x=>30+80*x, Y=y=>124-10*y;
        var point=x=>X(x)+' '+Y(f(x));
        svg='<path class="adv-axis" d="M30 12V146M15 124H288"/><text x="282" y="141">x</text><text x="8" y="15">'+(limit?'y':'z')+'</text><path class="adv-curve" d="M'+point(0)+' Q150 '+Y(limit?0:1.5*n)+' '+point(3)+'"/>';
        for(var j=0;j<=3;j++)svg+='<text x="'+(X(j)-4)+'" y="155">'+j+'</text>';
        if(limit){
          for(var x of [x0-h,x0+h])svg+='<circle class="adv-point" cx="'+X(x)+'" cy="'+Y(f(x))+'" r="5"/>';
          out='左侧 '+fmt(2-h)+'² = '+fmt(f(2-h))+'，右侧 '+fmt(2+h)+'² = '+fmt(f(2+h))+'。两边都趋近 4。';
        }else{
          svg+='<path class="adv-tangent" d="M30 134L230 '+Y(-1+2.5*(2+n))+'"/>';
          out='固定 y = '+fmt(n)+'，在 x = 1 处，∂f/∂x = 2x + y = '+(2+n)+'。虚线是切线。';
        }
        svg+='<circle cx="'+X(x0)+'" cy="'+Y(f(x0))+'" r="4" fill="#df6a12"/>';
      }
      host.querySelector('svg').innerHTML=svg;
      host.querySelector('.adv-readout').textContent=out;
      buttons[0].disabled=n===config[2];buttons[1].disabled=n===config[3];
    }
    range.oninput=draw;
    buttons[0].onclick=function(){range.stepDown();draw();};
    buttons[1].onclick=function(){range.stepUp();draw();};
    draw();
  }
  function mountGraph(host) {
    var kind=host.dataset.advancedGraph;
    if(kind==='derivatives')return derivativePractice(host);
    if(['limit','partial','bayes'].includes(kind))return explore(host,kind);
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
  // advanced.js 不再随首屏加载：调用方不假设课程已就绪，展开探索面板时再按需加载。
  // 返回的 refresh 在课程就绪前调用为空操作；onFail 在加载失败时调用。
  function bindWarmup(root, go, learn, onFail) {
    var inner = null;
    var loading = false;
    var C = global.MathContent;
    function proxy() { if (inner) inner(); }
    function ensure() {
      if (inner || loading) return;
      if (C && C.isLoaded('advanced')) {
        inner = bindLoaded(root, go, learn);
        return;
      }
      if (!C || typeof C.load !== 'function') { if (onFail) onFail(); return; }
      loading = true;
      var start = root.querySelector('[data-adv-start]');
      if (start) start.textContent = '正在加载进阶课程…';
      C.load('advanced', function (err, def) {
        loading = false;
        if (err || !def || !def.units) {
          if (start) start.textContent = '课程加载失败，请重试';
          if (onFail) onFail(err);
          return;
        }
        inner = bindLoaded(root, go, learn);
      });
    }
    if ((C && C.isLoaded('advanced')) || root.open) {
      ensure();
      return proxy;
    }
    root.querySelector('[data-adv-go]').onclick = go;
    root.addEventListener('toggle', function () {
      if (root.open) ensure();
    });
    return proxy;
  }

  function bindLoaded(root, go, learn) {
    root.querySelector('[data-adv-go]').onclick=go;
    var picker = root.querySelector('[data-adv-unit]');
    var start = root.querySelector('[data-adv-start]');
    function contentUnits() {
      var def = global.MathContent && typeof global.MathContent.get === 'function' && global.MathContent.get('advanced');
      return def && Array.isArray(def.units) ? def.units : null;
    }
    function skeletonUnits() {
      var C = global.MathCurriculum;
      if (!C || !Array.isArray(C.UNITS)) return [];
      return C.UNITS.filter(function (u) { return u.courseId === 'advanced'; }).map(function (u) {
        var total = typeof C.getUnitLevelCount === 'function' ? C.getUnitLevelCount(u)
          : (Array.isArray(u.levels) && u.levels.length ? u.levels.length : (Number(u.levelCount) || 0));
        var levels = [];
        for (var i = 0; i < total; i++) {
          if (typeof C.getUnitLevelId === 'function' && typeof C.getUnitLevelTitle === 'function') {
            levels.push({ id: C.getUnitLevelId(u, i), title: C.getUnitLevelTitle(u, i), isBoss: i === total - 1 });
          } else {
            var n = i + 1;
            levels.push({
              id: u.id + (n === total ? '_boss' : '_l' + n),
              title: (u.levelTitles && u.levelTitles[i]) || u.title,
              isBoss: n === total
            });
          }
        }
        return { id: u.id, title: u.title, levels: levels };
      });
    }
    function units() { return contentUnits() || skeletonUnits(); }
    var loadingAdvanced = false;
    function ensureAdvanced() {
      var C = global.MathCurriculum, MC = global.MathContent;
      if (!C || !MC) return;
      if (MC.isLoaded('advanced')) {
        if (typeof C.isLevelsReady === 'function' && typeof C.ensureLevels === 'function' && !C.isLevelsReady('advanced')) {
          C.ensureLevels('advanced', function () { refresh(); });
        }
        return;
      }
      if (loadingAdvanced) return;
      loadingAdvanced = true;
      C.ensureCourse('advanced', function (err) {
        loadingAdvanced = false;
        if (err || !MC.isLoaded('advanced')) { refresh(); return; }
        if (typeof C.isLevelsReady === 'function' && typeof C.ensureLevels === 'function' && !C.isLevelsReady('advanced')) {
          C.ensureLevels('advanced', function () { refresh(); });
        } else refresh();
      });
    }
    function next(unit) {
      if (!unit || !Array.isArray(unit.levels)) return null;
      var completed = global.MathStorage.get().completed;
      return unit.levels.find(function (level) { return !completed[level.id]; });
    }
    function refresh() {
      var list = units();
      while (picker.options.length > list.length) picker.remove(picker.options.length - 1);
      list.forEach(function (u,i) {
        var completed = global.MathStorage.get().completed;
        var total = u.levels ? u.levels.length : 0;
        var count = total ? u.levels.filter(function (l) { return completed[l.id]; }).length : 0;
        var option = picker.options[i] || document.createElement('option');
        option.value = u.id;
        option.textContent = (i+1)+' · '+u.title+' ('+count+'/'+total+')';
        if (!option.parentNode) picker.appendChild(option);
      });
      if (list.length && (picker.selectedIndex < 0 || picker.selectedIndex >= list.length)) picker.selectedIndex = 0;
      var level = list.length ? next(list[picker.selectedIndex]) : null;
      start.textContent = level ? '开始 · '+level.title : '从头复习这个单元';
    }
    refresh();
    picker.selectedIndex = Math.max(0,units().findIndex(next));
    refresh();
    picker.addEventListener('change',refresh);
    root.addEventListener('toggle',function () {
      refresh();
      if (root.open) ensureAdvanced();
    });
    if (root.open) ensureAdvanced();
    start.onclick = function () {
      var list = units();
      var u = list[picker.selectedIndex] || list[0];
      if (!u) { ensureAdvanced(); return; }
      root.open = false;
      go();
      var level = next(u) || (u.levels && u.levels[0]);
      if (level) learn(level.id);
    };
    root.querySelector('[data-adv-warmup]').addEventListener('submit',function (event) {
      event.preventDefault();
      var fields=event.currentTarget.elements, flags=[fields.slope.value==='2',fields.parabola.value==='min'];
      var help=root.querySelector('[data-adv-help]');
      help.hidden=flags.every(Boolean);
      help.querySelector('[data-adv-prep="alg1_u5_l2"]').hidden=flags[0];
      help.querySelector('[data-adv-prep="alg1_u16_l8"]').hidden=flags[1];
      root.querySelector('[data-adv-result]').textContent=flags.every(Boolean) ?
        '两题都对了！建议从「从斜率到导数」开始，观察割线怎样靠近切线。已熟悉导数可用定级测选择单元。' : '建议先补下面的基础关。也可以跳过，直接进入进阶星图。';
    });
    root.querySelectorAll('[data-adv-prep]').forEach(function (btn) {
      btn.onclick=function () { learn(btn.getAttribute('data-adv-prep')); };
    });
    return refresh;
  }
  global.MathAdvancedExplore={ mountGraph:mountGraph, bindWarmup:bindWarmup };
})(window);
