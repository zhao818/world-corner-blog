/* 数学冒险课程内容：五年级。按可汗学院中文版五年级九个单元编排，含原创讲解和参数化练习。 */
(function (global) {
  'use strict';

  var skills = {};
  var units = [];

  function skill(name, title, make) {
    var id = 'g5_' + name;
    skills[id] = { title: title, make: function (h) { return make(h, id); } };
  }

  function opts(hint, explanationHtml, visualHtml) {
    return { hint: hint, explanationHtml: explanationHtml, visualHtml: visualHtml || '' };
  }

  function number(h, id, prompt, answer, hint, why, unit, visual) {
    var options = opts(hint, why, visual);
    options.numericValue = Number(answer);
    options.unit = unit || '';
    return h.keypad(id, prompt, answer, options);
  }

  function gcd(a, b) {
    a = Math.abs(a);
    while (b) {
      var rest = a % b;
      a = b;
      b = rest;
    }
    return a;
  }

  function f(h, n, d) { return h.fmt(n + '/' + d); }

  function fraction(h, id, prompt, n, d, hint, why, visual) {
    var g = gcd(n, d);
    if (g > 1) why += ' 分子、分母同除以 ' + g + '，化简为 ' + f(h, n / g, d / g) + '。';
    return h.frac(id, prompt, n / g, d / g, opts(hint, why, visual));
  }

  function choice(h, id, prompt, answer, wrong, hint, why, visual) {
    var options = opts(hint, why, visual);
    options.optionLimit = wrong.length + 1;
    return h.choice(id, prompt, answer, wrong, options);
  }

  function chooseNumber(h, id, prompt, answer, wrong, hint, why) {
    var options = opts(hint, why);
    options.optionLimit = wrong.length + 1;
    options.labels = {};
    function key(n) {
      var value = 'n' + n + '_option';
      options.labels[value] = String(n);
      return value;
    }
    return h.choice(id, prompt, key(answer), wrong.map(key), options);
  }

  function steps(h, id, prompt, ordered, wrong, hint, why, visual) {
    var chips = ordered.concat(wrong).map(function (label, i) {
      return { id: 's' + i, labelHtml: h.fmt(label) };
    });
    var q = h.steps(id, prompt, chips, ordered.map(function (_, i) { return 's' + i; }), why, visual);
    q.hint = hint;
    return q;
  }

  function card(title, names, khan, intro, formula, example, exampleSteps, tip) {
    return {
      title: title, khan: khan ? khan.split(' ') : [],
      skills: names.split(' ').map(function (name) { return 'g5_' + name; }),
      lesson: {
        intro: intro, formulaHtml: formula, exampleTitle: example,
        exampleSteps: exampleSteps.split('|'), tip: tip
      }
    };
  }

  function unit(slug, title, icon, subtitle, ascend, galaxy, landmarks, guide, levels) {
    var id = 'g5_u' + (units.length + 1);
    levels.forEach(function (level, i) {
      level.isBoss = i === levels.length - 1;
      level.id = id + (level.isBoss ? '_boss' : '_l' + (i + 1));
      level.icon = level.isBoss ? '🏆' : icon;
    });
    units.push({
      id: id, khan: 'xb919e602d1d01526:' + slug, title: title, icon: icon, subtitle: subtitle,
      realm: { ascend: ascend, galaxy: galaxy },
      landmarks: landmarks.map(function (item) { return { ico: item[0], text: item[1] }; }),
      guidebook: guide.map(function (item) { return { title: item[0], body: item[1] }; }),
      levels: levels
    });
  }

  function label(x, y, value) {
    return '<text x="' + coord(x) + '" y="' + coord(y) + '" text-anchor="middle" font-size="12" fill="#0f172a">' + value + '</text>';
  }

  function rect(x, y, w, h, fill) {
    return '<rect x="' + coord(x) + '" y="' + coord(y) + '" width="' + coord(w) + '" height="' + coord(h) +
      '" fill="' + fill + '" stroke="#475569"/>';
  }

  function coord(n) {
    return Number(Number(n).toFixed(3));
  }

  function path(d, fill, extra) {
    return '<path d="' + d.replace(/-?\d+\.\d+(?:e[+-]?\d+)?/gi, coord) +
      '" fill="' + fill + '" stroke="#475569" ' + (extra || '') + '/>';
  }

  function decimal(n, places) {
    return (n / Math.pow(10, places)).toFixed(places);
  }

  function strip(n, d, x, y, width) {
    var inner = '';
    var i;
    for (i = 0; i < d; i++) inner += rect(x + width * i / d, y, width / d, 17, i < n ? '#60a5fa' : '#ffffff');
    return inner;
  }

  skill('grid_product', '百格图看小数乘积', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    var svg = '', row, col;
    for (row = 0; row < 10; row++) {
      for (col = 0; col < 10; col++) {
        svg += rect(70 + 10 * col, 22 + 10 * row, 10, 10,
          row < a && col < b ? '#2563eb' : row < a || col < b ? '#bfdbfe' : '#ffffff');
      }
    }
    return number(h, id, '整个正方形的面积是 1。横涂 ' + decimal(a, 1) + '，竖涂 ' + decimal(b, 1) + '，重叠部分的面积是多少？',
      decimal(a * b, 2), '每个小格占整个正方形的百分之一。只数深蓝色小格。',
      '重叠的部分有 ' + a + ' 行，每行 ' + b + ' 格，共 ' + a * b + ' 格。所以乘积是 ' + decimal(a * b, 2) + '。', '',
      h.svg(svg + label(120, 140, '颜色最深的是重叠部分'), '十行十列的方格图'));
  });

  skill('repeat_decimal', '用连加理解小数乘整数', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    return number(h, id, '每根彩带长 ' + decimal(a, 1) + ' 米，' + b + ' 根共长多少米？', decimal(a * b, 1),
      '每根有几个十分之一米？先求总共有几个十分之一米。',
      b + ' 个 ' + decimal(a, 1) + ' 米可以合成 ' + a * b + ' 个十分之一米，也就是 ' + decimal(a * b, 1) + ' 米。', '米');
  });

  function product(name, title, placesA, placesB, hint) {
    skill(name, title, function (h, id) {
      var a = h.int(id, placesA > 1 ? 11 : 2, placesA > 1 ? 79 : 9);
      var b = h.int(id + 'b', 2, 19);
      var p = placesA + placesB;
      return number(h, id, '计算 ' + decimal(a, placesA) + ' × ' + decimal(b, placesB) + '。',
        decimal(a * b, p), hint, '先算整数乘积 ' + a + ' × ' + b + ' = ' + a * b + '。两个因数一共有 ' + p +
        ' 位小数，从整数积右边数 ' + p + ' 位点上小数点，位数不足就在左边补 0，得到 ' +
        decimal(a * b, p) + '。小数末尾的 0 可以去掉。');
    });
  }

  product('integer_product', '小数乘整数笔算', 1, 0, '整数因数没有小数位，只数小数因数的位数。');
  product('tenths_product', '十分位相乘', 1, 1, '十分之一乘十分之一是百分之一。先算一共有几个百分之一。');
  product('hundredths_product', '把乘积写成小数', 1, 2, '两个因数的小数位数要合起来数，整数积位数不够时在左边补 0。');
  product('standard_product', '两位小数乘一位小数', 2, 1, '先把两个因数都看成整数，算出积后再处理小数点。');
  product('long_product', '较多小数位的乘法', 3, 2, '小数位数合计后再定位。整数积末尾的 0 先保留。');

  skill('estimate_product', '估算小数乘积', function (h, id) {
    var a = h.int(id, 2, 18), b = h.int(id + 'b', 2, 9);
    return number(h, id, '把 ' + decimal(a * 10 + 1, 1) + ' 和 ' + decimal(b * 10 - 2, 1) + ' 分别四舍五入到整数，再估算两数的积。',
      a * b, '先找离每个因数最近的整数，再乘这两个整数。',
      '第一个因数的十分位是 1，舍去得到 ' + a + '。第二个因数的十分位是 8，进一得到 ' + b + '。估算结果是 ' + a * b + '。');
  });

  skill('round_product', '求积的近似数', function (h, id) {
    var a = h.int(id, 11, 49), b = h.int(id + 'b', 2, 9);
    return number(h, id, decimal(a, 1) + ' × ' + decimal(b, 1) + ' 的积保留一位小数是多少？',
      decimal(Math.floor((a * b + 5) / 10), 1), '先求准确的积，再看积的百分位。',
      '准确的积是 ' + decimal(a * b, 2) + '。百分位是 ' + a * b % 10 +
      '，按四舍五入保留一位小数得 ' + decimal(Math.floor((a * b + 5) / 10), 1) + '。');
  });

  unit('xiao-shu-cheng-fa', '小数乘法', '🧮', '用百格图理解乘积，再练习笔算、估算和取近似数。', '微数云台', '小数星港',
    [['🌸', '百格园'], ['🪜', '位值梯']], [
      ['小数乘整数', '把同样的小数相加若干次可以用乘法。计算时可先把每个加数换成十分之一或百分之一的个数。'],
      ['小数乘小数', '十分之一乘十分之一是百分之一。两个因数的小数位数相加，就是点小数点前应预留的位数。'],
      ['积的小数点', '整数积位数不够时，先在前面补 0 再点小数点。点好后才可以去掉小数末尾的 0。'],
      ['近似数', '估算时可以先取因数的近似数。题目要求积保留指定位数时，先算准确的积，再四舍五入。']
    ], [
      card('小数乘整数', 'grid_product repeat_decimal integer_product', 'multiply-decimals-visually multiplying-decimals-without-the-standard-algorithm-2 multiplying_decimals_0.5',
        '相同的小数连加可以写成乘法。可以把一米分成十份，先数一共有多少个十分之一米。', '每份长 × 份数 = 总长', '4 根 0.6 米的细绳',
        '每根长 6 个十分之一米。|4 根共有 6 × 4 = 24 个十分之一米。|24 个十分之一米就是 2.4 米。', '只有小数因数提供小数位。'),
      card('小数乘小数', 'tenths_product hundredths_product standard_product long_product', 'multiplying-decimals-without-the-standard-algorithm-1 multiplying-decimals-without-the-standard-algorithm-3 multiplying_decimals_1 multiplying_decimals',
        '把一个正方形横竖都平均分成十份，就得到一百小格。两条涂色带的重叠区域表示两个小数的乘积。', '小数位数相加，整数积位数不够先补 0', '0.3 × 0.4',
        '沿两个方向分别涂 3 行和 4 列。|重叠部分有 3 × 4 = 12 格，每格占整个正方形的百分之一。|12 个百分之一是 0.12。', '乘法的小数点由因数位数决定。'),
      card('估算与近似积', 'estimate_product round_product', 'estimating-with-multiplying-decimals',
        '估算可以快速判断数量级。要求保留几位小数时，要用准确积的下一位决定进舍。', '下一位满 5 进一，否则舍去', '2.3 × 0.7 保留一位小数',
        '把 2.3 和 0.7 暂看成 23 和 7。|23 × 7 = 161，两位小数得到 1.61。|百分位是 1，所以保留一位小数得 1.6。', '先舍入因数通常会改变积的近似值。'),
      card('小数乘法挑战', 'grid_product integer_product standard_product estimate_product round_product', '',
        '先辨认题目要准确值还是近似值。算完后可以用估算检查小数点是否点错。', '整数乘积 ÷ 10 的相应倍数 = 小数乘积', '0.25 × 0.4',
        '先算 25 × 4 = 100。|两个因数共有三位小数，积写为 0.100。|去掉小数末尾的 0，得到 0.1。', '先点小数点，再去掉小数末尾的 0。')
    ]);


  function quotient(name, title, makeOperands, hint) {
    skill(name, title, function (h, id) {
      var a = h.int(id, 3, 26), b = h.int(id + 'b', 2, 9);
      var q = makeOperands(a, b);
      var shift = Math.pow(10, q[3]);
      var dividend = Number((Number(q[0]) * shift).toFixed(4));
      var divisor = Number((Number(q[1]) * shift).toFixed(4));
      var reason = q[3] ? '被除数和除数同时乘 ' + shift + '，商不变。' : '除数已经是整数。';
      return number(h, id, '计算 ' + q[0] + ' ÷ ' + q[1] + '。', q[2], hint,
        reason + '算 ' + dividend + ' ÷ ' + divisor + ' = ' + q[2] + '，因为 ' + divisor + ' × ' + q[2] + ' = ' + dividend + '。');
    });
  }

  quotient('divide_integer', '小数除以一位整数', function (a, b) {
    return [decimal(a * b, 1), b, decimal(a, 1), 0];
  }, '笔算时，商的小数点与被除数的小数点对齐。');
  quotient('append_zero', '整数相除添零', function (a) {
    return [a, 4, decimal(a * 25, 2), 0];
  }, '个位除完还有余数，就点小数点，在余数右边添 0 继续除。');
  quotient('two_digit_divisor', '除数是两位整数', function (a, b) {
    return [a * b, b * 10, decimal(a, 1), 0];
  }, '整数部分不够商 1 时，先写 0，再试商到十分位。');
  quotient('large_divisor', '整数不够商一时继续除', function (a, b) {
    return [a * b, b * 100, decimal(a, 2), 0];
  }, '个位商 0 后，记得写小数点。');
  quotient('hundredths_division', '百分位上的商', function (a, b) {
    return [decimal(a * b, 2), b, decimal(a, 2), 0];
  }, '如果十分位也不够商 1，就用 0 占住十分位。');
  skill('factor_ten_division', '把除数拆成两个因数', function (h, id) {
    var a = h.int(id, 6, 35), b = h.int(id + 'b', 2, 9);
    return number(h, id, '计算 ' + decimal(a * b, 1) + ' ÷ ' + b * 10 + '。', decimal(a, 2),
      '先除以 ' + b + '，再把得到的数缩小到原来的十分之一。',
      '除数是 ' + b + ' × 10。先除以 ' + b + ' 得 ' + decimal(a, 1) + '，再除以 10 得 ' + decimal(a, 2) + '。');
  });
  quotient('move_one', '除以一位小数', function (a, b) {
    return [decimal(a * b, 1), decimal(b, 1), a, 1];
  }, '两数的小数点都右移一位。');
  quotient('move_and_continue', '移动小数点后继续除', function (a, b) {
    return [decimal(a * b, 2), decimal(b, 1), decimal(a, 1), 1];
  }, '把除数变成整数后，被除数仍可能带小数。');
  quotient('move_two', '除以两位小数', function (a, b) {
    return [decimal(a * (b + 10), 2), decimal(b + 10, 2), a, 2];
  }, '把百分之一作为新单位，两数同时扩大 100 倍。');
  quotient('move_three', '除以三位小数', function (a, b) {
    return [decimal(a * (b + 10), 3), decimal(b + 10, 3), a, 3];
  }, '看除数有几位小数，决定两个数一起移几位。');
  quotient('integer_by_decimal', '整数除以小数', function (a, b) {
    return [a * b, decimal(b, 1), a * 10, 1];
  }, '整数也可以看成末尾有小数点，右移时用 0 补位。');
  quotient('divide_by_place', '除以零点一或零点零一', function (a, b) {
    var p = b % 2 + 1;
    return [a, decimal(1, p), a * Math.pow(10, p), p];
  }, '想一想，每个 1 里面有几个这样的除数。');
  quotient('mixed_places', '两数小数位数不同时相除', function (a, b) {
    return [decimal(a * (b + 10), 3), decimal(b + 10, 2), decimal(a, 1), 2];
  }, '由除数决定移动的位数，别把被除数的小数点移过头。');

  skill('estimate_quotient', '用易除的数估商', function (h, id) {
    var a = h.int(id, 4, 18), b = h.int(id + 'b', 2, 6);
    return number(h, id, '把 ' + decimal(a * b * 10 + 2, 1) + ' ÷ ' + decimal(b * 10 - 1, 1) +
      ' 的被除数和除数分别四舍五入到整数，再估算商。', a,
      '先按照题目指定的方法取近似数，再用整数除法。',
      '被除数最接近 ' + a * b + '，除数最接近 ' + b + '。估算商是 ' + a * b + ' ÷ ' + b + ' = ' + a + '。');
  });

  skill('round_quotient', '循环小数商取近似值', function (h, id) {
    var a = h.int(id, 1, 25), r = h.int(id + 'r', 1, 2);
    var result = decimal(a * 10 + (r === 1 ? 3 : 7), 1);
    return number(h, id, '计算 ' + (3 * a + r) + ' ÷ 3，商保留一位小数。', result,
      '至少算到百分位，再决定十分位进不进一。',
      '整数部分是 ' + a + '，余 ' + r + '。余数添 0 继续除，每一步余数仍是 ' + r +
      '，小数位反复出现 ' + r * 3 + '。看百分位，四舍五入得 ' + result + '。');
  });

  unit('xiao-shu-chu-fa', '小数除法', '➗', '练习添零、移动小数点和求商的近似数。', '商泉秘径', '除法星桥',
    [['💧', '添零泉'], ['🚪', '移点门']], [
      ['整数作除数', '按整数除法试商，商的小数点与被除数的小数点对齐。整数部分不够商 1 时要写 0，除不尽可添 0 继续除。'],
      ['小数作除数', '把被除数和除数同时乘同一个非零数，商不变。利用这条规律，把除数变成整数再计算。'],
      ['循环小数', '笔算时若某个非零余数再出现，接下来商的数字就会重复。例如 1 ÷ 3 的商是 0.333…，省略号表示 3 还会一直重复。'],
      ['商的近似数', '按要求多算一位，再四舍五入。估算时也可以用接近原数、容易相除的一组数。']
    ], [
      card('除到小数部分', 'divide_integer append_zero two_digit_divisor', 'dividing_decimals_0.5 dividing-decimals-without-the-standard-algorithm-1 dividing-decimals-without-the-standard-algorithm-2',
        '除到个位还有余数，可以把一个一换成十个十分之一。余数右边添 0 表示换成更小的计数单位。', '个位后点小数点，添 0 继续除', '7 ÷ 5',
        '个位商 1，余 2。|把 2 个一换成 20 个十分之一。|20 ÷ 5 = 4，十分位商 4，所以商是 1.4。', '添零发生在被除数的小数末尾，商要按位写。'),
      card('商的零与分步除', 'large_divisor hundredths_division factor_ten_division', 'dividing-decimals-without-the-standard-algorithm-5 dividing-decimals-without-the-standard-algorithm-3 dividing-decimals-without-the-standard-algorithm-4',
        '除到某一位不够商 1，要用 0 占位。除数是整十数时，还可以把除法拆成两次。', '除以 4 × 10 的积，相当于先除以 4，再除以 10', '16.8 ÷ 40',
        '把 40 写成 4 × 10。|16.8 ÷ 4 = 4.2。|4.2 ÷ 10 = 0.42。', '分步除的时候，两步都用除法。'),
      card('除数化成整数', 'move_one move_and_continue move_two move_three', 'dividing_decimals_1 dividing_decimals_2 dividing_decimals_3 dividing_decimals',
        '两数同时扩大相同的倍数，商不变。因此可以先消去除数的小数点。', '被除数和除数的小数点同向移动同样的位数', '1.32 ÷ 0.12',
        '0.12 要乘 100 才变成 12。|1.32 也乘 100，变成 132。|132 ÷ 12 = 11。', '只移动除数的小数点会改变商。'),
      card('整数与小数相除', 'integer_by_decimal divide_by_place mixed_places', 'dividing-decimals-without-the-standard-algorithm-6 dividing-decimals-without-the-standard-algorithm-7 dividing-decimals-without-the-standard-algorithm-8',
        '除以 0.1 就是在数有几个十分之一。除数小于 1 时，商可能比被除数更大。', '除以 0.1 等于乘 10，除以 0.01 等于乘 100', '4 ÷ 0.01',
        '0.01 乘 100 得 1。|4 也乘 100 得 400。|400 ÷ 1 = 400。', '整数右移小数点时，末尾要补 0。'),
      card('估商与循环小数', 'estimate_quotient round_quotient', 'estimating-with-dividing-decimals',
        '除法的同一个非零余数再出现时，后面的商会周期性重复。需要近似数时，按指定小数位数四舍五入。', '保留一位小数时，看百分位', '2 ÷ 3 保留一位小数',
        '个位商 0，余 2。|添 0 后商 6 又余 2，接下来一直出现 6，商是 0.666…。|百分位是 6，所以近似值为 0.7。', '循环小数写到省略号前的几个数字只是说明规律。'),
      card('小数除法挑战', 'append_zero factor_ten_division move_three integer_by_decimal round_quotient', '',
        '先看除数，再看精度要求。变换成整数除数后，可以用乘法检验准确的商。', '准确的商 × 原除数 = 原被除数', '0.84 ÷ 0.7',
        '把两数同乘 10，得到 8.4 ÷ 7。|8.4 ÷ 7 = 1.2。|用 1.2 × 0.7 = 0.84 检验。', '验算时要用原除数搭配原被除数。')
    ]);


  function expression(name, title, make, hint) {
    skill(name, title, function (h, id) {
      var a = h.int(id, 2, 9), b = h.int(id + 'b', 12, 28);
      var item = make(a, b);
      return choice(h, id, h.fmt(item[0]), item[1], item[2], hint, h.fmt(item[3]));
    });
  }

  expression('expression_product', '把倍数写成含字母的式子', function (a, b) {
    return ['x 的 ' + b + ' 倍怎样简写？', b + 'x', ['x + ' + b, 'x ÷ ' + b],
      '求倍数用乘法。x × ' + b + ' 省略乘号时，数写在字母前面，得到 ' + b + 'x。'];
  }, '求几个相同的 x 相加，可以用乘法。');
  expression('expression_total', '用字母表示购买总价', function (a, b) {
    return ['每本手帐 x 元，买 ' + a + ' 本，另花 ' + b + ' 元买包装，总价怎样表示？', a + 'x + ' + b,
      [b + 'x + ' + a, a + 'x − ' + b],
      '手帐合计 ' + a + 'x 元，包装费只加一次，得到 ' + a + 'x + ' + b + ' 元。'];
  }, '把手帐总价和一次性的包装费分开写。');
  expression('expression_order', '按运算顺序列式', function (a, b) {
    return ['先让 x 减 ' + b + '，再把所得差乘 ' + a + '，怎样列式？', a + '(x − ' + b + ')',
      [a + 'x − ' + b, a + '(x + ' + b + ')'],
      '差是 x − ' + b + '，用括号把差括起来，再整体乘 ' + a + '。'];
  }, '先算的减法需要用括号括起来。');
  expression('expression_remainder', '用式子表示剩余数量', function (a, b) {
    return ['有 ' + b + ' 米绳，每次用 x 米，用了 ' + a + ' 次，剩下多少米？', b + ' − ' + a + 'x',
      [a + 'x − ' + b, b + ' − x'],
      '共用去 ' + a + 'x 米，用原有长度减去用掉的长度，剩 ' + b + ' − ' + a + 'x 米。'];
  }, '用掉的总长度等于每次用量乘次数。');
  expression('distribute_x', '把括号外的数分给两项', function (a, b) {
    return ['展开 ' + a + '(x + ' + b + ')。', a + 'x + ' + a * b,
      [a + 'x + ' + b, 'x + ' + a * b],
      '括号里的 x 和 ' + b + ' 都要乘 ' + a + '，分别得到 ' + a + 'x 与 ' + a * b + '，再相加。'];
  }, '括号内每一项都要乘括号外的数。');
  expression('combine_x', '合并含同一字母的项', function (a, b) {
    return ['把 ' + a + 'x + ' + b + 'x 合成一项。', (a + b) + 'x', [a * b + 'x', (a + b) + ' + x'],
      a + ' 个 x 加 ' + b + ' 个 x 是 ' + (a + b) + ' 个 x，写成 ' + (a + b) + 'x。'];
  }, '只加 x 的个数。');
  expression('equivalent_x', '辨认等值式', function (a, b) {
    return ['哪一个式子与 ' + (a + 1) + 'x + ' + b + ' 恒相等？', a + 'x + x + ' + b,
      [a + 'x + ' + (b + 1), (a + 1) + '(x + ' + b + ')'],
      'x 就是 1x。' + a + 'x + x 合并后是 ' + (a + 1) + 'x，加上的 ' + b + ' 保持不变。'];
  }, '可以把一个 x 理解成一个相同的份量。');

  skill('test_solution', '代入检验方程的解', function (h, id) {
    var a = h.int(id, 2, 9), x = h.int(id + 'x', 3, 22), b = h.int(id + 'b', 1, 9);
    return choice(h, id, h.fmt('哪个数是 ' + a + 'x + ' + b + ' = ' + (a * x + b) + ' 的解？'),
      x, [x - 1, x + 1], '把候选数逐个代入方程左边，与右边比较。',
      '代入 ' + x + '，左边是 ' + a + ' × ' + x + ' + ' + b + ' = ' + (a * x + b) + '，两边相等。');
  });

  function solve(name, title, make, hint, useSteps) {
    skill(name, title, function (h, id) {
      var a = h.int(id, 2, 9), x = h.int(id + 'x', 3, 19), b = h.int(id + 'b', 2, 17);
      var item = make(a, x, b);
      var prompt = h.fmt(item[0]);
      if (useSteps) {
        return steps(h, id, prompt, item[1], [item[2]], hint, h.fmt(item[3]));
      }
      return number(h, id, prompt, item[1], hint, h.fmt(item[2]));
    });
  }

  solve('missing_factor', '乘法中的未知因数', function (a, x, b) {
    x = b % 8 + 2;
    return ['解方程 ' + a + ' × x = ' + a * x + '。', x, '等式两边同除以 ' + a + '，得到 x = ' + a * x + ' ÷ ' + a + ' = ' + x + '。'];
  }, '乘着 x 的数可以用除法消去。');
  solve('one_digit_division', '一位数作除数', function (a, x) {
    return ['解方程 x ÷ ' + a + ' = ' + x + '。', a * x, '两边同乘 ' + a + '，得到 x = ' + x + ' × ' + a + ' = ' + a * x + '。'];
  }, '被除数等于商乘除数。');
  solve('missing_divisor', '除法中的未知除数', function (a, x) {
    return ['解方程 ' + a * x + ' ÷ x = ' + a + '。', x,
      '因为除数不能是 0，两边同乘 x，得到 ' + a * x + ' = ' + a + 'x。两边再同除以 ' + a + '，得 x = ' + x + '。'];
  }, '先把“被除数 ÷ 除数 = 商”改写成乘法关系。');
  solve('add_equation', '一步加减方程', function (a, x, b) {
    return ['解方程 x − ' + b + ' = ' + (x + a) + '。', x + a + b,
      '两边同加 ' + b + '，左边恢复为 x，右边是 ' + (x + a) + ' + ' + b + ' = ' + (x + a + b) + '。'];
  }, '在两边加上同一个数，等式仍成立。');
  skill('fraction_equation', '分数一步方程', function (h, id) {
    var d = h.int(id, 5, 19), a = h.int(id + 'a', 1, d - 2);
    return fraction(h, id, h.fmt('解方程 x + ' + a + '/' + d + ' = ' + (a + 1) + '/' + d + '。'), 1, d,
      '让左边只留下 x，两边要做相同的运算。',
      '两边同时减去 ' + f(h, a, d) + '。右边同分母相减，得到 ' + f(h, 1, d) + '。');
  });
  solve('decimal_add_equation', '小数一步加减方程', function (a, x, b) {
    var addend = decimal(a, 1), total = decimal(a + x + b, 1), answer = decimal(x + b, 1);
    return ['解方程 x + ' + addend + ' = ' + total + '。', answer,
      '两边减去 ' + addend + '。右边把小数点对齐相减，得到 x = ' + answer + '。'];
  }, '减去左边的加数时，右边也要减同一个数。');
  solve('model_one', '从数量关系解一步方程', function (a, x, b) {
    return ['仓库原有 x 箱水，发出 ' + b + ' 箱后剩 ' + x + ' 箱。按顺序选出等式与解答。',
      ['x − ' + b + ' = ' + x, '两边加 ' + b, 'x = ' + (x + b)], '两边减 ' + b,
      '发出用减法，列 x − ' + b + ' = ' + x + '。两边同加 ' + b + '，得 x = ' + (x + b) + '。'];
  }, '从原有箱数里减去发出的箱数，就得到剩余箱数。', true);
  solve('multiply_equation', '一步乘法方程', function (a, x) {
    return ['解方程 ' + a + 'x = ' + a * x + '。', x,
      a + 'x 表示 ' + a + ' 份相同的 x。两边同除以 ' + a + '，每份是 ' + x + '。'];
  }, '从总量求一份，要除以份数。');
  solve('decimal_equation', '含小数的乘除方程', function (a, x) {
    return ['解方程 ' + decimal(a, 1) + ' × x = ' + decimal(a * x, 1) + '。', x,
      '两边同除以 ' + decimal(a, 1) + '。右边计算时把两数同时乘 10，得到 ' + a * x + ' ÷ ' + a + ' = ' + x + '。'];
  }, '先解方程，再用商不变的规律算小数除法。');
  expression('mistake_one', '找一步方程的错误', function (a, b) {
    return ['某同学从 x + ' + a + ' = ' + b + ' 得到 x = ' + (a + b) + '。错在哪里？',
      '右边应减去 ' + a, ['右边应乘以 ' + a, '题中 x 必须为负数'],
      '等式左边减 ' + a + ' 后才只剩 x，右边也要减 ' + a + '，正确解是 ' + (b - a) + '。'];
  }, '看看怎样消去左边的加数。');
  expression('mistake_two', '找两步方程的错误', function (a, b) {
    return ['解 ' + a + 'x + ' + b + ' = ' + (a * 4 + b) + '，先得 ' + a +
      'x = ' + a * 4 + '，再得 x = ' + a * 4 + '。哪一步有错？',
      '第二步，两边还要同除以 ' + a, ['第一步，两边应该同加 ' + b, '第一步，两边应该同乘 ' + a],
      '第一步两边同减 ' + b + ' 是对的。第二步还得同除以 ' + a + '，所以 x = 4。'];
  }, '一步一步检查，找到哪个变换没有保持等式成立。');
  solve('two_steps', '按顺序解两步方程', function (a, x, b) {
    return ['给 ' + a + 'x + ' + b + ' = ' + (a * x + b) + ' 排出解题步骤。',
      ['两边减 ' + b + '，得到 ' + a + 'x = ' + a * x, '两边除以 ' + a, 'x = ' + x],
      '两边除以 ' + b + ' 消去加数',
      '先用减法消去加数 ' + b + '，再用除法消去系数 ' + a + '，得到 x = ' + x + '。'];
  }, '先把常数加项去掉，剩下乘法关系再处理。', true);
  solve('decimal_two_steps', '解含小数的两步方程', function (a, x, b) {
    return ['解方程 ' + decimal(a, 1) + ' × x + ' + decimal(b, 1) + ' = ' + decimal(a * x + b, 1) + '。', x,
      '先把两边都减去 ' + decimal(b, 1) + '，得 ' + decimal(a, 1) + ' × x = ' + decimal(a * x, 1) +
      '。再把两边都除以 ' + decimal(a, 1) + '，得 x = ' + x + '。'];
  }, '先减去同一个小数，再除以同一个小数。');
  solve('model_two', '用两步方程求单价', function (a, x, b) {
    return ['买 ' + a + ' 本同价的笔记本，另付 ' + b + ' 元运费，共付 ' + (a * x + b) + ' 元。每本多少元？', x,
      '设每本 x 元，' + a + 'x + ' + b + ' = ' + (a * x + b) + '。先减运费，得到 ' + a * x + ' 元，再除以 ' + a + '，每本 ' + x + ' 元。'];
  }, '先区分物品总价和只付一次的运费。');
  skill('half_equation', '解含分数的两步方程', function (h, id) {
    var x = h.int(id, 4, 24), b = h.int(id + 'b', 2, 8), d = h.int(id + 'd', 3, 7);
    return number(h, id, f(h, 1, d) + h.fmt(' × x + ' + b + ' = ') + f(h, x + b * d, d) + '，解是多少？',
      x, '先减去整数，把整数写成同分母分数会更好算。再消去乘在 x 前面的分数。',
      '两边减 ' + b + '，右边是 ' + f(h, x + b * d, d) + ' − ' + f(h, b * d, d) + ' = ' + f(h, x, d) +
      '。两边再同乘 ' + d + '，得到 ' + h.fmt('x = ' + x) + '。');
  });

  unit('jian-yi-fang-cheng-2', '简易方程', '⚖️', '用字母表示数量，用等式的性质求出并检验未知数。', '等衡仙庭', '方程星盟',
    [['📜', '代数卷'], ['🗝️', '解谜门']], [
      ['字母表示数', 'x × 3 写成 3x，数写在字母前面。1x 简写为 x。'],
      ['方程与它的解', '含有未知数的等式是方程。使等式成立的未知数的值叫方程的解，求解的过程叫解方程。'],
      ['等式的性质', '两边同时加上或减去同一个数，等式仍成立。两边同时乘或除以同一个非零数，也保持相等。'],
      ['列式和验算', '先设未知数，再用题中的相等关系列方程。解出后代回原方程，并核对是否符合题意。']
    ], [
      card('用字母列式', 'expression_product expression_total expression_order expression_remainder', 'writing-expressions-with-variables-1 writing-expressions-with-variables-word-problems writing_expressions_1 writing-basic-algebraic-expressions-word-problems-2',
        '字母可以表示还不知道的量。同一个式子可以在字母取不同数时表示相同的数量关系。', '总量 = 每份数量 × 份数', '买 3 支 x 元的笔，另付 5 元',
        '笔的总价是 x × 3。|把 x × 3 写成 3x。|再加上 5 元，列式 3x + 5。', '字母和数相乘时，数写在字母前面。'),
      card('化简含字母的式子', 'distribute_x combine_x equivalent_x', 'distributive-property-with-variables combining-like-terms-0.5 equivalent-forms-of-expressions-1',
        '相同的字母表示相同的量，合并时只数共有几份。乘法分配律可以把括号打开，也可以倒过来用。', '3(x + 2) = 3x + 6；3x + 2x = 5x', '化简 3(x + 2) + x',
        '把 3 分别乘括号里的 x 和 2。|原式变成 3x + 6 + x。|合并两个含 x 的项，得到 4x + 6。', '常数 6 与 4x 不能合成一个含 x 的项。'),
      card('等式与乘除关系', 'test_solution missing_factor one_digit_division missing_divisor', 'testing-solutions-of-equations-inequalities finding-missing-factors--1-digit-multiplication- division_1 letters-and-symbols-in-multiplication-and-division-equations',
        '解方程要让未知数单独留在一边，同时保持两边相等。代回原式可以检验一个数是不是方程的解。', '乘数 = 积 ÷ 另一个乘数', '解 7x = 42',
        '7x 表示 7 乘 x。|两边同时除以 7，得 x = 6。|代入检验，7 × 6 = 42，等式成立。', '方程两边要同时做运算。'),
      card('加减方程与建模', 'add_equation fraction_equation decimal_add_equation model_one', 'one_step_equations one-step-add-sub-equations-2 equations-in-one-variable-1',
        '减去一个数后还想找回原数，就加上这个数。对于方程，两边要做相同的加减运算。', 'x + a = b，则 x = b − a', '解 x + 1/8 = 5/8',
        '要留下 x，左边减去 1/8。|右边也减去 1/8，得到 4/8。|将 4/8 约分，得 x = 1/2。', '同分母相减，分母保持不变。'),
      card('乘除方程与纠错', 'multiply_equation decimal_equation mistake_one', 'linear_equations_1 one-step-mult-div-equations-2 find-the-mistake-in-solving-one-step-equations',
        '乘法和除法能相互还原。检查一步方程时，要看两边有没有同时作同一种运算。', 'ax = b 时，两边同除以非零的 a', '解 0.4x = 2.8',
        '要消去乘着 x 的 0.4。|两边都除以 0.4，右边化成 28 ÷ 4。|得到 x = 7。', '乘着 x 的数要用除法消去。'),
      card('解两步方程', 'mistake_two two_steps decimal_two_steps half_equation', 'find-the-mistake-two-step-equations linear_equations_2 two-step-equations-with-decimals-and-fractions',
        '一个式子可能先乘后加。为了还原 x，先撤销最后一步，再处理前一步。', 'ax + b = c，先减 b，再除以 a', '解 3x + 2 = 20',
        '两边同减 2，得 3x = 18。|两边同除以 3，得 x = 6。|检验 3 × 6 + 2 = 20。', '得到 3x = 18 时还没有求出 x。'),
      card('列方程解决问题', 'model_one model_two', 'linear-equation-world-problems-2',
        '找出题中哪两种说法表示相同的量。把这两种说法用等号连接，就列出了方程。', '物品单价 × 数量 + 固定费用 = 总价', '买 4 本同价笔记本，含 6 元运费共 30 元',
        '设每本 x 元，列 4x + 6 = 30。|两边减 6，得 4x = 24。|两边除以 4，得 x = 6，即每本 6 元。', '固定费用只付一次。'),
      card('简易方程挑战', 'expression_total test_solution fraction_equation two_steps model_two', '',
        '列方程先找相等关系，解方程按相反顺序撤销运算。结果要放回原条件核对。', '检验时用解替换原方程里的未知数', '检验 4x + 5 = 29 的解',
        '两边减 5，得 4x = 24。|两边除以 4，得 x = 6。|代入 4 × 6 + 5 = 29，核对成功。', '检验应回到原方程。')
    ]);


  function parallelogram(h, b, t, missing, cut) {
    var s = Math.min(125 / b, 65 / t);
    var w = b * s, v = t * s, top = 100 - v;
    return h.svg(path('M42 100h' + w + 'l24 ' + (-v) + 'h' + (-w) + 'Z', '#bfdbfe') +
      path('M66 ' + top + 'V100', 'none', 'stroke-dasharray="4 3"') + path('M66 92h8v8', 'none') +
      (cut ? path('M66 ' + top + 'V100H42Z', '#fbbf24') +
        path('M' + (42 + w) + ' 100h24V' + top + 'Z', 'none', 'stroke-dasharray="4 3"') : '') +
      label(42 + w / 2, 119, b + ' 厘米') + label(91, top + v / 2, missing ? '?' : t + ' 厘米'),
      cut ? '左侧三角形可剪下并移到右侧虚线位置' : '平行四边形及垂直于底的高');
  }

  skill('parallelogram_area', '割补求平行四边形面积', function (h, id) {
    var b = h.int(id, 5, 22), t = h.int(id + 'h', 2, 9);
    return number(h, id, '平行四边形的底是 ' + b + ' 厘米，高是 ' + t + ' 厘米。沿图中的分界线割补，求面积。',
      b * t, '把黄色三角形平移到另一侧。拼出的长方形有多长、多宽？',
      '三角形移到右边后，长方形的长等于原底，宽等于原高。面积是 ' + b + ' × ' + t + ' = ' + b * t + ' 平方厘米。',
      '平方厘米', parallelogram(h, b, t, false, true));
  });

  skill('parallelogram_height', '由面积反求平行四边形的高', function (h, id) {
    var b = h.int(id, 5, 22), t = h.int(id + 'h', 2, 9);
    return number(h, id, '平行四边形的面积是 ' + b * t + ' 平方厘米，底是 ' + b + ' 厘米。高是多少？',
      t, '由“底 × 高 = 面积”找高。', '面积除以底，得 ' + b * t + ' ÷ ' + b + ' = ' + t + ' 厘米。',
      '厘米', parallelogram(h, b, t, true, false));
  });

  function triangle(h, b, t, mode, missing) {
    var s = Math.min(106 / b, 65 / t);
    var foot = mode === 'obtuse' ? 32 : mode === 'right' ? 62 : 62 + b * s / 2;
    var end = 62 + b * s, top = 105 - t * s;
    return h.svg(path('M62 105H' + end + 'L' + foot + ' ' + top + 'Z', '#bfdbfe') +
      (mode === 'obtuse' ? path('M32 105H62', 'none', 'stroke-dasharray="4 3"') : '') +
      (mode === 'right' ? '' : path('M' + foot + ' 105V' + top, 'none', 'stroke-dasharray="4 3"')) +
      path('M' + foot + ' 97h8v8', 'none') +
      label((62 + end) / 2, 123, missing === 'base' ? '?' : b + ' 厘米') +
      label(mode === 'acute' ? foot : foot - 23, mode === 'acute' ? top - 7 : (top + 105) / 2, t + ' 厘米'),
      '三角形、指定底边和对应的高');
  }

  skill('triangle_altitude', '找钝角三角形的高', function (h, id) {
    var b = h.int(id, 5, 22), t = h.int(id + 'h', 2, 9);
    return choice(h, id, '以图中 ' + b + ' 厘米的水平边为底，哪条线段是它的高？',
      '垂直于底边延长线的竖直虚线', ['底边向左延长的水平虚线', '连接顶点与底边右端的斜边'],
      '从对面的顶点向底边所在的直线引垂线。', '直角标记说明竖直虚线与底边所在的直线垂直。垂足在底边延长线上，高仍是顶点到垂足的线段。',
      triangle(h, b, t, 'obtuse'));
  });

  function triangleArea(name, title, mode) {
    skill(name, title, function (h, id) {
      var b = h.int(id, 5, 22), t = h.int(id + 'h', 2, 9);
      var right = mode === 'right';
      return number(h, id, (right ? '两条直角边分别长 ' : '三角形的底和对应的高分别长 ') +
        b + ' 厘米和 ' + t + ' 厘米。求面积。', b * t / 2,
        right ? '两条直角边互相垂直，可以用其中一条作底，另一条作高。' : '用底和它对应的高相乘，然后取一半。',
        (right ? '两个相同的直角三角形能拼成长方形。' : '两个完全相同的三角形能拼成等底等高的平行四边形。') +
        '一个三角形的面积是 ' + b + ' × ' + t + ' ÷ 2 = ' + b * t / 2 + ' 平方厘米。',
        '平方厘米', triangle(h, b, t, mode));
    });
  }

  triangleArea('right_triangle_area', '直角三角形面积', 'right');
  triangleArea('triangle_area', '三角形面积', 'acute');

  skill('triangle_missing', '由三角形面积求底', function (h, id) {
    var b = h.int(id, 5, 22), t = h.int(id + 'h', 2, 9);
    return number(h, id, '三角形面积是 ' + b * t / 2 + ' 平方厘米，高是 ' + t + ' 厘米。求对应的底。',
      b, '先还原成底乘高的积。', '把面积乘 2 得 ' + b * t + '，再除以高 ' + t + '，得底长 ' + b + ' 厘米。',
      '厘米', triangle(h, b, t, 'acute', 'base'));
  });

  skill('trapezoid_area', '求梯形面积', function (h, id) {
    var a = h.int(id, 3, 16), b = a + h.int(id + 'b', 3, 8), t = h.int(id + 'h', 3, 8);
    var s = Math.min(155 / b, 63 / t), x = 36 + (b - a) * s / 2, y = 106 - t * s;
    var svg = h.svg(path('M36 106h' + b * s + 'L' + (x + a * s) + ' ' + y + 'H' + x + 'Z', '#bfdbfe') +
      path('M' + x + ' ' + y + 'V106h8v-8h-8', 'none', 'stroke-dasharray="4 3"') +
      label(x + a * s / 2, y - 8, a) + label(36 + b * s / 2, 125, b) + label(x + 18, y + t * s / 2, t),
      '梯形，上底、下底和高，单位为厘米');
    return number(h, id, '梯形上底 ' + a + ' 厘米、下底 ' + b + ' 厘米、高 ' + t + ' 厘米，面积是多少？',
      (a + b) * t / 2, '把上下两底的长度先加起来。',
      '两个一样的梯形能拼成底长为 ' + (a + b) + ' 厘米、高 ' + t + ' 厘米的平行四边形。一个梯形的面积是 ' +
      (a + b) + ' × ' + t + ' ÷ 2 = ' + (a + b) * t / 2 + ' 平方厘米。', '平方厘米', svg);
  });

  skill('diagonal_area', '求菱形或筝形面积', function (h, id) {
    var a = h.int(id, 4, 18), b = h.int(id + 'b', 3, 10), kite = a % 2 === 1;
    var s = Math.min(130 / a, 80 / b), x = a * s / 2, y = b * s / (kite ? 3 : 2);
    var svg = h.svg(path('M120 25l' + x + ' ' + y + 'L120 ' + (25 + b * s) + 'l' + (-x) + ' ' +
      (y - b * s) + 'Z', '#bfdbfe') +
      path('M120 25v' + b * s + 'M' + (120 - x) + ' ' + (25 + y) + 'h' + (2 * x) +
      'M120 ' + (25 + y - 7) + 'h7v7', 'none', 'stroke-dasharray="3 2"') +
      label(120, 15, b + ' 厘米（竖）') + label(120, 130, a + ' 厘米（横）'), '两条对角线互相垂直');
    return number(h, id, (kite ? '筝形' : '菱形') + '的两条对角线互相垂直，横向长 ' + a + ' 厘米，竖向长 ' + b + ' 厘米。求面积。',
      a * b / 2, '沿横向对角线分成两个三角形，它们的高合起来有多长？',
      '两个三角形共用底 ' + a + ' 厘米，高的和是 ' + b + ' 厘米，所以总面积是 ' + a +
      ' × ' + b + ' ÷ 2 = ' + a * b / 2 + ' 平方厘米。', '平方厘米', svg);
  });

  function compositeShape(h, w, t, a, roof) {
    var s = Math.min(145 / w, 78 / (t + a));
    var x = 45, x2 = x + w * s, y = 110 - t * s, y2 = y - a * s;
    var p = roof ? (x + x2) / 2 : x;
    return h.svg(rect(x, y, w * s, t * s, '#bfdbfe') +
      path('M' + x + ' ' + y + 'H' + x2 + 'L' + p + ' ' + y2 + 'Z', '#bae6fd') +
      path('M' + p + ' ' + y2 + 'V' + y + 'h7v-7h-7', 'none', 'stroke-dasharray="3 2"') +
      label((x + x2) / 2, 129, w + ' 厘米') + label(x2 + 23, y + t * s / 2 + 4, t + ' 厘米') +
      label(p + 28, y2 + a * s / 2, a + ' 厘米'), '由长方形和三角形组成的图形');
  }

  function compositeArea(name, title, roof, asSteps) {
    skill(name, title, function (h, id) {
      var w = h.int(id, 5, 20), t = h.int(id + 't', 2, 9), a = h.int(id + 'a', 3, 9);
      var total = w * t + w * a / 2;
      var svg = compositeShape(h, w, t, a, roof);
      var prompt = (roof ? '房子形纸片' : '不规则四边形') + '可以分成底边同样长的两块。底边长 ' + w +
        ' 厘米，长方形高 ' + t + ' 厘米，三角形高 ' + a + ' 厘米。';
      var why = '下方长方形面积是 ' + w + ' × ' + t + ' = ' + w * t + '，上方三角形面积是 ' + w +
        ' × ' + a + ' ÷ 2 = ' + w * a / 2 + '。两部分相加是 ' + total + ' 平方厘米。';
      return asSteps ? steps(h, id, prompt + '按图示分割，先算下方，再算上方，最后求总面积。',
        ['求长方形面积：' + w + ' × ' + t, '求三角形面积：' + w + ' × ' + a + ' ÷ 2', '把两部分面积相加'],
        ['三角形面积用 ' + w + ' × ' + a + '，不除以 2'], '先认清分出的两块图形，再分别使用它们的面积公式。', why, svg) :
        number(h, id, prompt + '总面积是多少？', total, '上面是三角形，底乘高的积还要除以 2。', why, '平方厘米', svg);
    });
  }

  compositeArea('compose_area', '把基本图形组合起来', true, true);
  compositeArea('quadrilateral_area', '求不规则四边形面积', false, false);
  compositeArea('irregular_area', '分割不规则图形', false, true);
  compositeArea('roof_area', '求房子形图案面积', true, false);

  skill('grid_triangle', '在方格图上求面积', function (h, id) {
    var w = h.int(id, 4, 11), t = h.int(id + 't', 3, 7), off = h.int(id + 'o', 1, w - 1);
    var svg = '', x, y;
    for (x = 0; x < w; x++) {
      for (y = 0; y < t; y++) svg += rect(34 + 14 * x, 30 + 14 * y, 14, 14, '#ffffff');
    }
    svg += path('M34 ' + (30 + 14 * t) + 'h' + 14 * w + 'L' + (34 + 14 * off) + ' 30Z',
      '#38bdf866', 'stroke-width="2"') + path('M' + (34 + 14 * off) + ' 30v' + 14 * t + 'h7v-7h-7',
      'none', 'stroke-dasharray="4 3"');
    return number(h, id, '每格边长 1 厘米。三角形横底占 ' + w + ' 格，高占 ' + t + ' 格。求面积。',
      w * t / 2, '沿格线数底和高，斜边不用量。', '底 ' + w + ' 厘米，高 ' + t + ' 厘米，面积是 ' +
      w + ' × ' + t + ' ÷ 2 = ' + w * t / 2 + ' 平方厘米。', '平方厘米',
      h.svg(svg + label(110, 142, w + ' 格宽，' + t + ' 格高'), '方格中的三角形和高'));
  });

  skill('hectares', '公顷与平方千米互化', function (h, id) {
    var a = h.int(id, 2, 23);
    return number(h, id, '一片林地占地 ' + a + ' 平方千米，合多少公顷？', a * 100,
      '想想 1 平方千米里有几个 100 米见方的地块。',
      '长度和宽度各能排 10 个 100 米，所以 1 平方千米有 10 × 10 = 100 公顷。' +
      a + ' 平方千米就是 ' + a * 100 + ' 公顷。', '公顷');
  });

  unit('duo-bian-xing-mian-ji', '多边形的面积', '📐', '用割补、拼接和分割求面积，明确底与高的对应关系。', '割补云岭', '多边星原',
    [['✂️', '割补坊'], ['🔻', '三角坡']], [
      ['平行四边形', '沿高割下一块三角形，移到另一侧能拼成长方形。面积等于底乘高，等底等高的平行四边形面积相等。'],
      ['三角形', '两个完全相同的三角形能拼成等底等高的平行四边形，所以面积是底乘高的一半。钝角三角形的某些高落在底边延长线上。'],
      ['梯形和组合图形', '两个完全相同的梯形能拼成平行四边形，拼成的底是上底与下底的和。复杂图形可以先分割，再求各部分面积的和。'],
      ['面积单位', '100 米见方的正方形占 1 公顷，所以 1 公顷 = 10000 平方米。1 平方千米 = 100 公顷。']
    ], [
      card('平行四边形割补', 'parallelogram_area parallelogram_height', 'area_of_parallelograms find-missing-side-when-given-area-of-a-parallelogram',
        '平行四边形可以沿高割下一块，再平移补到另一侧。图形变成长方形，面积保持不变。', '面积 = 底 × 高<br>' +
        parallelogram(global.MathQuestHelpers, 8, 3, false, true), '底 8 厘米、高 3 厘米',
        '沿高剪下一块三角形。|把小三角形移到另一侧，拼成长 8 厘米、宽 3 厘米的长方形。|面积为 8 × 3 = 24 平方厘米。', '斜边随图形倾斜而变化，等底等高的面积相等。'),
      card('三角形的底与高', 'triangle_altitude right_triangle_area triangle_area triangle_missing', 'find-base-and-height-on-a-triangle area-of-right-triangles area_of_triangles_1 find-length-when-given-area-of-a-triangle',
        '从顶点到对应底边所在直线的垂直线段是高。两条直角边互为底和高。', '三角形面积 = 底 × 高 ÷ 2', '底 7 厘米、高 4 厘米',
        '以 7 厘米的一边为底，找到对应的 4 厘米高。|用两个相同的三角形拼成平行四边形，面积为 7 × 4 = 28 平方厘米。|取一半，得 14 平方厘米。', '高的垂足可能落在底边的延长线上。'),
      card('梯形菱形和筝形', 'trapezoid_area diagonal_area', 'areas_of_trapezoids_rhombi_and_kites',
        '两个一样的梯形可以反向拼接成长底为上下底之和的平行四边形。菱形和筝形则可以沿一条对角线分成两个三角形。', '梯形面积 = (上底 + 下底) × 高 ÷ 2', '上底 5、下底 9、高 4 的梯形',
        '拼成的平行四边形底为 5 + 9 = 14。|高仍是 4，平行四边形面积为 56。|一个梯形面积为 56 ÷ 2 = 28。', '相加的是互相平行的两条底边。'),
      card('分割与拼接', 'compose_area quadrilateral_area grid_triangle', 'composing-and-decomposing-shapes area-of-quadrilaterals-and-polygons area-of-triangles-2',
        '画一条分界线，可以把复杂图形拆成会算的基本图形。方格能帮我们量出与底垂直的高。', '总面积 = 各个互不重叠部分面积的和', '宽 6 的房子形图案',
        '按屋檐分成高为 4 的长方形和高为 3 的三角形。|下面面积是 6 × 4 = 24，上面是 6 × 3 ÷ 2 = 9。|总面积是 24 + 9 = 33。', '检查分割线经过的区域有没有被算两遍。'),
      card('组合面积与单位', 'irregular_area roof_area hectares', 'decompose-figures-to-find-area-1 decompose-shapes-to-find-area',
        '组合图形的各部分要用同一种面积单位，才能直接相加。面积单位来自两个长度方向的换算。', '1 平方千米 = 100 公顷，1 公顷 = 10000 平方米', '两块地分别是 2 平方千米和 30 公顷',
        '1 平方千米内，每排有 10 个 100 米见方的地块，共 10 排。|2 平方千米 = 200 公顷。|合计 200 + 30 = 230 公顷。', '长度进率与面积进率不同。'),
      card('多边形面积挑战', 'parallelogram_area triangle_altitude triangle_missing trapezoid_area compose_area hectares', '',
        '先找图中可直接使用的底和高，再选面积公式。遇到拼接形状，可以先补出辅助线。', '面积和 = 各部分的面积相加', '把底 8、高 3 的平行四边形沿对角线剪开',
        '原面积是 8 × 3 = 24。|两片三角形完全相同。|每片面积是 24 ÷ 2 = 12。', '同样形状和大小的两块面积相等。')
    ]);


  skill('factor_ten_product', '先乘因数再乘十', function (h, id) {
    var a = h.int(id, 2, 19), b = h.int(id + 'b', 2, 9);
    return number(h, id, '用拆因数的方法计算 ' + a + ' × ' + b * 10 + '。', a * b * 10,
      '把整十数拆成一位数乘 10，再用乘法结合律。',
      b * 10 + ' = ' + b + ' × 10，所以 ' + a + ' × ' + b * 10 + ' = (' + a + ' × ' + b + ') × 10 = ' + a * b * 10 + '。');
  });

  skill('factor_pair', '找乘积相同的因数对', function (h, id) {
    var a = h.int(id, 2, 8), b = h.int(id + 'b', 3, 19);
    return choice(h, id, '哪一对整数相乘等于 ' + a * b + '？',
      a + ' 和 ' + b, [a + ' 和 ' + (b + 1), (a + 1) + ' 和 ' + b],
      '把选项里两个数相乘，检查它们的积。',
      a + ' × ' + b + ' = ' + a * b + '，所以这两个数构成 ' + a * b + ' 的一组因数。');
  });

  skill('factor_multiple', '辨认因数和倍数的方向', function (h, id) {
    var a = h.int(id, 2, 19), b = h.int(id + 'b', 2, 9);
    return choice(h, id, '因为 ' + a * b + ' ÷ ' + a + ' = ' + b + '，下面哪句话对？',
      a * b + ' 是 ' + a + ' 的倍数', [a + ' 是 ' + a * b + ' 的倍数', a + ' 和 ' + a * b + ' 互为倍数'],
      '乘积是因数的倍数，想想这两个数谁是乘积。', a + ' × ' + b + ' = ' + a * b + '。因此 ' + a +
      ' 是 ' + a * b + ' 的因数，' + a * b + ' 是 ' + a + ' 的倍数。');
  });

  var primes = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73];

  skill('composite_pick', '找出合数', function (h, id) {
    var a = h.int(id, 2, 23), p = h.int(id + 'p', 0, primes.length - 2);
    return chooseNumber(h, id, '下面哪一个数是合数？候选数：' + [a * 2, primes[p], primes[p + 1]].sort(function (x, y) {
      return x - y;
    }).join('、') + '。', a * 2, [primes[p], primes[p + 1]], '检查哪个数有 1 和它本身之外的因数。',
      a * 2 + ' = 2 × ' + a + '。2 既不是 1，也不是 ' + a * 2 + '，因此 ' + a * 2 + ' 是合数。');
  });

  skill('prime_pick', '找出质数', function (h, id) {
    var p = h.pick(primes), a = h.int(id, 3, 24);
    return chooseNumber(h, id, '下面哪一个数是质数？候选数：' + [p, a * 2, a * 2 + 2, 1].sort(function (x, y) {
      return x - y;
    }).join('、') + '。', p, [a * 2, a * 2 + 2, 1],
      '先排除大于 2 的偶数和只有一个因数的 1。',
      a * 2 + ' 和 ' + (a * 2 + 2) + ' 都有因数 2，1 只有一个因数。' + p + ' 恰好只有 1 和自身两个因数。');
  });

  skill('multiple_three', '判断是不是三的倍数', function (h, id) {
    var a = h.int(id, 11, 72);
    var sum = Math.floor(a / 10) + a % 10;
    return choice(h, id, a + ' 是 3 的倍数吗？', sum % 3 ? '不是' : '是', [sum % 3 ? '是' : '不是'],
      '把十位和个位的数字加起来。', '各位数字的和是 ' + sum + '。这个和' + (sum % 3 ? '不是' : '是') +
      ' 3 的倍数，所以 ' + a + ' 也' + (sum % 3 ? '不是' : '是') + ' 3 的倍数。');
  });

  unit('yin-shu-he-bei-shu', '因数与倍数', '🧩', '从乘法等式认识因数对、倍数、质数和合数。', '因数竹径', '倍数星阵',
    [['🎋', '因数林'], ['💎', '质数石']], [
      ['拆出十', '6 × 30 可以写成 6 × (3 × 10)。先算 6 × 3，再乘 10，得到 180。'],
      ['因数对与倍数', '如果两个正整数的积为 24，这两个数都是 24 的因数。24 是每一个因数的倍数。'],
      ['质数与合数', '质数恰有两个正因数，即 1 和它本身。合数有两个以上的正因数，1 只有一个正因数。'],
      ['常见倍数', '个位是 0、2、4、6、8 的数是 2 的倍数，个位是 0 或 5 的数是 5 的倍数。各位数字之和是 3 的倍数时，原数也是 3 的倍数。']
    ], [
      card('因数对与整十乘法', 'factor_ten_product factor_pair factor_multiple', 'multiplying-by-taking-out-factors-of-10 factor-pairs identifying-factors-and-multiples',
        '正整数的乘法算式能同时看出因数和倍数。一个数可能有多组因数对。', 'a × b = c，则 a、b 是 c 的因数，c 是 a、b 的倍数', '8 × 30 的因数关系',
        '把 30 拆成 3 × 10。|先乘 8 × 3 = 24，再乘 10 得 240。|8 和 30 都是 240 的因数。', '说倍数时通常要说明是谁的倍数。'),
      card('质数合数与整除', 'composite_pick prime_pick multiple_three', 'composite_numbers prime_numbers',
        '把一个正整数写成两个比 1 大的整数的积，就已经找到它是合数的证据。质数只有 1 和它本身两个因数。', '1 既不是质数，也不是合数', '判断 21 是质数还是合数',
        '2 + 1 = 3，21 可以被 3 整除。|21 = 3 × 7，所以因数至少有 1、3、7、21。|因此 21 是合数。', '2 是质数，也是唯一的偶质数。'),
      card('因数倍数挑战', 'factor_ten_product factor_pair factor_multiple prime_pick multiple_three', '',
        '判断一个数有没有其他因数，可以从常见倍数入手。找到一组两个因数都大于 1 的因数对就够了。', '能写成两个大于 1 的整数的积，就是合数', '判断 35 是否为合数',
        '个位是 5，35 是 5 的倍数。|35 = 5 × 7。|5 和 7 都大于 1，因此 35 是合数。', '判断质数之前，先把 1 单独处理。')
    ]);

  function net(h, flat, w, d, t) {
    var s = Math.min(65 / (w + d), 88 / (2 * d + t));
    var a = w * s, b = d * s, c = t * s, x = 86, y = 25 + b;
    var inner = rect(x, y, a, c, '#bfdbfe') + rect(x - b, y, b, c, '#e2e8f0') +
      rect(x + a, y, b, c, '#e2e8f0') + rect(x + a + b, y, a, c, '#bfdbfe') +
      rect(x, y - b, a, b, '#a7f3d0') + rect(flat ? x + a + b : x, flat ? y - b : y + c, a, b, '#a7f3d0');
    return h.svg(inner + label(x + a / 2, 133, w + ' × ' + d + ' × ' + t + ' 厘米'), '六个面沿边展开的图形');
  }

  skill('surface_net', '从展开图求表面积', function (h, id) {
    var w = h.int(id, 4, 18), d = h.int(id + 'd', 2, 9), t = h.int(id + 't', 2, 9);
    var total = 2 * (w * d + w * t + d * t);
    return number(h, id, '图中长方体长 ' + w + ' 厘米、宽 ' + d + ' 厘米、高 ' + t + ' 厘米。求表面积。', total,
      '展开图中同色的面各有两片，先算每种面积。',
      '三种面的面积分别是 ' + w * d + '、' + w * t + '、' + d * t + ' 平方厘米，每种有两片，总计 ' + total + ' 平方厘米。',
      '平方厘米', net(h, false, w, d, t));
  });

  skill('cube_surface', '求正方体表面积', function (h, id) {
    var a = h.int(id, 2, 23);
    return number(h, id, '正方体棱长 ' + a + ' 厘米，表面积是多少？', 6 * a * a,
      '每个面都是正方形，算完一个面再数一共有几面。',
      '每个面的面积是 ' + a + ' × ' + a + ' = ' + a * a + ' 平方厘米，6 个面共 ' + 6 * a * a + ' 平方厘米。', '平方厘米');
  });

  skill('check_net', '判断正方体展开图能否折合', function (h, id) {
    var a = h.int(id, 2, 21), flat = h.int(id + 'f', 0, 1) === 1;
    return choice(h, id, '每个小正方形边长 ' + a + ' 厘米。图中六片能围成正方体吗？',
      flat ? '不能' : '能', [flat ? '能' : '不能'], '想象先把排成一行的四个面折成一圈，看看两片绿色面会在哪里。',
      flat ? '两片绿色面都在一行蓝灰色面的上方。蓝灰面围成一圈后，这两片都会盖在同一端，另一端仍是空的。' :
        '四个蓝灰色面围住四周，两片绿色面一上一下，分别盖住两端，六个面可以围成正方体。',
      net(h, flat, a, a, a));
  });

  skill('sum_faces', '无盖盒的表面积', function (h, id) {
    var w = h.int(id, 7, 23), d = h.int(id + 'd', 3, 8), t = h.int(id + 't', 2, 8);
    return number(h, id, '做一个无盖长方体盒，长 ' + w + ' 厘米、宽 ' + d + ' 厘米、高 ' + t + ' 厘米。忽略接缝，需要多大面积的纸板？',
      w * d + 2 * t * (w + d), '只数一个底面和四个侧面。',
      '底面需要 ' + w * d + ' 平方厘米，两种侧面各有两片，一共需要 ' + w * d + ' + 2 × ' + w * t +
      ' + 2 × ' + d * t + ' = ' + (w * d + 2 * t * (w + d)) + ' 平方厘米。', '平方厘米');
  });

  skill('count_cubes', '按层数单位立方体', function (h, id) {
    var rows = h.int(id, 2, 6), cols = h.int(id + 'c', 3, 8), layers = h.int(id + 'l', 2, 8);
    var svg = '', x, y;
    for (y = 0; y < rows; y++) {
      for (x = 0; x < cols; x++) svg += rect(46 + 16 * x, 25 + 16 * y, 16, 16, '#bfdbfe');
    }
    return number(h, id, '用棱长 1 厘米的小正方体搭成长方体。图中是每层的俯视图，每层 ' + rows + ' 行、' + cols +
      ' 列，一共有 ' + layers + ' 层。总体积是多少？', rows * cols * layers,
      '先数一层，再乘层数。', '每层 ' + rows + ' × ' + cols + ' = ' + rows * cols + ' 个，' +
      layers + ' 层有 ' + rows * cols * layers + ' 个。每个 1 立方厘米。', '立方厘米',
      h.svg(svg + label(120, 137, '一层的俯视图'), '每格是一个单位立方体的顶面'));
  });

  skill('box_volume', '用长宽高求体积', function (h, id) {
    var a = h.int(id, 4, 20), b = h.int(id + 'b', 3, 8), c = h.int(id + 'c', 2, 8);
    return number(h, id, '长方体长 ' + a + ' 厘米、宽 ' + b + ' 厘米、高 ' + c + ' 厘米。求体积。',
      a * b * c, '长乘宽求一层大小，再看有几层。',
      '底面积是 ' + a + ' × ' + b + ' = ' + a * b + ' 平方厘米。乘高 ' + c + ' 厘米，体积是 ' + a * b * c + ' 立方厘米。', '立方厘米');
  });

  skill('cube_volume', '求正方体体积', function (h, id) {
    var a = h.int(id, 2, 19);
    return number(h, id, '一个实心正方体的棱长是 ' + a + ' 厘米，体积是多少？', a * a * a,
      '正方体的长、宽、高都等于棱长。', '棱长连乘三次对应长、宽、高，即 ' + a + ' × ' + a + ' × ' + a +
      ' = ' + a * a * a + ' 立方厘米。', '立方厘米');
  });

  skill('stack_cubes', '分层数台阶形积木', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9), c = h.int(id + 'c', 1, a - 1);
    return number(h, id, '每块积木是 1 立方厘米。台阶下层摆满 ' + a + ' 行、' + b + ' 列，上层只摆满 ' + c +
      ' 行，每行仍有 ' + b + ' 块。求体积。', (a + c) * b, '台阶的两层分别数，别把空着的位置也算上。',
      '下层 ' + a + ' × ' + b + ' = ' + a * b + ' 块，上层 ' + c + ' × ' + b + ' = ' + c * b +
      ' 块。合起来就是 ' + (a + c) * b + ' 立方厘米。', '立方厘米');
  });

  skill('joined_volume', '把组合立体分成两个长方体', function (h, id) {
    var a = h.int(id, 5, 23), b = h.int(id + 'b', 2, 7), c = h.int(id + 'c', 2, 6);
    return steps(h, id, '台阶形木块由两块长方体叠成。下块底面积 ' + a * b + ' 平方厘米、高 ' + c + ' 厘米，上块底面积 ' +
      a + ' 平方厘米、高 ' + (c + 1) + ' 厘米。按下块、上块、合计的顺序排列步骤。',
      ['下块：' + a * b + ' × ' + c, '上块：' + a + ' × ' + (c + 1), '把两个体积相加'],
      ['直接把两个底面积相加作为总体积'], '每块都要用自己的底面积乘自己的高。',
      '下块体积是 ' + a * b * c + '，上块是 ' + a * (c + 1) + '，合计 ' + (a * b * c + a * (c + 1)) + ' 立方厘米。');
  });

  skill('volume_height', '由体积反推高度', function (h, id) {
    var a = h.int(id, 12, 37), b = h.int(id + 'b', 3, 12);
    return number(h, id, '一块长方体木料的体积是 ' + a * b + ' 立方分米，底面积是 ' + a + ' 平方分米。求高。',
      b, '知道总体积和一层的大小，想想怎样求层数。',
      '高 = 体积 ÷ 底面积 = ' + a * b + ' ÷ ' + a + ' = ' + b + ' 分米。', '分米');
  });

  skill('compare_cubes', '比较两堆单位立方体', function (h, id) {
    var a = h.int(id, 3, 13), b = h.int(id + 'b', 3, 9), c = h.int(id + 'c', 2, 5);
    return choice(h, id, '甲堆每层 ' + a * b + ' 块，共 ' + c + ' 层。乙堆每层 ' + a * c + ' 块，共 ' + (b - 1) +
      ' 层。小立方体大小相同，哪堆体积大？', '甲堆', ['乙堆', '同样大'],
      '要比总块数，每层块数和层数都要用上。',
      '甲有 ' + a * b * c + ' 块，乙有 ' + a * c * (b - 1) + ' 块，相差 ' + a * c + ' 块，所以甲堆体积大。');
  });

  skill('capacity_estimate', '选择合适的容积单位', function (h, id) {
    var item = h.pick([['汤勺', 15], ['眼药水小瓶', 10], ['饮料罐', 330], ['单人饮水杯', 250], ['试剂小瓶', 50],
      ['小瓶香水', 30], ['一口量杯', 20], ['小学生水壶', 500], ['袖珍消毒液瓶', 60], ['单盒牛奶', 200],
      ['小盒酸奶', 125], ['旅行用洗发水瓶', 80], ['一支滴管', 2], ['单人果汁瓶', 300], ['口服药小量杯', 5]]);
    return choice(h, id, '给常见的' + item[0] + '估一个容量，大约是 ' + item[1] + '。哪个单位更合适？',
      '毫升', ['升'], '普通一大瓶水约 1 升，小容器通常用更小的单位。',
      item[1] + ' 毫升是 1 升的 ' + item[1] + '/1000，符合小容器的容量。');
  });

  skill('capacity_story', '从总容积中扣除倒出的量', function (h, id) {
    var a = h.int(id, 2, 17), b = h.int(id + 'b', 2, 9);
    return number(h, id, '水壶里有 ' + a + ' 升水，倒出了 ' + b + ' 杯，每杯 100 毫升。壶里还剩多少毫升？',
      a * 1000 - b * 100, '先把壶里的升换成毫升，再算一共倒出多少。',
      a + ' 升是 ' + a * 1000 + ' 毫升。' + b + ' 杯倒出 ' + b * 100 + ' 毫升，剩 ' + (a * 1000 - b * 100) + ' 毫升。', '毫升');
  });

  skill('liters_to_ml', '升与毫升换算', function (h, id) {
    var a = h.int(id, 12, 46);
    return number(h, id, decimal(a, 1) + ' 升等于多少毫升？', a * 100,
      '把 1 升换成 1000 毫升，0.1 升是多少毫升？',
      '0.1 升是 100 毫升，' + decimal(a, 1) + ' 升里有 ' + a + ' 个 0.1 升，所以等于 ' + a * 100 + ' 毫升。', '毫升');
  });

  unit('li-fang-ti', '长方体和正方体', '📦', '认识展开图，计算表面积、体积和容积。', '立方仙阁', '方盒星舱',
    [['🧱', '积木台'], ['🫗', '量杯池']], [
      ['展开与折叠', '长方体有六个面，沿棱能展开成平面图形。判断展开图时，要看折叠后六个面能不能一一占据六个位置。'],
      ['表面积', '六个面的面积和是表面积，长方体的相对面面积相等。无盖盒按实际存在的面来算。'],
      ['体积', '体积表示物体所占空间的大小，用立方单位计量。长方体和正方体都能按底面积乘高来算。'],
      ['容积', '容积是容器内部可以容纳物体的体积，测量时应取内部尺寸。液体常用升和毫升，1 升 = 1000 毫升。']
    ], [
      card('展开图与表面积', 'surface_net cube_surface check_net sum_faces', 'surface-area surface-areas nets-of-3d-figures find-surface-area-by-adding-areas-of-faces',
        '把盒子沿棱剪开并摊平，就能看到所有的面。长方体的相对面相同，可以两两配对来算面积。', '表面积 = 2 × (长 × 宽 + 长 × 高 + 宽 × 高)', '长 5、宽 3、高 2 厘米的盒子',
        '三个方向的面面积是 15、10、6 平方厘米。|每种面有两片。|表面积是 2 × (15 + 10 + 6) = 62 平方厘米。', '若盒子没有盖，要少算一个面。'),
      card('单位立方体与体积', 'count_cubes box_volume cube_volume', 'volume_with_unit_cubes volume_1',
        '单位立方体可以用来量物体的体积。每层的方块数来自底面积，层数来自高。', '体积 = 底面积 × 高；正方体体积 = 棱长 × 棱长 × 棱长', '长 5、宽 3、高 2 厘米的长方体',
        '每层可放 5 × 3 = 15 个单位立方体。|高 2 厘米，能放两层。|一共 30 个，体积 30 立方厘米。', '体积单位写“立方厘米”。'),
      card('组合立体与应用', 'stack_cubes joined_volume volume_height compare_cubes', 'decompose-figures-to-find-volume--unit-cubes- decompose-figures-to-find-volume volume_2 volumes-with-unit-cubes',
        '台阶形立体可以分成上下两块长方体，每块的底面积和高度各自计算。比较积木时可数总块数。', '总体积 = 各块体积的和', '下层 12 块，上层 6 块',
        '每块是 1 立方厘米。|下层和上层分别占 12 和 6 立方厘米。|合在一起是 18 立方厘米。', '分块时不要把同一块空间数两遍。'),
      card('容积与换算', 'capacity_estimate capacity_story liters_to_ml', 'estimating-volume volume-word-problems-1 converting-larger-units-to-smaller-units--milliliters-and-liters-',
        '量杯里的刻度标的是能盛多少液体。升和毫升可以表示同一容量，换算后才能直接相减。', '1 升 = 1000 毫升', '1.2 升果汁倒出 300 毫升',
        '1.2 升 = 1200 毫升。|用原有量减倒出量，列 1200 − 300。|结果是 900 毫升。', '先统一单位，再计算。'),
      card('长方体与正方体挑战', 'surface_net check_net box_volume joined_volume capacity_story', '',
        '表面积数盒子的面，体积数空间里能摆的单位立方体。容积看容器内部能盛多少。', '面积用平方单位，体积用立方单位', '棱长 3 厘米的实心正方体',
        '一个面的面积是 3 × 3 = 9 平方厘米。|六个面的面积和是 54 平方厘米。|体积是 3 × 3 × 3 = 27 立方厘米。', '根据所问的是面还是空间选择公式和单位。')
    ]);


  function fractionLine(h, d, last, marked, showOne) {
    var x0 = 24, gap = 192 / last;
    var inner = path('M19 78H222l-6 -4m6 4l-6 4', 'none');
    var i, x;
    for (i = 0; i <= last; i++) {
      x = x0 + i * gap;
      inner += path('M' + x + ' 73v10', 'none');
      if (i === 0 || (showOne && i === d)) inner += label(x, 102, i === 0 ? '0' : '1');
    }
    if (marked >= 0) {
      x = x0 + marked * gap;
      inner += h.dot(coord(x), 78, '#2563eb') + label(x, 64, 'P');
    }
    return h.svg(inner, '数轴上的刻度等距，标出了原点和题目中的 P 点');
  }

  skill('equal_division', '辨认平均分', function (h, id) {
    var a = h.int(id, 2, 24);
    return choice(h, id, '一张长方形纸宽固定。下面哪种横向剪法能把纸平均分成 3 份？',
      a + '、' + a + '、' + a + ' 厘米', ([
        a + '、' + (a - 1) + '、' + (a + 1) + ' 厘米', (a - 1) + '、' + (a - 1) + '、' + (a + 2) + ' 厘米'
      ]), '宽相同，比较每份的长度。', '三份都取 ' + a + ' 厘米长时，长和宽都一样，三份面积相同。',
      h.svg(rect(24, 53, 192, 40, '#dbeafe') + label(120, 113, '整张纸长 ' + a * 3 + ' 厘米'), '未剪开的长方形纸'));
  });

  skill('read_shaded', '从涂色纸条读分数', function (h, id) {
    var d = h.int(id, 4, 16), n = h.int(id + 'n', 1, d - 1);
    return fraction(h, id, '纸条被平均分成 ' + d + ' 格。蓝色部分占整张纸条的几分之几？', n, d,
      '数涂色格数，把总格数写在分母。', '总共 ' + d + ' 格，有 ' + n + ' 格涂色，占 ' + f(h, n, d) + '。',
      h.svg(strip(n, d, 24, 62, 192), '总共 ' + d + ' 格的纸条'));
  });

  skill('more_than_one', '从两条纸带认假分数', function (h, id) {
    var d = h.int(id, 3, 15), n = h.int(id + 'n', 1, d - 1);
    return fraction(h, id, '以一整条纸带为单位“1”，两行各分 ' + d + ' 格。全部涂色部分合起来占多少？', d + n, d,
      '先数共有几个一小格，再看每格是整条的几分之几。',
      '第一行有 ' + d + ' 格，第二行有 ' + n + ' 格，共 ' + (d + n) + ' 个 ' + f(h, 1, d) + '，是 ' + f(h, d + n, d) + '。',
      h.svg(strip(d, d, 24, 47, 192) + strip(n, d, 24, 79, 192), '两条等长纸带分成同样大小的格子'));
  });

  skill('fraction_parts', '辨认分子与分母', function (h, id) {
    var d = h.int(id, 5, 19), n = h.int(id + 'n', 2, d - 1);
    return number(h, id, f(h, n, d) + ' 表示把单位“1”平均分成多少份？', d,
      '分数线上下两个数，哪个表示整个单位的等分数？',
      '分母 ' + d + ' 表示平均分成 ' + d + ' 份，分子 ' + n + ' 表示取到其中 ' + n + ' 份。', '份');
  });

  function lineRead(name, title, onePart) {
    skill(name, title, function (h, id) {
      var d = h.int(id, 4, 21), n = onePart ? 1 : h.int(id + 'n', 2, d - 1);
      return fraction(h, id, '数轴上 0 到 1 等分成 ' + d + ' 小段，点 P 表示什么分数？', n, d,
        onePart ? '找出 P 与 0 之间有几个小段。' : '从 0 开始数间隔，跳过刻度上的点。',
        '每小段是 ' + f(h, 1, d) + '，P 离 0 有 ' + n + ' 小段，所以表示 ' + f(h, n, d) + '。',
        fractionLine(h, d, d, n, true));
    });
  }

  lineRead('axis_fraction', '在数轴上读分数', false);
  lineRead('axis_unit_fraction', '在数轴上读单位分数', true);

  skill('name_unit_fraction', '由一份读单位分数', function (h, id) {
    var d = h.int(id, 3, 19);
    return fraction(h, id, '把纸条平均剪成 ' + d + ' 份，取出其中 1 份。一份占原纸条的几分之几？', 1, d,
      '等分的总份数写在分母。', '取了 1 份，分子是 1。纸条平均分为 ' + d + ' 份，分母是 ' + d + '。',
      h.svg(strip(1, d, 24, 62, 192), '纸条的等分图，第一格涂蓝'));
  });

  skill('axis_find_one', '知道分数后在数轴上找一', function (h, id) {
    var d = h.int(id, 3, 18), n = h.int(id + 'n', 1, d - 1);
    return number(h, id, '图上 P 表示 ' + f(h, n, d) + '。从 0 向右数几小段会到 1？', d,
      '先确定一小段表示几分之一，再找够一整份需要几段。',
      'P 离 0 有 ' + n + ' 小段，每段表示 ' + f(h, 1, d) + '。这样的 ' + d + ' 段正好等于 1。', '段',
      fractionLine(h, d, d + 2, n, false));
  });

  skill('fraction_integer', '把假分数写成整数', function (h, id) {
    var d = h.int(id, 3, 13), a = h.int(id + 'a', 2, 12);
    return number(h, id, f(h, a * d, d) + ' 等于哪个整数？', a,
      '每凑够和分母相同的份数，就是一整个。', '每 ' + d + ' 个 ' + f(h, 1, d) + ' 是 1。' +
      a * d + ' ÷ ' + d + ' = ' + a + '，所以这个分数是 ' + a + '。');
  });

  skill('half_quarter', '辨认一半与四分之一', function (h, id) {
    var w = h.int(id, 2, 22) * 4, quarter = h.int(id + 'q', 0, 1) === 1;
    return fraction(h, id, '一张宽 ' + w + ' 厘米的纸条先对折一次' + (quarter ? '，再沿同一方向对折一次' : '') +
      '。展开后一格占整条的几分之几？', 1, quarter ? 4 : 2, '每次对折都使相同大小的格子数翻倍。',
      quarter ? '第一次得到两等份，第二次把每个半条再分成两等份，共四份。一格是四分之一。' :
        '折痕把纸条分成大小相同的两份。一格是一半，即二分之一。');
  });

  skill('division_fraction', '把平均分的商写成分数', function (h, id) {
    var a = h.int(id, 2, 15), d = h.int(id + 'd', 3, 17);
    return fraction(h, id, '把 ' + a + ' 米彩绳平均分给 ' + d + ' 人，每人几米？用最简分数表示。', a, d,
      '用总长度除以人数，除法的两部分分别对应分数的哪一部分？',
      '每人分到 ' + a + ' ÷ ' + d + ' 米。被除数作分子，除数作分母，所以是 ' + f(h, a, d) + ' 米。');
  });

  skill('mixed_to_improper', '带分数化假分数', function (h, id) {
    var a = h.int(id, 1, 9), d = h.int(id + 'd', 3, 13), n = h.int(id + 'n', 1, d - 1);
    return fraction(h, id, '把带分数 ' + a + ' 又 ' + f(h, n, d) + ' 写成最简假分数。', a * d + n, d,
      '把整数部分拆成若干个同分母的单位分数。', a + ' 个 1 就是 ' + a * d + ' 个 ' + f(h, 1, d) +
      '，再加 ' + n + ' 个，共 ' + (a * d + n) + ' 个，得到 ' + f(h, a * d + n, d) + '。');
  });

  skill('improper_to_mixed', '从假分数找带分数的整数部分', function (h, id) {
    var a = h.int(id, 1, 17), d = h.int(id + 'd', 3, 11), n = h.int(id + 'n', 1, d - 1);
    return number(h, id, '把 ' + f(h, a * d + n, d) + ' 化成带分数，整数部分是多少？', a,
      '分子除以分母，商和余数各表示什么？', (a * d + n) + ' ÷ ' + d + ' 商 ' + a + ' 余 ' + n +
      '。商 ' + a + ' 是整数部分，余数 ' + n + ' 作分数部分的分子，再视情况约分。');
  });

  function equivModels(h, a, d, k) {
    return h.svg(strip(a, d, 25, 42, 190) + strip(a * k, d * k, 25, 83, 190) +
      label(120, 126, '两条纸带同样长'), '比较两条等长纸带的涂色部分');
  }

  skill('equivalence_visual', '用纸带看分数基本性质', function (h, id) {
    var d = h.int(id, 3, 11), a = h.int(id + 'a', 1, d - 1), k = h.int(id + 'k', 2, 3);
    return number(h, id, '两条纸带同样长。上图的蓝色部分是 ' + f(h, a, d) + '，下图分成 ' + d * k +
      ' 等份，应数出多少个蓝色小格？', a * k,
      '上面的每个格子在下图又平均分成几格？', '一个原来的格子分成 ' + k + ' 小格，所以 ' + a +
      ' 个蓝格变成 ' + a * k + ' 个蓝格，蓝色总长度保持不变。', '格', equivModels(h, a, d, k));
  });

  skill('equivalence_symbol', '补等值分数的分子', function (h, id) {
    var d = h.int(id, 3, 13), a = h.int(id + 'a', 1, d - 1), k = h.int(id + 'k', 2, 5);
    var incomplete = '<span class="m-frac"><span class="m-num">?</span><span class="m-den">' + d * k + '</span></span>';
    return number(h, id, f(h, a, d) + ' = ' + incomplete + '。右边分子应填多少？', a * k,
      '先看分母从左到右扩大了多少倍。', '分母乘 ' + k + '，要保持大小不变，分子也乘 ' + k +
      '，得到 ' + a + ' × ' + k + ' = ' + a * k + '。');
  });

  skill('whole_portion', '同一个分数可以对应不同量', function (h, id) {
    var a = h.int(id, 3, 17), b = h.int(id + 'b', 2, 9);
    return choice(h, id, '甲盘有 ' + 2 * a + ' 个桃，乙盘有 ' + 2 * (a + b) +
      ' 个桃。各取本盘的半数，谁取的桃更多？', '乙盘', ['甲盘', '一样多'],
      '每盘的一半要用本盘的总数来算。', '甲盘的一半是 ' + a + ' 个，乙盘的一半是 ' + (a + b) +
      ' 个。虽然都是一半，乙盘的整体更大，取到的就更多。');
  });

  skill('equivalent_axis', '同一个数轴点的等值分数', function (h, id) {
    var d = h.int(id, 3, 10), n = h.int(id + 'n', 1, d - 1);
    return number(h, id, '把 0 到 1 重新等分成 ' + 2 * d + ' 小段。P 原来表示 ' + f(h, n, d) +
      '，用新分法从 0 数，P 距离 0 多少小段？', 2 * n,
      '每一小段变成两段，P 的实际位置没有改变。', 'P 原来离 0 有 ' + n + ' 段。每段再对半分，变成 ' +
      2 * n + ' 个新小段，所以 P 也表示 ' + f(h, 2 * n, 2 * d) + '。', '段',
      fractionLine(h, d, d, n, true));
  });

  skill('greatest_factor', '求最大公因数', function (h, id) {
    var g = h.int(id, 2, 19), a = h.int(id + 'a', 2, 5);
    return number(h, id, g * a + ' 和 ' + g * (a + 1) + ' 的最大公因数是多少？', g,
      '可以从两数的差想起：公因数也能整除差。',
      '两数相差 ' + g + '，它们的公因数必须能整除 ' + g + '。' + g + ' 又确实能整除两个数，所以它就是最大公因数。');
  });

  skill('factor_distribute', '提取共同因数', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 3, 19), c = h.int(id + 'c', 2, 9);
    return choice(h, id, '把 ' + a + ' × ' + b + ' + ' + a + ' × ' + c + ' 改写成一个乘积。',
      a + ' × (' + b + ' + ' + c + ')', [(a + a) + ' × (' + b + ' + ' + c + ')', a + ' × (' + b + ' × ' + c + ')'],
      '两项里都有哪个重复的乘数？', '把共同的乘数 ' + a + ' 提到括号外，括号内留下原来各项的另一个乘数，并保留加法。');
  });

  skill('prime_factor_product', '把合数分解成质因数', function (h, id) {
    var p = h.pick(primes.slice(0, 7)), pow = h.int(id, 2, 4), a = Math.pow(2, pow);
    var twos = ['2', '2', '2', '2'].slice(0, pow).join(' × ');
    return choice(h, id, '把 ' + a * p + ' 分解质因数。选出全部因数都是质数的乘积。',
      twos + ' × ' + p, [a + ' × ' + p, 2 + ' × ' + (a * p / 2)],
      '算式里的每个乘数都必须是质数。', '连续除以 2 共 ' + pow + ' 次，剩下质数 ' + p + '，所以分解是 ' + twos + ' × ' + p + '。');
  });

  skill('simplify_model', '合并小格进行约分', function (h, id) {
    var d = h.int(id, 3, 10), a = h.int(id + 'a', 1, d - 1);
    return fraction(h, id, '图中用小格读作 ' + f(h, 2 * a, 2 * d) + '。每两小格并成一大格后，写出蓝色所占的最简分数。',
      a, d, '每两小格合成一大格，蓝格和总格的计数都变了。',
      '蓝格和总格都减半，变成 ' + a + ' 个蓝格、' + d + ' 个总格，即 ' + f(h, a, d) + '。',
      equivModels(h, a, d, 2));
  });

  skill('simplify_fraction', '约成最简分数', function (h, id) {
    var d = h.int(id, 4, 18), n = h.int(id + 'n', 2, d - 1), k = h.int(id + 'k', 2, 5);
    return fraction(h, id, '把 ' + f(h, n * k, d * k) + ' 约成最简分数。', n * k, d * k,
      '用分子和分母的最大公因数去除它们。', '分子与分母的最大公因数是 ' + gcd(n * k, d * k) + '。');
  });

  skill('least_multiple', '求最小公倍数', function (h, id) {
    var a = h.int(id, 3, 19), b = h.int(id + 'b', 2, 9), m = a * b / gcd(a, b);
    return number(h, id, a + ' 和 ' + b + ' 的最小公倍数是多少？', m,
      '从较大的数开始依次找它的倍数，遇到第一个能被另一数整除的数即可。',
      '在两数的倍数中，第一个共同出现的是 ' + m + '。也可以把两数的积除以最大公因数 ' + gcd(a, b) + '。');
  });

  skill('meeting_or_grouping', '用公因数或公倍数解决问题', function (h, id) {
    var a = h.int(id, 3, 15), b = h.int(id + 'b', 2, 8);
    if (a % 2) {
      var g = gcd(2 * a, 2 * b);
      return number(h, id, '有 ' + 2 * a + ' 支笔和 ' + 2 * b +
        ' 块橡皮，要全部装成若干份，且每份笔的数量相同、橡皮的数量也相同。最多分成几份？', g,
        '份数必须同时整除笔的总数和橡皮的总数。', '最大份数就是两种物品总数的最大公因数 ' + g + '。', '份');
    }
    var m = a * b / gcd(a, b);
    return number(h, id, '甲灯每 ' + a + ' 秒闪一次，乙灯每 ' + b + ' 秒闪一次。现在同时闪，再过多少秒第一次同时闪？',
      m, '经过的秒数要同时是两个间隔的正整数倍。', '第一次重合时，经过的时间是 ' + a + ' 和 ' + b +
      ' 的最小公倍数 ' + m + ' 秒。', '秒');
  });

  skill('common_denominator', '求最小的公分母', function (h, id) {
    var a = h.int(id, 4, 17), b = h.int(id + 'b', 3, 12), m = a * b / gcd(a, b);
    return number(h, id, '给 ' + f(h, 1, a) + ' 和 ' + f(h, 2, b) +
      ' 通分，并保持原分母不约分。最小公分母是多少？', m,
      '要同时让两边的分母变成同一个数，找原来两个分母的最小公倍数。',
      '这个分母必须同时是 ' + a + ' 和 ' + b + ' 的倍数。最小的这样一个数是 ' + m + '。');
  });

  skill('tenths_to_hundredths', '分母十改为一百', function (h, id) {
    var n = h.int(id, 2, 28);
    return number(h, id, '把 ' + f(h, n, 10) + ' 改写成分母为 100 的分数，只填新分子。', n * 10,
      '分母扩大了 10 倍，分子要怎样变？', '同乘 10 可以保持分数大小不变。新分子是 ' + n + ' × 10 = ' + n * 10 + '。');
  });

  skill('hundred_grid_fraction', '用方格图从十分之一换到百分之一', function (h, id) {
    var a = h.int(id, 1, 9), b = h.int(id + 'b', 1, 2), total = a * b;
    var svg = '', row, col;
    for (row = 0; row < b; row++) {
      for (col = 0; col < 10; col++) svg += rect(30 + 18 * col, 45 + row * 31, 18, 17, col < a ? '#60a5fa' : '#ffffff');
    }
    return number(h, id, '每行是一整条，平均分成 10 格。有 ' + b + ' 行，每行涂 ' + a +
      ' 格。以一整条为单位“1”，把涂色总量写成分母为 100 的分数，分子是多少？', total * 10,
      '一格是十分之一，包含 10 个百分之一。', '总涂色量是 ' + total + ' 个十分之一，也就是 ' +
      total * 10 + ' 个百分之一，分子为 ' + total * 10 + '。', '', h.svg(svg, '每行十格的等长纸条'));
  });


  function compare(h, id, left, right, a, b, hint, why, visual) {
    var sign = a === b ? '＝' : a > b ? '＞' : '＜';
    var wrong = ['＞', '＜', '＝'].filter(function (s) { return s !== sign; });
    return choice(h, id, '在 ' + left + ' ○ ' + right + ' 的圆圈里应该填什么？', sign, wrong, hint,
      why + ' 因此填 ' + sign + '。', visual);
  }

  function sameFraction(name, title, mode, picture) {
    skill(name, title, function (h, id) {
      var d = h.int(id, 5, 16), e = h.int(id + 'e', 3, 17), a = h.int(id + 'a', 1, 4);
      var sameNumerator = mode === 'numerator' || (mode === 'either' && d % 2);
      var b = sameNumerator ? a : h.int(id + 'b', 1, d - 1);
      e = sameNumerator ? Math.max(a + 1, e) : d;
      var svg = picture ? h.svg(strip(a, d, 24, 44, 192) + strip(b, e, 24, 83, 192) +
        label(120, 131, '上、下纸带同样长'), '上行表示左边的分数，下行表示右边的分数') : '';
      return compare(h, id, f(h, a, d), f(h, b, e), a * e, b * d,
        sameNumerator ? '拿的份数一样，整条切得越细，每份越小。' : '分母相同，每份大小一样，比较取到的份数。',
        sameNumerator ? '两边都取 ' + a + ' 份，分成 ' + d + ' 份和 ' + e + ' 份时，每份分别是 ' +
          f(h, 1, d) + ' 和 ' + f(h, 1, e) + '。比较一份的大小就能比较同样份数的总量。' :
          '两个分数每份都是 ' + f(h, 1, d) + '。左边取 ' + a + ' 份，右边取 ' + b + ' 份。', svg);
    });
  }

  sameFraction('compare_same', '判断用分子还是分母比较', 'either', false);
  sameFraction('compare_same_model', '用纸带比较同分母或同分子', 'either', true);
  sameFraction('compare_denominator', '比较同分母分数', 'denominator', false);
  sameFraction('compare_numerator', '比较同分子分数', 'numerator', false);

  function unlikeComparison(name, title, picture) {
    skill(name, title, function (h, id) {
      var a = h.int(id, 1, 6), b = h.int(id + 'b', 1, 8), d = 7, e = 9;
      var svg = picture ? h.svg(strip(a, d, 24, 44, 192) + strip(b, e, 24, 83, 192) +
        label(120, 131, '同样长的纸带'), '上行对应左式，下行对应右式') : '';
      return compare(h, id, f(h, a, d), f(h, b, e), a * e, b * d,
        picture ? '先看两条纸带是不是一样长，再比较蓝色段，也可通分验证。' : '找一个同时是两个分母的倍数的数。',
        '通分到 ' + d * e + '，分别是 ' + f(h, a * e, d * e) + ' 和 ' + f(h, b * d, d * e) +
        '。同分母时比较分子。', svg);
    });
  }

  unlikeComparison('compare_unlike', '通分比较分数', false);
  unlikeComparison('compare_unlike_model', '用等长纸带比较异分母分数', true);

  skill('order_fractions', '把三个分数从小到大排列', function (h, id) {
    var d = h.int(id, 6, 21), a = h.int(id + 'a', 1, d - 4);
    var b = h.int(id + 'b', a + 1, d - 2), c = h.int(id + 'c', b + 1, d - 1);
    var ordered = [a + '/' + d, 2 * b + '/' + 2 * d, c + '/' + d];
    return h.sort(id, '将 ' + [f(h, 2 * b, 2 * d), f(h, c, d), f(h, a, d)].join('、') + ' 从小到大排列。',
      ordered, opts('先把中间所写的两倍分母化回相同分母，再比较分子。',
        f(h, 2 * b, 2 * d) + ' 等于 ' + f(h, b, d) + '。同分母下，分子依次是 ' + a + '、' + b + '、' + c + '。'));
  });

  skill('different_whole_compare', '比较前先确认整体大小', function (h, id) {
    var a = h.int(id, 4, 19), b = h.int(id + 'b', 1, 6);
    var sign = h.int(id + 's', 0, 1) === 0 ? 1 : -1;
    var left = 2 * a, right = 4 * (a + sign * Math.min(b, a - 1));
    return compare(h, id, '甲绳的 ' + f(h, 1, 2), '乙绳的 ' + f(h, 1, 4) + '（甲全长 ' + left +
      ' 米，乙全长 ' + right + ' 米）', left / 2, right / 4,
      '给两根绳各用自己的全长算出对应长度，再比较米数。',
      '甲绳的一半是 ' + left / 2 + ' 米，乙绳的四分之一是 ' + right / 4 + ' 米。整体不同，应比较算出的实际长度。');
  });

  skill('compare_mixed', '比较假分数和带分数', function (h, id) {
    var d = h.int(id, 4, 13), a = h.int(id + 'a', 1, 6);
    var b = h.int(id + 'b', 1, d - 1), c = h.int(id + 'c', 1, d - 1);
    return compare(h, id, f(h, a * d + b, d), a + ' 又 ' + f(h, c, d), a * d + b, a * d + c,
      '把带分数的整数部分换成同分母的分数。', '右边的 ' + a + ' 个 1 是 ' + f(h, a * d, d) +
      '，右边合起来是 ' + f(h, a * d + c, d) + '，于是两个数可以直接比分子。');
  });

  skill('axis_decimal_fraction', '把数轴上的小数点位写成分数', function (h, id) {
    var n = h.int(id, 1, 19);
    return fraction(h, id, '0 到 1 分为 10 段。P 的位置可以写成 ' + decimal(n, 1) + '，写出对应的最简分数。', n, 10,
      '一小段是 0.1，也是十分之一。', '从 0 到 P 有 ' + n + ' 段，共 ' + n + ' 个十分之一，得到 ' + f(h, n, 10) + '。',
      fractionLine(h, 10, 20, n, true));
  });

  function decimalFraction(name, title, places, low, high, hint) {
    skill(name, title, function (h, id) {
      var n = h.int(id, low, high), d = Math.pow(10, places);
      return fraction(h, id, '把 ' + decimal(n, places) + ' 化成最简分数。', n, d, hint,
        decimal(n, places) + ' 是 ' + n + ' 个 ' + decimal(1, places) + '，先写成 ' + f(h, n, d) + '。');
    });
  }

  decimalFraction('decimal_fraction', '把两位小数化成分数', 2, 12, 98, '两位小数表示有若干个百分之一。');
  decimalFraction('tiny_decimal_fraction', '把含整数部分的小数化成分数', 2, 101, 275,
    '把整数部分也换成百分之一，和小数部分合起来。');

  skill('decimal_fraction_compare', '比较小数和分数', function (h, id) {
    var p = h.int(id, 8, 97), n = h.int(id + 'n', 1, 4);
    return compare(h, id, decimal(p, 2), f(h, n, 5), p, n * 20, '把分数化成分母 100 的分数，或化成小数。',
      f(h, n, 5) + ' 等于 ' + f(h, n * 20, 100) + '，也就是 ' + decimal(n * 20, 2) +
      '。两个数都用百分之一计数后，比较 ' + p + ' 和 ' + n * 20 + '。');
  });

  function finiteDecimal(name, title, values, hint) {
    skill(name, title, function (h, id) {
      var n = h.int(id, 1, 18), d = h.pick(values);
      var scale = d === 40 ? 1000 : 100;
      var digits = d === 40 ? 3 : 2;
      var p = n * scale / d;
      return number(h, id, '把 ' + f(h, n, d) + ' 写成小数。', decimal(p, digits), hint,
        '把分数看成 ' + n + ' ÷ ' + d + '。两数同乘 ' + scale / d + '，得到 ' +
        p + ' ÷ ' + scale + '，等于 ' + decimal(p, digits) + '。');
    });
  }

  finiteDecimal('common_fraction_decimal', '四分数和五分数化为小数', [4, 5],
    '分母 4 或 5 可以化成 100，也可以直接做除法。');
  finiteDecimal('ten_fraction_decimal', '分母十或一百的分数化小数', [10, 100],
    '分母是 10 表示十分之一的个数，分母是 100 表示百分之一的个数。');
  finiteDecimal('multiple_ten_decimal', '分母是整十数的分数化小数', [20, 40, 50],
    '先想分母乘几能化成 100 或 1000，再把分子乘同样的数。');

  skill('repeating_decimal', '读懂循环小数的重复数字', function (h, id) {
    var whole = h.int(id, 0, 18), r = h.int(id + 'r', 1, 2), c = r * 3, other = (3 - r) * 3;
    return choice(h, id, f(h, whole * 3 + r, 3) + ' 写成小数，省略号表示最后一位一直重复。哪一项正确？',
      whole + '.' + c + c + c + '…', [whole + '.' + other + other + other + '…', whole + '.' + c + other + other + '…'],
      '在除法里跟踪余数。相同的余数出现时，后面的商会怎样？',
      '除以 3 后余 ' + r + '，添 0 得 ' + r * 10 + '，商 ' + c + ' 又余 ' + r + '，因此 ' + c + ' 一直重复。');
  });

  unit('fen-shu', '分数的意义和性质', '🍰', '从等分和数轴认识分数，再学习约分、通分、比较和小数互化。', '分数云海', '分数星环',
    [['🍊', '等分园'], ['📏', '数轴桥']], [
      ['单位“1”', '把某个物体、某个计量单位或一些物体看成整体，都可以作为单位“1”。把它平均分成若干份，表示其中一份或几份的数叫分数。'],
      ['假分数与带分数', '真分数的分子比分母小，假分数的分子大于或等于分母。分子除以分母，商是带分数的整数部分，余数是分数部分的分子。'],
      ['分数基本性质', '分子和分母同时乘或除以同一个非零数，分数大小不变。约分能化出最简分数，通分让分数能用同一种分数单位来比较。'],
      ['分数和小数', '分数线也表示除号，分数值等于分子除以分母。有限小数可以按原位数写成分母为 10、100、1000 等的分数，再约分。']
    ], [
      card('平均分与分数', 'equal_division read_shaded fraction_parts half_quarter', 'that-s-not-fair- recognizing_fractions_0.5 recognizing_fractions halves-and-fourths',
        '同一个整体要先平均分，才可以用分数表示其中几份。分子和分母分别记录取了几份、平均分了几份。', '所取部分 = 所取份数 ÷ 总等份数', '长方形平均剪成四片，取三片',
        '把整张纸当单位“1”。|四片同样大，每片是 1/4。|三片是三个 1/4，记成 3/4。', '四片大小不同就不能说任意三片都是 3/4。'),
      card('分数与单位区间', 'axis_fraction axis_unit_fraction axis_find_one name_unit_fraction', 'fractions_on_the_number_line_1 fractions_on_the_number_line_2 finding-1-on-the-number-line cutting-shapes-into-equal-parts',
        '数轴上从 0 到 1 是一个单位区间。等分这个区间后，每个小段可以用单位分数表示。', '从 0 走 n 段，每段 1/d，位置是 n/d', '把 0 到 1 等分为五段',
        '每段是 1/5。|从 0 往右数三段到 P。|P 表示 3/5，往右再走两段才到 1。', '数相邻刻度之间的小段，起点 0 本身不算一段。'),
      card('分数与除法', 'more_than_one fraction_integer division_fraction', 'fractions-greater-than-one writing-fractions-as-whole-numbers understanding-fractions-as-division--word-problems',
        '一个整体分成四等份后，即使选了超过四份，仍用四分之一作单位。商也可以用分数表示。', 'a ÷ b = a/b，b 不能为零', '把 6 米绸带平均分给 4 人',
        '每人的量用 6 ÷ 4 表示。|写成 6/4 米，是六个四分之一米。|化简为 3/2 米，也就是 1 又 1/2 米。', '份数超过分母时，分数可以大于 1。'),
      card('真分数假分数与带分数', 'mixed_to_improper improper_to_mixed', 'converting_mixed_numbers_and_improper_fractions',
        '真分数小于 1，假分数大于或等于 1。不能化成整数的假分数还可写成整数与真分数的和。', '带分数化假分数：整数 × 分母 + 原分子，分母保持不变', '把 2 又 1/3 化成假分数',
        '1 等于 3/3，所以 2 等于 6/3。|加上 1/3 得 7/3。|倒过来检验，7 ÷ 3 商 2 余 1。', '余数作分子，原分母保持不变，再按需要约分。'),
      card('等值分数', 'equivalence_visual equivalence_symbol whole_portion equivalent_axis', 'visualizing-equivalent-fractions equivalent_fractions different-wholes equivalent-fraction-models',
        '把每个小格再次等分，计数增加了，实际长度却保持不变。等值分数在同一数轴上对应同一个点。', '分子和分母同时乘或除以同一个非零数，分数大小不变', '把 2/3 写成分母为 9 的分数',
        '把原来每份再平均分成 3 份。|原分母 3 变成 9，涂色份数 2 变成 6。|因此 2/3 = 6/9。', '比较两个整体的同一份比例时，实际数量还取决于整体大小。'),
      card('找公因数和质因数', 'greatest_factor factor_distribute prime_factor_product', 'greatest_common_divisor distributive_property prime_factorization',
        '两个数共同拥有的因数是公因数。分解质因数可以帮我们认清这些因数是怎样组成的。', 'a × b + a × c = a × (b + c)', '找 12 和 18 的最大公因数',
        '12 = 2 × 2 × 3，18 = 2 × 3 × 3。|共有的质因数是一个 2 和一个 3。|它们的积 6 是最大公因数。', '用分配律提公因数后，括号里的加号还要保留。'),
      card('约分与最小公倍数', 'simplify_model simplify_fraction least_multiple meeting_or_grouping',
        'equivalent-fraction-models-1 simplifying_fractions least_common_multiple gcf-and-lcm-word-problems',
        '约分像把小格并成大格，所占长度不变，选用分子和分母的最大公因数。求最小公倍数时，从两个数的倍数中找第一次重合的位置。',
        '最小公倍数 = 两数的积 ÷ 最大公因数', '用 12 和 18 约分，再求它们的最小公倍数',
        '12 和 18 的最大公因数是 6。|把 12/18 的分子分母同除以 6，得 2/3，已经是最简分数。|列出 12 的倍数 12、24、36，和 18 的倍数 18、36。|第一次重合在 36，也可以算 12 × 18 ÷ 6 = 36。',
        '要分成最多一样的组，找最大公因数。要找两件周期事件最早同时发生的时间，找最小公倍数。'),
      card('通分与百分之一', 'common_denominator tenths_to_hundredths hundred_grid_fraction', 'common-denominators equivalent-fractions-with-denominators-of-10-and-100 equivalent-fractions-with-denominators-of-10-and-100-intuition',
        '通分把不同分母的分数改写成同分母。选原分母的最小公倍数时，新分子一般较小，便于心算。', '通分时，每个分数的分子与分母同乘相同的数', '给 3/10 和 17/100 通分',
        '100 是 10 和 100 的最小公倍数。|3/10 的分子分母同乘 10，得到 30/100。|17/100 已经是分母 100，无须改动。', '一条里 10 个十分之一，每个十分之一里有 10 个百分之一。'),
      card('同分母或同分子比较', 'compare_same compare_same_model compare_denominator compare_numerator', 'comparing_fractions_1 comparing-fractions-with-the-same-numerator-or-denominator comparing_fractions_with_the_same_denominator comparing_fractions_with_the_same_numerator',
        '同分母时每份同样大，可以直接比较份数。同分子时份数一样，整体等分得越多，每份越小。', '同分母比分子，同分子看每份大小', '比较 3/5 和 3/8',
        '两边都取了 3 份。|同样的整体分成 5 份，每份比 8 等份的一份大。|所以 3/5 ＞ 3/8。', '同分子时，分母越大，分数越小。'),
      card('异分母比较与排序', 'compare_unlike order_fractions compare_unlike_model compare_mixed', 'comparing_fractions_2 ordering_fractions visually-comparing-fractions comparing_improper_fractions_and_mixed_numbers',
        '不同分母的分数所用的单位不同。通分后，都能用一样大小的小份来数。', '异分母先通分，再比较分子', '比较 2/3、5/6 和 3/4',
        '用 12 作公分母。|它们分别是 8/12、10/12 和 9/12。|所以 2/3 ＜ 3/4 ＜ 5/6。', '比较假分数和带分数时，也可以先统一形式。'),
      card('比较不同整体', 'whole_portion different_whole_compare', 'naming-the-whole',
        '同样的分数作用在大小不同的整体上，得到的实际数量可能不同。要把每个分数对应的单位“1”找出来。', '实际取量 = 先求整体的一份，再按分子取几份', '比较 8 米的 1/2 与 20 米的 1/4',
        '8 米分成 2 份，每份是 4 米。|20 米分成 4 份，每份是 5 米。|比较 4 米和 5 米，后者更长。', '先看题目在比比例还是实际数量。'),
      card('把小数写成分数', 'axis_decimal_fraction decimal_fraction tiny_decimal_fraction decimal_fraction_compare', 'fraction-decimal-intuition converting_decimals_to_fractions_1 converting_decimals_to_fractions_2 cc-4th-comparing-decimals-and-fractions',
        '一位小数记录十分之一的个数，两位小数记录百分之一的个数。按计数单位写成对应的分数后还能约分。', '两位小数 = 百分之一的个数 ÷ 100', '把 0.48 写成最简分数',
        '0.48 有 48 个百分之一。|因此是 48/100。|分子分母同除以 4，得到 12/25。', '小数的整数部分也要算进总份数。'),
      card('把分数写成小数', 'common_fraction_decimal ten_fraction_decimal multiple_ten_decimal repeating_decimal', 'common-fractions-and-decimals converting_fractions_to_decimals_0.5 fractions_as_division_by_a_multiple_of_10 writing-fractions-as-repeating-decimals',
        '分数等于分子除以分母。商可能是有限小数，也可能出现一段数字循环。', '1/4 = 0.25，1/5 = 0.2，1/3 = 0.333…', '把 7/20 变成小数',
        '分母 20 乘 5 等于 100。|分子也乘 5，得到 35/100。|35 个百分之一就是 0.35。', '循环小数末尾的省略号表示后面一直重复。'),
      card('分数性质挑战', 'axis_fraction mixed_to_improper greatest_factor simplify_fraction compare_unlike decimal_fraction', '',
        '看清单位“1”，再选择保持分数大小的改写方法。约分便于表达，通分便于比较。', '等值分数可以有不同的分子和分母', '比较 8/12 与 0.75',
        '8/12 同除以 4 后是 2/3。|0.75 = 75/100 = 3/4。|通分到 12，8/12 ＜ 9/12，所以 8/12 较小。', '比较时要保证用的是同一个整体和同一种计量单位。')
    ]);


  function fractionOperation(name, title, minus, mode) {
    skill(name, title, function (h, id) {
      var a = h.int(id, 2, 17), b = h.int(id + 'b', 1, 7);
      var subtract = mode === 'visual' ? a % 2 === 0 : minus;
      var d = mode === 'hundred' ? 10 : mode === 'same' ? 20 : 9;
      var e = mode === 'hundred' ? 100 : mode === 'same' ? 20 : 12;
      if (mode === 'same' && subtract) a = b + h.int(id + 'gap', 1, 12);
      if (mode !== 'same' && subtract) a = h.int(id + 'high', 6, 8);
      if (mode !== 'same' && mode !== 'hundred' && !subtract) a = h.int(id + 'low', 1, 8);
      var common = d * e / gcd(d, e), p = a * common / d, q = b * common / e;
      var n = subtract ? p - q : p + q, sign = subtract ? ' − ' : ' + ';
      var first = f(h, a, d), second = f(h, b, e);
      var svg = mode === 'visual' ? h.svg(strip(a, d, 24, 44, 192) + strip(b, e, 24, 83, 192) +
        label(120, 131, '每条长度相同'), '上行表示第一个分数，下行表示第二个分数') : '';
      return fraction(h, id, '计算 ' + first + sign + second + '，用最简分数表示。', n, common,
        mode === 'same' ? '每份大小相同，只需计算份数的' + (subtract ? '差。' : '和。') :
          mode === 'visual' ? '两条的每格大小不同，想一想怎样把它们分成一样大的小格。' :
            '先把两个分数改写成分母相同的分数。', (mode === 'same' ? '分母相同，每份都是 ' + f(h, 1, d) + '。' :
              '通分到 ' + common + '，两数分别变成 ' + f(h, p, common) + ' 和 ' + f(h, q, common) + '。') +
        '分子' + (subtract ? '相减' : '相加') + '，分母保持 ' + common + '，得到 ' + f(h, n, common) + '。', svg);
    });
  }

  fractionOperation('same_add', '同分母分数相加', false, 'same');
  fractionOperation('same_subtract', '同分母分数相减', true, 'same');
  fractionOperation('hundred_add', '分母十与一百的分数相加', false, 'hundred');
  fractionOperation('visual_unlike', '用纸带图理解异分母加减', false, 'visual');
  fractionOperation('unlike_add', '异分母分数相加', false, 'unlike');
  fractionOperation('unlike_subtract', '异分母分数相减', true, 'unlike');

  function splitFraction(name, title, hundred) {
    skill(name, title, function (h, id) {
      var d = hundred ? 100 : h.int(id, 5, 22);
      var n = hundred ? h.int(id, 22, 84) : h.int(id + 'n', 3, d - 1);
      var a = h.int(id + 'a', 1, n - 1);
      return fraction(h, id, f(h, n, d) + ' = ' + f(h, a, d) + ' + □，方框里填什么最简分数？', n - a, d,
        '已知和与一个加数，用减法求另一个加数。',
        n + ' 份分成两组，一组是 ' + a + ' 份，另一组是 ' + (n - a) + ' 份。每份仍是 ' +
        f(h, 1, d) + '，所以缺少的分数是 ' + f(h, n - a, d) + '。');
    });
  }

  splitFraction('split_fraction', '把同分母分数分成两部分', false);
  splitFraction('split_hundred', '分解分母为一百的分数', true);

  function mixedOperation(name, title, mode) {
    skill(name, title, function (h, id) {
      var a = h.int(id, 3, 14), b = h.int(id + 'b', 1, a - 1);
      var d = mode === 'unlike_borrow' || mode === 'unlike_simple' ? 4 : 8;
      var e = mode === 'unlike_borrow' || mode === 'unlike_simple' ? 8 : d;
      var n = mode === 'same_carry' ? h.int(id + 'n', 5, 7) : mode === 'unlike_borrow' ? 1 : h.int(id + 'n', 1, 2);
      var m = mode === 'same_carry' ? h.int(id + 'm', 4, 7) : mode === 'unlike_borrow' ? h.int(id + 'm', 3, 7) : h.int(id + 'm', 1, 3);
      var minus = mode === 'unlike_borrow', p = n * e / d, q = m;
      var whole = minus ? a - b : a + b, part = minus ? p - q : p + q;
      var hint = mode === 'same_carry' ? '分数部分加满 1 时，要向整数部分进 1。' :
        minus ? '通分后分数部分不够减，可以从整数部分借一个 1。' : '整数部分先相加，分数部分统一分母后再相加。';
      var why = '先把分数部分写成 ' + f(h, p, e) + ' 和 ' + f(h, q, e) + '。';
      if (part < 0) {
        whole--;
        part += e;
        why += '整数部分的差借出 1，把它化成 ' + f(h, e, e) + '，分数部分就够减了。';
      } else if (part >= e) {
        whole++;
        part -= e;
        why += '分数部分相加满 1，向整数部分进 1。';
      } else {
        why += '分数部分相加不满 1，直接和整数部分的和合起来。';
      }
      why += '结果是 ' + whole + ' 又 ' + f(h, part, e) + '，写成假分数是 ' + f(h, whole * e + part, e) + '。';
      return fraction(h, id, '计算 ' + a + ' 又 ' + f(h, n, d) + (minus ? ' − ' : ' + ') +
        b + ' 又 ' + f(h, m, e) + '，用最简假分数表示。', whole * e + part, e, hint, why);
    });
  }

  mixedOperation('mixed_same_simple', '同分母带分数加法不进位', 'same_simple');
  mixedOperation('mixed_same_carry', '同分母带分数加法进位', 'same_carry');
  mixedOperation('mixed_unlike_simple', '异分母带分数加法不进位', 'unlike_simple');
  mixedOperation('mixed_unlike_borrow', '异分母带分数减法借一', 'unlike_borrow');

  skill('fraction_equation_add', '用分数减法求未知加数', function (h, id) {
    var a = h.int(id, 2, 15), b = h.int(id + 'b', 1, 4);
    return fraction(h, id, h.fmt('x + ' + a + '/20 = ' + (a + b) + '/20') + '，用最简分数写出未知加数。',
      b, 20, '已知和与另一个加数，可以先列出一个减法算式。',
      '未知加数是和减去已知加数，即 ' + f(h, a + b, 20) + ' − ' + f(h, a, 20) + '。同分母相减得 ' + f(h, b, 20) + '。');
  });

  skill('mixed_operations', '计算带括号的分数加减', function (h, id) {
    var a = h.int(id, 2, 13), b = h.int(id + 'b', 1, 5), c = h.int(id + 'c', 1, b);
    return fraction(h, id, '计算 ' + f(h, a, 20) + ' + (' + f(h, b, 10) + ' − ' + f(h, c, 20) + ')。',
      a + 2 * b - c, 20, '先算括号里的减法，分母 10 可以化成 20。',
      '括号里先算 ' + f(h, 2 * b, 20) + ' − ' + f(h, c, 20) + ' = ' + f(h, 2 * b - c, 20) +
      '，再加上 ' + f(h, a, 20) + '，得到 ' + f(h, a + 2 * b - c, 20) + '。');
  });

  skill('same_word_problem', '用同分母加减解决问题', function (h, id) {
    var d = h.int(id, 9, 27), a = h.int(id + 'a', 2, 4), b = h.int(id + 'b', 1, 3);
    return fraction(h, id, '一本故事书，周一读了全书的 ' + f(h, a, d) + '，周二读了全书的 ' + f(h, b, d) +
      '。两天没有重复读的页数，还剩全书的几分之几？', d - a - b, d,
      '先求两天一共读了多少，再用全书减去。', '两天读了 ' + f(h, a + b, d) + '，全书是 ' + f(h, d, d) +
      '，相减剩 ' + f(h, d - a - b, d) + '。');
  });

  skill('unlike_word_problem', '用异分母减法求剩余长度', function (h, id) {
    var a = h.int(id, 4, 17), b = h.int(id + 'b', 1, 3);
    return fraction(h, id, '一条彩带长 ' + f(h, a, 10) + ' 米，剪去 ' + f(h, b, 20) +
      ' 米，还剩多少米？用最简分数表示。', 2 * a - b, 20, '先把原长度和剪去的长度统一成二十分之一米计数。',
      '原来是 ' + f(h, 2 * a, 20) + ' 米，同分母相减，剩 ' + f(h, 2 * a - b, 20) + ' 米。');
  });

  unit('fen-shu-jia-jian-fa', '分数的加法和减法', '➕', '统一分数单位，计算分数、带分数和括号里的加减法。', '合分书塔', '加减星轨',
    [['🧺', '通分篮'], ['🪢', '分数结']], [
      ['同分母加减', '分母相同时，每份同样大，只需把分子相加或相减。算完以后记得约成最简分数。'],
      ['异分母加减', '分母不同时，先通分得到同一种分数单位。再用同分母的法则计算。'],
      ['带分数加减', '整数部分和分数部分可以分开算。分数部分相加满 1 就进 1，相减不够时可从整数部分借 1。'],
      ['混合运算', '先算括号里的加减法，再算括号外的。没有括号的连加连减，通常从左往右算。']
    ], [
      card('同分母加减与拆分', 'same_add same_subtract split_fraction', 'adding_fractions_with_common_denominators subtracting_fractions_with_common_denominators decomposing-fractions',
        '同分母的分数在数一样大的份。把份数相加或相减，份的大小仍然一样。', 'a/d + b/d = (a + b)/d', '计算 3/8 + 1/8',
        '两边的单位分数都是 1/8。|一共有 3 + 1 = 4 份，得 4/8。|分子分母同除以 4，结果是 1/2。', '分母不参加加减。'),
      card('同分母带分数', 'mixed_same_simple mixed_same_carry fraction_equation_add', 'adding_subtracting_mixed_numbers_0.5 adding-and-subtracting-mixed-numbers-with-like-denominators-2 one-step-add-sub-equations-2',
        '带分数可以分成整数与真分数两块。分数部分的和满 1 时，可以合成一个整数。', '未知加数 = 和 − 已知加数', '2 又 3/5 加 1 又 4/5',
        '整数部分加得 3，分数部分加得 7/5。|7/5 = 1 又 2/5，把 1 加进整数部分。|最后得到 4 又 2/5，写成假分数是 22/5。', '进上去的 1 要计入整数部分。'),
      card('看图通分再加减', 'hundred_add visual_unlike unlike_add unlike_subtract', 'adding_fractions_0.5 using-visuals-to-add-and-subtract-fractions-with-unlike-denominators- adding_fractions subtracting_fractions',
        '等长的纸带分别切成不同份数，直接按格数加减会把不同大小的格子混在一起。通分让格子都变成同一大小。', '异分母加减先通分，再加减分子', '计算 1/4 + 1/6',
        '4 和 6 的最小公倍数是 12。|把两数分别写成 3/12 和 2/12。|合起来得到 5/12。', '通分时每个分数的分子分母一起乘。'),
      card('异分母带分数', 'mixed_unlike_simple mixed_unlike_borrow', 'adding_subtracting_mixed_numbers_1 adding-and-subtracting-mixed-numbers-with-unlike-denominators-2',
        '异分母带分数仍可以分开算整数和分数。分数要先通分，减不够时从整数部分借一个 1。', '借 1 后，把 1 写成分子和分母相同的分数', '3 又 1/4 减 1 又 5/8',
        '把 1/4 化成 2/8，小于 5/8。|整数差 2 借出 1，分数部分算 10/8 − 5/8 = 5/8。|结果是 1 又 5/8。', '借掉 1 后，剩下的整数部分也要减 1。'),
      card('分数混合运算', 'split_hundred mixed_operations', 'decompose-fractions-with-denominators-of-100 adding-and-subtracting-fractions-with-unlike-denominators',
        '分数加减混合运算沿用整数的运算顺序。知道一个和及一个加数时，也可以用减法找回另一个加数。', '有括号先算括号内，没有括号的加减按从左到右', '计算 1/2 + (3/5 − 1/10)',
        '先把 3/5 化成 6/10，括号内得 5/10。|1/2 = 5/10。|两项加得 10/10，也就是 1。', '括号内的分母也先统一。'),
      card('分数加减应用', 'same_word_problem unlike_word_problem', 'adding-and-subtracting-fractions-with-like-denominators-word-problems adding-and-subtracting-fractions-with-unlike-denominators-word-problems',
        '分数可能表示实际长度，也可能表示一个整体的比例。先读量的含义，再选加或减。', '剩余量 = 原来总量 − 已用量', '读了全书的 1/5 和 3/10，所读页数不重叠',
        '用 2/10 代替 1/5，读过的共 5/10。|全书对应 10/10，减去读过的。|还剩 5/10，即全书的 1/2。', '两次读书所用的单位“1”都是整本书。'),
      card('分数加减挑战', 'same_subtract fraction_equation_add unlike_add mixed_unlike_borrow mixed_operations unlike_word_problem', '',
        '开始先确认运算顺序和所用分数单位。算完可以用估算检查是否算得合理。', '通分后比较份数，最后把答案约分', '计算 5/6 − (1/4 + 1/6)',
        '括号内通分成 3/12 + 2/12 = 5/12。|5/6 化为 10/12，相减得 5/12。|5 和 12 只有公因数 1，结果已经最简。', '减去一整个括号时，要先算清括号的值。')
    ]);


  function trendData(h, id) {
    var base = h.int(id, 1, 5), first = h.int(id + 'f', 1, 3), last = h.int(id + 'l', 1, 3);
    var turn = h.int(id + 't', 0, 1);
    var counts = turn ? [base, base + 4, base + 4 - first, base + 4 - first + last] :
      [base, base + first, base + first + 4, base + first + 4 - last];
    var scale = h.pick([2, 5, 10]);
    return {
      counts: counts,
      scale: scale,
      amount: counts.map(function (n) { return n * scale; }),
      days: ['周一', '周二', '周三', '周四'],
      jump: turn ? 0 : 1
    };
  }

  function chart(h, data, points) {
    var max = Math.max.apply(null, data.counts) + 1, dy = 13, bottom = 24 + max * dy;
    var inner = label(39, 18, '借阅册数'), i, y, x;
    for (i = 0; i <= max; i++) {
      y = bottom - i * dy;
      inner += path('M44 ' + y + 'H241', 'none', 'opacity=".22"') +
        label(25, y + 4, i * data.scale);
    }
    inner += path('M44 22V' + bottom + 'H243', 'none');
    var line = '';
    data.days.forEach(function (day, j) {
      x = 64 + j * 55;
      y = bottom - data.counts[j] * dy;
      inner += path('M' + x + ' 24V' + bottom, 'none', 'opacity=".18"') + label(x, bottom + 21, day);
      line += (j ? 'L' : 'M') + x + ' ' + y;
    });
    if (points) {
      inner += path(line, 'none', 'style="stroke:#2563eb;stroke-width:2.5"');
      data.counts.forEach(function (count, j) {
        inner += h.dot(64 + j * 55, bottom - count * dy, '#2563eb');
      });
    }
    return h.svgBox(inner, points ? '周一至周四借阅册数折线统计图，每小格 ' + data.scale + ' 册' :
      '周一至周四借阅册数的空白网格，每小格 ' + data.scale + ' 册', 260, bottom + 35);
  }

  skill('chart_read', '读出某天的数量', function (h, id) {
    var data = trendData(h, id), i = h.int(id + 'i', 0, 3);
    return number(h, id, '图书角四天的借阅量如图。' + data.days[i] + '借了多少册？纵轴每小格表示 ' +
      data.scale + ' 册。', data.amount[i], '从横轴找到这一天，顺着网格向上找蓝点，再往左读刻度。',
      data.days[i] + '的点比 0 高 ' + data.counts[i] + ' 小格，每小格 ' + data.scale + ' 册，共 ' + data.amount[i] + ' 册。',
      '册', chart(h, data, true));
  });

  skill('chart_scale', '读纵轴每格表示的数量', function (h, id) {
    var data = trendData(h, id), i = h.int(id + 'i', 2, 5);
    return number(h, id, '折线图的纵轴，从 0 往上数 ' + i + ' 小格到 ' + i * data.scale +
      ' 册。图示借阅的四天数据为 ' + data.amount.join('、') + ' 册。纵轴每小格代表多少册？', data.scale, '把总册数平均分给这些等长小格。',
      i + ' 小格共 ' + i * data.scale + ' 册。每格就是 ' + i * data.scale + ' ÷ ' + i + ' = ' + data.scale + ' 册。',
      '册', chart(h, data, true));
  });

  skill('chart_jump', '找增长最快的时段', function (h, id) {
    var data = trendData(h, id), intervals = ['周一到周二', '周二到周三', '周三到周四'];
    var differences = data.amount.slice(1).map(function (n, i) { return n - data.amount[i]; });
    return choice(h, id, '纵轴每小格表示 ' + data.scale + ' 册。这张图里哪段增长最快？四个点的数量依次是 ' +
      data.amount.join('、') + ' 册。', intervals[data.jump], intervals.filter(function (_, i) { return i !== data.jump; }),
      '横轴各段都是一天，只比较各条上升线段升高了多少。',
      '用后一天册数减前一天册数，三个差依次是 ' + differences.join('、') + ' 册。最大的是 ' +
      data.scale * 4 + ' 册，对应' + intervals[data.jump] + '。', chart(h, data, true));
  });

  skill('chart_peak', '找图上的最高点', function (h, id) {
    var base = trendData(h, id);
    var offset = h.int(id + 'o', 0, 3);
    var counts = base.counts.slice(offset).concat(base.counts.slice(0, offset));
    var max = Math.max.apply(null, counts), i;
    var data = { counts: counts, scale: base.scale, days: base.days };
    if (counts.indexOf(max) !== counts.lastIndexOf(max)) {
      i = counts.lastIndexOf(max);
      counts[i]--;
    }
    return choice(h, id, '看图找借阅最多的一天。纵轴每小格 ' + data.scale + ' 册，周一的点在第 ' + counts[0] +
      ' 格，周二的点在第 ' + counts[1] + ' 格。哪一天借阅最多？', data.days[counts.indexOf(max)],
      data.days.filter(function (_, j) { return j !== counts.indexOf(max); }),
      '找最高的点，再往下读该点对应的日期。',
      '最高点是 ' + max + ' 格，表示 ' + max * data.scale + ' 册。它对应' + data.days[counts.indexOf(max)] + '。',
      chart(h, data, true));
  });

  skill('chart_trend', '判断折线的整体变化', function (h, id) {
    var data = trendData(h, id), reverse = h.int(id + 'r', 0, 1) === 1;
    if (reverse) {
      data.counts.reverse();
      data.amount.reverse();
    }
    return choice(h, id, '借阅量从周一的 ' + data.amount[0] + ' 册变到周四的 ' + data.amount[3] +
      ' 册。中间虽有起伏，比较首尾，整体是怎样变化的？',
      reverse ? '整体下降' : '整体上升', [reverse ? '整体上升' : '整体下降', '首尾相等'],
      '比较最后一个点和第一个点，两者的高低决定首尾变化。',
      '周四比周一' + (reverse ? '少 ' : '多 ') + Math.abs(data.amount[3] - data.amount[0]) +
      ' 册，所以整体' + (reverse ? '下降' : '上升') + '。', chart(h, data, true));
  });

  skill('chart_draw_order', '排列绘制折线图的步骤', function (h, id) {
    var data = trendData(h, id);
    return steps(h, id, '周一至周四分别借阅 ' + data.amount.join('、') +
      ' 册。横轴和纵轴已经画好，每格 ' + data.scale + ' 册。按规范选出接下来的步骤。',
      ['逐日找到横轴位置与册数刻度的交点并描点', '在每个点的旁边标注对应的册数', '按周一至周四的顺序用线段连接各点'],
      ['把册数从小到大排列后再连线'],
      '折线保留日期的先后顺序，各点的高度由册数决定。',
      '先描出每天的准确位置，再标出册数，最后按日期顺序连线，这样才能看出随时间的变化。', chart(h, data, false));
  });

  skill('chart_draw_point', '确定待描点的高度', function (h, id) {
    var data = trendData(h, id), i = h.int(id + 'i', 0, 3);
    return number(h, id, '要在空白折线图中画出' + data.days[i] + '借阅 ' + data.amount[i] +
      ' 册的位置。每格 ' + data.scale + ' 册，应从 0 向上数多少格？', data.counts[i],
      '册数除以每格所表示的册数，就得到格数。',
      data.amount[i] + ' ÷ ' + data.scale + ' = ' + data.counts[i] + '。沿' + data.days[i] + '的竖网格线向上数到这一高度，就可描点。',
      '格', chart(h, data, false));
  });

  skill('chart_type', '选择折线图或条形图', function (h, id) {
    var situation = h.pick([
      ['每天清晨的气温', '一周里气温随日期的变化', true], ['每月来到公园的人数', '入园人数全年怎样增减', true],
      ['每天到校的人数', '这一周到校人数的起伏', true], ['每年种下的树木数量', '植树量随年份的变化', true],
      ['每分钟水槽中的水量', '五分钟内水量怎样变化', true], ['同一株花每周的高度', '花苗的生长趋势', true],
      ['四个小组今天收集的瓶子数', '今天哪个小组收集的瓶子最多', false], ['花坛里每种花的株数', '哪种花的株数最多', false],
      ['图书角各种图书的册数', '各类图书目前的数量差', false], ['各个城市当日发车班次', '当天各城市发车量的差别', false],
      ['各个活动室的座位数', '活动室之间的座位数差异', false], ['午餐各道菜的份数', '当天哪道菜提供的份数最多', false],
      ['每天落在量杯里的雨水体积', '连日降雨量的起伏', true], ['校园内不同球类的数量', '哪种球的数量最少', false],
      ['午后每小时的风速', '几小时里风速的变化', true], ['同一只小狗每月的体重', '小狗体重随月份增长的情况', true]
    ]);
    return choice(h, id, '记录了' + situation[0] + '，想看' + situation[1] + '。哪一种统计图更适合？',
      situation[2] ? '折线统计图' : '条形统计图', [situation[2] ? '条形统计图' : '折线统计图'],
      '想一想这些项目是按时间排列，还是互相独立的类别。',
      situation[2] ? '按时间顺序描点，再看连线的起伏，能直观观察变化。' :
        '这些是独立类别。把每类画成一条，用条的长度比较大小更直观。');
  });

  unit('zhe-xian-tong-ji-tu', '折线统计图', '📈', '读懂点与线段，用网格描点，并按用途选统计图。', '折线观峰', '趋势星图',
    [['🗓️', '日期台'], ['🔭', '趋势塔']], [
      ['读懂刻度', '纵轴用一个单位长度表示一定的数量。横轴常按日期或时间排列，各项目之间的间距要与刻度的意义一致。'],
      ['读懂折线', '点的高低表示数量多少，两点间线段的起伏表示增减。各段时间相同时，最陡的上升段增长最快。'],
      ['画出折线', '找出每个项目和数量的交点，描点并标出数值。按横轴项目的顺序用线段连接相邻的点。'],
      ['选择统计图', '折线统计图适合表现有顺序的数据如何变化。条形统计图更适合比较各类别的数量。']
    ], [
      card('认识折线统计图', 'chart_read chart_scale', '',
        '每个点包含横轴的项目和纵轴的数量。读数时先找项目，再从它的点向左读数量。', '数量 = 纵轴格数 × 每格代表的数量', '每格 5 册，周二的点在第 4 格',
        '先在横轴上找到周二。|沿网格向上找到点，发现点离零刻度 4 格。|4 × 5 = 20，周二借阅 20 册。', '每格代表几个单位，要从纵轴读。'),
      card('看变化与最高点', 'chart_jump chart_peak chart_trend', '',
        '一个点的高度表示该时刻的数量。相邻两点间线段的上升、下降或水平，表示增加、减少或保持。', '某段的增量 = 末点数量 − 起点数量', '连续四天借阅 10、14、22、18 册',
        '最高的点是 22 册，对应第三天。|相邻三段的变化是增加 4、增加 8、减少 4 册，第二段增长最多。|末日比首日多 8 册，首尾相比呈上升。', '最高点和增长最快的时段要分别判断。'),
      card('描点标数与选图', 'chart_draw_order chart_draw_point chart_type', '',
        '画折线图先设好横纵轴，再按对应的数量描点。用线段连接相邻的点，就能表达按顺序的变化。', '定刻度 → 描点 → 标数 → 顺次连线', '把三天的 5、10、15 册画成折线',
        '横轴标三天，纵轴每格取 5 册。|在这三天上方第 1、2、3 格分别描点，并在点的旁边标数。|按日期顺序连起来，线段持续上升。', '比较不同类别时通常优先用条形统计图。'),
      card('折线统计图挑战', 'chart_read chart_jump chart_peak chart_trend chart_draw_order chart_type', '',
        '用折线图先读准确值，再讨论变化。若研究的是多个类别的数量，可以选择条形统计图。', '按实际间隔比较变化，按点的高低找最大值', '借阅量依次为 20、10、30 册',
        '第二个点比第一个点低，表示先下降。|第三个点上升到 30 册，是最高点。|第三天比第一天多 10 册，首尾相比整体上升。', '描点和连线时保持时间顺序。')
    ]);


  global.MathContent.register('g5', {
    id: 'g5', slug: 'zh-grade-5', title: '五年级', order: 5,
    khanRef: '可汗中文版 · 五年级', khanUrl: 'https://zh.khanacademy.org/math/zh-grade-5',
    realm: { ascend: '五载书山', galaxy: '五阶星海' }, units: units, skills: skills
  });
})(window);
