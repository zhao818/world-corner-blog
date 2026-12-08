/* 数学冒险 · 七年级原创课程。知识点顺序对照可汗中文版七年级。 */
(function (global) {
  'use strict';
  var units = [], skills = {};
  function signed(n) { return String(n).replace(/-/g, '−'); }
  function par(n) { return n < 0 ? '(' + signed(n) + ')' : signed(n); }
  function xy(x, y) { return '(' + signed(x) + '，' + signed(y) + ')'; }
  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
  function frac(a, b) {
    if (b < 0) { a = -a; b = -b; }
    var g = gcd(a,b);
    return b === g ? signed(a / g) : signed(a / g) + '/' + b / g;
  }
  function sum(a,b) { return signed(a) + (b < 0 ? ' − ' : ' + ') + Math.abs(b); }
  function term(n, v) { return n === 1 ? v : n === -1 ? '−' + v : signed(n) + v; }
  function math(s) { return String(s).replace(/-/g, '−'); }
  function task(title, rule, hint, make) { return { title:title, rule:rule, hint:hint, make:make }; }
  function q(prompt, answer, explain, kind, extra, visual) { return { prompt:prompt, answer:answer, explain:explain, kind:kind, extra:extra, visual:visual }; }
  function lesson(t) {
    var v = t.make(7, 5, 3, 2);
    var sample = math(v.prompt);
    var visualHtml = '';
    if ((v.kind === 'svg' || v.kind === 'chart') && global.MathQuestHelpers) {
      visualHtml = global.MathQuestHelpers.svg(v.extra, '根据题目已知条件绘制的例题示意图。');
    } else if (v.visual && v.visual.svg && global.MathQuestHelpers) {
      visualHtml = global.MathQuestHelpers.svg(v.visual.svg, v.visual.label || '例题示意图');
    }
    return { intro:t.hint + ' ' + t.rule, formulaHtml:t.rule, visualHtml:visualHtml, exampleTitle:t.title + '例题',
      exampleSteps:[sample, '判断方法：' + t.hint, math(v.explain)], tip:t.hint };
  }
  function question(h, id, t) {
    var v = t.make(h.int(id + '_a', 2, 16), h.int(id + '_b', 2, 13), h.int(id + '_c', 2, 11), h.int(id + '_d', 1, 12));
    var o = { hint:t.hint, explanationHtml:math(v.explain) }, p = math(v.prompt), ans = v.answer, e = v.extra;
    if (v.visual && v.visual.svg) o.visualHtml = h.svg(v.visual.svg, v.visual.label || '题目示意图');
    if (v.kind === 'choice') return h.choice(id, p, math(ans), e.map(math), o);
    if (v.kind === 'multi') return h.multi(id, p, ans.map(math), e.map(math), o);
    if (v.kind === 'sort') return h.sort(id, p, ans.map(math), o);
    if (v.kind === 'match') return h.match(id, p, ans.map(function (pair) { return pair.map(math); }), o);
    if (v.kind === 'line') return h.numLine(id, p, ans, e, o.explanationHtml, o.hint);
    if (v.kind === 'point') { if (e) o.marks = e; return h.point(id, p, ans, o); }
    if (v.kind === 'bar') { o.targetCells = ans; o.totalCells = e; o.unitLabel = '格'; return h.bar(id, p, o); }
    if (v.kind === 'steps') {
      var chips = ans.concat(e || []).map(function (s, i) { return { id:'c' + i, labelHtml:math(s) }; });
      var res = h.steps(id, p, chips, ans.map(function (_,i) { return 'c' + i; }), o.explanationHtml, o.visualHtml || '');
      res.hint = o.hint;
      return res;
    }
    if (v.kind === 'svg') o.visualHtml = h.svg(e, '题中几何关系的示意图，未知量用问号表示。');
    if (v.kind === 'chart') o.visualHtml = h.svg(e, '题中数据分布示意图。');
    var parts = String(ans).replace(/−/g, '-').split('/');
    o.numericValue = Number(parts[0]) / (parts.length === 2 ? Number(parts[1]) : 1);
    return h.keypad(id, p, math(ans).replace(/−/g, '-'), o);
  }
  function level(title, coverage, list) { return { title:title, slugs:coverage.split(' '), list:list }; }
  function add(meta, rows) {
    var n = units.length + 1, id = 'g7_u' + n, pool = [];
    var levels = rows.map(function (r, i) {
      var lid = id + '_l' + (i + 1);
      var ids = r.list.map(function (t, j) {
        var sid = lid + '_s' + (j + 1);
        skills[sid] = { title:t.title, make:function (h) { return question(h,sid,t); } };
        pool.push(sid); return sid;
      });
      return { id:lid,title:r.title,icon:meta[2],skills:ids,khan:r.slugs,lesson:lesson(r.list[0]),isBoss:false };
    });
    var picks = [];
    for (var j = 0; j < Math.min(6,pool.length); j += 1) picks.push(pool[Math.floor(j * pool.length / Math.min(6,pool.length))]);
    levels.push({ id:id+'_boss', title:'单元综合挑战', icon:'🏆', skills:picks, khan:[], isBoss:true,
      lesson:{ intro:meta[9][0][1], formulaHtml:rows[0].list[0].rule + ' ' + rows[rows.length-1].list[0].rule,
        exampleTitle:'综合挑战：先识别结构', exampleSteps:[rows[0].list[0].hint, rows[Math.floor(rows.length/2)].list[0].hint,
          rows[rows.length-1].list[0].make(7,5,3,2).explain], tip:'做完用本单元的定义、逆运算或图形关系再核对一次。' } });
    units.push({ id:id,khan:'xf54f025512416342:zh-grade-7-'+meta[0],title:meta[1],icon:meta[2],
      subtitle:meta[9][0][1],realm:{ascend:meta[3],galaxy:meta[4]},
      landmarks:[{ico:meta[5],text:meta[6]},{ico:meta[7],text:meta[8]}],
      guidebook:meta[9].map(function (a) {return {title:a[0],body:a[1]};}),levels:levels });
  }
  function svgText(x,y,s) {
    return '<text x="' + x + '" y="' + y + '" fill="#172554" font-size="13">' + s + '</text>';
  }
  function svgLine(x1,y1,x2,y2) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#2563eb" stroke-width="2"/>';
  }
  var square = '<path d="M120 95v−13h13v13" fill="none" stroke="#f97316" stroke-width="2"/>'.replace('−','-');
  function r1(v) { return Math.round(v * 10) / 10; }
  function prismSketch(n) {
    var sides = Math.max(3, Math.min(18, Math.round(n)));
    var cx = 115, topY = 36, botY = 104, rx = 46, ry = 14;
    var topPts = [], botPts = [];
    for (var i = 0; i < sides; i++) {
      var ang = -Math.PI / 2 + (i * 2 * Math.PI) / sides;
      var px = r1(cx + Math.cos(ang) * rx);
      var pyOff = Math.sin(ang) * ry;
      topPts.push({ x: px, y: r1(topY + pyOff), back: Math.sin(ang) < 0 });
      botPts.push({ x: px, y: r1(botY + pyOff), back: Math.sin(ang) < 0 });
    }
    var toStr = function (pts) { return pts.map(function (p) { return p.x + ',' + p.y; }).join(' '); };
    var edges = '';
    for (var k = 0; k < sides; k++) {
      edges += '<line x1="' + topPts[k].x + '" y1="' + topPts[k].y + '" x2="' + botPts[k].x + '" y2="' + botPts[k].y + '" stroke="' + (topPts[k].back ? '#93c5fd' : '#1d4ed8') + '" stroke-width="' + (topPts[k].back ? '1.3" stroke-dasharray="3 3' : '1.8') + '"/>';
    }
    return '<g data-prism-sides="' + sides + '">' +
      '<polygon points="' + toStr(botPts) + '" fill="#fef3c7" fill-opacity="0.72" stroke="#d97706" stroke-width="1.6"/>' +
      edges +
      '<polygon points="' + toStr(topPts) + '" fill="#fde047" fill-opacity="0.78" stroke="#b45309" stroke-width="1.8"/>' +
      svgText(170, 40, '平行全等') + svgText(170, 56, sides + '边形底面') + svgText(170, 86, '侧面：矩形') +
      '</g>';
  }
  function rayLineSegmentSketch(A, B) {
    var row = function (y, tag, leftArr, rightArr) {
      var lx = leftArr ? 42 : 84, rx = rightArr ? 214 : 168;
      var out = '<text x="12" y="' + (y + 4) + '" fill="#334155" font-size="11" font-weight="700">' + tag + '</text>';
      out += '<line x1="' + lx + '" y1="' + y + '" x2="' + rx + '" y2="' + y + '" stroke="#2563eb" stroke-width="2.4"/>';
      if (leftArr) out += '<polygon points="' + lx + ',' + y + ' ' + (lx + 8) + ',' + (y - 4) + ' ' + (lx + 8) + ',' + (y + 4) + '" fill="#2563eb"/>';
      if (rightArr) out += '<polygon points="' + rx + ',' + y + ' ' + (rx - 8) + ',' + (y - 4) + ' ' + (rx - 8) + ',' + (y + 4) + '" fill="#2563eb"/>';
      out += '<circle cx="84" cy="' + y + '" r="3.8" fill="#ef4444"/><text x="84" y="' + (y - 8) + '" fill="#0f172a" font-size="11" font-weight="800" text-anchor="middle">' + A + '</text>';
      out += '<circle cx="168" cy="' + y + '" r="3.8" fill="#ef4444"/><text x="168" y="' + (y - 8) + '" fill="#0f172a" font-size="11" font-weight="800" text-anchor="middle">' + B + '</text>';
      return out;
    };
    return row(32, '图①', false, false) + row(74, '图②', false, true) + row(116, '图③', true, true);
  }
  function angleNamingSketch(A, O, B) {
    return '<line x1="65" y1="108" x2="195" y2="108" stroke="#2563eb" stroke-width="2.2"/>' +
      '<line x1="65" y1="108" x2="165" y2="34" stroke="#2563eb" stroke-width="2.2"/>' +
      '<path d="M98 108 A33 33 0 0 0 91 88" fill="none" stroke="#f97316" stroke-width="2"/>' +
      '<circle cx="65" cy="108" r="3.6" fill="#ef4444"/><circle cx="176" cy="108" r="3.6" fill="#ef4444"/><circle cx="152" cy="44" r="3.6" fill="#ef4444"/>' +
      svgText(50, 122, O) + svgText(176, 125, B) + svgText(156, 36, A);
  }
  function sciNotationSketch(N, m, k) {
    return '<rect x="16" y="16" width="208" height="108" rx="10" fill="#eff6ff" stroke="#93c5fd"/>' +
      '<text x="120" y="48" fill="#0f172a" font-size="18" font-weight="800" text-anchor="middle">' + N + '</text>' +
      '<text x="120" y="76" fill="#2563eb" font-size="12" font-weight="700" text-anchor="middle">小数点向左移 ' + k + ' 位</text>' +
      '<text x="120" y="102" fill="#047857" font-size="15" font-weight="800" text-anchor="middle">→ ' + m + ' × 10^' + k + '</text>';
  }
  function angleSketch(a, type) {
    if (type === 'right') return svgLine(120,95,210,95)+svgLine(120,95,120,25)+svgLine(120,95,177,38)+square+svgText(146,84,a+'°')+svgText(126,61,'?');
    if (type === 'vertical') return svgLine(35,110,210,30)+svgLine(35,30,210,110)+svgText(156,72,a+'°')+svgText(72,72,'?');
    if (type === 'parallel') return svgLine(25,48,218,48)+svgLine(25,104,218,104)+svgLine(71,133,168,16)+svgText(155,42,a+'°')+svgText(110,97,'?');
    return svgLine(25,98,218,98)+svgLine(120,98,175,27)+svgText(153,88,a+'°')+svgText(97,81,'?');
  }
  add(['you-li-shu','有理数','🌡️','寒暑数谷','正负星环','🧊','零度泉','🧭','数轴桥',[
    ['正负与位置','选定零点和正方向，负数在零的左面。海拔低于海平面时用负数，低了多少米则是正的距离。'],
    ['相反数与绝对值','到原点距离相等、方向相反的是一对相反数。绝对值是这个距离，所以不可能为负。'],
    ['有理数运算','减去一个数等于加上它的相反数。乘除看负号个数：奇数个负号结果为负，偶数个负号结果为正。'],
    ['乘方和近似','括号决定负号是否属于底数。取近似数要说明精确到哪一位，科学记数法的首数绝对值要小于 10。']
  ]],[
    level('温度与数轴','negative_number_word_problems number_line_2',[
      task('海拔的符号','高于基准用正数，低于基准用负数。','先选参照线；在参照线上方的高度和下方的深度符号不同。',function(a,b){return q('海平面记作 0。救援平台在海面上 '+a+' 米，潜水员在海面下 '+b+' 米。给两人的海拔配对。',[['平台',signed(a)+' 米'],['潜水员',signed(-b)+' 米']],'上方是 +'+a+'，下方是 −'+b+'；这里记的是位置，而不是到海面的距离。','match');}),
      task('零下温度','零下 t ℃ 记作 −t ℃。','先找 0 ℃ 这个基准，再看是在零上还是零下。',function(a){return q('冷藏区温度是零下 '+a+' ℃，用带符号的数表示。',-a,'零下表示比 0 ℃ 低，所以记作 −'+a+' ℃。');}),
      task('数轴上的方向','右移为加，左移为减。','先找到起点；向左每移一格，坐标减 1。',function(a,b){var x=a%7-3,k=1+b%3;return q('从 '+signed(x)+' 向左走 '+k+' 格，点出终点。',x-k,signed(x)+' 减 '+k+' 等于 '+signed(x-k)+'。','line',x);})
    ]),
    level('负小数和负分数','decimals_on_the_number_line_3 fractions_on_the_number_line_3',[
      task('找所在的整数区间','a＜b 时，数轴上 a 在 b 左侧。','先看绝对值由哪两个相邻整数夹住，再把方向翻到零的左边。',function(a,b){var t=(a*10+b%9+1)/10;return q('数轴上的 '+signed(-t)+' 位于哪两个相邻整数之间？',xy(-a-1,-a),'它离零 '+t+' 个单位，在 −'+(a+1)+' 与 −'+a+' 之间。','choice',[xy(-a,-a+1),xy(a,a+1),xy(-a-2,-a-1)]);}),
      task('分数定位','把一个单位分成分母那么多份，每份是分母分之一。','先数小格，再看在原点哪一侧。',function(a,b){var d=b+2;return q('原点左边第 '+a+' 个小格是什么数？每个单位分为 '+d+' 格。',frac(-a,d),'左侧取负号，距离是 '+a+'/'+d+'，约分后是 '+frac(-a,d)+'。');})
    ]),
    level('比较有理数','ordering_negative_numbers ordering-rational-numbers',[
      task('负数排序','两个负数比较，绝对值大的反而小。','越靠左越小，先把位置排出来。',function(a,b){return q('以 '+signed(-a)+' 作参照，把三个负数从小到大排序。',[-a-b,-a,-a+1],'左端是 '+signed(-a-b)+'，然后是 '+signed(-a)+' 和 '+signed(-a+1)+'。','sort');}),
      task('比较有理数','负数＜0＜正数。','先判符号，再同为负数时比较离零的距离。',function(a,b){return q('从四个候选数中选出比 '+signed(-a)+' 大的数。',[-a+1,b],[-a-1,-a-b].join(' 和 ')+' 都在界点左边；其余在右边。','multi',[-a-1,-a-b]);})
    ]),
    level('相反数','number-opposites negative-symbol-as-opposite opposites-on-the-number-line',[
      task('数的相反数','a 的相反数是 −a，0 的相反数是 0。','保持离原点距离，只交换所在的一侧。',function(a){return q('海拔 '+a+' 米的读数相对于海平面的相反数是？',-a,'与 +'+a+' 距零相同、方向相反的是 −'+a+'。');}),
      task('两次取反','−(−a) = a。','从括号里开始，逐层翻转方向。',function(a,b){var x=a%6+1;if(b%2===0)x=-x;return q('已知 A 在 '+signed(x)+'，先取相反数得到 B，再取 B 的相反数。数轴每格为 1，当前光标在 '+(b%5)+'，请点出结果。',x,'第一步到 '+signed(-x)+'，第二步又回到 '+signed(x)+'。','line',b%5);})
    ]),
    level('绝对值与距离','absolute_value comparing_absolute_values comparing-absolute-values-2 absolute-value-word-problems',[
      task('绝对值的意义','|a| 是 a 到原点的距离。','求距离时不带向左或向右的符号。',function(a){return q('矿井记录为海拔 −'+a+' 米，它到海平面的距离是几米？',a,'海平面是 0，距离为 |−'+a+'| = '+a+' 米。');}),
      task('绝对值比较','比 |a| 大的数在 −|a| 左侧或 |a| 右侧。','先去掉方向，比较到 0 的距离。',function(a,b){return q('绝对值比 '+a+' 大的数有哪些？',[-a-b,a+b],signed(-a-b)+' 与 '+(a+b)+' 的距离同为 '+(a+b)+'，超过 '+a+'。','multi',[-a,a-1]);})
    ]),
    level('有理数加减','adding_negative_numbers integer-addition-and-subtraction-2 understand-subtraction-as-adding-the-opposite adding_and_subtracting_negative_numbers',[
      task('负数相加','同号相加取原符号，绝对值相加。','把每个负的变化看成向左移动。',function(a,b){return q('傍晚记录为 −'+a+' ℃，夜里又下降 '+b+' ℃。夜里的读数是？',-a-b,'从 −'+a+' 再向左 '+b+' 格，结果 '+signed(-a-b)+'。');}),
      task('减去负数','a − (−b) = a + b。','先把减法改成加相反数。',function(a,b){return q('选出与 '+a+' − (−'+b+') 相等的式子。',a+' + '+b,'被减数不变，减去 −'+b+' 就等于加 '+b+'。','choice',[a+' − '+b,'−'+a+' + '+b,'−'+a+' − '+b]);})
    ]),
    level('分数加减与应用','adding_and_subtracting_fractions negative-number-addition-and-subtraction--interpretation-problems adding-negative-numbers-word-problems',[
      task('负分数加减','同分母分数相加减，分母不变，只加减分子。','把减去负分数换成加对应的正分数。',function(a,b,c){
        var d=c+3, first='−'+a+'/'+d, second=b+'/'+d, merged=signed(b-a)+'/'+d, answer=frac(b-a,d);
        return q('求 '+first+' − (−'+second+') 的值。', answer,
          '先改写：'+first+' + '+second+'。分母都是 '+d+'，不用通分；分子是 −'+a+' + '+b+
          '，得到 '+merged+(merged === answer ? '。' : '，化简得 '+answer+'。'));
      }),
      task('实际读数的变化','变化量等于终值减初值。','下降是负的变化；变化的绝对值才是下降量。',function(a,b){return q('清晨 −'+a+' ℃，午间 '+b+' ℃。下列说法哪项正确？','升温 '+(a+b)+' ℃','终值减初值：'+b+' − (−'+a+') = '+(a+b)+'。','choice',['降温 '+(a+b)+' ℃','升温 '+b+' ℃','降温 '+a+' ℃']);})
    ]),
    level('有理数乘除','signs-of-expressions multiplying_and_dividing_negative_numbers dividing-negative-numbers one-step-equations-with-negatives--multiply---divide- negative-number-word-problems-1',[
      task('负数的因数与商','同号乘除得正，异号乘除得负。','先不看符号算乘除，再数负因数个数。',function(a,b){return q('求 (−'+(a*b)+') ÷ (−'+a+')。',b,'两个因数同号，商为正；'+(a*b)+' ÷ '+a+' = '+b+'。');}),
      task('乘除方程与变化','若 ax = b 且 a≠0，则 x = b÷a。','先想总变化等于每段变化乘段数。',function(a,b){return q('每小时下降 '+a+' 米，经过 x 小时共变化 −'+a*b+' 米。方程是 −'+a+'x = −'+a*b+'。请选择正确解。',b,'两边除以 −'+a+'，总下降量除以下降速度为 '+b+'。','choice',[-b,b+1,a+b]);})
    ]),
    level('正负分数乘除','negative-signs-in-numerators-and-denominators negative-signs-in-fractions--with-variables- multiplying_fractions dividing_fractions_2 dividing-mixed-numbers',[
      task('负号的位置','(−a)/(−b) = a/b，a/(−b) = −a/b。','先数整个分数的负号，再化简。',function(a,b){return q('给与 '+a+'、'+b+' 相关的两个分数配上等值式（分母非零）。',[['(−'+a+')/(−'+b+')',frac(a,b)],[a+'/(−'+b+')',frac(-a,b)]],'两个负号抵消；一个负号表示负分数。','match');}),
      task('分数相乘','(a/b) × (c/d) = ac/bd。','先确定结果符号，再看乘积能否约分。',function(a,b,c){return q('求 '+frac(-a,b)+' × '+frac(c,a)+'。',frac(-c,b),'约去 '+a+'，保留一个负号，所以结果是 '+frac(-c,b)+'。');}),
      task('带分数相除','带分数先化为假分数；除以一个非零数，等于乘这个数的倒数。','负号管整个带分数。把带分数化为假分数，再乘除数的倒数。',function(a,b,c){
        var d=c+2, dividend=frac(-(a*d+1),d), divisor=frac(b,d), reciprocal=frac(d,b), answer=frac(-(a*d+1),b);
        return q('计算：<span class="mixedNumber">−'+a+' 1/'+d+'</span> ÷ '+divisor+' = ？',answer,
          '先把负带分数化为 '+dividend+'。把除法改成乘倒数：'+dividend+' × '+reciprocal+' = '+answer+'。');
      })
    ]),
    level('乘方与运算顺序','positive_and_zero_exponents exponents exponents_1.5 exponents-with-negative-fractional-bases order_of_operations evaluating-numerical-expressions-with-exponents',[
      task('零次幂的来历','非零数的零次幂等于 1。','两个相同的非零幂相除，一方面商为 1，另一方面指数相减为 0。',function(a,b){return q('利用 '+a+' 的 '+b+' 次幂除以自身，判断 '+a+' 的零次幂。',1,'分子分母相同且不为零，所以商是 1；按同底数幂相除指数相减，正是零次幂。');}),
      task('整数底数的幂','非零数的零次幂等于 1；负底数的奇次幂为负。','先找底数，再看有几个相同因数。',function(a,b){var n=a%4+1;return q('求 (−'+b+') 的 '+n+' 次幂。',Math.pow(-b,n),'这是 '+n+' 个 −'+b+' 相乘，乘积为 '+signed(Math.pow(-b,n))+'。');}),
      task('负分数乘方','分数乘方把相同的分数相乘，分子、分母分别相乘。','先看括号，再判指数的奇偶。',function(a,b){var d=b+1;return q('求 ('+frac(-a,d)+')²。',frac(a*a,d*d),'负数偶次幂为正，分子平方除以分母平方并约分。');}),
      task('多级运算','先括号和乘方，再乘除，最后加减。','别把前面的加号误当作乘方底数的一部分。',function(a,b,c){return q('按运算顺序排出 '+a+' − '+b+'×'+c+'² 的步骤。',['先算 '+c+'²','再算 '+b+'×'+c*c,'最后用 '+a+' 减 '+b*c*c],'平方为 '+c*c+'，乘法为 '+b*c*c+'，差为 '+signed(a-b*c*c)+'。','steps',['先算 '+a+' − '+b]);})
    ]),
    level('记数法与近似数','scientific_notation rounding_whole_numbers',[
      task('科学记数法','a×10ⁿ 中，1≤|a|＜10。','移动小数点让整数部分只剩一位，移动次数确定指数。',function(a,b){var k=b%4+2,m=(a%8+11)/10,N=Math.round(m*Math.pow(10,k));return q(N+' 写成哪一个科学记数法形式？',m+'×10^'+k,'小数点左移 '+k+' 位得 '+m+'，因此乘 10 的 '+k+' 次幂。','choice',[m+'×10^'+(k-1),m+'×10^'+(k+1),(m*10).toFixed(0)+'×10^'+k],{svg:sciNotationSketch(N,'?',k),label:'科学记数法小数点移动示意图'});}),
      task('四舍五入','保留到某位时，只看它右侧相邻的一位。','四舍五入到百位，只看十位。',function(a,b,c){var n=a*100+b%10*10+c%10,r=Math.round(n/100)*100;return q('把 '+n+' 四舍五入到百位。',r,'十位是 '+b%10+'，'+(b%10>=5?'向百位进 1。':'百位不进位。')+' 后两位归零得 '+r+'。');})
    ])
  ]);
  add(['zheng-shi-de-jia-jian','整式的加减','🧩','同类仙坊','整式星港','🧮','系数阁','🧱','整式墙',[
    ['项与系数','用加号把各项分开，负号跟着它后面的项。没有写出的系数可能是 1 或 −1，而不是 0。'],
    ['代值','把式子里的每个字母替换为题目给的值。遇到负数先加括号，防止把负号移出乘方。'],
    ['分配与提取','括号外的因数要乘括号内的每一项。倒着做时，要把每项共同拥有的因数提到括号外。'],
    ['同类项','含有相同字母，且相同字母的指数也相同，才可合并。合并只改系数，不改字母与指数。']
  ]],[
    level('认项与代值','identifying-parts-of-expressions evaluating_expressions_1 evaluating_expressions_2 evaluating-expressions-in-two-variables-2',[
      task('识别系数','系数包括符号，不含字母。','看这一项的数值因数，不要把指数也抄进去。',function(a,b){return q('整式 −'+a+'x² + '+b+'x 的二次项系数是多少？',-a,'二次项是 −'+a+'x²，乘在 x² 前面的是 −'+a+'。');}),
      task('两个变量代值','代数式的值要先代入再按运算顺序算。','代入负数时用括号；再先乘除后加减。',function(a,b,c){var n=(a*b-c)/2;return q('x = '+b+'，y = −'+c+'。求 ('+a+'x + y)/2。',frac(a*b-c,2),'先得 '+a+'×'+b+' − '+c+' = '+signed(2*n)+'，除以 2 得 '+frac(a*b-c,2)+'。');})
    ]),
    level('列式与情境','evaluating-expressions-3 writing-expressions-with-variables-1 writing_expressions_1 writing-expressions-with-variables-word-problems',[
      task('从单价到总价','总金额 = 单价×数量 + 固定费用。','找不随数量变动的一笔钱，再写随数量变动的一项。',function(a,b){return q('手账每本 '+a+' 元，另付 '+b+' 元邮费，买 x 本应付多少元？',a+'x + '+b,'手账小计 '+a+'x 元；邮费只加一次得到 '+a+'x + '+b+'。','choice',[(b+a)+'x + '+a,a+'x − '+b,(a+b)+'x']);}),
      task('应用式求值','固定费用只加一次，单价乘数量。','分别算用品花费和另外的费用。',function(a,b,c){return q('文具盒每个 '+a+' 元，包装另付 '+b+' 元。班里买 '+c+' 个共付多少元？',a*c+b,'用品花费 '+a+'×'+c+' = '+a*c+' 元，再加包装费 '+b+' 元。');})
    ]),
    level('分配律的两面','distributive-property-with-variables create-equivalent-expressions-by-factoring factor-with-distributive-property--variables-',[
      task('把乘法分配到每项','a(x + b) = ax + ab。','括号外的因数要分别乘两项。',function(a,b){return q('括号外的因数为 '+a+'，括号内常数的绝对值为 '+b+'。按分配律配对。',[ [a+'(x + '+b+')',a+'x + '+a*b], [a+'(x − '+b+')',a+'x − '+a*b] ],'两式的首项同为 '+a+'x；括号内常数的符号决定常数项。','match');}),
      task('提取共同因数','ax + ay = a(x + y)。','括号内每项等于原项除以要提取的因数。',function(a,b){return q('把 '+a+'x + '+a*b+' 写成外因数为 '+a+' 的乘积。',a+'(x + '+b+')','两项分别除以 '+a+' 得 x 与 '+b+'，还原便是 '+a+'(x + '+b+')。','choice',[a+'(x + '+a*b+')',a+'(x − '+b+')','x('+a+' + '+b+')']);})
    ]),
    level('合并与等价','combining-like-terms-0.5 combining_like_terms_1 combining_like_terms_2 manipulating-linear-expressions-with-rational-coefficients equivalent-forms-of-expressions-1',[
      task('负系数的合并','ax + bx = (a + b)x。','先标系数的符号，再加减。',function(a,b,c){return q('合并 −'+a+'x + '+b+'x 后，代入 x = '+c+' 得多少？',(b-a)*c,'系数相加得 '+signed(b-a)+'，再乘 '+c+' 得 '+signed((b-a)*c)+'。');}),
      task('分数系数的合并','同一字母项的分数系数须通分相加。','先合并系数，暂时不动 x。',function(a,b,c){var d=c+2;return q('('+frac(a,d)+')x + ('+frac(-b,d)+')x 化简后，x 的系数是？',frac(a-b,d),'都可以用 '+d+' 作分母：分子相加是 '+signed(a-b)+'，结果 '+frac(a-b,d)+'。');}),
      task('判断等价','分配律和合并同类项保持式子对所有 x 的值不变。','把各选项都化到同一形式，别只试某个 x。',function(a,b){return q('选出对所有 x 都等于 '+a+'(x + '+b+') + x 的式子。',[(a+1)+'x + '+a*b,a+'x + '+a*b+' + x'],'展开原式得 '+a+'x + '+a*b+' + x，再合并系数得 '+(a+1)+'x + '+a*b+'。','multi',[a+'x + '+(a*b+1),(a+1)+'x − '+a*b]);})
    ])
  ]);
  add(['yi-yuan-yi-ci-fang-cheng','一元一次方程','⚖️','等式天衡','方程星门','🗝️','未知锁','🏛️','移项台',[
    ['等式的性质','等式两边同时加或减同一个数，等式仍成立。同乘同除时，除数不能是零。'],
    ['合并再移项','先把两边各自整理清楚，再把未知数集中到一边。“移项变号”其实是两边同时加它的相反数。'],
    ['去括号与分母','乘括号内每项，前面是负号时尤其小心。等式两边乘最小公倍数时，连整数项也要乘。'],
    ['建模和检验','设未知数并写清单位，然后用题中的相等关系列式。解出后代回题意，检查是否符合实际。']
  ]],[
    level('两步解方程','linear_equations_2',[
      task('两步解法','ax + b = c 时，先减 b，再除 a。','倒着撤销运算：先撤销加法。',function(a,b,c){return q('请排列方程 '+a+'x + '+b+' = '+(a*c+b)+' 的解题步骤。',['两边减 '+b,'两边除以 '+a,'代回原方程检验'],'移去常数得到 '+a+'x = '+a*c+'；同除以 '+a+' 得 x = '+c+'。','steps',['只在左边减 '+b]);}),
      task('含负项的一次方程','ax − b = c 时，两边同加 b。','先恢复被减去的量，再把未知数系数化成 1。',function(a,b,c){return q('求 '+a+'x − '+b+' = '+signed(a*c-b)+' 的解。',c,'两边同加 '+b+' 得 '+a+'x = '+a*c+'，再除以 '+a+' 得 '+c+'。');})
    ]),
    level('分数方程和辨错','two-step-equations-with-decimals-and-fractions find-the-mistake-two-step-equations',[
      task('含分母的方程','(x + b)/a = c ⇒ x + b = ac。','最外层是除法，可先让两边同乘分母。',function(a,b,c){return q('求 (x + '+b+')/'+a+' = '+c+' 的解。',a*c-b,'两边乘 '+a+' 得 x + '+b+' = '+a*c+'，两边减 '+b+'。');}),
      task('识别去分母错误','等式两边同乘时，每项都乘。','看等号一侧是否有不在分式里的整数项。',function(a,b,c){return q('对 x/'+a+' + '+b+' = '+c+' 两边乘 '+a+'，哪一步正确？','x + '+a*b+' = '+a*c,'常数 '+b+' 也要乘 '+a+'，右边必须同乘。','choice',['x + '+b+' = '+a*c,'x + '+a*b+' = '+c,'x + '+b+' = '+c].filter(function(x,i,l){return l.indexOf(x)===i;}));})
    ]),
    level('两边含未知数','linear_equations_3 variables-on-both-sides-rational',[
      task('两边同减未知项','ax + b = cx + d ⇒ (a − c)x = d − b。','先消去一边的未知项，再处理常数。',function(a,b,c){return q('求 '+(a+2)+'x + '+b+' = '+a+'x + '+(2*c+b)+' 的解。',c,'两边减 '+a+'x 再减 '+b+' 得 2x = '+2*c+'；再除以 2。');}),
      task('小数系数变整数','含一位小数的等式，两边同乘 10 不改变解。','把每项都同乘 10，再移项。',function(a,b,c){return q('求 '+((a+2)/10)+'x + '+b+' = '+(a/10)+'x + '+(b+c/5)+' 的解。',c,'两边同乘 10 后，未知项之差是 2x，常数之差是 '+2*c+'，所以 x = '+c+'。');})
    ]),
    level('括号与去分母','multistep_equations_with_distribution multi-step-equations-rational',[
      task('展开括号解方程','a(x − b) = c 可先除 a 再加 b。','整个左边乘着同一个非零因数，先除它更省步骤。',function(a,b,c){return q('排出解 '+a+'(x − '+b+') = '+a*c+' 的一条简便路径。',['两边同除 '+a,'两边同加 '+b,'检查 x = '+(b+c)],'先把左边化为 x − '+b+'，再恢复减掉的 '+b+'。','steps',['两边同减 '+b]);}),
      task('分式与括号','(x + b)/a + c = d 时先孤立分式。','先减常数项，再乘分母。',function(a,b,c){return q('求 (x + '+b+')/'+a+' + '+c+' = '+(c+3)+' 的解。',3*a-b,'两边减 '+c+' 得分式等于 3，再乘 '+a+' 得 x + '+b+' = '+3*a+'。');})
    ]),
    level('列方程解决问题','interpret-two-step-equation-word-problems linear-equation-world-problems-2 integer_sums',[
      task('费用的两步方程','总量 = 固定量 + 每份量×份数。','先从总额扣固定费，再用剩余金额除以单价。',function(a,b,c){return q('参加活动交 '+b+' 元报名费，每次课 '+a+' 元，共用了 '+(a*c+b)+' 元。上了几次课？',c,'设上了 x 次，'+a+'x + '+b+' = '+(a*c+b)+'。扣掉报名费后，还剩 '+a*c+' 元是课费。');}),
      task('连续整数和','三个连续整数的和等于中间那个数的三倍。','把三个写成 x−1、x、x＋1，首尾的偏差相消。',function(a,b){var m=a+b;return q('三个连续整数之和为 '+3*m+'，最小的是哪一个？',m-1,'中间数为 '+3*m+' ÷ 3 = '+m+'；最小的是它减 1，即 '+(m-1)+'。','choice',[m,m+1,3*m]);})
    ])
  ]);
  add(['ji-he-tu-xing-chu-bu','几何图形初步','📐','形影仙廊','几何星塔','🔷','立体馆','🌀','角度门',[
    ['从实物到几何','有平面也有曲面的立体不一定是多面体。识别立体时，先问底面形状，再看侧面是平的还是弯的。'],
    ['点线面','点只表示位置，直线没有端点；射线只有一个端点，线段有两个。用两个字母表示射线时，端点必须写在前。'],
    ['角的读法','三字母命名一个角，中间字母一定是顶点。角的大小取决于张开程度，不取决于边画了多长。'],
    ['余角与补角','两角和为 90° 互余，和为 180° 互补。不能因为它们画在一起就认定余补，要找直角或平角的条件。']
  ]],[
    level('认识图形元素','identify-geometric-solids--3d-figures- points_lines_and_planes recognizing_rays_lines_and_line_segments',[
      task('由特征辨认立体','棱柱有两个全等且平行的多边形底面，棱锥只有一个底面。','先数底面，再看它们是不是同样的多边形。',function(a,b,c){var n=3+a;return q('模型的两个平行底面都是全等的 '+n+' 边形，其余面是矩形。这是什么立体？',n+' 棱柱','两底面全等且平行，所以是 '+n+' 棱柱，而不是棱锥。','choice',[n+' 棱锥','圆柱','球'],{svg:prismSketch(n),label:'两个全等平行'+n+'边形底面的立体示意图'});}),
      task('端点辨识','线段有两个端点，射线有一个，直线没有。','看能否无止境延伸，以及从哪一个端点出发。',function(a,b){var A=String.fromCharCode(65+a),B=String.fromCharCode(65+b+13);return q('请给图中用 '+A+'、'+B+' 标记的图形特征配对。',[['从 '+A+' 经过 '+B+' 后一直延伸','射线 '+A+B],['只取 '+A+' 与 '+B+' 及其之间','线段 '+A+B],['从 '+A+'、'+B+' 所在方向向两端延伸','直线 '+A+B]],'端点一个是射线，两个是线段，没有端点是直线。','match',null,{svg:rayLineSegmentSketch(A,B),label:'用'+A+'、'+B+'标记的线段、射线、直线示意图'});})
    ]),
    level('角的命名与拆分','angle-basics naming-angles angle_addition_postulate',[
      task('规范命名角','命名 ∠ABC 时，B 是顶点。','先抄好顶点，再把两个边上的点写在两侧。',function(a,b,c){var A=String.fromCharCode(65+a%8),B=String.fromCharCode(74+b%8),O=String.fromCharCode(83+c%7);return q('如图所示，两条射线 '+O+A+'、'+O+B+' 组成的角，哪种写法正确？','∠'+A+O+B,O+' 是两条射线共享的端点，必须在角名的中间。','choice',['∠'+O+A+B,'∠'+A+B+O,'∠'+B+A+O],{svg:angleNamingSketch(A,O,B),label:'以'+O+'为顶点的角示意图'});}),
      task('从和求小角','总角度 = 一边到内部射线的角度 + 内部射线到另一边的角度。','从总角度扣去已知的部分。',function(a,b){var angle=15+2*a,all=angle+18+b;return q('∠AOC 是 '+all+'°，射线 OB 在它内部，∠AOB = '+angle+'°。求 ∠BOC 的度数。',all-angle,'内部射线把全角分成两部分，相减：'+all+' − '+angle+' = '+(all-angle)+'°。','keypad',null,{svg:angleSketch(angle,'flat'),label:'射线OB在∠AOC内部的角拆分示意图'});})
    ]),
    level('余角与补角','complementary_and_supplementary_angles complementary-and-supplementary-angles--no-visual- identifying-supplementary-complementary-vertical',[
      task('拆分直角','互余的两角度数和是 90°。','看到小方角先识别直角，再减去给出的锐角。',function(a,b){var x=12+3*a+b;return q('直角被射线分成两个部分，补齐图中 ? 的度数。（示意图，不一定按比例）',90-x,'整个角是 90°，未知部分为 90 − '+x+' = '+(90-x)+'°。','svg',angleSketch(x,'right'));}),
      task('互余与互补的辨别','互余看 90°，互补看 180°。','先算两个角的和，不要把两角的差当依据。',function(a,b){var x=13+2*a+b;return q('把与 '+x+'° 有关的两个关系配对。',[['与 '+x+'° 互余',String(90-x)+'°'],['与 '+x+'° 互补',String(180-x)+'°']],'用 90° 或 180° 分别减去 '+x+'°。','match');})
    ])
  ]);
  add(['xiang-jiao-xian-yu-ping-xing-xian','相交线与平行线','📏','平行云阶','截线星轨','✂️','交点亭','🚦','平行桥',[
    ['相交成角','两条直线相交，位置相对的两个角叫对顶角，度数相等。相邻且非公共边互为反向延长线的两个角互补。'],
    ['垂直','两条直线交成直角才叫垂直。图上的直角标志是小方角，线条看起来一横一竖不能替代条件。'],
    ['平行','同一平面内不相交的两条直线平行。有限的两条线段看起来不相交，不代表它们所在的直线平行。'],
    ['截线与角','两条平行直线被第三条直线所截，同位角相等、内错角相等、同旁内角互补。先判断角的位置关系，再用结论。']
  ]],[
    level('相交与对顶角','vertical_angles',[
      task('对顶角相等','两直线相交成的对顶角相等。','找交点另一侧两条反向射线对应的角。',function(a,b){var t=25+3*a+b;return q('两直线相交，求图中 ? 的度数。（示意图，不一定按比例）',t,'标记的两个角相对，构成对顶角，所以同为 '+t+'°。','svg',angleSketch(t,'vertical'));}),
      task('相邻角的和','邻补角的度数和为 180°。','相邻两角共享一条边，其余两边组成直线。',function(a,b){var t=25+3*a+b;return q('图中已知角和 ? 组成平角，求 ?。（示意图，不一定按比例）',180-t,'平角是 180°，减去 '+t+'° 得 '+(180-t)+'°。','svg',angleSketch(t,'flat'));})
    ]),
    level('平行与垂直','recognizing-parallel-and-perpendicular-lines drawing-parallel-and-perpendicular-lines',[
      task('辨认两线关系','同一平面不相交是平行；相交成直角是垂直。','区分交不交与夹角多少这两个判断。',function(a,b){var A=String.fromCharCode(65+a%10),B=String.fromCharCode(76+b%10);return q('给直线 '+A+'、'+B+' 的条件和关系配对。',[['交成 90°','垂直'],['同一平面内永不相交','平行'],['交成 '+(20+a+b)+'°','相交但不垂直']],'直角区分普通相交和垂直；平行的直线无交点。','match');}),
      task('网格作平行线','过点作水平线，另一个点的纵坐标必须相同。','保持高度不动，只换横坐标。',function(a,b,c){var x=a%5-2,y=b%7-3,r=c%3+1;return q('过 A'+xy(x,y)+' 作一条水平直线。请点击 A 右侧 '+r+' 格的格点。',[x+r,y],'水平方向不改变纵坐标 '+signed(y)+'，横坐标加 '+r+'。','point',[[x,y]]);})
    ]),
    level('平行线中的角','parallel_lines_1',[
      task('同位角求度数','两平行线被截时，同位角相等。','看两个角是否位于各交点的同一个相对位置。',function(a,b){var t=30+3*a+b;return q('图中两条蓝色水平线平行，标记的是一对同位角，求 ?。（示意图，不一定按比例）',t,'两角在各自交点的右上侧，是同位角，故同为 '+t+'°。','svg',angleSketch(t,'parallel'));}),
      task('平行线定理配对','平行时，同位角、内错角相等，同旁内角互补。','同旁内角位于两平行线之间且在截线同侧。',function(a,b){var t=17+3*a+b;return q('两条平行线被截，已知一个内角 '+t+'°。选出正确断言。',['内错角为 '+t+'°','同旁内角为 '+(180-t)+'°'],'内错角相等；同旁内角与已知角相加为 180°。','multi',['内错角为 '+(t+1)+'°','同旁内角为 '+(181-t)+'°']);})
    ])
  ]);
  add(['shi-shu','实数','√','开方仙原','实数星域','🪞','根式镜','🪨','立方石',[
    ['平方根','若 y² = a，则 y 是 a 的平方根；正数有一正一负两个平方根。√a 表示其中非负的算术平方根。'],
    ['平方根近似','平方函数在非负数上严格递增。先比较被开方数和两个完全平方数，再定位它的根。'],
    ['立方根','每个实数都有唯一的立方根，且立方根保持符号。体积求棱长用立方根，不能除以 3。'],
    ['实数的分类','可写成两个整数的比是有理数，无限不循环小数是无理数。非零有理数乘无理数仍无理，但乘 0 例外。']
  ]],[
    level('平方根与近似','square_roots equations-with-square-roots---cube-roots--decimals---fractions square_roots_2 simplifying_radicals',[
      task('分数的算术平方根','√(p²/q²) = |p/q|，q≠0。','分子分母分别找能平方得到它的正整数，再约分。',function(a,b){var p=a,qv=b+2;return q('求 √('+frac(p*p,qv*qv)+') 的值，答案用最简分数。',frac(p,qv),'把被开方数看作 ('+frac(p,qv)+')²，算术平方根必须非负，故为 '+frac(p,qv)+'。');}),
      task('正数的平方根','若 a＞0，a² 的两个平方根是 ±a。','平方时符号会消失，写解时记得正负都检查。',function(a,b){return q('选出方程 x² = '+a*a+' 的全部实数解。',[a,-a],'平方结果相同的两个数是 '+a+' 和 −'+a+'。其他候选数的平方都不是 '+a*a+'。','multi',[a+1,-a-1]);}),
      task('求平方根所在区间','a²＜n＜(a+1)² ⇒ a＜√n＜a+1（a≥0）。','从 n 向上下找两个相邻完全平方数。',function(a,b){var n=a*a+b%(2*a)+1;return q('√'+n+' 位于哪两个相邻整数之间？',xy(a,a+1),a*a+'＜'+n+'＜'+(a+1)*(a+1)+'，取非负平方根后保持顺序。','choice',[xy(a-1,a),xy(a+1,a+2),xy(-a-1,-a)]);}),
      task('化简根式','√(a²b) = a√b（a≥0，b≥0）。','找出被开方数里的完全平方因数。',function(a,b){var d=[2,3,5,7][b%4];return q('化简 √'+a*a*d+'，最终应写成哪一项？',a+'√'+d,a*a*d+' = '+a*a+'×'+d+'，把 √'+a*a+' 提出为 '+a+'。','choice',[a*a+'√'+d,a+'√'+d*d,'√'+a+'×'+d]);})
    ]),
    level('立方根与体积','cube_roots equations-w-square-and-cube-roots more-square-and-cube-root-problems',[
      task('负数的立方根','(−a)³ = −a³。','立方不改变符号；数轴上定位时也要选负数。',function(a,b){var n=a%6+1;if(b%2===0)n=-n;return q('当前数轴光标在 '+b%5+'，请点出 '+signed(n*n*n)+' 的立方根。',n,signed(n)+' 的三次方是 '+signed(n*n*n)+'，立方根唯一。','line',b%5);}),
      task('由体积求棱长','正方体体积 V = a³。','找三次方等于 V 的正数。',function(a){return q('正方体体积为 '+a*a*a+' cm³，棱长是多少 cm？',a,'因为 '+a+'×'+a+'×'+a+' = '+a*a*a+'，棱长取 '+a+' cm。');})
    ]),
    level('有理数与无理数','recognizing-rational-and-irrational-numbers recognizing-rational-and-irrational-expressions',[
      task('分类根式与分数','整数、有限小数和循环小数是有理数；非完全平方正整数的平方根是无理数。','先尝试化简根号，不能凭有没有根号判断。',function(a,b){return q('以下两个根式中，一个被开方数为 '+a*a+'，另一个比它大 1。给结果配对。',[['√'+a*a+' + '+b,'有理数'],['√'+(a*a+1)+' + '+b,'无理数']],'第一个根号能化成 '+a+'。第二个被开方数夹在相邻平方数之间，开方无理，再加整数仍无理。','match');}),
      task('有理数与无理数运算','有理数加无理数必无理；非零有理数乘无理数必无理。','看乘数是不是 0，不要误以为结果总无理。',function(a,b){return q('哪些式子的值是无理数？',[a+' + √2',b+'√3'],'加上整数或乘非零整数都不会把原本无理的根变成有理数；另外两个分别等于 0 和 '+(a+b)+'。','multi',['0×√3',a+' + √'+b*b]);})
    ])
  ]);
  add(['ping-mian-zhi-jiao-zuo-biao-xi','平面直角坐标系','📍','经纬仙台','坐标星图','🗺️','方格城','🧲','平移门',[
    ['坐标顺序','坐标 (x，y) 先横后纵。从原点沿横方向走 x，再沿纵方向走 y。'],
    ['象限与坐标轴','从右上起逆时针编号一到四象限。横纵坐标有一个为零的点在轴上，不在任何象限。'],
    ['用坐标描述位置','若横坐标相同，两点在同一竖线上；若纵坐标相同，两点在同一水平线上。运动的位移可带负号，距离不带。'],
    ['图形的平移','平移为每个点增加同一个横向位移和纵向位移。形状和大小不变，对应线段的长度与方向不变。']
  ]],[
    level('第一象限定位','graphing_points coordinate-plane-word-problems--quadrant-1---basic-',[
      task('由坐标找点','第一象限的 x、y 都为正。','先从原点向右数横坐标，再向上数纵坐标。',function(a,b){var x=1+a%5,y=1+b%5;return q('校园平面图上，旗杆在原点向东 '+x+' 格再向北 '+y+' 格处。点出旗杆。',[x,y],'向东对应 x = '+x+'，向北对应 y = '+y+'，目标是 '+xy(x,y)+'。','point');}),
      task('读格点坐标','点写为 (横坐标，纵坐标)。','把向右和向上分别写入第一、第二位置。',function(a,b){var y=b===a ? b+1 : b;return q('图书角位于原点以东 '+a+' 格、以北 '+y+' 格。它的坐标是什么？',xy(a,y),'横坐标取 '+a+'，纵坐标取 '+y+'，不能交换。','choice',[xy(y,a),xy(-a,y),xy(a,-y)]);})
    ]),
    level('四个象限与轴','identifying_points_1 coordinate-plane-word-problems graphing_points_2',[
      task('象限和符号','第一到第四象限的符号依次是 (+,+)、(−,+)、(−,−)、(+,−)。','先看横坐标确定左右，再看纵坐标确定上下。',function(a,b,c){var signs=[[1,1],[-1,1],[-1,-1],[1,-1]][c%4],x=a*signs[0],y=b*signs[1],names=['第一象限','第二象限','第三象限','第四象限'];return q('点 '+xy(x,y)+' 位于哪个象限？',names[c%4],signed(x)+' 决定左右，'+signed(y)+' 决定上下，因此是'+names[c%4]+'。','choice',names.filter(function(_,i){return i!==c%4;}));}),
      task('同一直线上的距离','同横坐标点间的距离等于纵坐标差的绝对值。','横坐标没变，只数竖直方向的格数。',function(a,b,c){return q('A'+xy(c,-a)+' 与 B'+xy(c,b)+' 的距离是多少格？',a+b,'同一竖线上从 −'+a+' 向上走到 '+b+'，一共 '+(a+b)+' 格。');})
    ]),
    level('坐标表示平移','performing-translations-on-the-coordinate-plane defining-translations translations',[
      task('移动单个点','(x，y) 平移 (u，v) 后成为 (x+u，y+v)。','左右只改横坐标，上下只改纵坐标。',function(a,b,c,d){var x=a%7-3,y=b%7-3,u=c%2+1,v=d%2+1;return q('把 A'+xy(x,y)+' 向右 '+u+' 格、向下 '+v+' 格，点击新位置。',[x+u,y-v],'横坐标加 '+u+'，纵坐标减 '+v+'，得到 '+xy(x+u,y-v)+'。','point',[[x,y]]);}),
      task('由起终点确定平移','横向、纵向位移都用终坐标减初坐标。','同方向的坐标分开做差，负号表示向左或向下。',function(a,b,c){var x=a%7-3,y=b%7-3,k=c%3+1;return q('A'+xy(x,y)+' 平移到 A′'+xy(x-k,y+2)+'，下面哪项正确？','向左 '+k+'、向上 2','横向位移 −'+k+'，纵向位移 +2。','choice',['向右 '+k+'、向上 2','向左 '+k+'、向下 2','向右 '+k+'、向下 2']);})
    ])
  ]);
  add(['er-yuan-yi-ci-fang-cheng-zu','二元一次方程组','🔀','双式仙庭','消元星廊','⚗️','消元池','🛤️','双线轨',[
    ['一个解要过两关','方程组的解是一对数。代入其中一个方程成立不够，必须两个等式都成立。'],
    ['图像看解的个数','每个二元一次方程对应一条直线。相交有一个解，平行不重合无解，重合有无穷多解。'],
    ['代入与加减消元','一个未知数已经表示出来时适合代入。两个方程某个未知数系数相同或互为相反数时适合加减。'],
    ['用方程组建模','选两个未知数，写两个独立的等量关系。求解后检查原方程和实际约束，例如件数不能为负。']
  ]],[
    level('验证解与图像','verifying-solutions-to-systems-of-equations graphing_systems_of_equations',[
      task('两式同时验证','解必须同时满足两个线性方程。','把每对数代入两个方程，不能只验和。',function(a,b){var y=b;return q('找出同时满足 x + y = '+(a+y)+'、x − y = '+signed(a-y)+' 的数对。',xy(a,y),'这一对的和是 '+(a+y)+'，差是 '+signed(a-y)+'，两式都成立。','choice',[xy(a-1,y+1),xy(a+1,y-1),xy(a,y+1)]);}),
      task('图像交点','图像交点同时在两条直线上。','将水平线给出的 y 值代入另一条直线。',function(a,b){var x=a%7-3,y=b%7-3;return q('两直线是 y = '+signed(y)+' 与 x + y = '+signed(x+y)+'，请在坐标系点出交点。',[x,y],'水平线规定 y = '+signed(y)+'，代入和式可得 x = '+signed(x)+'。','point');})
    ]),
    level('判断解的个数','graphical-solutions-to-systems constructing-consistent-and-inconsistent-system',[
      task('按斜率和截距分类','斜率不同必相交；同斜率时看截距。','先比 x 的系数，再比常数。',function(a,b){return q('把第一条为 y = '+a+'x + '+b+' 的直线与不同第二条直线的解数配对。',[['y = '+a+'x + '+b,'无穷多解'],['y = '+a+'x + '+(b+1),'无解'],['y = '+(a+1)+'x + '+b,'一个解']],'重合有无穷多交点；同斜率不同截距无交点；不同斜率有一个交点。','match');}),
      task('消元识别无解','若消元得到 0 = 非零数，则无解。','同样的左边不可能同时等于两个不同的数。',function(a,b){return q('方程组 x + '+a+'y = '+b+'、x + '+a+'y = '+(b+1)+' 应如何判断？','无解','两方程相减得到 0 = 1，矛盾；图像平行而不重合。','choice',['有一个解','有两个解','有无穷多解']);})
    ]),
    level('代入与回代','systems_of_equations_with_substitution',[
      task('整理代入顺序','先代入消掉一个未知数，再回代求另一个。','直接使用已经整理好的 y 等式。',function(a,b){return q('用代入法解 y = x + '+a+'、x + y = '+(a+2*b)+'，请按顺序操作。',['把第二式中的 y 换成 x + '+a,'移去常数，求得 x = '+b,'回代求 y = '+(a+b)],'代入得 2x + '+a+' = '+(a+2*b)+'，所以 x = '+b+'，再用 y = x + '+a+'。','steps',['把第二式中的 x 换成 x + '+a]);}),
      task('变量系数代入','已知 y = ax，把 y 整体换成 ax。','相加时两项均含 x，可以合并。',function(a,b){return q('已知 y = '+a+'x，x + y = '+((a+1)*b)+'，求 x。',b,'代入得 (1 + '+a+')x = '+((a+1)*b)+'，所以 x = '+b+'。');})
    ]),
    level('加减消元','combining-equations elimination-strategies systems_of_equations_with_elimination_0.5 systems_of_equations_with_elimination',[
      task('相反系数优先相加','同一个未知量的系数互为相反数，直接相加可消去。','比较 y 的两项，哪种组合会让它们相消？',function(a,b,c){var k=a+2;return q('方程组：x + '+k+'y = '+(b+k*c)+'、x − '+k+'y = '+signed(b-k*c)+'。消去 y 最省的一步是？','两式相加','+'+k+'y 与 −'+k+'y 的和为 0，右侧之和为 '+2*b+'。','choice',['两式相减','只把第一个式子的右边乘 2','先把两式分别除以 x']);}),
      task('倍乘再相减','先把某一未知数的系数化成相同，再用相减消元。','把第一个方程整体倍乘，包括等号右边。',function(a,b,c){var k=a+2;return q('已知 x + y = '+(b+c)+'、'+k+'x + y = '+(k*b+c)+'。求 x。',b,'两式的 y 系数已经相同。后一式减前一式得 '+(k-1)+'x = '+(k-1)*b+'，再同除以 '+(k-1)+'。');})
    ]),
    level('用方程组建模','age_word_problems understanding-systems-of-equations-word-problems systems-of-equations-word-problems-capstone',[
      task('从总件数和钱数列式','总件数与总价给出两条关系。','先设两种商品各买几件，单价要乘相应件数。',function(a,b,c){var x=b,y=c,p=a+2,r=a+1;return q('买了 '+(x+y)+' 件用品；甲每件 '+p+' 元，乙每件 '+r+' 元，共付 '+(p*x+r*y)+' 元。求甲种件数。',x,'若全按乙价要付 '+r*(x+y)+' 元。实际多出的 '+x+' 元来自每件甲多 1 元，所以甲有 '+x+' 件。');}),
      task('年龄的和与差','年龄差不会因年份改变。','把两个未知数的和式与差式相加。',function(a,b){var m=a+b,n=b;return q('兄妹年龄和为 '+(m+n)+' 岁，哥哥比妹妹大 '+a+' 岁。下面哪些说法正确？',['哥哥 '+m+' 岁','妹妹 '+n+' 岁'],'和加差为哥哥年龄的两倍，哥哥 '+m+' 岁；从和中再减哥哥年龄得妹妹 '+n+' 岁。','multi',['哥哥 '+(m+1)+' 岁','妹妹 '+(n+1)+' 岁']);})
    ])
  ]);
  add(['bu-deng-shi-yu-bu-deng-shi-zu','不等式与不等式组','🚧','界点仙关','区间星带','🎚️','界点尺','💡','变号灯',[
    ['数轴识别解集','大于向右，小于向左。含等号时边界点画实心，不含等号画空心。'],
    ['等价变形','两边同加同减同一个数不翻转方向。同乘同除负数才翻转方向，例如 2＜3 乘 −1 得 −2＞−3。'],
    ['现实中的取值','“至少”可以取等号，“超过”不能取等号。人数、件数这类量还必须是非负整数。'],
    ['找公共部分','不等式组要求各式同时成立，把它们的解集画在同一数轴上再取重叠部分。端点是否属于交集要分别核对。']
  ]],[
    level('符号与解集','inequalities_on_a_number_line inequality-from-graph writing-numerical-inequalities inequalities-in-one-variable-1',[
      task('从图像读不等式','空心点排除边界，实心点包含边界。','先看空实，再读箭头的方向。',function(a,b){var k=a%9-4,sign=b%2===0;return q('数轴在 '+signed(k)+' 处是'+(sign?'实心':'空心')+'点，从该点向右涂线。哪个式子与图相符？','x '+(sign?'≥':'＞')+' '+signed(k),'向右表示更大；'+(sign?'实心包含':'空心不包含')+'边界 '+signed(k)+'。','choice',['x '+(sign?'＞':'≥')+' '+signed(k),'x ≤ '+signed(k),'x ＜ '+signed(k)]);}),
      task('选一个解','不等式的解是使不等号成立的值。','先移去常数，再试候选的几个整数。',function(a,b){var k=a%7-3,n=b%5+1;return q('选出符合 x + '+n+' ≥ '+signed(k+n)+' 的两个整数。',[k,k+1],'两边同减 '+n+' 得 x ≥ '+signed(k)+'，临界值也包含。','multi',[k-1,k-2]);})
    ]),
    level('一步与两步变形','one_step_inequalities solving-2-step-inequalities interpretting-solving-linear-inequalities',[
      task('除负数翻方向','两边同除以负数，不等号反向。','先撤销常数，再判断除数的符号。',function(a,b,c){var k=c%7-3;return q('求 −'+a+'x + '+b+' ＜ '+signed(b-a*k)+' 的解集。','x ＞ '+signed(k),'两边同减 '+b+' 得 −'+a+'x ＜ '+signed(-a*k)+'，同除以 −'+a+' 时翻转为 x ＞ '+signed(k)+'。','choice',['x ＜ '+signed(k),'x ≥ '+signed(k),'x ≤ '+signed(k)]);}),
      task('预算范围','最多件数用满足不等式的最大整数。','先扣掉固定开支，再用剩余量除以单价并向下取整。',function(a,b,c){return q('预算 '+(a*c+b+1)+' 元，先付 '+b+' 元运费，每个本子 '+a+' 元。最多买多少本？',c,'设 x 本，'+a+'x + '+b+' ≤ '+(a*c+b+1)+'。剩余 '+(a*c+1)+' 元，买 '+c+' 本后剩 1 元，不够再买一本。');})
    ]),
    level('多步与公共解','linear_inequalities',[
      task('先展开再移项','分配律可用于不等式；同减保持方向。','展开括号后消去两边共同含 x 的部分。',function(a,b,c){return q('解 '+a+'(x + '+b+') ＜ '+(a-1 === 1?'x':(a-1)+'x')+' + '+(a*b+c)+'，排列步骤。',['展开左边为 '+a+'x + '+a*b,'两边减去 '+term(a-1,'x')+' 和 '+a*b,'写出 x ＜ '+c],'共同部分消去，左边剩 x，右边剩 '+c+'。','steps',['移动常数就把不等号反向']);}),
      task('交集的边界点','同时满足两个不等式，要选公共部分。','先找限制更紧的下界，再检验它是否也符合上界。',function(a,b){var k=a%9-4,top=k+1+b%5;return q('找出满足 '+signed(k)+' ≤ x ＜ '+signed(top)+' 的最小整数，在数轴上点击它。',k,'下界 '+signed(k)+' 包含，且它小于上界，所以它就是最小整数。','line',b%5);})
    ])
  ]);
  function dots(groups) {
    var out = svgLine(15,114,226,114);
    groups.forEach(function (g,i) {
      var x=42+64*i;
      out += svgText(x-12,135,g[0]);
      for (var j=0;j<g[1];j++) out += '<circle cx="' + x + '" cy="' + (105-j*12) + '" r="4" fill="#4338ca"/>';
    });
    return out;
  }
  function histogram(base,groups) {
    var out=svgLine(26,110,222,110)+svgLine(26,20,26,110);
    for (var k=0;k<=8;k+=2) out+=svgText(8,114-k*9,k);
    groups.forEach(function (g,i) {
      var x=37+57*i, y=110-g*9;
      out += '<rect x="' + x + '" y="' + y + '" width="57" height="' + g*9 + '" fill="#60a5fa" stroke="#1e40af"/>' + svgText(x-3,128,base+5*i);
    });
    return out+svgText(204,128,base+15);
  }
  add(['shu-ju-de-shou-ji','数据的收集与整理','📊','采样仙集','数据星阵','📋','记数簿','📡','抽样塔',[
    ['统计问题','统计问题要预期答案存在差异。问全班同学每天的运动时间是统计问题，问固定运动场的长度通常不是。'],
    ['频数与点阵图','每看到一条记录，在相应的值上多记一次。点阵图每个点代表一条记录，频数表把每列点数换成数字。'],
    ['总体与样本','总体是希望了解的全部对象，样本是实际调查的部分。只在一个小组抽取，往往不能代表全校。'],
    ['直方图','先按数值区间分组，再统计各组频数。等宽分组的柱高可直接比较频数，区间端点须约定属于哪一组。']
  ]],[
    level('数数与频数表','intro-to-simple-data creating-frequency-tables',[
      task('从列表数频数','某值的频数就是该值重复出现的次数。','从左到右扫描，每次遇到目标先划一笔，再继续，不重复计数。',function(a,b,c){var n=a%8+1, arr=[n,n+1,n+2,n,n+1,n],m=b%3;for(var i=0;i<m;i++) arr.splice(c%6,0,n);return q('调查得到 '+arr.join('、')+'，数值 '+n+' 出现几次？',3+m,'把所有 '+n+' 的位置圈出来，有 '+(3+m)+' 个；其余不计入此频数。');}),
      task('核对频数合计','各组频数总和等于样本数量。','已知总数和其他组，减去其他组即可。',function(a,b,c){return q('频数表共 '+(a+b+c)+' 条调查记录。甲组 '+a+' 条，乙组 '+b+' 条，第三组少填了多少条？',c,'每条记录只落在一组。总数 '+(a+b+c)+' 减去 '+a+'、'+b+' 后还剩 '+c+' 条。');})
    ]),
    level('绘制和读取点阵图','creating-dot-plots analyzing-with-dot-plots estimate-center-using-dot-plots',[
      task('点的频数','图上同一横坐标上的点数是该值出现次数。','只看题目指定那一列，不数相邻列。',function(a,b,c){var k=a+3,n=b%5+2, groups=[[k,c%5+1],[k+1,n],[k+2,c%3+1]];return q('图中记录了三种读书页数。恰读 '+(k+1)+' 页的有几人？',n,'每个点代表一人，'+(k+1)+' 所对应的中间一列共有 '+n+' 个点。','chart',dots(groups));}),
      task('从点阵估中心','对称的点阵分布以对称轴处为中心。','数左右两侧的点并比较；位于对称轴上的值就是分布中心。',function(a,b,c){var k=a+3,n=b%5+1;return q('某点阵图的 '+k+' 与 '+(k+2)+' 两列各有 '+n+' 点，中间一列有 '+(c%4+1)+' 点。这些数据的平均数是？',k+1,'两侧每对数据的平均都等于 '+(k+1)+'，中间的点也一样，所以总平均为 '+(k+1)+'。');})
    ]),
    level('统计问题与抽样','statistical-questions valid-claims making-inferences-from-random-samples identifying-population-sample',[
      task('辨认统计问题','统计问题需要收集会有个体差异的数据。','判断问题要问很多人，还是通过一个固定事实就能回答。',function(a,b){return q('七年级 '+a+' 班有 '+(25+b)+' 人。下面哪一个是统计问题？','这个班的同学每天各骑车多少分钟？','不同同学的时间可能不同，需要收集一组数据；其余只需查到一个实际的固定数值。','choice',['七年级 '+a+' 班有几人？','教室门牌号码是多少？','这个班上有几扇窗？']);}),
      task('分清总体与样本','总体按研究目标确定，样本按实际上调查谁确定。','先找“想了解谁”，再找“实际问了谁”。',function(a,b){var total=100+a*10,n=10+b;return q('想了解本年级 '+total+' 人的交通方式，随机问了 '+n+' 人。下面如何配对？',[['整个年级 '+total+' 人','总体'],['实际回答的 '+n+' 人','样本']],'总体是研究覆盖的全体，样本是实际获得记录的部分。','match');}),
      task('由随机样本估计比例','用随机样本的比例估总体比例，不宣称恰好相等。','样本比例用符合条件人数除以全部受访人数。',function(a,b){var n=a,k=2+b%3,N=100*k;return q('随机访谈 '+k*n+' 名学生，其中 '+n+' 名每天运动。估计总体 '+N+' 名学生中约有多少名每天运动？',100,'样本比例 '+n+'/'+k*n+' = 1/'+k+'，'+N+'×1/'+k+' 约为 100；这是估计，不是精确统计。');})
    ]),
    level('分组和读直方图','creating-histograms reading-histograms',[
      task('直方图的频数','等宽分组的直方图，读每根柱的高度得频数。','先找到区间对应的柱子，再沿高度读人数。',function(a,b,c){var base=5*(a%6),n=2*(1+b%4),v=histogram(base,[2+c%3,n,3]);return q('图中间的区间是 ['+(base+5)+'，'+(base+10)+')，频数为多少？',n,'看该区间柱顶的高度，纵轴上对应 '+n+' 条记录。','chart',v);}),
      task('按区间涂色记数','左闭右开的区间包含左端点、不包含右端点。','逐个检查是否至少为左端点且严格小于右端点。',function(a,b,c){var k=a+3,n=2+b%4,data=[k-1,k,k+1,k+2,k+3,k+4];if(n<5)data.splice(n+1,1,'未记录');var hit=data.filter(function(x){return typeof x==='number' && x>=k && x<k+n;});return q('从 '+data.filter(function(x){return typeof x==='number';}).join('、')+' 中统计区间 ['+k+'，'+(k+n)+') 的频数，每条涂一格。',hit.length,'区间内的记录是 '+hit.join('、')+'；上限 '+(k+n)+' 本身不计。','bar',8);})
    ])
  ]);
  global.MathContent.register('g7',{
    id:'g7',slug:'zh-grade-7',title:'七年级',order:7,
    khanRef:'可汗中文版 · 七年级',khanUrl:'https://zh.khanacademy.org/math/zh-grade-7',
    realm:{ascend:'七年仙域',galaxy:'七年星区'},units:units,skills:skills
  });
})(window);
