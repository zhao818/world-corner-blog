/* 数学冒险课程内容：初级代数。按可汗学院中文版 15 个单元组织，原创例题与参数化练习。 */
(function (global) {
  'use strict';

  var skills = {};

  function skill(name, title, make) {
    var id = 'prealg_' + name;
    skills[id] = { title: title, make: function (h) { return make(h, id); } };
  }

  function options(hint, explanationHtml, visualHtml) {
    return { hint: hint, explanationHtml: explanationHtml, visualHtml: visualHtml || '' };
  }

  function number(h, id, prompt, answer, opts) {
    opts.numericValue = answer;
    return h.keypad(id, prompt, answer, opts);
  }

  function choice(h, id, prompt, answer, wrong, opts) {
    opts.optionLimit = wrong.length + 1;
    return h.choice(id, prompt, answer, wrong, opts);
  }

  function steps(h, id, prompt, ordered, wrong, opts) {
    var chips = ordered.concat(wrong).map(function (label, i) {
      return { id: 'p' + i, labelHtml: h.fmt(label) };
    });
    var order = ordered.map(function (_, i) { return 'p' + i; });
    var q = h.steps(id, prompt, chips, order, opts.explanationHtml, opts.visualHtml);
    q.hint = opts.hint;
    return q;
  }

  function bar(h, id, prompt, total, step, unit, cells, opts) {
    opts.totalCells = total;
    opts.cellStepValue = step;
    opts.unitLabel = unit;
    opts.targetCells = cells;
    return h.bar(id, prompt, opts);
  }

  function point(h, id, prompt, x, y, opts) {
    opts.xMin = -6;
    opts.xMax = 6;
    opts.yMin = -6;
    opts.yMax = 6;
    var q = h.point(id, prompt, [x, y], opts);
    q.visualHtml = opts.visualHtml;
    return q;
  }

  function pair(x, y) {
    return '(' + x + '，' + y + ')';
  }

  function signed(n) {
    return n < 0 ? ' − ' + Math.abs(n) : ' + ' + n;
  }

  function gcd(a, b) {
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }

  function linear(m, b) {
    return (m === 1 ? 'x' : m === -1 ? '−x' : m + 'x') + (b ? signed(b) : '');
  }

  function table(headers, rows) {
    return '<table class="ratio-table"><thead><tr><th>' + headers.join('</th><th>') +
      '</th></tr></thead><tbody>' + rows.map(function (row) {
        return '<tr><td>' + row.join('</td><td>') + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  function graph(h, lines, dots) {
    var inner = '';
    var i;
    for (i = -6; i <= 6; i++) {
      inner += '<path d="M' + (120 + 10 * i) + ' 15v120M60 ' + (75 + 10 * i) +
        'h120" stroke="#cbd5e1"/>';
    }
    inner += '<path d="M57 75h129M120 138V10" stroke="#334155" stroke-width="1.5"/>' +
      '<g font-size="10" fill="#334155"><text x="189" y="78">x</text><text x="125" y="12">y</text>' +
      '<text x="108" y="87">0</text><text x="128" y="88">1</text><text x="109" y="68">1</text></g>';
    inner += lines.map(function (line, j) {
      return '<path d="M' + (120 + 10 * line[0]) + ' ' + (75 - 10 * line[1]) +
        'L' + (120 + 10 * line[2]) + ' ' + (75 - 10 * line[3]) +
        '" stroke="' + (j ? '#b45309' : '#2563eb') + '" stroke-width="2"/>';
    }).join('');
    inner += dots.map(function (dot) {
      return h.dot(120 + 10 * dot[0], 75 - 10 * dot[1], '#9f1239', dot[2], 8, -7);
    }).join('');
    return h.svg(inner, '平面直角坐标系，每小格表示一个单位。');
  }

  // 因数、倍数与规律
  skill('factor_pair', '补全因数对', function (h, id) {
    var n = h.int(id, 3, 18);
    var a = h.int(id + '_a', 2, 5);
    return number(h, id, a + ' × □ = ' + a * n + '。求 □ 中的正整数。', n,
      options('已知乘积和一个因数，用除法找另一个因数。',
        a * n + ' ÷ ' + a + ' = ' + n + '，相乘检验可得这一对因数。'));
  });

  skill('factors', '辨认因数', function (h, id) {
    var n = h.int(id, 4, 21);
    return h.multi(id, '从选项中选出 ' + 6 * n + ' 的所有正因数。', [2 * n, 3 * n], [4 * n, 5 * n],
      options('把原数除以每个选项，检查余数是否为 0。',
        '6 既能被 2 整除，也能被 3 整除，所以 ' + 6 * n + ' 能被 ' + 2 * n + ' 和 ' +
        3 * n + ' 整除。用 4 或 5 份分组时，6 份分不尽。'));
  });

  skill('factor_relation', '因数与倍数的对应关系', function (h, id) {
    var n = h.int(id, 7, 24);
    return h.match(id, '已知 ' + n + ' × 3 = ' + 3 * n + '。配对组成正确的句子。',
      [[n + ' 是', 3 * n + ' 的因数'], [3 * n + ' 是', n + ' 的倍数']],
      options('乘积能被每一个因数整除。',
        3 * n + ' ÷ ' + n + ' = 3，因而较小的已知乘数是因数，乘积是它的倍数。'));
  });

  skill('multiple_bar', '等量分组与倍数', function (h, id) {
    var size = h.int(id, 2, 20);
    var groups = h.int(id + '_groups', 2, 7);
    return bar(h, id, '每格表示一盒，每盒装 ' + size + ' 支铅笔。请涂出 ' + size * groups + ' 支。',
      8, size, '支', groups, options('每涂一格，就增加一盒的支数。',
        size * groups + ' ÷ ' + size + ' = ' + groups + '。恰好装满 ' + groups + ' 盒，所以总数是每盒支数的倍数。'));
  });

  skill('prime', '区分质数、合数与 1', function (h, id) {
    var p = h.pick([3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41]);
    return h.match(id, '将 1、' + p + ' 和 ' + 2 * p + ' 按正因数的个数分类。', [[p, '质数'], [2 * p, '合数'], [1, '既非质数也非合数']],
      options('按正因数个数分类。', p + ' 只有 1 和自身两个正因数，' + 2 * p +
        ' 还有正因数 2，而 1 只有一个正因数。'));
  });

  skill('composite', '用非平凡因数证明是合数', function (h, id) {
    var n = h.int(id, 3, 24);
    return choice(h, id, '哪条等式能直接证明 ' + 4 * n + ' 是合数？',
      '4 × ' + n + ' = ' + 4 * n, ['1 × ' + 4 * n + ' = ' + 4 * n, 4 * n + ' ÷ ' + 4 * n + ' = 1'],
      options('找一个既不是 1，也不是原数的正因数。', '4 大于 1 而且小于 ' + 4 * n +
        '，它能整除原数，所以原数至少有三个不同的正因数。'));
  });

  skill('prime_tree', '分解质因数', function (h, id) {
    var p = h.pick([3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41]);
    return steps(h, id, '用反复除以 2 的方法分解 ' + 8 * p + '，按顺序拼出各步。',
      [8 * p + ' ÷ 2 = ' + 4 * p, 4 * p + ' ÷ 2 = ' + 2 * p, 2 * p + ' ÷ 2 = ' + p],
      [8 * p + ' ÷ 2 = ' + 2 * p], options('每一步用上一步所得的商继续除。',
        '连续取出三个因数 2，最后的商 ' + p + ' 是质数，所以原数 = 2 × 2 × 2 × ' + p + '。'));
  });

  skill('prime_product', '识别完全分解的乘积', function (h, id) {
    var a = h.pick([3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41]);
    return choice(h, id, '哪一项是 ' + 12 * a + ' 的质因数分解？', '2 × 2 × 3 × ' + a,
      ['4 × 3 × ' + a, '2 × 2 × 3 × ' + 2 * a], options('逐项检查乘积和每个因数的类别。',
        '先写成 4 × 3 × ' + a + '，再把合数 4 拆为 2 × 2。余下的因数都是质数，分解到这里结束。'));
  });

  skill('sequence', '按固定差接着排数', function (h, id) {
    var a = h.int(id, 1, 16);
    var d = h.int(id + '_d', 2, 8);
    var ordered = [a + 3 * d, a + 4 * d, a + 5 * d];
    return h.sort(id, '数列开头是 ' + [a, a + d, a + 2 * d].join('、') + '。按原规律排出接下来的三项。',
      ordered, options('相邻两项作差，找出每次增加多少。',
        '相邻项的差是 ' + d + '。从 ' + (a + 2 * d) + ' 起连续加三次，得到 ' + ordered.join('、') + '。'));
  });

  skill('shape_cycle', '图形循环中的位置', function (h, id) {
    var n = h.int(id, 7, 43);
    var shapes = ['●', '▲', '■'];
    var i = (n - 1) % 3;
    return choice(h, id, '按 ●、▲、■ 循环摆图形，从第 1 个开始数。第 ' + n + ' 个是哪种？',
      shapes[i], [shapes[(i + 1) % 3], shapes[(i + 2) % 3]],
      options('每三个一组，检查最后一组数到了第几个。',
        '去掉前面 ' + Math.floor((n - 1) / 3) + ' 个完整小组，目标在剩余小组的第 ' +
        (i + 1) + ' 位，所以是 ' + shapes[i] + '。'));
  });

  skill('parentheses', '求带括号算式的值', function (h, id) {
    var a = h.int(id, 2, 17);
    var b = h.int(id + '_b', 2, 6);
    return number(h, id, '求 (' + a + ' + ' + b + ') × 3 的值。', (a + b) * 3,
      options('括号里的和先算成一个数。', '先算 ' + a + ' + ' + b + ' = ' + (a + b) +
        '，再把整个和乘 3，得到 ' + (a + b) * 3 + '。'));
  });

  skill('group_expression', '用括号表示先求和', function (h, id) {
    var p = h.int(id, 4, 18);
    return choice(h, id, '做 3 个文具礼包，每包有一本 ' + p + ' 元的本子和一支 2 元的笔。总价怎样列式？',
      '3 × (' + p + ' + 2)', ['3 × ' + p + ' + 2', '3 + (' + p + ' + 2)'],
      options('先把每个礼包里两样物品的单价合在一起。',
        '每包要付 ' + p + ' + 2 元，3 包都含这两样物品，因此把括号里的整笔费用乘 3。'));
  });

  skill('pattern_rule', '写出两个数列的对应规则', function (h, id) {
    var d = h.int(id, 2, 16);
    return choice(h, id, '数列 x 从 1 开始，每次加 1。数列 y 从 ' + (d + 2) +
      ' 开始，也每次加 1。哪个式子给出每一对对应项的关系？',
      'y = x + ' + (d + 1), ['y = x + ' + (d + 2), 'y = ' + (d + 2) + 'x'],
      options('两列同步增加同样的量，比较同一位置上的差。',
        '首项的差是 ' + (d + 2) + ' − 1 = ' + (d + 1) + '，后续两列各增加 1，差保持不变。'));
  });

  skill('rule_table', '按规则填对应值', function (h, id) {
    var b = h.int(id, 2, 18);
    return h.match(id, '按 y = 2x + ' + b + '，把输入 x 与输出 y 配对。',
      [[0, b], [1, b + 2], [3, b + 6]], options('每次先把输入乘 2，再加固定数。',
        '代入 0、1、3，先得到 0、2、6，再分别加 ' + b + '，得到 ' + [b, b + 2, b + 6].join('、') + '。'));
  });

  skill('rule_point', '把对应项标成坐标', function (h, id) {
    var x = h.int(id, -3, 3);
    var b = h.int(id + '_b', -2, 3);
    return point(h, id, '规则是 y = ' + linear(1, b) + '。标出 x = ' + x + ' 对应的点。', x, x + b,
      options('先用规则求纵坐标，横坐标沿用题给的输入。',
        '将 ' + x + ' 代入规则，纵坐标为 ' + (x + b) + '。把输入写在前，得到 ' + pair(x, x + b) + '。'));
  });

  // 比、百分数与正比例
  skill('read_ratio', '按给定顺序写比', function (h, id) {
    var a = h.int(id, 2, 17);
    var b = a + 3;
    return choice(h, id, '图书角有 ' + a + ' 本科普书和 ' + b + ' 本故事书。哪一项表示科普书与故事书的本数之比？',
      a + ':' + b, [b + ':' + a, a + ':' + (a + b)], options('先圈出题目中写在“与”前后的两个量。',
        '比的前项是科普书本数 ' + a + '，后项是故事书本数 ' + b + '。全体图书本数不参与这个比。'));
  });

  function doubleLine(h, a, b) {
    var inner = '<path d="M50 53h155M50 103h155" stroke="#334155" stroke-width="2"/>' +
      '<text x="8" y="55">面粉</text><text x="8" y="105">牛奶</text>';
    [[0, a, 2 * a, 3 * a], [0, b, '?', 3 * b]].forEach(function (values, row) {
      values.forEach(function (value, i) {
        var x = 56 + 44 * i;
        var y = 53 + 50 * row;
        inner += '<path d="M' + x + ' ' + (y - 4) + 'v8" stroke="#334155"/>' +
          '<text text-anchor="middle" x="' + x + '" y="' + (y - 9) + '">' + value + '</text>';
      });
    });
    return h.svg(inner, '面粉轴标 0、' + a + '、' + 2 * a + '、' + 3 * a + '；牛奶轴标 0、' + b + '、问号、' + 3 * b + '。单位都是份。');
  }

  skill('double_line', '补齐双数轴的刻度', function (h, id) {
    var a = h.int(id, 2, 16);
    var b = h.int(id + '_b', 2, 9);
    return number(h, id, '按固定配方，' + a + ' 份面粉配 ' + b + ' 份牛奶。双数轴上 ' + 2 * a +
      ' 份面粉对应几份牛奶？', 2 * b, options('从两个原点出发数相同的格数。',
        2 * a + ' 是 ' + a + ' 的 2 倍，配方不变时牛奶也用 2 倍，所以需要 ' + 2 * b + ' 份。', doubleLine(h, a, b)));
  });

  skill('ratio_table', '填写等比表', function (h, id) {
    var a = h.int(id, 3, 18);
    return h.match(id, '每箱装 ' + a + ' 瓶水。把箱数和瓶数配对，相当于给双数轴的对齐刻度填表。',
      [[1, a], [2, 2 * a], [4, 4 * a]], options('每箱瓶数相同，看看多了几倍箱数。',
        '瓶数 = 每箱瓶数 × 箱数。1 箱、2 箱、4 箱依次对应 ' + [a, 2 * a, 4 * a].join('、') + ' 瓶。'));
  });

  skill('ratio_bar', '用条形图表示两部分的比', function (h, id) {
    var a = h.int(id, 1, 5);
    var b = h.int(id + '_b', 1, 5);
    var k = h.int(id + '_k', 2, 5);
    return bar(h, id, '红纸和蓝纸的张数比是 ' + a + ':' + b + '。共 ' + (a + b) * k +
      ' 张，每格 ' + k + ' 张，涂出红纸部分。', a + b, k, '张', a,
      options('整个条形图一共分成前项与后项之和那么多份。',
        '红纸占 ' + a + ' 份，蓝纸占 ' + b + ' 份。每格正好是一份，涂 ' + a + ' 格表示 ' + a * k + ' 张红纸。'));
  });

  skill('ratio_point', '用坐标表示对应的数量', function (h, id) {
    var groups = h.int(id, 1, 3);
    var a = h.int(id + '_a', 1, Math.floor(6 / groups));
    var b = h.int(id + '_b', 1, Math.floor(6 / groups));
    return point(h, id, '每 ' + a + ' 张红纸搭配 ' + b + ' 张蓝纸。横轴记红纸张数，纵轴记蓝纸张数，标出 ' + groups + ' 组配齐后的点。',
      a * groups, b * groups, options('横、纵两项都乘组数。',
        groups + ' 组有红纸 ' + a * groups + ' 张、蓝纸 ' + b * groups + ' 张，所以坐标为 ' + pair(a * groups, b * groups) + '。'));
  });

  skill('ratio_units', '统一单位后写比', function (h, id) {
    var n = h.int(id, 2, 18);
    return choice(h, id, '一条绳长 ' + n + ' 米，另一条长 25 厘米。较长的绳是较短的几倍？',
      4 * n, [2 * n, 25 * n], options('两条绳先都用厘米来表示。',
        n + ' 米等于 ' + 100 * n + ' 厘米。同单位相除，' + 100 * n + ' ÷ 25 = ' + 4 * n + '。'));
  });

  skill('part_whole', '由两部分的比求总量占比', function (h, id) {
    var a = h.int(id, 2, 18);
    return h.frac(id, '社团中七年级与八年级人数比是 ' + a + ':3，只有这两个年级。八年级占全社团人数的几分之几？',
      3, a + 3, options('分母表示两部分合起来的份数。',
        '七年级 ' + a + ' 份、八年级 3 份，合计 ' + (a + 3) + ' 份，八年级占 ' + h.fmt('3/' + (a + 3)) + '。'));
  });

  skill('unit_rate', '求单位时间的工作量', function (h, id) {
    var r = h.int(id, 4, 18);
    var t = h.int(id + '_t', 2, 6);
    return number(h, id, '印刷室匀速 ' + t + ' 分钟印 ' + r * t + ' 张，平均每分钟印几张？', r,
      options('把总张数平均分到每一分钟。', r * t + ' 张 ÷ ' + t + ' 分钟 = ' + r + ' 张/分钟。'));
  });

  skill('compare_rate', '按统一的单位量比较速度', function (h, id) {
    var v = h.int(id, 4, 18);
    return h.sort(id, '三台打印机匀速工作，其中一台每分钟印 ' + (v + 2) + ' 张。把三项记录按打印速度从慢到快排序。',
      ['2 分钟印 ' + 2 * v + ' 张', '3 分钟印 ' + 3 * (v + 1) + ' 张', '1 分钟印 ' + (v + 2) + ' 张'],
      options('分钟数不同，先都换算成每分钟的张数。',
        '用张数除以分钟数，三项从慢到快的单位速度是 ' + [v, v + 1, v + 2].join('、') + ' 张/分钟。'));
  });

  skill('rate_use', '用单位量预测总量', function (h, id) {
    var a = h.int(id, 4, 18);
    var t = h.int(id + '_t', 4, 9);
    return number(h, id, '水龙头匀速 ' + t + ' 秒放水 ' + a * t + ' 升。按这个速度，3 秒放水多少升？', 3 * a,
      options('先求每秒放的水量，再乘所问秒数。',
        a * t + ' ÷ ' + t + ' = ' + a + ' 升/秒，3 秒是 ' + a + ' × 3 = ' + 3 * a + ' 升。'));
  });

  skill('percent_bar', '把百分数表示为涂色面积', function (h, id) {
    var n = h.int(id, 1, 9);
    var doubled = h.pick([true, false]);
    var total = doubled ? 20 : 10;
    var step = doubled ? 5 : 10;
    return bar(h, id, '整条表示 100%。请涂出整条的 ' + n * step + '%。', total, step, '%', n,
      options('用 100% 除以总格数，求每格占比。',
        '整条分成 ' + total + ' 格，每格占 ' + step + '%，' + n * step + '% 正好包含 ' + n + ' 个这样的格子。'));
  });

  skill('percent_match', '配对百分数、分数与小数', function (h, id) {
    var n = h.int(id, 1, 28);
    return h.match(id, '把 ' + [n, n + 30, n + 60].join('%、') + '% 与等值的分数或小数配对。',
      [[n + '%', n + '/100'], [(n + 30) + '%', (n + 30) / 100], [(n + 60) + '%', (n + 60) + '/100']],
      options('百分号表示除以 100。', '每个百分号前的数都要除以 100。例如 ' + (n + 30) +
        '% = ' + h.fmt((n + 30) + '/100') + ' = ' + (n + 30) / 100 + '。'));
  });

  skill('percent_fraction', '把分数化成百分数', function (h, id) {
    var n = h.int(id, 1, 19);
    return choice(h, id, '把 ' + h.fmt(n + '/20') + ' 化成百分数。', 5 * n + '%',
      [n + '%', 2 * n + '%'], options('把分母 20 扩成 100，分子也要乘同一个数。',
        '分子分母同乘 5。结果是 ' + h.fmt(5 * n + '/100') + '，即 ' + 5 * n + '%。'));
  });

  skill('percent_decimal', '小数和百分数互化', function (h, id) {
    var n = h.int(id, 2, 39);
    var backwards = h.pick([true, false]);
    if (backwards) {
      return number(h, id, '把 ' + n + '% 写成小数。', n / 100,
        options('百分数的分母是 100。', n + '% 表示 ' + h.fmt(n + '/100') + '，分子除以 100 得 ' + n / 100 + '。'));
    }
    return choice(h, id, '把小数 ' + n / 100 + ' 写成百分数。', n + '%', [n / 100 + '%', n / 10 + '%'],
      options('先把小数写成分母是 100 的分数。',
        n / 100 + ' = ' + h.fmt(n + '/100') + '，也就是 ' + n + '%。'));
  });

  skill('percent_equivalent', '识别百分数乘法的等价算式', function (h, id) {
    var n = h.int(id, 3, 19);
    var p = h.pick([10, 20, 30, 40, 50]);
    return h.multi(id, '哪些式子能求 ' + 10 * n + ' 的 ' + p + '%？',
      [10 * n + ' × ' + p / 100, 10 * n + ' ÷ 100 × ' + p],
      [10 * n + ' × ' + p, 10 * n + ' + ' + p / 100],
      options('一个百分数可以先写成小数，也可以拆成若干个 1%。',
        '用小数乘是直接取 ' + p + '%；先除以 100 则先取 1%，再乘 ' + p + ' 得到同样的部分。'));
  });

  skill('percent_solve', '由部分与总量求百分比', function (h, id) {
    var n = h.int(id, 1, 19);
    return choice(h, id, '投球练习共投 20 次，命中 ' + n + ' 次，命中率是多少？',
      5 * n + '%', [n + '%', 2 * n + '%'], options('用命中次数除以投球总次数。',
        '每次命中占总数的 5%，因为 100% ÷ 20 = 5%。命中 ' + n + ' 次就是 ' + 5 * n + '%。'));
  });

  skill('percent_total', '根据部分量反求总量', function (h, id) {
    var n = h.int(id, 3, 22);
    return number(h, id, '班级图书角 ' + n + ' 本绘本，占全部图书的 25%。共有多少本图书？', 4 * n,
      options('已知的是全体的四分之一，把它还原成全体。',
        '25% = 1/4，全部图书有四个这样的部分，所以共有 ' + n + ' × 4 = ' + 4 * n + ' 本。'));
  });

  skill('discount', '用等价算式计算折后价', function (h, id) {
    var p = h.int(id, 3, 19) * 10;
    return h.multi(id, '原价 ' + p + ' 元的书包打八折，选出求折后价的所有算式。',
      [p + ' × 0.8', p + ' − ' + p + ' × 0.2'], [p + ' × 0.2', p + ' − ' + p + ' × 0.8'],
      options('八折是付原价的 80%，也就是少付原价的 20%。',
        '直接取原价的 80%，或从原价减去优惠的 20%，两种算法都得到 ' + p * 8 / 10 + ' 元。'));
  });

  skill('markup', '求按成本加价后的售价', function (h, id) {
    var p = h.int(id, 3, 19) * 10;
    return number(h, id, '一套文具的成本是 ' + p + ' 元，商店按成本加价 10% 定价。售价多少元？', p + p / 10,
      options('这里的 10% 以成本为单位“1”，算出后要加回成本。',
        '加价额为 ' + p + ' × 0.1 = ' + p / 10 + ' 元。售价为成本与加价额的和，即 ' + (p + p / 10) + ' 元。'));
  });

  skill('tax_service', '区分附加费用与应付总额', function (h, id) {
    var p = h.int(id, 4, 20) * 20;
    var isTax = h.pick([true, false]);
    var fee = isTax ? '税额' : '服务费';
    var context = isTax ? '某批器材的不含税价' : '某研学场馆的团体预订费';
    return h.match(id, context + '为 ' + p + ' 元，另按该金额的 5% 收取' + fee + '。把两项金额配对。',
      [[fee, p / 20 + ' 元'], ['应付总额', p * 21 / 20 + ' 元']],
      options('先求增加的那一部分，再把原金额加回来。',
        fee + ' = ' + p + ' × 5% = ' + p / 20 + ' 元；应付总额 = ' + p + ' + ' + p / 20 + ' = ' + p * 21 / 20 + ' 元。'));
  });

  skill('commission', '计算折扣后的销售提成', function (h, id) {
    var p = h.int(id, 4, 18) * 100;
    return steps(h, id, '标价 ' + p + ' 元的球拍打八折售出，店员按实收金额的 5% 得提成。选出顺序正确的步骤。',
      ['用 ' + p + ' × 80% 求实收金额', '用实收金额 × 5% 求提成'], ['用标价 × 5% 求提成'],
      options('实收金额和标价不一样，确认提成是按哪个量算。',
        '顾客付 ' + p * 8 / 10 + ' 元。提成以这笔钱为基准，乘 5% 得 ' + p * 4 / 100 + ' 元。'));
  });

  skill('rational_budget', '用有理数计算多步收支', function (h, id) {
    var p = h.int(id, 3, 19);
    return number(h, id, '餐卡原有 ' + (p + 20) + ' 元，买了 2 份各 6.5 元的早餐，又充值 10.5 元。余额是多少元？',
      p + 17.5, options('支出要减去，充值要加上，先合计两份早餐。',
        '早餐共 2 × 6.5 = 13 元。余额 = ' + (p + 20) + ' − 13 + 10.5 = ' + (p + 17.5) + ' 元。'));
  });

  skill('k_graph', '由正比例图像读比例系数', function (h, id) {
    var x = h.int(id, 1, 3);
    var y = h.int(id + '_y', 1, 6);
    return h.frac(id, '图中的直线表示 y 与 x 成正比例，P 的坐标是 ' + pair(x, y) + '。求比例系数。',
      y, x, options('P 的横坐标不为 0，用纵坐标除以横坐标。',
        '由 y = kx，代入 P 得 ' + y + ' = ' + x + 'k，因此 k = ' + h.fmt(y + '/' + x) + '。',
        graph(h, [[0, 0, x, y]], [[x, y, 'P']])));
  });

  skill('k_equation', '从等式读出比例系数', function (h, id) {
    var k = h.int(id, 2, 17);
    return number(h, id, '2y = ' + 2 * k + 'x。把它写成 y = kx，求 k。', k,
      options('等式两边同时除以 y 前的系数。',
        '两边同除以 2 得 y = ' + k + 'x。每当 x 增加 1，y 增加 ' + k + '，所以比例系数为 ' + k + '。'));
  });

  skill('k_table', '从表格求比例系数', function (h, id) {
    var k = h.int(id, 2, 17);
    return number(h, id, '表中 y 与 x 成正比例。求比例系数。', k,
      options('用任意一行不为零的 x 算 y ÷ x。',
        '从第一行得 ' + 2 * k + ' ÷ 2 = ' + k + '，第二行的比值相同，故 y = ' + k + 'x。',
        table(['x', 'y'], [[2, 2 * k], [3, 3 * k], [5, 5 * k]])));
  });

  skill('k_meaning', '解释比例系数的实际意义', function (h, id) {
    var k = h.int(id, 2, 18);
    return choice(h, id, '班级购买同种资料，x 是份数，y 是总价（元），y = ' + k + 'x。' + k + ' 表示什么？',
      '每份 ' + k + ' 元', ['每元可以买 ' + k + ' 份', '每次固定收费 ' + k + ' 元'],
      options('把 x 取成 1，看这时 y 对应什么。',
        '当买 1 份时 y = ' + k + '，而数量为 0 时总价为 0。因此 ' + k + ' 是每份资料的单价。'));
  });

  skill('proportional_table', '判断表格是否反映正比例', function (h, id) {
    var k = h.int(id, 2, 20);
    return choice(h, id, '两组数据中的 x 都依次是 1、2、3。哪组 y 能与 x 构成正比例？',
      [k, 2 * k, 3 * k].join('、'), [ [k, 2 * k, 3 * k + 1].join('、'), [k, k + 1, k + 2].join('、')],
      options('分别把每个 y 除以相应的 x，检查商是否相同。',
        '正确一组的三个比值都等于 ' + k + '；其余各组至少有一个位置的比值与第一项不同。'));
  });

  skill('proportion_solve', '解比例式', function (h, id) {
    var n = h.int(id, 2, 20);
    return number(h, id, '解比例 ' + h.fmt('x/3') + ' = ' + h.fmt(n + '/6') + '。', n / 2,
      options('分母 6 变为 3 时缩小为原来的一半。', '保持分数值不变，分子也除以 2。所以 x = ' + h.fmt(n + '/2') + '。'));
  });

  skill('proportion_write', '按对应数量写比例', function (h, id) {
    var n = h.int(id, 5, 23);
    return choice(h, id, '5 枚同样的图钉共重 ' + n + ' 克，同种图钉 8 枚共重 x 克。哪一个比例按“枚数 ÷ 重量”列式？',
      '5/' + n + ' = 8/x', ['5/' + n + ' = x/8', '5/x = 8/' + n],
      options('每个分数的分子都放枚数，分母都放这批图钉的重量。',
        '5 枚对应 ' + n + ' 克，8 枚对应 x 克。每克对应的枚数相同，因此这两个商相等。'));
  });

  skill('proportion_model', '用正比例求实际数量', function (h, id) {
    var n = h.int(id, 4, 21);
    return number(h, id, '同种布料 3 米要 ' + 3 * n + ' 元。按米计价且单价不变，5 米要多少元？', 5 * n,
      options('把价格除以长度，两次购买的比值应一致。',
        '设 5 米要 x 元，则 x ÷ 5 = ' + 3 * n + ' ÷ 3 = ' + n + ' 元/米。于是 x = ' + 5 * n + ' 元。'));
  });

  skill('fraction_rate', '求含分数的单位量', function (h, id) {
    var n = h.int(id, 2, 19);
    return h.frac(id, '匀速骑行 ' + h.fmt('3/4') + ' 小时走了 ' + n + ' 千米，求平均每小时走多少千米。',
      4 * n, 3, options('用路程除以时间，除以分数等于乘它的倒数。',
        '一小时是 ' + h.fmt('3/4') + ' 小时的 ' + h.fmt('4/3') + ' 倍，路程也乘这个倍数，得 ' +
        h.fmt(4 * n + '/3') + ' 千米。'));
  });

  skill('k_compare', '跨表示比较比例系数', function (h, id) {
    var k = h.int(id, 2, 18);
    return choice(h, id, '甲的关系是 y = ' + k + 'x，乙的 y 与 x 成正比例。谁的比例系数较大？', '乙', ['甲', '相等'],
      options('把乙也转化为 y = kx 的形式再比较。',
        '乙的比例系数是 ' + 2 * (k + 1) + ' ÷ 2 = ' + (k + 1) + '，大于甲的 ' + k + '。',
        table(['乙的 x', '乙的 y'], [[2, 2 * (k + 1)], [3, 3 * (k + 1)]])));
  });

  skill('proportional_graph', '用原点判断正比例图像', function (h, id) {
    var y = h.int(id, 1, 4);
    var x = h.int(id + '_x', 2, 5);
    return choice(h, id, '蓝线经过 ' + pair(0, 0) + ' 和 ' + pair(x, y) + '，橙线经过 ' + pair(0, 1) +
      ' 和 ' + pair(x, y + 1) + '。哪条线能表示 y 与 x 成正比例？', '蓝线', ['橙线', '两条都能'],
      options('正比例在 x = 0 时，y 应该是多少？',
        '蓝线是经过原点的直线，斜率为 ' + h.fmt(y + '/' + x) + '。橙线在 x = 0 时纵坐标为 1，与 y = kx 不符。',
        graph(h, [[-x, -y, x, y], [-x, 1 - y, x, 1 + y]], [])));
  });

  skill('proportional_rule', '从表格写正比例关系式', function (h, id) {
    var k = h.int(id, 2, 19);
    return choice(h, id, '表格记录同规格水桶的桶数 x 和总容量 y（升）。关系式是哪一个？',
      'y = ' + k + 'x', ['y = x + ' + k, 'y = x ÷ ' + k],
      options('找每桶容量，再用它乘桶数。',
        '每桶装 ' + 2 * k + ' ÷ 2 = ' + k + ' 升，因此 x 桶共装 ' + k + 'x 升。',
        table(['桶数 x', '容量 y'], [[2, 2 * k], [3, 3 * k], [4, 4 * k]])));
  });

  // 幂、运算顺序与代数式
  function power(a, n) {
    return a + '<sup>' + n + '</sup>';
  }

  skill('power_value', '计算整数的幂', function (h, id) {
    var a = h.int(id, 2, 12);
    var n = h.pick([0, 1, 2, 3]);
    var value = Math.pow(a, n);
    var why = ['非零数的零次幂等于 1。', '一次幂等于底数本身。', a + ' × ' + a + ' = ' + value + '。',
      a + ' × ' + a + ' × ' + a + ' = ' + value + '。'][n];
    return number(h, id, '求 ' + power(a, n) + ' 的值。', value,
      options('先看指数。正整数指数表示相乘的同一因数有几个。', '底数是 ' + a + '，指数是 ' + n + '。' + why));
  });

  skill('power_meaning', '把幂和展开式配对', function (h, id) {
    var a = h.int(id, 2, 18);
    return h.match(id, '以 ' + a + ' 为底数，把不同次幂和展开式配对。',
      [[a + ' 的一次幂', String(a)], [a + ' 的二次幂', a + ' × ' + a], [a + ' 的三次幂', a + ' × ' + a + ' × ' + a]],
      options('指数数的是相同因数的个数。',
        a + ' 是每个因数本身。一次幂只有一个这样的因数，二次幂和三次幂分别有两个、三个。'));
  });

  skill('fraction_power', '计算分数的平方', function (h, id) {
    var a = h.int(id, 1, 4);
    var b = h.int(id + '_b', 5, 8);
    return h.frac(id, '求 ' + power('(' + h.fmt(a + '/' + b) + ')', 2) + '。', a * a, b * b,
      options('把同一个分数写两次并相乘。', '分数相乘时分子相乘、分母相乘，所以结果为 ' + h.fmt(a * a + '/' + b * b) + '。'));
  });

  skill('operations', '按顺序进行四则混合运算', function (h, id) {
    var a = h.int(id, 2, 18);
    return steps(h, id, '依照运算顺序化简 ' + a + ' + 18 ÷ (5 − 2)。',
      [a + ' + 18 ÷ 3', a + ' + 6', String(a + 6)], ['(' + a + ' + 18) ÷ 3'],
      options('先把括号变成一个数，再处理除法。',
        '5 − 2 = 3；括号算完后除法优先，18 ÷ 3 = 6，最后加上 ' + a + '。'));
  });

  skill('operations_power', '有乘方的混合运算', function (h, id) {
    var a = h.int(id, 2, 5);
    var b = h.int(id + '_b', 2, 7);
    return h.sort(id, '按先后顺序排出算式 ' + b + ' × ' + power('(' + a + ' + 1)', 2) + ' − 3 的四步。',
      ['算括号里的 ' + a + ' + 1', '算括号结果的平方', '将平方结果乘 ' + b, '从乘积中减去 3'],
      options('括号、乘方、乘除、加减，逐层判断。',
        '括号为 ' + (a + 1) + '，平方为 ' + (a + 1) * (a + 1) + '，乘 ' + b + ' 后再减 3，得 ' + (b * (a + 1) * (a + 1) - 3) + '。'));
  });

  skill('operations_line', '在数轴上检验混合运算结果', function (h, id) {
    var a = h.int(id, 1, 5);
    var b = h.int(id + '_b', 2, 3);
    return h.numLine(id, '把 ' + a + ' − 2 × ' + b + ' 的结果标在数轴上。', a - 2 * b, a,
      '先算 2 × ' + b + ' = ' + 2 * b + '，从 ' + a + ' 向左移 ' + 2 * b + ' 格，到达 ' + (a - 2 * b) + '。',
      '起点是第一项，要先算清楚向左移动几格。');
  });

  skill('term_parts', '识别项、系数与常数项', function (h, id) {
    var a = h.int(id, 2, 19);
    return h.match(id, '在 ' + a + 'x − 1 中，把名称和对应部分配对。',
      [['含 x 的项', a + 'x'], ['x 的系数', String(a)], ['常数项', '−1']],
      options('项包括它前面的符号，系数指乘在字母前的数。',
        '第一项是 ' + a + ' 与 x 的乘积，故系数是 ' + a + '；另一项不含字母，连同负号为 −1。'));
  });

  skill('evaluate_one', '代入一个未知量', function (h, id) {
    var n = h.int(id, 2, 18);
    return number(h, id, '当 x = ' + n + ' 时，求 3x − 2。', 3 * n - 2,
      options('3x 表示 3 乘 x。', '把 x 换成 ' + n + '，先乘得 ' + 3 * n + '，然后减 2 得 ' + (3 * n - 2) + '。'));
  });

  skill('evaluate_power', '代入含乘方的代数式', function (h, id) {
    var n = h.int(id, 2, 17);
    return number(h, id, '当 x = ' + n + ' 时，求 ' + power('x', 2) + ' + 2x。', n * n + 2 * n,
      options('平方项和一次项分开算。', '平方项是 ' + n + ' × ' + n + ' = ' + n * n +
        '，一次项是 2 × ' + n + ' = ' + 2 * n + '。相加得 ' + (n * n + 2 * n) + '。'));
  });

  skill('evaluate_two', '代入两变量的乘积', function (h, id) {
    var a = h.int(id, 2, 15);
    var b = h.int(id + '_b', 1, 8);
    return number(h, id, '当 x = ' + a + '、y = ' + b / 2 + ' 时，求 xy + 0.5。', a * b / 2 + 0.5,
      options('xy 是两数相乘，代入时分别给 x、y 找到自己的值。',
        '代入后先算 ' + a + ' × ' + b / 2 + ' = ' + a * b / 2 + '，再加 0.5 得 ' + (a * b / 2 + 0.5) + '。'));
  });

  skill('value_change', '解释变量变化怎样影响式值', function (h, id) {
    var a = h.int(id, 2, 18);
    return h.multi(id, 'x 从 2 增加到 3。对代数式 ' + a + 'x + 5 的值，哪些说法正确？',
      ['式值变大', '式值增加 ' + a], ['式值减小', '式值增加 ' + (a + 5)],
      options('求新式值与旧式值的差，留意常数 5。',
        '新旧两式都加 5，作差时抵消。乘积部分多了一个 ' + a + '，所以式值增加 ' + a + '。'));
  });

  skill('evaluate_context', '代入生活中的计费式', function (h, id) {
    var n = h.int(id, 2, 18);
    return number(h, id, '选择纸质纪念册，制作 x 册的费用是 12 + 3x 元。制作 ' + n + ' 册需要多少元？',
      12 + 3 * n, options('固定费用只加一次，3 元按册计。',
        '把 x 换成 ' + n + '，按册支付 ' + 3 * n + ' 元，加固定的 12 元共 ' + (12 + 3 * n) + ' 元。'));
  });

  skill('write_expression', '把数量关系翻译成代数式', function (h, id) {
    var n = h.int(id, 3, 19);
    return choice(h, id, '把“x 与 ' + n + ' 的差的 2 倍”写成代数式。',
      '2(x − ' + n + ')', ['2x − ' + n, '2(' + n + ' − x)'],
      options('先写差，再对整个差乘 2。',
        '“x 与 ' + n + ' 的差”按顺序写为 x − ' + n + '。乘 2 的对象是这一整个差，所以用括号。'));
  });

  skill('context_expression', '用变量表示购物花费', function (h, id) {
    var n = h.int(id, 3, 17);
    return choice(h, id, '文具套装含 ' + n + ' 支同价水笔和一本 4 元的便签。每支笔 x 元，怎样表示整套价格？',
      n + 'x + 4', [n + '(x + 4)', n + 'x − 4'],
      options('水笔按支数乘单价，便签只有一本。',
        '买 ' + n + ' 支水笔花 ' + n + 'x 元，再加一本便签的 4 元，所以总价是 ' + n + 'x + 4 元。'));
  });

  skill('distribute', '用分配律展开括号', function (h, id) {
    var n = h.int(id, 2, 17);
    var a = h.pick([n, -n]);
    return choice(h, id, '展开 ' + a + '(x + 3)。', a + 'x' + signed(3 * a),
      [a + 'x + 3', a + 'x' + signed(-3 * a)], options('括号外的因数应乘括号内的每一项。',
        '两项分别乘 ' + a + '，得到 ' + a + 'x 和 ' + 3 * a + '，展开式为 ' + a + 'x' + signed(3 * a) + '。'));
  });

  skill('factor_expression', '从两项中提取公因数', function (h, id) {
    var a = h.int(id, 2, 18);
    return choice(h, id, a + 'x + ' + 3 * a + ' 提取公因数 ' + a + ' 后得到什么？',
      a + '(x + 3)', [a + '(x + ' + 3 * a + ')', a + '(x − 3)'],
      options('把两项都除以提取的因数，商写在括号里。',
        a + 'x ÷ ' + a + ' = x，' + 3 * a + ' ÷ ' + a + ' = 3。于是原式可写成 ' + a + '(x + 3)。'));
  });

  skill('like_terms', '合并带符号的同类项', function (h, id) {
    var a = h.int(id, 3, 18);
    return number(h, id, '把 ' + a + 'x − ' + (a + 2) + 'x + 5 化成 ax + 5 的形式，求系数 a。',
      -2, options('只把两个 x 项的系数相加，保留字母 x。',
        '两项的字母和指数完全相同。系数和是 ' + a + ' − ' + (a + 2) + ' = −2，常数项 5 保留。'));
  });

  skill('equivalent', '辨认恒等的代数式', function (h, id) {
    var a = h.int(id, 2, 17);
    return h.multi(id, '选出与 ' + a + '(x + 2) + x 恒等的所有代数式。',
      [(a + 1) + 'x + ' + (2 * a), a + 'x + x + ' + 2 * a],
      [a + 'x + 2 + x', (a + 1) + '(x + 2)'], options('先展开原式，再比较 x 项和常数项。',
        '原式展开得 ' + a + 'x + ' + 2 * a + ' + x，合并 x 项得到 (' + a + ' + 1)x，常数仍为 ' + 2 * a + '。'));
  });

  skill('signed_like', '展开后合并一次项', function (h, id) {
    var a = h.int(id, 3, 18);
    return steps(h, id, '化简 ' + a + 'x − 2(x + 3)，依次选出两次化简后的式子。',
      [a + 'x − 2x − 6', (a - 2) + 'x − 6'], [a + 'x − 2x + 6'],
      options('减去整个括号的 2 倍，相当于用 −2 乘每一项。',
        '展开得 ' + a + 'x − 2x − 6。两个 x 项系数相减，得到 ' + (a - 2) + 'x − 6' + '。'));
  });

  skill('rational_like', '合并有理数系数的同类项', function (h, id) {
    var n = h.int(id, 3, 18);
    return h.frac(id, '把 ' + h.fmt(n + '/4') + 'x − 0.5x 化成一个项，求它的系数。', n - 2, 4,
      options('把 0.5 写成分母为 4 的分数，再减系数。',
        '0.5 = 2/4，减去同分母分数只减分子，得到 ' + h.fmt((n - 2) + '/4') + '，字母 x 保留。'));
  });

  // 方程、不等式与数量关系
  skill('statement_kind', '区分代数式、方程与不等式', function (h, id) {
    var n = h.int(id, 2, 18);
    return h.match(id, '比较 x + ' + n + ' 及含有这一式子的两条关系，把三项按类别配对。',
      [['x + ' + n, '代数式'], ['x + ' + n + ' = 20', '方程'], ['x + ' + n + ' ＞ 20', '不等式']],
      options('观察式子有没有关系符号，符号是什么。',
        '第一项只表示一个量；第二项用等号连接两个式子且含未知数；第三项用大于号比较两边。'));
  });

  skill('test_equation', '代入检验方程的解', function (h, id) {
    var n = h.int(id, 2, 20);
    return choice(h, id, '哪个 x 值能使 2x + 1 = ' + (2 * n + 1) + ' 成立？',
      n, [n + 1, n - 1], options('分别代入各个候选值，只比较等号两边是否相等。',
        '当 x = ' + n + ' 时，左边为 2 × ' + n + ' + 1 = ' + (2 * n + 1) + '，与右边相等。x 每变 1，左边就变 2。'));
  });

  skill('tape_equation', '从条形图读出等量关系', function (h, id) {
    var a = h.int(id, 2, 19);
    var svg = h.svg('<rect x="26" y="42" width="188" height="28" fill="#dbeafe" stroke="#2563eb"/>' +
      '<path d="M124 42v28" stroke="#2563eb"/><text x="73" y="61">x</text><text x="164" y="61">' + a + '</text>' +
      '<rect x="26" y="84" width="188" height="28" fill="#fef3c7" stroke="#b45309"/>' +
      '<text x="108" y="103">' + (a + 7) + '</text>', '上面一条分成 x 和 ' + a + '，下面等长的一条标 ' + (a + 7) + '。');
    return choice(h, id, '上下两条同样长。根据标注列方程（示意图，不一定按比例）。',
      'x + ' + a + ' = ' + (a + 7), ['x − ' + a + ' = ' + (a + 7), a + 'x = ' + (a + 7)],
      options('上方整体由两段拼成，先把两段长度相加。', '上条长 x + ' + a + '，下条长 ' + (a + 7) +
        '，整条相等，所以 x + ' + a + ' = ' + (a + 7) + '。', svg));
  });

  skill('balance', '在平衡图中求相同物体的个数值', function (h, id) {
    var n = h.int(id, 2, 19);
    var svg = h.svg('<path d="M54 37h132M120 37v62M100 99h40M54 37L30 83h48ZM186 37l-24 46h48Z" ' +
      'stroke="#334155" fill="none"/><g font-size="14" text-anchor="middle"><text x="54" y="76">x + x</text><text x="186" y="76">' +
      2 * n + '</text></g>', '横梁平衡，左边两个相同重物，右边总重 ' + 2 * n + '。');
    return number(h, id, '天平处于平衡。左盘是两个同样重的砝码，各重 x 克，右盘共重 ' + 2 * n + ' 克。x 是多少？', n,
      options('左盘的重量是两个相同量的和。', '平衡给出 2x = ' + 2 * n +
        '。把两边都平均分成两份，单个砝码重 ' + n + ' 克。', svg));
  });

  skill('add_equation', '解加减型一步方程', function (h, id) {
    var n = h.int(id, 2, 17);
    return number(h, id, '解方程 x − 2.5 = ' + (n + 0.5) + '。', n + 3,
      options('想一想怎样抵消左边的减 2.5；右边也做同样的运算。',
        '两边加上 2.5，左边只剩 x，右边是 ' + (n + 0.5) + ' + 2.5 = ' + (n + 3) + '。'));
  });

  skill('add_line', '在数轴上还原加法方程的未知数', function (h, id) {
    var b = h.int(id, -4, 6);
    var a = h.int(id + '_a', 1, 2);
    return h.numLine(id, '把使 x + ' + a + ' = ' + b + ' 成立的 x 标在数轴上。', b - a, b,
      '把结果 ' + b + ' 当作起点，撤销原来的向右 ' + a + ' 格，向左移同样多，到 ' + (b - a) + '。',
      '从等号右边的数倒着走，撤销加法。');
  });

  skill('multiply_equation', '解乘除型一步方程', function (h, id) {
    var n = h.int(id, 2, 19);
    if (h.pick([true, false])) {
      return number(h, id, '解方程 ' + h.fmt('x/3') + ' = ' + n + '。', 3 * n,
        options('要撤销除以 3，就在等式两边同时乘 3。', '同乘 3 后左边只剩 x，右边是 ' + n + ' × 3 = ' + 3 * n + '。'));
    }
    return number(h, id, '解方程 0.5x = ' + n + '。', 2 * n,
      options('0.5x 只占 x 的一半。', '两边同乘 2，左边是 (2 × 0.5)x = x，右边是 ' + 2 * n + '。'));
  });

  skill('one_step_error', '找出一步解法的错误', function (h, id) {
    var n = h.int(id, 3, 19);
    return choice(h, id, '小雨解 x + ' + n + ' = ' + (n + 8) + ' 时，只把左边的 ' + n + ' 去掉，写成 x = ' +
      (n + 8) + '。应该怎样改？', '两边都减 ' + n, ['两边都加 ' + n, '只有右边加 ' + n],
      options('要保持平衡，同时让左边只剩 x。',
        '左边减 ' + n + ' 才能消去它。右边同减 ' + n + ' 后，x = 8，代回原式两边相等。'));
  });

  skill('one_step_model', '根据总价列一步方程', function (h, id) {
    var n = h.int(id, 3, 19);
    return choice(h, id, '4 本同价笔记本共 ' + 4 * n + ' 元，设每本 x 元。哪个方程直接表示四本的总价？',
      '4x = ' + 4 * n, ['x + 4 = ' + 4 * n, 'x ÷ 4 = ' + 4 * n],
      options('四本的总价是单价的 4 倍。', '四个 x 相加是 4x，因此列 4x = ' + 4 * n +
        '。两边同除以 4，可得单价 ' + n + ' 元。'));
  });

  skill('one_step_context', '用减法方程反求原有量', function (h, id) {
    var n = h.int(id, 2, 18);
    return number(h, id, '借出 ' + n + ' 本书后还剩 12 本。设原有 x 本，请求 x。', n + 12,
      options('把借出后的剩余量用 x 表示，再与 12 相等。',
        '题意是 x − ' + n + ' = 12。借出去的书和剩下的书合在一起才是原有量，所以 x = ' + (n + 12) + '。'));
  });

  function ray(h, end, right, closed) {
    var x = 120 + 13 * end;
    var inner = '<path d="M31 74h178" stroke="#334155" stroke-width="2"/>';
    var i;
    for (i = -6; i <= 6; i++) {
      inner += '<path d="M' + (120 + 13 * i) + ' 70v8" stroke="#334155"/>' +
        '<text text-anchor="middle" font-size="10" x="' + (120 + 13 * i) + '" y="93">' + String(i).replace('-', '−') + '</text>';
    }
    var arrow = right ? 211 : 29;
    var tail = right ? 204 : 36;
    inner += '<path d="M' + x + ' 74H' + arrow + 'M' + tail + ' 69L' + arrow + ' 74L' + tail +
      ' 79" stroke="#2563eb" stroke-width="3" fill="none"/><circle cx="' + x +
      '" cy="74" r="4" stroke="#2563eb" stroke-width="2" fill="' + (closed ? '#2563eb' : 'white') + '"/>';
    return h.svg(inner, '从 ' + String(end).replace('-', '−') + ' 的' + (closed ? '实心点' : '空心点') + '向' + (right ? '右' : '左') + '延伸。');
  }

  skill('read_inequality', '读数轴上的不等式解集', function (h, id) {
    var a = h.int(id, -4, 4);
    var right = h.pick([true, false]);
    var closed = h.pick([true, false]);
    var sign = right ? (closed ? '≥' : '＞') : (closed ? '≤' : '＜');
    return choice(h, id, '图中蓝色射线表示哪个不等式的解集？', 'x ' + sign + ' ' + a,
      ['x ' + (right ? (closed ? '＞' : '≥') : (closed ? '＜' : '≤')) + ' ' + a,
        'x ' + (right ? (closed ? '≤' : '＜') : (closed ? '≥' : '＞')) + ' ' + a],
      options('先看箭头朝向，再看端点是否包含。',
        '箭头朝' + (right ? '右，取较大' : '左，取较小') + '的一侧；端点' + (closed ? '实心，包含' : '空心，不包含') +
        ' ' + a + '。所以解集是 x ' + sign + ' ' + a + '。', ray(h, a, right, closed)));
  });

  skill('draw_boundary', '在数轴上找解集边界', function (h, id) {
    var a = h.int(id, -4, 5);
    var b = h.int(id + '_b', 1, 6);
    return h.numLine(id, '要画 x + ' + b + ' ≥ ' + (a + b) + ' 的解集，请先标出实心端点。', a, null,
      '两边减 ' + b + '，得 x ≥ ' + a + '。边界 ' + a + ' 包含在解集里，从实心点向右画射线。',
      '先把不等式写成 x ≥ 某个数的形式。');
  });

  skill('inequality_context', '把至少或至多写成不等式', function (h, id) {
    var n = h.int(id, 5, 21);
    return h.match(id, '把以 ' + n + ' 人为人数界限的三种报名要求与不等式配对。',
      [['至少 ' + n + ' 人', 'x ≥ ' + n], ['至多 ' + n + ' 人', 'x ≤ ' + n], ['多于 ' + n + ' 人', 'x ＞ ' + n]],
      options('先问临界人数能否参加，再判断可取更大还是更小。',
        '至少与至多都包括 ' + n + ' 人，分别向大、向小取值。多于只取更大的人数，不包括 ' + n + '。'));
  });

  skill('dependent', '区分自变量和因变量', function (h, id) {
    var p = h.int(id, 2, 19);
    return h.match(id, '每张明信片 ' + p + ' 元。顾客先决定购买张数，再依此计算总价。给两个量分类。',
      [['购买张数', '自变量'], ['支付总价', '因变量']], options('辨认哪个量先给出、哪个量由它决定。',
        '张数 x 先由顾客确定；总价 y = ' + p + 'x 随张数变化，所以张数是自变量，总价是因变量。'));
  });

  skill('equation_points', '给二元方程配解的坐标', function (h, id) {
    var b = h.int(id, 2, 18);
    return h.match(id, '按二元方程 y = 3x + ' + b + '，把各个输入与对应的解 (x，y) 配对。',
      [[0, pair(0, b)], [1, pair(1, b + 3)], [2, pair(2, b + 6)]],
      options('分别把横坐标代入关系式，计算纵坐标。',
        '输入 0、1、2 乘 3 得 0、3、6，再加 ' + b + '。每个解都按先横后纵的顺序记录。'));
  });

  skill('context_equation', '写出两个变化量的关系', function (h, id) {
    var p = h.int(id, 3, 19);
    return choice(h, id, '水箱原有 ' + p + ' 升水，此后每分钟匀速加入 2 升。x 分钟后的水量 y（升）怎样表示？',
      'y = 2x + ' + p, ['y = ' + p + 'x + 2', 'y = 2x − ' + p],
      options('把初始水量和 x 分钟内增加的水量分开算。',
        '增量是 2x 升，初始水量在 x = 0 时就存在。因此 y = 2x + ' + p + '。'));
  });

  skill('interpret_linear', '解释常数项与一次项', function (h, id) {
    var p = h.int(id, 3, 19);
    return h.match(id, '手工教室的预约费用为 ' + p + ' + 2x 元，x 是使用时间（小时）。请解释两项。',
      [[String(p), '每次预约的固定费用（元）'], ['2x', '随使用时间变化的费用（元）']],
      options('令 x = 0，辨认还会留下哪一项。',
        '当 x = 0 时，按小时计的部分变为 0，留下 ' + p + '；每多用 1 小时，2x 就增 2 元。'));
  });

  skill('two_step', '用逆运算解两步方程', function (h, id) {
    var n = h.int(id, 3, 18);
    return steps(h, id, '按先消去常数项的顺序解 3x + 2 = ' + (3 * n + 2) + '。',
      ['两边减 2，得到 3x = ' + 3 * n, '两边除以 3，得到 x = ' + n],
      ['两边减 2，得到 3x = ' + (3 * n + 2)], options('先撤销末尾的加 2，再撤销乘 3。',
        '第一步抵消加上的常数 2，保留 3x。第二步把等式两边都平均分为三份，得 x = ' + n + '。'));
  });

  skill('rational_equation', '解含分数和小数的两步方程', function (h, id) {
    var n = h.int(id, 3, 21);
    return number(h, id, '解方程 ' + h.fmt('x/4') + ' + 0.5 = ' + (n + 0.5) + '。', 4 * n,
      options('先把 0.5 消掉，再消掉分母 4。',
        '两边同减 0.5 得 ' + h.fmt('x/4') + ' = ' + n + '；两边同乘 4 得 x = ' + 4 * n + '。'));
  });

  skill('two_step_error', '诊断两步方程中除法的错漏', function (h, id) {
    var n = h.int(id, 3, 18);
    return choice(h, id, '解 2x + 6 = ' + (2 * n + 6) + ' 时，第一步想让两边同除以 2。哪一步是正确的？',
      'x + 3 = ' + (n + 3), ['x + 6 = ' + (n + 3), 'x + 3 = ' + (2 * n + 6)],
      options('等式每一边作为整体都要除以 2。',
        '左边的两项 2x 与 6 都除以 2，得 x + 3；右边也除以 2 得 ' + (n + 3) + '。'));
  });

  skill('two_step_context', '用固定费用和单价建模求解', function (h, id) {
    var n = h.int(id, 4, 18);
    return number(h, id, '租画板支付 8 元固定费用，再按每小时 3 元计费。实付 ' + (8 + 3 * n) +
      ' 元，租了多少小时？', n, options('从实付款里扣除固定费用，剩下的才按小时计算。',
        '设租了 x 小时，有 8 + 3x = ' + (8 + 3 * n) + '。先减 8，得 3x = ' + 3 * n +
        '，再除以 3，得 x = ' + n + '。'));
  });

  skill('test_inequality', '代入检验不等式的解', function (h, id) {
    var n = h.int(id, 3, 18);
    return h.multi(id, '哪些数代入 2x + 1 ≥ ' + (2 * n + 1) + ' 后能使不等式成立？',
      [n, n + 1], [n - 1, n - 2], options('把候选数依次代入左边，等号成立也符合 ≥。',
        'x = ' + n + ' 时两边相等；x 更大使左边增加，x 更小则使左边减小。因此 ' + n + ' 和 ' + (n + 1) + ' 合适。'));
  });

  skill('negative_inequality', '乘除负数时改变不等号方向', function (h, id) {
    var n = h.int(id, 2, 18);
    return choice(h, id, '−2x ＜ ' + -2 * n + ' 的解集是什么？', 'x ＞ ' + n,
      ['x ＜ ' + n, 'x ＞ ' + -n], options('两边同除以负数，记得改变不等号方向。',
        '两边都除以 −2，临界值为 ' + n + '。由于乘除负数会反转大小关系，所以得到 x ＞ ' + n + '。'));
  });

  skill('two_step_ineq', '解两步不等式', function (h, id) {
    var n = h.int(id, 2, 18);
    return steps(h, id, '先消去常数项，再求 3 − 2x ≥ ' + (3 - 2 * n) + ' 的解集。',
      ['两边减 3，得到 −2x ≥ ' + -2 * n, '两边除以 −2，得到 x ≤ ' + n],
      ['两边除以 −2，得到 x ≥ ' + n], options('加减同一个数保持方向，除以负数会反向。',
        '减 3 后两边的大小关系不变。除以 −2 后大小关系互换，边界仍可取，所以 x ≤ ' + n + '。'));
  });

  skill('budget_inequality', '解释预算不等式的最大整数解', function (h, id) {
    var n = h.int(id, 3, 18);
    return number(h, id, '买书另付 4 元配送费，每本书 3 元。预算 ' + (3 * n + 5) + ' 元，最多能买几本？',
      n, options('先列“总价不超过预算”，最后结合本数必须是整数。',
        '4 + 3x ≤ ' + (3 * n + 5) + '，因此 3x ≤ ' + (3 * n + 1) +
        '。买 ' + n + ' 本还剩 1 元，下一本需要 3 元，所以最多 ' + n + ' 本。'));
  });

  // 根式、科学记数法与多步方程
  skill('root_square', '算术平方根与平方根', function (h, id) {
    var a = h.int(id, 2, 18);
    return h.multi(id, '选出关于 ' + a * a + ' 的所有正确说法。',
      ['算术平方根是 ' + a, '两个平方根互为相反数'], ['算术平方根是 ' + -a, '只有一个平方根'],
      options('算术平方根限定为非负数，而平方根要考虑正负。',
        a + ' 和 ' + -a + ' 的平方都等于 ' + a * a + '。因此它们都是平方根，其中 ' + a + ' 是算术平方根。'));
  });

  skill('root_cube', '用数轴定位立方根', function (h, id) {
    var a = h.int(id, -6, 6);
    return h.numLine(id, '在数轴上标出 ' + a * a * a + ' 的立方根。', a, null,
      '因为 (' + a + ') × (' + a + ') × (' + a + ') = ' + a * a * a + '，所以立方根是 ' + a + '。',
      '找一个数，使三个相同的因数相乘得到题给的数；注意正负号。');
  });

  skill('root_fraction', '求分数和小数的根', function (h, id) {
    var n = h.int(id, 1, 9);
    var m = h.int(id + '_m', 2, 6);
    return h.match(id, '分别求 ' + n * n / 100 + ' 的算术平方根和 ' + h.fmt('−' + m * m * m + '/8') + ' 的立方根，并配对。',
      [['√(' + n * n / 100 + ')', String(n / 10)], ['∛(−' + m * m * m + '/8)', '−' + m + '/2']],
      options('将候选答案平方或立方，检验能否还原被开方数。',
        '小数 ' + n / 10 + ' 的平方是 ' + n * n / 100 + '。' + h.fmt('−' + m + '/2') +
        ' 的立方是 ' + h.fmt('−' + m * m * m + '/8') + '，因此两组对应成立。'));
  });

  skill('root_equation', '求含根式等式中的被开方数', function (h, id) {
    var n = h.int(id, 1, 9);
    var cube = h.pick([true, false]);
    var value = cube ? -n * n * n / 8 : n * n / 100;
    return number(h, id, '解方程 ' + (cube ? '∛x = ' + -n / 2 : '√x = ' + n / 10) + '。', value,
      options(cube ? '对等号两边同时取三次幂。' : '等号两边都非负，同时平方。',
        cube ? '立方与求立方根互为逆运算。右边是 (' + -n / 2 + ') 的立方，等于 ' + value + '。' :
          '平方与求算术平方根在非负数上互为逆运算。右边平方得 ' + value + '。'));
  });

  skill('root_geometry', '由面积或体积反求边长', function (h, id) {
    var a = h.int(id, 2, 17);
    return h.match(id, '已知正方形面积为 ' + a * a + ' 平方厘米，同时给出一个正方体的体积。把两个已知量与各自的边长配对。',
      [['正方形面积 ' + a * a + ' 平方厘米', a + ' 厘米'],
        ['正方体体积 ' + (a + 1) * (a + 1) * (a + 1) + ' 立方厘米', (a + 1) + ' 厘米']],
      options('面积是边长的平方，体积是棱长的立方。',
        '正方形边长取面积的算术平方根，得 ' + a + ' 厘米；正方体棱长取体积的立方根，得 ' + (a + 1) + ' 厘米。'));
  });

  skill('power_laws', '同底数幂的乘除', function (h, id) {
    var a = h.int(id, 3, 18);
    var b = h.int(id + '_b', 1, 2);
    return h.match(id, '底数 x 不为 0。把指数为 ' + a + ' 和 ' + b + ' 的同底数幂做乘除后，与结果的指数配对。',
      [['x 的 ' + a + ' 次幂乘 x 的 ' + b + ' 次幂', a + b], ['x 的 ' + a + ' 次幂除以 x 的 ' + b + ' 次幂', a - b]],
      options('相乘是在合并因数，相除是在约去因数。',
        '乘法合并两组因数，指数为 ' + a + ' + ' + b + '；除法约去 ' + b + ' 个因数 x，指数为 ' + a + ' − ' + b + '。'));
  });

  skill('power_of_power', '计算幂的乘方', function (h, id) {
    var a = h.int(id, 2, 18);
    return number(h, id, power('(' + power('x', a) + ')', 3) + ' 写成 x 的一个幂，指数是多少？', 3 * a,
      options('把外层三次幂写成三个同样的因数。', '三个因数各含 ' + a + ' 个 x，相乘一共含 ' + 3 * a + ' 个 x。'));
  });

  skill('product_quotient_power', '乘积与商的乘方', function (h, id) {
    var a = h.int(id, 2, 18);
    return h.match(id, '已知 x 不为 0。把涉及 ' + a + ' 和 x 的两个式子的平方与展开形式配对。',
      [['(' + a + 'x) 的平方', a * a + ' 乘 x 的平方'],
        ['(' + a + ' ÷ x) 的平方', a * a + ' 除以 x 的平方']],
      options('平方作用于括号内的每个因数，商的分母也要平方。',
        '把两份相同的乘积或商相乘，并把相同因数放在一起。' + a + ' 乘自己是 ' + a * a + '，x 也乘自己。'));
  });

  skill('negative_power', '解释负整数指数幂', function (h, id) {
    var n = h.int(id, 2, 18);
    return h.frac(id, '求 ' + power(n, '−2') + ' 的值。', 1, n * n,
      options('把负指数幂写成对应正指数幂的倒数。',
        '由同底数幂相乘，' + power(n, '−2') + ' 与 ' + power(n, 2) +
        ' 的乘积等于 ' + power(n, 0) + ' = 1，故答案为 ' + h.fmt('1/' + n * n) + '。'));
  });

  skill('scientific_write', '把数写成规范的科学记数法', function (h, id) {
    var a = h.int(id, 12, 48);
    var exp = h.int(id + '_exp', 3, 5);
    var p = a / 10;
    var texts = [power('10', exp), power('10', exp - 1), power('10', exp + 1)];
    var opts = options('首因数应大于或等于 1 且小于 10；数清小数点移动几位。',
      '小数点向左移动 ' + exp + ' 位得到 ' + p + '。还原原数应乘 ' + texts[0] + '；首因数 ' + a + ' 不合规范。');
    opts.labelFormatter = function (label) { return label; };
    return choice(h, id, '把 ' + a * Math.pow(10, exp - 1) + ' 写成科学记数法。', p + ' × ' + texts[0],
      [a + ' × ' + texts[1], p + ' × ' + texts[2]], opts);
  });

  skill('scientific_small', '用负指数记录小数', function (h, id) {
    var a = h.int(id, 2, 9);
    var e = h.int(id + '_e', 2, 4);
    return number(h, id, '把 ' + (a / Math.pow(10, e)).toFixed(e) + ' 写成 ' + a + ' × ' +
      power('10', 'n') + '。指数 n 是多少？', -e,
      options('用小数点移动的位数判断指数的绝对值，再看放大还是缩小。',
        '从 ' + a + ' 得到原数，小数点向左移 ' + e + ' 位，所以要除以 ' + power(10, e) + '，指数为 ' + -e + '。'));
  });

  skill('magnitude', '用十的幂比较倍数', function (h, id) {
    var a = h.int(id, 4, 16);
    var d = h.int(id + '_d', 1, 3);
    return h.match(id, '甲、乙、丙的数量分别为 10 的 ' + a + '、' + (a - d) + '、' + (a + 1) +
      ' 次幂。把相除的结果与十的幂的指数配对。',
      [['甲 ÷ 乙', d], ['丙 ÷ 乙', d + 1]], options('底数相同，商的指数是被除数指数减除数指数。',
        '甲除以乙的指数差为 ' + d + '。丙比甲多一个 10 的因数，丙除以乙后的指数再多 1。'));
  });

  skill('scientific_product', '科学记数法的乘除', function (h, id) {
    var a = h.int(id, 2, 18);
    var b = h.int(id + '_b', 1, 5);
    return h.match(id, 'A = 2 × ' + power(10, a) + '，B = 4 × ' + power(10, b) + '。把结果配对。',
      [['A × B', '8 × 10 的 ' + (a + b) + ' 次幂'], ['B ÷ A', '2 × 10 的 ' + (b - a) + ' 次幂']],
      options('首因数和十的幂分别相乘或相除。', '乘法的首因数是 2 × 4 = 8，指数相加；B ÷ A 的首因数是 4 ÷ 2 = 2，指数为 ' + b + ' − ' + a + '。'));
  });

  skill('scientific_sum', '科学记数法的加减', function (h, id) {
    var a = h.int(id, 2, 18);
    var subtract = h.pick([true, false]);
    return steps(h, id, '计算 4 × ' + power(10, a) + (subtract ? ' − ' : ' + ') + '3 × ' + power(10, a - 1) + '。',
      ['把第二项改写为 0.3 × 10 的 ' + a + ' 次幂', '合并首因数得到 ' + (subtract ? '3.7' : '4.3') +
        ' × 10 的 ' + a + ' 次幂'], ['把两个十的幂的指数相加'],
      options('加减前把指数对齐，同一单位下才能相加减。',
        '把第二项的十的幂扩大 10 倍，首因数就缩小到 0.3。两项已用同一单位，只需计算 4 ' +
        (subtract ? '− 0.3 = 3.7。' : '+ 0.3 = 4.3。')));
  });

  skill('both_sides', '解两边都含未知数的方程', function (h, id) {
    var n = h.int(id, 2, 18);
    return steps(h, id, '先把右边的 x 项消去，解方程 5x = 2x + ' + 3 * n + '。',
      ['两边都减 2x，得 3x = ' + 3 * n, '两边除以 3，得 x = ' + n],
      ['只在右边减 2x'], options('右边减去 2x，左边也必须减去 2x。',
        '同减 2x 后，左边剩三个 x，右边剩常数 ' + 3 * n + '。等式两边同除以 3 得 x = ' + n + '。'));
  });

  skill('both_rational', '处理两边的有理数系数', function (h, id) {
    var n = h.int(id, 2, 18);
    return number(h, id, '解 0.75x = ' + h.fmt('x/4') + ' + ' + n + '。', 2 * n,
      options('把四分之一和 0.75 写成同一种形式再相减。',
        '四分之一是 0.25，两边减去 0.25x 后得到 0.5x = ' + n + '。两边乘 2，得 x = ' + 2 * n + '。'));
  });

  skill('bracket_equation', '先展开再求解多步方程', function (h, id) {
    var n = h.int(id, 2, 18);
    return steps(h, id, '按先去掉括号的方法解 3(x + 2) = x + ' + (2 * n + 6) + '。',
      ['3x + 6 = x + ' + (2 * n + 6), '两边整理为 2x = ' + 2 * n, 'x = ' + n],
      ['3x + 2 = x + ' + (2 * n + 6)], options('用 3 乘括号里的两项，再把 x 项放在一边。',
        '展开后同时减去 x 和 6，得到 2x = ' + 2 * n + '；同除以 2，得 x = ' + n + '。'));
  });

  skill('bracket_rational', '对含分数的括号用分配律', function (h, id) {
    var n = h.int(id, 2, 18);
    return number(h, id, '解方程 0.5(x + ' + n + ') = ' + n + '。', n,
      options('可先乘 2 消去 0.5，再减去常数。',
        '同乘 2 后 x + ' + n + ' = ' + 2 * n + '。再同减 ' + n + '，得 x = ' + n + '。'));
  });

  skill('solution_count', '判断一元一次方程的解的个数', function (h, id) {
    var a = h.int(id, 2, 18);
    return h.match(id, '观察三条方程，左边都是 ' + a + 'x。把各方程与它们的解的情况配对。',
      [[a + 'x = ' + a + 'x', '任意实数都是解'], [a + 'x = ' + a + 'x + 1', '无解'],
        [a + 'x = ' + (a + 1) + 'x + 1', '有唯一解']],
      options('同时减去左边的 x 项，看是否仍有未知数。',
        '第一条剩下 0 = 0，永远成立。第二条剩下 0 = 1，不可能成立。第三条剩下 0 = x + 1，有唯一解 x = −1。'));
  });

  skill('complete_identity', '补齐参数使方程有无数个解', function (h, id) {
    var a = h.int(id, 2, 18);
    return number(h, id, '若 2(x + ' + a + ') = 2x + k 对所有实数 x 都成立，求 k。', 2 * a,
      options('展开左边，观察消去 x 项后还剩什么。',
        '左边是 2x + ' + 2 * a + '。两边减 2x 得到常数等式，因此 k 必须是 ' + 2 * a + '。'));
  });

  skill('consecutive', '用方程求连续整数', function (h, id) {
    var n = h.int(id, -5, 14);
    return number(h, id, '三个连续整数相加等于 ' + (3 * n + 3) + '，最小的整数是多少？', n,
      options('设最小的是 x，另外两个连续整数用 x + 1、x + 2 表示。',
        '总和为 x + (x + 1) + (x + 2) = 3x + 3。令它等于 ' + (3 * n + 3) +
        '，两边减 3 再除以 3，得 x = ' + n + '。'));
  });

  skill('consecutive_model', '为整数和列出方程', function (h, id) {
    var sum = 2 * h.int(id, 3, 19) + 1;
    return choice(h, id, '两个相邻整数和为 ' + sum + '，较小数为 x。哪个方程正确？',
      'x + (x + 1) = ' + sum, ['x + (x − 1) = ' + sum, '2(x + 1) = ' + sum],
      options('相邻的较大整数比 x 大 1。', '两数分别是 x 和 x + 1，各加一次得到总和，所以用 x + (x + 1) = ' + sum + '。'));
  });

  // 二元一次方程、函数图像、线性模型与方程组
  skill('proportional_point', '在正比例直线上标点', function (h, id) {
    var x = h.int(id, -3, 3);
    var k = h.pick([1, 2]);
    return point(h, id, '在 y = ' + linear(k, 0) + ' 的图像上标出横坐标为 ' + x + ' 的点。', x, k * x,
      options('先算这个输入所对应的输出，再按横、纵的顺序定位。',
        '代入 x = ' + x + '，得 y = ' + k + ' × (' + x + ') = ' + k * x + '。因此应标 ' + pair(x, k * x) + '。'));
  });

  skill('test_pair', '检验二元一次方程的解', function (h, id) {
    var b = h.int(id, 2, 18);
    return h.multi(id, '哪些点的坐标满足 x + y = ' + b + '？',
      [pair(1, b - 1), pair(2, b - 2)], [pair(1, b), pair(2, b - 1)],
      options('把横坐标和纵坐标相加，检查是否等于右边的常数。',
        '前两组分别给出 1 + ' + (b - 1) + ' 和 2 + ' + (b - 2) + '，都等于 ' + b +
        '；其余两组相加都多 1。'));
  });

  skill('line_solution_point', '求直线上的指定解', function (h, id) {
    var x = h.int(id, -2, 3);
    var b = h.int(id + '_b', 0, 2);
    return point(h, id, '在 2x + y = ' + b + ' 的图像上，标出横坐标为 ' + x + ' 的点。', x, b - 2 * x,
      options('把已知横坐标代进去，求剩下的纵坐标。',
        '代入得 ' + 2 * x + ' + y = ' + b + '，解得 y = ' + (b - 2 * x) +
        '，所以点是 ' + pair(x, b - 2 * x) + '。'));
  });

  skill('read_intercepts', '从图像中认出横截距与纵截距', function (h, id) {
    var b = h.int(id, -5, 5);
    if (b === 0) b = 6;
    return h.match(id, '把两条坐标轴与蓝线在该轴上的交点配对。',
      [['x 轴', pair(b, 0)], ['y 轴', pair(0, b)]],
      options('横轴上纵坐标为 0；纵轴上横坐标为 0。',
        '图像在 x 轴上读到横坐标 ' + b + '，在 y 轴上读到纵坐标 ' + b + '。交点分别写作 ' +
        pair(b, 0) + ' 和 ' + pair(0, b) + '。', graph(h, [[b, 0, 0, b]], [])));
  });

  skill('calculate_intercept', '用方程求横截距', function (h, id) {
    var n = h.int(id, -5, 12);
    return number(h, id, '直线 2x + 3y = ' + 2 * n + ' 与 x 轴的交点的横坐标是多少？', n,
      options('x 轴上的点，纵坐标都等于 0。', '令 y = 0，得 2x = ' + 2 * n + '，所以横截距是 ' + n + '。'));
  });

  skill('slope_graph', '从图中读取斜率', function (h, id) {
    var x = h.int(id, 1, 4);
    var y = h.int(id + '_y', 1, 4);
    var sign = h.pick([-1, 1]);
    var dy = y * sign;
    // 约分后再作答：斜率写成最简分数；分母是 1 时直接填整数
    var g = gcd(Math.abs(dy), x), num = dy / g, den = x / g;
    var prompt = '求图中从 A' + pair(0, 0) + ' 到 B' + pair(x, dy) + ' 的蓝色直线的斜率。';
    var why = options('向右走的格数为横向变化量；向下走时纵向变化量为负。',
      '横向变化量为 ' + x + '，纵向变化量为 ' + dy + '，斜率 = ' + h.fmt(dy + '/' + x) +
        (g > 1 ? '，约分得 ' + h.fmt(num + '/' + den) : '') + '。',
      graph(h, [[-x, -dy, x, dy]], [[0, 0, 'A'], [x, dy, 'B']]));
    return den === 1 ? number(h, id, prompt, num, why) : h.frac(id, prompt, num, den, why);
  });

  skill('slope_points', '用两点计算斜率', function (h, id) {
    var x = h.int(id, -5, 12);
    // 纵向变化量取奇数，斜率 d/2 已经是最简分数
    var d = h.pick([-3, -1, 1, 3, 5]);
    return h.frac(id, '求经过 A' + pair(x, 3) + '、B' + pair(x + 2, 3 + d) + ' 的直线的斜率。', d, 2,
      options('横、纵坐标都按 B 减 A 的顺序作差。',
        '横向变化量为 2，纵向变化量为 ' + (3 + d) + ' − 3 = ' + d + '。纵向变化量除以横向变化量，得 ' +
        h.fmt(d + '/2') + '。'));
  });

  skill('standard_slope', '从一般式求斜率', function (h, id) {
    // a 取奇数，斜率 −a/2 已经是最简分数；取值范围放大，保证题面足够多样
    var a = h.int(id, 2, 20) * 2 - 1;
    return h.frac(id, '求直线 ' + a + 'x + 2y = 6 的斜率。', -a, 2,
      options('先把方程变为 y 单独在等号一边。',
        '两边减去 ' + a + 'x，再除以 2，得到 y = 3 − ' + h.fmt(a + '/2') + 'x。x 的系数就是斜率。'));
  });

  skill('slope_intercept', '从斜截式辨认斜率与截距', function (h, id) {
    var a = h.int(id, -6, 6);
    var b = a + 8;
    var equation = a ? linear(a, b) : String(b);
    return h.match(id, '根据直线 y = ' + equation + '，把名称与数值配对。', [['斜率', a], ['纵截距', b]],
      options('斜率是 x 的系数；纵截距等于代入 x = 0 时的 y。',
        'x 每增加 1，y 的变化量为 ' + a + '。令 x = 0，y 等于 ' + b + '，所以这两个数分别是斜率和纵截距。'));
  });

  skill('graph_line_point', '利用斜率和截距标点', function (h, id) {
    var a = h.pick([-2, -1, 1, 2]);
    var b = h.int(id, -3, 3);
    var x = h.pick([-1, 1]);
    var opts = options('图上已标出纵截距，从那里按斜率移动。',
      '从纵截距 ' + pair(0, b) + ' 出发，横坐标改变 ' + x + '，纵坐标改变 ' + a * x +
      '，到达 ' + pair(x, a * x + b) + '。两点确定一条直线。');
    opts.marks = [{ x: 0, y: b, label: 'A' }];
    return point(h, id, '直线 y = ' + linear(a, b) + ' 已有点 A。标出图像上横坐标为 ' + x + ' 的第二个点。',
      x, a * x + b, opts);
  });

  skill('line_equation_graph', '从图像写出斜截式', function (h, id) {
    var a = h.pick([-2, -1, 1, 2]);
    var b = h.int(id, -3, 3);
    if (b === 0) b = 4;
    return choice(h, id, '蓝线过 A' + pair(0, b) + '、B' + pair(1, a + b) + '。哪个式子表示这条直线？',
      'y = ' + linear(a, b), ['y = ' + linear(a, -b), 'y = ' + linear(-a, b)],
      options('用 A 读纵截距，再用 A、B 的变化量求斜率。',
        'x 增加 1 时 y 变化 ' + a + '，故斜率为 ' + a + '。A 的横坐标为 0，直接给出截距 ' + b + '。',
        graph(h, [[-1, b - a, 1, b + a]], [[0, b, 'A'], [1, b + a, 'B']])));
  });

  skill('line_equation_points', '根据两点求斜截式', function (h, id) {
    var a = h.int(id, 2, 17);
    return choice(h, id, '直线经过 ' + pair(1, a + 3) + ' 和 ' + pair(3, 3 * a + 3) + '。求它的方程。',
      'y = ' + a + 'x + 3', ['y = ' + a + 'x', 'y = ' + 2 * a + 'x + 3'],
      options('先求斜率，再把其中一个点代入求截距。',
        '纵坐标差为 ' + 2 * a + '，横坐标差为 2，所以斜率是 ' + a +
        '。代入第一点，纵截距是 ' + (a + 3) + ' − ' + a + ' = 3。'));
  });

  skill('function_value', '按函数规则求函数值', function (h, id) {
    var x = h.int(id, -5, 12);
    return number(h, id, '设 f(x) = 2x − 3。求 f(' + x + ')。', 2 * x - 3,
      options('把括号里的输入代到规则中的每个 x。',
        'f(' + x + ') = 2 × (' + x + ') − 3 = ' + 2 * x + ' − 3 = ' + (2 * x - 3) + '。'));
  });

  skill('function_graph', '从图像读函数值', function (h, id) {
    var x = h.int(id, -4, 4);
    var b = h.int(id + '_b', -2, 2);
    return number(h, id, '图中 P 的横坐标是 ' + x + '。读出 f(' + x + ')。', x + b,
      options('沿横坐标处的竖线找到 P，再看点的高度。',
        '函数值是 P 的纵坐标。从 P 水平读到 y 轴，得到 ' + (x + b) + '。',
        graph(h, [[-4, b - 4, 4, b + 4]], [[x, x + b, 'P']])));
  });

  skill('function_rule', '从方程整理出函数规则', function (h, id) {
    var n = h.int(id, 2, 18);
    return choice(h, id, '函数 y = f(x) 的点满足 2y + 4x = ' + 2 * n + '。f(x) 应写成什么？',
      n + ' − 2x', [2 * n + ' − 4x', n + ' + 2x'], options('把含 y 的项留在左边，最后把 y 的系数化成 1。',
        '先减去 4x，得 2y = ' + 2 * n + ' − 4x；两边都除以 2，得 y = ' + n + ' − 2x。'));
  });

  skill('linear_context_graph', '从线性图像读实际量', function (h, id) {
    var t = h.int(id, 1, 4);
    var b = h.int(id + '_b', 0, 2);
    var opts = options('横轴读时间，纵轴读累计用水量。',
      'x = 0 时已有 ' + b + ' 升；x = ' + t + ' 时读到 ' + (b + t) + ' 升。两者相减，新增 ' + t + ' 升。',
      graph(h, [[0, b, 4, b + 4]], [[t, b + t, 'P']]));
    return number(h, id, '图中横轴表示开始记录后的分钟数，纵轴表示累计用水量（升）。前 ' + t + ' 分钟新增用水多少升？', t, opts);
  });

  skill('linear_model', '由初始量和变化率求实际结果', function (h, id) {
    var n = h.int(id, 2, 17);
    return number(h, id, '蓄水桶原有 ' + n + ' 升，每分钟流出 2 升，直到排空。排空需要多少分钟？', n / 2,
      options('用“剩余量为 0”确定目标时刻。',
        '若用 x 表示分钟数，剩余水量是 ' + n + ' − 2x。令它等于 0，得 2x = ' + n + '，所以需要 ' + n / 2 + ' 分钟。'));
  });

  skill('compare_linear', '比较两个线性函数的特征', function (h, id) {
    var a = h.int(id, 2, 16);
    return h.match(id, '甲方案费用 y = ' + a + 'x + 4，乙方案见表，x 是使用时长。把特征与方案配对。',
      [['固定费用较高', '甲方案'], ['每小时增加费用较多', '乙方案']],
      options('固定费用看 x = 0；每小时增加费用看两个相邻输入的输出差。',
        '甲的初值为 4，乙为 3。甲每小时增加 ' + a + '，乙从 3 增到 ' + (a + 4) +
        '，每小时增加 ' + (a + 1) + '。',
        table(['乙的时长 x', '乙的费用 y'], [[0, 3], [1, a + 4], [2, 2 * a + 5]])));
  });

  skill('model_point', '在坐标系标出线性模型的值', function (h, id) {
    var b = h.int(id, 1, 4);
    var x = h.int(id + '_x', 1, 6 - b);
    var item = h.pick(['储物柜', '自习室']);
    return point(h, id, '使用' + item + '有 ' + b + ' 元固定费用，另按每小时 1 元收费。横轴为小时数 x，纵轴为费用 y（元）。标出使用 ' +
      x + ' 小时对应的点。', x, b + x, options('总价由固定费用和随时间增加的费用两部分组成。',
        '模型是 y = ' + b + ' + x。按时间收取 ' + x + ' 元，再加固定费，共 ' + (b + x) + ' 元，所以标 ' + pair(x, b + x) + '。'));
  });

  skill('function_table_test', '由表格判断是否为函数', function (h, id) {
    var x = h.int(id, 2, 18);
    return choice(h, id, '哪组有序数对可以表示 y 是 x 的函数？', pair(x, 1) + '、' + pair(x + 1, 1) + '、' + pair(x + 2, 2),
      [pair(x, 1) + '、' + pair(x, 2) + '、' + pair(x + 1, 1), pair(x, 1) + '、' + pair(x + 1, 2) + '、' + pair(x + 1, 3)],
      options('抓住“同一个输入只能有一个输出”，允许不同输入得到相同输出。',
        '正确一组的三个横坐标各自只有一个对应值。其余两组都有横坐标重复且纵坐标不同的情况。'));
  });

  skill('vertical_test', '用竖线检验图像是否为函数', function (h, id) {
    var x = h.int(id, -4, 4);
    var y = h.int(id + '_y', 1, 4);
    return choice(h, id, '图中只画出了 A、B 两点。以横坐标为输入、纵坐标为输出，能表示一个函数吗？',
      '不能，同一个输入有两个输出', ['能，每个点都有坐标', '能，两个输出不一样'],
      options('经过 A 作一条竖线，看它是否也经过 B。',
        'A 和 B 的横坐标都是 ' + x + '，纵坐标分别是 ' + y + ' 与 ' + -y + '。同一输入得到两个输出，违背函数定义。',
        graph(h, [], [[x, y, 'A'], [x, -y, 'B']])));
  });

  skill('nonlinear', '用等距输入下的改变量判断线性', function (h, id) {
    var b = h.int(id, 2, 18);
    return h.match(id, '两列数据的自变量 x 都依次取 0、1、2。判断哪列可由一次函数产生。',
      [['甲', '可由一次函数产生'], ['乙', '不可由一次函数产生']],
      options('横坐标每次增 1，比较纵坐标的前后两次增量。',
        '甲的增量都是 2；乙的增量依次为 2、3。一次函数在相同的自变量增量下应有相同的函数值增量。',
        table(['x', '甲', '乙'], [[0, b, b], [1, b + 2, b + 2], [2, b + 4, b + 5]])));
  });

  skill('nonlinear_graph', '读变化快慢不同的图像', function (h, id) {
    var b = h.int(id, 1, 4);
    var x = h.int(id + '_x', 1, 3);
    return choice(h, id, '折线横轴是时间，纵轴是到学校的距离。哪一段距离增加得较快？',
      'B 到 C', ['A 到 B', '两段一样快'], options('两段所用时间相同，比较哪一段的距离增加更多。',
        '每段都用 ' + x + ' 个时间单位。A 到 B 增加 1 个距离单位，B 到 C 增加 2 个，后者的平均变化率较大。',
        graph(h, [[0, b - 1, x, b], [x, b, 2 * x, b + 2]],
          [[0, b - 1, 'A'], [x, b, 'B'], [2 * x, b + 2, 'C']])));
  });

  skill('system_check', '检验方程组的解', function (h, id) {
    var x = h.int(id, 2, 18);
    var y = x + 3;
    return choice(h, id, '哪个有序数对同时满足 x + y = ' + (x + y) + ' 和 y − x = 3？',
      pair(x, y), [pair(y, x), pair(x + 1, y + 1)], options('同一对数必须让两条等式都成立。',
        pair(x, y) + ' 代入后和为 ' + (x + y) + '、差为 3。交换坐标会改变差，同时加 1 又会改变和。'));
  });

  skill('system_intersection', '从两条直线读方程组的解', function (h, id) {
    var x = h.int(id, -2, 2);
    var y = h.int(id + '_y', -2, 2);
    return point(h, id, '读出下图两条直线的交点坐标，再在答题网格上标出这一点。', x, y,
      options('交点既在蓝线上，也在橙线上；依次读横坐标和纵坐标。',
        '蓝、橙两线相交于 ' + pair(x, y) + '。这对数同时满足两条直线各自的方程。',
        graph(h, [[x - 3, y - 3, x + 3, y + 3], [x - 3, y + 3, x + 3, y - 3]], [])));
  });

  skill('system_graph_choice', '判断直线位置与方程组解', function (h, id) {
    var b = h.int(id, -4, 3);
    var d = h.int(id + '_d', 1, 2);
    return choice(h, id, '两直线 y = ' + linear(1, b) + ' 和 y = ' + linear(1, b + d) + ' 组成的方程组有几个解？',
      '没有解', ['恰有一个解', '有无数个解'],
      options('比较两条直线的斜率和纵截距。',
        '两线斜率同为 1，纵截距分别是 ' + b + ' 和 ' + (b + d) + '。两线平行且不重合，没有公共点。'));
  });

  skill('substitution', '按步骤用代入法解方程组', function (h, id) {
    var n = h.int(id, 2, 18);
    return steps(h, id, '用代入法解方程组 y = x + 3，x + y = ' + (2 * n + 3) + '。',
      ['把 y 换成 x + 3，得到 x + (x + 3) = ' + (2 * n + 3), '解出 x = ' + n, '代回 y = x + 3，求得 y = ' + (n + 3)],
      ['把 y 换成 x − 3'], options('先用已经单独写出的 y 替换另一式中的 y。',
        '代入后得到 2x + 3 = ' + (2 * n + 3) + '。解得 x = ' + n + '，代回第一式求 y = ' +
        (n + 3) + '。将结果代入两个原方程均成立。'));
  });

  skill('substitution_expression', '选择正确的代入式', function (h, id) {
    var n = h.int(id, 2, 18);
    return choice(h, id, '已知 x = 2y + 1，且 x + y = ' + (3 * n + 1) + '。用第一式代入第二式，得到什么？',
      '(2y + 1) + y = ' + (3 * n + 1), ['2(y + 1) + y = ' + (3 * n + 1), '(2y + 1) + x = ' + (3 * n + 1)],
      options('第二式里只替换 x，保留原来的 y。',
        '第一式说明 x 等于整个 2y + 1。替换后可合并为 3y + 1 = ' + (3 * n + 1) + '，只剩一个未知数。'));
  });

  skill('system_failure', '辨别只满足一条等式的坐标', function (h, id) {
    var n = h.int(id, 2, 18);
    return h.match(id, '检验两对数对于方程组 y = x + 2、x + y = ' + (2 * n + 2) + ' 的满足情况。',
      [[pair(n, n + 2), '两式都满足'], [pair(n + 2, n), '只满足 x + y 等于定值']],
      options('交换两数时，总和不变；两数的差会发生什么变化？',
        '两对数的和相同。第一对的 y 比 x 大 2，满足第一式；第二对的 y 反而比 x 小 2，第一式不成立。'));
  });


  skill('array_factor', '用每行个数寻找长方形排法', function (h, id) {
    var n = h.int(id, 3, 17);
    var d = h.int(id + '_d', 2, 4);
    return bar(h, id, '有 ' + n * d + ' 枚棋子，每行排 ' + n + ' 枚，恰好排满。用一格表示一行，涂出所需行数。',
      6, n, '枚', d, options('要找的是行数，用总枚数除以每行枚数。',
        n * d + ' ÷ ' + n + ' = ' + d + '，所以涂 ' + d + ' 格。这说明 ' + n + ' 与 ' + d + ' 是 ' + n * d + ' 的一对因数。'));
  });

  skill('percent_as_fraction', '把百分数化为分数', function (h, id) {
    var n = h.int(id, 1, 19);
    var value = 5 * n;
    return h.frac(id, '用分数表示 ' + value + '%。', n, 20,
      options('用 100 作分母，再把分子、分母同除以公因数。',
        value + '% = ' + h.fmt(value + '/100') + '。分子和分母同除以 5，得到与原数等值的 ' + h.fmt(n + '/20') + '。'));
  });

  skill('operation_groups', '用涂色条计算括号后的乘法', function (h, id) {
    var a = h.int(id, 1, 3);
    var b = h.int(id + '_b', 1, 3);
    var groupSize = h.int(id + '_size', 2, 6);
    return bar(h, id, '每格代表 ' + groupSize + ' 张彩纸。先算括号 (' + a + ' + ' + b +
      ' )，再涂出 (' + a + ' + ' + b + ') × ' + groupSize + ' 张彩纸。',
      8, groupSize, '张', a + b,
      options('括号里的和是组数，括号外的因数是每组的张数。',
        '先算 ' + a + ' + ' + b + ' = ' + (a + b) + ' 组，每组 ' + groupSize + ' 张。涂 ' +
        (a + b) + ' 格，总张数是 ' + (a + b) * groupSize + '。'));
  });

  skill('tape_balance_bar', '用条形图解等量关系', function (h, id) {
    var n = h.int(id, 1, 5);
    var a = h.int(id + '_a', 1, 5);
    var total = n + a;
    return bar(h, id, '整条代表 ' + total + ' 个土豆。其中黄土豆有 ' + a + ' 个，紫土豆有 x 个。每格代表 1 个，涂出代表 x 的一段。',
      total, 1, '个', n, options('整条由两部分组成，要留下未涂的一段表示黄土豆。',
        '等量关系为 x + ' + a + ' = ' + total + '。去掉 ' + a + ' 格黄土豆，剩下 ' + n + ' 格表示紫土豆。'));
  });

  skill('build_double_line', '配置双数轴的一格', function (h, id) {
    var a = h.int(id, 2, 18);
    var b = a + h.int(id + '_b', 2, 6);
    return h.match(id, '每份模型用 ' + a + ' 根细木条、' + b + ' 根粗木条。双数轴都从 0 开始，每格代表一份模型。匹配各轴的第一格与第二格。',
      [['细木条轴', a + '、' + 2 * a], ['粗木条轴', b + '、' + 2 * b]],
      options('同一条轴每向右一格，要增加这一种木条在一份模型里的根数。',
        '细木条一格增加 ' + a + ' 根，粗木条一格增加 ' + b + ' 根。第二格各是第一格的两倍，两条轴的对应刻度始终表示相同的模型份数。'));
  });

  skill('ratio_plot_meaning', '解释正比例图上一点', function (h, id) {
    var k = h.int(id, 1, 6);
    var x = h.int(id + '_x', 1, Math.floor(6 / k));
    var item = h.pick(['贴纸', '书签', '卡片']);
    var y = k * x;
    return choice(h, id, '图中 x 表示包数，y 表示' + item + '张数。P 的横坐标为 ' + x + '，纵坐标为 ' + y +
      '。图像所表示的每包张数是多少？', k + ' 张/包',
      [(k + 1) + ' 张/包', (k + 4) + ' 张/包'], options('纵坐标是若干包的总张数，要求的是一包。',
        'P 表示 ' + x + ' 包共有 ' + y + ' 张' + item + '。图像经过原点且是直线，总张数除以包数，得 ' + k + ' 张/包。',
        graph(h, [[0, 0, x, y]], [[x, y, 'P']])));
  });

  skill('negative_factor', '提取负公因数', function (h, id) {
    var n = h.int(id, 2, 18);
    return choice(h, id, '把 −' + n + 'x + ' + 2 * n + ' 写成 −' + n + ' 与另一个式子的乘积。',
      '−' + n + '(x − 2)', ['−' + n + '(x + 2)', '−' + n + '(−x − 2)'],
      options('把每一项都除以同一个负数，分别判断商的正负。',
        '−' + n + 'x 除以 −' + n + ' 得 x；正的 ' + 2 * n + ' 除以 −' + n + ' 得 −2，所以括号里是 x − 2。'));
  });

  skill('test_relation', '代入同时检验等式与不等式', function (h, id) {
    var n = h.int(id, 2, 18);
    return h.multi(id, '当 x = ' + n + ' 时，哪些关系成立？',
      ['x + 2 = ' + (n + 2), 'x − 1 ＜ ' + n],
      ['x − 2 = ' + (n - 1), 'x + 1 ≤ ' + n], options('先把字母换成这个数，再逐条判断关系。',
        '加 2 得 ' + (n + 2) + '，正好与第一条等式右边相等。减 1 后比原数小；减 2 不等于减 1，加 1 后也超过原数。'));
  });

  skill('inequality_ray', '为不等式选出数轴图', function (h, id) {
    var a = h.int(id, -4, 4);
    var right = h.pick([true, false]);
    var closed = h.pick([true, false]);
    var sign = right ? (closed ? '≥' : '＞') : (closed ? '≤' : '＜');
    var labels = {
      A: ray(h, a, right, closed),
      B: ray(h, a, right, !closed),
      C: ray(h, a, !right, closed)
    };
    var opts = options('大于向右，小于向左；等号决定端点能不能取。',
      'x ' + sign + ' ' + a + ' 取端点的' + (right ? '右' : '左') + '侧，端点' +
      (closed ? '可取，应画实心。' : '不可取，应画空心。'));
    opts.labels = labels;
    opts.labelFormatter = function (label) { return label; };
    return choice(h, id, '哪张图表示 x ' + sign + ' ' + a + ' 的解集？', 'A', ['B', 'C'], opts);
  });

  skill('model_inequality_line', '用数轴标出预算上界', function (h, id) {
    var limit = h.int(id, 1, 6);
    var fee = h.int(id + '_fee', 2, 8);
    return h.numLine(id, '预算 ' + (2 * limit + fee) + ' 元。另收 ' + fee + ' 元包装费，每张卡片 2 元。请标出可买张数的最大值。',
      limit, null, '设张数为 x，有 ' + fee + ' + 2x ≤ ' + (2 * limit + fee) + '。减去包装费，再除以 2，得 x ≤ ' +
      limit + '。最大可取张数是 ' + limit + '。', '先扣掉包装费，再求剩下的钱最多能买几张。');
  });

  skill('system_plot', '作图前标出一条方程的第二个点', function (h, id) {
    var b = h.int(id, -3, 3);
    var x = h.pick([-2, -1, 1, 2]);
    var opts = options('先把已知横坐标代入第一条方程，求得纵坐标。',
      '把 x = ' + x + ' 代入第一式，得到 y = ' + (x + b) + '。连接 ' + pair(x, x + b) +
      ' 和已知点 ' + pair(0, b) + '，就能画出第一条直线，随后再与第二条比较。');
    opts.marks = [{ x: 0, y: b, label: 'P' }];
    return point(h, id, '要画出方程组 y = ' + linear(1, b) + '、y = ' + linear(-1, b + 2) +
      ' 的图像，已标出第一条直线上的 P。请再标出第一条直线上横坐标为 ' + x + ' 的点。',
      x, x + b, opts);
  });

  function card(intro, formulaHtml, exampleTitle, exampleSteps, tip) {
    return { intro: intro, formulaHtml: formulaHtml, exampleTitle: exampleTitle, exampleSteps: exampleSteps, tip: tip };
  }

  function level(title, icon, names, khan, lesson) {
    return { title: title, icon: icon, skills: names.split(' ').map(function (name) {
      return 'prealg_' + name;
    }), khan: khan ? khan.split(' ') : [], lesson: lesson, isBoss: !khan };
  }

  function unit(n, khan, title, icon, subtitle, ascend, galaxy, landmarkNames, guide, levels) {
    var id = 'prealg_u' + n;
    levels.forEach(function (l, i) {
      l.id = id + (l.isBoss ? '_boss' : '_l' + (i + 1));
    });
    return {
      id: id, khan: khan, title: title, icon: icon, subtitle: subtitle,
      realm: { ascend: ascend, galaxy: galaxy },
      landmarks: [{ ico: '⛰️', text: landmarkNames[0] }, { ico: '🏛️', text: landmarkNames[1] }],
      guidebook: guide.map(function (entry) { return { title: entry[0], body: entry[1] }; }),
      levels: levels
    };
  }

  var units = [
    unit(1, 'pre-algebra-factors-multiples', '因数和倍数', '🧱', '用整除关系认识因数、倍数、质数和合数。', '整除石谷', '因数星环', ['倍数桥', '质数塔'], [
      ['整除关系', '如果 a ÷ b 的商是整数且余数为 0，b 就是 a 的因数。讨论正整数时，也称 a 为 b 的倍数。'],
      ['找成对的因数', '写乘法算式找因数，每找到一个乘数，就能用除法配出另一个。平方数的一对相同因数只计一次。'],
      ['质数和合数', '质数恰有两个正因数，合数有两个以上。1 只有一个正因数，两类都不属于。'],
      ['分到质数为止', '合数可以写成几个质数的乘积。用小质数试除时，把每次找到的质因数和最后留下的质数一起记录。']
    ], [
      level('找因数与倍数', '🧩', 'factor_pair factors factor_relation',
        'factor-pairs identify-factors identifying-factors-and-multiples',
        card('一个乘法算式能同时给出因数和倍数。把同一个积按不同方式分组，就能找到多对因数。',
          'a × b = c（a、b 为正整数）⇒ a、b 都是 c 的因数，c 是 a、b 的倍数。',
          '找出 18 的所有正因数', ['从 1 开始试除，18 = 1 × 18。', '2、3 都能整除 18，得到 2 × 9 和 3 × 6。', '4 不能整除，5² 已超过 18，较大的因数已在前面的配对中出现。', '所有正因数是 1、2、3、6、9、18。'], '只有余数为 0 才算整除。')),
      level('倍数与整组分配', '🎨', 'multiple_bar array_factor', 'identify-multiples',
        card('同样多的物品反复放入每一组，得到的总数是每组数量的倍数。整条涂色可以记录完整的组数。',
          '总数 = 每组数量 × 完整组数。', '把 24 枚棋子排成行', ['每行排 6 枚，24 ÷ 6 = 4，恰好排 4 行。', '条形图每格代表 6 枚，涂 4 格便表示 24 枚。', '24 是 6 的倍数，也是 4 的倍数。'], '正好排完整组时，余数才是 0。')),
      level('质数还是合数', '🔎', 'prime composite', 'prime_numbers composite_numbers prime-and-composite-numbers',
        card('每个大于 1 的整数都能被 1 和自身整除。若还能写成两个大于 1 的整数的积，就有额外的正因数。',
          '正因数恰有 2 个 → 质数；正因数多于 2 个 → 合数。',
          '判断 21 和 23', ['21 = 3 × 7，因此 3 是 21 的额外因数。', '23 试除 2、3、4 都有余数，较小因数若存在就不会超过 √23。', '所以 21 是合数，23 是质数。'], '1 不参加质数和合数的分类。')),
      level('分解质因数', '🌿', 'prime_tree prime_product', 'prime_factorization',
        card('合数能拆成两个较小因数。只要其中还有合数，就能继续拆，直到每个因数都是质数。',
          '36 = 2 × 2 × 3 × 3 = 2<sup>2</sup> × 3<sup>2</sup>。',
          '用短除法分解 84', ['84 ÷ 2 = 42，记下一个 2。', '42 ÷ 2 = 21，再记一个 2。', '21 ÷ 3 = 7，剩下的 7 已是质数。', '合起来是 84 = 2 × 2 × 3 × 7。'], '最后一个质数商也必须写进乘积。')),
      level('BOSS 整除关', '👑', 'factors factor_relation multiple_bar prime prime_tree prime_product', '',
        card('先用试除确定整除关系，再判断商能不能继续拆。因数对用于列整除关系，质因数分解只保留质数。',
          '较小因数 ≤ √积；分解后把所有质因数相乘可还原原数。',
          '判断 45 并完成分解', ['45 ÷ 5 = 9，说明 5 和 9 都是因数。', '因有 5 这个额外因数，45 是合数。', '9 = 3 × 3，所以 45 = 3 × 3 × 5。'], '9 虽然是因数，仍须继续分解。'))
    ]),
    unit(2, 'xb4832e56:patterns', '数与图形的规律', '🌀', '由重复或递增的现象写出算式、表格与坐标。', '序列云台', '周期旋臂', ['循环门', '对应台'], [
      ['重复周期', '把重复的图形看成等长小组。编号除以组长后的余数说明位置，余数为 0 时看每组末尾。'],
      ['相邻项的差', '数列若每次都加同一个数，就用相邻项的差找规律。预测后面的项时继续逐次相加。'],
      ['括号成组', '括号表示其中的量要先合成一个整体。翻译应用题时，先找哪个和或差整体参与下一步。'],
      ['两列的对应', '可以用一个规则把每个输入变成输出。在表中把两者配成一行，作图时先写输入作横坐标。']
    ], [
      level('数列与图形循环', '🔁', 'sequence shape_cycle', 'math-patterns patterns-with-shapes',
        card('固定增加和固定重复是两种常见规律。比较邻项可找出差，找最短的重复片段可确定周期。',
          '第 n 项的位置可用 n 除以周期长度的余数确定（余数为 0 取组末）。',
          '找第 14 面小旗', ['依次挂红、蓝、黄旗，每 3 面循环一次。', '14 = 4 × 3 + 2，跳过四组。', '第 14 面是下一组第 2 面，为蓝旗。'], '先确定一组长度，再处理余数。')),
      level('写有括号的算式', '📦', 'parentheses group_expression', 'expressions-with-parentheses translating-expressions-with-parentheses creating-expressions-with-parenthesis',
        card('成组的数量可以先算每组，再算总和。括号使组内加法先于组数乘法。',
          '组数 ×（每组第一部分 + 每组第二部分）= 总量。',
          '配 4 份阅读礼包', ['每份有 6 张书签和 2 张贴纸。', '每份张数先写成 (6 + 2)。', '总张数为 4 × (6 + 2) = 4 × 8 = 32。'], '4 × 6 + 2 只加了 2 张贴纸。')),
      level('两个变化量的对应', '📍', 'pattern_rule rule_table rule_point', 'write-a-2-variable-relationship create-a-table-or-coordinates-from-a-given-rule graph-a-2-variable-relationship visualizing-and-interpreting-relationships-between-patterns',
        card('观察两个数列时，把同一位置上的数放成一对。有了对应规则，就可以预测数表和坐标图上的后续位置。',
          '规则 y = 2x + 1：输入 x，输出 y，坐标写作 (x，y)。',
          '画出第二列对应的点', ['令 x 取 0、1、2。', '乘 2 后再加 1，得 y 为 1、3、5。', '配成 (0，1)、(1，3)、(2，5)，先横后纵定位。'], '横、纵坐标交换后，通常会落到另一个位置。')),
      level('BOSS 规律关', '👑', 'sequence shape_cycle group_expression pattern_rule rule_table rule_point', '',
        card('先判断是在找同一列的下一项，还是在找两列间的对应项。前者用周期或递推，后者可写出输入到输出的式子。',
          '已有 a 个，每组增加 b 个，加入 x 组后共 y = a + bx 个。',
          '用积木搭阶梯', ['地基先放 2 块，每加一级放 3 块。', '加 x 级要 3x 块，总数为 2 + 3x。', 'x = 2 时需要 8 块，对应记录为 (2，8)。'], '2 是一次性放的地基，不能随层数一起乘。'))
    ]),
    unit(3, 'pre-algebra-ratios-rates', '比、百分数与正比例', '⚖️', '从成组比较走到单位量、百分数和正比例模型。', '等比竹径', '比值星港', ['份量尺', '比例台'], [
      ['先认清比较顺序', 'a:b 表示 a 与 b 比较，顺序由题意确定。若问某部分占全部的多少，应先把两部分合成整体。'],
      ['同倍放缩', '两种量同比例变化时，对应两项要同时乘或除以同一个正数。用双数轴或表格可以对齐对应量。'],
      ['单位量与百分数', '速度、单价等用总量除以对应数量。百分数是以 100 为基准的比较，必须明确单位“1”。'],
      ['正比例关系', '若 y = kx 且 k 是非零常数，y 与 x 成正比例。非零输入处的 y ÷ x 不变，图像经过原点。']
    ], [
      level('比的顺序与对象', '🍎', 'read_ratio part_whole', 'representing-ratios part-part-whole-ratios',
        card('比用前项与后项表达比较。相同对象在不同问题中可能要与另一部分比较，也可能要与整个总量比较。',
          '部分甲 : 全部 = 甲 :（甲 + 乙）。', '比较红蓝徽章', ['红章 3 枚、蓝章 5 枚。', '红章与蓝章数量之比为 3:5。', '总数是 8 枚，红章占全部的 3/8。'], '后项要从所比较的对象得出。')),
      level('双数轴与比例表', '📏', 'build_double_line double_line ratio_table ratio_bar',
        'create-double-number-lines ratios-with-double-number-lines relate-double-numbers-lines-and-ratio-tables solving-ratio-problems-with-tables ratios-with-tape-diagrams',
        card('双数轴上对齐的两点对应同样多的组数。把这些对应量搬进表格，或按份数画条形图，都能表示相同的比。',
          '(a，b) → (2a，2b) → (3a，3b)。', '按 2:3 调配颜料',
          ['一份配方需红颜料 2 毫升、黄颜料 3 毫升。', '配两份就在两条轴上各走两格，对应 4 和 6。', '条形图共 5 份，每份放 2 毫升，黄颜料占 3 份，共 6 毫升。'], '两条轴的一格可以代表不同数量，但要对应同样的组数。')),
      level('单位与坐标中的比', '📍', 'ratio_point ratio_units', 'ratios-on-coordinate-plane ratios-and-units-of-measurement units',
        card('同类量求几倍之前要统一单位。用两个坐标记录对应量时，则保留各轴自己的计量单位。',
          '1 米 = 100 厘米；对应量按 (横轴的量，纵轴的量) 记录。', '红绳和蓝绳的长度',
          ['红绳长 1 米，蓝绳长 50 厘米。', '都换成厘米后是 100:50 = 2:1。', '若图的两轴都用厘米，红绳在横轴、蓝绳在纵轴，应记录为 (100，50)。'], '米和厘米不能直接拿数值相除比较倍数。')),
      level('单位量与比较', '⏱️', 'unit_rate rate_use compare_rate', 'unit-rates rate_problems_0.5 comparing-rates',
        card('把总量平均分给每个单位，才能公平比较快慢或贵贱。同一单位量乘新的单位数，可得到新的总量。',
          '单位量 = 总量 ÷ 对应数量；总量 = 单位量 × 数量。', '比较两组搬书速度',
          ['甲组 4 分钟搬 20 本，乙组 3 分钟搬 18 本。', '平均每分钟甲搬 5 本，乙搬 6 本，所以乙较快。', '乙保持速度搬 5 分钟，可搬 6 × 5 = 30 本。'], '直接比总量会忽视用时。')),
      level('认识百分数', '🎨', 'percent_bar percent_match', 'intro-to-percents percents-from-fraction-models relate-fractions--decimals--and-percents',
        card('百分数用 100 份来表示同一个整体。把等分条看成全部，每格的百分比由总格数决定。',
          'p% = p/100；整条用 n 格表示，每格占 100% ÷ n。', '十格条中的 4 格',
          ['整条占 100%，每格占 10%。', '涂 4 格表示 40%，作为分数是 4/10。', '4/10 = 0.4，与 40% 是同一个数值。'], '格数和格数所占的百分比含义不同。')),
      level('分数小数百分数互化', '🔢', 'percent_fraction percent_decimal percent_as_fraction',
        'converting_decimals_to_percents converting_percents_to_decimals converting-between-fractions-and-percents converting-fraction-to-percents',
        card('三种写法可以表示同一个数。把分母统一到 100，可以直接读出百分号前的数。',
          'a/b = (a ÷ b)；小数乘 100 后加百分号。', '把 7/20 改写成小数和百分数',
          ['分母 20 同乘 5 可变成 100。', '分子 7 也乘 5，得 35/100。', '所以小数为 0.35，百分数为 35%。'], '百分号本身表示除以 100，数值不能放大 100 倍。')),
      level('求百分数与部分量', '🧮', 'percent_equivalent percent_solve percent_total',
        'equivalent-representations-of-percent-problems finding_percents percentage_word_problems_1',
        card('百分数把部分和整体连成乘法关系。看清已知量，就能决定乘、除，或者把关系写成等价算式。',
          '部分量 = 整体量 × 百分数；百分数 = 部分量 ÷ 整体量。', '班级达标率和达标人数',
          ['50 人中有 40 人达标，40 ÷ 50 = 0.8。', '把 0.8 写成百分数是 80%。', '用 50 × 80% 回代，恰好还原 40 人。'], '分母对应整体，要和题中百分数的基准一致。')),
      level('折扣与加价', '🏷️', 'discount markup tax_service commission',
        'equivalent-expressions-with-percent-problems markup_and_commission_word_problems tax-and-tip-word-problems discount_tax_and_tip_word_problems',
        card('打折、加价和另收费用都是按某个基准量取百分数。题目一旦换了基准，第二笔金额就要按新基准计算。',
          '折后价 = 原价 × 折率；加价后 = 基准量 ×（1 + 加价率）。', '打折售货后的提成',
          ['原价 300 元，打八折收 300 × 0.8 = 240 元。', '若按实收金额的 5% 提成，基准是 240 元。', '提成为 240 × 0.05 = 12 元。'], '实收提成不能拿原价乘提成率。')),
      level('有理数多步应用', '💳', 'rational_budget rate_use', 'multistep-equations-without-variables',
        card('把增加与减少分别记为正、负，可以把连续变化放在同一个式子里。相同的支出先用乘法合计，再累加各项。',
          '最终量 = 初始量 + 各次增加量 − 各次减少量。', '餐卡余额怎么变',
          ['初始 30 元，两次各消费 4.5 元，共消费 9 元。', '下午充入 12.5 元，充值记作增加。', '余额为 30 − 9 + 12.5 = 33.5 元。'], '消费已经记成负数时，应加上这个变化量。')),
      level('读出比例系数', '📉', 'k_graph k_equation k_table k_compare',
        'constant-of-proportionality-from-graphs constant-of-proportionality-from-equations constant-of-proportionality-from-tables compare-constants-of-proportionality',
        card('图像、表格、关系式都能给出同一比例系数。它是每一单位 x 对应的 y，故使用 y 除以非零的 x。',
          'y = kx；k = y ÷ x（x ≠ 0）。', '从表格求每份单价',
          ['表格有 2 份 12 元、5 份 30 元。', '12 ÷ 2 = 6，30 ÷ 5 也是 6。', '比例系数为 6，关系式是 y = 6x。'], '若表中含 (0，0)，不能拿这一对数相除。')),
      level('理解并识别正比例', '🔍', 'k_meaning ratio_plot_meaning proportional_table proportional_graph',
        'interpret-constants-of-proportionality- interpret-constant-of-proportionality-in-graphs analyzing-and-identifying-proportional-relationships-2 analyzing-and-identifying-proportional-relationships',
        card('正比例图像是过原点的直线。比例系数带着实际的计量含义，通常读成每个单位输入对应的输出。',
          '正比例的 y/x 为固定值；直线 y = kx 上 (1，k) 表示单位量。', '停车费是否与小时成正比例',
          ['某收费为固定 5 元，另加每小时 3 元。', '即使 x = 0，式子也给 y = 5，不经过原点。', '不同时间的平均每小时费用不恒定，所以不是正比例。'], '每小时增加相同金额只说明变化率恒定。')),
      level('列比例并求未知量', '📝', 'proportion_solve proportion_write proportion_model',
        'proportions_1 writing_proportions constructing-proportions-to-solve-application-problems',
        card('同一直线关系中，若一组比值保持不变，可以让两次的对应量相除后相等。列式时两个分数的比较顺序一致。',
          'a/b = c/d（b、d ≠ 0）⇒ ad = bc。', '用比例求布料价格',
          ['2 米布料 14 元，设 5 米 x 元。', '保持“总价 ÷ 米数”一致，列 14/2 = x/5。', '算出 14 ÷ 2 = 7 元/米，故 x = 35 元。'], '对应量要来自同一次购买。')),
      level('BOSS 比例关', '👑', 'double_line ratio_point compare_rate percent_equivalent k_graph proportion_model', '',
        card('审题先确定单位，再确定用比、百分数或单位量。若关系成正比例，可以先求单位量，再按需要放缩。',
          '新输出 = 原输出 ÷ 原输入 × 新输入。', '按比例和折扣计算购水费用',
          ['一箱 12 瓶，原价 36 元，所以单瓶合 3 元。', '原价与箱数成正比例，两箱原价为 72 元。', '打九折实付 72 × 90% = 64.8 元。'], '折率要乘原价，优惠金额才是原价的 10%。'))
    ]),

    unit(4, 'xb4832e56:percentages', '百分数', '💯', '用等分模型和乘除法理解百分数。', '百份书院', '百格星原', ['百格碑', '百分井'], [
      ['整体是 100%', '百分数表示每百份中取了几份。整体改变时，相同的百分比可能代表不同的实际数量。'],
      ['数形互译', '把整体分为十格，一格是 10%。分成二十格时，每格改为 5%，所以先看分格总数。'],
      ['互化的方法', '化百分数时可把分数改写为分母 100。百分数变小数时，用百分号前的数除以 100。'],
      ['三量互求', '部分等于整体乘百分数。要求整体，用已知部分除以它所占的百分数。']
    ], [
      level('百分数和等分模型', '🎨', 'percent_bar percent_match', 'intro-to-percents percents-from-fraction-models relate-fractions--decimals--and-percents',
        card('整体定义好了，每一格就代表定量的份额。把格数换成分数、小数或百分数，大小都一样。',
          '格数 ÷ 总格数 = 涂色面积占比。', '二十格里涂 9 格', ['每格是整条的 1/20。', '涂色部分为 9/20 = 45/100。', '写成小数为 0.45，写成百分数为 45%。'], '图上没有涂色的部分占 55%。')),
      level('三种数的写法', '🔢', 'percent_fraction percent_decimal percent_as_fraction', 'converting-between-fractions-and-percents converting-fraction-to-percents converting_decimals_to_percents converting_percents_to_decimals',
        card('百分数是一种表示数值的记号。改变记法时要保证这个量在同一条数轴上的位置没变。',
          'p% = p ÷ 100；小数 d = (100d)%。', '改写 0.65', ['0.65 实际是 65 个百分之一。', '分数形式是 65/100，约分为 13/20。', '改写为百分数是 65%。'], '加上百分号时，前面的数要同时调整。')),
      level('计算百分数问题', '🧮', 'percent_equivalent percent_solve', 'equivalent-representations-of-percent-problems finding_percents',
        card('取一个数的百分之几，可以先取它的 1%，也可直接乘相应的小数。两种方法得到同一部分量。',
          'A × p% = (A ÷ 100) × p。', '求 60 的 15%', ['60 的 1% 是 0.6。', '取 15 份得到 0.6 × 15 = 9。', '直接算 60 × 0.15 也得到 9。'], '求的是部分量时结果沿用整体的计量单位。')),
      level('用百分数反求整体', '📚', 'percent_total percent_bar', 'percentage_word_problems_1',
        card('应用题中，题给的数有时只是一部分。用已知部分和占比反推整条，再核对数量是否合理。',
          '整体量 = 部分量 ÷ 百分数（占比非零）。', '反推图书总册数', ['科普书 18 册，占全体 30%。', '全体有 18 ÷ 0.3 = 60 册。', '回代 60 × 30% 得 18，和已知量吻合。'], '把 18 再乘 30% 会得到科普书的一个子集。')),
      level('BOSS 百分数关', '👑', 'percent_bar percent_match percent_decimal percent_equivalent percent_solve percent_total', '',
        card('先圈出百分数所对应的整体，再列部分与整体的关系。可以用条形图核对算出的部分有没有超过合理范围。',
          '部分量、整体量、百分数三者中，已知两项可求第三项。', '统计社团投票', ['共 40 人，赞成的有 30 人。', '赞成比例为 30 ÷ 40 = 0.75 = 75%。', '剩下的 10 人占 25%，与 75% 合计 100%。'], '同一投票中相加的占比要以相同的总人数为基准。'))
    ]),
    unit(5, 'xb4832e56:exponents-intro-and-order-of-operations', '乘方与运算顺序', '🧮', '从重复相乘理解幂，并按层次完成混合运算。', '乘方阶阁', '幂序星阵', ['指数梯', '括号台'], [
      ['底数和指数', '底数是反复出现的因数，指数表示这个因数的个数。平方是两个相同因数相乘。'],
      ['零次幂', '非零数的零次幂等于 1。零底数不适用这条规则。'],
      ['括号与乘方', '先算括号，再算乘方，之后乘除，最后加减。同一级没有括号时按从左往右算。'],
      ['分数的幂', '分数乘方时分子和分母分别乘方。写成括号能标清整个分数都是底数。']
    ], [
      level('认识并计算幂', '🔋', 'power_meaning power_value fraction_power', 'positive_and_zero_exponents exponents powers-of-fractions',
        card('乘方把几个相同因数相乘压缩成一个写法。指数控制相乘次数，括号可以扩充底数的范围。',
          '(<span class="m-frac"><span class="m-num">a</span><span class="m-den">b</span></span>)<sup>n</sup> = <span class="m-frac"><span class="m-num">a<sup>n</sup></span><span class="m-den">b<sup>n</sup></span></span>（b ≠ 0，n 为正整数）。', '求 (2/3) 的平方',
          ['平方表示两个相同的因数。', '写为 (2/3) × (2/3)。', '分子乘得 4，分母乘得 9，所以结果是 4/9。'], '将指数写在括号外，表示整个分数一起平方。')),
      level('确定混合运算顺序', '🧩', 'operations operations_power operations_line operation_groups', 'order-of-operations--no-exponents- order_of_operations_2 evaluating-numerical-expressions-with-exponents',
        card('混合算式要依据符号确定先后，而不是只看数字从哪边出现。同一级的运算再从左往右处理。',
          '括号 → 乘方 → 乘除 → 加减。', '求 2 × (1 + 2) 的平方项再减 5',
          ['算式为 2 × (1 + 2)<sup>2</sup> − 5，先算括号得 3。', '平方得 9，然后乘 2 得 18。', '末步算 18 − 5 = 13。'], '乘方的底数只有括号里的和，外面的 2 不平方。')),
      level('BOSS 运算顺序关', '👑', 'power_value fraction_power operations operations_power operations_line operation_groups', '',
        card('先把算式按括号和运算符分组。计算时每次只改写已经算清的局部，保留其他部分。',
          'a − b × c 表示从 a 减去整个乘积 b × c。', '算 4 − 2 × (1 + 2)',
          ['括号可换成 3。', '乘积 2 × 3 = 6，原式是 4 − 6。', '在数轴上从 4 向左移 6 格，得到 −2。'], '不能先算 4 − 2 再乘 3。'))
    ]),
    unit(6, 'xb4832e56:variables-expressions', '变量与代数式', '✍️', '从代入求值到用分配律和同类项变形。', '代数墨院', '变量星田', ['代入门', '分配廊'], [
      ['项和系数', '代数式的每一项连同前面的符号来看。字母项中乘在字母前的数叫系数。'],
      ['代入求值', '给字母指定数值后按原来的运算关系计算。代入负数时用括号标明整个数。'],
      ['分配律双向用', '括号外的因数可以乘括号内每一项。若每一项都有共同因数，也可以把它提到括号外。'],
      ['同类项和恒等', '字母及其指数相同的项可合并，只运算系数。两个式子对所有允许的输入取值都相等时，它们恒等。']
    ], [
      level('认识代数式的项', '🔎', 'term_parts evaluate_one', 'identifying-parts-of-expressions',
        card('加减把式子分成若干项。每项中的系数乘上字母部分，代入时就把字母部分换成已知数。',
          'ax + b 中，a 是 x 的系数，b 是常数项。', '辨认 5x − 3 后代入',
          ['第一项是 5x，系数是 5。', '常数项带符号，为 −3。', 'x = 2 时原式成为 5 × 2 − 3 = 7。'], '减号后面的 3 应连同符号计为一项。')),
      level('代入一个或两个变量', '🔢', 'evaluate_one evaluate_power evaluate_two',
        'evaluating_expressions_1 exponents-in-expressions evaluating_expressions_2 evaluating-expressions-in-two-variables-2',
        card('每个字母都要换成题中指定的数，同一字母每次代入相同数值。代入后仍按括号、乘方和四则顺序计算。',
          'xy = x × y；x<sup>2</sup> = x × x。', '求 x² + xy',
          ['令 x = 2、y = 0.5，得到 2² + 2 × 0.5。', '平方是 4，乘积是 1。', '将两项相加，得到 5。'], 'xy 的两个字母不一定代表相同的数。')),
      level('式值变化与应用', '📈', 'value_change evaluate_context', 'expression-value-intuition evaluating-expressions-3',
        card('实际问题中式子的每一项通常对应一笔费用或一部分数量。要理解变量变化的影响，可以比较变化前后的两个值。',
          'a(x + 1) + b − (ax + b) = a。', '多印一本纪念册',
          ['费用是 12 + 3x 元，印 5 本时为 27 元。', '印 6 本时变成 30 元。', '两次都付相同固定费，只有按册费用多 3 元。'], '式值的增量与新的式值是不同的两个量。')),
      level('从文字写代数式', '📝', 'write_expression context_expression',
        'writing-expressions-with-variables-1 writing_expressions_1 writing-expressions-with-variables-word-problems',
        card('先确定字母代表什么，再逐步把数量关系翻译成运算。若一个和或差作为整体乘除，要用括号。',
          '总价 = 单价 × 数量；全组总量 = 每组量 × 组数。', '三组借书记录',
          ['每组原来有 x 本，又领 2 本。', '每组现在有 x + 2 本。', '三组共 3(x + 2) 本。'], '3x + 2 对应三组总共只领了 2 本。')),
      level('展开与提取公因数', '🔧', 'distribute factor_expression',
        'distributive-property-with-variables create-equivalent-expressions-by-factoring factor-with-distributive-property--variables-',
        card('分配律两边是同一数量的不同分组方式。展开需要分乘，反过来提取公因数需要逐项相除。',
          'a(b + c) = ab + ac。', '把 6x + 18 写成积',
          ['6x 与 18 都含因数 6。', '分别除以 6，得到 x 和 3。', '提取后是 6(x + 3)，展开可检验。'], '括号内每一项都要除以同一个提取出的因数。')),
      level('合并并辨认恒等式', '🧱', 'like_terms equivalent', 'combining-like-terms-0.5 equivalent-forms-of-expressions-1',
        card('同类项表示同一种字母量的不同倍数，因此系数可以合并。判断两式恒等可分别展开并比较每类项。',
          'ax + bx = (a + b)x。', '比较 3(x + 2) + 2x 与 5x + 6',
          ['展开得 3x + 6 + 2x。', '合并两个 x 项，得 (3 + 2)x + 6。', '得到 5x + 6，两式恒等。'], '用同一个 x 代入得相等，只验证了一个输入。')),
      level('BOSS 代数式关', '👑', 'term_parts evaluate_two value_change context_expression factor_expression equivalent', '',
        card('先识别式子各部分的含义，再决定是代入、展开还是合并。同一个式子可以选不同路径计算，结果应一致。',
          'a(x + b) + cx = (a + c)x + ab。', '先整理再代入',
          ['把 2(x + 3) + 4x 展开为 2x + 6 + 4x。', '合并得到 6x + 6。', '代入 x = 2，得 12 + 6 = 18。'], '提取或合并都要保留所有项的符号。'))
    ]),
    unit(7, 'pre-algebra-equations-expressions', '等式与不等式入门', '⚖️', '读懂关系符号，并从模型出发求解。', '平衡石庭', '等式星桥', ['天平门', '射线台'], [
      ['关系符号', '代数式本身表示一个量，等式和不等式描述两个量的关系。含未知数的等式叫方程。'],
      ['用逆运算求解', '两边同加减一个数，或同乘除一个非零数，等量关系保持。这是逐步隔离未知数的依据。'],
      ['不等式的数轴图', '右侧代表更大的数，左侧代表更小的数。端点可取画实心点，端点不可取画空心点。'],
      ['两个变量同步变', '自变量的取值决定因变量的对应值。关系可以写成式子、数表和坐标点。']
    ], [
      level('认识与检验方程', '🔎', 'statement_kind test_equation test_relation', 'identify-equations--expressions--and-inequalities testing-solutions-of-equations-inequalities',
        card('关系符号说明两边是相等还是比较大小。检验一个候选解时，将它代进原式，再判断指定的关系是否成立。',
          '候选数是方程的解 ⇔ 代入后左边 = 右边。', '检验 x = 3',
          ['在 2x + 1 = 7 两边代入 x = 3。', '左边是 2 × 3 + 1 = 7，右边也是 7。', '等式成立，因此 3 是解。'], '检验时应使用原来的等号或不等号。')),
      level('条形图和天平', '⚖️', 'tape_equation balance tape_balance_bar', 'identify-and-solve-equations-from-visual-models identify-equations-from-visual-models visualize-equations',
        card('等长条形或平衡天平意味着整体相等。图中的并列块是若干部分的和，可以直接写为方程的一边。',
          '整条 = 各段之和；天平平衡时左盘总重 = 右盘总重。', '天平上的砝码',
          ['左盘一个未知砝码和 4 克砝码，右盘 10 克。', '写为 x + 4 = 10。', '两边同去掉 4 克，未知砝码重 6 克。'], '天平说的是两盘总重相等，每件物体不必等重。')),
      level('一步加减方程', '➕', 'add_line add_equation', 'one_step_equations one-step-add-sub-equations-2',
        card('加法和减法互相撤销。等式两边做同一个逆运算，既保留平衡，也能留下未知数。',
          'x + a = b ⇒ x = b − a；x − a = b ⇒ x = b + a。', '解 x − 1.5 = 2',
          ['要消去减 1.5，在两边都加 1.5。', '左边合并成 x，右边为 3.5。', '回代 3.5 − 1.5 = 2，解成立。'], '只改动等式的一边会破坏原来的等量关系。')),
      level('一步乘除方程', '✖️', 'multiply_equation balance', 'linear_equations_1 one-step-mult-div-equations-2',
        card('乘法可用除以同一非零数撤销。除以一个非零数则可以用乘回这个数撤销。',
          'ax = b ⇒ x = b/a；x/a = b ⇒ x = ab（a ≠ 0）。', '解 0.25x = 6',
          ['0.25 表示四分之一。', '两边都乘 4，左边恢复为 x。', '右边为 24，回代得 0.25 × 24 = 6。'], '乘除所用的数必须非零。')),
      level('一步方程辨错', '🛠️', 'one_step_error test_equation', 'find-the-mistake-in-solving-one-step-equations',
        card('推导每一步都应保留同一组解。遇到错误答案，可以回代原式，并回看第一处破坏平衡的变形。',
          '要抵消 +a，两边同时 −a。', '检查 x + 4 = 9',
          ['有人把左边的 4 删掉，写成 x = 9。', '代回得到 9 + 4 = 13，与右边不符。', '改为两边同减 4，得到 x = 5。'], '减少一边的量时，另一边应同减。')),
      level('用一步方程建模', '🎒', 'one_step_model one_step_context',
        'translate-one-step-equations-and-solve--basic- equations-in-one-variable-1 model-with-one-step-equations-and-solve',
        card('先为所问的量设未知数，再找同一总量的两种写法。两种写法相等，便可用逆运算解出未知量。',
          '总价 = 单价 × 数量；剩余 = 原有 − 用去。', '按总价求单价',
          ['3 套同价练习纸共 15 元，设每套 x 元。', '3 套共 3x 元，因此 3x = 15。', '两边除以 3，单价为 5 元。'], '设未知数时把单位写清，以免把数量和总价颠倒。')),
      level('读与画不等式解集', '📏', 'read_inequality draw_boundary inequality_ray inequality_context',
        'graphs-of-inequalities inequality-from-graph inequalities_on_a_number_line inequalities-in-one-variable-1',
        card('数轴上一个不等式可以对应一段范围。端点的取舍由是否含等号决定，射线朝数值允许变化的一侧延伸。',
          'x ≥ a：实心端点 a，向右；x ＜ a：空心端点 a，向左。', '画“人数至少为 4”的解集',
          ['“至少”允许等于 4，写作 x ≥ 4。', '先标出 4 的实心端点，再向右画射线。', '实际人数只取射线上的整数。'], '在实际问题中还要检查数量是否必须为整数。')),
      level('两个变量之间的关系', '📊', 'dependent equation_points context_equation',
        'dependent-and-independent-variables complete-a-table-from-a-two-variable-equation match-equations-to-coordinates-on-a-line create-two-variable-equations-from-real-world-contexts',
        card('先给输入量，再求随它变化的输出量。每代入一次就得到一对数，能同时放进对应表和坐标图。',
          '总价 y = 单价 k × 数量 x。', '整理资料费对应表',
          ['每份 5 元，x 是份数，y 是费用。', 'x = 1、2、3 时，分别得到 y = 5、10、15。', '按 (x，y) 顺序记录三对坐标。'], '先指定的量是自变量，别按式子中出现的先后划分。')),
      level('BOSS 等量关', '👑', 'test_relation tape_balance_bar add_line multiply_equation read_inequality equation_points', '',
        card('先从语义确定是相等还是范围，再选方程或不等式表达。求到未知量后，回到数轴或原情境检验。',
          '至少 a ⇒ x ≥ a；恰有 a ⇒ x = a。', '准备活动物料',
          ['现有 3 盒，想凑足恰好 8 盒，设再添 x 盒。', 'x + 3 = 8，所以 x = 5。', '若改为至少 8 盒，则 x + 3 ≥ 8，因此 x ≥ 5。'], '“恰好”和“至少”对应不同的解的范围。'))
    ]),

    unit(8, 'xb4832e56:percent-rational-number-word-problems', '百分数与有理数应用', '🛒', '用有理数和百分数处理购物、费用与收支。', '交易竹坊', '账目星舱', ['折扣亭', '收支簿'], [
      ['增长量有基准', '增长率要乘原来的量才能得到增长量。求增长后的总量时，还要加上原来的量。'],
      ['折率表示实付', '打八折指按原价的 80% 付款。优惠率还可以用 1 减去折率求出。'],
      ['连续变化', '每一步都要检查百分数以哪个金额为基准。提成按实收计时，实收应在提成前计算。'],
      ['用正负记收支', '充值对应增加，消费对应减少。把一笔笔变化加到余额中，可以快速核对结果。']
    ], [
      level('折扣加价与附加费用', '🏷️', 'discount markup tax_service',
        'equivalent-expressions-with-percent-problems markup_and_commission_word_problems tax-and-tip-word-problems',
        card('费用变化取决于基准和比例。把净价格、加价额和总额分开，就能写出不同但等价的算法。',
          '按比例另加费用时：总额 = 基准金额 ×（1 + 费率）。', '核对团体预约费',
          ['基础费用 200 元，另收 5% 服务费。', '服务费是 200 × 0.05 = 10 元。', '总额为 210 元，也等于 200 × 1.05。'], '5% 对应的是附加额，105% 对应的是所有应付金额。')),
      level('折后提成与多步收支', '💳', 'commission rational_budget',
        'discount_tax_and_tip_word_problems multistep-equations-without-variables',
        card('多步问题按事件发生的顺序整理。有的步骤更改基准量，有的只是把一笔增加或减少计入余额。',
          '按实收提成：提成 = 原价 × 折率 × 提成率。', '求折后提成',
          ['羽毛球拍标价 500 元，打八折实收 400 元。', '若按实收的 5% 提成，先确定基准为 400 元。', '400 × 5% = 20 元，故提成为 20 元。'], '不能先按标价算一笔提成，再按原价金额作调整。')),
      level('BOSS 账目关', '👑', 'discount markup tax_service commission rational_budget', '',
        card('一连串运算要分清每一步的金额和方向。必要时先列出中间量，再把结果与支付或余额的范围比一比。',
          '余额 = 期初余额 + 充值 − 支出；原价 × 80% = 八折实付。', '计算充值后的购书余额',
          ['账户原有 70 元，充值 20 元后有 90 元。', '标价 50 元的书八折实付 40 元。', '付完后余额为 90 − 40 = 50 元。'], '折扣的基准是标价，不是账户里的余额。'))
    ]),
    unit(9, 'xb4832e56:proportional-relationships', '正比例关系', '📈', '用变化率、图像和方程识别并运用正比例。', '原点长坡', '正比星径', ['原点碑', '速率台'], [
      ['分数也能作单位量', '用总量除以所用时间或对应数量，即使数据是分数也成立。除以分数时，乘它的倒数。'],
      ['从表和式取系数', '从 y = kx 中直接读取 k。从数据表选择非零输入，用相应输出除以该输入。'],
      ['原点与单位点', '正比例图像是经过原点的直线。图上的 (1，k) 告诉我们每单位 x 对应 k 个单位的 y。'],
      ['用比例解实际问题', '把两次的对应量按同一个顺序相比。若单位量不变，这两个比值相等。']
    ], [
      level('分数单位量与比例表', '⏱️', 'fraction_rate k_table proportional_rule',
        'rate_problems_1 constant-of-proportionality-from-table constant-of-proportionality-from-tables writing-proportional-equations-from-tables',
        card('总量和对应数量可以含分数。用两者的商求到单位量，就可以为其他输入写出整条对应规则。',
          'k = y ÷ x（x ≠ 0）；除以 a/b 等于乘 b/a。', '求每小时的骑行路程',
          ['骑 3/4 小时走 9 千米。', '每小时走 9 ÷ (3/4) = 9 × 4/3 = 12 千米。', '匀速时，x 小时的路程为 y = 12x。'], '除法要交换除数的分子、分母。')),
      level('识别正比例关系', '🧭', 'k_graph k_equation proportional_table proportional_graph',
        'constant-of-proportionality-from-graphs constant-of-proportionality-from-equations analyzing-and-identifying-proportional-relationships-2 analyzing-and-identifying-proportional-relationships identify-proportional-relationships-from-graphs',
        card('正比例要求所有非零输入处的商都相同，且零输入对应零输出。表格算商和图像看原点是在检查同一件事。',
          'y = kx（k ≠ 0）⇒ 图像经过 (0，0)。', '检查两组费用记录',
          ['对应 1、2、3 件时，甲的费用为 4、8、12 元，乙为 5、9、13 元。', '甲的每件费用始终为 4 元；乙第一项为 5 元，第二项为 4.5 元。', '甲是正比例，乙相当于加了 1 元固定费。'], '每次增加相同金额仍需检查有无初始费用。')),
      level('解释图像并写关系式', '📍', 'proportional_point k_meaning ratio_plot_meaning proportional_rule',
        'interpreting-graphs-of-proportional-relationships writing-proportional-equations',
        card('图上任何非零输入与输出的比值都刻画同一单位量。将它写进关系式，就能推算图上未标出的点。',
          '点 (a，b) 在正比例图像上且 a ≠ 0 ⇒ k = b/a。', '由距离图像写规则',
          ['图上 (2，6) 表示走 2 分钟行进 6 百米。', '每分钟走 3 百米。', '以分钟为 x、百米为 y，关系式为 y = 3x。'], '比例系数的单位由纵轴单位除以横轴单位确定。')),
      level('正比例方程的应用', '📝', 'proportion_solve proportion_write proportion_model',
        'proportions_1 writing_proportions constructing-proportions-to-solve-application-problems',
        card('列比例时，先说清哪两个量的比固定，再用同样的比较顺序列出两次的分数。解出未知数后用单位量验证。',
          'y₁/x₁ = y₂/x₂（两个输入都不为 0）。', '按配比扩大一份饮料',
          ['每 2 杯原汁配 5 杯水，现有 6 杯原汁。', '设水用 w 杯，列 5/2 = w/6。', '原汁放大到 3 倍，水也放大到 3 倍，w = 15。'], '同一个分数里的两项要来自同一配方批次。')),
      level('BOSS 正比例关', '👑', 'fraction_rate k_graph proportional_table proportional_point proportional_rule proportion_model', '',
        card('先检验是否有固定单位量，再把正比例用表、图或关系式表示。实际问题还应说出单位量代表什么。',
          '从表取商得到 k，再用 y = kx 预测输出。', '预测匀速打印量',
          ['2 分钟印 10 张，4 分钟印 20 张，单位速度都为 5 张/分钟。', '若持续匀速且从 0 张开始，关系为 y = 5x。', '图像经过原点，6 分钟对应 (6，30)，即 30 张。'], '实际速度有变化时，不能直接沿用固定比例预测。'))
    ]),
    unit(10, 'xb4832e56:one-step-and-two-step-equations-inequalities', '两步方程与不等式', '🧩', '先化简代数式，再用逆运算求出值或范围。', '逆运回廊', '双步星站', ['同类桥', '翻向门'], [
      ['先整理再求解', '将括号展开并合并同类项，可以看出未知项和常数项。负号会作用到括号里的每一项。'],
      ['两步撤销运算', '在 ax + b 中，先撤销外层的加 b，再撤销乘 a。等式两边要实施同一操作。'],
      ['不等号何时变向', '加减同一个数保持不等号方向。乘除同一个负数会反转大小关系。'],
      ['实际可取范围', '预算、容量和人数通常给出不等式。得到解集后还要看实际量是否非负或必须为整数。']
    ], [
      level('带符号的同类项', '🧱', 'like_terms signed_like rational_like',
        'combining_like_terms_1 combining_like_terms_2 manipulating-linear-expressions-with-rational-coefficients',
        card('同类项的系数可以是负数、分数或小数。先把系数换成方便计算的形式，字母部分保持原样。',
          'ax − bx = (a − b)x。', '合并 (3/4)x − 0.5x',
          ['将 0.5 改写为 2/4。', '系数相减，3/4 − 2/4 = 1/4。', '带回字母得到 (1/4)x。'], '同类项相加减时字母的次数不变。')),
      level('负号与分配律', '🔧', 'negative_factor distribute signed_like', 'factoring_linear_binomials equiv-expressions-w-neg-and-dist',
        card('减去一个括号，可以看成乘 −1；若括号外是 −2，各项都乘 −2。反过来把相同因数提取出来仍等价。',
          '−a(b − c) = −ab + ac。', '展开 −3(x − 4)',
          ['用 −3 乘 x，得到 −3x。', '用 −3 乘 −4，得 +12。', '合起来为 −3x + 12。'], '第二项也要带符号相乘。')),
      level('建模并解释每一项', '🗺️', 'interpret_linear context_expression',
        'interpreting-expressions writing-basic-algebraic-expressions-word-problems-2',
        card('常数项可以表示起点或固定费用，系数往往表示每增加一单位带来的变化。根据单位能检验各项能否相加。',
          '总量 = 固定量 + 单位增量 × 数量。', '按页打印的费用',
          ['装订固定付 4 元，每页另收 0.5 元。', '印 x 页的按页费用是 0.5x 元。', '总价表达式为 4 + 0.5x，两个项的单位都是元。'], '只加一次的固定费用不能跟着页数相乘。')),
      level('解两步方程与辨错', '🧩', 'two_step rational_equation two_step_error',
        'linear_equations_2 two-step-equations-with-decimals-and-fractions find-the-mistake-two-step-equations',
        card('先撤销加减，便能保留一个乘除关系。若选择先乘除，两边的完整表达式都要作同样的乘除。',
          'ax + b = c ⇒ x = (c − b)/a（a ≠ 0）。', '解 0.5x + 3 = 7',
          ['两边减 3，得 0.5x = 4。', '两边乘 2，得 x = 8。', '回代 0.5 × 8 + 3 = 7。'], '先同乘 2 时，等号左边的常数项也要乘 2。')),
      level('用两步方程解应用题', '🎨', 'two_step_context interpret_linear',
        'interpret-two-step-equation-word-problems linear-equation-world-problems-2',
        card('设所问的数量为未知数，分开固定量与随未知数变化的量。写出总量等式，再用逆运算反求输入。',
          '固定费 + 单价 × 数量 = 总价。', '求画室绘画时长',
          ['入场固定费 6 元，每小时 4 元，共付 22 元。', '设画了 x 小时，有 6 + 4x = 22。', '先减 6 得 4x = 16，再除以 4 得 x = 4 小时。'], '总价必须先扣固定费用才可除以每小时费用。')),
      level('检验并解一步不等式', '📏', 'test_inequality negative_inequality',
        'testing-solutions-of-inequalities one_step_inequalities',
        card('不等式的解可以有很多个，代入时只需看大小关系是否成立。解不等式时，同除负数必须反转不等号。',
          '若 a ＜ 0，ax ＜ b ⇒ x ＞ b/a。', '解 −3x ＜ −12',
          ['两边除以 −3，边界值为 4。', '涉及负数除法，方向改为 x ＞ 4。', '试代 x = 5，−15 确实小于 −12。'], '用边界两侧各代入一个数，可以检查方向。')),
      level('两步不等式与范围', '🚪', 'two_step_ineq budget_inequality model_inequality_line',
        'solving-2-step-inequalities interpretting-solving-linear-inequalities',
        card('先用加减去掉常数，再用乘除使未知数系数变为 1。把解集转回实际问题时，要结合允许的取值。',
          '花费 ≤ 预算；本数取非负整数。', '求预算内的最多册数',
          ['预算 18 元，固定配送费 2 元，书每册 5 元。', '设买 x 册，得 2 + 5x ≤ 18，即 x ≤ 3.2。', '最大的合适整数是 3，因此最多买 3 册。'], '求最多册数时，不能把 3.2 四舍五入后无条件套用到其他题。')),
      level('BOSS 方程不等式关', '👑', 'rational_like interpret_linear two_step_error two_step_context negative_inequality two_step_ineq', '',
        card('先看目标是一个数还是一段范围，检查运算有没有改变大小方向。最后用选定的值代入原条件。',
          '同加减保持关系；同除以负数时，不等号变向。', '求水量足够的时间范围',
          ['桶里有 20 升水，每分钟流出 3 升，要求至少剩 8 升。', '列出 20 − 3x ≥ 8，化为 −3x ≥ −12。', '除以 −3 得 x ≤ 4；再结合时间非负，取 0 ≤ x ≤ 4。'], '保留临界时刻 4 分钟，因为此时恰好还有 8 升。'))
    ]),

    unit(11, 'pre-algebra-exponents-radicals', '幂、根式与科学记数法', '🔬', '用幂和根式处理重复因数，用科学记数法处理尺度。', '根幂石峰', '数量星海', ['开方泉', '十幂塔'], [
      ['乘方和开方', '开平方与平方、开立方与立方分别相关。非负数的算术平方根固定取非负值，立方根保留被开方数的符号。'],
      ['比较指数', '同底数幂相乘合并因数，指数相加。幂的乘方相当于多组相同因数合并，指数相乘。'],
      ['非正指数', '非零底数的零次幂是 1。负整数指数幂用对应正指数幂的倒数来定义。'],
      ['科学记数法', '正数可以写成 a × 10 的整数次幂，其中 1 ≤ a ＜ 10。相加减时应先统一十的幂。']
    ], [
      level('指数的含义和代入', '🔋', 'power_value power_meaning evaluate_power',
        'positive_and_zero_exponents exponents exponents-in-expressions',
        card('底数决定重复的因数，指数决定有几个。含字母的幂先换入底数，再按指数计算。',
          'a<sup>2</sup> = a × a；a<sup>0</sup> = 1（a ≠ 0）。', '当 x = 3 时求 x² + x',
          ['把 x² 中的底数和后面的 x 都换成 3。', '先算 3² = 3 × 3 = 9。', '再加上 3，总和为 12。'], 'x² 和 2x 表示不同的运算。')),
      level('平方根与立方根', '🌱', 'root_square root_cube root_geometry',
        'square_roots cube_roots more-square-and-cube-root-problems',
        card('求根是反过来寻找能产生给定幂的数。平方会丢失原数的符号，而立方能区分正负。',
          '√a ≥ 0（a ≥ 0）；若 b³ = a，则 ∛a = b。', '比较 49 的平方根和 −27 的立方根',
          ['7² = (−7)² = 49，所以 49 有两个平方根。', '非负的一个是 7，因此 √49 = 7。', '(−3)³ = −27，立方根唯一，为 −3。'], '正数的两个平方根与根号 √ 表示的一个数要分清。')),
      level('分数小数开方与方程', '🧮', 'root_fraction root_equation',
        'equations-w-square-and-cube-roots roots-of-decimals-and-fractions equations-with-square-roots---cube-roots--decimals---fractions',
        card('分数或小数开方也能用反向乘方验证。对于根式等式，把两边作相应的乘方，可以反求被开方数。',
          '若 √x = a 且 a ≥ 0，则 x = a²；若 ∛x = b，则 x = b³。', '解 √x = 0.4',
          ['0.4 非负，符合算术平方根的取值范围。', '两边平方，x = 0.4 × 0.4 = 0.16。', '√0.16 = 0.4，回代成立。'], '等号右边若为负数，实数范围内的算术平方根无法等于它。')),
      level('幂的运算法则', '⚙️', 'power_laws power_of_power product_quotient_power',
        'multiply-powers powers-of-powers divide-powers powers-of-products-and-quotients',
        card('把幂理解成几组相同因数，就能判断指数该相加、相减还是相乘。乘积的幂还可重新按底数分组。',
          '同底数乘除时指数相加减；(a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup>。', '化简 (x²)³ ÷ x⁴（x ≠ 0）',
          ['分子由三组 x² 相乘，共六个 x。', '除以 x⁴，约掉四个因数 x。', '剩两个 x，结果是 x²。'], '同底数相加不使用相乘的指数法则。')),
      level('负指数与小数尺度', '🔬', 'negative_power scientific_small',
        'exponents_2', card('要让同底数幂的乘法规则延伸到负指数，负指数幂必须与对应的正指数幂相乘得 1。十的负次幂尤其适合写很小的量。',
          'a<sup>−n</sup> = 1/a<sup>n</sup>（a ≠ 0）。', '求 10 的 −3 次幂',
          ['10 的 3 次幂为 1000。', '乘上 10 的 −3 次幂应得到 10 的 0 次幂，也就是 1。', '所以所求为 1/1000 = 0.001。'], '负指数表示取倒数，幂的值可以为正。')),
      level('科学记数法与数量级', '🌌', 'scientific_write scientific_small magnitude',
        'scientific_notation orders-of-magnitude',
        card('科学记数法用一个介于 1（含）和 10（不含）之间的数乘十的幂。十的幂记录了首因数到原数的放缩尺度。',
          'a × 10<sup>n</sup>，1 ≤ a ＜ 10，n 是整数。', '写出 42 000 并比较尺度',
          ['小数点左移 4 位，得到 4.2。', '为还原数值，要乘 10 的 4 次幂。', '10 的 4 次幂除以 10 的 2 次幂，等于 10 的 2 次幂。'], '42 × 10³ 数值相等，首因数需要进一步规范化。')),
      level('科学记数法四则运算', '🧩', 'scientific_product scientific_sum',
        'multiplying_and_dividing_scientific_notation adding-and-subtracting-in-scientific-notation',
        card('相乘时可以分别乘首因数与十的幂，再把结果化为规范形式。相加减时，先统一尺度再合并首因数。',
          'a × 10<sup>n</sup> + b × 10<sup>n</sup> = (a + b) × 10<sup>n</sup>。', '求 2 × 10³ + 3 × 10²',
          ['把第二项改写成 0.3 × 10³。', '同尺度下系数相加：2 + 0.3 = 2.3。', '结果是 2.3 × 10³。'], '加减时不相加指数。')),
      level('BOSS 根幂关', '👑', 'root_cube root_equation power_laws negative_power scientific_write scientific_sum', '',
        card('先辨别是在求原数、求幂还是换尺度。能用逆运算把结果代回时，就用代回检验符号、大小与指数。',
          '∛(a³) = a；10<sup>−n</sup> = 1/10<sup>n</sup>。', '把 ∛0.000008 写成科学记数法',
          ['被开方数可写成 8 × 10 的 −6 次幂。', '8 = 2³，10 的 −6 次幂是 10 的 −2 次幂的立方。', '所以根为 2 × 10 的 −2 次幂，立方可还原。'], '立方开方涉及指数除以 3，须先把量整理成合适的立方形式。'))
    ]),
    unit(12, 'xb4832e56:multi-step-equations', '多步方程', '🧩', '处理两边含未知数、括号和特殊解的方程。', '归项山门', '方程星垒', ['消项台', '验解井'], [
      ['未知项集中', '两边都减去同一个未知项可以清掉一边。注意两边的变化要写全。'],
      ['先去括号', '用分配律展开每一个括号，有公分母时也可先同乘去分母。整理后再合并同类项。'],
      ['解的三种情况', '化为 ax = b 且 a 非零时有唯一解。若 x 项全消失，剩余等式为真则每个实数都行，为假则无解。'],
      ['连续整数设元', '相邻整数相差 1。选其中一个作未知数，其他数用它加减整数表示。']
    ], [
      level('两边都有未知数', '⚖️', 'both_sides both_rational', 'linear_equations_3 variables-on-both-sides-rational',
        card('两边出现同一未知数时，把其中一边的未知项从两边同时减去。系数有分数或小数时可先统一表示。',
          'ax = bx + c ⇒ (a − b)x = c。', '解 0.8x = 0.3x + 5',
          ['从两边同时减 0.3x。', '左边合并得到 0.5x，右边剩 5。', '两边乘 2，得 x = 10。'], '若 a = b，整理后应判断恒成立还是矛盾。')),
      level('带括号的多步方程', '📦', 'bracket_equation bracket_rational', 'multistep_equations_with_distribution multi-step-equations-rational',
        card('括号中的和是整体。展开时把外面的因数乘给每一项，之后才按含 x 的项与常数项整理。',
          'a(bx + c) = abx + ac。', '解 2(x + 4) = x + 13',
          ['左边展开为 2x + 8。', '两边减去 x，再减去 8，得到 x = 5。', '代回等式，两边都等于 18。'], '乘到 x 项时，也要乘括号内的常数项。')),
      level('判断方程解的个数', '🔎', 'solution_count complete_identity', 'solutions-to-linear-equations complete-equations-according-to-solutions',
        card('整理后若仍有未知项且系数非零，就能解出一个值。未知项抵消时，看剩余数字的等式是否为真。',
          '0 = 0 ⇒ 任意实数都是解；0 = c 且 c ≠ 0 ⇒ 无解。', '求让 3(x + 2) = 3x + k 恒成立的 k',
          ['展开为 3x + 6 = 3x + k。', '两边减 3x，剩 6 = k。', '令 k = 6，则任意实数 x 都让原式成立。'], '未知项消失时，避免把剩余常数误写成 x 的值。')),
      level('连续整数的和', '🔢', 'consecutive consecutive_model', 'integer_sums',
        card('连续整数可以用一个未知数和相邻的偏移量表示。求和后得到一个一元一次方程。',
          '三个连续整数 x、x + 1、x + 2 的和是 3x + 3。', '三个连续整数和为 21',
          ['设最小数为 x，列 3x + 3 = 21。', '减 3 再除以 3，得 x = 6。', '这三个数为 6、7、8，相加确为 21。'], '若题意是连续偶数，相邻两项相差 2。')),
      level('BOSS 多步方程关', '👑', 'both_sides both_rational bracket_equation solution_count complete_identity consecutive', '',
        card('先展开、再归并、最后判断方程剩下的形式。能求唯一解就回代，未知项抵消则说明解的个数。',
          '整理为 ax = b：a ≠ 0 时解为 b/a；a = 0 时检查 b。', '解 2(x + 3) = 5x − 3',
          ['展开成 2x + 6 = 5x − 3。', '两边减 2x，再加 3，得到 9 = 3x。', '得 x = 3，回代两边都等于 12。'], '计算移项时，可以明确写出两边做的同一操作。'))
    ]),
    unit(13, 'xb4832e56:two-variable-equations', '二元一次方程与直线', '📐', '把解写成坐标，用斜率和截距理解直线。', '坐标长廊', '直线星轨', ['截距门', '斜率尺'], [
      ['一对数是一组解', '把一对数按 (x，y) 代入，等式成立就是这个二元方程的一组解。所有这样的点组成方程的图像。'],
      ['两个截距', '与 x 轴交点的纵坐标为零，与 y 轴交点的横坐标为零。求截距就是令另一个坐标等于零。'],
      ['斜率是变化率', '选不同横坐标的两点，纵向改变量除以横向改变量得到斜率。两个差的顺序必须一致。'],
      ['斜截式', '斜截式 y = kx + b 中 k 是斜率，b 是纵截距。由斜率和截距可以确定一条非竖直直线。']
    ], [
      level('比较与绘制正比例', '📍', 'k_compare proportional_point', 'comparing-proportional-relationships graphing-proportional-relationships',
        card('正比例图像由原点和另一个点确定。比例系数越大，横坐标增加同样多时对应的纵坐标改变量越大。',
          'y = kx；原点与 (1，k) 确定正比例直线。', '比较 y = 2x 与 y = 3x',
          ['在横坐标 1 处分别取得纵坐标 2 和 3。', '两线都从原点起，因此分别连 (0，0) 与这两个点。', '每向右 1 格，第二条线比第一条多上升 1 格。'], '比较变化率时，要用相同的横向改变量。')),
      level('二元方程的解与点', '🧭', 'test_pair line_solution_point', 'plugging_in_values graphing-solutions-to-two-variable-linear-equations',
        card('一个二元方程可以有多组解。每个满足等式的数对是图上的一个点；指定其中一个坐标，就可用方程求另一个。',
          '点 (x₀，y₀) 属于方程图像 ⇔ 将 x₀、y₀ 代入后等式成立。', '在 x + 2y = 7 上找 x = 3 的点',
          ['代入得到 3 + 2y = 7。', '两边减 3 再除以 2，得 y = 2。', '标出 (3，2)，代回可得 7。'], '横纵坐标的顺序由变量决定。')),
      level('看图或计算截距', '📏', 'read_intercepts calculate_intercept', 'linear-function-intercepts solving_for_the_x-intercept',
        card('坐标轴交点有一个坐标为零。因此可由图直接读，也可把零代入方程求另一个坐标。',
          'x 轴交点 (a，0)；y 轴交点 (0，b)。', '求 2x + y = 6 的截距',
          ['令 y = 0，得 x = 3，横轴交点 (3，0)。', '令 x = 0，得 y = 6，纵轴交点 (0，6)。', '把两点代入原方程，两组都使左边为 6。'], '横截距是交点的横坐标，纵截距是交点的纵坐标。')),
      level('用图、点或方程求斜率', '📐', 'slope_graph slope_points standard_slope',
        'slope-from-a-graph slope-from-two-points slope-from-an-equation-in-standard-form',
        card('斜率刻画向右移动时高度如何变化。可以在图上数格、从坐标求差，或把方程整理到能读出斜率的形式。',
          'k = (y₂ − y₁)/(x₂ − x₁)，x₂ ≠ x₁。', '求过 (1，3) 和 (3，2) 的斜率',
          ['横向从 1 到 3，增加 2。', '纵向从 3 到 2，减少 1，改变量 −1。', '所以斜率为 −1/2。'], '垂直直线上的两点横坐标相同，不能用零作分母。')),
      level('从斜截式读图与标点', '📍', 'slope_intercept graph_line_point',
        'slope-from-an-equation-in-slope-intercept-form graph-from-slope-intercept-equation',
        card('从斜截式读出起点 (0，b)，再按斜率选择一个横向改变量。由该改变量算出新点的纵向改变量。',
          'y = kx + b；纵向改变量 = k × 横向改变量。', '画 y = −2x + 3',
          ['先标纵截距点 (0，3)。', '向右 1 格时向下 2 格，到达 (1，1)。', '过这两点画直线。'], 'b 只用于确定起点，计算纵向改变量时不要再次加 b。')),
      level('从图和两点写斜截式', '📝', 'line_equation_graph line_equation_points',
        'slope-intercept-equation-from-graph slope-intercept-equation-from-two-points',
        card('图上若能读到纵轴交点，就直接找到截距。否则先从两点计算斜率，再用任一点代回求截距。',
          'b = y₁ − kx₁。', '过 (1，4) 与 (3，8) 的直线',
          ['纵向变化 4，横向变化 2，所以 k = 2。', '代入点 (1，4)，有 4 = 2 × 1 + b，得 b = 2。', '关系式为 y = 2x + 2，代入第二点验证。'], '两点相减得到斜率，不能直接得到纵截距。')),
      level('BOSS 直线关', '👑', 'proportional_point test_pair read_intercepts slope_graph graph_line_point line_equation_points', '',
        card('处理直线先选择两种容易读出的信息，再在图、点和方程之间转换。可用剩余的已知点核对方程。',
          'y = kx + b；若 k ≠ 0，横截距是 −b/k。', '从图上两点确定直线',
          ['图已有 (0，4) 和 (2，0)，纵截距为 4。', '斜率为 (0 − 4) ÷ 2 = −2。', '写出 y = −2x + 4，令 y = 0 可验证横截距是 2。'], '向右走而纵坐标下降，对应负斜率。'))
    ]),

    unit(14, 'xb4832e56:functions-and-linear-models', '函数与线性模型', '📈', '理解输入输出，并用图像比较模型的变化。', '映射云阁', '函数星图', ['输入门', '模型台'], [
      ['每个输入只有一个输出', '函数规则为定义域中的每个输入指定唯一输出。多个不同输入可以有同一个输出。'],
      ['从图读函数值', '找到输入对应的横坐标，竖直走到图像。交点的纵坐标就是函数值。'],
      ['初始量与变化率', '在线性模型中，纵截距是初始值，斜率是每单位输入的输出改变量。根据情境写明单位。'],
      ['看图比较快慢', '比较相同横向间隔下的纵向变化。变化率恒定对应直线，分段快慢不同时要分别解释。']
    ], [
      level('用规则或图求函数值', '🎯', 'function_value function_graph function_rule',
        'evaluate-functions evaluate-functions-from-graph function-rules-from-equations',
        card('函数值是指定输入对应的输出。给出公式就代入，给出图像就按先横后纵的顺序读取。',
          'f(a) 表示 x = a 的输出；图上对应 (a，f(a))。', '用关系 2y = 6x + 4 求 f(2)',
          ['两边除以 2，得到 f(x) = 3x + 2。', '代入 2，f(2) = 3 × 2 + 2 = 8。', '相应点为 (2，8)，横坐标为输入，纵坐标为输出。'], 'f(2) 表示代入，括号前的 f 是函数名称。')),
      level('读懂线性实际模型', '💧', 'linear_context_graph linear_model context_equation',
        'interpreting-linear-graphs linear-equations-word-problems constructing-and-interpreting-linear-functions',
        card('实际量的起点和每单位时间的增减可转成截距与斜率。先从文字或图像确定这两项，再推算特定时刻。',
          '剩余量 = 初始量 − 每单位减少量 × 时间。', '解释水桶的排水式 y = 12 − 3x',
          ['x 用分钟计，y 用升计，起初有 12 升。', '斜率 −3 表示每过 1 分钟少 3 升。', '4 分钟时水量变为 0，模型到排空时结束。'], '实际水量不会是负数，要给模型合适的使用范围。')),
      level('比较初值和变化率', '⚖️', 'compare_linear k_compare',
        'compare-linear-functions-8th comparing-features-of-functions-1',
        card('表格、图像和式子经常同时出现。同一种特征应按同样方式比较，初值看零输入，变化率看平均每单位的变化。',
          '初值 = f(0)；线性变化率 = 输出差 ÷ 输入差。', '比较两个场地的计费',
          ['甲：y = 4 + 3x，所以固定费 4 元，每小时另付 3 元。', '乙从表中读到 0 小时 2 元，2 小时 10 元，每小时多 4 元。', '甲固定费较高，乙每小时费率较高。'], '一个方案有较高初值，并不保证所有时长的收费都较高。')),
      level('写模型并标实际点', '📍', 'model_point context_equation',
        'graphing-linear-functions-word-problems writing-linear-functions-word-problems',
        card('用文字确定初始值和每单位变化量后，可以写成线性关系。选取情境允许的输入值算出坐标，再标点。',
          '总费用 y = 固定费 b + 每小时费用 k × 时长 x。', '给器材租赁作图',
          ['固定费 2 元，每小时 2 元，写 y = 2 + 2x。', '0 小时与 2 小时分别对应 2 元和 6 元。', '标 (0，2)、(2，6)，若按连续时间计费，连出从零时刻向右的图像。'], '横轴、纵轴要各写明对应的实际量。')),
      level('判断对应是否为函数', '🔎', 'function_table_test vertical_test', 'recognizing_functions recog-func-2',
        card('判断函数的关键是同一个输入不能对应两个不同输出。表格可检查重复的输入，图像可用竖线检验。',
          '若某条竖线与图像有两个不同交点，则该图像不能表示 y 是 x 的函数。', '判断三组记录',
          ['记录为 (1，2)、(1，3)、(2，3)。', '同一个横坐标 1 与两个纵坐标 2、3 对应。', '图上 x = 1 的竖线会同时穿过两点，因此不是函数。'], '输出重复是允许的，例如 (1，2)、(2，2)。')),
      level('线性与非线性变化', '📉', 'nonlinear nonlinear_graph',
        'linear-non-linear-functions interpreting-graphs-of-linear-and-nonlinear-functions',
        card('线性模型在相同输入间隔内的输出变化量相同。折线不同段的斜率可能不同，可分别解释每段的快慢。',
          '平均变化率 = 纵坐标差 ÷ 横坐标差。', '比较两段骑行的平均速度',
          ['前 2 分钟从 0 到 1 百米，后 2 分钟从 1 到 3 百米。', '两段速度分别为 0.5 与 1 百米/分钟。', '后段较快，整个过程不能用同一个恒定速度准确描述。'], '时间间隔不同时，少走的路程也可能对应更快的速度。')),
      level('BOSS 函数模型关', '👑', 'function_graph linear_model compare_linear model_point vertical_test nonlinear_graph', '',
        card('先确认输入与输出，再根据问题选初值、变化率或某个函数值。模型来自实际情境时，还应检验输入范围。',
          '有固定变化率时 y = kx + b；使用模型前先确认 x 的允许范围。', '分析匀速注水',
          ['起初有 2 升，每分钟加 1 升，所以 y = x + 2。', '3 分钟后有 5 升，对应点 (3，5)。', '桶容量若为 6 升，最多注水 4 分钟，再向右延长原直线已超出实际范围。'], '斜率描述增量，纵坐标描述该时刻的总量。'))
    ]),
    unit(15, 'xb4832e56:systems-of-equations', '二元一次方程组', '🧭', '用检验、作图与代入法找两条方程的公共解。', '双线交亭', '交点星门', ['交会台', '代入桥'], [
      ['公共解', '方程组要求同一对数同时满足所有等式。检验时要把这对数代入每一个原方程。'],
      ['图像交点', '一条直线的每个点都满足那条直线的方程。两直线的交点坐标同时满足两个方程。'],
      ['解的个数', '两直线相交时有一组解，平行且不重合时无解。若两直线重合，则有无数组解。'],
      ['代入消去一个未知数', '先用一个变量表示另一个，再把整个表达式代入另一方程。解出一个变量后代回，求出另一个。']
    ], [
      level('检验方程组的公共解', '🔍', 'system_check system_failure',
        'verifying-solutions-to-systems-of-equations',
        card('二元方程组要求同一对数满足两条等量关系。只通过第一条的检验，还需要继续检验第二条。',
          '(a，b) 是公共解 ⇔ 代入每一个方程都成立。', '检验 (2，4)',
          ['第一式 x + y = 6，代入得 2 + 4 = 6。', '第二式 y − x = 2，代入得 4 − 2 = 2。', '两个等式都成立，所以 (2，4) 是方程组的一组解。'], '交换两坐标可能仍满足求和的方程，但不一定满足求差的方程。')),
      level('用作图法找交点', '📍', 'system_intersection system_graph_choice system_plot',
        'graphing_systems_of_equations',
        card('每条直线表示一条方程的全部解。两条线的公共点正好代表同时成立的数对。',
          '交点 (x，y) = 方程组的一组解；平行且不重合时无解。', '找 y = x + 1 与 y = 3 − x 的交点',
          ['第一条线可用 (0，1)、(1，2) 画出。', '第二条线可用 (0，3)、(3，0) 画出。', '图上两线交于 (1，2)，两条原方程代入均成立。'], '读图可能受网格精度限制，必要时用代入法求精确值。')),
      level('代入法解方程组', '🧩', 'substitution substitution_expression', 'systems_of_equations_with_substitution',
        card('若一式已把一个未知数单独写出，就用它右边的整个式子替换另一式中对应的字母。这样能把二元问题化为一元问题。',
          '若 y = A(x)，则 x + y = B 可改写为 x + A(x) = B。', '解 y = x + 4，x + y = 10',
          ['用 x + 4 替换第二式的 y，得 x + (x + 4) = 10。', '得 2x = 6，因此 x = 3。', '代回 y = x + 4，得 y = 7；再代入两式检验。'], '求出 x 后还要算 y，答案写成有序数对。')),
      level('BOSS 方程组关', '👑', 'system_check system_failure system_intersection system_plot substitution substitution_expression', '',
        card('两条关系都要记下来。若一式已经给出替换规则，用代入法求精确值，再用图像或代回验证公共解。',
          '两线交点的横、纵坐标同时满足两式。', '求两种物品的数量',
          ['两种物品共 9 件，第二种比第一种多 3 件，设数量为 x、y。', '写 x + y = 9、y = x + 3，代入得 2x + 3 = 9。', '得 x = 3、y = 6，合计 9 且相差 3。'], '公共解需要同时通过总数与差的检验。'))
    ])
  ];

  global.MathContent.register('prealg', {
    id: 'prealg',
    slug: 'pre-algebra',
    title: '初级代数',
    order: 10,
    khanRef: '可汗中文版 · 初级代数',
    khanUrl: 'https://zh.khanacademy.org/math/pre-algebra',
    realm: { ascend: '代数书山', galaxy: '代数星域' },
    units: units,
    skills: skills
  });
})(window);
