/* 数学冒险课程内容：高中几何。覆盖可汗中文版九个单元的 90 个练习。 */
(function (global) {
  'use strict';

  var skills = {};
  var units = [];

  function skill(name, title, make) {
    var id = 'hgeo_' + name;
    skills[id] = { title: title, make: function (h) { return make(h, id); } };
  }

  function options(hint, why, visual) {
    return { hint: hint, explanationHtml: why, visualHtml: visual || '' };
  }

  function choose(h, id, prompt, answers, opts) {
    opts.optionLimit = answers.length;
    return h.choice(id, prompt, answers[0], answers.slice(1), opts);
  }

  function numeric(h, id, prompt, value, opts) {
    opts.numericValue = value;
    return h.keypad(id, prompt, value, opts);
  }

  // 同一条件下交替考查计算和列式。
  function calculation(name, title, make) {
    skill(name, title, function (h, id) {
      var n = h.int(id, 2, 19);
      var task = make(n, h);
      var opts = options(task.hint, task.why, task.visual);
      if (h.pick([true, false])) {
        if (task.fraction) return h.frac(id, task.prompt, task.fraction[0], task.fraction[1], opts);
        return numeric(h, id, task.prompt, task.value, opts);
      }
      return choose(h, id, task.prompt + ' 哪种列式或推理正确？', task.methods, opts);
    });
  }

  // 两种交互共用同一条推理链，排序项按前一步的结论逐步推进。
  function proof(name, title, make) {
    skill(name, title, function (h, id) {
      var task = make(h.int(id, 2, 19), h);
      var opts = options(task.hint, task.steps.join('<br>'), task.visual);
      if (h.pick([true, false])) {
        return h.sort(id, task.prompt + ' 将这条推理链按依赖顺序排列。', task.steps, opts);
      }
      return choose(h, id, task.prompt + ' ' + task.ask, task.answers, opts);
    });
  }

  function xy(point) { return '(' + point.join(', ') + ')'; }

  function label(x, y, value) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="12" fill="#0f172a">' +
      value + '</text>';
  }

  function path(d, fill) {
    return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="#2563eb" stroke-width="2"/>';
  }

  function rightTriangle(h, vertical, horizontal, base, height, hyp, angle) {
    var scale = Math.min(160 / horizontal, 72 / vertical);
    var x = 32 + Math.round(horizontal * scale);
    var y = 112 - Math.round(vertical * scale);
    return h.svg(path('M32 112H' + x + 'V' + y + 'Z', '#dbeafe') +
      path('M' + (x - 8) + ' 112v-8h8') + label((32 + x) / 2, 133, base) +
      label(x + 18, (112 + y) / 2 + 3, height) + label((32 + x) / 2 - 5, (112 + y) / 2 - 10, hyp) +
      label(24, 104, angle || ''), '直角三角形，方角标出直角，问号标出所求量。');
  }

  function unit(n, khan, title, icon, subtitle, map, guide, rows) {
    var id = 'hgeo_u' + n;
    units.push({
      id: id, khan: khan, title: title, icon: icon, subtitle: subtitle,
      realm: map.realm,
      landmarks: map.landmarks,
      guidebook: guide.map(function (item) { return { title: item[0], body: item[1] }; }),
      levels: rows.map(function (row, i) {
        var boss = i === rows.length - 1;
        return {
          id: id + (boss ? '_boss' : '_l' + (i + 1)), title: row[0], icon: boss ? '🏆' : icon,
          skills: row[1].split(' ').map(function (name) { return 'hgeo_' + name; }),
          khan: row[2] ? row[2].split(' ') : [],
          lesson: { intro: row[3], formulaHtml: row[4], exampleTitle: row[5], exampleSteps: row[6], tip: row[7] },
          isBoss: boss
        };
      })
    });
  }

  var transformNames = ['平移', '旋转', '轴对称', '位似'];
  var transforms = [
    function (x, y) { return [x + 2, y - 1]; },
    function (x, y) { return [-y, x]; },
    function (x, y) { return [-x, y]; },
    function (x, y) { return [2 * x, 2 * y]; }
  ];
  var transformRules = ['向右平移 2 格，再向下平移 1 格', '绕原点逆时针旋转 90°',
    '关于 y 轴对称', '以原点为位似中心，位似比为 2（对应点在同一射线上）'];
  var transformWhy = ['横坐标加 2，纵坐标减 1', '横轴正向转到纵轴正向，纵轴正向转到横轴负向，故 (x, y) → (−y, x)',
    '对应点在 y 轴两侧等距，且高度相同，故 (x, y) → (−x, y)', '从原点出发的两个坐标分量分别乘 2'];

  transformNames.forEach(function (title, index) {
    skill('image' + index, title + '后的对应点', function (h, id) {
      var x = h.pick([1, 2, 3, -1, -2]);
      var y = h.int(id, -3, 3);
      var polygon = h.pick([true, false]);
      var start = y === 3 ? y - 1 : y + 1;
      var answer = transforms[index](x, y);
      var prompt = polygon ? '△PQR 的顶点为 P' + xy([x, y]) + '、Q' + xy([0, y]) + '、R' + xy([0, start]) + '。' :
        '已知点 P' + xy([x, y]) + '。';
      prompt += '进行以下变换：' + transformRules[index] + '。';
      var why = transformWhy[index] + '，所以 P′' + xy(answer) + '。';
      if (h.pick([true, false])) {
        var marks = [{ x: x, y: y, label: 'P' }];
        if (polygon) marks = marks.concat([{ x: 0, y: y, label: 'Q' }, { x: 0, y: start, label: 'R' }]);
        return h.point(id, prompt + '标出 P′。', answer, {
          xMin: -6, xMax: 6, yMin: -6, yMax: 6, marks: marks.filter(function (m) {
            return m.x !== answer[0] || m.y !== answer[1];
          }),
          hint: '分别追踪原点到 P 的横向位移和纵向位移。', explanationHtml: why
        });
      }
      return h.multi(id, prompt + '选出两个正确的坐标。', ['横坐标 ' + answer[0], '纵坐标 ' + answer[1]],
        ['横坐标 ' + (x === answer[0] ? x - 1 : x), '纵坐标 ' + (answer[1] + 1)],
        options('依次核对横、纵坐标。', why));
    });
  });

  var transformationClues = [
    '沿同一方向移动同样距离', '绕同一点沿同一方向转过同一角度',
    '对称轴垂直平分每对不重合的对应点的连线', '同一中心出发的每条射线上的距离乘同一倍数'
  ];

  skill('recognize', '识别几何变换', function (h, id) {
    var x = h.int(id, 1, 16);
    var i = h.pick([0, 1, 2, 3]);
    var prompt = '给方格纸上的图形做变换，图形上每个点都满足：' + transformationClues[i] + '。';
    if (h.pick([true, false])) {
      var size = i < 3 ? x + 1 : 2 * (x + 1);
      return h.match(id, prompt + '已知位似时距离加倍。把原长为 ' + (x + 1) +
        ' 和 ' + (x + 2) + ' 的线段与对应线段长度配对。', [[x + 1, size], [x + 2, size + (i === 3 ? 2 : 1)]],
        options('前三种变换保持距离，位似统一改变距离。', transformationClues[i] + '，这是' + transformNames[i] +
          '。对应长度' + (i === 3 ? '都乘 2。' : '保持不变。')));
    }
    return choose(h, id, prompt + '这描述哪种变换？（若为位似，倍数大于 1。）',
      [transformNames[i]].concat(transformNames.filter(function (_, j) { return j !== i; })),
      options('观察是否有固定点、固定直线或共同位移。', '这个条件是' + transformNames[i] + '的特征。'));
  });

  skill('definitions', '直线、射线与线段', function (h, id) {
    var a = h.int(id, 2, 20);
    var prompt = '同一直线上的 A、B 两点相距 ' + a + ' 格。';
    var pairs = [['直线 AB', '经过 A、B，向两端无限延伸'], ['射线 AB', '从 A 出发经过 B，向 B 的方向无限延伸'],
      ['线段 AB', '从 A 到 B，含两个端点，长 ' + a + ' 格']];
    var opts = options('比较端点的个数。', '两点确定一条直线。限制一个端点可得到射线，限制两个端点可得到线段。');
    if (h.pick([true, false])) return h.match(id, prompt + '将名称与描述配对。', pairs, opts);
    return h.multi(id, prompt + '选出包含整个线段 AB，且没有长度上限的图形。',
      ['直线 AB', '射线 AB'], ['线段 AB', '以 A、B 为端点的半圆弧'], opts);
  });

  skill('translation', '由对应点确定平移', function (h, id) {
    var a = h.int(id, 1, 18);
    var d = h.pick([2, 3, 4]);
    var prompt = '平移把 A' + xy([a, 3]) + '移到 A′' + xy([a + d, 2]) + '。相同平移作用于 B' +
      xy([-2, 1]) + '。';
    var why = 'A 的横坐标增加 ' + d + '，纵坐标减少 1。B 使用相同位移，得到 B′' + xy([d - 2, 0]) + '。';
    if (h.pick([true, false])) return h.point(id, prompt + '标出 B′。', [d - 2, 0], {
      marks: [{ x: -2, y: 1, label: 'B' }], hint: '用 A′ 的坐标分别减去 A 的坐标。', explanationHtml: why
    });
    return choose(h, id, prompt + '应使用哪个坐标规则？', ['(x + ' + d + ', y − 1)', '(x − ' + d + ', y + 1)',
      '(x + 1, y − ' + d + ')'], options('先从 A 指向 A′。', why));
  });

  skill('rotation', '由对应点确定旋转', function (h, id) {
    var a = h.int(id, 2, 19);
    var answer = h.pick(['逆时针 90°', '顺时针 90°', '180°']);
    var p = [a, 0];
    var q = answer === '180°' ? [-a, 0] : [0, answer === '逆时针 90°' ? a : -a];
    var why = '从射线 OP 转到 OP′，两条半径等长。按指定的三个候选转法，只有' + answer + '能到达 OP′。';
    var prompt = '以原点 O 为旋转中心，P' + xy(p) + '转到 P′' + xy(q) + '。';
    var opts = options('先判断起点和终点各在哪条坐标半轴。', why);
    if (h.pick([true, false])) return choose(h, id, prompt + '在以下转法中选一个。', [answer].concat(
      ['逆时针 90°', '顺时针 90°', '180°'].filter(function (v) { return v !== answer; })), opts);
    return h.multi(id, prompt + '选择正确描述。', ['OP = ' + a, '可转' + answer], ['OP = ' + (a + 1), '可转 360°'], opts);
  });

  skill('reflection', '由对应点找对称轴', function (h, id) {
    var n = h.int(id, 1, 19);
    var k = h.pick([-2, -1, 0, 1, 2]);
    var prompt = 'P' + xy([k - n, 3]) + '与 P′' + xy([k + n, 3]) + '关于某直线对称。';
    var why = 'PP′ 是水平线段，其中点横坐标为 (' + (k - n) + ' + ' + (k + n) + ') ÷ 2 = ' + k +
      '。垂直平分线为 x = ' + k + '。';
    var opts = options('对称轴垂直平分 PP′。', why);
    if (h.pick([true, false])) return choose(h, id, prompt + '哪条直线是对称轴？',
      ['x = ' + k + ' 的直线', 'y = ' + k + ' 的直线', 'x = ' + (k + n) + ' 的直线'], opts);
    return numeric(h, id, prompt + '对称轴方程 x = c 中，c 是多少？', k, opts);
  });

  skill('scale', '确定位似中心与比例', function (h, id) {
    var n = h.int(id, 2, 19);
    var k = h.pick([2, 3, 4]);
    var prompt = '正位似把 A' + xy([n, 0]) + '变到 A′' + xy([n * k, 0]) +
      '，把 B' + xy([0, n]) + '变到 B′' + xy([0, n * k]) + '。';
    var why = '位似中心在 AA′ 与 BB′ 的交点，即原点 O。位似比为 OA′ ÷ OA = ' + n * k + ' ÷ ' + n + ' = ' + k + '。';
    var opts = options('延长每对对应点确定中心，再从中心量距离。', why);
    if (h.pick([true, false])) return h.match(id, prompt + '把概念与它在本题中的值配对。',
      [['位似中心', '(0, 0)'], ['位似比', String(k)]], opts);
    return numeric(h, id, prompt + '位似比是多少？', k, opts);
  });

  unit(1, 'hs-geo-transformations', '图形变换', '🧭', '从几何对象的定义出发，用坐标描述平移、旋转、轴对称和位似。', {
      realm: { ascend: '转影仙台', galaxy: '变轨星门' },
      landmarks: [{ ico: '🧭', text: '平移廊' }, { ico: '🔄', text: '旋转台' }]
    }, [
    ['基本对象', '两点确定一条直线。射线有一个端点，线段有两个端点。'],
    ['平移', '每个点都沿同一个方向移动同样的距离。对应点坐标之差给出的位移适用于全图。'],
    ['旋转与轴对称', '旋转时，对应点与中心等距，并按同一方向转过同一角度。若一对对应点不重合，对称轴是其连线的垂直平分线。'],
    ['位似（缩放）', '正位似把各点留在从中心出发的原射线上，点到中心的距离同倍变化。对应线段也同倍变化。']
  ], [
    ['认识几何与变换', 'definitions recognize', 'geometric-definitions identify-transformations',
      '端点和延伸方向决定了线段、射线与直线的区别。变换则是把原图的每个点按同一规则送到一个对应点。',
      '线段 AB 含 A、B 两个端点。平移给各点加上相同的位移。',
      '从射线 AB 到平移后的射线', ['先由端点 A 经过 B 画射线。', '把 A、B 各向右移 3 格，得到 A′、B′。', '平移后的射线以 A′ 为端点，过 B′ 向外延伸。'],
      '射线 AB 的第一个字母表示端点。'],
    ['坐标平移', 'image0 translation', 'performing-translations-on-the-coordinate-plane defining-translations translations',
      '平移不改变各点之间的相对位置。横、纵坐标分别表示两个独立方向的位置，因此可以分别加上位移。',
      '(x, y) → (x + a, y + b)。', '由 A(1, 2) → A′(4, 1) 求 B(−1, 3) 的对应点',
      ['横坐标变化 4 − 1 = 3。', '纵坐标变化 1 − 2 = −1。', 'B 的坐标分别加 3、−1，得到 B′(2, 2)。'], '从像点减原点坐标，方向才与平移一致。'],
    ['绕点旋转', 'image1 rotation', 'performing-rotations-on-the-coordinate-plane defining-rotations rotations-1',
      '旋转保持点到中心的距离，所以点沿以旋转中心为圆心的圆移动。比较原射线和像射线便能确定旋转角与方向。',
      '绕原点逆时针 90°：(x, y) → (−y, x)。', '把 P(3, 2) 绕原点逆时针转 90°',
      ['横轴正向转到纵轴正向，横向的 3 格转成向上 3 格。', '纵轴正向转到横轴负向，纵向的 2 格转成向左 2 格。', '合成两段位移得 P′(−2, 3)。'], '写明旋转中心，改变中心一般会改变像点。'],
    ['轴对称变换', 'image2 reflection', 'performing-reflections-on-the-coordinate-plane determine-reflections defining-reflections reflections-1',
      '轴对称时，对应点到轴的垂足相同，且与垂足等距。轴上点保持不动，轴外点与像点位于轴两侧。',
      '关于 y 轴对称：(x, y) → (−x, y)。', '由 P(1, 4) 和 P′(5, 4) 找对称轴',
      ['PP′ 水平，垂线必须竖直。', 'PP′ 的中点为 (3, 4)。', '过中点作竖直线，得到 x = 3。'], '一对重合的对应点只能说明这个点在对称轴上。'],
    ['位似中心与比', 'image3 scale', 'performing-dilations defining-dilations-2 dilations-center dilations',
      '正位似时中心、原点位和像点位在同一条射线上。对应点连线相交可确定中心，再用到中心的距离之比确定倍数。',
      '正位似比 k = OP′ ÷ OP。以原点为中心时 (x, y) → (kx, ky)。', 'P(2, 0) → P′(6, 0)，Q(0, 1) → Q′(0, 3)',
      ['PP′、QQ′ 所在直线分别是横轴、纵轴。', '它们交于 O(0, 0)，所以 O 是中心。', 'OP′ ÷ OP = 6 ÷ 2 = 3，且 OQ′ ÷ OQ = 3，位似比为 3。'], '位似比用像点到中心的距离除以原图对应点到中心的距离。'],
    ['图形变换挑战', 'recognize translation rotation reflection scale image3', '',
      '先找每对对应点的共同特征，再确定变换参数。把规则代回其余顶点，可以检查一次变换是否使整个图形重合。',
      '同位移看平移，共中心等距同角看旋转，垂直平分线看轴对称，共中心同倍看位似。',
      '区分 A(1, 2) → A′(2, 4)，B(2, 1) → B′(4, 2) 的变换',
      ['两对点的位移分别为 (1, 2)、(2, 1)，排除平移。', '两个对应点到原点的距离都变为原来的 2 倍，且各留在原射线上。', '以原点为中心、位似比为 2 的规则能同时给出两个像点。'], '给出一个猜测后，用全部对应点验算。']
  ]);


  function result(prompt, value, methods, hint, why, visual) {
    return { prompt: prompt, value: value, methods: methods, hint: hint, why: why, visual: visual };
  }

  skill('rigid', '刚性变换保持的量', function (h, id) {
    var n = h.int(id, 2, 19);
    var i = h.pick([0, 1, 2]);
    var prompt = '△ABC 经' + transformNames[i] + '成为 △A′B′C′，AB = ' + n + '，∠B = ' + (40 + n) + '°。';
    var opts = options('刚性变换让对应点之间的距离保持不变。',
      '对应边等长，故 A′B′ = ' + n + '。三个对应边均保持长度，由 SSS 可知对应角也保持大小。');
    if (h.pick([true, false])) return numeric(h, id, prompt + '求 A′B′。', n, opts);
    return h.multi(id, prompt + '选出两个正确结论。', ['A′B′ = ' + n, '∠B′ = ' + (40 + n) + '°'],
      ['A′B′ = ' + (2 * n), '∠B′ = ' + (140 - n) + '°'], opts);
  });

  calculation('scaled_measures', '位似中的长度和角度', function (n) {
    return result('把腰长为 ' + n + '、顶角为 40° 的等腰三角形按位似比 3 放大。求像三角形的腰长。',
      3 * n, [n + ' × 3', n + ' × 9', n + ' ÷ 3'], '区分长度倍数和面积倍数。',
      '同一正位似下，对应边平行且长度乘 3，故像的腰长为 ' + n + ' × 3 = ' + 3 * n + '。对应角保持 40°。');
  });

  skill('mapping', '连续变换与逆变换', function (h, id) {
    var x = h.pick([-2, -1, 1, 2]);
    var y = h.int(id, -3, 3);
    var prompt = 'P' + xy([x, y]) + '先向右移 1 格，再关于 x 轴对称。';
    var answer = [x + 1, -y];
    var why = '先得 (' + (x + 1) + ', ' + y + ')，再把纵坐标变号，得到 ' + xy(answer) +
      '。求逆时，先撤销最后一步，再向左移 1 格。';
    if (h.pick([true, false])) return h.point(id, prompt + '标出最终的点。', answer, {
      marks: [{ x: x, y: y, label: 'P' }], hint: '第二步使用第一步的结果。', explanationHtml: why
    });
    return choose(h, id, prompt + '从最终的点出发，哪一组操作能原路撤销？',
      ['先关于 x 轴对称，再向左移 1 格', '先关于 y 轴对称，再向左移 1 格', '先关于 x 轴对称，再向右移 1 格'],
      options('轴对称做两次会回到原位。', why));
  });

  skill('rigid_rule', '用对应点描述刚性变换', function (h, id) {
    var n = h.int(id, 2, 19);
    var pairs = [['平移', '所有对应点具有相同的位移'], ['旋转', '各点绕同一中心转过同一有向角'],
      ['轴对称', '同一条轴垂直平分每对不重合的对应点连线']];
    var prompt = '一个点在某次刚性变换中移动了 ' + n + ' 格。';
    var opts = options('单个点的移动距离只记录了一个长度。', '三种变换都可能让某个点移动 ' + n +
      ' 格。例如可把它平移该距离，或取其中点作半转中心，也可关于两位置的垂直平分线作轴对称。');
    if (h.pick([true, false])) return h.match(id, prompt + '将三种可能的变换和各自的定义配对。', pairs, opts);
    return h.multi(id, prompt + '对这个点的原位置和新位置，哪些变换一定可以做到？',
      ['沿两位置的连线平移', '绕两位置的中点旋转 180°'], ['绕原位置旋转', '关于经过原位置的直线对称'], opts);
  });

  calculation('rotation_symmetry', '正多边形的旋转对称', function (n) {
    var k = n + 2;
    return { prompt: '正 ' + k + ' 边形绕其中心旋转，能与原图重合的最小正角是多少度？',
      fraction: [360, k], methods: ['360 ÷ ' + k, '180 ÷ ' + k, '360 ÷ ' + (k - 1)],
      hint: '最小的一次转动把每个顶点移到相邻顶点。', why: '圆周被 ' + k + ' 个顶点均分，每次至少转过 360° ÷ ' + k + '。' };
  });

  calculation('axis_symmetry', '正多边形的对称轴', function (n) {
    var k = 2 * n + 1;
    return result('一个正 ' + k + ' 边形有多少条对称轴？', k, ['每个顶点与对边中点确定一条，共 ' + k + ' 条',
      '每条轴连接两个顶点，共 ' + (n + 1) + ' 条', '每个顶点可以向两个方向数，共 ' + 2 * k + ' 条'],
    '奇数边的正多边形，轴的一端经过顶点。', '对称轴过中心并把顶点成对交换。顶点数为奇数，必有一个顶点在轴上。每个顶点与对边中点确定一条轴，故共有 ' + k + ' 条。');
  });

  proof('isometry_proof', '用半转证明线段相等', function (n, h) {
    var visual = h.svg(path('M30 75H210M75 30L165 120M30 75L75 30M210 75L165 120') +
      path('M60 70v10M180 70v10M90 53l8 -8m-4 12l8 -8M138 101l8 -8m-4 12l8 -8') +
      label(21, 79, 'A') + label(74, 24, 'B') + label(219, 79, 'C') + label(168, 136, 'D') +
      label(120, 68, 'O') + label(78, 93, n) + label(162, 69, n) + label(109, 49, n + 1) +
      label(132, 113, n + 1) + label(41, 53, '?') + label(202, 104, '?'),
    'AO 与 OC 标一条短线，BO 与 OD 标两条短线，表示两组线段分别等长。');
    return {
      prompt: '线段 AC、BD 交于 O，AO = OC = ' + n + '，BO = OD = ' + (n + 1) + '。用半转证明 AB = CD。示意图，不一定按比例。',
      steps: ['绕 O 旋转 180°，由 AO = OC 得 A 对应 C。',
        '在同一个半转下，由 BO = OD 得 B 对应 D，故 AB 的像是 CD。', '旋转保持两点距离，所以 AB = CD。'],
      ask: '最后一步直接用到什么性质？', answers: ['旋转保持任意两点之间的距离', '旋转保持对应角的大小', '旋转两次半转回到原位'],
      hint: '先找一种能同时对应四个端点的变换。', visual: visual
    };
  });

  // 大纲第 2、7 单元的 slug 为空，仍按原目录顺序记录。
  unit(2, 'xff63fac4:hs-geo-transformation-properties-and-proofs', '变换的性质与证明', '🔄', '比较变换保持的量，用变换证明线段相等。', {
      realm: { ascend: '守形仙阵', galaxy: '保距星阵' },
      landmarks: [{ ico: '📏', text: '等距桥' }, { ico: '📜', text: '证形碑' }]
    }, [
    ['刚性变换', '平移、旋转、轴对称保持点间距离。三角形三边都保持，角的大小也随之保持。'],
    ['位似', '位似保持角大小，长度按位似比变化。面积按位似比的平方变化，因为两个线性方向都发生缩放。'],
    ['复合与逆变换', '下一次变换作用于上一步的图形。撤销一串动作时要倒序撤销。'],
    ['图形对称', '轴对称要找反射后能重合的直线。旋转对称要找绕中心转过小于一周的正角后仍能重合的位置。']
  ], [
    ['刚性变换与重合', 'rigid mapping rigid_rule', 'find-measures-using-rigid-transformations transformation-preserved-properties mapping-shapes',
      '刚性变换保持每对对应点的距离。找到让对应顶点重合的一串变换后，连接这些顶点的边也随之重合。',
      'A → A′、B → B′ 时，AB = A′B′。', '平移后再反射，AB 原长 6，像长多少？',
      ['平移把 A、B 同移，长度仍为 6。', '关于直线反射保留两点的距离。', '所以最终像的对应边长为 6。'], '复合变换要写清顺序和每一步的对象。'],
    ['位似保角与变长', 'scaled_measures rigid', 'dilations-preserved-properties',
      '从中心到各点的向量都乘同一正数 k，所以两点位移之差也乘 k。对应线段方向不变，夹角大小也保持。',
      '长度乘 k，面积乘 k²，角度不变。', '位似比 3，原边长 4，原角为 50°',
      ['原边两端都按同一规则变换。', '两端位移之差变成原来的 3 倍，像边长为 12。', '对应边分别平行，像角仍为 50°。'], '角度不会随着图形变大而放大。'],
    ['复合变换的顺序', 'mapping rigid_rule', 'analyze-sequences-of-transformations qualitatively-defining-rigid-transformations',
      '平移可用有向位移确定，轴对称可用对称轴确定，旋转须给出中心和有向角。连续变换逐步作用于前一幅图形，通常交换顺序会改变结果。',
      '先做 f 再做 g，撤销时先逆 g 再逆 f。', 'P(2, 1) 先向上移 2 格，再关于 x 轴反射',
      ['平移得 (2, 3)。', '反射使纵坐标变号，得 (2, −3)。', '反射回 (2, 3)，再向下移 2 格即可回到起点。'], '确定轴和中心时要使用对应点。'],
    ['轴对称与旋转对称', 'axis_symmetry rotation_symmetry', 'symmetry-of-two-dimensional-shapes rotational-symmetry-of-2d-shapes',
      '图形反射或旋转后若与原图重合，就具有相应的对称性。正多边形的顶点均匀分布在同一圆上，可以用圆心角和顶点对应来数。',
      '正 n 边形有 n 条对称轴，最小正旋转角为 360° ÷ n。', '判断正五边形的对称性',
      ['每个顶点与对边中点连线都是对称轴，共 5 条。', '绕中心把一个顶点移到相邻顶点，转过 360° ÷ 5 = 72°。', '其他顶点随之对应，72° 就是最小正旋转角。'], '所有图形转一周都重合，判断时要找小于一周的正角。'],
    ['变换证明', 'isometry_proof rigid', 'proofs-with-transformations',
      '想证明两条线段相等，可以找一个保持距离的变换，使它们的两个端点依次对应。由中点关系常能构造一个半转。',
      '若 O 同时是 AC、BD 的中点，绕 O 半转把 AB 变为 CD。', '两条线段 AC、BD 互相平分，证明 AD = CB',
      ['记公共中点为 O。', '绕 O 旋转 180°，A 对应 C，D 对应 B。', 'AD 的像是 CB，旋转保距，所以 AD = CB。'], '要证明两端都对应于同一次变换。'],
    ['变换性质挑战', 'rigid scaled_measures mapping axis_symmetry rotation_symmetry isometry_proof', '',
      '根据题目是要求像点、比较长度还是证明全等，选出该变换中最有用的不变量。遇到多步变换，逐步核对对应点与变化倍数。',
      '刚性变换保距。位似保角，长度按位似比变化。', '边长 4 的正方形先放大 2 倍，再反射',
      ['位似后边长为 8，直角保持 90°。', '反射保持每条边的长度和角的大小。', '像仍为边长 8 的正方形，最小正旋转角为 90°。'], '比较最终大小时，逐步累乘位似比。']
  ]);

  var criteria = [
    ['SSS', '三边分别相等', '把一条边重合后，第三顶点到两端的距离固定，可关于重合边翻折使顶点重合。'],
    ['SAS', '两边及夹角分别相等', '重合角及其两条射线，按两条等长边就能在射线上定位其余顶点。'],
    ['ASA', '两角及夹边分别相等', '重合这条边，两端角确定的射线相交于第三顶点。'],
    ['AAS', '两角及其中一角的对边分别相等', '由内角和推出第三组等角，转成两角及夹边相等。'],
    ['HL', '直角三角形的斜边和一条直角边分别相等', '由勾股定理推出另一条直角边也相等，再用 SSS。']
  ];

  [0, 1, 2, 3, 4].forEach(function (i) {
    skill('criterion' + i, '全等判定 ' + criteria[i][0], function (h, id) {
      var n = h.int(id, 2, 19);
      var given = [
        'AB = DE = ' + 3 * n + '，AC = DF = ' + 4 * n + '，BC = EF = ' + 5 * n,
        'AB = DE = ' + 2 * n + '，AC = DF = ' + 3 * n + '，∠A = ∠D = 60°',
        '∠A = ∠D = 40°，∠B = ∠E = 65°，AB = DE = ' + n,
        '∠A = ∠D = 40°，∠B = ∠E = 65°，BC = EF = ' + n,
        '∠A = ∠D = 90°，BC = EF = ' + 5 * n + '，AB = DE = ' + 3 * n
      ][i];
      var prompt = '在 △ABC 与 △DEF 中，' + given + '。';
      var opts = options('检查所给的角、边在三角形中的相对位置。', given + '，符合' + criteria[i][1] + '。' + criteria[i][2]);
      if (h.pick([true, false])) return choose(h, id, prompt + '哪条判定直接使用已给的边角条件？',
        [criteria[i][0]].concat([criteria[(i + 1) % 5][0], criteria[(i + 2) % 5][0], criteria[(i + 3) % 5][0]]), opts);
      return h.match(id, prompt + '将两种判定与各自要求的条件配对。', [criteria[i].slice(0, 2),
        criteria[(i + 1 + n % 4) % 5].slice(0, 2)], opts);
    });
  });

  proof('congruence_motion', '用刚性变换解释全等', function (n) {
    return {
      prompt: '△ABC 平移 ' + n + ' 格，再作轴对称，得到 △DEF，其中 A、B、C 依次对应 D、E、F。证明两三角形全等。',
      steps: ['平移保距，三条中间像边分别等于 AB、BC、CA。', '轴对称继续保距，所以 DE = AB、EF = BC、FD = CA。',
        '三组对应边分别相等，由 SSS 得 △ABC≌△DEF。'],
      ask: '若只记录每次变换前后的边长，最后能直接使用哪条全等判定？',
      answers: ['SSS', 'SAS', 'ASA'], hint: '逐步记录两次变换下三条边的长度。'
    };
  });

  calculation('isosceles', '等腰三角形的底角', function (n, h) {
    var angle = 24 + 2 * n;
    var w = Math.round(75 * Math.tan(angle * Math.PI / 360));
    var visual = h.svg(path('M120 28L' + (120 - w) + ' 103H' + (120 + w) + 'Z', '#dbeafe') +
      path('M' + (116 - w / 2) + ' 64l8 4M' + (116 + w / 2) + ' 68l8 -4') +
      label(120, 20, 'A') + label(109 - w, 120, 'B') + label(131 + w, 120, 'C') +
      label(120, 75, angle + '°') + label(134 - w, 98, '?'), '两腰上的相同短线表示等长。');
    return result('△ABC 中，AB = AC，顶角 ∠A = ' + angle + '°。求底角 ∠B 的度数。', (180 - angle) / 2,
      ['(180 − ' + angle + ') ÷ 2', '(90 − ' + angle + ') ÷ 2', '180 − ' + angle],
      '两腰相等，所对的两个角相等。', '由等边对等角，∠B = ∠C。减去顶角后平分剩余角度，得 ∠B = ' + (180 - angle) / 2 + '°。', visual);
  });

  proof('bisect_congruent', '全等证明等腰三角形三线合一', function (n, h) {
    var visual = h.svg(path('M45 112L120 26L195 112ZM120 26V112', '#dbeafe') +
      path('M76 64l12 10M152 74l12 -10M108 40Q113 47 120 45Q127 47 132 40') +
      label(120, 17, 'A') + label(36, 128, 'B') +
      label(205, 128, 'C') + label(120, 129, 'D') + label(66, 65, n) + label(174, 65, n) +
      label(88, 129, '?') + label(152, 129, '?'), '等腰三角形，两腰相同的短线表示等长。');
    return {
      prompt: '△ABC 中 AB = AC = ' + n + '，角平分线 AD 交 BC 于 D。证明 BD = DC。示意图，不一定按比例。',
      steps: ['AD 平分 ∠BAC，所以 ∠BAD = ∠CAD。', '再用 AD 是公共边及 AB = AC，由 SAS 得 △BAD≌△CAD。',
        '取全等三角形的对应边，得 BD = DC。'],
      ask: '哪一条判定直接使用公共边、两腰及所夹的角？', answers: ['SAS', 'SSS', 'ASA'],
      hint: '所给的角夹在两组已知相等的边之间。', visual: visual
    };
  });

  calculation('matching_angles', '按全等顺序找对应角', function (n) {
    var a = 30 + n;
    return result('△ABC≌△QRP，∠A = ' + a + '°，∠B = 60°。求 ∠P 的度数。', 120 - a,
      ['180 − ' + a + ' − 60', '180 − ' + a, '180 − 60'], 'P 对应全等式左边的第三个顶点。',
      '全等式第三个顶点互相对应，故 ∠P = ∠C = 180° − ' + a + '° − 60° = ' + (120 - a) + '°。');
  });

  proof('parallelogram', '证明平行四边形对边相等', function (n) {
    return {
      prompt: '平行四边形 ABCD 的对角线 AC 长 ' + n + '。用 AC 证明 AB = CD。',
      steps: ['由 AB∥CD，得 ∠BAC = ∠DCA；由 BC∥AD，得 ∠BCA = ∠DAC。',
        'AC 为公共夹边，由 ASA 得 △BAC≌△DCA。', '对应边 AB 与 CD 相等。'],
      ask: '两组等角由什么关系得到？', answers: ['两组对边分别平行', '对角线 AC 平分 ∠A、∠C', '相邻两边分别等长'],
      hint: '对角线是一条截线，分别截两组平行线。'
    };
  });

  proof('angle_proof', '平行线与对顶角证明', function (n) {
    var angle = 42 + n;
    return {
      prompt: '两平行线被第三条直线所截。上交点的一个角 ∠1 = ' + angle +
        '°，∠2 是 ∠1 的对顶角，∠3 是下交点处与 ∠2 同位的角。求 ∠3。',
      steps: ['∠1 与 ∠2 的补角相同，所以 ∠2 = ∠1 = ' + angle + '°。',
        '两直线平行，所以 ∠3 = ∠2（同位角相等）。', '代入 ∠2 的度数，得到 ∠3 = ' + angle + '°。'],
      ask: '从 ∠2 推到 ∠3 时，哪条关系适用？', answers: ['两直线平行，同位角相等', '对顶角相等', '相邻的角互补'],
      hint: '先处理同一交点，再处理两个交点。'
    };
  });

  proof('construction', '尺规作垂直平分线', function (n) {
    return {
      prompt: 'AB = ' + 2 * n + '。以 A、B 为圆心，取同样的半径 ' + (n + 1) + ' 画弧，两弧交于 AB 两侧的 P、Q。令 PQ 交 AB 于 M。证明 PQ 是 AB 的垂直平分线。',
      steps: ['由等半径得 PA = PB、QA = QB；再用公共边 PQ，由 SSS 得 △APQ≌△BPQ。',
        '因此 ∠APM = ∠BPM；又 PM 公共、PA = PB，由 SAS 得 △APM≌△BPM。',
        '由全等得 AM = BM、∠AMP = ∠BMP，这两个邻补角各为 90°，故 PQ 垂直平分 AB。'],
      ask: '哪条判定先用来证明 △APQ 和 △BPQ 全等？', answers: ['SSS', 'ASA', 'HL'],
      hint: '画弧半径给出两组等边，第三组来自公共线段。'
    };
  });

  unit(3, 'hs-geo-congruence', '三角形全等与证明', '🔺', '用刚性变换理解全等，用边角条件和辅助线写出证明。', {
      realm: { ascend: '合形宝殿', galaxy: '全等舱群' },
      landmarks: [{ ico: '🔺', text: '重合台' }, { ico: '✏️', text: '辅线桥' }]
    }, [
    ['全等与刚性变换', '能够通过一串刚性变换重合的图形全等。按全等式的顶点顺序寻找对应边和角。'],
    ['边与夹角', 'SSS 给定三边，可用圆弧交点定位顶点。SAS 用夹角固定两边的方向，再用长度定位顶点。'],
    ['角与一边', 'ASA 利用夹边两端的两条射线定位第三点。AAS 可以借内角和转化为 ASA。'],
    ['直角条件', 'HL 只用于直角三角形。已知斜边和一条直角边，可由勾股定理补齐另一边。']
  ], [
    ['全等的变换解释', 'congruence_motion criterion0', 'exploring-rigid-transformations-and-congruence justify-triangle-congruence',
      '用平移、旋转和必要的轴对称，可以把全等三角形的对应部分逐一叠合。反过来，这些变换保距，能叠合就能推出各对应边相等。',
      '由刚性变换重合 ⇔ 全等。', '用变换解释 SSS',
      ['将第一条对应边的两端依次重合。', '第三顶点到这两个端点的距离分别由另外两条边给定。', '两圆的交点若在重合边两侧，沿重合边反射就能使第三点重合。'], '全等式按对应顶点顺序写。'],
    ['五种全等判定', 'criterion1 criterion2 criterion3 criterion4', 'congruent_triangles_1 prove-triangle-congruence',
      '夹角把两条已知边的方向锁定，夹边让两个已知角从同一对端点出发。两角和一条非夹边可用内角和变成 ASA，直角三角形的斜边与直角边可用勾股定理补出第三边。',
      'SSS、SAS、ASA、AAS、HL。HL 的前提是两个三角形都是直角三角形。', '斜边 5、一条直角边 3，为什么能判全等？',
      ['由题意，两三角形都有一个直角。', '由勾股定理，各自另一条直角边为 √(25 − 9) = 4。', '三条边分别为 3、4、5，可用 SSS。因此直角条件下 HL 成立。'], 'SAS 的角必须夹着已知两边。'],
    ['等腰三角形证明', 'bisect_congruent isosceles', 'prove-triangle-properties',
      '在等腰三角形中作顶角平分线，会出现公共边和一对等夹角。配合两腰等长，可用 SAS 证明轴线两侧全等。',
      '顶角平分线也是底边上的中线和高。', 'AB = AC，AD 平分 ∠BAC，证明 AD⊥BC',
      ['有 AB = AC、AD = AD、∠BAD = ∠CAD。', '由 SAS 得 △BAD≌△CAD，故 ∠BDA = ∠CDA。', '这两个角的和为 180°，因此各为 90°。'], '平分线分出的是顶角处的一对等角。'],
    ['由全等关系求角', 'matching_angles isosceles', 'congruent_triangles_2 find-angles-in-isosceles-triangles',
      '对应角由全等式的字母顺序确定。等腰三角形的两个底角相等，因为交换两个底角顶点时，两腰和底边仍一一等长。',
      '△ABC≌△DEF 时 ∠C = ∠F。等腰三角形底角 = (180° − 顶角) ÷ 2。', '顶角 44° 的等腰三角形中求底角',
      ['两底角相等。', '它们的和为 180° − 44° = 136°。', '所以每个底角为 68°。'], '等边所对的角相等，先辨明顶角在哪。'],
    ['证明平行四边形性质', 'parallelogram criterion2', 'prove-quadrilateral-properties',
      '作对角线后，平行四边形变成两个三角形。对边平行提供内错角相等，对角线提供公共夹边。',
      '平行四边形的两组对边分别相等。', '用 AC 证明 BC = AD',
      ['由两组对边平行，得 ∠BAC = ∠DCA、∠BCA = ∠DAC。', '夹边 AC 公共，由 ASA 得 △BAC≌△DCA。', '所以 BC 对应 AD，得 BC = AD。'], '平行四边形的对角线一般不平分顶角。'],
    ['角度证明与作图', 'angle_proof construction', 'line-and-angle-proofs justify-constructions-using-triangle-congruence',
      '作图中的画弧步骤能转写成等长条件。用等长和全等推出等角后，常可由邻补角判定垂直；平行线还可用来在不同交点间传递角度。',
      '等大的邻补角都是直角。平行线的内错角相等。', 'P、Q 到 A、B 分别等距，证明 PQ 垂直平分 AB',
      ['由 PA = PB、QA = QB 及 PQ 公共，得 △APQ≌△BPQ。', '若 PQ 交 AB 于 M，则 ∠APM = ∠BPM，再用 SAS 证 △APM≌△BPM。', 'AM = BM 且 ∠AMP = ∠BMP = 90°，故 PQ 垂直平分 AB。'], '尺规作垂直平分线时，两弧半径须相同且大于 AB 的一半。'],
    ['全等证明挑战', 'criterion0 criterion1 criterion3 criterion4 bisect_congruent parallelogram', '',
      '先按待证结论找两组三角形及其对应顶点，再用公共边、平行线或角平分线补条件。完成判定后，把所需的对应边或角写成结论。',
      '定位对应 → 补齐条件 → 选择判定 → 提取对应量。', 'AB = AC，D 为 BC 中点，证明 ∠BAD = ∠CAD',
      ['取 △BAD、△CAD，已知 AB = AC、BD = DC。', '公共边 AD 给出第三组对应等边，由 SSS 判定全等。', '取顶点 A 的对应角，得到 ∠BAD = ∠CAD。'], '别把待证的对应角提前当成判定条件。']
  ]);


  calculation('similar_scale', '相似比与对应边', function (n) {
    return result('△ABC∽△DEF，AB = ' + 2 * n + '，DE = ' + 3 * n + '，BC = ' + 4 * n + '。求 EF。',
      6 * n, [4 * n + ' × 3/2', 4 * n + ' × 2/3', 4 * n + ' × 9/4'], '先统一比例的方向。',
      '从 △ABC 到 △DEF 的相似比为 DE ÷ AB = 3/2，EF 对应 BC，得 EF = ' + 4 * n + ' × 3/2 = ' + 6 * n + '。');
  });

  calculation('rational_side', '列比例式求线段', function (n) {
    return result('两个三角形相似，从小三角形到大三角形的相似比为 2。小三角形一边长 x − ' + n +
      '，大三角形的对应边长 ' + 4 * n + '。求 x。', 3 * n,
      [4 * n + ' ÷ 2 + ' + n, 4 * n + ' ÷ 2 − ' + n, 4 * n + ' × 2 + ' + n], '先求较小的对应边。',
      '小边为 ' + 4 * n + ' ÷ 2 = ' + 2 * n + '，所以 x − ' + n + ' = ' + 2 * n + '，解得 x = ' + 3 * n + '。');
  });

  var similarRules = [['AA', '两组对应角分别相等'], ['SAS', '两组对应边成比例且夹角相等'], ['SSS', '三组对应边成比例']];
  similarRules.forEach(function (rule, i) {
    proof('similar_rule' + i, '相似判定 ' + rule[0], function (n) {
      var a = 33 + n;
      var given = [
        '∠A = ∠D = ' + a + '°，∠B = ∠E = 65°',
        '∠A = ∠D = 60°，AB = ' + 2 * n + '、DE = ' + 4 * n + '、AC = ' + 3 * n + '、DF = ' + 6 * n,
        'AB、BC、CA 分别为 ' + [3 * n, 4 * n, 5 * n].join('、') + '，DE、EF、FD 分别为 ' + [6 * n, 8 * n, 10 * n].join('、')
      ][i];
      return {
        prompt: '△ABC 和 △DEF 中，' + given + '。证明 △ABC∽△DEF，并判断 ∠C 是否等于 ∠F。',
        steps: [
          ['由题设确认 ∠A = ∠D、∠B = ∠E。', '求 DE ÷ AB = DF ÷ AC = 2，且它们的夹角 ∠D = ∠A。',
            '依题意计算 DE ÷ AB = EF ÷ BC = FD ÷ CA = 2。'][i],
          '条件符合' + rule[1] + '，所以用 ' + rule[0] + ' 得 △ABC∽△DEF。',
          '根据已证相似关系，取第三个顶点的对应角，得到 ∠C = ∠F。'
        ],
        ask: '哪条相似判定直接使用题给条件？', answers: [rule[0], similarRules[(i + 1) % 3][0], similarRules[(i + 2) % 3][0]],
        hint: '核对已知的是角、边的比例，还是两者都有。'
      };
    });
  });

  calculation('parallel_segment', '平行截线与相似', function (n, h) {
    var visual = h.svg(path('M120 18L25 112H215Z', '#dbeafe') + path('M73 65H167M92 38l7 7M44 85l7 7') +
      label(120, 15, 'A') + label(23, 129, 'B') + label(216, 129, 'C') +
      label(62, 67, 'D') + label(178, 67, 'E') + label(120, 58, '?') +
      label(120, 132, 2 * n) + label(81, 36, n) + label(40, 89, n),
    '三角形中 DE 平行于 BC，两段 AD 与 DB 等长。');
    return result('△ABC 中 D 在 AB 上，E 在 AC 上，DE∥BC，AD = DB = ' + n + '，BC = ' + 2 * n +
      '。求 DE。示意图，不一定按比例。', n, [2 * n + ' × 1/2', 2 * n + ' × 1/4', 2 * n + ' × 2'],
    '对应比例用 AD ÷ AB。', '平行线给出等同位角，∠A 公共，所以 △ADE∽△ABC。AD ÷ AB = 1/2，因此 DE = BC ÷ 2 = ' + n + '。', visual);
  });

  calculation('bisector_ratio', '角平分线定理求线段', function (n) {
    return result('△ABC 中 AB:AC = 2:3，AD 平分 ∠BAC 并交 BC 于 D，BC = ' + 5 * n + '。求 BD。',
      2 * n, [5 * n + ' × 2/5', 5 * n + ' × 3/5', 5 * n + ' × 2/3'],
      '把整条 BC 看成 2 + 3 份。', '由角平分线定理 BD:DC = AB:AC = 2:3。BD 占 BC 的 2/5，故 BD = ' + 2 * n + '。');
  });

  proof('bisector_why', '用平行线推导角平分线定理', function (n) {
    return {
      prompt: '△ABC 中，AB = ' + 2 * n + '、AC = ' + 3 * n + '，AD 平分 ∠BAC 并交 BC 于 D。过 C 作 AD 的平行线，交 BA 的延长线于 E。说明 BD:DC。',
      steps: ['由 AD∥CE 及 ∠BAD = ∠DAC，得 ∠AEC = ∠ACE，故 AE = AC。',
        '由 AD∥CE，△BAD∽△BEC，得 BA:BE = BD:BC。',
        '用 BE = BA + AE、BC = BD + DC，将上式化成 BA:AE = BD:DC。',
        '代入 AE = AC，得到 BD:DC = AB:AC = 2:3。'],
      ask: '哪对线段先由等角推出相等？', answers: ['AE 与 AC', 'BD 与 DC', 'AB 与 AC'],
      hint: '留意平行线形成的等腰三角形 ACE。'
    };
  });

  calculation('midsegment_mix', '结合全等与相似求线段', function (n) {
    return result('△ABC≌△DEF。M、N 分别是 AB、AC 的中点，EF = ' + 2 * n + '。求 MN。',
      n, [2 * n + ' ÷ 2', 2 * n + ' ÷ 4', 2 * n + ' × 2'], '先由全等找 BC，再找小三角形与原三角形的比例。',
      '全等给出 BC = EF = ' + 2 * n + '。AM ÷ AB = AN ÷ AC = 1/2，且夹角 ∠A 公共，由 SAS 相似得 MN = BC ÷ 2 = ' + n + '。');
  });

  proof('midsegment_proof', '由相似证明中位线定理', function (n) {
    return {
      prompt: '△ABC 中，D、E 分别是 AB、AC 的中点，BC 长 ' + 2 * n + '。说明 DE∥BC 并求 DE。',
      steps: ['D、E 是中点，所以 AD ÷ AB = AE ÷ AC = 1/2。',
        '以 ∠A 为公共夹角，由 SAS 得 △ADE∽△ABC。',
        '相似给出 ∠ADE = ∠ABC，故 DE∥BC；又 DE ÷ BC = 1/2，故 DE = ' + n + '。'],
      ask: '本解法直接使用哪条相似判定？', answers: ['SAS', 'SSS', 'AA'],
      hint: '从中点定义直接得到两边的比例。'
    };
  });

  unit(4, 'hs-geo-similarity', '三角形相似', '📏', '用位似理解相似和比例，借相似证明长度关系。', {
      realm: { ascend: '同形叠峰', galaxy: '相似星群' },
      landmarks: [{ ico: '🎯', text: '位似台' }, { ico: '⚖️', text: '比例桥' }]
    }, [
    ['相似的含义', '相似图形可经历位似和刚性变换后重合。对应角相等，对应边按同一个倍数变化。'],
    ['三种相似判定', 'AA 用两对等角，SAS 用两组边成比例和夹角相等，SSS 用三组边成比例。把一个三角形缩放到对应边等长后，可以用全等判定理解这些条件。'],
    ['列比例', '先写顶点的对应顺序，再用同一方向的对应边之比列方程。相似比为 k 时，周长乘 k，面积乘 k²。'],
    ['角平分线与中位线', '内角平分线把对边分成与两条邻边成比例的两段。三角形中位线可由两条中点比例推出相似，因此平行于第三边且等于其一半。']
  ], [
    ['相似与列比例', 'similar_scale rational_side', 'exploring-angle-preserving-transformations-and-similarity linear_equations_4',
      '把一个图形统一放缩，再用平移、旋转或轴对称重合，就能解释相似中的等角和等比。每一对对应边都提供同一个比，可用来确定未知长度。',
      '△ABC∽△DEF ⇒ DE ÷ AB = EF ÷ BC = FD ÷ CA。', 'AB = 6，DE = 9，BC = 8，求 EF',
      ['按顺序找到 AB 对应 DE。', '从 △ABC 到 △DEF 的比为 9 ÷ 6 = 3/2。', 'BC 对应 EF，因此 EF = 8 × 3/2 = 12。'], '分母含未知量时，先写出分母非零的条件。'],
    ['相似的三种判定', 'similar_rule0 similar_rule1 similar_rule2', 'similar_triangles_1 similar_triangles_2 prove-triangle-similarity',
      '先将其中一个三角形缩放到一条对应边等长。若原条件是 AA，缩放后可用 ASA；若原条件是 SAS 或 SSS，比例会转成对应等边，可用同名全等判定。',
      'AA：两角相等。SAS：两边对应成比例且夹角等。SSS：三边对应成比例。', '边长 3、4、5 与 6、8、10 的两个三角形',
      ['把第二个三角形的三边分别除以第一组的对应边。', '三个比都是 2，符合 SSS 相似。', '将第二个缩至一半可与第一个全等，因此原来的对应角相等。'], '作 SAS 判定时检查相等的是两条给定边的夹角。'],
    ['相似三角形求边', 'similar_scale parallel_segment rational_side', 'solving_similar_triangles_1 solving_similar_triangles_2',
      '在大三角形里截出与一边平行的线段，平行线产生相等的同位角，通常可以用 AA 找到相似。分段数据先换成整条对应边的长度。',
      'DE∥BC，D 在 AB 上、E 在 AC 上 ⇒ DE ÷ BC = AD ÷ AB。', 'AD = 4、DB = 2、BC = 9，求 DE',
      ['先得 AB = AD + DB = 6。', '由平行和公共角 A，可判 △ADE∽△ABC。', 'DE = BC × AD ÷ AB = 9 × 4 ÷ 6 = 6。'], 'AD 对应整条 AB，DB 通常不直接出现在这组比例中。'],
    ['角平分线定理', 'bisector_ratio bisector_why', 'angle_bisector_theorem',
      '过 C 作 AD 的平行线交 BA 的延长线于 E，平行和等角使 AE = AC。再用 △BAD 与 △BEC 相似，把对应边比例变成两段之比。',
      'AD 平分 ∠BAC 且 D 在 BC 上 ⇒ BD:DC = AB:AC。', 'AB:AC = 2:3、BC = 20，求 BD',
      ['角平分线把 BC 分成 2:3 两段。', '整段共 5 份，每份为 20 ÷ 5 = 4。', 'BD 占靠 AB 的 2 份，因此 BD = 8。'], '角平分线只有在两邻边相等时才平分对边。'],
    ['全等相似综合证明', 'midsegment_mix midsegment_proof', 'solving-problems-with-similar-and-congruent-triangles prove-length-theorems-using-similarity',
      '全等给出绝对相等的长度，相似给出倍数。两条边的中点提供比例 1/2，加上顶角便可推出相似，再把结果传到其他图形。',
      '中位线平行于第三边，长为第三边的一半。', '△ABC≌△DEF，EF = 14，求 AB 和 AC 中点间距',
      ['对应边 BC = EF = 14。', '由两边上的中点和夹角相等，含中位线的小三角形与原三角形相似，相似比 1/2。', '中位线长 14 × 1/2 = 7。'], '全等式和相似式分别核对对应顺序。'],
    ['相似证明挑战', 'similar_rule0 similar_rule1 similar_rule2 parallel_segment bisector_ratio midsegment_proof', '',
      '先从平行、公共角、角平分线和中点找已知关系，再决定判定方法。写好对应顺序后求比例，最后用线段长短检查方向是否颠倒。',
      '证相似 → 定对应 → 列比例 → 查长度。', 'AD:AB = AE:AC = 2:3，BC = 12，验证 DE 与 BC 的关系',
      ['两组边成比例，且 ∠A 公共，由 SAS 得 △ADE∽△ABC。', '对应角 ∠ADE 与 ∠ABC 相等，所以 DE∥BC。', 'DE 与 BC 对应，DE = 12 × 2/3 = 8，小于 12。'], '动手算之前先判断所求是较长边还是较短边。']
  ]);


  calculation('spatial_diagonal', '长方体的两次勾股', function (n) {
    var a = 2 * n, b = 2 * n + 1;
    return result('一个长方体的底面对角线长 ' + a + '，空间对角线长 ' + b + '。求高的平方。',
      b * b - a * a, [b + '² − ' + a + '²', b + '² + ' + a + '²', '(' + b + ' − ' + a + ')²'],
      '高与底面内经过垂足的底面对角线垂直。', '高、底面对角线和空间对角线构成直角三角形。高的平方为 ' +
      b + '² − ' + a + '² = ' + (b * b - a * a) + '。');
  });

  calculation('pythagoras', '勾股定理的实际应用', function (n, h) {
    return result('一根长 ' + 5 * n + ' 米的直梯靠在竖直墙上，梯脚距墙底 ' + 3 * n + ' 米。梯顶距水平地面多少米？',
      4 * n, ['√(' + 5 * n + '² − ' + 3 * n + '²)', '√(' + 5 * n + '² + ' + 3 * n + '²)', 5 * n + ' − ' + 3 * n],
      '梯子的长度是斜边。', '梯高的平方 = 梯长平方 − 水平距离平方，因此梯高 = √(25 − 9) × ' + n + ' = ' + 4 * n + ' 米。',
      rightTriangle(h, 4, 3, 3 * n, '?', 5 * n));
  });

  calculation('special_right', '特殊直角三角形的边长', function (n, h) {
    if (h.pick([true, false])) {
      return result('等腰直角三角形的两条直角边均长 ' + n + '。求斜边是 √2 的多少倍。', n,
        ['√(' + n + '² + ' + n + '²) ÷ √2', '(' + n + ' + ' + n + ') ÷ √2', '√(' + n + '² + ' + n + '²) ÷ 2'],
        '对相等的两条直角边用勾股定理。', '斜边平方为 2 × ' + n + '²，取正平方根为 ' + n + '√2。',
        rightTriangle(h, 1, 1, n, n, '?', '45°'));
    }
    return result('直角三角形中一个锐角为 30°，斜边长 ' + 2 * n + '。求 30° 的对边长。',
      n, [2 * n + ' ÷ 2', 2 * n + ' ÷ √2', 2 * n + ' ÷ √3'], '把图形沿较长直角边翻折，拼成等边三角形。',
      '两个 30° 拼成 60°，以斜边为腰的等腰三角形成为等边三角形，所以 30° 的对边长为斜边的一半，即 ' + n + '。',
      rightTriangle(h, 1, Math.sqrt(3), '', '?', 2 * n, '30°'));
  });

  calculation('right_scale', '相同锐角确定边长比', function (n) {
    return result('两个直角三角形各有一个相等的锐角 A。第一个中 A 的对边长 3，斜边长 5。第二个中 A 的对边长 ' +
      3 * n + '。求第二个的斜边长。', 5 * n, [3 * n + ' × 5/3', 3 * n + ' × 3/5', 3 * n + ' × 4/3'],
      '两个直角相等，两个锐角 A 相等。', '由 AA 相似，第二个的各边是第一个的 ' + n + ' 倍，斜边长 5 × ' + n + ' = ' + 5 * n + '。');
  });

  var trigLabels = ['正弦', '余弦', '正切'];
  var trigSymbols = ['sin', 'cos', 'tan'];
  function rightSides(h, n) {
    var t = h.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [4, 3, 5]]);
    return t.map(function (v) { return v * n; });
  }

  skill('trig_ratios', '辨认锐角三角函数', function (h, id) {
    var t = rightSides(h, h.int(id, 1, 18));
    var ratios = [t[0] + '/' + t[2], t[1] + '/' + t[2], t[0] + '/' + t[1]];
    var prompt = '在直角三角形中，锐角 A 的对边、邻边、斜边依次长 ' + t.join('、') + '。';
    var opts = options('先以 A 为参考角定位各边。', '正弦 = 对边 ÷ 斜边 = ' + ratios[0] + '，余弦 = 邻边 ÷ 斜边 = ' +
      ratios[1] + '，正切 = 对边 ÷ 邻边 = ' + ratios[2] + '。', rightTriangle(h, t[0], t[1], t[1], t[0], t[2], 'A'));
    if (h.pick([true, false])) return h.match(id, prompt + '将函数名称与比值配对。', trigLabels.map(function (name, i) {
      return [name, ratios[i]];
    }), opts);
    var i = h.pick([0, 1, 2]);
    return h.frac(id, prompt + '求 ' + trigSymbols[i] + ' A。', i === 1 ? t[1] : t[0], i === 2 ? t[1] : t[2], opts);
  });

  calculation('trig_side', '用三角函数求边', function (n, h) {
    var t = rightSides(h, n);
    return result('直角三角形的锐角 A 满足 sin A = ' + h.fmt(t[0] / n + '/' + t[2] / n) +
      '，斜边长 ' + t[2] + '。求 A 的对边。', t[0],
      [t[2] + ' × sin A', t[2] + ' ÷ sin A', t[2] + ' × cos A'],
      '正弦等于对边除以斜边。', '对边 = 斜边 × sin A = ' + t[0] + '。',
      rightTriangle(h, t[0], t[1], '', '?', t[2], 'A'));
  });

  calculation('trig_angle', '由边长求锐角', function (n, h) {
    var t = rightSides(h, n);
    var deg = Math.round(Math.atan(t[0] / t[1]) * 180 / Math.PI);
    return result('直角三角形中，A 的对边长 ' + t[0] + '，邻边长 ' + t[1] + '。使用反三角函数求 A，结果取最接近的整数度。',
      deg, ['arctan(' + t[0] + '/' + t[1] + ')', 'arctan(' + t[1] + '/' + t[0] + ')',
        'arccos(' + t[0] + '/' + t[2] + ')'],
      '不涉及斜边的边长比是正切。', 'tan A = ' + t[0] + '/' + t[1] + '。正切在锐角范围内严格递增，用角度制计算反正切，取整为 ' + deg + '°。',
      rightTriangle(h, t[0], t[1], t[1], t[0], '', '?'));
  });

  calculation('complement', '互余角的正弦与余弦', function (n) {
    var a = 20 + n;
    return result('直角三角形中，两个锐角为 A 和 B，A = ' + a + '°。若 cos B = sin A，求 B 的度数。',
      90 - a, ['90 − ' + a, '180 − ' + a, '90 + ' + a], '两个锐角互余。',
      'A 的对边正是 B 的邻边，两者共用斜边，故 cos B = sin A。由内角和，B = 90° − ' + a + '° = ' + (90 - a) + '°。');
  });

  calculation('incline', '坡道情境中的直角三角形', function (n, h) {
    return result('一段直坡与水平面成 30°，沿坡面量得长度 ' + 2 * n + ' 米。两端的高度差是多少米？',
      n, [2 * n + ' × sin 30°', 2 * n + ' × cos 30°', 2 * n + ' × tan 30°'],
      '沿坡的距离是斜边。', '高度差是角 30° 的对边，所以高度差 = ' + 2 * n + ' × sin 30° = ' + n + ' 米。',
      rightTriangle(h, 1, Math.sqrt(3), '', '?', 2 * n, '30°'));
  });

  unit(5, 'hs-geo-trig', '解直角三角形', '📐', '用勾股定理、特殊角和锐角三角函数求边、求角。', {
      realm: { ascend: '直角云峰', galaxy: '测距星塔' },
      landmarks: [{ ico: '📐', text: '勾股崖' }, { ico: '🔭', text: '仰角台' }]
    }, [
    ['勾股定理', '直角两边平方和等于斜边平方。在长方体里先求底面对角线，再把它与高组成另一个直角三角形。'],
    ['特殊角', '把等边三角形沿高一分为二，得到边长比 1:√3:2 的直角三角形。等腰直角三角形的边长比为 1:1:√2。'],
    ['三种锐角函数', '正弦、余弦、正切依次用对边与斜边、邻边与斜边、对边与邻边的比。固定一锐角时，直角三角形相似，因此每种比值固定。'],
    ['求边与求角', '求边时改写三角函数的比值关系。求角时用反三角函数，并把计算器切到题目要求的角度或弧度模式。']
  ], [
    ['平面与空间的勾股', 'pythagoras spatial_diagonal', 'pythagorean-theorem-in-3d pythagorean-theorem-word-problems',
      '用同边长的大正方形摆放四个相同直角三角形，比较剩下的面积，可得两直角边平方和等于斜边平方。长方体中垂直于底面的高也可与底面对角线构成直角。',
      '直角三角形满足 a² + b² = c²。长方体空间对角线平方为 a² + b² + h²。', '长方体底面为 3×4，高 12，求空间对角线',
      ['底面对角线为 √(3² + 4²) = 5。', '高与底面对角线垂直，构成两条直角边。', '由勾股定理得空间对角线为 √(5² + 12²) = 13。'], '平方前先确认哪条是斜边。'],
    ['特殊角与相似比例', 'special_right right_scale', 'pythagorean_theorem_2 use-ratios-in-right-triangles',
      '等边三角形的一条高平分顶角和对边，所以 30° 对边是斜边的一半。具有同一个锐角的直角三角形由 AA 相似，能沿用特殊三角形的比例。',
      '30°、60°、90° 对边比为 1:√3:2；45°、45°、90° 对边比为 1:1:√2。', '斜边 10，锐角之一为 30°，求两直角边',
      ['30° 对边长为 10 ÷ 2 = 5。', '由勾股定理，另一边的平方为 100 − 25 = 75。', '取正平方根得到 5√3。'], '30° 对的是短直角边。'],
    ['锐角三角函数', 'trig_ratios complement', 'trigonometry_1',
      '给定一个锐角和直角，三个角便全确定，所以对应直角三角形相似。选择某个锐角作为基准，就能把三种边长比看成这个角的函数。',
      'sin A = 对边/斜边，cos A = 邻边/斜边，tan A = 对边/邻边。', '对边 3、邻边 4、斜边 5',
      ['相对于 A 标出三类边。', '正弦与余弦的分母同为斜边，分别得到 3/5 和 4/5。', '正切用对边除以邻边，得到 3/4。'], '换参考角时，两条直角边会互换角色。'],
    ['用三角函数求边', 'trig_side incline', 'trigonometry_2',
      '求边先挑出连接已知边与未知边的三角函数，再用等式变形。三角函数值本身是两条边的比。',
      '对边 = 斜边 × sin A；对边 = 邻边 × tan A。', '斜边 18，A = 30°，求 A 的对边',
      ['斜边和对边通过正弦联系。', 'sin 30° = 1/2，由特殊直角三角形知对边是斜边的一半。', '对边长 18 × 1/2 = 9。'], '由对边反求斜边时，要除以正弦值。'],
    ['用反函数求锐角', 'trig_angle special_right', 'solve-for-an-angle-in-a-right-triangle',
      '已知两条边先求它们的比值。正弦、余弦、正切在锐角范围各自严格单调，因此在这个范围可从比值反求唯一锐角。',
      'A = arctan(对边/邻边)，也可按已知边选 arcsin 或 arccos。', '对边 4、邻边 4，求锐角 A',
      ['由两条直角边求 tan A = 4 ÷ 4 = 1。', '等腰直角三角形给出 tan 45° = 1。', '锐角范围的正切值不会重复，因此 A = 45°。'], '求成度数时确认计算器处在角度制。'],
    ['互余和测量应用', 'complement incline', 'relate-ratios-in-right-triangles applying-right-triangles',
      '同一个直角三角形里，一个锐角的对边正是另一个的邻边。建模时先辨明题目给的是相对于水平还是竖直的角，再选择参考角。',
      'sin A = cos(90° − A)。', '梯子与墙成 60°，梯长 14 米，求高度',
      ['墙与水平地面垂直，梯子与水平地面成 30°。', '高度是 30° 的对边，也就是 60° 的邻边。', '高度 = 14 × sin 30° = 14 × cos 60° = 7 米。'], '仰角、俯角的参考线是水平线。'],
    ['直角三角形挑战', 'pythagoras spatial_diagonal special_right trig_ratios trig_angle incline', '',
      '先把空间或应用题拆成直角三角形，标出直角、参考角和所求边。仅有边长时先考虑勾股定理，含有边与角时选择合适的三角函数。',
      '两边求第三边用勾股定理，含角时用 sin、cos、tan 及其反函数。', '坡面长 10 米、升高 6 米，求水平距离与坡角',
      ['水平距离是直角边，由勾股定理得 √(10² − 6²) = 8 米。', '坡角以水平线为基准，sin A = 6/10。', '用反正弦得 A ≈ 37°，与坡高小于水平距离相符。'], '最后一步才对角度取近似值。']
  ]);


  calculation('distance', '用坐标求两点距离', function (n, h) {
    var t = rightSides(h, n);
    return result('A(0, 0)、B' + xy([t[1], t[0]]) + '，求 AB。', t[2],
      ['√(' + t[1] + '² + ' + t[0] + '²)', t[1] + ' + ' + t[0], '√(' + Math.max(t[0], t[1]) + '² − ' + Math.min(t[0], t[1]) + '²)'],
      '横、纵坐标差是两条直角边。', '由勾股定理，AB = √(' + t[1] + '² + ' + t[0] + '²) = ' + t[2] + '。',
      rightTriangle(h, t[0], t[1], t[1], t[0], '?（AB）', 'A'));
  });

  function dividePoint(name, title, parts) {
    skill(name, title, function (h, id) {
      var m = h.int(id, -3, 2);
      var n = h.pick([-2, -1, 0, 1, 2]);
      var d = parts + 1;
      var a = [m, n];
      var b = [m + d, n - d];
      var answer = [m + 1, n - 1];
      var p = 'A' + xy(a) + '、B' + xy(b) + '，M 在 AB 上，AM:MB = 1:' + parts + '。';
      var why = 'AM 占 AB 的 1/' + d + '，两个坐标分别沿 A 到 B 的位移走 1/' + d + '，得 M' + xy(answer) + '。';
      if (h.pick([true, false])) return h.point(id, p + '标出 M。', answer, {
        marks: [{ x: a[0], y: a[1], label: 'A' }, { x: b[0], y: b[1], label: 'B' }],
        hint: '从 A 出发，沿 AB 走总长的 1/' + d + '。', explanationHtml: why
      });
      return choose(h, id, p + '选择 M 的坐标。', [xy(answer), xy([a[0] - 1, a[1] + 1]),
        xy([b[0] + 1, b[1] - 1])], options('从 A 出发，分别求横向和纵向的增量。', why));
    });
  }

  dividePoint('midpoint', '中点坐标', 1);
  dividePoint('divide', '按比例内分线段', 2);

  calculation('coordinate_polygon', '坐标平面中的周长和面积', function (n, h) {
    var area = h.pick([true, false]);
    return result('A(0, 0)、B' + xy([4 * n, 0]) + '、C' + xy([4 * n, 3 * n]) + '。求 △ABC 的' +
      (area ? '面积。' : '周长。'), area ? 6 * n * n : 12 * n,
    area ? [4 * n + ' × ' + 3 * n + ' ÷ 2', 4 * n + ' × ' + 3 * n, 4 * n + ' × ' + 5 * n + ' ÷ 2'] :
      [4 * n + ' + ' + 3 * n + ' + ' + 5 * n, '2 × (' + 4 * n + ' + ' + 3 * n + ')', 4 * n + ' + ' + 3 * n],
    '用坐标差读出水平底边与竖直高。', 'AB = ' + 4 * n + '、BC = ' + 3 * n + '，两边垂直。' +
      (area ? '底乘高再除以 2 得面积 ' + 6 * n * n + '。' : '由勾股得 AC = ' + 5 * n + '，三边相加为 ' + 12 * n + '。'),
    rightTriangle(h, 3, 4, 4 * n, 3 * n, area ? '' : '?（AC）', 'A'));
  });

  skill('circle_position', '点在圆内、圆上或圆外', function (h, id) {
    var n = h.int(id, 2, 19);
    var delta = h.pick([-1, 0, 1]);
    var r = 5 * n + delta;
    var prompt = '圆心为 O(0, 0)、半径为 ' + r + '，点 P' + xy([3 * n, 4 * n]) + '。';
    var why = '由勾股定理，OP = √((' + 3 * n + ')² + (' + 4 * n + ')²) = ' + 5 * n + '，与半径 ' + r + ' 比较，P 在圆' +
      (delta === 0 ? '上。' : delta > 0 ? '内。' : '外。');
    var opts = options('比较点到圆心的距离和半径。', why);
    if (h.pick([true, false])) return numeric(h, id, prompt + '求 OP。', 5 * n, opts);
    var choices = ['圆外', '圆上', '圆内'];
    return choose(h, id, prompt + 'P 在哪里？', [choices[delta + 1]].concat(choices.filter(function (_, i) {
      return i !== delta + 1;
    })), opts);
  });

  skill('line_relation', '用斜率判断直线关系', function (h, id) {
    var n = h.int(id, 2, 19);
    var i = h.pick([0, 1, 2]);
    var slope = [String(n), '−1/' + n, String(n + 1)][i];
    var verdict = ['平行', '垂直', '既不平行也不垂直'];
    var p = '直线 l、m 分别为 y = ' + n + 'x + 1、y = (' + h.fmt(slope.replace('−', '-')) + ')x + 3。';
    var opts = options('比较斜率是否相同、乘积是否为 −1。', '两斜率为 ' + n + ' 和 ' + h.fmt(slope.replace('−', '-')) +
      '。' + ['相同斜率且截距不同，故平行。', '乘积为 −1，故垂直。', '斜率不相等且乘积不是 −1，故既不平行也不垂直。'][i]);
    if (h.pick([true, false])) return choose(h, id, p + '判断两直线的位置关系。',
      [verdict[i], verdict[(i + 1) % 3], verdict[(i + 2) % 3]], opts);
    return h.match(id, p + '把平行和垂直判据与适用条件配对。', [['两条不同的非竖直直线平行', '斜率相等'],
      ['两条非竖直直线垂直', '斜率乘积为 −1']], opts);
  });

  skill('coordinate_shape', '用边长判定坐标图形', function (h, id) {
    var n = h.int(id, 2, 19);
    var square = h.pick([true, false]);
    var b = square ? n : n + 1;
    var prompt = '按顺序连接 (0, 0)、(' + n + ', 0)、(' + n + ', ' + b + ')、(0, ' + b + ') 得四边形。';
    var opts = options('用同一横坐标或同一纵坐标辨认边的方向。', '各边交替水平和竖直，四个角都是直角。邻边分别长 ' +
      n + ' 和 ' + b + (square ? '，等长，因此它是正方形。' : '，不等长，因此它是非正方形的矩形。'));
    if (h.pick([true, false])) return choose(h, id, prompt + '选最准确的分类。',
      [square ? '正方形' : '非正方形的矩形', square ? '非正方形的矩形' : '正方形', '只有一组对边平行的梯形'], opts);
    return h.multi(id, prompt + '选择正确描述。', ['四角都是直角', square ? '四边等长' : '两组对边的长度不同'],
      ['只有一组对边平行', square ? '邻边长度不同' : '四边等长'], opts);
  });

  calculation('line_equation', '过一点写平行线或垂线', function (n, h) {
    var parallel = h.pick([true, false]);
    var m = parallel ? 2 : -1 / 2;
    var b = n - m * 2;
    return result('过 P(2, ' + n + ') 作 y = 2x − 9 的' + (parallel ? '平行线' : '垂线') +
      '，所求直线写成 y = kx + b。求 b。', b,
    ['用 k = ' + m + '，再令 b = ' + n + ' − 2k', '用 k = ' + m + '，再令 b = ' + n + ' + 2k',
      '用 k = ' + (parallel ? '-1/2' : '2') + '，再令 b = ' + n + ' − 2k'],
    '先按平行或垂直求斜率，再把已知点代入。', '所求斜率为 ' + m + '，代入  ' + n + ' = 2k + b，得 b = ' + b + '。');
  });

  unit(6, 'hs-geo-analytic-geometry', '解析几何入门', '📍', '用坐标求距离与分点，用斜率判断位置并列直线方程。', {
      realm: { ascend: '经纬仙台', galaxy: '坐标航站' },
      landmarks: [{ ico: '📈', text: '斜率坡' }, { ico: '📍', text: '分点亭' }]
    }, [
    ['两点间距离', '以坐标差的绝对值作为直角边，用勾股定理求两点距离。横坐标差与纵坐标差须分别平方。'],
    ['分点坐标', '中点的横、纵坐标分别是端点坐标的平均值。内分点可从起点沿两坐标方向各走同一比例。'],
    ['平行和垂直', '不同的非竖直直线斜率相等时平行，两条非竖直线的斜率乘积为 −1 时垂直。竖直线没有斜率，与水平线垂直。'],
    ['列直线方程', '非竖直线写成 y = kx + b，k 度量每单位横向位移对应的纵向变化。给定一点即可在斜率已知时确定 b。']
  ], [
    ['距离与中点公式', 'distance midpoint', 'distance_formula midpoint_formula',
      '用水平和竖直线连接两个点可构造直角三角形。中点将从起点到终点的两个方向增量同时减半。',
      'AB = √[(x₂ − x₁)² + (y₂ − y₁)²]。M = ((x₁ + x₂)/2, (y₁ + y₂)/2)。', 'A(1, 2)、B(7, 10)，求长度和中点',
      ['坐标差为 6、8，长度为 √(6² + 8²) = 10。', '横坐标平均为 (1 + 7) ÷ 2 = 4。', '纵坐标平均为 (2 + 10) ÷ 2 = 6，故中点是 (4, 6)。'], '中点是坐标，长度是数值。'],
    ['线段的定比分点', 'divide midpoint', 'dividing-line-segments',
      '内分点位于两端之间，沿从起点到终点的方向前进。走完全长的几分之几，两个方向的坐标增量都乘同一分数。',
      '若 AP:PB = m:n，则 P = A + [m/(m + n)](B − A)。', 'A(0, 1)、B(6, 4)，AP:PB = 1:2',
      ['从 A 到 P 占全程 1/3。', '把横、纵坐标差 6、3 分别乘 1/3，得 2、1。', '加回起点坐标，得到 P(2, 2)。'], '求全程比例时分母是 m + n。'],
    ['坐标中的长度和面积', 'coordinate_polygon circle_position distance', 'find-area-and-perimeter-on-the-coordinate-plane geometry-problems-on-the-coordinate-plane coordinate-plane-word-problems-with-polygons',
      '坐标差可以直接给出水平边、竖直边长度，斜边再用距离公式。判断点与圆的位置时，用同一公式比较点到圆心的距离与半径。',
      '三角形面积 = 底 × 高 ÷ 2。点在圆内、圆上、圆外分别对应距离小于、等于、大于半径。',
      'A(0, 0)、B(4, 0)、C(4, 3) 的三角形', ['AB 水平长 4，BC 竖直长 3，两边垂直。', '面积为 4 × 3 ÷ 2 = 6。', 'AC = 5，因此三角形周长为 4 + 3 + 5 = 12。'], '周长要量斜边，面积中的高必须垂直于底。'],
    ['斜率与图形分类', 'line_relation coordinate_shape', 'classifying-lines-as-parallel--perpendicular--or-neither classify-figures-by-coordinates',
      '斜率相同意味着方向相同。非水平、非竖直的方向向量 (1, k) 旋转 90° 会变为 (−k, 1)，所以垂线斜率为 −1/k。',
      '不同非竖直线平行：k₁ = k₂。非竖直线垂直：k₁k₂ = −1。', '用斜率验证 y = 2x + 1 与 y = −x/2 + 4 垂直',
      ['分别读出 x 的系数 2 与 −1/2。', '计算 2 × (−1/2) = −1。', '两斜率满足垂直条件，所以两线相交成直角。'], '一条直线竖直时应直接看另一条是否水平。'],
    ['列平行线与垂线方程', 'line_equation line_relation', 'line_relationships writing-equations-for-parallel-or-perpendicular-lines',
      '平行或垂直关系先确定方向，也就是斜率。再代入所经过的点，把直线固定在唯一的位置。',
      '点斜式 y − y₀ = k(x − x₀)。竖直线写成 x = x₀。', '过 (2, 3) 作 y = 2x + 1 的垂线',
      ['原斜率为 2，垂线斜率为 −1/2。', '写出 y − 3 = −(x − 2)/2。', '展开得 y = −x/2 + 4，且 x = 2 时 y = 3。'], '若求平行线，需检查是否和给定直线重合。'],
    ['解析几何挑战', 'distance midpoint divide coordinate_polygon line_relation line_equation', '',
      '先在坐标中读出水平和竖直关系，再用距离或斜率验证猜想。求直线时检查给定点，求分点时检查它是否在两端点之间。',
      '求长看距离，找方向看斜率，定位直线再用已知点。', 'A(0, 0)、B(4, 2)，列 AB 的垂直平分线',
      ['求中点 M(2, 1)。', 'AB 的斜率为 2/4 = 1/2，所以垂线的斜率为 −2。', '过 M 写 y − 1 = −2(x − 2)，化得 y = −2x + 5。'], '垂直平分线同时要求垂直和过中点。']
  ]);


  function squaredTerm(variable, center) {
    return center === 0 ? variable + '²' : '(' + variable + (center > 0 ? ' − ' : ' + ') + Math.abs(center) + ')²';
  }

  function circleEquation(a, b, r) { return squaredTerm('x', a) + ' + ' + squaredTerm('y', b) + ' = ' + r * r; }

  // 网格间距相同，圆心及半径都能按坐标刻度读出。
  function coordinateCircle(h, a, b, r) {
    var grid = '';
    var i;
    for (i = -5; i <= 5; i += 1) {
      var x = 120 + 11 * i;
      var y = 75 - 11 * i;
      grid += '<path d="M' + x + ' 20V130M65 ' + y + 'H175" stroke="#dbeafe"/>';
    }
    return h.svg(grid + path('M61 75H180M120 135V15') +
      '<circle cx="' + (120 + 11 * a) + '" cy="' + (75 - 11 * b) + '" r="' + 11 * r +
      '" fill="none" stroke="#1d4ed8" stroke-width="2"/>' +
      label(188, 79, 'x') + label(128, 17, 'y') + label(112, 87, '0') +
      label(142, 94, '2') + label(99, 57, '2'), '同一刻度的平面直角坐标系，每小格表示一单位。');
  }

  skill('circle_graph', '从圆的图像读圆心和半径', function (h, id) {
    var a = h.int(id, -3, 3), b = h.int(id + '_b', -3, 3), r = h.pick([1, 2]);
    var p = '观察坐标系中的圆。每小格表示 1 个单位。';
    var opts = options('找圆的横向和纵向极值，中点给出圆心。', '圆的左右端点横坐标为 ' + (a - r) + '、' + (a + r) +
      '；最低和最高的纵坐标为 ' + (b - r) + '、' + (b + r) + '。两对极值取中点得圆心 ' + xy([a, b]) +
      '，横向跨度的一半就是半径 ' + r + '。', coordinateCircle(h, a, b, r));
    if (h.pick([true, false])) return numeric(h, id, p + '求半径。', r, opts);
    return choose(h, id, p + '选择圆心。', [xy([a, b]), xy([a - r, b]), xy([a, b + r])], opts);
  });

  skill('circle_plot', '用圆心和半径定位圆', function (h, id) {
    var a = h.int(id, -3, 3), b = h.int(id + '_b', -3, 3), r = h.pick([1, 2]);
    var p = h.pick([true, false]) ? '画圆 ' + circleEquation(a, b, r) + '。' :
      '画以 C' + xy([a, b]) + ' 为圆心、' + r + ' 为半径的圆。';
    var why = '在 y = ' + b + ' 上，从圆心向右数 ' + r + ' 格，得到圆上最右点 ' + xy([a + r, b]) + '。';
    if (h.pick([true, false])) return h.point(id, p + '在网格上标出圆的最右点。', [a + r, b], {
      marks: p.indexOf('画以') === 0 ? [{ x: a, y: b, label: 'C' }] : [],
      hint: '先定位圆心，再向右走一个半径。', explanationHtml: why
    });
    return h.match(id, p + '将画圆所需的两个量与数值配对。', [['圆心坐标', xy([a, b])], ['半径', String(r)]],
      options('标准式右端为半径平方。', '圆心是 ' + xy([a, b]) + '，半径为 ' + r + '。' + why));
  });

  skill('circle_standard', '标准方程与圆心半径', function (h, id) {
    var a = h.int(id, 1, 18), b = h.pick([-3, -2, 1, 2]), r = h.pick([2, 3, 4]);
    var p = '圆心为 C' + xy([a, b]) + '，圆经过点 P' + xy([a + r, b]) + '。';
    var why = 'CP 水平，半径为 ' + r + '。圆上任一点到 C 的距离平方为 ' + r * r + '，所以 ' + circleEquation(a, b, r) + '。';
    var opts = options('先求 CP，再对圆上一般点写距离关系。', why);
    if (h.pick([true, false])) return choose(h, id, p + '哪个是圆的标准方程？',
      [circleEquation(a, b, r), circleEquation(-a, -b, r), squaredTerm('x', a) + ' + ' + squaredTerm('y', b) + ' = ' + r], opts);
    return numeric(h, id, p + '求标准方程等号右侧的常数。', r * r, opts);
  });

  function signed(n) { return n < 0 ? ' − ' + Math.abs(n) : ' + ' + n; }

  skill('circle_expand', '配方求圆心与半径', function (h, id) {
    var a = h.int(id, -3, 3), b = h.pick([-3, -2, -1, 1, 2, 3]), r = h.pick([1, 2]);
    var rhs = r * r - a * a - b * b;
    var p = '圆的展开式是 x² + y²' + (a ? signed(-2 * a) + 'x' : '') + signed(-2 * b) + 'y = ' + rhs + '。';
    var why = '分别补上 ' + a * a + ' 和 ' + b * b + '，等号右侧也加上这两项，得到 ' + circleEquation(a, b, r) +
      '。圆心为 ' + xy([a, b]) + '，半径为 ' + r + '。';
    if (h.pick([true, false])) return h.point(id, p + '在网格上标出圆心。', [a, b], {
      hint: '分别取一次项系数的一半配方。', explanationHtml: why
    });
    return choose(h, id, p + '哪幅圆的描述正确？', ['圆心 ' + xy([a, b]) + '，半径 ' + r,
      '圆心 ' + xy([-a, -b]) + '，半径 ' + r, '圆心 ' + xy([a, b]) + '，半径 ' + (r + 1)],
    options('把一般式化为两个完全平方之和。', why));
  });

  skill('parabola', '焦点和准线确定抛物线', function (h, id) {
    var a = h.int(id, -8, 9), p = h.pick([1, 2, 3]);
    var prompt = '抛物线的焦点为 F' + xy([a, p]) + '，准线为 y = −' + p + '。';
    var why = '设 P(x, y) 在抛物线上，则 ' + squaredTerm('x', a) + ' + (y − ' + p + ')² = (y + ' + p +
      ')²，两边展开消去 y² 与常数，得 ' + squaredTerm('x', a) + ' = ' + 4 * p + 'y。';
    var opts = options('抛物线上的点到焦点和到准线的距离相等。', why);
    if (h.pick([true, false])) return choose(h, id, prompt + '选出方程。',
      [squaredTerm('x', a) + ' = ' + 4 * p + 'y', squaredTerm('x', a) + ' = ' + 2 * p + 'y',
        squaredTerm('x', a) + ' = −' + 4 * p + 'y'], opts);
    return numeric(h, id, prompt + '若方程写成 ' + squaredTerm('x', a) + ' = ky，求 k。', 4 * p, opts);
  });

  unit(7, 'xff63fac4:hs-geo-conic-sections', '圆的方程与抛物线', '🎯', '把到点和到直线的距离条件写成曲线方程。', {
      realm: { ascend: '曲线天镜', galaxy: '曲线轨道' },
      landmarks: [{ ico: '🎯', text: '焦点台' }, { ico: '⭕', text: '圆心池' }]
    }, [
    ['圆是等距点集', '圆上各点到圆心的距离同为半径。把距离公式两边平方，就得到圆的标准方程。'],
    ['读图和画图', '左右两端点的横坐标中点与上下两端点的纵坐标中点组成圆心。圆心沿坐标方向移动一个半径可确定四个边界点。'],
    ['圆的一般式', '分别对 x 和 y 的二次、一次项配方。等式右边是半径的平方，须大于 0 才表示一个半径为正的实圆。'],
    ['抛物线', '到给定点与给定直线等距的点构成抛物线，给定点和直线分别叫焦点和准线。平方后消去公共项可以求方程。']
  ], [
    ['圆的图像和特征', 'circle_graph circle_plot', 'graph-a-circle-according-to-its-features find-the-features-of-a-circle-from-its-graph',
      '圆在四个坐标方向伸出同样的距离。画圆可先找中心和四个相距一个半径的边界点，读图也可反过来用这四点确定半径。',
      '横向范围 [a − r, a + r]，纵向范围 [b − r, b + r]。', '圆最左点横坐标为 −1，最右点横坐标为 5，最低点纵坐标为 −4',
      ['圆心横坐标为 (−1 + 5) ÷ 2 = 2。', '半径为 (5 − (−1)) ÷ 2 = 3。', '圆心纵坐标比最低点高 3，故圆心为 (2, −1)。'], '图的横纵刻度须相同，才能用视觉比较距离。'],
    ['圆的标准方程', 'circle_standard circle_plot', 'equation_of_a_circle_1 graphing_circles write-the-equation-of-a-circle',
      '圆是到定点距离为正数 r 的点的集合。对距离等式平方，横纵坐标的差各形成一个完全平方。',
      '(x − a)² + (y − b)² = r²。', '圆心 (2, −1)，圆上有点 (5, −1)',
      ['两点在同一水平线上，半径为 5 − 2 = 3。', '把圆心坐标依次代入 a、b。', '写出 (x − 2)² + (y + 1)² = 9。'], '括号中的常数符号与圆心对应坐标的符号相反。'],
    ['配方还原圆的特征', 'circle_expand circle_graph', 'equation_of_a_circle_2 graphing_circles_2',
      '一般式把两个平方拆开了。将各一次项系数减半再平方，就能把常数补回等式两边，还原圆的标准式。',
      'x² + Dx = (x + D/2)² − (D/2)²。y 项同理。', 'x² + y² − 4x + 2y = 4',
      ['x 项需补 4，y 项需补 1。', '等式两边同时加 5，得 (x − 2)² + (y + 1)² = 9。', '圆心为 (2, −1)，半径为 3。'], '对两边补上同样的量后，再读半径。'],
    ['抛物线的焦点和准线', 'parabola circle_standard', 'equation-of-parabola-from-focus-and-directrix',
      '抛物线上的点到定点和到定直线的距离相等。到准线的距离取垂线段长度。对于水平准线，这个距离是纵坐标之差的绝对值。',
      '焦点 (a, p)、准线 y = −p，p &gt; 0 ⇒ (x − a)² = 4py。', '焦点 (1, 2)、准线 y = −2，求抛物线方程',
      ['令 P(x, y) 为曲线上一点，写出 PF² = (x − 1)² + (y − 2)²。', '点到准线的距离平方是 (y + 2)²，与 PF² 相等。', '展开消去公共项，得到 (x − 1)² = 8y。'], '这里的 p 是顶点到焦点的距离。'],
    ['曲线方程挑战', 'circle_graph circle_plot circle_standard circle_expand parabola', '',
      '观察题目给的是定长、圆的一般式，还是焦点到准线的等距条件。先写相应的距离关系或完成配方，再读取坐标和长度。',
      '定点定长写圆；到定点和定直线等距写抛物线。', '由 x² + y² − 2x − 4y = 4 求圆的最高点',
      ['配方时两边同时加 1 + 4，得到 (x − 1)² + (y − 2)² = 9。', '圆心 (1, 2)，半径 3。', '圆心向上平移 3 个单位得到圆上最高点 (1, 5)。'], '对极值点先判断移动方向，再加减半径。']
  ]);


  function radialPoint(cx, cy, r, deg) {
    return [Math.round(cx + r * Math.cos(deg * Math.PI / 180)),
      Math.round(cy - r * Math.sin(deg * Math.PI / 180))];
  }

  function sector(h, angle, radiusLabel, angleLabel, unknown, shaded) {
    var edge = radialPoint(110, 85, 49, angle);
    var text = radialPoint(110, 85, 22, angle / 2);
    var outer = radialPoint(110, 85, 64, angle / 2);
    var draw = 'M159 85A49 49 0 ' + (angle > 180 ? 1 : 0) + ' 0 ' + edge.join(' ');
    return h.svg('<circle cx="110" cy="85" r="49" fill="none" stroke="#94a3b8"/>' +
      path(draw + (shaded ? 'L110 85Z' : ''), shaded ? '#bfdbfe' : '') +
      path('M159 85H110L' + edge.join(' ')) +
      label(132, 102, radiusLabel) + label(text[0], text[1] + (angle <= 65 ? -5 : 2), angleLabel) +
      (shaded ? label(137, 56, unknown) : label(outer[0], outer[1] + 3, unknown)),
    '圆中两条半径和它们所夹的弧，标出已知量和问号。');
  }

  calculation('arc_angle', '从圆心角与弧度数列方程', function (n, h) {
    var a = 3 * n + 30;
    return result('圆 O 的劣弧 AB 为 ' + a + '°，它所对的圆心角为 (3x + 30)°。求 x。', n,
      ['(' + a + ' − 30) ÷ 3', '(' + a + ' + 30) ÷ 3', '(2 × ' + a + ' − 30) ÷ 3'],
      '劣弧度数与它所对的圆心角度数相等。', '由劣弧的度数定义，3x + 30 = ' + a + '，解得 x = ' + n + '。',
      sector(h, a, '', '3x + 30', a + '°', false));
  });

  calculation('degree_arc', '用圆心角的度数求弧长', function (n, h) {
    var task = result('圆的半径为 ' + n + '，圆心角为 60°。这段弧的长度等于多少个 π？',
      n / 3, [n + ' × 2 × 60/360', n + ' × 60/360', n + ' × 2 × 60/180'],
      '60° 是一整周的 1/6。', '截得的弧长是圆周长 2πr 的 1/6，故为 ' + h.fmt(n + '/3') + ' 个 π。',
      sector(h, 60, n, '60°', '?', false));
    task.fraction = [n, 3];
    return task;
  });

  skill('radians', '角度制与弧度制互化', function (h, id) {
    var n = h.int(id, 1, 18);
    var angle = n * 15;
    var prompt = '中心角为 ' + angle + '°。';
    var hint = '整周是 360°，也是 2π 弧度。';
    var why = '15° 是 180° 的 1/12，因此 ' + angle + '° = (' + n + '/12)π 弧度。';
    if (h.pick([true, false])) return h.frac(id, prompt + '用弧度表示，这个角等于多少个 π？',
      n, 12, options(hint, why));
    return h.match(id, prompt + '给这个角和它的两倍配上弧度数。', [[angle + '°', '(' + n + '/12)π'],
      [2 * angle + '°', '(' + 2 * n + '/12)π']], options(hint, why + '角加倍时弧度数也加倍。'));
  });

  calculation('radian_arc', '用弧度求弧长', function (n, h) {
    return result('圆的半径为 ' + n + '，圆心角为 2 弧度。求这段弧长。', 2 * n,
      [n + ' × 2', n + ' ÷ 2', n + ' × 2π'], '弧度数定义为弧长除以半径。',
      '由 θ = 弧长 ÷ 半径，得弧长 = ' + n + ' × 2 = ' + 2 * n + '。',
      sector(h, 2 * 180 / Math.PI, n, '2 rad', '?', false));
  });

  calculation('sector_area', '用圆心角求扇形面积', function (n, h) {
    var r = 2 * n;
    return result('圆的半径为 ' + r + '，扇形圆心角为 90°。这个扇形的面积是 π 的多少倍？',
      n * n, [r + '² ÷ 4', r + '² ÷ 2', r + '² ÷ 8'], '90° 的扇形是整圆的四分之一。',
      '整圆面积为 π × ' + r + '²，乘 90/360 后得到 ' + n * n + 'π。', sector(h, 90, r, '90°', '?', true));
  });

  function inscribedPicture(h, arc) {
    var a = radialPoint(120, 73, 48, 270 - arc / 2);
    var b = radialPoint(120, 73, 48, 270 + arc / 2);
    return h.svg('<circle cx="120" cy="73" r="48" fill="none" stroke="#94a3b8"/>' +
      path('M' + a.join(' ') + 'L120 25L' + b.join(' ')) +
      path('M' + a.join(' ') + 'A48 48 0 0 0 ' + b.join(' ')) +
      label(a[0] - 10, a[1] + 5, 'A') + label(b[0] + 10, b[1] + 5, 'B') +
      label(120, 17, 'C') + label(120, 51, '?') + label(120, 139, arc + '°'), 'C 在圆上，A、B 之间不经过 C 的弧标出度数。');
  }

  calculation('inscribed', '由所对弧求圆周角', function (n, h) {
    var arc = 60 + 4 * n;
    return result('A、B、C 在同一圆上，不含 C 的弧 AB 为 ' + arc + '°。求 ∠ACB 的度数。',
      arc / 2, [arc + ' ÷ 2', arc + ' × 2', '(360 − ' + arc + ') ÷ 2'], '只取不经过圆周角顶点的那段弧。',
      '同弧所对的圆周角等于这段弧的度数的一半，故 ∠ACB = ' + arc / 2 + '°。', inscribedPicture(h, arc));
  });

  proof('cyclic', '圆内接四边形的对角互补', function (n) {
    var a = 65 + n;
    return {
      prompt: '圆内接四边形 ABCD 的 ∠A = ' + a + '°。求 ∠C。',
      steps: ['由圆周角定理，∠A 所对的不含 A 的弧 BCD 为 ' + 2 * a + '°。',
        '另一个圆周角 ∠C 所对的弧 BAD 补足一周，为 ' + (360 - 2 * a) + '°。',
        '再用圆周角定理，∠C 是弧 BAD 的度数的一半，得 ' + (180 - a) + '°。'],
      ask: '一般而言，两角所对的两段弧的度数之和是多少？', answers: ['360°', '180°', '90°'],
      hint: '四点按圆周顺序排列，两个对角截取互补成一周的两段弧。'
    };
  });

  proof('tangent', '切线的判定与性质', function (n, h) {
    var visual = h.svg('<circle cx="114" cy="84" r="44" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>' +
      path('M37 40H205M114 40V84M114 50h10V40') +
      h.dot(114, 40, '#2563eb', 'T', 0, -9) + h.dot(114, 84, '#2563eb', 'O') +
      label(100, 68, n) + label(203, 32, 'l'), '直线 l 经过圆上点 T，方角标出 OT 与 l 垂直。');
    return {
      prompt: '圆 O 的半径 OT 长 ' + n + '。直线 l 经过 T 并与 OT 垂直。说明 l 是切线。',
      steps: ['T 在圆上，且 O 到直线 l 的垂足为 T。', '对 l 上任意其他点 P，有 OP² = OT² + TP²，所以 OP 大于 OT。',
        '因此 l 与圆只有公共点 T，按定义 l 在 T 处与圆相切。'],
      ask: '这条证明依赖哪一项条件？', answers: ['直线垂直于过公共点的半径', '直线经过圆内另一点', '直线平行于过公共点的半径'],
      hint: '比较切点和直线上其他点到 O 的距离。', visual: visual
    };
  });

  calculation('chord_tangent', '用弦切角求角度', function (n, h) {
    var a = 30 + n;
    var b = radialPoint(109, 85, 45, 90 - 2 * a);
    var visual = h.svg('<circle cx="109" cy="85" r="45" fill="none" stroke="#94a3b8"/>' +
      path('M46 40H192M109 40V85L' + b.join(' ') + 'L109 40M101 40v8h8') +
      path('M109 40A45 45 0 0 1 ' + b.join(' ')) + label(106, 32, 'A') +
      label(b[0] + 12, b[1] + 5, 'B') + label(100, 98, 'O') +
      label(135, 51, '?') + label(169, 61, 2 * a + '°'),
    '切线与半径 OA 垂直，小方角标直角，劣弧 AB 标度数。');
    return result('圆 O 的弦 AB 所对劣弧为 ' + 2 * a + '°。过 A 作切线。求切线与弦 AB 所成的锐角。',
      a, [2 * a + ' ÷ 2', String(2 * a), '180 − ' + 2 * a],
      '可连接 OA、OB，先求等腰三角形的底角。', '∠AOB = ' + 2 * a + '°，∠OAB = (180° − ' + 2 * a +
      '°) ÷ 2 = ' + (90 - a) + '°。切线垂直 OA，故锐角为 90° − ' + (90 - a) + '° = ' + a + '°。', visual);
  });

  calculation('two_tangents', '圆外两条切线的夹角', function (n, h) {
    var angle = 86 + 3 * n;
    var a = radialPoint(103, 78, 36, angle / 2);
    var b = radialPoint(103, 78, 36, -angle / 2);
    var px = Math.round(103 + 36 / Math.cos(angle * Math.PI / 360));
    var dx = Math.round((a[0] - 103) * 8 / 36), dy = Math.round((a[1] - 78) * 8 / 36);
    var corner = 'M' + [a[0] - dx, a[1] - dy].join(' ') + 'l' + [-dy, dx].join(' ') +
      'l' + [dx, dy].join(' ') + 'M' + [b[0] - dx, b[1] + dy].join(' ') + 'l' + [-dy, -dx].join(' ') +
      'l' + [dx, -dy].join(' ');
    var visual = h.svg('<circle cx="103" cy="78" r="36" fill="none" stroke="#94a3b8"/>' +
      path('M103 78L' + a.join(' ') + 'L' + px + ' 78L' + b.join(' ') + 'Z') + path(corner) +
      label(92, 81, 'O') + label(a[0], a[1] - 9, 'A') + label(b[0], b[1] + 16, 'B') +
      label(px + 11, 82, 'P') + label(125, 82, angle + '°') + label(px - 13, 82, '?'),
    '圆外点 P 的两条切线切于 A、B，圆心角标度数，P 处夹角为所求。');
    return result('圆外一点 P 的两条切线分别切圆 O 于 A、B，∠AOB = ' + angle + '°。求 ∠APB 的度数。',
      180 - angle, ['180 − ' + angle, '(180 − ' + angle + ') ÷ 2', angle + ' ÷ 2'],
      '连接 OA、OB，分别在 A、B 处得到直角。',
      '切线垂直于过切点的半径，四边形 OAPB 在 A、B 处各有 90°。由四边形内角和，∠APB = 180° − ' +
      angle + '° = ' + (180 - angle) + '°。', visual);
  });

  unit(8, 'hs-geo-circles', '圆的弧、角与切线', '⭕', '用整周比例求弧长和面积，用同弧关系推理角度。', {
      realm: { ascend: '圆月仙坛', galaxy: '切线星环' },
      landmarks: [{ ico: '🌙', text: '弧光桥' }, { ico: '📏', text: '切线台' }]
    }, [
    ['弧与角', '弧的度数取决于所截圆心角。弧长还与半径有关，弧度数等于弧长除以半径。'],
    ['扇形', '扇形以圆心角占整周的比例分得圆面积。同一圆内，圆心角、弧长和扇形面积成正比。'],
    ['圆周角', '顶点在圆上、两边截得弧的角称为圆周角。它等于所截弧的度数的一半，因而内接四边形的对角互补。'],
    ['切线与弦切角', '切线垂直于过切点的半径。切线与弦形成的弦切角等于它所夹弧的一半。']
  ], [
    ['弧的度数与圆心角', 'arc_angle degree_arc', 'arc-measure arc-measure-with-equations',
      '圆心角一转，其两边扫过的圆弧也一起变化。把整周定义为 360°，较短一侧的弧就用对应的较小圆心角表示。',
      '劣弧度数 = 所对的圆心角度数。优弧度数 = 360° − 劣弧度数。', '劣弧 AB 对应圆心角 80°，求优弧 AB 度数',
      ['较小圆心角为 80°，所以劣弧为 80°。', '两段弧合成整周，共 360°。', '优弧度数为 360° − 80° = 280°。'], '“弧的度数”和“弧长”使用不同的度量。'],
    ['圆周中的弧长', 'degree_arc radians', 'circles_and_arcs degrees_to_radians',
      '同一圆里，弧长占周长的份额等于圆心角占一周的份额。用整周为 360° 或 2π 弧度，两种单位都能表达这个份额。',
      '弧长 s = (α/360°) × 2πr；180° = π 弧度。', '半径 6、圆心角 120°，求弧长和弧度数',
      ['120° 占整周的 1/3。', '周长 12π 的 1/3 是 4π，所以弧长为 4π。', '2π 弧度的 1/3 是 2π/3 弧度。'], '换成弧度时要保留 π。'],
    ['弧度与扇形面积', 'radian_arc sector_area', 'cc-radians-and-arc-length areas_of_circles_and_sectors',
      '弧度衡量弧长与半径之比，因此弧长可直接用半径乘弧度数。扇形占整圆面积的份额与它的弧占整周的份额相同。',
      'θ 用弧度时，s = rθ，S = r²θ/2 = rs/2。', 'r = 4、θ = 1.5 弧度，求弧长和扇形面积',
      ['用 s = rθ 得 4 × 1.5 = 6。', '扇形面积为整圆面积乘 θ/(2π)。', '约去 π，得面积 rs/2 = 4 × 6 ÷ 2 = 12。'], '公式 s = rθ 中的 θ 必须以弧度计。'],
    ['圆周角定理', 'inscribed arc_angle', 'inscribed_angles_1',
      '从圆周角顶点连圆心，半径构成等腰三角形。先在一条角边沿直径的情况下用等底角与外角关系得到倍角，再按直径位置将两个基本情形相加或相减。',
      '圆周角 = 所截弧的度数 ÷ 2。直径所对圆周角为 90°。', '∠ACB 所对的不含 C 的弧 AB 为 110°',
      ['找 ∠ACB 的两边与圆的另一交点 A、B。', '在两段弧中选不经过 C 的一段，其度数为 110°。', '∠ACB = 110° ÷ 2 = 55°。'], '顶点在圆上的角与顶点在圆心的角使用不同的倍数。'],
    ['圆内接四边形', 'cyclic inscribed', 'inscribed-angle-problem-solving',
      '内接四边形的一组对角分别截取同一弦的两侧的弧。这两段弧合计一周，各取一半后，两个圆周角的和为 180°。',
      '圆内接四边形中 ∠A + ∠C = ∠B + ∠D = 180°。', '圆内接 ABCD 中 ∠B = 76°，求 ∠D',
      ['∠B 所对的弧 ADC 度数为 2 × 76° = 152°。', '∠D 所对的弧 ABC 度数为 360° − 152° = 208°。', '∠D = 208° ÷ 2 = 104°。'], '只有内接四边形才可直接用对角互补这一结论。'],
    ['切线判定与弦切角', 'tangent chord_tangent two_tangents', 'central--inscribed--and-circumscribed-angles',
      '若直线垂直于过切点的半径，直线上其他点到圆心更远，所以它只与圆相交一次。半径和弦组成等腰三角形，切线的直角减去底角，就得到劣弧所夹的弦切角。',
      '切线 ⟂ 过切点的半径。锐弦切角 = 劣弧所对圆心角 ÷ 2。两切线的夹角 = 180° − 两切点间劣弧度数。', '弦 AB 截得劣弧 100°，求 A 处的锐弦切角',
      ['连接 OA、OB，圆心角为 100°。', '由 OA = OB，∠OAB = (180° − 100°) ÷ 2 = 40°。', '切线与 OA 成 90°，锐弦切角为 90° − 40° = 50°。'], '先确定切点，再连这一个点到圆心。'],
    ['圆的度量挑战', 'degree_arc radian_arc sector_area inscribed cyclic two_tangents', '',
      '先辨认所求是角、弧长还是面积。接着定位对应的弧，明确角的顶点位置，最后按单位选择整周比例或弧度公式。',
      '圆周角取所截弧的度数的一半。弧长与扇形面积用圆心角占整周的份额。', 'r = 6，同弧所对圆周角为 30°，求扇形面积',
      ['同弧圆心角为 2 × 30° = 60°。', '60° 占 360° 的 1/6。', '扇形面积为整圆面积 36π 的 1/6，等于 6π。'], '用扇形公式之前先把圆周角换成同弧所对的圆心角。']
  ]);


  skill('sections', '由切平面方向辨认截面', function (h, id) {
    var n = h.int(id, 2, 19);
    var p = '直圆柱的高为 ' + (n + 3) + '，底面半径为 ' + n + '。';
    var pairs = [['平行于底面，且穿过内部', '圆'], ['经过圆柱的轴', '矩形']];
    var opts = options('轴截面要同时切到两个底面。', '平行于底面的截面和底面同样大，是圆。经过轴的截面是矩形，两边分别是底面直径 ' +
      2 * n + ' 与高 ' + (n + 3) + '。');
    if (h.pick([true, false])) return h.match(id, p + '给两种切法配上截面形状。', pairs, opts);
    return choose(h, id, p + '沿轴截开，截面的面积列式是什么？', [2 * n + ' × ' + (n + 3),
      n + ' × ' + (n + 3), 'π × ' + n + '²'], opts);
  });

  skill('revolution', '平面图形旋转成几何体', function (h, id) {
    var n = h.int(id, 2, 19);
    var prompt = '一个矩形与一个直角三角形各有一条长 ' + n + ' 的边作旋转轴，三角形选的是一条直角边。都旋转一周。';
    var opts = options('看离轴最远的距离是否随高度变化。', '矩形各处离轴最远距离恒定，旋转成高为 ' + n +
      ' 的圆柱。直角三角形离轴最远距离线性变到 0，旋转成高为 ' + n + ' 的圆锥。');
    if (h.pick([true, false])) return h.match(id, prompt + '把图形与旋转所得立体配对。', [['矩形', '圆柱'], ['直角三角形', '圆锥']], opts);
    return h.multi(id, prompt + '选出正确描述。', ['由矩形得到的立体有两个全等圆底', '由直角三角形得到的立体有一个顶点'],
      ['矩形绕边旋转可得到球', '圆锥各高度的平行截面面积相同'], opts);
  });

  proof('cavalieri', '祖暅原理与等截面体积', function (n) {
    return {
      prompt: '同样的 ' + n + ' 张薄片分别叠成两摞。一摞垂直对齐，另一摞逐层错开且薄片水平，摞底等高。比较两摞体积。',
      steps: ['两摞用的薄片数和每片厚度相同，所以总高度相同。',
        '任取两摞内同一高度（薄片交界以任一侧的截面积计），两截面都是一张薄片的形状，面积相同。',
        '由祖暅原理（卡瓦列里原理），两摞体积相等。'],
      ask: '使用这个原理时须比较哪种截面？',
      answers: ['每一个相同高度处的平行截面', '只比较两摞的底面', '随意选两个等周长的截面'], hint: '把体积理解成沿高度逐层累加的截面积。'
    };
  });

  calculation('prism_pyramid', '棱柱和棱锥的体积', function (n) {
    var hgt = 3 + n % 5;
    return result('一个棱柱和一个棱锥，底面积均为 ' + 3 * n + '，垂直高均为 ' + hgt + '。棱锥的体积是多少？',
      n * hgt, [3 * n + ' × ' + hgt + ' ÷ 3', 3 * n + ' × ' + hgt, 3 * n + ' × ' + hgt + ' ÷ 2'],
      '等底等高的棱锥体积是棱柱的三分之一。',
      '棱柱体积为底面积乘垂直高。棱锥同高截面的面积按到顶点距离的平方变化，体积为等底等高棱柱的 1/3，所以体积为 ' + n * hgt + '。');
  });

  calculation('similar_solids', '相似立体的面积比和体积比', function (n, h) {
    var k = h.pick([2, 3]);
    var area = h.pick([true, false]);
    var power = area ? 2 : 3;
    return result('两个相似模型中，大模型的每条对应长度是小模型的 ' + k + ' 倍。小模型的' +
      (area ? '表面积为 ' : '体积为 ') + n + '。求大模型的' + (area ? '表面积。' : '体积。'),
    n * Math.pow(k, power), [n + ' × ' + k + (area ? '²' : '³'), n + ' × ' + k + (area ? '³' : '²'), n + ' × ' + k],
    '面积对应两个长度方向，体积对应三个长度方向。',
    '对应长度均乘 ' + k + '，所以' + (area ? '表面积乘 ' + k + '²，' : '体积乘 ' + k + '³，') +
      '结果为 ' + n * Math.pow(k, power) + '。');
  });

  function cylinder(h, r, height) {
    return h.svg('<ellipse cx="105" cy="31" rx="44" ry="15" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>' +
      path('M61 31V108A44 15 0 0 0 149 108V31M105 31H149M166 31V108') +
      path('M161 31h10M161 108h10') + label(129, 25, r) + label(182, 73, height),
    '直圆柱示意图，顶面标注底面半径，右侧标注垂直高。');
  }

  calculation('cylinder', '圆柱的表面积和体积', function (n, h) {
    var r = 2 + n % 7, height = n + 2;
    var area = h.pick([true, false]);
    var v = area ? 2 * r * (r + height) : r * r * height;
    return result('直圆柱底面半径为 ' + r + '，高为 ' + height + '。' + (area ? '总表面积' : '体积') +
      '是 π 的多少倍？示意图，不一定按比例。', v,
    area ? ['2 × ' + r + '² + 2 × ' + r + ' × ' + height, r + '² + 2 × ' + r + ' × ' + height,
      '2 × ' + r + ' × ' + height] : [r + '² × ' + height, r + ' × ' + height, r + '² × ' + height + ' ÷ 3'],
    area ? '总表面积包括侧面和两个底面。' : '圆柱每一高度处的横截面积相同。',
    area ? '上下底合计 ' + 2 * r * r + 'π，侧面展开为周长乘高的矩形，面积 ' + 2 * r * height +
      'π，因此总表面积为 ' + v + 'π。' : '横截面积恒为 ' + r * r + 'π，乘垂直高 ' + height + '，得体积 ' + v + 'π。',
    cylinder(h, r, height));
  });

  calculation('cone', '圆锥的表面积与体积', function (n, h) {
    var r = 3 * n, height = 4 * n, slant = 5 * n;
    var area = h.pick([true, false]);
    var v = area ? r * (r + slant) : r * r * height / 3;
    return result('直圆锥底面半径 ' + r + '，垂直高 ' + height + '。' + (area ? '总表面积' : '体积') +
      '是 π 的多少倍？', v,
    area ? [r + '² + ' + r + ' × ' + slant, r + '² + ' + r + ' × ' + height,
      r + ' × ' + slant] : [r + '² × ' + height + ' ÷ 3', r + '² × ' + height, r + '² × ' + slant + ' ÷ 3'],
    area ? '圆锥侧面展开成扇形，扇形半径是母线长。' : '体积中用垂直高。',
    area ? '由勾股定理，母线长为 ' + slant + '。展开扇形面积为弧长 2πr 乘母线再除以 2，即 πrℓ。加上底面得 ' + v +
      'π。' : '取等底等高圆柱体积的 1/3，π × ' + r + '² × ' + height + ' ÷ 3 = ' + v + 'π。');
  });

  calculation('sphere', '球的表面积和体积', function (n, h) {
    var area = h.pick([true, false]);
    var r = n % 8 + 2;
    var v = area ? 4 * r * r : 4 * r * r * r / 3;
    var task = result('球的半径为 ' + r + '。球的' + (area ? '表面积' : '体积') + '是 π 的多少倍？（可输入分数。）', v,
      area ? ['4 × ' + r + '²', r + '²', '2 × ' + r + '²'] :
        ['4/3 × ' + r + '³', '4 × ' + r + '³', '2/3 × ' + r + '³'],
    '球的面积含半径平方，体积含半径立方。',
    area ? '球的表面积是最大圆面积的 4 倍，S = 4πr² = ' + v + 'π。' :
      '用祖暅原理，将半球与挖掉同底同高圆锥的圆柱比较，得到半球体积 2πr³/3。全圆球的体积是 (' +
        h.fmt(4 * r * r * r + '/3') + ')π。');
    if (!area) task.fraction = [4 * r * r * r, 3];
    return task;
  });

  calculation('prism_surface', '直棱柱的表面积', function (n) {
    var a = 2 + n % 6, b = 3 + n % 5, height = n + 1;
    return result('一个直四棱柱的底面是 ' + a + '×' + b + ' 的矩形，垂直高为 ' + height + '。求总表面积。',
      2 * a * b + 2 * (a + b) * height,
      ['2 × ' + a + ' × ' + b + ' + 2 × (' + a + ' + ' + b + ') × ' + height,
        '2 × (' + a + ' + ' + b + ') × ' + height, a + ' × ' + b + ' × ' + height],
      '将侧面沿棱展开，得到高相同的四个矩形。', '两底面积之和为 ' + 2 * a * b + '，侧面积为底面周长 ' +
      2 * (a + b) + ' 乘高，得 ' + 2 * (a + b) * height + '。相加得 ' + (2 * a * b + 2 * (a + b) * height) + '。');
  });

  calculation('density', '体积密度与面密度', function (n, h) {
    var surface = h.pick([true, false]);
    var context = surface ? ['均匀的薄板', '每平方厘米', '面积', '平方厘米'] : ['均质的石块', '每立方厘米', '体积', '立方厘米'];
    return result('一块' + context[0] + '，' + context[1] + '质量为 2 克。它的' + context[2] + '是 ' + n +
      ' ' + context[3] + '。它的质量是多少克？', 2 * n, [n + ' × 2', n + ' ÷ 2', '2² × ' + n],
      '看清密度的分母是面积还是体积。', '把每单位' + context[2] + '的质量乘以' + context[2] + '，单位约掉后得到 ' + 2 * n + ' 克。');
  });

  unit(9, 'hs-geo-solids', '立体几何与测量', '🧊', '从截面和旋转认识立体，用分割、等截面与相似关系求体积和表面积。', {
      realm: { ascend: '旋形天塔', galaxy: '立体星舱' },
      landmarks: [{ ico: '🔄', text: '旋形台' }, { ico: '🧊', text: '截面塔' }]
    }, [
    ['截面与旋转体', '直圆柱的平行于底面的截面都是同样大的圆，经过轴的截面是矩形。矩形绕一边旋转成圆柱，直角三角形绕直角边旋转成圆锥，半圆面绕直径旋转成球。'],
    ['祖暅原理', '夹在两平行平面之间的两个立体，只要任意同一高度处的平行截面面积都相等，体积就相等。逐层叠加横截面积可以理解这个结论。'],
    ['面积与体积', '直棱柱和圆柱体积为底面积乘高，棱锥和圆锥再乘 1/3。直棱柱侧面积用底面周长乘高，圆锥侧面积用底面周长乘母线长再除以 2。'],
    ['相似与密度', '对应长度放大 k 倍，表面积放大 k² 倍，体积放大 k³ 倍。用体积密度求质量要乘体积，用面密度求总量则乘面积。']
  ], [
    ['立体截面与旋转', 'sections revolution', 'slicing-3d-figures cross-sections-of-3d-shapes rotate-2d-shapes-to-make-3d-objects',
      '截面是切平面与立体的公共部分，转动切平面会改变截面形状。绕直线旋转平面区域时，每一点扫出圆周，圆周半径等于点到轴的距离。',
      '轴截面过旋转轴。垂直于轴的截面可由该高度离轴的距离确定。', '半径 3、高 5 的圆柱的轴截面',
      ['用一张通过轴的平面切圆柱。', '平面与两底面分别相交于直径，长均为 6。', '两段直径相隔 5，截面为 6×5 的矩形。'], '轴截面宽度用直径计算。'],
    ['等截面与柱锥体积', 'cavalieri prism_pyramid similar_solids', 'explain-related-volumes use-related-volumes volume-of-prisms-and-pyramids',
      '同高处的截面积相同时，层层累加的体积也相同，这就是祖暅原理（卡瓦列里原理）。同底面积、同高的棱锥在同一相对高度的截面都按同样的相似比缩小，因此体积相等；可用三棱锥等体积分割三棱柱得到 1/3。',
      'V柱 = Sh，V锥 = Sh/3；相似立体的体积比是长度比的立方。', '棱柱与棱锥底面积为 12、高为 6，求体积',
      ['棱柱每一高度的平行截面面积都是 12，体积为 12 × 6 = 72。', '棱锥截面逐渐缩小，等底等高时体积为棱柱的 1/3。', '棱锥体积为 72 ÷ 3 = 24。'], '柱体、锥体公式中的高是垂直距离。'],
    ['柱、锥、球的测量', 'cylinder cone sphere prism_surface', 'solid_geometry apply-volume-of-solids',
      '圆柱侧面展开为矩形，圆锥侧面展开为扇形。半径 r 的半球在离底面 z 的截面积为 π(r² − z²)，等于半径 r 的圆柱挖掉同底同高圆锥后的截面积，所以半球体积等于圆柱与圆锥的体积差。',
      'S球 = 4πr²，V球 = 4πr³/3。圆柱侧面积 = 2πrh；圆锥侧面积 = πrℓ，ℓ 为母线长。', '圆柱与球的半径均为 3，圆柱高为 6',
      ['圆柱体积为 π × 3² × 6 = 54π。', '球的体积为 4π × 3³ ÷ 3 = 36π。', '圆柱总表面积为 2π × 3² + 2π × 3 × 6 = 54π；球表面积为 4π × 3² = 36π。'],
      '求柱锥总表面积时，把有的底面加到侧面积上。'],
    ['密度与测量应用', 'density prism_surface', 'surface-and-volume-density-word-problems',
      '单位面积或体积所对应的质量是相应的密度。均匀物体可用密度乘面积或体积，因为每一单位大小贡献相同质量。',
      '总量 = 单位面积总量 × 面积，或总量 = 单位体积总量 × 体积。', '一块均质长方体体积 24 立方厘米，密度 2 克/立方厘米',
      ['题给密度的分母是立方厘米，所以使用体积。', '以每 1 立方厘米 2 克乘 24 立方厘米。', '立方厘米约去，质量为 48 克。'], '同一道题中的密度和面积或体积单位应先统一。'],
    ['立体几何挑战', 'cavalieri prism_pyramid similar_solids cylinder sphere density', '',
      '先确定问的是截面、外表面积还是体积，确认哪些面暴露在外。体积题可拆分、比较同高截面，或利用已知相似体；最后用量纲检查。',
      '面积用平方单位，体积用立方单位。相似比 k 对应面积比 k² 和体积比 k³。', '把一个实心球模型的半径从 2 厘米增到 4 厘米',
      ['对应长度倍数为 4 ÷ 2 = 2。', '表面积为原来的 2² = 4 倍，体积为原来的 2³ = 8 倍。', '材质和密度相同时，质量也变为原来的 8 倍。'], '模型的表面积变化倍数和体积变化倍数应分别求。']
  ]);

  global.MathContent.register('hgeo', {
    id: 'hgeo', slug: 'geometry', title: '高中几何', order: 15,
    khanRef: '可汗中文版 · 高中几何', khanUrl: 'https://zh.khanacademy.org/math/geometry',
    realm: { ascend: '形理仙域', galaxy: '几何星域' },
    units: units,
    skills: skills
  });
})(window);
