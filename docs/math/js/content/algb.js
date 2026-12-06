/* 数学冒险课程内容：代数基础。依可汗中文版八个单元编排，使用原创讲解与参数化练习。 */
(function (global) {
  'use strict';

  var skills = {};

  function skill(name, title, make) {
    var id = 'algb_' + name;
    skills[id] = { title: title, make: function (h) { return make(h, id); } };
  }

  function opts(hint, explanationHtml, visualHtml) {
    return { hint: hint, explanationHtml: explanationHtml, visualHtml: visualHtml || '' };
  }

  function number(h, id, prompt, answer, o) {
    o.numericValue = answer;
    return h.keypad(id, prompt, answer, o);
  }

  function choice(h, id, prompt, answer, wrong, o) {
    o.optionLimit = wrong.length + 1;
    return h.choice(id, prompt, answer, wrong, o);
  }

  function steps(h, id, prompt, ordered, wrong, o) {
    var chips = ordered.concat(wrong).map(function (label, i) {
      return { id: 's' + i, labelHtml: h.fmt(label) };
    });
    var q = h.steps(id, prompt, chips, ordered.map(function (_, i) { return 's' + i; }), o.explanationHtml, o.visualHtml);
    q.hint = o.hint;
    return q;
  }

  function gcd(a, b) {
    a = Math.abs(a);
    while (b) {
      var r = a % b;
      a = b;
      b = r;
    }
    return a;
  }

  function fraction(a, b) {
    var d = gcd(a, b);
    return b / d === 1 ? String(a / d) : a / d + '/' + b / d;
  }

  function fractionAnswer(h, id, prompt, a, b, o) {
    var d = gcd(a, b);
    return b / d === 1 ? number(h, id, prompt, a / d, o) : h.frac(id, prompt, a / d, b / d, o);
  }

  function sign(n) {
    return n < 0 ? ' − ' + Math.abs(n) : ' + ' + n;
  }

  function term(n, v) {
    return n === 1 ? v : n === -1 ? '−' + v : n + v;
  }

  function line(m, b) {
    return term(m, 'x') + (b ? sign(b) : '');
  }

  function poly(a, b, c) {
    var s = term(a, 'x²');
    if (b) s += (b < 0 ? ' − ' : ' + ') + term(Math.abs(b), 'x');
    return s + (c ? sign(c) : '');
  }

  function point(x, y) {
    return '(' + x + '，' + y + ')';
  }

  function power(a, n) {
    return a + '<sup>' + (n < 0 ? '−' + Math.abs(n) : n) + '</sup>';
  }

  function root(n) {
    return '√(' + n + ')';
  }

  function signedSmall(h, id) {
    return h.pick([-1, 1]) * h.int(id, 1, 5);
  }

  // 数与运算
  skill('locate', '在数轴上定位整数', function (h, id) {
    var a = signedSmall(h, id);
    var direction = a < 0 ? '左' : '右';
    return h.numLine(id, '标出整数 ' + a + ' 所在的位置。', a, 0,
      '从 0 向' + direction + '走 ' + Math.abs(a) + ' 格，每格表示 1，到达 ' + a + '。',
      '先看符号定方向，再看数字离 0 有几格。');
  });

  skill('add_signed', '有理数加法', function (h, id) {
    var a = h.int(id, 2, 16), b = a + h.int(id + 'b', 1, 7);
    return number(h, id, '求 (−' + b + ') + ' + a + '。', a - b,
      opts('两个加数的符号相反，先比较它们离 0 的距离。', '负数的绝对值较大，结果为负数。用 ' + b + ' − ' + a + ' 得到距离 ' + (b - a) + '，所以和是 ' + (a - b) + '。'));
  });

  skill('subtract_signed', '减去负数', function (h, id) {
    var a = h.int(id, 2, 13), b = h.int(id + 'b', 1, 8);
    return number(h, id, '冷柜从 −' + a + ' ℃ 变为 −' + b + ' ℃。温度变化量为 (−' + b + ') − (−' + a + ')，求这个算式的值。', a - b,
      opts('温度变化量用末温减初温。减去负数等于加上它的相反数。', '把减数 −' + a + ' 换成它的相反数 ' + a + ' 并改做加法，得到 (−' + b + ') + ' + a + ' = ' + (a - b) + '。'));
  });

  skill('multiply_signed', '负数乘法的符号', function (h, id) {
    var a = h.int(id, 2, 12), b = h.int(id + 'b', 2, 7), p = a * b;
    return h.match(id, '两式都含因数 −' + a + '，把乘法算式与各自的积配对。', [['(−' + a + ') × ' + b, -p], ['(−' + a + ') × (−' + b + ')', p]],
      opts('两式的绝对值相同，只需比较负因数的个数。', '绝对值相乘都是 ' + p + '。异号相乘得 −' + p + '，两个负数相乘得 ' + p + '。'));
  });

  skill('divide_signed', '负数除法的符号', function (h, id) {
    var a = h.int(id, 2, 13), b = h.int(id + 'b', 2, 8), p = a * b;
    return h.multi(id, '选出商等于 ' + a + ' 的所有算式。', ['(−' + p + ') ÷ (−' + b + ')', p + ' ÷ ' + b],
      ['(−' + p + ') ÷ ' + b, p + ' ÷ (−' + b + ')'],
      opts('除数和被除数同号时，商的符号是什么？', '四式的商的绝对值均为 ' + p + ' ÷ ' + b + ' = ' + a + '。只有同为负数、同为正数的两式商为正。'));
  });

  skill('abs', '求绝对值', function (h, id) {
    var a = h.int(id, 2, 24);
    return number(h, id, '求 |−' + a + '|。', a,
      opts('绝对值是点到原点的距离。', '−' + a + ' 在 0 左边 ' + a + ' 个单位。距离取非负值，所以 |−' + a + '| = ' + a + '。'));
  });

  skill('abs_context', '用绝对值表示差距', function (h, id) {
    var a = h.int(id, 2, 18);
    return choice(h, id, '以目标圈数为 0，少跑记负。小宇的记录为 −' + a + ' 圈，|−' + a + '| 表示什么？',
      '实际圈数与目标相差 ' + a + ' 圈', ['实际圈数为 ' + a + ' 圈', '目标圈数为 ' + a + ' 圈'],
      opts('想一想 0 是目标还是实际跑过的圈数。', '−' + a + ' 记录的是带方向的差值。绝对值去掉方向，保留距离，所以实际圈数与目标相差 ' + a + ' 圈。'));
  });

  skill('zero_power', '正整数指数与零指数', function (h, id) {
    var a = h.int(id, 2, 16);
    return h.match(id, '以 ' + a + ' 为底数，把幂与数值配对。', [[a + '⁰', 1], [a + '¹', a], [a + '²', a * a]],
      opts('比较指数为 0、1、2 时分别留下几个底数因子。', a + '² = ' + a + ' × ' + a + '。指数每减 1，结果除以 ' + a + '，依次得到 ' + a + ' 和 1。'));
  });

  skill('power_value', '把幂写成连乘', function (h, id) {
    var a = h.int(id, 2, 10), n = h.int(id + 'n', 2, 3);
    return number(h, id, '求 ' + power(a, n) + '。', Math.pow(a, n),
      opts('指数表示相同因子的个数。', power(a, n) + ' 表示 ' + (n === 2 ? a + ' × ' + a : a + ' × ' + a + ' × ' + a) + '，结果为 ' + Math.pow(a, n) + '。'));
  });

  skill('power_substitute', '含乘方的代数式求值', function (h, id) {
    var a = h.int(id, 2, 10), b = h.int(id + 'b', 1, 6);
    return number(h, id, '当 x = −' + a + ' 时，求 x² − ' + b + '。', a * a - b,
      opts('把负数连同括号一起代入，然后先算平方。', 'x² = (−' + a + ') × (−' + a + ') = ' + a * a + '，再减 ' + b + ' 得 ' + (a * a - b) + '。'));
  });

  skill('square_root', '求算术平方根', function (h, id) {
    var a = h.int(id, 2, 18);
    return number(h, id, '求 ' + root(a * a) + '。', a,
      opts('找平方等于被开方数的非负数。', a + '² = ' + a * a + ' 且 ' + a + ' 为正，所以 ' + root(a * a) + ' = ' + a + '。'));
  });

  skill('simplify_root', '化简二次根式', function (h, id) {
    var a = h.int(id, 2, 10), b = h.pick([2, 3, 5, 7]);
    return choice(h, id, '化简 ' + root(a * a * b) + '。', a + root(b), [a * a + root(b), b + root(a), a + root(b + 1)].filter(function (s) { return s !== a + root(b); }),
      opts('把被开方数拆成完全平方数乘以另一个数。', a * a * b + ' = ' + a * a + ' × ' + b + '。前一个因子开方得 ' + a + '，' + b + ' 没有大于 1 的平方因子，留在根号内。'));
  });

  skill('multiply_root', '含变量的二次根式相乘', function (h, id) {
    var a = h.int(id, 2, 12), b = h.pick([2, 3, 5, 7]);
    return choice(h, id, '已知 x ≥ 0，化简 ' + root(b + 'x') + ' × ' + root(a * a * b + 'x') + '。',
      a * b + 'x', [a + 'x', a * a * b + 'x', a * b + 'x²'],
      opts('先合成一个根号，再观察整个被开方数是谁的平方。', '根号内相乘得 (' + a * b + 'x)²。因为 x ≥ 0，' + a * b + 'x 非负，开方得到 ' + a * b + 'x。'));
  });

  skill('operations', '给混合运算排序', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return h.sort(id, '按计算 ' + a + ' + 2 × (' + b + ' + 1)² 的先后顺序排列。', ['算括号中的加法', '算括号外的平方', '把平方结果乘 2', '加上最左边的数'],
      opts('观察括号、幂和乘号的层次。', '括号先得 ' + (b + 1) + '，平方得 ' + Math.pow(b + 1, 2) + '，再乘 2，最后加 ' + a + ' 得 ' + (a + 2 * Math.pow(b + 1, 2)) + '。'));
  });

  skill('operations_signed', '含负数的递等运算', function (h, id) {
    var a = h.int(id, 2, 12), b = h.int(id + 'b', 2, 6);
    return number(h, id, '求 (−' + a + ') × ' + b + ' − (−' + (a + 1) + ')。', a + 1 - a * b,
      opts('先乘，再把减去负数改成加上正数。', '乘积为 −' + a * b + '，减去 −' + (a + 1) + ' 就加上 ' + (a + 1) + '，结果为 ' + (a + 1 - a * b) + '。'));
  });

  skill('fraction_add', '异分母分数加减', function (h, id) {
    var b = h.int(id, 3, 16);
    return fractionAnswer(h, id, '用最简结果填写 ' + h.fmt('1/' + b + ' − 1/' + (2 * b)) + '。', 1, 2 * b,
      opts('第二个分母是第一个的两倍，可直接用它作公分母。', h.fmt('1/' + b + ' = 2/' + (2 * b)) + '，减去同分母分数后分子为 2 − 1 = 1。'));
  });

  skill('fraction_multiply', '有理数的分数乘法', function (h, id) {
    var a = h.int(id, 2, 16);
    return fractionAnswer(h, id, '求 ' + h.fmt('(−2/' + a + ') × ' + a + '/' + (a + 1)) + ' 的最简结果。', -2, a + 1,
      opts('先判定符号，再把一上一下同为 ' + a + ' 的因数约掉。', '负数乘正数为负。分子分母同时约去 ' + a + ' 后，得到 ' + h.fmt(fraction(-2, a + 1)) + '。'));
  });

  skill('fraction_divide', '有理数的分数除法', function (h, id) {
    var a = h.int(id, 2, 16);
    return fractionAnswer(h, id, '求 ' + h.fmt('1/' + a + ' ÷ (−3/' + (2 * a) + ')') + ' 的最简结果。', -2, 3,
      opts('把除数颠倒成倒数，保留负号，再改做乘法。', '除数的倒数为 ' + h.fmt('−' + 2 * a + '/3') + '。乘上倒数并约去 ' + a + '，结果为 ' + h.fmt('−2/3') + '。'));
  });

  skill('percent_bar', '在百分数条上表示部分', function (h, id) {
    var a = h.int(id, 1, 19);
    return h.bar(id, '全条表示 100%。若标出其中的 ' + a * 5 + '%，应该涂多少格？', {
      totalCells: 20, cellStepValue: 5, targetCells: a, unitLabel: '%',
      hint: '全条平分成 20 格，先算一格相当于百分之几。',
      explanationHtml: '100% ÷ 20 = 5%。用目标 ' + a * 5 + '% 除以 5%，可知要涂 ' + a + ' 格。'
    });
  });

  skill('percent_model', '从等分模型读百分数', function (h, id) {
    var a = h.int(id, 1, 19);
    var cells = '';
    var i;
    for (i = 0; i < 20; i++) {
      cells += '<rect x="' + (25 + i % 10 * 19) + '" y="' + (50 + Math.floor(i / 10) * 23) +
        '" width="17" height="20" rx="2" fill="' + (i < a ? '#2563eb' : '#e2e8f0') + '"/>';
    }
    var o = opts('数蓝格，再用蓝格数除以总格数。', '蓝格有 ' + a + ' 格，占 ' + h.fmt(a + '/20') + '。把分母扩成 100，得到 ' + a * 5 + '%。',
      h.svg(cells, '共 20 格，其中 ' + a + ' 格为蓝色'));
    o.unit = '%';
    return number(h, id, '图中蓝格占全部格子的百分之几？填百分号前的数。', a * 5, o);
  });

  skill('decimal_percent', '分数、小数与百分数互化', function (h, id) {
    var a = h.int(id, 1, 18);
    return h.match(id, '将这三个小数与它们表示的百分数配对（起始值为 ' + a / 20 + '）。',
      [[a / 20, a * 5 + '%'], [(a + 1) / 20, (a + 1) * 5 + '%'], [(a + 2) / 20, (a + 2) * 5 + '%']],
      opts('小数化成百分数时，先求相当于几个百分之一。', a / 20 + ' 等于 ' + a * 5 + ' 个百分之一，即 ' + a * 5 + '%。另两项各比前一项多 0.05，因此各多 5 个百分点。'));
  });

  skill('fraction_decimal', '分数化小数', function (h, id) {
    var a = h.int(id, 1, 18);
    return number(h, id, '把 ' + h.fmt(a + '/20') + ' 化成小数。', a / 20,
      opts('20 乘以几能变成 100？', '分子分母同乘 5，得到 ' + h.fmt(a * 5 + '/100') + '，即 ' + a / 20 + '。'));
  });

  skill('decimal_fraction', '小数化最简分数', function (h, id) {
    var a = h.int(id, 11, 95);
    return fractionAnswer(h, id, '把 ' + (a / 100).toFixed(2) + ' 写成最简分数。', a, 100,
      opts('百分位上的数字代表几个百分之一；列出以 100 为分母的分数再约分。',
        '原小数等于 ' + h.fmt(a + '/100') + '。分子分母的最大公因数为 ' + gcd(a, 100) + '，同除后为 ' + h.fmt(fraction(a, 100)) + '。'));
  });

  skill('find_percent', '求一个数的百分之几', function (h, id) {
    var a = 10 * h.int(id, 3, 22), p = h.pick([20, 30, 40, 60]);
    return number(h, id, '求 ' + a + ' 的 ' + p + '%。', a * p / 100,
      opts('先求这个数的 10%，再看题中百分数是它的几倍。', a + ' 的 10% 是 ' + a / 10 + '。' + p + '% 是 10% 的 ' + p / 10 + ' 倍，所以结果为 ' + a * p / 100 + '。'));
  });

  skill('percent_context', '用百分数算折后价', function (h, id) {
    var a = 10 * h.int(id, 3, 24);
    return number(h, id, '文具店某款书包原价 ' + a + ' 元，打八折后售价多少元？', a * 8 / 10,
      opts('八折表示付款占原价的百分之几？', '八折是按原价的 80% 付款。' + a + ' × 0.8 = ' + a * 8 / 10 + '（元）。'));
  });

  skill('decimal_add', '千分位小数相加', function (h, id) {
    var a = h.int(id, 11, 48), b = 20 + a;
    return number(h, id, '求 0.2 + ' + (b / 1000).toFixed(3) + '。', (200 + b) / 1000,
      opts('把 0.2 写成 0.200，再把小数点对齐。', '两个加数分别是 200 个和 ' + b + ' 个千分之一，相加得 ' + (200 + b) + ' 个千分之一。'));
  });

  skill('decimal_subtract', '千分位小数相减', function (h, id) {
    var a = h.int(id, 11, 48);
    return number(h, id, '求 0.3 − ' + (a / 1000).toFixed(3) + '。', (300 - a) / 1000,
      opts('把被减数补到三位小数，从千分位开始减。', '0.3 是 300 个千分之一，去掉 ' + a + ' 个后剩 ' + (300 - a) + ' 个，写成 ' + (300 - a) / 1000 + '。'));
  });

  skill('decimal_multiply', '两位小数乘一位小数', function (h, id) {
    var a = h.int(id, 11, 35), b = h.int(id + 'b', 2, 6);
    return h.sort(id, '为 ' + a / 100 + ' × ' + b / 10 + ' 的计算过程排序。', ['把两个因数看成整数 ' + a + ' 与 ' + b, '求这两个整数的积', '把整数积除以 1000'],
      opts('因数先分别扩大了 100 倍和 10 倍，积也随之改变。', '整数积是 ' + a * b + '；扩大倍数相乘为 1000，所以小数的积是 ' + a * b + ' ÷ 1000 = ' + a * b / 1000 + '。'));
  });

  skill('decimal_divide', '除数是两位小数的除法', function (h, id) {
    var a = h.int(id, 2, 19), b = h.int(id + 'b', 2, 6);
    return number(h, id, '求 ' + a * b / 100 + ' ÷ ' + b / 100 + '。', a,
      opts('被除数和除数同时扩大，直到除数成为整数。', '同乘 100 后，算式化为 ' + a * b + ' ÷ ' + b + ' = ' + a + '，商不变。'));
  });

  skill('triangle_area', '用底和高求三角形面积', function (h, id) {
    var a = 2 * h.int(id, 2, 17), b = h.int(id + 'b', 2, 8);
    return number(h, id, '一面三角形队旗的底为 ' + a + ' cm，对应的高为 ' + b + ' cm。面积是多少平方厘米？', a * b / 2,
      opts('两块完全一样的三角形能拼成同底同高的平行四边形。', '平行四边形面积为 ' + a + ' × ' + b + ' = ' + a * b + '，一面队旗面积是它的一半，即 ' + a * b / 2 + ' 平方厘米。'));
  });

  skill('triangle_height', '用面积反求三角形的高', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 9);
    return number(h, id, '一个三角形的面积是 ' + a * b + ' cm²，底长 ' + 2 * a + ' cm。对应的高是几厘米？', b,
      opts('将面积翻倍，得到底与高的乘积。', '底与高的积是 ' + a * b + ' × 2 = ' + 2 * a * b + '，用这个数除以底长 ' + 2 * a + '，高为 ' + b + ' cm。'));
  });

  skill('circumference', '半径、直径与周长', function (h, id) {
    var a = h.int(id, 2, 16);
    return h.match(id, '半径是 ' + a + ' cm。将量与相应的数值配对（周长保留 π）。',
      [['半径（cm）', a], ['直径（cm）', 2 * a], ['周长（cm）', 2 * a + 'π']],
      opts('圆周长是直径的 π 倍。', '直径穿过圆心，长为两个半径之和，即 ' + 2 * a + ' cm；乘以 π 得周长 ' + 2 * a + 'π cm。'));
  });

  skill('circle_area', '用直径求圆面积', function (h, id) {
    var a = h.int(id, 3, 16);
    return choice(h, id, '直径为 ' + 2 * a + ' dm 的圆形桌面面积是多少平方分米？', a * a + 'π',
      [4 * a * a + 'π', 2 * a + 'π', a * a + ''],
      opts('面积公式中要平方的是半径。', '半径为 ' + 2 * a + ' ÷ 2 = ' + a + ' dm。面积 πr² = π × ' + a + '² = ' + a * a + 'π dm²。'));
  });

  // 代数式
  skill('evaluate', '代入一个变量', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return number(h, id, '当 x = ' + a + ' 时，求 ' + b + 'x − 3。', a * b - 3,
      opts('把字母换成给定数，系数与字母之间有乘号。', '先算 ' + b + ' × ' + a + ' = ' + a * b + '，再减 3 得 ' + (a * b - 3) + '。'));
  });

  skill('evaluate_product', '代入两个变量', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return number(h, id, '当 x = −' + a + '，y = ' + b + ' 时，求 xy + y。', (1 - a) * b,
      opts('y 出现了两次，两处都要代入。', 'xy = (−' + a + ') × ' + b + ' = −' + a * b + '，再加 y 得 ' + (1 - a) * b + '。'));
  });

  skill('write_expression', '把数量关系写成代数式', function (h, id) {
    var a = h.int(id, 3, 19);
    return h.match(id, '以 x 表示小林的邮票数，把关于 ' + a + ' 的说法与式子配对。',
      [['比小林多 ' + a + ' 张', 'x + ' + a], ['比小林少 ' + a + ' 张', 'x − ' + a], ['是小林的 ' + a + ' 倍', a + 'x']],
      opts('“多、少”描述差，“倍”描述乘法。', '以小林的 x 张为基准，多 ' + a + ' 就加，少 ' + a + ' 就减，' + a + ' 倍则用 ' + a + ' 乘 x。'));
  });

  skill('write_context', '用代数式表示购物找零', function (h, id) {
    var a = h.int(id, 2, 18);
    return choice(h, id, '买 ' + a + ' 支同样的笔，每支 x 元。付 50 元且钱够用，找回多少元？',
      '50 − ' + a + 'x', [a + 'x − 50', '50 + ' + a + 'x', '50 − ' + a + ' − x'],
      opts('先用“单价 × 数量”算实际花费。', '这批笔花费 ' + a + 'x 元。从付出的 50 元中扣去花费，所以找回 50 − ' + a + 'x 元。'));
  });

  skill('collect_signed', '合并含负系数的同类项', function (h, id) {
    var a = h.int(id, 2, 15), b = a + h.int(id + 'b', 2, 8);
    return choice(h, id, '化简 ' + a + 'x − ' + b + 'x。', term(a - b, 'x'),
      [term(b - a, 'x'), term(a + b, 'x'), term(a - b, 'x²')],
      opts('把 x 当作共同因数，只有系数相加减。', '系数是 ' + a + ' 与 −' + b + '，相加得 ' + (a - b) + '，因此结果是 ' + term(a - b, 'x') + '。'));
  });

  skill('collect_expand', '去括号再合并', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return h.sort(id, '按“先展开、再合并”的方法化简 ' + a + 'x − ' + b + '(x + 2)，排列步骤。',
      ['用 −' + b + ' 分别乘括号内的两项', '把原式写成 ' + a + 'x − ' + b + 'x − ' + 2 * b, '合并前两项'],
      opts('括号前的减号随乘数一起分配。', '展开后，两个含 x 的项合并成 ' + term(a - b, 'x') + '，常数是 −' + 2 * b + '。' +
        (a === b ? '两个含 x 的项正好抵消。' : '最后得 ' + line(a - b, -2 * b) + '。')));
  });

  skill('collect_rational', '合并分数系数', function (h, id) {
    var a = h.int(id, 2, 15);
    return fractionAnswer(h, id, '合并 ' + h.fmt('1/' + a) + 'x − ' + h.fmt('1/' + 2 * a) + 'x，填写所得 x 的系数。', 1, 2 * a,
      opts('先给系数通分，字母部分保持原样。', '第一个系数可写成 ' + h.fmt('2/' + 2 * a) + '。同分母相减后，系数是 ' + h.fmt('1/' + 2 * a) + '。'));
  });

  skill('distribute', '用分配律去括号', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return choice(h, id, '展开 −' + a + '(x − ' + b + ')。', line(-a, a * b),
      [line(-a, -a * b), line(a, a * b), line(-a, b)],
      opts('用负数乘括号里的每一项，第二项本身也是负数。', '−' + a + ' 乘 x 得 ' + term(-a, 'x') + '，乘 −' + b + ' 得 ' + a * b + '，所以结果是 ' + line(-a, a * b) + '。'));
  });

  skill('factor_linear', '提取代数式的公因数', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return choice(h, id, '用分配律把 ' + line(a, a * b) + ' 写成积。', a + '(x + ' + b + ')',
      [a + '(x + ' + a * b + ')', a + '(x − ' + b + ')', (a + 1) + '(x + ' + b + ')'],
      opts('括号内的两项分别由原来两项除以提出的数得到。', '两个项都有因数 ' + a + '。除去它后分别剩 x 与 ' + b + '，故积为 ' + a + '(x + ' + b + ')。'));
  });

  skill('equivalent', '判断式子是否恒等', function (h, id) {
    var a = h.int(id, 2, 15);
    return h.multi(id, '选出与 ' + a + '(x + 3) 恒等的所有式子。',
      [line(a, 3 * a), a + 'x + ' + a + ' × 3'], [line(a, 3), a + '(x + 2)'],
      opts('把每式都化成“含 x 项加常数”的形式。', '括号外的 ' + a + ' 同时乘 x 和 3，所以系数是 ' + a + '，常数是 ' + 3 * a + '。两部分都相同的式子才恒等。'));
  });

  skill('nested', '化简繁分数', function (h, id) {
    var a = h.int(id, 2, 16);
    var b = 2 * a + 1;
    var numerator = h.fmt('1/' + b);
    var denominator = h.fmt('2/' + b);
    var display = '<span class="m-frac"><span class="m-num">' + numerator + '</span><span class="m-den">' + denominator + '</span></span>';
    return h.frac(id, '化简繁分数 ' + display + '。', 1, 2,
      opts('最长的分数线表示除法，先看清上面和下面各是哪一整个数。', '上下两个分数的分母都是 ' + b + '。上下同乘 ' + b + ' 得到 ' + h.fmt('1/2') + '。'));
  });

  // 一元一次方程、不等式与比例
  skill('eq_add', '一步加减方程', function (h, id) {
    var x = signedSmall(h, id), a = h.int(id + 'a', 2, 9);
    return h.numLine(id, '求 x + ' + a + ' = ' + (x + a) + ' 的解，在数轴上标出。', x, 0,
      '等式两边都减 ' + a + '，左边只剩 x，右边为 ' + (x + a) + ' − ' + a + ' = ' + x + '。',
      '找出与“加上 ' + a + '”相反的运算。');
  });

  skill('eq_divide', '一步乘除方程', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6), x = a * b;
    return number(h, id, '解方程 x ÷ ' + b + ' = ' + a + '。', x,
      opts('除以 ' + b + ' 的逆运算是乘以 ' + b + '。', '两边同乘 ' + b + '，左边约掉除数，得 x = ' + a + ' × ' + b + ' = ' + x + '。'));
  });

  skill('eq_two', '解两步方程', function (h, id) {
    var x = h.int(id, 2, 16), a = h.int(id + 'a', 2, 5), b = h.int(id + 'b', 2, 8);
    return h.sort(id, '解 ' + line(a, b) + ' = ' + (a * x + b) + '，按先移去常数的方法排序。',
      ['两边同减 ' + b, '两边同除以 ' + a, '把所得 x 代回原式检验'],
      opts('最后对未知数做的是加法，逆推时先消去哪部分？', '同减后得 ' + a + 'x = ' + a * x + '，同除以 ' + a + ' 得 x = ' + x + '。代回左边得 ' + (a * x + b) + '，等于右边。'));
  });

  skill('eq_context', '用两步方程求单价', function (h, id) {
    var x = h.int(id, 2, 16), a = h.int(id + 'a', 2, 6), b = 5;
    return number(h, id, '班级采购 ' + a + ' 本同价练习册，另付运费 5 元，一共用去 ' + (a * x + b) + ' 元。每本多少元？', x,
      opts('总价由练习册花费和运费两部分组成。', '设每本 x 元，' + line(a, b) + ' = ' + (a * x + b) + '。先去掉运费，册款为 ' + a * x + ' 元，再按 ' + a + ' 本平分得 ' + x + ' 元。'));
  });

  skill('eq_both', '方程两边都有未知数', function (h, id) {
    var x = signedSmall(h, id), a = h.int(id + 'a', 2, 6);
    return h.numLine(id, '解 ' + line(a + 2, 3) + ' = ' + line(a, 3 + 2 * x) + '，把解标在数轴上。', x, 0,
      '两边先同时减去 ' + a + 'x，再同时减 3，得 2x = ' + 2 * x + '。除以 2 得 x = ' + x + '。',
      '等式两边同时减去右边的含 x 项，右边便只剩常数。');
  });

  skill('eq_expand', '解含括号的方程', function (h, id) {
    var x = h.int(id, 2, 15), a = h.int(id + 'a', 2, 6);
    return steps(h, id, '用去括号的方法解 ' + a + '(x + 3) = ' + a * (x + 3) + '。',
      [line(a, 3 * a) + ' = ' + a * (x + 3), a + 'x = ' + a * x, 'x = ' + x], [line(a, 3) + ' = ' + a * (x + 3)],
      opts('左边的乘数也要乘括号中的 3。', '去括号得到 ' + line(a, 3 * a) + '。同减 ' + 3 * a + ' 后是 ' + a + 'x = ' + a * x + '，同除以 ' + a + ' 得 x = ' + x + '。'));
  });

  skill('ineq_one', '负数系数的不等式', function (h, id) {
    var x = signedSmall(h, id), a = h.int(id + 'a', 2, 6);
    return choice(h, id, '解不等式 −' + a + 'x ≤ ' + (-a * x) + '。', 'x ≥ ' + x,
      ['x ≤ ' + x, 'x > ' + x, 'x < ' + x],
      opts('除以负数后，原来的大小顺序会怎样？', '两边同除以负数 −' + a + '，不等号反向，且原式允许相等，所以 x ≥ ' + x + '。'));
  });

  skill('ineq_two', '标出两步不等式的端点', function (h, id) {
    var x = signedSmall(h, id), a = h.int(id + 'a', 2, 6);
    return h.numLine(id, '要在数轴上表示 ' + line(a, 3) + ' &gt; ' + (a * x + 3) + ' 的解集，先标出空心端点的位置。', x, null,
      '两边减 3 再除以正数 ' + a + '，不等号不变，得 x &gt; ' + x + '。数轴上从 ' + x + ' 向右标，端点不计入。',
      '先把不等号当等号求分界值，再检查是否取到这个值。');
  });

  skill('ineq_context', '用不等式求整数上限', function (h, id) {
    var a = h.int(id, 2, 15);
    return number(h, id, '手工课预算 ' + (5 * a + 5) + ' 元，先买 3 元胶带，再买每张 5 元的卡纸。最多买几张？', a,
      opts('余额不必用完。列出“总花费不超过预算”的不等式。', '设买 x 张，3 + 5x ≤ ' + (5 * a + 5) + '，所以 5x ≤ ' + (5 * a + 2) + '，即 x ≤ ' + (a + 0.4) + '。最大整数是 ' + a + '。'));
  });

  skill('ineq_multi', '去括号并解不等式', function (h, id) {
    var x = signedSmall(h, id), a = h.int(id + 'a', 3, 7);
    return h.multi(id, '选出满足 ' + a + '(x + 2) ≤ ' + line(a - 2, 2 * a + 2 * x) + ' 的所有选项。',
      [x - 1, x], [x + 1, x + 2],
      opts('展开左边，然后两边同时减去右边的含 x 项。', '展开和整理得 2x ≤ ' + 2 * x + '，同除以 2 得 x ≤ ' + x + '。分界值本身和它左边的数符合。'));
  });

  skill('proportion', '求比例的未知项', function (h, id) {
    var a = h.int(id, 2, 16), b = h.int(id + 'b', 2, 6);
    return number(h, id, '已知 ' + h.fmt('x/' + a + ' = ' + b + '/7') + '。若等式两边同乘 ' + 7 * a + '，得到 7x 等于多少？', a * b,
      opts('同乘两个分母的积，就能约掉等式中的分母。', '左边约去 ' + a + ' 留下 7x，右边约去 7 留下 ' + a + ' × ' + b + ' = ' + a * b + '。'));
  });

  skill('proportion_den', '未知数在比例的分母', function (h, id) {
    var a = h.int(id, 2, 16), b = h.int(id + 'b', 2, 6);
    return number(h, id, '解比例 ' + h.fmt('3/x = ' + 3 * b + '/' + a * b) + '（x ≠ 0）。', a,
      opts('把右边的分子分母同时除以共同因数。', '右边约去 ' + b + ' 后为 ' + h.fmt('3/' + a) + '。两个分数分子同为非零数 3，分母必须相等，故 x = ' + a + '。'));
  });

  skill('write_proportion', '判断比例写法是否正确', function (h, id) {
    var a = h.int(id, 3, 18);
    return h.multi(id, '买 2 张卡片花 ' + a + ' 元。单价不变，买 5 张需 x 元。哪些比例正确？',
      [a + ':2 = x:5', '2:5 = ' + a + ':x'], [a + ':2 = 5:x', '2:5 = x:' + a],
      opts('两个比都按同一顺序取量，例如都用金额比张数。', '第一种写法比较每张单价。第二种写法比较同一批次顺序下的张数比与金额比，这两个比都等于 2:5。错误选项把某一边的次序倒置了。'));
  });

  skill('proportion_context', '用正比例算总量', function (h, id) {
    var a = h.int(id, 2, 18);
    return number(h, id, '食堂做 ' + 3 * a + ' 份饭用 3 kg 大米。每份用量相同，做 ' + 5 * a + ' 份用多少千克？', 5,
      opts('把两批的米量按同一顺序相比，再把份数按这个顺序相比。', '设用 x kg，3:x = ' + 3 * a + ':' + 5 * a + '。右边约成 3:5，得 x = 5。'));
  });

  // 直线与坐标
  function graph(h, lines, dots, label, shade) {
    var body = '';
    var i;
    for (i = -5; i <= 5; i++) {
      body += '<path d="M' + (120 + i * 11) + ' 20v110M65 ' + (75 + i * 11) + 'h110" stroke="#cbd5e1"/>';
    }
    body += shade || '';
    body += '<path d="M61 75h121M120 134V12" stroke="#334155" stroke-width="1.4"/>' +
      '<g font-size="10" fill="#334155"><text x="185" y="79">x</text><text x="126" y="16">y</text>' +
      '<text x="111" y="86">0</text><text x="128" y="86">1</text><text x="111" y="64">1</text></g>';
    lines.forEach(function (l, j) {
      body += '<path d="M' + (120 + l[0] * 11) + ' ' + (75 - l[1] * 11) + 'L' + (120 + l[2] * 11) + ' ' +
        (75 - l[3] * 11) + '" stroke="' + (j === 0 ? '#1d4ed8' : '#be185d') + '" stroke-width="2"' +
        (l[4] ? ' stroke-dasharray="4 3"' : '') + '/>';
    });
    dots.forEach(function (p) {
      body += h.dot(120 + p[0] * 11, 75 - p[1] * 11, '#2563eb', p[2], 7, -5);
    });
    return h.svg(body, label);
  }

  skill('quadrant', '按坐标的正负判断象限', function (h, id) {
    var x = signedSmall(h, id), y = signedSmall(h, id + 'y');
    var q = x > 0 ? (y > 0 ? '第一象限' : '第四象限') : (y > 0 ? '第二象限' : '第三象限');
    var quadrants = ['第一象限', '第二象限', '第三象限', '第四象限'];
    return choice(h, id, '点 P' + point(x, y) + ' 在哪个象限？', q, quadrants.filter(function (v) { return v !== q; }),
      opts('从正 x 轴与正 y 轴夹成的区域开始，逆时针数象限。', '横坐标指向' + (x > 0 ? '右' : '左') + '，纵坐标指向' + (y > 0 ? '上' : '下') + '，因此点 P 在' + q + '。'));
  });

  skill('coordinate', '在坐标系中定位点', function (h, id) {
    var x = signedSmall(h, id), y = signedSmall(h, id + 'y');
    return h.point(id, '标出点 P' + point(x, y) + '。', [x, y],
      opts('第一项对应横向移动，第二项对应纵向移动。', '从原点向' + (x < 0 ? '左' : '右') + ' ' + Math.abs(x) + ' 格，再向' + (y < 0 ? '下' : '上') + ' ' + Math.abs(y) + ' 格，就能找到 P。'));
  });

  skill('line_solutions', '验证二元一次方程的解', function (h, id) {
    var a = h.int(id, 2, 15), x = h.int(id + 'x', 2, 5);
    return h.multi(id, '哪些有序数对 (x，y) 满足 y = 2x + ' + a + '？',
      [point(x, 2 * x + a), point(x + 1, 2 * x + a + 2)],
      [point(x, 2 * x + a + 2), point(x + 1, 2 * x + a)],
      opts('同一个横坐标只能给出一个纵坐标。', '横坐标为 ' + x + ' 时右边为 ' + (2 * x + a) + '；横坐标加 1 时右边加 2，成为 ' + (2 * x + a + 2) + '。各自配同一行算出的纵坐标。'));
  });

  skill('line_solution_point', '标出二元方程的一个解', function (h, id) {
    var x = signedSmall(h, id), c = h.int(id + 'c', -2, 2);
    var o = opts('把横坐标代进方程，把纵坐标单独留在等号左边。', '由 x + y = ' + c + ' 得 y = ' + c + ' − (' + x + ') = ' + (c - x) + '。应标出 ' + point(x, c - x) + '。');
    o.yMin = -6;
    o.yMax = 6;
    if (Math.abs(c - x) === 7) x = x < 0 ? -4 : 4;
    o.explanationHtml = '由 x + y = ' + c + ' 得 y = ' + c + ' − (' + x + ') = ' + (c - x) + '。应标出 ' + point(x, c - x) + '。';
    return h.point(id, '已知 x + y = ' + c + '。标出直线上横坐标为 ' + x + ' 的点。', [x, c - x], o);
  });

  skill('intercepts_graph', '从图像读截点', function (h, id) {
    var a = h.int(id, 1, 4), s = h.pick([-1, 1]), x = s * a, y = h.pick([-1, 1]) * a;
    var m = -y / x;
    var left = Math.max(-5, Math.min((-5 - y) / m, (5 - y) / m));
    var right = Math.min(5, Math.max((-5 - y) / m, (5 - y) / m));
    var candidates = [-4, -3, -2, -1, 1, 2, 3, 4].filter(function (k) {
      return k > left && k < right && k !== x;
    });
    var px = h.pick(candidates);
    var v = graph(h, [[left, m * left + y, right, m * right + y]], [[px, m * px + y, 'P']],
      '蓝线经过点 P 并穿过两条坐标轴。每小格表示 1。');
    function pair(a, b) { return point(a, 0) + ' 与 ' + point(0, b); }
    return choice(h, id, '蓝线经过 P' + point(px, m * px + y) + '。看图依次读出横截点、纵截点。',
      pair(x, y), [pair(-x, y), pair(x, -y), pair(-x, -y)],
      opts('横轴上各点的纵坐标都是 0；纵轴上各点的横坐标都是 0。', '蓝线过横轴 ' + x + ' 刻度，交点为 ' + point(x, 0) +
        '；过纵轴 ' + y + ' 刻度，交点为 ' + point(0, y) + '。', v));
  });

  skill('intercept_calc', '令 y 为零求横截点', function (h, id) {
    var x = signedSmall(h, id), a = h.int(id + 'a', 2, 6);
    return h.point(id, '标出 y = ' + line(a, -a * x) + ' 与 x 轴的交点。', [x, 0],
      opts('在 x 轴上的点，哪个坐标一定为 0？', '令 y = 0，得 ' + line(a, -a * x) + ' = 0，所以 ' + a + 'x = ' + a * x + '，横截点是 ' + point(x, 0) + '。'));
  });

  skill('slope_graph', '从方格图数斜率', function (h, id) {
    var x = h.int(id, 1, 4), y = signedSmall(h, id + 'y');
    var v = graph(h, [[-x, -y, x, y]], [[0, 0, 'A'], [x, y, 'B']], 'A 在原点，B 的坐标可由方格读出');
    return fractionAnswer(h, id, '读图求经过 A、B 的直线斜率。', y, x,
      opts('从 A 向右走到与 B 同一列，再数向上或向下的格数。', '从 A 到 B 横向增加 ' + x + '，纵坐标变化 ' + y + '，因此斜率是 ' + h.fmt(fraction(y, x)) + '。', v));
  });

  skill('slope_points', '用两点坐标计算斜率', function (h, id) {
    var x = h.int(id, 2, 9), y = signedSmall(h, id + 'y');
    return fractionAnswer(h, id, '求过 A' + point(-1, 2) + '、B' + point(x - 1, 2 + y) + ' 的直线斜率。', y, x,
      opts('纵坐标差与横坐标差使用同一个相减顺序。', '用 B 减 A，纵坐标差为 ' + (2 + y) + ' − 2 = ' + y +
        '，横坐标差为 ' + (x - 1) + ' − (−1) = ' + x + '，比值约简为 ' + h.fmt(fraction(y, x)) + '。'));
  });

  skill('axis_lines', '识别水平线和竖直线', function (h, id) {
    var a = signedSmall(h, id);
    return h.match(id, '在坐标系中，把经过 P' + point(a, -a) + ' 的两条线与方程配对。',
      [['经过 P 的水平线', 'y = ' + (-a)], ['经过 P 的竖直线', 'x = ' + a]],
      opts('横着移动只改变 x，竖着移动只改变 y。', 'P 的纵坐标为 ' + (-a) + '，水平线上始终如此。P 的横坐标为 ' + a + '，竖直线上始终如此。'));
  });

  skill('axis_point', '在水平线或竖直线上定位', function (h, id) {
    var a = signedSmall(h, id), b = signedSmall(h, id + 'b');
    return h.point(id, '点 P 在直线 x = ' + a + ' 上，纵坐标为 ' + b + '，标出 P。', [a, b],
      opts('竖直线上所有点的横坐标相同，纵坐标用题中给的数。', '横坐标固定为 ' + a + '，纵坐标是 ' + b + '，故 P 的位置为 ' + point(a, b) + '。'));
  });

  skill('read_slope', '读出斜率与纵截距', function (h, id) {
    var m = signedSmall(h, id), b = h.int(id + 'b', 6, 17);
    return h.match(id, '把 y = ' + line(m, b) + ' 中的量与数值配对。', [['斜率', m], ['纵截距', b]],
      opts('观察 x 每增加 1，y 增加多少。再考虑 x = 0。', 'x 的系数 ' + m + ' 决定每向右一格时的纵坐标变化量。令 x = 0 得 y = ' + b + '，这就是纵截距。'));
  });

  skill('slope_point', '从纵截点按斜率找第二点', function (h, id) {
    var b = h.int(id, -3, 3), m = h.pick([-2, -1, 1, 2]);
    var o = opts('斜率表示横坐标每增加 1 时，纵坐标的变化量。', '从 A' + point(0, b) + ' 向右一格，纵坐标变化 ' + m + '，得到 B' + point(1, b + m) + '。两点就能确定此直线。');
    o.marks = [{ x: 0, y: b, label: 'A' }];
    return h.point(id, '画直线 y = ' + line(m, b) + ' 时，已标出纵截点 A。再标出直线上横坐标为 1 的点 B。', [1, b + m], o);
  });

  skill('equation_graph', '由图像写直线方程', function (h, id) {
    var b = h.int(id, -3, 3), m = h.pick([-2, -1, 1, 2]);
    var v = graph(h, [[-1, b - m, 1, b + m]], [[0, b, 'A'], [1, b + m, 'B']], '蓝线经过 A、B');
    return choice(h, id, '图中蓝线对应哪个方程？', 'y = ' + line(m, b),
      ['y = ' + line(-m, b), 'y = ' + line(m, b + 2), 'y = ' + line(-m, b + 2)],
      opts('A 在纵轴上。由 A 到 B 向右正好 1 格，用纵向变化量确定斜率。', 'A 的纵坐标为 ' + b + '，所以截距是 ' + b +
        '。B 的纵坐标为 ' + (b + m) + '，纵向变化 ' + m + '，横向变化 1。因此 y = ' + line(m, b) + '。', v));
  });

  skill('equation_points', '由两点写直线方程', function (h, id) {
    var b = h.int(id, -5, 5), m = h.pick([-2, -1, 1, 2]);
    return choice(h, id, '经过 A' + point(1, b + m) + '、B' + point(3, b + 3 * m) + ' 的直线方程是什么？',
      'y = ' + line(m, b), ['y = ' + line(-m, b), 'y = ' + line(m, b + m), 'y = ' + line(2 * m, b)],
      opts('先用两个坐标差的比求斜率，再用其中一点反求纵截距。', 'B 与 A 的纵坐标差是 ' + 2 * m + '，横坐标差是 2，所以斜率为 ' + m +
        '。代入 A，截距为 ' + (b + m) + ' − (' + m + ') = ' + b + '。'));
  });

  skill('halfplane', '辨认二元一次不等式的边界和区域', function (h, id) {
    var b = h.int(id, -3, 3), m = h.pick([-1, 1]), above = h.pick([true, false]), strict = h.pick([true, false]);
    var cmp = above ? (strict ? '&gt;' : '≥') : (strict ? '&lt;' : '≤');
    var dir = above ? '上方' : '下方';
    var other = above ? '下方' : '上方';
    var style = strict ? '虚线' : '实线';
    var opposite = strict ? '实线' : '虚线';
    return choice(h, id, '画 y ' + cmp + ' ' + line(m, b) + ' 的解集时，应该怎样画边界和涂色？',
      style + '，涂直线' + dir, [opposite + '，涂直线' + dir, style + '，涂直线' + other, opposite + '，涂直线' + other],
      opts('是否含等号决定线型；固定一个 x，比较允许的 y 与线上 y。', '边界为 y = ' + line(m, b) + '。' +
        (strict ? '不含等号，画虚线。' : '允许相等，画实线。') + '固定 x 后，允许的 y 位于线上取值的' + dir + '，所以涂' + dir + '。'));
  });

  skill('halfplane_read', '由阴影图读出不等式', function (h, id) {
    var b = h.int(id, -2, 2), m = h.pick([-1, 1]), above = h.pick([true, false]);
    var left = m === 1 ? Math.max(-5, -5 - b) : Math.max(-5, b - 5);
    var right = m === 1 ? Math.min(5, 5 - b) : Math.min(5, b + 5);
    var flat = above ? 20 : 130;
    var edge = m === 1 ? (above ? right : left) : (above ? left : right);
    var corner = above ? (m === 1 ? 65 : 175) : (m === 1 ? 175 : 65);
    var polygon = '<polygon points="' + (120 + 11 * left) + ',' + (75 - 11 * (m * left + b)) + ' ' +
      (120 + 11 * right) + ',' + (75 - 11 * (m * right + b)) + ' ' + (120 + 11 * edge) + ',' + flat + ' ' + corner + ',' + flat +
      ' ' + corner + ',' + (75 - 11 * (m * (corner === 65 ? -5 : 5) + b)) + '" fill="#93c5fd" fill-opacity="0.55"/>';
    var v = graph(h, [[left, m * left + b, right, m * right + b, true]], [], '虚线边界及一侧的蓝色阴影', polygon);
    var expr = line(m, b);
    return choice(h, id, '哪个不等式对应图中的蓝色阴影？', 'y ' + (above ? '＞ ' : '＜ ') + expr,
      ['y ' + (above ? '＜ ' : '＞ ') + expr, 'y ' + (above ? '≥ ' : '≤ ') + expr, 'y ' + (above ? '≤ ' : '≥ ') + expr],
      opts('边界用虚线，取 x = 0 看涂色从哪里开始。', '虚线纵截距为 ' + b + '，斜率为 ' + m + '。阴影在线的' +
        (above ? '上' : '下') + '方且不包括边界，故 y ' + (above ? '&gt; ' : '&lt; ') + expr + '。', v));
  });

  // 二元一次方程组
  skill('system_graph', '通过直线交点求方程组的解', function (h, id) {
    var x = h.int(id, -2, 2), y = h.int(id + 'y', -2, 2);
    var b = y - x;
    var v = graph(h, [[x - 3, y - 3, x + 3, y + 3], [-5, y, 5, y]], [], '一条斜线与一条水平线相交');
    var q = h.point(id, '观察两条直线，标出 y = ' + line(1, b) + ' 与 y = ' + y + ' 的公共点。', [x, y],
      opts('水平线先确定纵坐标，接着沿它找到与斜线的交点。', '交点纵坐标是 ' + y + '。代入斜线方程得 x = ' + y + ' − (' + b + ') = ' + x +
        '，两式的公共解为 ' + point(x, y) + '。'));
    q.visualHtml = v;
    return q;
  });

  skill('system_verify', '检验有序数对是不是公共解', function (h, id) {
    var x = signedSmall(h, id), y = signedSmall(h, id + 'y');
    return choice(h, id, '哪个数对同时使 x + y = ' + (x + y) + '、x − y = ' + (x - y) + ' 成立？', point(x, y),
      [point(x + 1, y - 1), point(x + 1, y + 1), point(x - 1, y)],
      opts('每个候选数对都要分别检查和与差。', '把 ' + point(x, y) + ' 代入，和是 ' + (x + y) + '，差是 ' + (x - y) +
        '，两式都成立。只满足其中一式的数对不能作为方程组的解。'));
  });

  skill('eliminate', '直接加减消元', function (h, id) {
    var x = h.int(id, 2, 16), y = h.int(id + 'y', 1, 7);
    return steps(h, id, '用加法消去 y，解方程组。<br>① x + y = ' + (x + y) + '<br>② x − y = ' + (x - y),
      ['① + ②，得 2x = ' + 2 * x, '两边除以 2，得 x = ' + x, '代回①，得 y = ' + y],
      ['① + ②，得 2y = ' + 2 * y],
      opts('+y 和 −y 相加为 0，只留下两份 x。', '两式相加时，y 项抵消，右边相加为 ' + 2 * x + '。解得 x = ' + x +
        '，再用①的右边减去 x 得 y = ' + y + '。'));
  });

  skill('eliminate_scale', '先配系数再消元', function (h, id) {
    var x = h.int(id, 2, 16), y = h.int(id + 'y', 1, 7);
    var a = x + y, b = 2 * x + y;
    return steps(h, id, '按“消去 x”的方法解方程组。<br>① x + y = ' + a + '<br>② 2x + y = ' + b,
      ['①两边同乘 2，得 2x + 2y = ' + 2 * a, '用扩大后的①减②，得 y = ' + y, '把 y 代回原①，得 x = ' + x],
      ['①只把左边乘 2，得 2x + 2y = ' + a],
      opts('让两个 x 项系数都为 2，然后同向相减。', '乘 2 后，①的右边也要变成 ' + 2 * a + '。扩大后的①减②，剩 y = ' + 2 * a + ' − ' +
        b + ' = ' + y + '，代回①得 x = ' + a + ' − ' + y + ' = ' + x + '。'));
  });

  skill('substitute', '用代入法解方程组', function (h, id) {
    var x = h.int(id, 2, 16), b = h.int(id + 'b', 2, 7), y = x + b;
    return steps(h, id, '用代入法解方程组。<br>① y = x + ' + b + '<br>② x + y = ' + (x + y),
      ['把①代入②，得 x + (x + ' + b + ') = ' + (x + y), '整理并解得 x = ' + x, '代回①，得 y = ' + y],
      ['把①代入②，得 x + ' + b + ' = ' + (x + y)],
      opts('在②里保留原有的 x，只把 y 换成一个整体。', '代入后，左边有两份 x 和一个 ' + b + '。同减 ' + b + ' 后得 2x = ' +
        2 * x + '。解出 x 后用①加上 ' + b + '，得 y = ' + y + '。'));
  });

  skill('substitute_context', '用代入法求两种票的张数', function (h, id) {
    var x = h.int(id, 2, 16), b = h.int(id + 'b', 2, 6);
    return number(h, id, '校运会共发出 ' + (2 * x + b) + ' 张甲、乙两区的座位票，甲区比乙区多 ' + b + ' 张。乙区有多少张？', x,
      opts('设乙区有 x 张，用 x 表示甲区张数，再把两区相加。', '甲区有 x + ' + b + ' 张。代入总张数关系得 x + (x + ' + b +
        ') = ' + (2 * x + b) + '。减去多出的 ' + b + ' 张后，两区各有一份 x，平分后乙区有 ' + x + ' 张。'));
  });

  skill('system_count_graph', '从图形判断公共解的个数', function (h, id) {
    var b = h.int(id, -3, 3);
    var kind = h.pick([0, 1, 2]);
    var c = b + (b < 1 ? 2 : -2);
    var segment = [-2, b - 2, 2, b + 2];
    var second = kind === 0 ? [-2, c - 2, 2, c + 2] : [-2, b + 2, 2, b - 2];
    var lines = [segment, kind === 2 ? segment.concat(true) : second];
    var v = graph(h, lines, [], '图中有蓝色实线和粉色线');
    var labels = ['无解', '唯一解', '无数个解'];
    var reason = ['两条不同直线同斜率，互相平行，没有交点。', '两条直线斜率不同，仅在纵轴上交于一点。', '两条直线完全重合，线上每一点都是公共解。'][kind];
    return choice(h, id, '蓝线的纵截距是 ' + b + '，' + (kind === 2 ? '粉色线用虚线标出。' : '粉色线也是实线。') + '看图判断方程组有多少个解。',
      labels[kind], labels.filter(function (_, i) { return i !== kind; }), opts('方程组的公共解对应直线的公共点。', reason, v));
  });

  skill('system_construct', '构造无解和无数解的方程组', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return h.match(id, '第一式为 x + y = ' + a + '，把所需解的情形与可选的第二式配对。',
      [['无解', b + 'x + ' + b + 'y = ' + (a * b + 1)], ['无数个解', b + 'x + ' + b + 'y = ' + a * b], ['唯一解', 'x − y = ' + a]],
      opts('把前两种候选方程都除以共同系数，比较它们与第一式是否相同。', '若把第一式乘 ' + b + '，右边是 ' + a * b +
        '。同样的左边若等于 ' + (a * b + 1) + ' 就矛盾，若等于 ' + a * b + ' 则重合。x − y = ' + a + ' 与第一式相加可唯一确定 x，再确定 y。'));
  });

  // 整数指数幂和科学计数法
  skill('power_product', '同底数幂相乘', function (h, id) {
    var a = h.int(id, 2, 17), b = h.int(id + 'b', 2, 6);
    return number(h, id, '把 ' + power('x', a) + ' × ' + power('x', b) + ' 写成 x 的一个幂，填指数。', a + b,
      opts('把两组相同的 x 因数合在一起数。', '两组分别有 ' + a + ' 个和 ' + b + ' 个 x，相乘后共有 ' + (a + b) + ' 个，指数相加。'));
  });

  skill('power_power', '幂的乘方', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 5);
    return number(h, id, '把 ' + power('(' + power('x', a) + ')', b) + ' 写成 x 的一个幂，填指数。', a * b,
      opts('外层指数表示有几组相同的内层幂。', '每组有 ' + a + ' 个 x，一共有 ' + b + ' 组，所以指数为 ' + a + ' × ' + b + ' = ' + a * b + '。'));
  });

  skill('power_quotient', '同底数幂相除', function (h, id) {
    var a = h.int(id, 2, 17), b = h.int(id + 'b', 2, 6);
    return number(h, id, 'x ≠ 0，把 ' + power('x', a + b) + ' ÷ ' + power('x', b) + ' 写成 x 的一个幂，填指数。', a,
      opts('分母中有多少个 x 可与分子的因数抵消？', '分子分母各去掉 ' + b + ' 个 x，分子剩 ' + (a + b) + ' − ' + b + ' = ' + a + ' 个，所以指数为 ' + a + '。'));
  });

  skill('power_of_product', '积的乘方', function (h, id) {
    var a = h.int(id, 2, 13), b = h.int(id + 'b', 2, 5);
    return h.match(id, '分别展开 (xy) 的 ' + a + ' 次幂与 ' + (a + b) + ' 次幂，再把指数和结果配对。',
      [[a + ' 次幂', 'x^' + a + ' × y^' + a], [(a + b) + ' 次幂', 'x^' + (a + b) + ' × y^' + (a + b)]],
      opts('每一组 xy 都提供一个 x 和一个 y。', '乘 ' + a + ' 组时 x、y 各出现 ' + a + ' 次；增加 ' + b + ' 组时，两个指数同时增加 ' + b + '。'));
  });

  skill('power_of_fraction', '商的乘方', function (h, id) {
    var a = h.int(id, 2, 15);
    return h.sort(id, '计算 ' + power('(' + h.fmt(a + '/' + (a + 1)) + ')', 2) + '，按先展开后计算排序。',
      ['把原式写成两个相同分数相乘', '分子相乘并且分母相乘', '写成最简分数 ' + a * a + '/' + (a + 1) * (a + 1)],
      opts('平方表示两个相同的因数相乘。', '分子为 ' + a + '²，分母为 ' + (a + 1) + '²。连续两个整数互质，平方后仍互质，结果为 ' +
        h.fmt(fraction(a * a, (a + 1) * (a + 1))) + '。'));
  });

  skill('negative_power', '求负整数指数幂的值', function (h, id) {
    var a = h.int(id, 2, 15), n = h.int(id + 'n', 1, 2);
    return h.frac(id, '把 ' + power(a, -n) + ' 写成最简分数。', 1, Math.pow(a, n),
      opts('先写出同底数正指数幂，再取它的倒数。', '负指数 −' + n + ' 表示 ' + power(a, n) + ' 的倒数。正指数幂等于 ' + Math.pow(a, n) + '，所以结果为 ' +
        h.fmt('1/' + Math.pow(a, n)) + '。'));
  });

  skill('integer_exp_rule', '同底数幂的整指数乘除', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 5);
    return number(h, id, 'x ≠ 0，把 ' + power('x', -a) + ' × ' + power('x', b) + ' ÷ ' + power('x', b + 1) + ' 化为 x 的一个幂，填指数。',
      -a - 1, opts('分别使用乘法加指数、除法减指数的规则。', '指数按原运算顺序为 (−' + a + ') + ' + b + ' − ' + (b + 1) + ' = ' + (-a - 1) + '。'));
  });

  skill('integer_exp_nested', '负指数下的幂的乘方', function (h, id) {
    var a = h.int(id, 2, 14), b = h.int(id + 'b', 2, 6);
    return number(h, id, 'x ≠ 0，把 ' + power('(' + power('x', -a) + ')', -b) + ' 化成 x 的一个幂，填指数。', a * b,
      opts('幂的乘方要把内外层指数相乘。', '先把内层看成 x<sup>−' + a + '</sup>，对它取 ' + b +
        ' 次幂后指数为 −' + a * b + '。外层的负指数还要取倒数，最终指数为 ' + a * b + '。'));
  });

  skill('integer_exp_properties', '判断负指数的等价式', function (h, id) {
    var a = h.int(id, 2, 15);
    return h.multi(id, 'x ≠ 0，选出必定等于 x<sup>−' + a + '</sup> 的式子。',
      ['1 ÷ x^' + a, 'x^2 ÷ x^' + (a + 2)], ['−x^' + a, 'x^' + a + ' ÷ 1'],
      opts('用倒数或分子、分母的指数差来识别。', '第一种是正指数幂的倒数。第二种的指数是 2 − ' + (a + 2) + ' = −' + a +
        '。只写负号会改变幂的符号，除以 1 则仍是正指数幂。'));
  });

  skill('scientific', '写成规范的科学计数法', function (h, id) {
    var a = h.int(id, 11, 87), n = h.int(id + 'n', 3, 6), c = a / 10;
    var e = ' × 10^';
    return choice(h, id, '用科学计数法表示 ' + a * Math.pow(10, n - 1) + '。', c + e + n,
      [a + e + (n - 1), c + e + (n - 1), c + e + (-n)],
      opts('先让系数达到 1 且小于 10，再数小数点左移的位数。', '把整数的小数点左移 ' + n + ' 位得到 ' + c + '。为了保持原数大小，乘以 ' + power(10, n) + '。'));
  });

  skill('scientific_operations', '科学计数法的乘除', function (h, id) {
    var a = h.int(id, 3, 15), b = h.int(id + 'b', 2, 5);
    return h.match(id, '用科学计数法分别计算 6 × 10^' + a + ' 与 2 × 10^' + b + ' 的商和积。',
      [['(6 × 10^' + a + ') ÷ (2 × 10^' + b + ')', '3 × 10^' + (a - b)],
        ['(6 × 10^' + a + ') × (2 × 10^' + b + ')', '1.2 × 10^' + (a + b + 1)]],
      opts('分别处理系数和 10 的幂，最后检查系数是否在规定范围。', '相除得系数 3、指数 ' + (a - b) +
        '。相乘暂得系数 12、指数 ' + (a + b) + '；把 12 写成 1.2 × 10，指数再加 1。'));
  });

  skill('scientific_context', '用科学计数法计算数据总量', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 5), p = a * b;
    var scientific = p < 10 ? p + ' × 10^7' : p / 10 + ' × 10^8';
    return choice(h, id, '校园资料库中有 ' + a + ' × 10³ 张图片，平均每张 ' + b + ' × 10⁴ 字节。总大小用科学计数法怎么写？',
      scientific, [p + ' × 10^6', p + ' × 10^12', (a + b) + ' × 10^7'].filter(function (v) { return v !== scientific; }),
      opts('总字节数是图片张数乘每张的平均字节数。', '系数乘积为 ' + p + '，原指数和是 3 + 4 = 7。' +
        (p < 10 ? '系数已符合要求。' : '系数除以 10，同时指数加 1。') + '所以总大小为 ' + scientific + ' 字节。'));
  });

  // 多项式与因式分解
  skill('poly_add', '多项式相加', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return choice(h, id, '化简 (' + poly(a, b, 2) + ') + (' + poly(1, -b, 3) + ')。', poly(a + 1, 0, 5),
      [poly(a + 1, 2 * b, 5), poly(a, 0, 5), poly(a + 1, 0, -1)],
      opts('分别找出两组二次项、一次项和常数项。', '二次项系数相加得 ' + (a + 1) + '；一次项系数互为相反数，抵消；常数相加得 5。'));
  });

  skill('poly_subtract', '多项式相减', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return h.sort(id, '按先去括号的方法化简 (' + poly(a, b, 5) + ') − (' + poly(1, -b, 2) + ')。',
      ['把后一个括号里的每项取相反数', '按次数合并同类项', '写出结果 ' + poly(a - 1, 2 * b, 3)],
      opts('减去一个多项式，等于加上它的相反式。', '第二个括号变成 −x² + ' + b + 'x − 2。相加得到二次项系数 ' + (a - 1) +
        '、一次项系数 ' + 2 * b + '、常数 3。'));
  });

  skill('monomial_product', '单项式乘多项式', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return choice(h, id, '展开 ' + a + 'x(x − ' + b + ')。', poly(a, -a * b, 0),
      [poly(a, 0, -a * b), poly(a, a * b, 0), poly(a, -b, 0)],
      opts('用外面的单项式乘里面的每一项，别漏掉 x。', a + 'x 乘 x 得 ' + a + 'x²，乘 −' + b + ' 得 ' +
        term(-a * b, 'x') + '，相加便得 ' + poly(a, -a * b, 0) + '。'));
  });

  skill('binomial_monic', '展开首项为 x 的两个二项式', function (h, id) {
    var a = h.int(id, 2, 14), b = h.int(id + 'b', 2, 6);
    return number(h, id, '展开 (x + ' + a + ')(x + ' + b + ')，所得一次项的系数是多少？', a + b,
      opts('两项相乘恰好出现一个 x 的情况有几种？', '交叉乘积为 ' + a + 'x 和 ' + b + 'x。合并后，一次项的系数是 ' + (a + b) + '。'));
  });

  skill('binomial_general', '展开有系数的二项式积', function (h, id) {
    var a = h.int(id, 2, 13), b = h.int(id + 'b', 2, 5);
    return h.match(id, '展开 (' + a + 'x + 1)(' + b + 'x + 2)，将各项与系数配对。',
      [['二次项 x²', a * b], ['一次项 x', 2 * a + b], ['常数项', 2]].map(function (p) {
        return [p[0], String(p[1]) + (a * b === 2 * a + b && p[0] === '一次项 x' ? '（两个交叉积的系数和）' :
          a * b === 2 * a + b && p[0] === '二次项 x²' ? '（两个含 x 项的系数积）' : '')];
      }),
      opts('按乘积中含 x 的个数，把四个乘积分组。', '含两个 x 的积是 ' + a * b + 'x²；含一个 x 的积为 ' +
        (2 * a) + 'x 和 ' + b + 'x；常数是 1 × 2 = 2。'));
  });

  skill('conjugate_product', '用平方差公式展开', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 5);
    var lead = a + 'x';
    return choice(h, id, '展开 (' + lead + ' + ' + b + ')(' + lead + ' − ' + b + ')。', poly(a * a, 0, -b * b),
      [poly(a * a, 0, b * b), poly(a, 0, -b * b), poly(a * a, -2 * a * b, b * b)],
      opts('两式第一项相同，第二项互为相反数，交叉项会怎样？', '两项交叉积抵消。留下 (' + lead + ')² − ' + b +
        '²，也就是 ' + poly(a * a, 0, -b * b) + '。'));
  });

  skill('factor_common', '提取单项式公因式', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return choice(h, id, '用提公因式法分解 ' + poly(a, -a * b, 0) + '。', a + 'x(x − ' + b + ')',
      [a + 'x(x + ' + b + ')', a + '(x − ' + b + ')', a + 'x(x − ' + a * b + ')'],
      opts('检查两个项都含有哪些数字和字母因数。', '公因式为 ' + a + 'x。二次项除以它剩 x，一次项除以它剩 −' + b + '，两部分结合得 ' + a + 'x(x − ' + b + ')。'));
  });

  skill('factor_common_match', '提公因式练习', function (h, id) {
    var a = h.int(id, 2, 15);
    var b = h.int(id + 'b', 2, 5);
    return h.match(id, '两个多项式的首项系数都是 ' + a + '。分别提出最大单项式公因式，再与结果配对。',
      [[a + 'x² + ' + a * b + 'x', a + 'x(x + ' + b + ')'], [a + 'x³ − ' + a * b + 'x²', a + 'x²(x − ' + b + ')']],
      opts('先找系数的公因数，字母次数取各项中的最低次数。', '两式的系数公因数都是 ' + a + '。第一式最低次数为一次，提 ' + a + 'x；第二式最低为二次，提 ' + a + 'x²。另一项分别除以公因式得到 ' + b + ' 和 −' + b + '。'));
  });

  skill('factor_monic', '用和与积分解首一二次三项式', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return choice(h, id, '因式分解 ' + poly(1, a + b, a * b) + '。', '(x + ' + a + ')(x + ' + b + ')',
      ['(x − ' + a + ')(x − ' + b + ')', '(x + ' + a + ')(x − ' + b + ')', '(x + ' + (a + b) + ')(x + 1)'],
      opts('找两个数，它们相加是一次项系数，相乘是常数项。', '因为 ' + a + ' + ' + b + ' = ' + (a + b) + ' 且 ' +
        a + ' × ' + b + ' = ' + a * b + '，展开 (x + ' + a + ')(x + ' + b + ') 可得到原式。'));
  });

  skill('factor_monic_check', '检验首一二次式的分解', function (h, id) {
    var a = h.int(id, 3, 16);
    return h.multi(id, '检查 (x + ' + a + ')(x − 2)，以下哪些是展开式的正确特征？',
      ['一次项系数是 ' + (a - 2), '常数项是 −' + 2 * a], ['一次项系数是 ' + (a + 2), '常数项是 ' + 2 * a],
      opts('常数项只来自两个括号的常数相乘，一次项来自交叉积。', '交叉项 ' + a + 'x 与 −2x 合成 ' + term(a - 2, 'x') +
        '。常数相乘是 ' + a + ' × (−2) = −' + 2 * a + '。'));
  });

  skill('factor_group', '拆项并分组分解', function (h, id) {
    var a = h.int(id, 3, 16);
    return steps(h, id, '用拆一次项、分组的方法分解 ' + poly(2, 2 * a + 1, a) + '。',
      ['写成 2x² + ' + 2 * a + 'x + x + ' + a, '分组得到 2x(x + ' + a + ') + (x + ' + a + ')', '提出相同括号，得 (2x + 1)(x + ' + a + ')'],
      ['写成 2x² + ' + (2 * a + 1) + 'x + x + ' + a],
      opts('把一次项系数拆成两个数，它们的积应是首项系数与常数项的积。', '将 ' + (2 * a + 1) + ' 拆成 ' + 2 * a +
        ' 与 1，乘积是 2 × ' + a + '。按顺序两两分组，各组提出公因式后都有 x + ' + a + '，再提出这个共同因式。'));
  });

  skill('split_middle', '选出用于分组的一次项拆法', function (h, id) {
    var a = h.int(id, 3, 16);
    return choice(h, id, '用分组法分解 ' + poly(3, 3 * a + 2, 2 * a) + ' 时，把一次项系数拆成哪一对有助于分组？',
      3 * a + ' 和 2', (['' + (3 * a + 1) + ' 和 1', '' + (3 * a - 1) + ' 和 3', '' + (3 * a + 3) + ' 和 −1']),
      opts('先让两数的和等于一次项系数，再检查它们的积。', '所选两数之和必须是 ' + (3 * a + 2) + '，积必须是 3 × ' +
        2 * a + ' = ' + 6 * a + '。' + 3 * a + ' 与 2 满足；拆项后可得 3x(x + ' + a + ') + 2(x + ' + a + ')。'));
  });

  skill('factor_difference', '分解带系数的平方差', function (h, id) {
    var a = h.int(id, 2, 13);
    return choice(h, id, '在整数系数范围内因式分解 ' + poly(a * a, 0, -1) + '。',
      '(' + a + 'x + 1)(' + a + 'x − 1)', ['(' + a + 'x − 1)²', '(' + a + 'x + 1)²', '(' + a * a + 'x + 1)(x − 1)'],
      opts('先写出两个平方的底数，再用它们的和与差。', a * a + 'x² = (' + a + 'x)²，1 = 1²，两者相减可以写成 (' +
        a + 'x + 1)(' + a + 'x − 1)。'));
  });

  skill('difference_intro', '辨认可以用平方差分解的式子', function (h, id) {
    var a = h.int(id, 2, 16);
    return h.multi(id, '在下列式子中，哪些能直接把显示出的两项作为两个平方的差来分解？',
      ['x² − ' + a * a, a * a + ' − x²'], ['x² + ' + a * a, 'x² − ' + (a * a + 1)],
      opts('本题只考虑整数系数的因式：看符号是否为差，常数是否是整数的平方。', '前两式的常数项的绝对值都是 ' + a +
        '²，且与 x² 作差，可直接用平方差公式。和式没有减号，' + (a * a + 1) + ' 也不是整数的平方。'));
  });

  skill('perfect_square', '分解完全平方三项式', function (h, id) {
    var a = h.int(id, 2, 16);
    return choice(h, id, '因式分解 ' + poly(1, -2 * a, a * a) + '。', '(x − ' + a + ')²',
      ['(x + ' + a + ')²', '(x − ' + a + ')(x + ' + a + ')', '(x − ' + 2 * a + ')²'],
      opts('先从首末两项取平方根，再确认中间项等于积的两倍且为负。', '首项和末项是 x² 与 ' + a + '²，中间项是 −2 × x × ' +
        a + '。符合 (u − v)² 的展开式，因此结果是 (x − ' + a + ')²。'));
  });

  skill('zero_product', '利用零乘积找出两个根', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return h.multi(id, '选出 (x − ' + a + ')(x + ' + b + ') = 0 的所有解。', [a, -b], [0, a + b],
      opts('积为 0 时，某一个因式必须等于 0。', '第一个因式为 0 得 x = ' + a +
        '，第二个因式为 0 得 x = −' + b + '。代入任一根都会使原式左边成为 0。'));
  });

  skill('quadratic_solve', '整理后分解求解二次方程', function (h, id) {
    var a = h.int(id, 2, 16);
    return steps(h, id, '用因式分解法解 x² = ' + a + 'x。',
      ['整理为 x² − ' + a + 'x = 0', '因式分解得 x(x − ' + a + ') = 0', '得到 x = 0 或 x = ' + a],
      ['直接两边除以 x，只得 x = ' + a],
      opts('先让右边为 0，遇到可能为零的因式不要贸然约去。', '整理后左边有公因式 x。积等于 0 时，x 和 x − ' +
        a + ' 至少一个为 0，因此两个根为 0 与 ' + a + '。'));
  });

  // 线段、角和相似三角形
  skill('segment_sum', '利用线段和列方程', function (h, id) {
    var x = h.int(id, 2, 15), a = h.int(id + 'a', 2, 7);
    return number(h, id, 'B 在线段 AC 内部，AB = x 厘米，BC = (x + ' + a + ') 厘米，AC = ' + (2 * x + a) + ' 厘米。求 AB 的长。', x,
      opts('B 把整段 AC 分成没有重叠的两段。', 'AB + BC = AC，代入得 x + (x + ' + a + ') = ' + (2 * x + a) +
        '。两边减 ' + a + ' 得 2x = ' + 2 * x + '，所以 AB 长 ' + x + ' 厘米。'));
  });

  skill('segment_mid', '利用中点的等长关系列方程', function (h, id) {
    var x = h.int(id, 3, 16), a = h.int(id + 'a', 2, 6);
    return number(h, id, 'M 是线段 AB 的中点。AM = ' + a + 'x 厘米，MB = (' + line(a - 1, x) + ') 厘米，求 x。', x,
      opts('中点把原线段分成两段同样长的线段。', '令 AM = MB，得到 ' + a + 'x = ' + line(a - 1, x) +
        '。两边同时减 ' + term(a - 1, 'x') + '，就得到 x = ' + x + '。'));
  });

  skill('vertical_angles', '利用对顶角相等求未知数', function (h, id) {
    var x = h.int(id, 5, 24);
    return number(h, id, '两条直线相交，一对对顶角分别为 (3x + 10)° 与 (2x + ' + (x + 10) + ')°。求 x。', x,
      opts('一对对顶角分别与同一个邻角互补，所以这两个角相等。', '令两个角度相等，得 3x + 10 = 2x + ' + (x + 10) +
        '。两边减 2x 再减 10，得到 x = ' + x + '。'));
  });

  skill('angle_sum', '利用角的和求未知数', function (h, id) {
    var x = h.int(id, 6, 25), b = h.int(id + 'b', 12, 28);
    return h.sort(id, '射线 OB 在 ∠AOC 内部。∠AOB = (x + 5)°，∠BOC = ' + b +
      '°，∠AOC = ' + (x + 5 + b) + '°。按先列方程再求解的次序排序。',
      ['写出 ∠AOB + ∠BOC = ∠AOC', '代入得 x + 5 + ' + b + ' = ' + (x + 5 + b), '解得 x = ' + x],
      opts('内部分割射线把一个角分成两个角，它们的度数相加。', '把两个小角的度数相加得到整个角。代入后从总度数 ' +
        (x + 5 + b) + ' 依次减去 ' + b + ' 和 5，结果是 ' + x + '。'));
  });

  skill('triangle_angle', '用三角形内角和求角', function (h, id) {
    var x = h.int(id, 31, 59), a = h.int(id + 'a', 30, 60);
    return number(h, id, '一个三角形的两个内角分别是 ' + a + '° 和 ' + (180 - a - x) + '°。第三个角是多少度？', x,
      opts('三个内角的度数之和是固定的。', '前两个角合计 ' + (180 - x) + '°，所以第三个角为 180° − ' + (180 - x) + '° = ' + x + '°。'));
  });

  skill('triangle_equal', '由等腰条件求内角', function (h, id) {
    var a = h.int(id, 16, 42) * 2;
    return h.match(id, '等腰三角形的顶角为 ' + a + '°。配对各角与度数。',
      [['顶角', a + '°'], ['一个底角', (180 - a) / 2 + '°'], ['两个底角之和', (180 - a) + '°']],
      opts('先求剩下的度数，再把它平分给相等的底角。', '内角和为 180°，扣除顶角剩 ' + (180 - a) + '°，两个底角相等，每个是 ' + (180 - a) / 2 + '°。'));
  });

  function rightTriangle(h, a, b, labels) {
    var scale = Math.min(140 / a, 82 / b);
    var x = Math.round(38 + a * scale), y = Math.round(111 - b * scale);
    return h.svg('<path d="M38 111H' + x + 'V' + y + 'Z" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>' +
      '<path d="M' + (x - 9) + ' 111v-9h9" fill="none" stroke="#334155"/>' +
      '<g font-size="13" fill="#0f172a"><text x="' + ((38 + x) / 2 - 5) + '" y="130">' + labels[0] +
      '</text><text x="' + (x + 8) + '" y="' + ((111 + y) / 2) + '">' + labels[1] +
      '</text><text x="' + ((38 + x) / 2 - 10) + '" y="' + ((111 + y) / 2 - 9) + '">' + labels[2] + '</text></g>',
      '直角三角形，底边 ' + labels[0] + '、竖直边 ' + labels[1] + '、斜边 ' + labels[2]);
  }

  function pythagoreanTriple(h, id) {
    var t = h.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
    var k = h.int(id, 1, 5);
    return [t[0] * k, t[1] * k, t[2] * k];
  }

  skill('pythagoras_hyp', '用勾股定理求斜边', function (h, id) {
    var t = pythagoreanTriple(h, id);
    return number(h, id, '如图，直角三角形的两条直角边长分别为 ' + t[0] + '、' + t[1] + '，求斜边长。', t[2],
      opts('斜边平方等于两条直角边的平方和。', '斜边平方为 ' + t[0] + '² + ' + t[1] + '² = ' + t[2] * t[2] +
        '。长度取正值，所以斜边为 ' + t[2] + '。', rightTriangle(h, t[0], t[1], [t[0], t[1], '?'])));
  });

  skill('pythagoras_leg', '用斜边和直角边求另一边', function (h, id) {
    var t = pythagoreanTriple(h, id);
    return number(h, id, '长 ' + t[2] + ' 分米的梯子靠在竖直墙面上，梯脚距墙 ' + t[0] + ' 分米，地面水平。梯顶离地多少分米？', t[1],
      opts('梯长是斜边，梯顶的高度是直角边，用平方差。', '墙与地面垂直。高度的平方是 ' + t[2] + '² − ' + t[0] + '² = ' +
        t[1] * t[1] + '，开方取正值得 ' + t[1] + ' 分米。', rightTriangle(h, t[0], t[1], [t[0], '?', t[2]])));
  });

  skill('similar_aa', '用两组等角判定相似', function (h, id) {
    var a = h.int(id, 22, 34), b = h.int(id + 'b', 42, 52), c = 180 - a - b;
    return choice(h, id, '在 △ABC 中，∠A = ' + a + '°、∠B = ' + b + '°。在 △DEF 中，∠D = ' + b +
      '°、∠E = ' + c + '°。哪个相似关系的顶点顺序正确？', '△ABC ∽ △FDE',
      ['△ABC ∽ △DEF', '△ABC ∽ △FED', '△ABC ∽ △DFE'],
      opts('先配对两个直接已知或可由内角和求出的相等角。', '∠B 与 ∠D 同为 ' + b + '°。由内角和得 ∠C = ' + c +
        '°，对应 ∠E；剩下 ∠A 对应 ∠F。两组对应角相等，故 △ABC ∽ △FDE。'));
  });

  skill('similar_sss', '用三边成比例判定相似', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return h.multi(id, '哪些三角形与三边为 ' + [3 * a, 4 * a, 5 * a].join('、') + ' 的三角形相似？',
      [[3 * b, 4 * b, 5 * b].join('、'), [6 * b, 8 * b, 10 * b].join('、')],
      [[3 * b, 4 * b, 6 * b].join('、'), [6 * b, 9 * b, 10 * b].join('、')],
      opts('按长度从小到大配对，再比较三个比是否相等。', '原三边比约成 3:4:5。前两种各自约分也得到 3:4:5；另外两种的三边不能用同一个倍数从 3、4、5 得到。'));
  });

  skill('similar_side', '用相似比求对应边', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 2, 6);
    return number(h, id, '△ABC ∽ △DEF，AB = ' + a + ' cm，DE = ' + a * b + ' cm，AC = ' + (a + 2) +
      ' cm。DF 长几厘米？', (a + 2) * b,
      opts('按顶点次序找出对应边，然后用 AB 和 DE 求放大的倍数。', 'A 对应 D，B 对应 E，C 对应 F。DE 是 AB 的 ' + b +
        ' 倍，因此 DF 是 AC 的 ' + b + ' 倍，长 ' + (a + 2) * b + ' cm。'));
  });

  skill('similar_shadow', '用相似三角形测量高度', function (h, id) {
    var a = h.int(id, 3, 16), b = h.int(id + 'b', 2, 6);
    return number(h, id, '同一时刻，水平操场上高 ' + b + ' 米的直杆影长 2 米，竖直旗杆影长 ' + 2 * a +
      ' 米。按平行的太阳光线计算，旗杆高多少米？', a * b,
      opts('杆与地面垂直，阳光与地面的夹角也相同，可得到相似直角三角形。', '两三角形一组角同为直角，另一组光线与地面的夹角相等。旗杆影长是直杆影长的 ' +
        a + ' 倍，高度同比放大到 ' + a + ' × ' + b + ' = ' + a * b + ' 米。'));
  });

  function card(intro, formulaHtml, exampleTitle, exampleSteps, tip) {
    return { intro: intro, formulaHtml: formulaHtml, exampleTitle: exampleTitle, exampleSteps: exampleSteps, tip: tip };
  }

  function level(title, icon, names, khan, lesson) {
    return { title: title, icon: icon, skills: names.split(' ').map(function (s) { return 'algb_' + s; }), khan: khan, lesson: lesson };
  }

  function guide(title, body) {
    return { title: title, body: body };
  }

  function unit(n, khan, title, icon, subtitle, realm, landmarks, guidebook, levels) {
    var id = 'algb_u' + n;
    levels.forEach(function (l, i) {
      l.isBoss = i === levels.length - 1;
      l.id = l.isBoss ? id + '_boss' : id + '_l' + (i + 1);
    });
    return {
      id: id, khan: khan, title: title, icon: icon, subtitle: subtitle,
      realm: { ascend: realm[0], galaxy: realm[1] },
      landmarks: landmarks,
      guidebook: guidebook, levels: levels
    };
  }

  global.MathContent.register('algb', {
    id: 'algb', slug: 'algebra-basics', title: '代数基础', order: 11,
    khanRef: '可汗中文版 · 代数基础', khanUrl: 'https://zh.khanacademy.org/math/algebra-basics',
    realm: { ascend: '代数问道境', galaxy: '代数启航星' },
    skills: skills,
    units: [
      unit(1, 'basic-alg-foundations', '数与运算', '🔢', '搭稳有理数、百分数和基础面积的计算。', ['数海初航', '算术星湾'], [{ ico: '🧭', text: '数轴湾' }, { ico: '🥧', text: '分数台' }], [
        guide('有理数', '数轴先区分方向和大小。异号相加取绝对值差，乘除则先定符号。'),
        guide('乘方与根', '指数记录重复相乘的次数。求算术平方根是在反问哪个非负数平方后得到原数。'),
        guide('分数与百分数', '分数的分母给出每一份的大小。百分数以一百为整体，换写形式时数值不变。'),
        guide('图形计量', '三角形面积用底与对应的高，圆的周长用半径算边界长度。面积单位是平方单位，和周长单位不同。')
      ], [
        level('负数的位置与加减', '🧭', 'locate add_signed subtract_signed', ['number_line_2', 'adding_negative_numbers', 'adding_and_subtracting_negative_numbers'],
          card('数轴右边的数更大。加一个负数可以理解为向左移动。', '减去负数等于加上它的相反数。', '计算 −5 − (−3)', ['先站在 −5。', '减去 −3 等于加 3。', '向右三格到 −2。'], '减号和括号里的负号各有含义。')),
        level('有理数乘除', '✖️', 'multiply_signed divide_signed', ['multiplying_and_dividing_negative_numbers', 'dividing-negative-numbers'],
          card('乘除先按绝对值计算大小。再用因数或除数与被除数的符号确定结果方向。', '同号得正，异号得负。', '计算 (−18) ÷ 3', ['算 18 ÷ 3 = 6。', '被除数为负，除数为正。', '商为 −6。'], '除数不能为零。')),
        level('绝对值', '📍', 'abs abs_context', ['absolute_value', 'absolute-value-word-problems'],
          card('绝对值测量数到零的距离。方向可以为负，距离不会小于零。', '|a| ≥ 0', '气温比零下低 7 度', ['记温度为 −7 ℃。', '从 −7 到 0 相隔 7 格。', '差距为 。', '−7。', ' = 7 ℃。'], '比较两点间距离可用两数差的绝对值。')),
        level('指数的含义', '⚡', 'zero_power power_value power_substitute', ['positive_and_zero_exponents', 'exponents', 'exponents-in-expressions'],
          card('正整数指数把重复相乘压缩为幂。一串同底数幂相除时也能解释非零底数的零次幂。', 'a⁰ = 1（a ≠ 0）', '当 x = 3 时，求 x² + x⁰', ['把 x² 写成 3 × 3。', '3 不等于 0，故 x⁰ = 1。', '相加得到 10。'], '平方不是乘以 2。')),
        level('算术平方根', '🌱', 'square_root simplify_root multiply_root', ['square_roots', 'simplifying_radicals', 'multiplying_radicals'],
          card('根号表示非负的平方根。被开方数有平方因数时，可以先把它拆出来。', '√(ab) = √a·√b（a、b 非负）。', '化简 √72', ['分解 72 = 36 × 2。', '提取 √36 = 6。', '结果为 6√2。'], '根号不能对和或差逐项拆分。')),
        level('混合运算顺序', '🧩', 'operations operations_signed', ['order_of_operations_2', 'order_of_operations'],
          card('运算符有优先顺序。相同级别没有括号时从左到右。', '括号 → 乘方 → 乘除 → 加减', '计算 12 − 2(3 + 1)', ['先算 3 + 1 = 4。', '再算 2 × 4 = 8。', '最后 12 − 8 = 4。'], '不要先做 12 − 2。')),
        level('分数的四则运算', '🥧', 'fraction_add fraction_multiply fraction_divide', ['adding_and_subtracting_fractions', 'multiplying_fractions', 'dividing_fractions_2'],
          card('加减要求每份大小相同，所以先通分。乘法可先约分，除法则改乘倒数。', 'a/b ÷ c/d = a/b × d/c（b、c、d 非零）。', '计算 2/3 ÷ 4/5', ['将 4/5 倒置。', '计算 (2 × 5)/(3 × 4)。', '约分得 5/6。'], '只倒置除数。')),
        level('分数小数互化', '🔁', 'decimal_percent fraction_decimal decimal_fraction', ['relate-fractions--decimals--and-percents', 'converting_fractions_to_decimals', 'converting_decimals_to_fractions_1'],
          card('分数线可读作除号。有限小数反过来可以写成分母为十的幂的分数。', '百分数就是分母为 100 的表示法。', '把 0.45 化成分数和百分数', ['写成 45/100。', '分子分母同除以 5 得 9/20。', '分母为 100 时读作 45%。'], '不要写成 0.45%。')),
        level('理解并计算百分数', '💯', 'percent_bar percent_model find_percent percent_context', ['intro-to-percents', 'percents-from-fraction-models', 'finding_percents', 'percentage_word_problems_1'],
          card('先确定百分数所参照的整体。把百分数写成小数后，逐份相加就等于整体乘这个小数。', '部分量 = 整体量 × 百分率。', '求 80 元打七五折后多少钱', ['实际支付原价的 75%。', '把 75% 改写成 0.75。', '80 × 0.75 = 60 元。'], '七五折付 75%，不是减去 75%。')),
        level('小数四则', '🧮', 'decimal_add decimal_subtract decimal_multiply decimal_divide', ['adding_decimals_2', 'subtracting_decimals_2', 'multiplying_decimals_1', 'dividing_decimals_3'],
          card('小数加减先对齐数位。小数除法可把被除数与除数同乘一个十的幂，商不变。', '小数乘法积的小数位数先按两个因数的位数之和确定，再去末尾零。', '计算 2.4 ÷ 0.06', ['两数同乘 100。', '得到 240 ÷ 6。', '结果为 40。'], '小数点要一起移动。')),
        level('三角形的面积', '🔺', 'triangle_area triangle_height', ['area_of_triangles_1'],
          card('两个全等三角形可拼成同底同高的平行四边形。于是一个三角形的面积是平行四边形的一半。', 'S = 底 × 高 ÷ 2', '面积为 18，底为 9，求高', ['列式 18 = 9h ÷ 2。', '两边乘 2 得 36 = 9h。', '除以 9 得 h = 4。'], '斜边一般不能当高。')),
        level('圆的周长和面积', '⭕', 'circumference circle_area', ['radius_diameter_and_circumference', 'area_of_a_circle'],
          card('同一圆的直径总是半径的两倍。周长描述边界，面积描述边界内的大小。', 'd = 2r；C = 2πr；S = πr²', '直径为 8 的圆', ['半径是 4。', '周长为 2π × 4 = 8π。', '面积为 π × 4² = 16π。'], '面积公式用半径的平方。')),
        level('运算基础挑战', '🏆', 'add_signed operations fraction_divide decimal_percent percent_context circle_area', [],
          card('先识别数量表示，再选择运算顺序或图形公式。计算后用估算检查数量级是否合理。', '先把数量写成同一种表示再计算。', '80 元先打八折再减 5 元', ['八折对应 0.8。', '先算 80 × 0.8 = 64。', '再减 5 得 59 元。'], '优惠顺序以题意为准。'))
      ]),
      unit(2, 'alg-basics-algebraic-expressions', '代数表达式', '✏️', '会把数量关系写成式子，也会变形验算。', ['文字符谷', '符文星港'], [{ ico: '✏️', text: '代入亭' }, { ico: '🧱', text: '同类塔' }], [
        guide('用字母记数', '字母可以表示尚未确定的数。代入时每个同名变量都取同一个值。'),
        guide('合并同类项', '同类项的变量及指数完全相同。合并时只改变系数。'),
        guide('分配律', '一个因子乘括号中的每一项。逆用分配律就是提取公因数。'),
        guide('等价与繁分数', '恒等需要在共同定义域内总成立。繁分数可把分子除以分母，分母须非零。')
      ], [
        level('用数代入字母', '🔤', 'evaluate evaluate_product', ['evaluating_expressions_1', 'evaluating_expressions_2'],
          card('把字母换成指定的数后，表达式成为算式。代入负数时用括号保住它的符号。', '对乘方先算底数的幂，再乘系数。', 'x = −2 时求 3x² + 1', ['将 x 换成 (−2)。', '计算 (−2)² = 4。', '3 × 4 + 1 = 13。'], '3x² 不等于 (3x)²。')),
        level('把情境写成式子', '🛒', 'write_expression write_context', ['writing-expressions-with-variables-1', 'writing_expressions_1'],
          card('先弄清每个量代表什么，再把语言翻成运算。被减数和减数不能互换。', '总价 = 单价 × 数量', '单价 4 元，买 n 本，付 30 元', ['购买总价为 4n 元。', '找零等于付款减总价。', '列式 30 − 4n。'], '没有给 n 的值时，不要猜具体答案。')),
        level('合并同类项', '🧱', 'collect_signed collect_expand collect_rational', ['combining_like_terms_1', 'combining_like_terms_2', 'manipulating-linear-expressions-with-rational-coefficients'],
          card('把同一个字母部分看作同一种计量单位。只有变量和指数完全一样的项才可合并。', 'ax + bx = (a + b)x', '整理 3x + 2 − 5x', ['找出同类的两个 x 项。', '系数 3 − 5 = −2。', '写成 −2x + 2。'], '常数 2 不能与 x 项合并。')),
        level('分配律与恒等', '👐', 'distribute factor_linear equivalent', ['distributive-property-with-variables', 'factor-with-distributive-property--variables-', 'equivalent-forms-of-expressions-1'],
          card('去括号实际上是在逐项分配。将公因数提回括号外，也是同一个等式反过来读。', 'a(b + c) = ab + ac', '将 12x + 8 写成积', ['找两个系数的最大公因数 4。', '分别除以 4 得 3x、2。', '写成 4(3x + 2) 并展开检查。'], '括号内不能漏项。')),
        level('化简繁分数', '🪜', 'nested fraction_divide', ['nested-fractions'],
          card('繁分数的主分数线代表一次除法。先分别弄清整条分数线的分子与分母，再改成乘倒数。', 'A/B 表示 A ÷ B，且 B ≠ 0。', '化简繁分数', ['原式：<span class="m-frac"><span class="m-num"><span class="m-frac"><span class="m-num">3</span><span class="m-den">4</span></span></span><span class="m-den"><span class="m-frac"><span class="m-num">9</span><span class="m-den">10</span></span></span></span>。主分数线下面是 9/10。', '改乘 10/9。', '约分得 5/6。'], '不能把上下两个分数的分母直接相减。')),
        level('表达式整形挑战', '🏆', 'evaluate write_context collect_signed distribute equivalent nested', [],
          card('有些题要读式，有些题要把式子写得更简洁。去括号后再合并同类项，方便看出两个式子是否恒等。', 'a(x + b) + cx = (a + c)x + ab', '整理 2(x + 3) − x', ['展开得 2x + 6 − x。', '合并 x 项得 x + 6。', '代入 x = 4，前后都是 10。'], '代值相同只能辅助检验，不能单凭一个数证明恒等。'))
      ]),
      unit(3, 'alg-basics-linear-equations-and-inequalities', '线性方程与不等式', '⚖️', '从天平原理过渡到不等号与等量关系。', ['衡门正道', '平衡星轨'], [{ ico: '⚖️', text: '方程台' }, { ico: '🚦', text: '不等门' }], [
        guide('等式性质', '等号两侧是同一个数。对两侧做相同可逆运算，解集不会变。'),
        guide('列方程', '先用字母表示未知数量，并写出它的单位。再找一个可以从两边计算的总量。'),
        guide('不等号方向', '两边同加同减，不等号方向保留。同乘同除负数时方向翻转。'),
        guide('数量比例', '同一种单价或速度下，两数量比保持不变。两边的对应位置和单位必须一致。')
      ], [
        level('一步解方程', '⚖️', 'eq_add eq_divide', ['one_step_equations', 'linear_equations_1'],
          card('等量关系可以看成平衡的天平。两边同时撤掉相同量，或同时等分，就能单独读出未知数。', '两边同加或同减同一个数，或者同乘或同除同一个非零数，等式仍成立。', '解 4x = −20', ['明确 x 被乘以 4。', '两边同时除以 4。', '得 x = −5，乘回去验证。'], '乘除同一个数时，这个数须非零。')),
        level('两步方程与应用', '🧾', 'eq_two eq_context', ['linear_equations_2', 'linear-equation-world-problems-2'],
          card('解方程要逆着运算顺序拆开。应用题先把固定量和随未知数变化的量分开。', 'ax + b = c ⇒ ax = c − b', '配送费固定 5 元，每份 6 元，共 23 元', ['列 6x + 5 = 23。', '两边减 5 得 6x = 18。', '除以 6 得 3 份。'], '最后把答案写回实际单位。')),
        level('含括号与多步方程', '🧰', 'eq_both eq_expand', ['linear_equations_3', 'multistep_equations_with_distribution'],
          card('如果未知数出现在两边，先借助分配律去括号。再把未知数项和常数分别归到等号两边。', 'a(bx + c) = abx + ac', '解 3(x − 1) = x + 5', ['展开得 3x − 3 = x + 5。', '两边减 x 再加 3，得 2x = 8。', '两边除以 2，得 x = 4。'], '系数必须乘括号里每一项。')),
        level('一步与两步不等式', '🚦', 'ineq_one ineq_two ineq_context', ['one_step_inequalities', 'solving-2-step-inequalities', 'interpretting-solving-linear-inequalities'],
          card('不等式描述一段可能值。乘除负数相当于把数轴方向翻转，于是必须改变不等号方向。', 'a &lt; b ⇒ −a &gt; −b', '解 3 − 2x &lt; 9', ['两边减 3 得 −2x &lt; 6。', '除以 −2 并反向。', '得到 x &gt; −3。'], '严格不等号的端点不计入。')),
        level('多步不等式', '📏', 'ineq_multi ineq_two', ['linear_inequalities'],
          card('可以像解方程一样先去括号并合并。每一步要检查是否乘除负数。', '加减同量不变号，乘除负数反向。', '解 2(1 − x) ≥ 6', ['展开得 2 − 2x ≥ 6。', '减 2 得 −2x ≥ 4。', '除以 −2 得 x ≤ −2。'], '只在乘除负数时反向，不是见减号就反向。')),
        level('比例与实际问题', '🔗', 'proportion proportion_den write_proportion proportion_context', ['proportions_1', 'proportions_2', 'writing_proportions', 'constructing-proportions-to-solve-application-problems'],
          card('先找出两种保持同一比值的数量。比例的两端要用同一种排列方式。', 'a/b = c/d ⇔ ad = bc（b、d 非零）', '3 支笔 12 元，求 8 支的价钱', ['按支数/价钱列 3/12 = 8/x。', '交叉相乘得 3x = 96。', '于是 x = 32 元。'], '先统一单位，未知数在分母时还要检查非零。')),
        level('平衡方程挑战', '🏆', 'eq_add eq_context eq_expand ineq_one ineq_multi proportion_context', [],
          card('式子两边做同样处理可保持等量或大小关系。不等式中除以负数必须反向。', '列式 → 化简 → 求解 → 检验', '解 7 − 3x ≥ 1', ['两边减 7 得 −3x ≥ −6。', '同除以 −3 并反向。', 'x ≤ 2，代入 x = 2 恰得 1。'], '检验端点是否包含，不等式的解一般不止一个数。'))
      ]),
      unit(4, 'alg-basics-graphing-lines-and-slope', '直线与斜率', '📈', '用坐标、交点和斜率读懂一次关系。', ['斜岭绘卷', '直线星航'], [{ ico: '📍', text: '坐标台' }, { ico: '🛤️', text: '斜率桥' }], [
        guide('有序数对', '先横后纵是固定约定。坐标为负时分别向左或向下移动。'),
        guide('截点', '横轴截点纵坐标为零，纵轴截点横坐标为零。写截点时记得写成有序数对。'),
        guide('斜率', '取同样的起点和终点分别算纵、横增量。横增量为零时斜率不存在。'),
        guide('半平面', '直线将平面分成两部分。不等式的边界是否计入由等号决定，可用测试点验证阴影。')
      ], [
        level('坐标与直线上的点', '📍', 'quadrant coordinate line_solutions line_solution_point', ['graphing_points_2', 'plugging_in_values', 'graphing-solutions-to-two-variable-linear-equations'],
          card('一对坐标能唯一指定平面上的点。点在方程的图像上，正是因为坐标代入方程能得到真等式。', '先 x 再 y；点 (a，b) 在 y = mx + c 上当且仅当 b = ma + c。', '检验 (−1，3) 是否在 y = −2x + 1 上', ['记横坐标为 −1，纵坐标为 3。', '代入右侧得 −2(−1) + 1 = 3。', '两边相同，所以点在线上。'], '只验证 x 或只看象限都不够。')),
        level('直线的横纵截点', '✚', 'intercepts_graph intercept_calc', ['linear-function-intercepts', 'solving_for_the_x-intercept'],
          card('横轴上的点全有 y = 0，纵轴上的点全有 x = 0。求截点，就是把这个条件代入直线方程。', '横截点令 y = 0；纵截点令 x = 0。', '求 y = 2x − 6 的两个截点', ['令 y = 0，解出 x = 3。', '令 x = 0，得 y = −6。', '两个截点为 (3，0) 和 (0，−6)。'], '有序数对里不能倒写坐标。')),
        level('从图或两点求斜率', '🛝', 'slope_graph slope_points', ['slope-from-a-graph', 'slope-from-two-points'],
          card('斜率表示每走一个横向单位，纵向改变量是多少。不同线段上算出的同一直线斜率一致。', 'm = (y₂ − y₁)/(x₂ − x₁)', '直线过 (1，4) 与 (3，0)', ['横增量 3 − 1 = 2。', '纵增量 0 − 4 = −4。', '斜率为 −4 ÷ 2 = −2。'], '横与纵的两组减法必须采用同一个点序。')),
        level('水平线和竖直线', '↕️', 'axis_lines axis_point', ['horizontal-and-vertical-lines'],
          card('水平线上的纵坐标相同。竖直线上的横坐标相同，所以不能用有限数值表示它的斜率。', 'y = 常数是水平线；x = 常数是竖直线。', '区分 y = 2 与 x = −3', ['y 固定为 2，沿水平方向取点。', 'x 固定为 −3，沿竖直方向取点。', '前者斜率 0，后者斜率不存在。'], '斜率不存在不等于 0。')),
        level('认识斜截式', '📐', 'read_slope slope_point', ['slope-from-an-equation-in-slope-intercept-form', 'graph-from-slope-intercept-equation'],
          card('斜截式同时给出线的起点信息和倾斜程度。纵截距是在 x 为零时读出的 y。', 'y = mx + b：m 是斜率，b 是纵截距。', '画 y = −2x + 1', ['从纵截点 (0，1) 出发。', '向右 1，则向下 2 到 (1，−1)。', '过这两点作直线。'], '负斜率向右走时 y 减小。')),
        level('反求直线方程', '✏️', 'equation_graph equation_points', ['slope-intercept-equation-from-graph', 'slope-intercept-equation-from-two-points'],
          card('两点确定一条直线。若两点横坐标不同，可先求斜率，再代入任一点求纵截距。', '先求 m，再用 b = y − mx。', '过 (1，3) 和 (3，7) 作直线', ['斜率等于 (7 − 3)/(3 − 1) = 2。', '将 (1，3) 代入得 b = 1。', '方程为 y = 2x + 1。'], '若横坐标相同，改写成 x = 常数。')),
        level('直线不等式的阴影', '🌗', 'halfplane halfplane_read', ['graphing_inequalities_2'],
          card('边界直线两侧的点满足不同的大小关系。先画边界，再用不在边界上的测试点判定应涂哪侧。', '≤、≥ 用实线，&lt;、&gt; 用虚线。', '画 y &lt; 2x + 1', ['画出边界 y = 2x + 1，用虚线。', '测试原点：0 &lt; 1 成立。', '涂含原点的一侧。'], '不能挑边界上的点当测试点。')),
        level('直线绘图挑战', '🏆', 'coordinate intercept_calc slope_points read_slope equation_points halfplane_read', [],
          card('同一条直线既可用两个点说明，也可用斜率与截距说明。先把给出的信息换成最方便的形式。', '斜率定方向，截距定位置。', '已知 m = 2 且过 (2，1)', ['求 b = 1 − 2 × 2 = −3。', '写出 y = 2x − 3。', '求纵截点 (0，−3) 验证图。'], '斜率 2 不是纵截距 2。'))
      ]),
      unit(5, 'alg-basics-systems-of-equations', '二元一次方程组', '🔀', '用图像、消元和代入求两个条件的公共解。', ['双元合谷', '交轨星门'], [{ ico: '❎', text: '交会桥' }, { ico: '🧽', text: '消元台' }], [
        guide('公共解', '一对数要同时满足两条方程，才是方程组的解。画图时，两条直线的交点就是这样的数对。'),
        guide('加减消元', '同一个未知数的系数相同或互为相反数时，可以把两个式子相减或相加。必要时先整式同乘。'),
        guide('代入消元', '先将一个未知数表示成另一个未知数的式子。代入另一个方程后就只剩一个未知数。'),
        guide('交点个数', '相交、平行、重合依次对应一解、无解、无数解。两条直线的斜率和截距可帮助区分。')
      ], [
        level('图像与公共解', '❎', 'system_graph system_verify', ['graphing_systems_of_equations'],
          card('每条直线上的点满足对应的一条方程。如果一点同时落在两条线上，它就满足方程组的两个条件。', '公共解 ⇔ 两条直线的公共点。', '求 y = x + 1 与 y = −x + 3 的交点', ['让两个 y 相等：x + 1 = −x + 3。', '解得 x = 1，代入得 y = 2。', '检验 (1，2) 同时满足两式。'], '相交位置不清楚时用方程验算。')),
        level('加减法消元', '🧽', 'eliminate eliminate_scale', ['systems_of_equations_with_elimination_0.5', 'systems_of_equations_with_elimination'],
          card('两个等式的对应边相加或相减，仍然相等。先把一个未知数的系数配成相反数，再相加可消掉它。', '同号同系数用减法；异号同绝对值用加法。', '解 2x + y = 7，x − y = 2', ['两式相加消掉 y。', '解 3x = 9 得 x = 3。', '代入 x − y = 2，得 y = 1。'], '给方程同乘一个数时，等号两边都是所有项一起乘。')),
        level('代入法消元', '🔁', 'substitute substitute_context', ['systems_of_equations_with_substitution'],
          card('一个未知数写成另一未知数的式子后，可以把这个式子代入另一条方程。这样既保留两个约束，又只需解未知数较少的方程。', '由 y = f(x)，把另一个式子里的 y 换成 f(x)。', '解 y = x + 2，x + y = 8', ['代入得到 x + (x + 2) = 8。', '解得 x = 3。', '代回第一式得 y = 5。'], '要代入另一条方程，不能代回原式后就停。')),
        level('一解无解还是无数解', '🔎', 'system_count_graph system_construct', ['graphical-solutions-to-systems', 'constructing-consistent-and-inconsistent-system'],
          card('方程组的解个数取决于两条直线共有多少点。同斜率时，再检查两条线是否为同一条。', '不同斜率：一解；平行：无解；重合：无数解。', '比较 2x + y = 3 和 4x + 2y = 8', ['第二式同除以 2，得 2x + y = 4。', '同一个左式不能同时等于 3 和 4。', '所以直线平行、方程组无解。'], '系数按比例而常数不按比例时不是重合。')),
        level('双元合解挑战', '🏆', 'system_verify eliminate_scale substitute substitute_context system_construct', [],
          card('先观察哪一个未知数更容易消去。得到数对时，把它代入所有原方程而不是只验一个。', '加减法和代入法得到的是同一个解集。', '解 3x − y = 5，y = 2x', ['代入得到 3x − 2x = 5。', '解得 x = 5，y = 10。', '核对 15 − 10 = 5。'], '验算时保留原式的符号。'))
      ]),
      unit(6, 'alg-basics-expressions-with-exponents', '幂与科学计数法', '⚡', '用幂的运算规律比较大数和小数。', ['幂光层塔', '十进星阵'], [{ ico: '⚡', text: '幂光塔' }, { ico: '🔬', text: '微观站' }], [
        guide('同底数幂', '把幂写成重复因子就能看到指数为什么增减。只有底数相同才能直接相加减指数。'),
        guide('幂的乘方', '重复一整组幂时，一组有若干相同因子。乘方的指数相乘，积的每个因子都要乘方。'),
        guide('负整数指数', '正幂和对应的负幂相乘得到 1。负指数因此表示取倒数，而不是给结果加负号。'),
        guide('科学计数法', '非零正数写成系数乘十的整数次幂，系数至少 1 但小于 10。指数可正、可负，也可以为零。')
      ], [
        level('同底幂的乘除', '➗', 'power_product power_quotient', ['multiply-powers', 'divide-powers'],
          card('相乘时把同底数的因子集中计数。相除时先约掉同样多的分子与分母因子。', 'aᵐaⁿ = aᵐ⁺ⁿ；aᵐ/aⁿ = aᵐ⁻ⁿ（除法中 a ≠ 0）。', '化简 x⁵/x²', ['分子有 5 个因子 x。', '与分母的 2 个 x 约掉。', '余 x³（x ≠ 0）。'], '底数不同不能直接相减次数。')),
        level('幂的乘方与积商乘方', '🏗️', 'power_power power_of_product power_of_fraction', ['powers-of-powers', 'powers-of-products-and-quotients-sp', 'powers-of-products-and-quotients'],
          card('幂的乘方是把一整组乘积重复多次。原底数里是积或商时，每个因子都要随整组重复。', '(aᵐ)ⁿ = aᵐⁿ；(ab)ⁿ = aⁿbⁿ。', '展开 (3x²)³', ['(3x²) 重复相乘 3 次。', '常数得到 3³ = 27，变量得到 x⁶。', '结果为 27x⁶。'], '和的乘方不能直接像积一样逐项乘方。')),
        level('认识负整数指数', '↩️', 'negative_power integer_exp_properties', ['exponents_2'],
          card('同底数幂相乘时指数相加。一正一负的相反指数相加是零，因此两个幂互为倒数。', 'a<sup>−n</sup> = 1/a<sup>n</sup>（a ≠ 0）。', '求 5 的 −2 次幂', ['先求对应正幂 5² = 25。', '负指数换成倒数。', '结果是 1/25。'], '结果不是 −25；底数为零时不能用负指数。')),
        level('整指数幂的组合', '🧩', 'integer_exp_rule integer_exp_nested integer_exp_properties', ['exponent_rules', 'powers-of-powers-int-exp', 'properties-of-integer-exponents'],
          card('非零同底数的整指数幂仍遵循指数规律。计算后可把负指数移到另一边的分子或分母。', '(a<sup>−m</sup>)ⁿ = a<sup>−mn</sup>（a ≠ 0）。', '化简 (x<sup>−2</sup>)³ × x⁴', ['先得 x<sup>−6</sup>。', '同底相乘得 x<sup>−2</sup>。', '换成正指数为 1/x²。'], '乘方用指数相乘，乘法用指数相加。')),
        level('科学计数法的规范', '🔬', 'scientific scientific_operations', ['scientific_notation', 'multiplying_and_dividing_scientific_notation'],
          card('把小数点放到首个非零数字后面，就得到科学计数法的系数。为保持原数不变，需把移动的位数计入十的指数。', 'N = a × 10ⁿ，其中 1 ≤ a &lt; 10（N &gt; 0）。', '把 0.00072 写成科学计数法', ['把小数点向右移 4 位得 7.2。', '乘 10 的 −4 次幂抵消移动。', '得到 7.2 × 10<sup>−4</sup>。'], '0 到 1 之间的数对应负指数。')),
        level('科学计数法的应用', '📦', 'scientific_operations scientific_context', ['computing-in-scientific-notation'],
          card('先按实际含义决定要乘还是除。再分别算普通系数与十的幂，最后把系数调入规定范围。', '(a × 10ᵐ)(b × 10ⁿ) = ab × 10ᵐ⁺ⁿ。', '两万份图片每份六千字节', ['把 20000 写成 2 × 10⁴。', '系数相乘得 12，十的指数和为 7。', '12 × 10⁷ = 1.2 × 10⁸ 字节。'], '系数缩小 10 倍时，十的指数应加 1。')),
        level('幂光计数挑战', '🏆', 'power_product power_of_fraction negative_power integer_exp_nested scientific_operations scientific_context', [],
          card('指数规律和科学计数法可以共同简化长算式。保留单位，再检查结果的数量级。', '先算系数与指数，再规范系数。', '计算 (6 × 10⁸) ÷ (2 × 10³)', ['系数 6 ÷ 2 = 3。', '指数 8 − 3 = 5。', '结果 3 × 10⁵，已是规范形式。'], '除法的指数是先后相减。'))
      ]),
      unit(7, 'alg-basics-quadratics-and-polynomials', '多项式与二次方程', '🧮', '在展开、分解与解方程之间来回转换。', ['多项炼炉', '因式星环'], [{ ico: '🧱', text: '乘积坊' }, { ico: '🧲', text: '公因塔' }], [
        guide('整式加减', '先把每项的符号和字母部分读完整。多项式相减时，第二个括号里的每一项都要变号，再合并同类项。'),
        guide('展开乘积', '用分配律让一个括号里的每项乘另一括号里的每项。用平方差或完全平方公式可以更快判断哪些项抵消。'),
        guide('还原因式', '先观察各项有没有公因式。在没有公因式或提取完毕后，再考虑拆项分组、平方差或完全平方。'),
        guide('因式分解求根', '要让乘积为零，至少一个因式为零。使用这条性质前，务必先把方程移成一边为零。')
      ], [
        level('多项式加减', '➕', 'poly_add poly_subtract', ['adding_and_subtracting_polynomials', 'subtract-polynomials'],
          card('每项的升幂或降幂顺序可以改变，但符号始终跟着项。只有字母部分完全一样的项才可合并。', 'a − (b − c) = a − b + c', '计算 (2x² + 3x) − (x² − 2x)', ['去掉减号后的括号得到 2x² + 3x − x² + 2x。', '合并二次项得 x²。', '合并一次项，结果为 x² + 5x。'], '第二个括号里的每一项都要变号。')),
        level('多项式的乘法', '✖️', 'monomial_product binomial_monic binomial_general', ['finding-the-product-of-a-monomial-and-a-polynomial', 'multiplying_expressions_0.5', 'multiply-binomials-coefficient'],
          card('分配律在两个括号相乘时要用两次。每一项都必须与另一个括号的每一项相乘。', '(a + b)(c + d) = ac + ad + bc + bd', '展开 (2x + 1)(x + 3)', ['先得 2x² + 6x + x + 3。', '把 6x 和 x 合并。', '结果为 2x² + 7x + 3。'], '两个括号各有两项时，合并前通常有四项。')),
        level('特殊二项式乘积', '✨', 'conjugate_product binomial_monic', ['multiplying_expressions_1'],
          card('和与差相乘时两个交叉项互相抵消。相同二项式相乘时交叉项反而要合并。', '(a + b)(a − b) = a² − b²；(a + b)² = a² + 2ab + b²。', '展开 (x + 4)(x − 4)', ['分配得到 x² − 4x + 4x − 16。', '两个一次项恰好抵消。', '留下 x² − 16。'], '不要把 (x − 4)² 误写成 x² − 16。')),
        level('提取单项式公因式', '🧲', 'factor_common factor_common_match', ['factoring-polynomials'],
          card('先找数的最大公因数，再找每项都含有的字母。字母指数必须用各项中最低的一个，才能整除每项。', 'ab + ac = a(b + c)', '分解 12x³ − 8x²', ['系数最大公因数是 4，字母共同部分为 x²。', '除以 4x² 得 3x 与 −2。', '写成 4x²(3x − 2)。'], '若只提出 4x，括号里还有可提的 x。')),
        level('首一二次式的分解', '🧱', 'factor_monic factor_monic_check', ['factoring_polynomials_1'],
          card('展开 (x + p)(x + q) 后，一次项系数是两数的和，常数是积。逆向时用这两条同时限制 p、q。', 'x² + (p + q)x + pq = (x + p)(x + q)', '分解 x² + 7x + 12', ['列出 12 的正因数组。', '选和为 7 的 3 和 4。', '写成 (x + 3)(x + 4)，展开检验。'], '只符合积而不符合和的数组不能用。')),
        level('拆中项后分组', '🧩', 'factor_group split_middle', ['factoring_polynomials_by_grouping_1'],
          card('首项不是 x² 时，可以把一次项拆成两项。两组分别提因式后，需要出现相同的括号。', 'ax² + bx + c：找和为 b、积为 ac 的拆项系数。', '分解 2x² + 7x + 3', ['选和为 7、积为 6 的 6 和 1。', '分组成 2x(x + 3) + (x + 3)。', '提出共同括号，得 (2x + 1)(x + 3)。'], '找的是 ac 的因数对，不一定是 c 的因数对。')),
        level('平方差因式分解', '🪞', 'factor_difference difference_intro', ['factoring_difference_of_squares_2'],
          card('如果两项各是平方且中间是减号，可把它们还原为和乘差。先把两项分别认成完整的平方。', 'a² − b² = (a + b)(a − b)', '分解 9x² − 16', ['认出 9x² = (3x)²。', '认出 16 = 4²。', '写成 (3x + 4)(3x − 4)。'], '两项之间若是加号，不能用平方差公式。')),
        level('完全平方的识别', '🟰', 'perfect_square factor_difference difference_intro', ['factoring_difference_of_squares_1', 'factoring-perfect-squares'],
          card('完全平方三项式的首尾是平方，中间恰好是两者平方底数乘积的两倍。把它与只有两项的平方差区分开。', 'a² ± 2ab + b² = (a ± b)²。', '分解 x² − 10x + 25', ['首尾是 x² 与 5²。', '中项 −10x = −2·x·5。', '得到 (x − 5)²。'], '首尾是平方并不保证中项符合。')),
        level('因式分解解二次方程', '🎯', 'zero_product quadratic_solve', ['solving_quadratics_by_factoring', 'solving_quadratics_by_factoring_2'],
          card('乘积等于零时，每个因式分别提供一种可能解。先移项把右边化为零，再找出全部根。', 'ab = 0 ⇒ a = 0 或 b = 0。', '解 x² − 5x = −6', ['移项成 x² − 5x + 6 = 0。', '分解成 (x − 2)(x − 3) = 0。', '分别令因式为零，得 x = 2 或 x = 3。'], '不可直接约掉含 x 的因式，否则可能丢根。')),
        level('整式炼炉挑战', '🏆', 'poly_subtract binomial_general factor_common factor_group perfect_square quadratic_solve', [],
          card('展开是把乘积改成加法，分解是把和改回乘积。解方程时用分解找根，再用代入原式收尾。', '先提公因式，再尝试公式或分组。', '解 2x² − 8 = 0', ['提 2 得 2(x² − 4) = 0。', '用平方差得 2(x + 2)(x − 2) = 0。', 'x = −2 或 x = 2。'], '平方为 4 时有一正一负两个根。'))
      ]),
      unit(8, 'alg-basics-equations-and-geometry', '几何中的方程', '📐', '从线段与角的关系出发，计算三角形的未知量。', ['几何问尺', '测绘星谷'], [{ ico: '📏', text: '测线台' }, { ico: '⛺', text: '相似峰' }], [
        guide('线段和中点', '相邻线段组成整体可把长度直接相加。中点把线段分成相等的两部分。'),
        guide('角的等量关系', '对顶角相等来自两角各与同一邻角互补。相邻小角的和能得到它们组成的大角。'),
        guide('勾股定理', '直角三角形斜边平方等于两个直角边平方和。已知斜边求直角边，要先做平方差再开方。'),
        guide('相似比例', '相似三角形形状相同，边长按同一倍数改变。先按对应角确定对应边，再列比例。')
      ], [
        level('从线段关系求量', '📏', 'segment_sum segment_mid', ['segment_addition', 'midpoint_of_a_segment'],
          card('点在线段内部时，两段长度相加得到整段。若这个点是中点，两部分还相等。', 'B 在线段 AC 上时 AB + BC = AC；若 B 为中点，AB = BC。', 'B 是 AC 中点，AB = x + 4，BC = 2x + 1', ['写出 x + 4 = 2x + 1。', '解出 x = 3。', 'AB = BC = 7，所以 AC = 14。'], '已知 B 在中间不代表一定是中点。')),
        level('用角的关系解方程', '📐', 'vertical_angles angle_sum', ['vertical_angles_2', 'angle_addition_postulate'],
          card('对顶角共享同一个邻补角，所以彼此相等。如果一个大角由两个没有重叠的小角组成，就把两个小角加起来。', '对顶角相等；∠AOB + ∠BOC = ∠AOC（OB 在角内）。', '两个对顶角分别为 3x° 和 (x + 40)°', ['列式 3x = x + 40。', '解出 x = 20。', '两个角都是 60°。'], '对顶角是相对而非相邻的角。')),
        level('三角形内角和', '🔺', 'triangle_angle triangle_equal', ['triangle_angles_1'],
          card('在一个顶点作对边平行线，可以把三角形的三个内角拼成平角。若两条边相等，它们所对的角也相等。', 'A + B + C = 180°。', '等腰三角形顶角 44°，求底角', ['两底角之和为 180° − 44° = 136°。', '因两腰相等，两底角相等。', '每个底角都是 68°。'], '题给的是顶角还是底角，列式前要分清。')),
        level('勾股定理求边', '🪜', 'pythagoras_hyp pythagoras_leg', ['pythagorean_theorem_1'],
          card('勾股定理把直角三角形的三边平方联系起来。斜边唯一，永远在直角对面。', 'a² + b² = c²，其中 c 是斜边。', '斜边 13，一条直角边 5', ['另一边的平方等于 13² − 5²。', '计算 169 − 25 = 144。', '取正平方根，长为 12。'], '求直角边用减法，而不是把两平方相加。')),
        level('判定三角形相似', '🪞', 'similar_aa similar_sss', ['similar_triangles_1', 'similar_triangles_2'],
          card('若两组对应角相等，第三组自动相等，形状就确定了。也可以比较三组对应边是否按同一个倍数放缩。', 'AA 或三边分别成比例，均可判定相似。', '边长 3、4、5 与 6、8、10 的三角形', ['按大小顺序对应三边。', '检查 6/3、8/4、10/5 都等于 2。', '故两三角形相似，放大倍数为 2。'], '只有一组对应边成比例不足以判定相似。')),
        level('用相似比求边长', '⛺', 'similar_side similar_shadow', ['solving_similar_triangles_1', 'solving_similar_triangles_2'],
          card('相似形的对应边都按同一倍数放缩。先标出相等的角，再写边长比例可避免把对应边配错。', '对应边之比相等。', '同一时刻，1.5 米的人影长 2 米，树影长 12 米', ['阳光方向相同，两个直角三角形相似。', '影长放大倍数为 12 ÷ 2 = 6。', '树高为 1.5 × 6 = 9 米。'], '使用影子测高时还要有相同光照方向和水平地面。')),
        level('几何测量挑战', '🏆', 'segment_mid angle_sum triangle_angle pythagoras_leg similar_side similar_shadow', [],
          card('认清图中给出的关系，再翻译成方程。三角形不必画得很准，但列式必须使用真实对应量。', '等长写等式，成比例写比例，直角时可用勾股。', '直角三角形斜边 10，一直角边 6；放大后该边为 9', ['另一条直角边 √(100 − 36) = 8。', '放大倍数为 9/6 = 1.5。', '相应的这条边变为 8 × 1.5 = 12。'], '放大比作用在对应边上，不作用在角度上。'))
      ])
    ]
  });
})(window);
