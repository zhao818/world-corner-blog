/* 数学冒险课程内容：三角函数。覆盖可汗中文版四个单元的 34 个练习。 */
(function (global) {
  'use strict';

  var skills = {};
  var triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
  var names = ['正弦', '余弦', '正切'];
  var fn = ['sin', 'cos', 'tan'];

  function skill(id, title, generate) {
    var key = 'trig_' + id;
    skills[key] = {
      title: title,
      make: function (h) {
        return generate(h, key);
      }
    };
  }

  function opts(hint, explanation, visual) {
    return { hint: hint, explanationHtml: explanation, visualHtml: visual || '' };
  }

  function number(h, id, prompt, value, options) {
    options.numericValue = value;
    return h.keypad(id, prompt, value, options);
  }

  function choose(h, id, prompt, answer, wrong, options) {
    options.optionLimit = wrong.length + 1;
    return h.choice(id, prompt, answer, wrong, options);
  }

  function drawTriangle(h, a, b, labels) {
    var width = 155;
    var height = Math.min(76, width * a / b);
    var left = 35;
    var right = left + Math.min(width, 76 * b / a);
    var top = 111 - height;
    return h.svg('<path d="M' + left + ' 111H' + right.toFixed(1) + 'V' + top.toFixed(1) +
      'Z" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>' +
      '<path d="M' + (right - 9).toFixed(1) + ' 111v-9h9" fill="none" stroke="#334155"/>' +
      '<g font-size="12" fill="#0f172a"><text x="19" y="117">' + labels[3] + '</text>' +
      '<text x="' + ((left + right) / 2 - 7).toFixed(1) + '" y="133">' + labels[1] + '</text>' +
      '<text x="' + (right + 7).toFixed(1) + '" y="' + ((111 + top) / 2 + 4).toFixed(1) + '">' + labels[0] + '</text>' +
      '<text x="' + ((left + right) / 2 - 13).toFixed(1) + '" y="' + ((111 + top) / 2 - 8).toFixed(1) + '">' +
      labels[2] + '</text></g>', '直角三角形，左端是参考角。');
  }

  function sides(h, id) {
    var t = h.pick(triples);
    var k = h.int(id, 1, 12);
    var swap = h.pick([false, true]);
    return [t[swap ? 1 : 0] * k, t[swap ? 0 : 1] * k, t[2] * k];
  }

  skill('similar', '相似直角三角形的对应边', function (h, id) {
    var t = h.pick(triples);
    var k = h.int(id, 2, 18);
    var prompt = '一个直角三角形的对边、邻边、斜边分别长 ' + t.join('、') +
      '（以锐角 A 为准）。另一个直角三角形也有锐角 A，斜边长 ' + t[2] * k + '。';
    var why = '两个三角形有两个角分别相等，因而相似。斜边放大 ' + k +
      ' 倍，两条直角边也各放大 ' + k + ' 倍，所以对应边的比值不变。';
    if (h.pick([true, false])) {
      return number(h, id, prompt + '求第二个三角形中 A 的对边长。', t[0] * k,
        opts('先用两条斜边求放大倍数。', why + '对边长为 ' + t[0] + ' × ' + k + ' = ' + t[0] * k + '。'));
    }
    return h.multi(id, prompt + '哪些量在两个三角形中相同？',
      ['斜边与 A 的对边之比', 'A 的邻边与斜边之比'],
      ['斜边长度', 'A 的邻边长度'], opts('区分对应边的长度与边长之比。', why));
  });

  ['对边与斜边', '邻边与斜边', '对边与邻边'].forEach(function (label, i) {
    skill(fn[i] + '_ratio', '直角三角形中的' + names[i], function (h, id) {
      var t = sides(h, id);
      var top = i === 1 ? 1 : 0;
      var bottom = i === 2 ? 1 : 2;
      var prompt = '相对于锐角 A，对边、邻边、斜边分别长 ' + t.join('、') + '。';
      var visual = drawTriangle(h, t[0], t[1], [t[0], t[1], t[2], 'A']);
      var explanation = fn[i] + ' A 是' + label + '之比，所以 ' + fn[i] + ' A = ' +
        h.fmt(t[top] + '/' + t[bottom]) + '。';
      if (h.pick([true, false])) {
        return h.frac(id, prompt + '求 ' + fn[i] + ' A。', t[top], t[bottom],
          opts('先认准分子和分母各是哪条边。', explanation, visual));
      }
      return choose(h, id, prompt + '哪一个算式表示 ' + fn[i] + ' A？',
        t[top] + '/' + t[bottom], [t[bottom] + '/' + t[top], t[i === 1 ? 0 : 1] + '/' + t[2]],
        opts('从角 A 看哪一条边在对面。', explanation, visual));
    });
  });

  skill('ratio_match', '三种三角函数与边的关系', function (h, id) {
    var t = sides(h, id);
    var prompt = '相对于锐角 A，对边、邻边、斜边分别长 ' + t.join('、') + '。';
    var pairs = [['正弦', t[0] + '/' + t[2]], ['余弦', t[1] + '/' + t[2]], ['正切', t[0] + '/' + t[1]]];
    var why = '正弦用对边除以斜边，余弦用邻边除以斜边，正切用对边除以邻边。';
    if (h.pick([true, false])) {
      return h.match(id, prompt + '把函数名称与对应的计算式配对。', pairs,
        opts('正弦与余弦的分母相同。', why));
    }
    return h.multi(id, prompt + '计算哪两个函数值时，分母是 ' + t[2] + '？',
      ['正弦', '余弦'], ['正切', '余切'], opts('先判断最长边是哪条边。', why + '余切是邻边除以对边。'));
  });

  ['对边', '斜边'].forEach(function (target, i) {
    skill('find_side_' + i, '用正弦求' + target, function (h, id) {
      var t = sides(h, id);
      var known = i ? t[0] : t[2];
      var value = i ? t[2] : t[0];
      var p = '直角三角形中 sin A = ' + h.fmt(t[0] + '/' + t[2]) + '，' + (i ? '对边' : '斜边') +
        '长 ' + known + '。';
      var v = drawTriangle(h, t[0], t[1], [i ? known : '?', '', i ? '?' : known, 'A']);
      var why = '由 sin A = 对边 ÷ 斜边，' + target + ' = ' + known + (i ? ' ÷ ' : ' × ') +
        h.fmt(t[0] + '/' + t[2]) + ' = ' + value + '。';
      if (h.pick([true, false])) {
        return number(h, id, p + '求 A 的' + target + '长。', value, opts('把正弦的定义变形。', why, v));
      }
      return choose(h, id, p + '求' + target + '长时，' + known + ' 应怎样运算？',
        i ? '除以 sin A' : '乘以 sin A', [i ? '乘以 sin A' : '除以 sin A', '乘以 cos A'],
        opts('写出含已知边和所求边的等式。', why, v));
    });
  });

  skill('angle_tool', '选择反三角函数求角', function (h, id) {
    var t = sides(h, id);
    var i = h.pick([0, 1, 2]);
    var fractions = [t[0] + '/' + t[2], t[1] + '/' + t[2], t[0] + '/' + t[1]];
    var pair = [['对边', '斜边'], ['邻边', '斜边'], ['对边', '邻边']][i];
    var values = [i === 1 ? t[1] : t[0], i === 2 ? t[1] : t[2]];
    var p = '直角三角形中，锐角 A 的' + pair[0] + '长 ' + values[0] + '，' + pair[1] + '长 ' + values[1] + '。';
    var choices = fn.map(function (f) { return 'arc' + f + '(' + fractions[i] + ')'; });
    var why = '两边相除得到 ' + fn[i] + ' A = ' + h.fmt(fractions[i]) +
      '。因 A 为锐角，可用对应的反函数求得 A。';
    if (h.pick([true, false])) {
      return choose(h, id, p + '哪一个式子给出 A？', choices[i], choices.filter(function (_, j) { return j !== i; }),
        opts('先判断哪种三角函数连接这两条边。', why));
    }
    return h.match(id, p + '把求 A 的两个步骤与对应的式子配对。', [
      ['取给定两边的比', fn[i] + ' A = ' + fractions[i]], ['对比值取反函数', 'A = ' + choices[i]]
    ], opts('先求函数值，再求角。', why));
  });

  skill('acute_angle', '用特殊三角函数值求锐角', function (h, id) {
    var i = h.pick([0, 1, 2]);
    var j = h.int(id, 0, 2);
    var angle = [30, 45, 60][j];
    var v = [['1/2', '√2 ÷ 2', '√3 ÷ 2'], ['√3 ÷ 2', '√2 ÷ 2', '1/2'], ['√3 ÷ 3', '1', '√3']][i][j];
    var p = 'A 是锐角，' + fn[i] + ' A = ' + h.fmt(v) + '。';
    var why = '特殊角的三角函数值给出 ' + fn[i] + ' ' + angle + '° = ' + h.fmt(v) +
      '。' + names[i] + '在锐角范围内严格单调，因此只有这一个角。';
    if (h.pick([true, false])) {
      return number(h, id, p + '求 A 的度数。', angle, opts('回忆 30°、45°、60° 的三角函数值。', why));
    }
    return choose(h, id, p + '取反函数求 A 时，为什么结果唯一？',
      names[i] + '在锐角范围内严格' + (i === 1 ? '递减' : '递增'),
      [names[i] + '在锐角范围内严格' + (i === 1 ? '递增' : '递减'), names[i] + '在锐角范围内会重复取到同一个值'],
      opts('想一想角变大时，函数值怎样变。', why));
  });

  ['sin', 'cos'].forEach(function (f, i) {
    skill('complement_' + f, '互余两角的' + names[i], function (h, id) {
      var a = h.int(id, 12, 78);
      var p = '锐角 A、B 互余，A = ' + a + '°。';
      var other = i ? 'sin' : 'cos';
      var why = '在同一个直角三角形中，A 的对边是 B 的邻边，A 的邻边是 B 的对边。斜边不变，所以 ' +
        f + ' A = ' + other + ' B，其中 B = 90° − ' + a + '° = ' + (90 - a) + '°。';
      if (h.pick([true, false])) {
        return number(h, id, p + '把 ' + f + ' A 写成 ' + other + ' B，B 是多少度？', 90 - a,
          opts('互余两角的和是直角。', why));
      }
      return choose(h, id, p + '哪一个式子对任意互余的锐角 A、B 都成立？',
        f + ' A = ' + other + ' B', [f + ' A = ' + f + ' B', f + ' A + ' + other + ' B = 1'],
        opts('从另一个锐角看同一条直角边。', why));
    });
  });

  ['坡道', '梯子'].forEach(function (context, i) {
    skill('right_model_' + i, '用三角函数求' + context + '高度', function (h, id) {
      var k = h.int(id, 2, 24);
      var length = i ? 2 * k : 4 * k;
      var p = '一段' + context + '与水平面成 30°，' + (i ? '沿梯子' : '沿坡道') + '量得长 ' + length +
        ' 米。忽略厚度。';
      var v = drawTriangle(h, 1, Math.sqrt(3), ['?', '', length, '30°']);
      var why = '所求高度是 30° 的对边，' + context + '是斜边。高度 = ' + length + ' × sin 30° = ' + length +
        ' × 1/2 = ' + length / 2 + ' 米。';
      if (h.pick([true, false])) {
        return number(h, id, p + '两端的垂直高度差是多少米？', length / 2, opts('辨认图中的斜边。', why, v));
      }
      return choose(h, id, p + '求垂直高度差应该怎样列式？', length + ' × sin 30°',
        [length + ' × cos 30°', length + ' × tan 30°', length + ' ÷ sin 30°'], opts('高度是 30° 的哪条边？', why, v));
    });
  });

  ['sec', 'csc', 'cot'].forEach(function (f, i) {
    var titles = ['正割', '余割', '余切'];
    var base = ['cos', 'sin', 'tan'][i];
    skill(f, '三角函数的倒数与' + titles[i], function (h, id) {
      var t = sides(h, id);
      var numerator = t[i === 2 ? 1 : 2];
      var denominator = t[i === 0 ? 1 : 0];
      var p = '以锐角 A 为准，对边、邻边、斜边长依次为 ' + t.join('、') + '。';
      var why = titles[i] + ' ' + f + ' A 是 ' + base + ' A 的倒数。先按定义得到 ' + base + ' A = ' +
        h.fmt(denominator + '/' + numerator) + '，再交换分子、分母。';
      if (h.pick([true, false])) {
        return h.frac(id, p + '求 ' + f + ' A。', numerator, denominator, opts('先写出对应的三角函数值。', why));
      }
      return h.match(id, p + '给下面两个名称配上计算式。', [[titles[i], numerator + '/' + denominator],
        [names[[1, 0, 2][i]], denominator + '/' + numerator]], opts('看清哪一项要取倒数。', why));
    });
  });


  var axes = [[1, 0], [0, 1], [-1, 0], [0, -1]];

  function axisPoint(id, title, radians) {
    skill(id, title, function (h, key) {
      var n = h.int(key, -16, 16);
      var j = (n % 4 + 4) % 4;
      var angle = radians ? (n % 2 ? h.fmt(n + '/2') + ' π' : (n ? n / 2 + 'π' : '0')) + ' 弧度' : 90 * n + '°';
      var p = '在单位圆上，从 x 轴正半轴出发，以逆时针为正方向转过 ' + angle + '。';
      var point = axes[j];
      var why = '每转四个直角就回到起点。按正方向数，终边与从 x 轴正半轴出发转 ' + j +
        ' 个直角的位置相同，交点坐标为 (' + point.join(', ') + ')。';
      if (h.pick([true, false])) {
        return h.point(key, p + '标出终边与单位圆的交点。', point,
          { xMin: -2, xMax: 2, yMin: -2, yMax: 2, rings: [1], hint: '先求转过的直角数除以 4 的非负余数，再在圆上找到对应的位置。', explanationHtml: why });
      }
      return h.multi(key, p + '交点的哪些坐标描述正确？',
        ['横坐标为 ' + point[0], '纵坐标为 ' + point[1]],
        ['横坐标为 ' + (point[0] ? -point[0] : 1), '纵坐标为 ' + (point[1] ? -point[1] : 1)],
        opts('先判断终边落在哪条半轴上。', why));
    });
  }

  axisPoint('circle_degrees', '用角度在单位圆上定位', false);
  axisPoint('circle_radians', '用弧度在单位圆上定位', true);

  skill('circle_sign', '单位圆与函数值的符号', function (h, id) {
    var q = h.int(id, 0, 3);
    var a = 90 * q + h.int(id + '_angle', 10, 80);
    var cos = q === 0 || q === 3 ? '正' : '负';
    var sin = q < 2 ? '正' : '负';
    var tan = cos === sin ? '正' : '负';
    var p = '角 A = ' + a + '°。';
    var why = '终边在第' + ['一', '二', '三', '四'][q] + '象限。cos A 是交点的横坐标，sin A 是纵坐标，tan A 是纵坐标与横坐标之比。';
    if (h.pick([true, false])) {
      return h.multi(id, p + '选择正确的符号判断。', ['sin A 为' + sin, 'cos A 为' + cos, 'tan A 为' + tan],
        ['tan A 为' + (tan === '正' ? '负' : '正')], opts('先判断终边所在的象限。', why));
    }
    return choose(h, id, p + '单位圆交点所在的象限是哪个？', ['第一象限', '第二象限', '第三象限', '第四象限'][q],
      ['第一象限', '第二象限', '第三象限', '第四象限'].filter(function (_, j) { return j !== q; }),
      opts('每个象限对应四分之一周。', why));
  });

  skill('radian_convert', '角度与弧度互化', function (h, id) {
    var n = h.int(id, -16, 16);
    var radians = h.fmt(n + '/6') + ' π';
    var why = '半周是 180°，也是 π 弧度。因此每 30° 对应 π/6 弧度，' + n * 30 + '° 对应 ' + radians + ' 弧度。';
    if (h.pick([true, false])) {
      return number(h, id, radians + ' 弧度是多少度？', n * 30, opts('每 π 弧度对应 180°。', why));
    }
    return h.match(id, '转盘从 ' + n * 30 + '° 开始，每次增加 30°，共记录三个角度。用 180° = π 弧度给这三个角度配上弧度数。', [
      [n * 30 + '°', n + 'π/6'], [(n + 1) * 30 + '°', (n + 1) + 'π/6'], [(n + 2) * 30 + '°', (n + 2) + 'π/6']
    ], opts('先算每个角含几个 30°。', why + '再增加 30° 和 60°，弧度数依次增加 π/6 和 π/3。'));
  });

  ['sin', 'cos'].forEach(function (f, i) {
    skill('identity_' + f, '用勾股恒等式求' + names[i], function (h, id) {
      var t = h.pick(triples);
      var swap = h.pick([false, true]);
      var a = t[swap ? 1 : 0];
      var b = t[swap ? 0 : 1];
      var c = t[2];
      var q = h.int(id, 0, 3);
      var signs = [[1, 1], [1, -1], [-1, -1], [-1, 1]][q];
      var p = '角 A 的终边在第' + ['一', '二', '三', '四'][q] + '象限，' + fn[1 - i] + ' A = ' +
        h.fmt(signs[1 - i] * a + '/' + c) + '。';
      var why = '由 sin² A + cos² A = 1 得 ' + f + '² A = 1 − ' + h.fmt(a * a + '/' + (c * c)) +
        ' = ' + h.fmt(b * b + '/' + (c * c)) + '。结合象限，' + f + ' A = ' + h.fmt(signs[i] * b + '/' + c) + '。';
      if (h.pick([true, false])) {
        return h.frac(id, p + '求 ' + f + ' A。', signs[i] * b, c, opts('先求平方，再由象限确定符号。', why));
      }
      return choose(h, id, p + '开方后，' + f + ' A 应取什么符号？', signs[i] > 0 ? '正号' : '负号',
        [signs[i] > 0 ? '负号' : '正号', '正负两个符号都可以'], opts('看单位圆上相应的坐标。', why));
    });
  });

  var special = [['0', '1/2', '√2 ÷ 2', '√3 ÷ 2', '1'], ['1', '√3 ÷ 2', '√2 ÷ 2', '1/2', '0']];
  var specialDegrees = [0, 30, 45, 60, 90];

  ['sin', 'cos'].forEach(function (f, i) {
    skill('special_' + f, '特殊角的' + names[i] + '值', function (h, id) {
      var a = h.int(id, -18, 18);
      var j = h.pick([1, 2, 3]);
      var theta = 360 * a + specialDegrees[j];
      var why = '先去掉整周，得到 ' + specialDegrees[j] + '°。把等腰直角三角形或半个等边三角形的边长写成比，得到 ' +
        f + ' ' + specialDegrees[j] + '° = ' + h.fmt(special[i][j]) + '。';
      if (h.pick([true, false])) {
        var prompt = '求 ' + f + ' (' + theta + '°) 的精确值。';
        var options = opts('先减去或加上若干整周，再用特殊角的边长比。', why);
        if (special[i][j] === '1/2') return h.frac(id, prompt, 1, 2, options);
        return choose(h, id, prompt, special[i][j], special[i].slice(1, 4).filter(function (_, k) {
          return k !== j - 1;
        }), options);
      }
      var degrees = [j - 1, j, j + 1];
      if (i) degrees.reverse();
      return h.sort(id, '将 ' + degrees.map(function (k) { return theta + specialDegrees[k] - specialDegrees[j]; }).sort(function (x, y) {
        return x - y;
      }).join('°、') + '° 这三个角的' + names[i] + '值从小到大排列。',
        degrees.map(function (k) { return f + ' (' + (360 * a + specialDegrees[k]) + '°)'; }),
        opts('去掉整周后，再看函数值在第一象限内的变化。', '去掉相同的整周后，这三个角在 0° 到 90° 之间。' +
          names[i] + '值严格' + (i ? '递减' : '递增') + '，所以从小到大的函数值依次为 ' +
          degrees.map(function (k) { return h.fmt(special[i][k]); }).join('、') + '。'));
    });
  });

  function sineGraph(h, amplitude, mid, period, shifted) {
    var grid = '';
    var path = '';
    var i;
    var x;
    var y;
    var first = shifted || 0;
    var dx = 94 / period;
    for (i = 0; i <= 8; i += 1) {
      x = 38 + 23.5 * i;
      grid += '<path d="M' + x + ' 17v99" stroke="#e2e8f0"/><text x="' + x + '" y="132" text-anchor="middle">' +
        (first + i * period / 4) + '</text>';
    }
    for (i = -amplitude; i <= amplitude; i += 1) {
      y = 66 - i * 44 / amplitude;
      grid += '<path d="M34 ' + y.toFixed(2) + 'H226" stroke="#e2e8f0"/><text x="30" y="' +
        (y + 3).toFixed(2) + '" text-anchor="end">' + (mid + i) + '</text>';
    }
    for (i = 0; i <= 96; i += 1) {
      x = 38 + dx * (i * period / 48);
      y = 66 - 44 * Math.sin(Math.PI * i / 24);
      path += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
    }
    return h.svg('<g font-size="8" fill="#334155">' + grid + '<text x="198" y="146">横轴刻度</text><text x="30" y="13">y</text></g>' +
      '<path d="M38 116H226 M38 116V17" stroke="#64748b" fill="none"/>' +
      '<path d="' + path + '" fill="none" stroke="#2563eb" stroke-width="2"/>', '正弦曲线，横轴和纵轴标有刻度，显示两个完整周期。');
  }

  var features = ['振幅', '中线', '周期'];
  var featureHints = ['振幅读半个峰谷差。', '中线在最高点与最低点的正中间。', '沿横轴找相邻两个波峰。'];

  [true, false].forEach(function (fromGraph) {
    features.forEach(function (label, i) {
      skill((fromGraph ? 'graph_' : 'formula_') + i, '从' + (fromGraph ? '图像' : '解析式') + '求' + label, function (h, id) {
        var a = h.int(id, 1, 6);
        var d = h.int(id + '_mid', -5, 5);
        var t = h.pick([2, 4, 6, 8]);
        var sign = h.pick([-1, 1]);
        var freq = t === 2 ? 'x' : 'x/' + (t / 2);
        var start = fromGraph ? h.int(id + '_start', -8, 8) : 0;
        var p = fromGraph ? '观察 x 从 ' + start + 'π 到 ' + (start + 2 * t) + 'π 的正弦曲线（横轴以 π 为单位）。' :
          '给定 y = ' + sign * a + ' sin(' + h.fmt(freq) + ') ' + (d < 0 ? '− ' : '+ ') + Math.abs(d) + '。';
        var v = fromGraph ? sineGraph(h, a, d, t, start) : '';
        var why = fromGraph ? [
          '波峰为 ' + (d + a) + '，波谷为 ' + (d - a) + '。两者高度差的一半是 ' + a + '。',
          '波峰为 ' + (d + a) + '，波谷为 ' + (d - a) + '。两者的平均值是 ' + d + '，所以中线是 y = ' + d + '。',
          '相邻两个波峰的横轴读数为 ' + (start + t / 4) + ' 与 ' + (start + 5 * t / 4) + '。间隔为 ' + t + '，所以周期为 ' + t + 'π。'
        ][i] : [
          '正弦值从 −1 到 1。乘 ' + sign * a + ' 后，到中线的最大距离是 |' + sign * a + '| = ' + a + '。',
          '正弦项的最大值与最小值互为相反数。整体竖直平移后，中线是 y = ' + d + '。',
          '正弦自变量要增加 2π 才重复一周。这里括号内 x 的系数是 ' + (t === 2 ? '1' : '1/' + (t / 2)) +
            '，所以 x 要增加 ' + t + 'π。'
        ][i];
        var value = [a, d, t][i];
        if (h.pick([true, false])) {
          return number(h, id, p + ['振幅是多少？', '中线 y = 多少？', '周期等于多少个 π？'][i],
            value, opts(featureHints[i], why, v));
        }
        var answers = fromGraph ? ['取峰谷纵坐标之差的一半', '取峰谷纵坐标的平均值', '取相邻波峰横坐标之差'] :
          ['取正弦项外乘数的绝对值', '取竖直平移量', '用 2π 除以括号内 x 的系数的绝对值'];
        return choose(h, id, p + '哪一种方法能求出' + label + '？', answers[i],
          answers.filter(function (_, j) { return j !== i; }),
          opts(fromGraph ? '区分横向间距和纵向高度。' : '想一想改变哪一个参数会影响这个量。', why, v));
      });
    });
  });

  skill('five_points', '正弦函数的五点作图法', function (h, id) {
    var a = h.int(id, 1, 14);
    var d = h.int(id + '_d', -6, 6);
    var k = h.int(id + '_k', 1, 3);
    var p = '用五点法分析 y = ' + a + ' sin(x/' + k + ')' + (d < 0 ? ' − ' : ' + ') + Math.abs(d) + '，从 x = 0 开始。';
    var why = '正弦自变量依次为 0、π/2、π、3π/2、2π，函数从中线 ' + d + ' 出发，先上升 ' +
      a + ' 到波峰，再回到中线，接着到波谷 ' + (d - a) + '，最后回到中线。';
    if (h.pick([true, false])) {
      return number(h, id, p + '第一个波峰的纵坐标是多少？', d + a, opts('当正弦值等于 1 时到达波峰。', why));
    }
    return h.sort(id, p + '按 x 从小到大排列一周期内的关键点。',
      ['起点（上升穿过中线）', '波峰', '下降穿过中线', '波谷', '终点（上升穿过中线）'],
      opts('从 sin 0 = 0 出发看一周内的变化。', why));
  });

  skill('cos_points', '余弦曲线的五个关键点', function (h, id) {
    var a = h.int(id, 1, 14);
    var d = h.int(id + '_d', -6, 6);
    var k = h.int(id + '_k', 1, 3);
    var p = '用五点法分析 y = ' + a + ' cos(x/' + k + ')' + (d < 0 ? ' − ' : ' + ') + Math.abs(d) + '，从 x = 0 开始。';
    var why = '一个周期内，余弦自变量依次为 0、π/2、π、3π/2、2π，余弦值依次为 1、0、−1、0、1。' +
      '代入可得波峰为 ' + (d + a) + '，波谷为 ' + (d - a) + '。';
    if (h.pick([true, false])) {
      return number(h, id, p + '第一个波谷的纵坐标是多少？', d - a, opts('括号内等于 π 时，余弦值最小。', why));
    }
    return h.sort(id, p + '按 x 从小到大排列一周期内的关键点。',
      ['起点（波峰）', '下降穿过中线', '波谷', '上升穿过中线', '终点（波峰）'],
      opts('从 cos 0 = 1 出发看一周内的变化。', why));
  });

  skill('phase', '相移与图像的起始位置', function (h, id) {
    var shift = h.int(id, 1, 9);
    var keep = h.pick([1, -1]);
    var k = h.int(id + '_k', 2, 5);
    var p = '把 y = sin(' + k + 'x) 平移，得到 y = sin[' + k + '(x ' + (keep > 0 ? '− ' : '+ ') + shift + ')]。';
    var why = '让括号内等于 0，可得 x = ' + keep * shift + '。原图中从 x = 0 上升穿过中线的点，随整条曲线' +
      (keep > 0 ? '右' : '左') + '移 ' + shift + ' 个单位。';
    if (h.pick([true, false])) {
      return number(h, id, p + '式中哪一个 x 值使正弦的自变量为 0？', keep * shift,
        opts('令 x 与常数的和或差等于 0。', why));
    }
    return choose(h, id, p + '按照括号里的写法读相移，平移方向是什么？', keep > 0 ? '向右' : '向左',
      [keep > 0 ? '向左' : '向右', '向上', '向下'], opts('相移改变同一特征点的横坐标。', why));
  });

  skill('construct_wave', '由最高点和最低点确定振幅与中线', function (h, id) {
    var a = h.int(id, 1, 6);
    var d = h.int(id + '_d', -12, 12);
    var shift = h.int(id + '_shift', 0, 16) * 2;
    var p = '图中横轴以 π 为单位，从 x = ' + shift + 'π 起显示两个周期。已知曲线满足 y = A sin x + D，且 A > 0。';
    var visual = sineGraph(h, a, d, 2, shift);
    var why = '从图中读出最高值 ' + (d + a) + ' = D + A，最低值 ' + (d - a) +
      ' = D − A。两式相减再除以 2 得到 A = ' + a + '，两式相加再除以 2 得到 D = ' + d + '。';
    if (h.pick([true, false])) {
      return number(h, id, p + '求中线高度 D。', d, opts('找到最高点和最低点。', why, visual));
    }
    return h.match(id, p + '把每个参数与相应的求法配对。', [['A', '两极值之差的一半'], ['D', '两极值的平均值']],
      opts('A 控制曲线离中线的距离。', why, visual));
  });

  skill('wave_context', '从水位图解读周期', function (h, id) {
    var a = h.int(id, 1, 5);
    var d = a + h.int(id + '_d', 1, 5);
    var t = 4 * h.int(id + '_t', 1, 5);
    var start = h.int(id + '_start', 0, 8);
    var p = '图中记录第 ' + start + ' 至第 ' + (start + 2 * t) + ' 小时的水位，纵轴单位为米。';
    var why = '相邻波峰分别出现在第 ' + (start + t / 4) + ' 小时和第 ' + (start + 5 * t / 4) +
      ' 小时，相差 ' + t + ' 小时。这是水位完成一次涨落所需的时间。';
    var v = sineGraph(h, a, d, t, start);
    if (h.pick([true, false])) {
      return number(h, id, p + '水位完成一次涨落需要多少小时？', t, opts('找图上两次相邻的最高水位。', why, v));
    }
    return choose(h, id, p + '水位曲线的周期在这里表示什么？', '两次相邻最高水位之间的时间',
      ['最高水位和相邻最低水位之间的时间', '最高水位和最低水位的高度差'],
      opts('留意题目所问的量用什么单位度量。', why, v));
  });

  skill('wave_model', '用正弦模型表示周期变化', function (h, id) {
    var a = h.int(id, 1, 10);
    var d = a + h.int(id + '_d', 2, 8);
    var t = 4 * h.int(id + '_t', 1, 6);
    var p = '一浮标的高度在 ' + (d - a) + ' 米和 ' + (d + a) + ' 米之间呈正弦变化，每 ' + t +
      ' 秒重复一次。t = 0 时高度从中线开始上升。';
    var why = '峰谷差的一半是 ' + a + '，峰谷平均值是 ' + d + '。令正弦自变量每隔 ' + t +
      ' 秒增加 2π，角频率为 2π/' + t + '。';
    if (h.pick([true, false])) {
      return number(h, id, p + '用 y = A sin(ωt) + D（A、ω 为正数）建模，求 D。', d,
        opts('D 是模型的中线高度。', why));
    }
    return h.match(id, p + '用 y = A sin(ωt) + D（A、ω 为正数）建模，将参数与它的含义配对。',
      [['A', '振幅'], ['D', '中线高度'], ['ω', '单位时间内正弦自变量增加的弧度数']], opts('先找峰谷和一轮的时长。', why));
  });

  skill('wave_shift_model', '用相移校准最低点时刻', function (h, id) {
    var a = h.int(id, 1, 8);
    var d = a + h.int(id + '_d', 1, 8);
    var first = h.int(id + '_first', 1, 3);
    var t = 4 * h.int(id + '_t', 4, 7);
    var p = '某水槽水位呈正弦变化，中线 ' + d + ' 米，振幅 ' + a + ' 米，每 ' + t + ' 小时重复。' +
      '从 t = 0 起，首次最低水位出现在 t = ' + first + ' 小时。';
    var model = 'y = ' + d + ' − ' + (a === 1 ? '' : a + ' ') + 'cos(<span class="m-frac"><span class="m-num">2π(t − C)</span><span class="m-den">' + t + '</span></span>)';
    var why = '负余弦在括号内为 0 时达到最低水位，因为 cos 0 = 1。令 t − C = 0，所以取 C = ' +
      first + '。之后每隔 ' + t + ' 小时重复。';
    if (h.pick([true, false])) {
      return number(h, id, p + '在 ' + model + ' 中，若 0 ≤ C &lt; ' + t + '，求 C。',
        first, opts('负余弦在自变量为 0 时取最小值。', why));
    }
    return choose(h, id, p + '用 ' + model + ' 建模，为什么可以取 C 为首次最低水位的时刻？',
      't = C 时 cos 取最大值，负号使水位取最小值',
      ['t = C 时 cos 取最小值，负号使水位取最大值', 't = C 时 cos 等于 0，水位等于中线高度'],
      opts('先在式中代入 t = C。', why));
  });


  skill('tan_special', '特殊角的正切值', function (h, id) {
    var turns = h.int(id, -12, 12);
    var angles = [30, 45, 60];
    var vals = ['√3 ÷ 3', '1', '√3'];
    var i = h.pick([0, 1, 2]);
    var angle = 180 * turns + angles[i];
    var why = '正切是纵坐标除以横坐标。转过半周，两坐标同时变号，比值不变。用 ' + angles[i] +
      '° 的正弦除以余弦，得到 ' + h.fmt(vals[i]) + '。';
    if (h.pick([true, false])) {
      var prompt = '求 tan (' + angle + '°) 的精确值。';
      var options = opts('先去掉若干半周，再用正弦除以余弦。', why);
      if (i === 1) return number(h, id, prompt, 1, options);
      return choose(h, id, prompt, vals[i], vals.filter(function (_, j) { return j !== i; }), options);
    }
    return h.match(id, '将 ' + (180 * turns + 30) + '°、' + (180 * turns + 45) + '° 和 ' + (180 * turns + 60) + '° 的正切与精确值配对。', angles.map(function (a, j) {
      return ['tan (' + (a + 180 * turns) + '°)', vals[j]];
    }), opts('先去掉相同的半周数。', why + ' 30°、45°、60° 的正切依次为 √3 ÷ 3、1、√3。'));
  });

  function lawSides(context, useCosine) {
    skill(context[0], context[1], function (h, id) {
      var k = h.int(id, 1, 30);
      var problem = context[2](k);
      var why = useCosine ?
        '所求边所对的角为 60°，且 cos 60° = 1/2。由余弦定理，所求边的平方是 ' +
        3 * k + '² + ' + 8 * k + '² − 2 × ' + 3 * k + ' × ' + 8 * k + ' × 1/2 = ' +
        (7 * k) * (7 * k) + '，取正平方根得到 ' + 7 * k + '。' :
        '两个已知角分别为 30° 和 90°。由正弦定理，所求边与已知边之比是 sin 30° ÷ sin 90° = 1/2，故所求边长为 ' +
        2 * k + ' × 1/2 = ' + k + '。';
      var hint = useCosine ? '两边和夹角已知，先求第三边的平方。' : '把每条边和它的对角配成一组。';
      if (h.pick([true, false])) {
        return number(h, id, problem + context[3], useCosine ? 7 * k : k, opts(hint, why));
      }
      if (useCosine) {
        return h.match(id, problem + '给求第三边时用到的关系配上名称。', [
          ['两边与夹角求第三边的平方', '余弦定理'],
          ['一个角的余弦等于 1/2', '60° 的余弦值']
        ], opts(hint, why));
      }
      return choose(h, id, problem + '若利用两组边角对应关系，哪一个比值等于所求边长除以已知边长？',
        'sin 30° ÷ sin 90°', ['sin 90° ÷ sin 30°', 'sin 30° ÷ sin 60°'],
        opts(hint, why));
    });
  }

  lawSides(['sine_side', '用正弦定理求边', function (k) {
    return '三角形 ABC 中，A = 30°，B = 90°，边 b = ' + 2 * k + '。';
  }, '求边 a。'], false);

  skill('sine_angle', '用正弦定理求锐角', function (h, id) {
    var k = h.int(id, 2, 26);
    var j = h.pick([0, 1]);
    var given = j ? 45 : 60;
    var target = j ? 30 : 45;
    var ratio = j ? '1/2' : '√2 ÷ 2';
    var a = j ? k + '√2' : k + '√3';
    var b = j ? k : k + '√2';
    var p = '三角形 ABC 中，A = ' + given + '°、a = ' + a + '、b = ' + b + '，且 B 是锐角。';
    var why = '由正弦定理 sin B = (b ÷ a) × sin A = (' + b + ' ÷ ' + a + ') × sin ' +
      given + '° = ' + h.fmt(ratio) + '，在锐角范围内得到 B = ' + target + '°。';
    if (h.pick([true, false])) {
      return number(h, id, p + '求 B 的度数。', target, opts('用 a 和 A 这一组已知的边角关系。', why));
    }
    return choose(h, id, p + '由正弦定理，sin B 应怎样表示？', '(b ÷ a) × sin A',
      ['(a ÷ b) × sin A', '(b ÷ a) ÷ sin A'], opts('从 a ÷ sin A = b ÷ sin B 出发。', why));
  });

  lawSides(['cosine_side', '用余弦定理求边', function (k) {
    return '三角形 ABC 中，夹角 C = 60°，a = ' + 3 * k + '，b = ' + 8 * k + '。';
  }, '求边 c。'], true);

  skill('cosine_angle', '已知三边，用余弦定理求角', function (h, id) {
    var k = h.int(id, 1, 26);
    var p = '三角形 ABC 中三边 a、b、c 依次为 ' + [3 * k, 8 * k, 7 * k].join('、') + '。';
    var why = '由 c² = a² + b² − 2ab cos C，整理得 cos C = (a² + b² − c²) ÷ (2ab)。约去共同的平方因子，' +
      '得 (9 + 64 − 49) ÷ 48 = 1/2，所以 C = 60°。';
    if (h.pick([true, false])) {
      return number(h, id, p + '求 C 的度数。', 60, opts('把 C 的对边 c 的平方移到分子中。', why));
    }
    return choose(h, id, p + '哪一个式子给出 cos C？', '(a² + b² − c²) ÷ (2ab)',
      ['(a² + c² − b²) ÷ (2ac)', '(c² − a² − b²) ÷ (2ab)'], opts('辨认夹角的两边和对边。', why));
  });

  lawSides(['survey', '用两边和夹角求两点间距', function (k) {
    return '从观测点 O 到 A、B 的距离分别为 ' + 3 * k + ' 米、' + 8 * k + ' 米，夹角 AOB 为 60°。';
  }, 'A、B 相距多少米？'], true);

  skill('survey_sine', '根据基线和两个角求距离', function (h, id) {
    var k = h.int(id, 1, 25);
    var p = '测量员从 A、B 两点观测目标 P，已知 AB = ' + k + ' 米，∠PAB = 60°，∠PBA = 30°。';
    var why = '由内角和，∠APB = 180° − 60° − 30° = 90°。AP 对 30°，AB 对 90°，故由正弦定理 AP = AB × sin 30° ÷ sin 90° = ' +
      k / 2 + ' 米。';
    if (h.pick([true, false])) {
      return number(h, id, p + 'AP 长多少米？', k / 2, opts('先补出与基线 AB 相对的角。', why));
    }
    return h.sort(id, p + '按这个解法的依赖顺序排列步骤。', ['求 ∠APB，补全基线的对角', '用正弦定理列出 AP 与 AB 的比例',
      '用 AB 乘算出的比例，得到 AP'], opts('先补出列式所需的角。', why));
  });

  var inverseTable = [
    [['−1', -90], ['−√3 ÷ 2', -60], ['−√2 ÷ 2', -45], ['−1/2', -30], ['0', 0], ['1/2', 30], ['√2 ÷ 2', 45], ['√3 ÷ 2', 60], ['1', 90]],
    [['−1', 180], ['−√3 ÷ 2', 150], ['−√2 ÷ 2', 135], ['−1/2', 120], ['0', 90], ['1/2', 60], ['√2 ÷ 2', 45], ['√3 ÷ 2', 30], ['1', 0]],
    [['−√3', -60], ['−1', -45], ['−√3 ÷ 3', -30], ['0', 0], ['√3 ÷ 3', 30], ['1', 45], ['√3', 60]]
  ];

  ['反正弦', '反余弦', '反正切'].forEach(function (name, i) {
    skill('inverse_' + i, name + '的主值', function (h, id) {
      var table = inverseTable[i];
      var j = h.int(id, 0, table.length - 1);
      var row = table[j];
      var notation = 'arc' + fn[i];
      var intervals = ['[−90°, 90°]', '[0°, 180°]', '(−90°, 90°)'];
      var argument = h.fmt(row[0]);
      var reduction = '';
      if (h.pick([true, false])) {
        var turns = h.int(id + '_turns', 1, 12);
        var angle = row[1] + turns * (i === 2 ? 180 : 360);
        argument = fn[i] + ' (' + angle + '°)';
        reduction = '去掉 ' + turns + (i === 2 ? ' 个半周，' : ' 个整周，') + '原三角函数值不变。';
      }
      var x = 'x = ' + notation + '(' + argument + ')';
      var why = reduction + fn[i] + ' (' + row[1] + '°) = ' + h.fmt(row[0]) + '，且 ' + row[1] + '° 在 ' +
        name + '的值域 ' + intervals[i] + ' 内。该区间内原函数严格单调，所以主值唯一。';
      if (h.pick([true, false])) {
        return number(h, id, '设 ' + x + '，求 x 的度数。', row[1], opts('在反函数的值域内找角。', why));
      }
      return choose(h, id, '设 ' + x + '。找 x 的度数时，' + name + '的值域是哪一个？', intervals[i],
        intervals.filter(function (_, k) { return k !== i; }), opts('注意区间端点是否能取到。', why));
    });
  });

  function equationSkill(id, title, advanced) {
    skill(id, title, function (h, key) {
      var j = h.int(key, 1, 14);
      var sign = h.pick([1, -1]);
      var k = advanced ? h.int(key + '_k', 2, 5) : 1;
      var a = advanced ? 2 * h.int(key + '_a', 1, 8) : 1;
      var d = advanced ? h.int(key + '_d', -7, 7) : 0;
      // 先给出自变量的区间，避免将分数端点近似成小数。
      var argument = k === 1 ? 'x' : k + 'x';
      var p = '已知 ' + 360 * j + '° ≤ ' + argument + ' &lt; ' + 360 * (j + 1) + '°，求解 ' +
        (advanced ? a + ' sin(' + argument + ') ' + (d < 0 ? '− ' : '+ ') + Math.abs(d) + ' = ' + (d + sign * a / 2) :
          'sin x = ' + h.fmt(sign + '/2')) + '。';
      var u = sign > 0 ? 30 : 210;
      var v = sign > 0 ? 150 : 330;
      var base = 360 * j;
      var why = (advanced ? '先把常数项移到右边，再除以 ' + a + '。' : '') + '正弦等于 ' + h.fmt(sign + '/2') +
        '，一周内对应 ' + u + '° 和 ' + v + '°。各加上 ' + base + '°，再' + (k === 1 ? '直接读出 x' : '除以 ' + k) +
        '，得到给定范围内的两解。';
      if (h.pick([true, false])) {
        var options = opts('先在第一周内找两个角。', why);
        if ((base + u) % k === 0) return number(h, key, p + '较小的解是多少度？', (base + u) / k, options);
        return h.frac(key, p + '较小的解是多少度？', base + u, k, options);
      }
      var express = function (n) { return 'x = ' + (k === 1 ? n : n + '/' + k) + '°'; };
      return h.multi(key, p + '选出范围内的所有解。', [express(base + u), express(base + v)],
        [express(base + u - 360), express(base + (sign > 0 ? 210 : 30))],
        opts('同时检验正弦值和题设区间。', why));
    });
  }

  equationSkill('equation_basic', '解基本正弦方程', false);
  equationSkill('equation_advanced', '解含伸缩和平移的正弦方程', true);

  skill('first_crossing', '用反正弦求首次到达时刻', function (h, id) {
    var m = h.int(id, 1, 18);
    var a = 2 * h.int(id + '_a', 1, 9);
    var d = a + h.int(id + '_d', 1, 8);
    var p = '某水槽水位 y（米）随时间 t（分钟）变化，y = ' + d + ' + ' + a +
      ' sin(πt/' + 6 * m + ')，其中 t ≥ 0。';
    var why = '将 y = ' + (d + a / 2) + ' 代入，得 sin(πt/' + 6 * m + ') = 1/2。自变量从 0 开始增大，' +
      '第一次达到这一正弦值时为 arcsin(1/2) = π/6，所以 t = ' + m + ' 分钟。';
    if (h.pick([true, false])) {
      return number(h, id, p + '水位首次达到 ' + (d + a / 2) + ' 米是在第几分钟？', m,
        opts('先把水位条件化成正弦方程。', why));
    }
    return choose(h, id, p + '为什么求首次达到 ' + (d + a / 2) + ' 米的时刻时，选正弦自变量为 π/6？',
      '它是从 0 开始遇到的第一个解', ['它是第一周内较大的解', '每次到达这一水位时自变量都等于 π/6'],
      opts('从 0 起看正弦值第一次升到 1/2。', why));
  });

  skill('crossing_meaning', '读懂周期模型中两个解的含义', function (h, id) {
    var m = h.int(id, 1, 15);
    var a = h.int(id + '_a', 1, 8) * 2;
    var d = a + 4;
    var p = '水位 y（米）满足 y = ' + d + ' + ' + a + ' sin(πt/' + 6 * m + ')，t 用分钟计。目标水位是 ' +
      (d + a / 2) + ' 米。第一周期内达到该水位的时刻为 t = ' + m + ' 和 t = ' + 5 * m + '。';
    var why = '两个时刻正弦自变量分别为 π/6 和 5π/6。π/6 在第一象限，水位上升。5π/6 在第二象限，水位下降。' +
      '因此这段高于目标水位的时长为 ' + 5 * m + ' − ' + m + ' = ' + 4 * m + ' 分钟。';
    if (h.pick([true, false])) {
      return number(h, id, p + '这一周期中，水位高于目标水位共持续多少分钟？', 4 * m,
        opts('看两次越过目标水位之间的间隔。', why));
    }
    return h.multi(id, p + '选择对两个解的正确解释。', ['第一次是上升经过目标水位', '第二次是下降经过目标水位'],
      ['第一次是全周期的最高点', '第二次是全周期的最低点'], opts('想一想正弦曲线怎样经过两个交点。', why));
  });

  var formulas = [
    ['两角和的正弦', 'sin(A + B)', 'sin A cos B + cos A sin B'],
    ['两角差的正弦', 'sin(A − B)', 'sin A cos B − cos A sin B'],
    ['两角和的余弦', 'cos(A + B)', 'cos A cos B − sin A sin B'],
    ['两角差的余弦', 'cos(A − B)', 'cos A cos B + sin A sin B']
  ];

  [0, 2].forEach(function (start) {
    skill('addition_' + start, '两角和与差的' + (start ? '余弦' : '正弦') + '公式', function (h, id) {
      var k = h.int(id, 11, 27);
      var j = start + h.pick([0, 1]);
      var a = k + '°';
      var b = (k + 30) + '°';
      var expr = function (text) { return text.replace(/A/g, a).replace(/B/g, b); };
      var why = '平面向量转过角 B 后，横坐标为 cos A cos B − sin A sin B，纵坐标为 sin A cos B + cos A sin B。' +
        '把 B 改为 −B，正弦变号而余弦不变，就得到差角公式。';
      if (h.pick([true, false])) {
        return choose(h, id, '把 ' + expr(formulas[j][1]) + ' 按两角和与差公式展开。', expr(formulas[j][2]),
          formulas.filter(function (_, i) { return i !== j; }).map(function (row) { return expr(row[2]); }),
          opts('同一种函数的和角、差角公式只差一个符号。', why));
      }
      return h.match(id, '将 A = ' + a + '、B = ' + b + ' 代入。给名称配上展开式。', formulas.slice(start, start + 2).map(function (row) {
        return [row[0], expr(row[2])];
      }), opts('差角公式可以用 −B 代替和角公式中的 B。', why));
    });
  });

  [0, 1].forEach(function (i) {
    skill('exact_addition_' + i, '用和差公式求' + names[i] + '精确值', function (h, id) {
      var k = h.int(id, -12, 12);
      var plus = h.pick([true, false]);
      var b = plus ? 30 : -30;
      var angle = 45 + b + 360 * k;
      var s = '(√6 − √2)/4';
      var l = '(√6 + √2)/4';
      var small = plus === Boolean(i);
      var right = small ? s : l;
      var sign = plus !== Boolean(i) ? ' + ' : ' − ';
      var why = '去掉整周后，把角写成 45° ' + (plus ? '+ ' : '− ') + '30°。' +
        (i ? '余弦公式用同名函数相乘，和角取减、差角取加。' : '正弦公式用异名函数相乘，和角取加、差角取减。') +
        '代入特殊角的值，两项整理为 √6/4' + sign + '√2/4，结果是 ' + right + '。';
      if (h.pick([true, false])) {
        return choose(h, id, fn[i] + ' (' + angle + '°) 的精确值是什么？', right,
          [small ? l : s, '(√6' + sign + '√2)/2'], opts('先去掉整周，再把角拆成两个特殊角。', why));
      }
      return h.sort(id, '用两角和与差公式求 ' + fn[i] + ' (' + angle + '°)，按此解法的顺序排列。',
        ['去掉整周，把角拆成 45° 与 30° 的和或差', '按和差公式展开，代入两个特殊角的函数值', '通分整理，保留根式的精确值'],
        opts('从识别合适的特殊角开始。', why));
    });
  });


  function unit(n, khan, title, icon, subtitle, map, guide, levels) {
    var id = 'trig_u' + n;
    return {
      id: id, khan: khan, title: title, icon: icon, subtitle: subtitle,
      realm: map.realm,
      landmarks: map.landmarks,
      guidebook: guide.map(function (entry) { return { title: entry[0], body: entry[1] }; }),
      levels: levels.map(function (level, i) {
        var boss = i === levels.length - 1;
        var card = level[4];
        return {
          id: id + (boss ? '_boss' : '_l' + (i + 1)), title: level[0], icon: level[1],
          skills: level[2].split(' ').map(function (key) { return 'trig_' + key; }), khan: level[3],
          lesson: {
            intro: card[0], formulaHtml: card[1], exampleTitle: card[2],
            exampleSteps: card[3], tip: card[4]
          },
          isBoss: boss
        };
      })
    };
  }

  global.MathContent.register('trig', {
    id: 'trig', slug: 'trigonometry', title: '三角函数', order: 16,
    khanRef: '可汗中文版 · 三角函数', khanUrl: 'https://zh.khanacademy.org/math/trigonometry',
    realm: { ascend: '三角仙域', galaxy: '三角星区' },
    units: [
      unit(1, 'trigonometry-right-triangles', '直角三角形与三角函数', '📐',
        '从相似和边长比出发，用三角函数求边长、角度和实际距离。', {
          realm: { ascend: '勾股仙峰', galaxy: '直角星站' },
          landmarks: [{ ico: '📐', text: '直角石阶' }, { ico: '🔭', text: '测高台' }]
        }, [
          ['相似确定边长比', '两个直角三角形有一个对应锐角相等，就有两组角分别相等。对应边同倍放缩，所以相对于这个锐角的三种边长比保持不变。'],
          ['先选参考角', '正弦是对边与斜边之比，余弦是邻边与斜边之比，正切是对边与邻边之比。参考角换成另一个锐角时，对边和邻边互换。'],
          ['解直角三角形', '求边时，从三角函数的定义中挑出连接已知边和所求边的等式。求锐角时，先用边长求函数值，再用反三角函数从锐角范围内找角。'],
          ['互余和倒数', '互余两角的正弦和余弦交叉相等。正割、余割和余切依次是余弦、正弦和正切的倒数。']
        ], [
          ['相似与边长比', '📏', 'similar ratio_match', ['use-ratios-in-right-triangles'], [
            '给定一个锐角和直角后，第三个角也确定，所有这样的直角三角形都相似。对应边同时乘以同一个倍数，因此它们的比值固定。',
            '相似时：第二个三角形的对应边长 = 第一个三角形的对应边长 × 放大倍数。',
            '用同一个锐角比较两个直角三角形',
            ['第一个三角形中，锐角 A 的对边长 3，斜边长 5。第二个三角形也有锐角 A，斜边长 20。',
              '这两个三角形相似，第二个的斜边是第一个的 20 ÷ 5 = 4 倍。',
              '所以第二个三角形中 A 的对边长 3 × 4 = 12，对边与斜边之比仍为 3/5。'],
            '先找到对应边，再取比例。'
          ]],
          ['认识正弦余弦正切', '📐', 'sin_ratio cos_ratio tan_ratio', ['trigonometry_1'], [
            '三角函数用固定的边长比描述锐角。斜边总对着直角，两条直角边则由参考角区分为对边和邻边。',
            'sin A = 对边 ÷ 斜边，cos A = 邻边 ÷ 斜边，tan A = 对边 ÷ 邻边。',
            '用 5、12、13 三边求 A 的三个函数值',
            ['认准参考角 A，设它的对边是 5，邻边是 12，斜边是 13。',
              '正弦和余弦都用斜边作分母，得 sin A = 5/13、cos A = 12/13。',
              '正切用邻边作分母，得 tan A = 5/12。'],
            '邻边指与参考角相邻的那条直角边。'
          ]],
          ['用三角函数求边', '📏', 'find_side_0 find_side_1', ['trigonometry_2'], [
            '一个锐角确定了边长比，给定其中一条边，就确定了这个比例对应的实际长度。用包含这两条边的三角函数列式，再把未知边单独留在一边。',
            '对边 = 斜边 × sin A；斜边 = 对边 ÷ sin A。',
            '已知 30° 的对边长 6，求斜边',
            ['写出 sin 30° = 6 ÷ 斜边。',
              '用 sin 30° = 1/2 代入。等式两边先乘斜边，再除以 1/2。',
              '斜边 = 6 ÷ (1/2) = 12。'],
            '斜边最长，可以用这个事实检查乘除方向。'
          ]],
          ['用三角函数求角', '🧭', 'angle_tool acute_angle', ['solve-for-an-angle-in-a-right-triangle'], [
            '已知两边能算出相应的三角函数值。三种函数在锐角范围内分别严格单调，因此用对应的反函数可以确定唯一的角。',
            'A = arcsin(对边 ÷ 斜边) = arccos(邻边 ÷ 斜边) = arctan(对边 ÷ 邻边)。',
            '已知邻边长 4、斜边长 8，求锐角 A',
            ['邻边和斜边构成余弦，cos A = 4/8 = 1/2。',
              '在锐角范围内寻找余弦为 1/2 的角，即 arccos(1/2)。',
              'cos 60° = 1/2，所以 A = 60°。'],
            '计算器应采用题目要求的角度或弧度模式。'
          ]],
          ['互余两角的关系', '🔄', 'complement_sin complement_cos', ['relate-ratios-in-right-triangles'], [
            '直角三角形的两个锐角相加等于 90°。从另一个锐角看，同一条直角边由对边变成邻边，于是正弦和余弦互换。',
            'sin A = cos(90° − A)，cos A = sin(90° − A)。',
            '把 sin 37° 改写成余弦',
            ['先找 37° 的余角：90° − 37° = 53°。',
              '在这两个锐角组成的直角三角形里，37° 的对边是 53° 的邻边。',
              '用同一条直角边除以斜边，得 sin 37° = cos 53°。'],
            '互余的和是 90°，互补的和是 180°。'
          ]],
          ['解直角三角形应用', '🪜', 'right_model_0 right_model_1', ['applying-right-triangles'], [
            '水平和竖直方向互相垂直，可以和斜面、梯子或视线组成直角三角形。把题目给的长度与角度标到图上，就能看清要求的量是哪条边。',
            '与水平成角 A 的斜段：垂直高度差 = 斜段长 × sin A。',
            '长 10 米的坡道与地面成 30°，求垂直高度差',
            ['把沿坡道量得的 10 米标在斜边上，竖直高度是 30° 的对边。',
              '由正弦定义，高度 = 10 × sin 30°。',
              '代入 sin 30° = 1/2，得高度 5 米。'],
            '先确认题中距离是沿斜面量的还是水平量的。'
          ]],
          ['三角函数的倒数', '↔️', 'sec csc cot', ['reciprocal_trig_funcs'], [
            '同一对边长可以反过来相除，得到原比值的倒数。取倒数只交换分子、分母，参考角保持不变。',
            'sec A = <span class="m-frac"><span class="m-num">1</span><span class="m-den">cos A</span></span>，csc A = <span class="m-frac"><span class="m-num">1</span><span class="m-den">sin A</span></span>，cot A = <span class="m-frac"><span class="m-num">1</span><span class="m-den">tan A</span></span>（对应的分母非零）。',
            '已知对边 3、邻边 4、斜边 5，求三个倒数函数值',
            ['由 cos A = 4/5，得 sec A = 5/4。',
              '由 sin A = 3/5，得 csc A = 5/3。',
              '由 tan A = 3/4，得 cot A = 4/3。'],
            '用 sec 与 cos、csc 与 sin、cot 与 tan 成组记忆。'
          ]],
          ['直角三角形挑战', '🏆', 'similar sin_ratio find_side_1 angle_tool complement_cos cot', [], [
            '先在图上找直角和参考锐角，再给相关边命名。求边时解比例，求角时先找三角函数值，再检查结果和已知边长是否相符。',
            '找角 → 标边 → 选函数 → 列式 → 用长度或角的范围检验。',
            '已知梯子顶端离地 4 米，梯脚离墙 4 米',
            ['以梯子与地面的夹角 A 为参考角，对边与邻边都是 4 米。',
              'tan A = 4/4 = 1，因此锐角 A = 45°。',
              '再用 sin 45° = 4 ÷ 梯长，求得梯长为 4√2 米，大于两条直角边。'],
            '题目只给两条直角边时，正切常能直接给出所求锐角。'
          ]]
        ]),
      unit(2, 'unit-circle-trig-func', '单位圆与正弦曲线', '⭕',
        '从单位圆推导三角函数的性质，并用正弦曲线描述周期变化。', {
          realm: { ascend: '弦月天池', galaxy: '周期星环' },
          landmarks: [{ ico: '⭕', text: '单位圆盘' }, { ico: '🌊', text: '正弦潮' }]
        }, [
          ['单位圆的坐标', '从 x 轴正半轴起转过 A，终边与单位圆交点为 (cos A, sin A)。利用横纵坐标判断符号，再由 x² + y² = 1 得到勾股恒等式。'],
          ['弧度和特殊角', '弧度数等于有向弧长除以半径，因此半周是 π 弧度。特殊角的三角函数值可由等腰直角三角形或半个等边三角形推出。'],
          ['从图像读振幅与周期', '峰谷差的一半是振幅，峰谷纵坐标的平均值是中线高度。相邻波峰的横坐标差给出周期。'],
          ['从解析式读参数', '在 y = A sin[B(x − C)] + D 中，振幅为 |A|，中线为 y = D，周期为 2π/|B|。C 是按括号内的写法读出的相移，实际建模时可用一个指定的特征时刻确定它。']
        ], [
          ['单位圆上的点', '⭕', 'circle_degrees circle_sign', ['unit-circle'], [
            '把角的顶点放在单位圆圆心，始边放在 x 轴正半轴，终边和圆只有一个交点。半径为 1 时，横、纵投影直接给出余弦和正弦。',
            'P = (cos A, sin A)；当 cos A ≠ 0 时，tan A = sin A ÷ cos A。',
            '判断 150° 的终边交点坐标的符号',
            ['从 x 轴正半轴逆时针转 150°，终边落在第二象限。',
              '交点在 y 轴左边、x 轴上边，横坐标负、纵坐标正。',
              '所以 cos 150° 为负，sin 150° 为正。两者相除得 tan 150° 为负。'],
            '正角逆时针转，负角顺时针转。'
          ]],
          ['弧度制与单位圆', '🧭', 'radian_convert circle_radians', ['degrees_to_radians', 'unit-circle-with-radians'], [
            '相同的圆心角在半径放大时，所对弧长也按同样倍数放大。弧长除以半径所得的比值只由角决定，因而可以用它度量角。',
            '弧度数 = 有向弧长 ÷ 半径；180° = π 弧度。',
            '把 270° 化为弧度并标出终边交点',
            ['270° 是半周的 3/2 倍。',
              '所以对应的弧度数是 3π/2。',
              '从 x 轴正半轴逆时针转四分之三周，终边落在 y 轴负半轴上，交点为 (0, −1)。'],
            '换算整周时用 360° = 2π 弧度。'
          ]],
          ['勾股恒等式', '📐', 'identity_sin identity_cos', ['circles-and-pythagorean-identities'], [
            '单位圆上每一点到原点的距离都是 1。把距离平方写成横、纵坐标的平方和，就能联系同一个角的正弦和余弦。',
            'sin² A + cos² A = 1。',
            '已知终边在第二象限且 sin A = 3/5，求 cos A',
            ['代入勾股恒等式，得 cos² A = 1 − 9/25 = 16/25。',
              '由平方得到 |cos A| = 4/5。',
              '第二象限的横坐标为负，故 cos A = −4/5。'],
            '开方先得到绝对值，再用终边所在象限定号。'
          ]],
          ['特殊角三角函数值', '🔺', 'special_sin special_cos tan_special', ['trigonometric-functions-of-special-angles'], [
            '边长为 2 的等边三角形被高分成两个直角三角形，斜边为 2，短直角边为 1，另一边为 √3。45° 的两条直角边相等，由勾股定理可得斜边与直角边的比例。',
            'sin 30° = 1/2，sin 45° = √2 ÷ 2，sin 60° = √3 ÷ 2；tan A = sin A ÷ cos A。',
            '用半个等边三角形求 tan 30°',
            ['对 30° 而言，对边长 1，邻边长 √3，斜边长 2。',
              'sin 30° = 1/2，cos 30° = √3 ÷ 2。',
              '相除得 tan 30° = 1/√3 = √3 ÷ 3。'],
            '多个整周改变转过的角度，终边仍回到原处。'
          ]],
          ['从曲线读振幅周期', '📈', 'graph_0 graph_1 graph_2', ['midline-of-trig-functions', 'amplitude-of-trig-functions', 'period-of-trig-functions'], [
            '正弦曲线绕着一条水平中线振荡，波峰和波谷到中线的距离相等。曲线沿横轴重复，因此可以用相邻同类特征点的间距量出周期。',
            '振幅 = (最高值 − 最低值) ÷ 2；中线高度 = (最高值 + 最低值) ÷ 2。',
            '峰高 7、谷高 1，相邻波峰在 x = π 和 x = 5π',
            ['波峰与波谷的纵坐标差为 7 − 1 = 6，振幅为 3。',
              '二者纵坐标的平均值是 (7 + 1) ÷ 2 = 4，中线是 y = 4。',
              '相邻波峰的横坐标差是 5π − π = 4π，周期是 4π。'],
            '相邻波峰和波谷的水平距离是半个周期。'
          ]],
          ['从解析式读参数', '🔍', 'formula_0 formula_1 formula_2', ['find-amplitude-of-a-sinusoid-from-formula', 'find-midline-of-a-sinusoid-from-formula', 'find-period-of-a-sinusoid-from-formula'], [
            '正弦值在 −1 和 1 之间，乘数改变离中线的最大距离。括号内的自变量每变化 2π 就重复一次，常数项则把整条曲线竖直平移。',
            'y = A sin(Bx) + D（A、B 非零）：振幅 |A|，周期 2π/|B|，中线 y = D。',
            '分析 y = −3 sin(x/2) + 4',
            ['乘数 −3 使曲线可离中线 3 个单位，所以振幅是 3。',
              '括号里的 x/2 要增加 2π，x 要增加 4π，因此周期是 4π。',
              '加 4 把中线从 y = 0 上移到 y = 4。'],
            '振幅取绝对值，周期要除以括号内 x 的系数的绝对值。'
          ]],
          ['五点作图与相移', '✏️', 'five_points cos_points phase construct_wave', ['graphs_of_sine_and_cosine', 'construct-sinusoidal-functions', 'graphs-of-trigonometric-functions'], [
            '正弦和余弦一周中的五个关键点分别间隔四分之一周期。把每个点一起水平移动，能得到有相移的曲线；也可从曲线的关键点反推参数。',
            'y = A sin[B(x − C)] + D（A、B > 0）：在 x = C 从中线向上穿过，相邻关键点间隔 π/(2B)。',
            '找出 y = 2 sin(x − π) + 1 的一周期关键点',
            ['令 x − π = 0，得到起点 (π, 1)。',
              '此时周期为 2π，四分之一周期为 π/2。横坐标依次为 π、3π/2、2π、5π/2、3π。',
              '把正弦值 0、1、0、−1、0 乘 2 再加 1，纵坐标依次为 1、3、1、−1、1。',
              '按横坐标顺序标出这五点，再以平滑曲线连接并周期性延伸。'],
            '展开为 Bx + E 时，先提取 B，得到相移 C = −E/B。'
          ]],
          ['用正弦函数建模', '🌊', 'wave_context wave_model wave_shift_model', ['interpreting-trigonometric-graphs-in-context', 'modeling-with-periodic-functions', 'modeling-with-periodic-functions-2'], [
            '用正弦型函数描述规律的涨落时，先用峰谷确定中线和振幅，再用重复时间确定周期。起始状态决定选哪个特征点对齐模型。',
            '若 t = C 时取最高值，可用 y = D + A cos[<span class="m-frac"><span class="m-num">2π(t − C)</span><span class="m-den">T</span></span>]（A > 0，T > 0）。',
            '水位在 2 至 8 米之间，每 12 小时重复，第 3 小时达峰值',
            ['峰谷平均值得到中线 D = 5，峰谷差的一半得到振幅 A = 3。',
              '每隔 12 小时括号内须增加 2π，因此系数为 π/6。',
              '余弦在自变量 0 时最大，所以令 C = 3，得 y = 5 + 3 cos[<span class="m-frac"><span class="m-num">π(t − 3)</span><span class="m-den">6</span></span>]。'],
            '解释振幅用纵轴单位，解释周期和相移用横轴单位。'
          ]],
          ['单位圆与曲线挑战', '🏆', 'circle_radians identity_cos special_sin graph_0 phase wave_shift_model', [], [
            '看到角先想终边和单位圆坐标，看到曲线先找中线、峰谷和周期。由图写式时再选一个已知时刻，让括号对应最容易识别的角。',
            '图像 → 峰谷确定 A、D → 重复间隔确定 B → 指定特征点确定 C。',
            '峰值 9、谷值 3，波峰在第 2 小时和第 10 小时',
            ['先算中线 (9 + 3) ÷ 2 = 6，振幅 (9 − 3) ÷ 2 = 3。',
              '相邻波峰相隔 8 小时，故括号内 t 的系数为 2π/8 = π/4。',
              '用余弦最大值对齐第 2 小时的波峰，得 y = 6 + 3 cos[<span class="m-frac"><span class="m-num">π(t − 2)</span><span class="m-den">4</span></span>]。',
              '代入第 10 小时，余弦自变量为 2π，再次得到峰值 9。'],
            '相位相差一个整周仍能给出同一条曲线，选题目指定的特征点。'
          ]]
        ]),


      unit(3, 'trig-with-general-triangles', '解一般三角形', '🔺',
        '用正弦定理和余弦定理联系任意三角形的边与角。', {
          realm: { ascend: '三峰会盟', galaxy: '三角阵列' },
          landmarks: [{ ico: '☀️', text: '正弦台' }, { ico: '🔺', text: '余弦阵' }]
        }, [
          ['边和对角配对', '在三角形 ABC 中，a、b、c 分别是 A、B、C 的对边。正弦定理说每条边与其对角正弦的比相同。'],
          ['用高推出正弦定理', '从一个顶点作高，可以用另外两条边分别表示同一条高。两种表达相等，就得到两边与对角正弦之间的关系。'],
          ['夹角影响第三边', '余弦定理把两边平方和减去夹角产生的修正项。当夹角是 90° 时，余弦为 0，关系就成为勾股定理。'],
          ['按已知条件选定理', '两角和一边已知时，先补第三个角，再用正弦定理。两边及其夹角已知，或三边已知时，可以用余弦定理。']
        ], [
          ['正弦定理', '📐', 'sine_side sine_angle', ['law_of_sines'], [
            '一条高可以分别表示为两条斜边乘相应锐角的正弦。两种表达相等，整理得到边长与其对角正弦成正比；对钝角可以借助补角的正弦相等得到同样的关系。',
            'a ÷ sin A = b ÷ sin B = c ÷ sin C。',
            '已知 A = 30°、B = 45°、a = 5，求 b',
            ['先将 a 与 A、b 与 B 分别配成一组。',
              '由正弦定理，b = 5 × sin 45° ÷ sin 30°。',
              '代入得到 b = 5 × (√2 ÷ 2) ÷ (1/2) = 5√2。'],
            '由正弦值求内角时要检查补角能否满足条件，尤其是已知两边和其中一边的对角时。'
          ]],
          ['余弦定理', '📏', 'cosine_side cosine_angle', ['law_of_cosines'], [
            '把夹角一条边放在横轴上，另一条边端点投影到横轴的有向长度含有 cos C。用两个端点的距离平方展开，得到带 cos C 的修正项。',
            'c² = a² + b² − 2ab cos C；cos C = (a² + b² − c²) ÷ (2ab)。',
            '已知 a = 3、b = 8、C = 60°，求 c',
            ['C 是 a、b 的夹角，c 是它的对边。',
              '代入余弦定理，c² = 3² + 8² − 2 × 3 × 8 × (1/2) = 49。',
              '边长为正，所以 c = 7。'],
            '夹角为钝角时，cos C 为负，减去余弦修正项会使平方和增大。'
          ]],
          ['解三角形应用', '📍', 'survey survey_sine', ['law-of-sines-and-cosines-word-problems'], [
            '先把地点画成顶点，把测得的距离和角标在相应的边上或顶点处。先求出任何一组相对的边角，或先算夹角的对边，再继续求其余未知量。',
            '两角和一边 → 补角后用正弦定理；两边和夹角 → 用余弦定理。',
            '用一条 20 米基线测量到目标的距离',
            ['设测站 A、B 相距 20 米，观测目标为 P，∠PAB = 45°、∠PBA = 45°。',
              '由内角和得 ∠APB = 90°，所以已知边 AB 的对角为 90°。',
              'AP 对 45°，由正弦定理，AP = 20 × sin 45° ÷ sin 90° = 10√2 米。'],
            '把所求距离的两个端点连起来，再确定与它相对的角。'
          ]],
          ['解三角形挑战', '🏆', 'sine_side sine_angle cosine_side cosine_angle survey_sine', [], [
            '列出已知的边和角，优先用能同时包含已知量与一个未知量的关系。解出新边或新角后重新配对，最后用内角和及边长关系检查。',
            '边角成对用正弦定理；两边夹角或三边用余弦定理；A + B + C = 180°。',
            '已知 a = b = 6、C = 60°，解三角形',
            ['由余弦定理，c² = 36 + 36 − 2 × 6 × 6 × (1/2) = 36，因此 c = 6。',
              '由于 a = b，角 A 与 B 相等，和为 180° − 60° = 120°。',
              '两角各为 60°。三边相等、三个内角均为 60°，结果相符。'],
            '求角时，大边所对的角应比小边所对的角大。'
          ]]
        ]),
      unit(4, 'trig-equations-and-identities', '三角方程与恒等式', '🧮',
        '用反三角函数和周期性解方程，再用两角和与差公式求精确值。', {
          realm: { ascend: '归一仙阁', galaxy: '相位枢纽' },
          landmarks: [{ ico: '🔁', text: '周期门' }, { ico: '📜', text: '和差卷' }]
        }, [
          ['反三角函数的主值', '三角函数会重复取到同一数值，因此定义反函数前要限制原函数的定义域。反正弦、反余弦、反正切须各自在自己的值域内找主值。'],
          ['在指定范围内找全解', '先把含正弦的方程整理为 sin u = k，再在单位圆上找一周的全部解。利用周期平移到所需的 u 范围，最后换回原变量。'],
          ['把解放回情境', '同一个水位可能在上涨和下降时各经过一次。要按题目要求筛选首次时刻、有效时间范围或目标状态持续的时长。'],
          ['和角变差角', '在两角和公式中用 −B 代替 B，利用正弦是奇函数、余弦是偶函数，就能得到差角公式。拆角时优先选择三角函数值已知的特殊角。']
        ], [
          ['反三角函数', '↩️', 'inverse_0 inverse_1 inverse_2', ['inverse_trig_functions'], [
            '原三角函数往往在多个角取到同一个值。选定一个严格单调且覆盖所需函数值的区间后，每个输入才恰好对应一个反三角函数值。',
            '反正弦值域 [−90°, 90°]；反余弦值域 [0°, 180°]；反正切值域 (−90°, 90°)。',
            '求 arccos(−1/2) 的度数',
            ['令 A = arccos(−1/2)，则 cos A = −1/2 且 0° ≤ A ≤ 180°。',
              '60° 的余弦为 1/2，单位圆上关于 y 轴对称，两点横坐标互为相反数。',
              '所以 A = 180° − 60° = 120°。'],
            '反三角函数返回角，正割、余割等倒数函数返回比值。'
          ]],
          ['解正弦方程', '🧩', 'equation_basic equation_advanced', ['solve-basic-sinusoidal-equations', 'solve-advanced-sinusoidal-equations'], [
            '给定正弦值等于在单位圆上给定交点的纵坐标。水平线可能与圆相交两次，应在一周内找全，再用周期和题设区间筛选。',
            '若 sin u = sin α，则 u = α + 360°k 或 u = 180° − α + 360°k（k 为整数）。',
            '在 0° ≤ x &lt; 180° 内解 2 sin(2x) + 3 = 4',
            ['移项并除以 2，得到 sin(2x) = 1/2。',
              '由 x 的范围得 0° ≤ 2x &lt; 360°，在这一周内解得 2x = 30° 或 150°。',
              '除以 2，得到 x = 15° 或 75°，两解都在题设范围内。'],
            '先换算括号内角的范围；两族解重合时只记一次。'
          ]],
          ['周期情境中的方程', '🌊', 'first_crossing crossing_meaning', ['interpret-solutions-of-trigonometric-equations-in-context', 'inverse-trig-word-problems'], [
            '三角方程的每个解都表示模型达到目标值的一次时刻。要用取值范围和曲线的升降方向解释这些解，才能回答首次到达或持续多久。',
            '对 y = D + A sin(ωt)，达到 y₀ 时有 sin(ωt) = (y₀ − D) ÷ A。',
            '水位 y = 4 + 2 sin(πt/6)，第一周期何时达到 5 米？',
            ['把 y = 5 代入，整理得 sin(πt/6) = 1/2。',
              '一周内正弦自变量为 π/6 或 5π/6，所以时刻为 1 分钟或 5 分钟。',
              '第 1 分钟是上涨经过，第 5 分钟是下降经过。两次之间高于 5 米，持续 4 分钟。'],
            '先明确“第一次”从哪个时刻开始数。'
          ]],
          ['两角和与差公式', '➕', 'addition_0 addition_2', ['trig_addition_identities'], [
            '角 A 对应的单位向量可以沿横纵轴分解。把两个分量都旋转 B 后，它们的坐标相加，给出角 A + B 的余弦与正弦；换成 −B 就得到差角公式。',
            'sin(A ± B) = sin A cos B ± cos A sin B；cos(A ± B) = cos A cos B ∓ sin A sin B。',
            '由两角和的余弦公式推导差角公式',
            ['将 cos(A + B) = cos A cos B − sin A sin B 中的 B 换成 −B。',
              '利用 cos(−B) = cos B、sin(−B) = −sin B。',
              '整理得到 cos(A − B) = cos A cos B + sin A sin B。'],
            '余弦和角公式中间取减号，余弦差角公式中间取加号。'
          ]],
          ['用和差公式求精确值', '✏️', 'exact_addition_0 exact_addition_1', ['applying-angle-addition-formulas'], [
            '有些角的三角函数值没有直接记在特殊角表里，但这些角能拆成两个特殊角的和或差。展开后，只需要计算已知函数值的乘积和加减。',
            'sin(A − B) = sin A cos B − cos A sin B。',
            '求 sin 15° 的精确值',
            ['把 15° 写成 45° − 30°。',
              '展开得 sin 45° cos 30° − cos 45° sin 30°。',
              '代入得到 (√2 ÷ 2)(√3 ÷ 2) − (√2 ÷ 2)(1/2)，化为 (√6 − √2)/4。'],
            '保留根式并整理，避免中途用小数近似。'
          ]],
          ['方程与恒等式挑战', '🏆', 'inverse_1 equation_advanced crossing_meaning addition_2 exact_addition_0', [], [
            '遇到方程，先隔离三角函数，再根据单位圆的对称性和周期找全解。遇到精确值，先找可拆成的特殊角，再核对展开式中的符号和结果所在的范围。',
            '解方程：隔离函数 → 求一周内的解 → 按周期和区间筛选；求精确值：拆角 → 展开 → 化简。',
            '在 0° ≤ x &lt; 360° 内解 sin x = (√6 + √2)/4',
            ['由和角公式，sin(45° + 30°) = (√6 + √2)/4，所以 x = 75° 是一个解。',
              '单位圆上关于 y 轴对称的点纵坐标相同，因此 x = 180° − 75° = 105° 也是解。',
              '一个正的纵坐标在单位圆上只对应这两个点，一周内的解就是 75° 和 105°。'],
            '反正弦可以帮助找到一个解，再用对称与周期找其余解。'
          ]]
        ])
    ],
    skills: skills
  });
})(window);
