/* 数学冒险课程内容：六年级。对应可汗中文版九个单元、101 个练习条目。 */
(function (global) {
  'use strict';

  var skills = {};
  var units = [];

  function skill(name, title, make) {
    var id = 'g6_' + name;
    skills[id] = { title: title, make: function (h) { return make(h, id); } };
  }

  function options(hint, explanationHtml, visualHtml) {
    return { hint: hint, explanationHtml: explanationHtml, visualHtml: visualHtml || '' };
  }

  function num(h, id, prompt, answer, hint, why, visual) {
    var opts = options(hint, why, visual);
    opts.numericValue = answer;
    return h.keypad(id, prompt, answer, opts);
  }

  function frac(h, id, prompt, n, d, hint, why, visual) {
    var a = Math.abs(n), b = d;
    while (b) {
      var r = a % b;
      a = b;
      b = r;
    }
    var shown = a > 1 ? '。写成最简形式是 ' + (d / a === 1 ? n / a : f(h, n / a, d / a)) + '。' : '';
    var explanation = shown ? why.replace(/。$/, '') + shown : why;
    return d / a === 1
      ? num(h, id, prompt, n / a, hint, explanation, visual)
      : h.frac(id, prompt, n / a, d / a, options(hint, explanation, visual));
  }

  function choose(h, id, prompt, answer, wrong, hint, why, visual) {
    var opts = options(hint, why, visual);
    opts.optionLimit = wrong.length + 1;
    return h.choice(id, prompt, answer, wrong, opts);
  }

  function bar(h, id, prompt, total, step, unit, target, hint, why, visual) {
    var opts = options(hint, why, visual);
    opts.totalCells = total;
    opts.cellStepValue = step;
    opts.unitLabel = unit;
    opts.targetCells = target;
    return h.bar(id, prompt, opts);
  }

  function f(h, n, d) {
    return h.fmt(n + '/' + d);
  }

  function cut(h, cols, rows, colorAt, label) {
    var width = 180 / cols;
    var height = 75 / rows;
    var cells = '';
    var x, y;
    for (y = 0; y < rows; y++) {
      for (x = 0; x < cols; x++) {
        cells += '<rect x="' + (30 + x * width).toFixed(2) + '" y="' + (23 + y * height).toFixed(2) +
          '" width="' + width.toFixed(2) + '" height="' + height.toFixed(2) + '" fill="' + colorAt(x, y) +
          '" stroke="#64748b"/>';
      }
    }
    return h.svg(cells + caption(label), label);
  }

  function caption(label) {
    return '<text x="120" y="137" text-anchor="middle" fill="#172554" font-size="12">' + label + '</text>';
  }

  function level(title, icon, names, khan, intro, rule, example, steps, tip) {
    return {
      title: title, icon: icon, khan: khan,
      skills: names.split(' ').map(function (name) { return 'g6_' + name; }),
      lesson: { intro: intro, formulaHtml: rule, exampleTitle: example, exampleSteps: steps, tip: tip }
    };
  }

  function unit(khan, title, icon, subtitle, ascend, galaxy, landmarks, guide, levels) {
    var id = 'g6_u' + (units.length + 1);
    levels.forEach(function (item, i) {
      item.isBoss = i === levels.length - 1;
      item.id = id + (item.isBoss ? '_boss' : '_l' + (i + 1));
    });
    units.push({
      id: id, khan: 'x4e42ea45ef356e08:' + khan, title: title, icon: icon, subtitle: subtitle,
      realm: { ascend: ascend, galaxy: galaxy },
      landmarks: landmarks,
      guidebook: guide.map(function (entry) { return { title: entry[0], body: entry[1] }; }),
      levels: levels
    });
  }

  skill('unit_product', '几个单位分数', function (h, id) {
    var d = h.int(id, 3, 10), k = h.int(id + 'k', 2, 6);
    return frac(h, id, f(h, 1, d) + ' × ' + k + ' 等于多少？', k, d,
      '把乘法读成把同样大的一小份相加。',
      '每一份都是 ' + f(h, 1, d) + '，' + k + ' 份合起来就是 ' + f(h, k, d) + '。分母还表示原来一整份的分法。');
  });

  skill('strip_product', '在纸条上涂分数乘积', function (h, id) {
    var d = h.int(id, 5, 10), k = h.int(id + 'k', 2, 4);
    return bar(h, id, '每次涂整条的 ' + f(h, 1, d) + '，连续涂 ' + k + ' 次，每次涂新的格子。一共涂几格？',
      d, 1, '小格', k, '先看看一次用掉几格，再数涂了几次。',
      '这条纸被平均分成 ' + d + ' 格，每次只涂 1 格。涂 ' + k + ' 次就是 ' + k + ' 格，占整条的 ' + f(h, k, d) + '。');
  });

  skill('integer_product', '分数乘整数', function (h, id) {
    var d = h.int(id, 4, 10), k = h.int(id + 'k', 2, 6);
    return frac(h, id, '算一算 ' + f(h, 3, d) + ' × ' + k + '。', 3 * k, d,
      '每一组有 3 个同样大的小份，先数小份总数。',
      '共有 3 × ' + k + ' = ' + 3 * k + ' 个 ' + f(h, 1, d) + '，写成 ' + f(h, 3 * k, d) + '。');
  });

  skill('grid_product', '把几小组涂色合起来', function (h, id) {
    var d = h.int(id, 4, 10), k = h.int(id + 'k', 2, 5);
    var v = cut(h, d, k, function (x) { return x < 2 ? '#60a5fa' : '#fff'; }, '每一横条是一个整体');
    return frac(h, id, '每横条涂了它的 ' + f(h, 2, d) + '，图里有 ' + k + ' 横条。把蓝色拼起来，相当于几条？', 2 * k, d,
      '数出所有蓝格，每格的大小用一整条作参照。',
      '蓝格有 2 × ' + k + ' 个，每格是 ' + f(h, 1, d) + ' 条，合起来是 ' + f(h, 2 * k, d) + ' 条。', v);
  });

  skill('equal_product', '认出相同的单位分数和', function (h, id) {
    var d = h.int(id, 4, 10), k = h.int(id + 'k', 2, 6);
    var a = '把 ' + k + ' 个 ' + '1/' + d + ' 相加';
    return h.multi(id, '哪些说法和 ' + f(h, 1, d) + ' × ' + k + ' 的意思一样？',
      [a, k + '/' + d], ['把 ' + d + ' 个 1/' + (d + 1) + ' 相加', k + '/' + (d * k)],
      options('看小份本身有多大，以及一共拿了几份。',
        '被加数是 ' + f(h, 1, d) + '，重复 ' + k + ' 次。也就是 ' + k + ' 个 ' + f(h, 1, d) + ' 合成 ' + f(h, k, d) + '。'));
  });

  skill('ribbon_total', '几段丝带的总长度', function (h, id) {
    var d = h.int(id, 4, 10), k = h.int(id + 'k', 2, 7);
    return frac(h, id, '每个书签系 ' + f(h, 3, d) + ' 米丝带，做 ' + k + ' 个要多少米？', 3 * k, d,
      '把每个书签用的长度写在一段线旁，想想要画几段。',
      '把 ' + k + ' 段一样长的丝带接起来，总长是 ' + f(h, 3, d) + ' × ' + k + ' = ' + f(h, 3 * k, d) + ' 米。');
  });

  skill('read_product', '看故事选乘法', function (h, id) {
    var d = h.int(id, 3, 10), k = h.int(id + 'k', 2, 6);
    return choose(h, id, '小禾每天喝 ' + f(h, 2, d) + ' 升水，记录了 ' + k + ' 天。哪个算式算总量？',
      '2/' + d + ' × ' + k, ['2/' + d + ' ÷ ' + k, '2/' + d + ' + ' + k],
      '数一数一份是多少，再看有几份。', '每一天是同样大的一份，' + k + ' 天相当于把 ' + f(h, 2, d) + ' 升加 ' + k + ' 次。');
  });

  skill('grid_overlap', '看重叠部分找积', function (h, id) {
    var a = h.int(id, 2, 5), b = h.int(id + 'b', 2, 5);
    var v = cut(h, a, b, function (x, y) {
      return x === 0 && y === 0 ? '#7c3aed' : x === 0 ? '#93c5fd' : y === 0 ? '#fbcfe8' : '#fff';
    }, '竖着取一列，横着取一行');
    return choose(h, id, '把纸竖分 ' + a + ' 列、横分 ' + b + ' 行。图中紫色是两次涂色重叠处，占全纸多少？',
      '1/' + a * b, ['1/' + (a + b === a * b ? a + b + 1 : a + b), '1/' + Math.max(a, b)],
      '用乘法数整张纸的小格，再数紫色小格。', '整张纸有 ' + a + ' × ' + b + ' = ' + a * b +
      ' 格，重叠处仅 1 格，所以是 ' + f(h, 1, a * b) + '。', v);
  });

  skill('fraction_product', '两个分数相乘', function (h, id) {
    var a = h.int(id, 4, 10), b = h.int(id + 'b', 3, 8);
    return frac(h, id, f(h, 3, a) + ' × ' + f(h, 2, b) + ' 等于多少？', 6, a * b,
      '想象先分成 ' + a + ' 列，再分成 ' + b + ' 行，重叠处有几格？',
      '总共分成 ' + a * b + ' 格，取 3 列和 2 行的重叠处，共 6 格。乘积是 ' + f(h, 6, a * b) + '。');
  });

  skill('scale_product', '乘积从小到大', function (h, id) {
    var n = h.int(id, 2, 16), d = h.int(id + 'd', 2, 8);
    return h.sort(id, '把 ' + n + ' 乘以三个不同的数，按结果从小到大排列。',
      [n + ' × 1/' + d, n + ' × 1', n + ' × ' + (d + 1) + '/' + d],
      options('三个算式都是从同一个数出发，比较各取了它的多少。',
        '取 ' + f(h, 1, d) + ' 倍得到一小部分，取 1 倍保持原数，取 ' + f(h, d + 1, d) + ' 倍则比原数大。'));
  });

  skill('mixed_product', '带分数先拆成小份', function (h, id) {
    var d = h.int(id, 3, 10), b = h.int(id + 'b', 2, 5);
    return frac(h, id, '算一算（1 + ' + f(h, 1, d) + '）× ' + f(h, 1, b) + '。', d + 1, d * b,
      '把 1 也换成和后面那一小份同样大小的小份。',
      '1 里有 ' + d + ' 个 ' + f(h, 1, d) + '，再加 1 个是 ' + f(h, d + 1, d) +
      '。取它的 ' + f(h, 1, b) + '，得到 ' + f(h, d + 1, d * b) + '。');
  });

  skill('cake_product', '一部分里再取一部分', function (h, id) {
    var d = h.int(id, 3, 10), b = h.int(id + 'b', 2, 6);
    return frac(h, id, '还剩 ' + f(h, 2, d) + ' 个蛋糕，小林吃了剩下的 ' + f(h, 1, b) + '。他吃了整个蛋糕的几分之几？',
      2, d * b, '先圈出剩的部分，再把圈到的部分均分。',
      '把剩的 ' + f(h, 2, d) + ' 平均分成 ' + b + ' 份，吃掉 1 份。' +
      '占整块蛋糕的 ' + f(h, 2, d) + ' × ' + f(h, 1, b) + ' = ' + f(h, 2, d * b) + '。');
  });

  skill('fraction_area', '分数边长的长方形', function (h, id) {
    var a = h.int(id, 3, 10), b = h.int(id + 'b', 2, 6);
    return frac(h, id, '长方形剪纸长 ' + f(h, 2, a) + ' 米，宽 ' + f(h, 1, b) + ' 米。面积是多少平方米？', 2, a * b,
      '在 1 平方米的方格纸上标出长和宽，看剪纸会占多少格。',
      '1 平方米可分成 ' + a + ' 列 × ' + b + ' 行。剪纸占 2 列、1 行，面积为 ' + f(h, 2, a * b) + ' 平方米。');
  });

  skill('fraction_cubes', '小方块拼长方体', function (h, id) {
    var a = h.int(id, 2, 5), b = h.int(id + 'b', 2, 5);
    return frac(h, id, '棱长 ' + f(h, 1, a) + ' 分米的小方块，每层排 ' + b + ' 个，叠 2 层。总体积是多少立方分米？',
      2 * b, a * a * a, '先想 1 立方分米能装几个这种小方块。',
      '1 立方分米有 ' + a + ' × ' + a + ' × ' + a + ' 个小方块，总共用了 ' + 2 * b +
      ' 个，所以体积是 ' + f(h, 2 * b, a * a * a) + ' 立方分米。');
  });

  skill('base_height', '长方体底面积乘高', function (h, id) {
    var d = h.int(id, 3, 10), height = h.int(id + 'h', 2, 6);
    return frac(h, id, '积木底面积是 ' + f(h, 2, d) + ' 平方分米，高 ' + height + ' 分米。体积是多少立方分米？',
      2 * height, d, '把 1 分米高看成一层，有几层一样的薄块？',
      '每层高 1 分米，体积为 ' + f(h, 2, d) + ' 立方分米。叠 ' + height + ' 层得到 ' + f(h, 2 * height, d) + ' 立方分米。');
  });

  skill('fraction_volume', '三条分数棱长求体积', function (h, id) {
    var a = h.int(id, 3, 10), b = h.int(id + 'b', 2, 6);
    return frac(h, id, '长方体长 ' + f(h, 2, a) + ' 米，宽 ' + f(h, 1, b) + ' 米，高 ' + f(h, 1, 2) + ' 米。体积是多少立方米？',
      1, a * b, '先算底面积，再想半米高相当于一米高的一半。', '底面积是 ' + f(h, 2, a * b) +
      ' 平方米，高只有半米，所以体积是 ' + f(h, 2, a * b) + ' × ' + f(h, 1, 2) + ' = ' + f(h, 1, a * b) + ' 立方米。');
  });

  skill('box_capacity', '分数和小数混合求容量', function (h, id) {
    var n = h.int(id, 2, 16);
    return num(h, id, '长方体饮料箱内部长 ' + n + ' 分米，宽 ' + f(h, 1, 2) + ' 分米，深 0.4 分米。装满是多少升？', n / 5,
      '半分米写成小数。算出立方分米数以后和升对照一下。',
      '底面宽 0.5 分米，0.5 × 0.4 = 0.2。体积是 ' + n + ' × 0.2 = ' + n / 5 + ' 立方分米。1 立方分米是 1 升，所以能装 ' + n / 5 + ' 升。');
  });

  unit('zh-hans-v2-fen-shu-cheng-fa-2', '分数乘法', '🍰', '把相同的小份合起来，再学会从一部分里取一部分。', '叠份竹林', '分格星港', [{ ico: '🎀', text: '丝带桥' }, { ico: '🧊', text: '叠层塔' }], [
    ['几个几分之一', '把整条纸平均分成 5 格，每格是 1/5。拿 3 格就是 3 个 1/5，也就是 3/5。'],
    ['两次取一部分', '一张方格纸先取几列，再在取到的列里取几行。总格数和重叠格数分别相乘，就能看出积的分母和分子。'],
    ['乘积的大小', '正数乘小于 1 的正数，就像只取原来的部分。乘 1 保持原样，乘大于 1 的数则放大。'],
    ['面积和体积', '长和宽相乘，拼出一层的面积。再乘高，就把薄薄的一层扩展到整个立体。']
  ], [
    level('单位分数的几倍', '🟦', 'unit_product strip_product equal_product', [
      'multiplying-unit-fractions-and-whole-numbers', 'understanding-multiplying-fractions-and-whole-numbers-2',
      'understanding-multiplying-fractions-and-whole-numbers'
    ], '把纸条折成同样宽的格子，一格就是一个单位分数。拿几格，就把这一格的大小加几次。',
    '1/b × n = n/b', '四个六分之一', ['把一条纸折成 6 等份。', '取 4 份，分母仍用 6。', '1/6 × 4 = 4/6 = 2/3。'], '一整条的分法没有变化，分母照旧。'),
    level('从一组到多组', '🧵', 'integer_product grid_product ribbon_total read_product', [
      'multiplying_fractions_by_integers', 'multiplying-fractions-and-whole-numbers-intuition',
      'multiplying-fractions-and-whole-numbers-word-problems', 'interpret-multiplying-fraction-and-whole-number-word-problems'
    ], '把每一组都画在同样长的纸条上。每组有好几个小份，先算共有几个小份，再写成分数。',
    '每份用量 × 份数 = 总用量', '三张卡片的丝带', ['每张卡片用 2/5 米。', '3 张共用 2 × 3 = 6 个 1/5 米。', '合计 6/5 米，也就是 1 又 1/5 米。'], '总长可以超过 1 米，假分数也能表示实际长度。'),
    level('从一部分再取', '🍰', 'grid_overlap fraction_product cake_product', [
      'understanding-multiplying-fractions-by-fractions', 'multiplying_fractions_0.5', 'multiplying-fractions-by-fractions-word-problems'
    ], '把一张纸先按列涂色，再按行取一部分。两次选中的重叠处，就表示从一部分里又取了一部分。',
    '分子乘分子，分母乘分母', '吃剩下蛋糕的一半', ['蛋糕剩 3/4，先画 4 列，留 3 列。', '取其中一半，把每列再切成上下两格，只拿上半格。', '拿了 8 格中的 3 格，即 3/4 × 1/2 = 3/8。'], '第二个分数的参照物是第一次取出的部分。'),
    level('乘法怎样缩放', '🔍', 'scale_product mixed_product', ['fraction-multiplication-as-scaling', 'multiplying_mixed_numbers_1'],
    '可以把乘法想成拉长或缩短纸条。带分数先把整条也换成小份，就能和剩下的小份一起算。',
    '正数乘小于 1 的正数会缩小，乘大于 1 的数会放大', '一又四分之一米的一半',
    ['1 米有 4 个 1/4 米。', '再加 1 个得到 5/4 米。', '乘 1/2 得到 5/8 米，比原来短。'], '化假分数时，整数部分也要先乘分母。'),
    level('纸面和小方块', '🧊', 'fraction_area fraction_cubes', ['area-of-rectangles-with-fractional-side-lengths', 'volume-with-cubes-with-fraction-lengths'],
    '长方形可以用小格铺，长方体可以用小方块填。铺满或填满之后，用每一小块的大小乘块数。',
    '面积 = 长 × 宽；体积 = 小方块体积 × 块数', '两层半分米方块',
    ['棱长 1/2 分米，一块体积是 1/8 立方分米。', '一层放 3 块，2 层共 6 块。', '体积是 6/8 = 3/4 立方分米。'], '小方块的棱长是长度，三条棱长相乘才得到体积。'),
    level('从底面向上叠', '📦', 'base_height fraction_volume box_capacity', [
      'find-volume-by-multiplying-area-of-base-times-height', 'volume_with_fractions', 'volume-word-problems-with-fractions'
    ], '先把箱底看成一张长方形，再沿高把它叠起来。高有半个长度单位时，体积就是一个长度单位高的一半。',
    '体积 = 底面积 × 高；1 立方分米 = 1 升', '半分米深的容器',
    ['底面长 4 分米、宽 1/2 分米，面积为 2 平方分米。', '高 0.5 分米，体积为 2 × 0.5 = 1 立方分米。', '按 1 立方分米等于 1 升，容量是 1 升。'], '求容量用容器内部尺寸，先检查长度单位是否相同。'),
    level('分数乘法挑战', '🏆', 'strip_product read_product grid_overlap mixed_product fraction_volume', [],
    '先画出整体，再标清取出的份数。遇到面积或体积时，问自己正在沿哪个方向继续分或叠。',
    '同量相加用分数乘整数；取某量的几分之几也用乘法', '半张剪纸再用三分之二',
    ['用 1/2 张纸作为本次要分的量。', '将这半张纸平分成 3 份，取 2 份。', '占整张纸 1/2 × 2/3 = 1/3。'], '先认准单位“1”，半张纸和整张纸的三分之二不同。')
  ]);

  skill('division_strip', '用图平分单位分数', function (h, id) {
    var d = h.int(id, 2, 5), k = h.int(id + 'k', 2, 5);
    var v = cut(h, d, k, function (x) { return x === 0 ? '#60a5fa' : '#fff'; }, '蓝色一列平均分成 ' + k + ' 份');
    return frac(h, id, '把蓝色的 ' + f(h, 1, d) + ' 张纸平均分给 ' + k + ' 人，每人得到整张纸的几分之几？', 1, d * k,
      '每人分到蓝色列里的 1 格，再数整张图有几格。',
      '原先的一列被分成 ' + k + ' 格。整张纸有 ' + d + ' × ' + k + ' 格，所以一格占 ' + f(h, 1, d * k) + '。', v);
  });

  skill('unit_divide', '单位分数除以整数', function (h, id) {
    var d = h.int(id, 3, 10), k = h.int(id + 'k', 2, 6);
    return frac(h, id, f(h, 1, d) + ' ÷ ' + k + ' 等于多少？', 1, d * k,
      '把原来的一小块还要切几刀？想一想分出的份数。',
      '原来 1 个整体切成 ' + d + ' 份；每份再均分成 ' + k + ' 份，整体就有 ' + d * k + ' 个更小的份。答案是 ' + f(h, 1, d * k) + '。');
  });

  skill('fraction_int_divide', '把几小份平均分', function (h, id) {
    var d = h.int(id, 4, 10), k = h.int(id + 'k', 2, 6);
    return frac(h, id, '将 ' + f(h, 3, d) + ' 升牛奶平均分进 ' + k + ' 个杯子，每杯多少升？', 3, d * k,
      '可以把每个原有小份都均分给所有杯子。',
      '每个 ' + f(h, 1, d) + ' 升分 ' + k + ' 份，一杯从中得到 ' + f(h, 1, d * k) + ' 升。原来有 3 个这样的小份，一杯共 ' + f(h, 3, d * k) + ' 升。');
  });

  skill('whole_divide_grid', '整条纸里有几小段', function (h, id) {
    var d = h.int(id, 2, 5), n = h.int(id + 'n', 2, 5);
    var v = cut(h, d, n, function () { return '#bfdbfe'; }, '每横条长 1 米');
    return bar(h, id, '把 ' + n + ' 米纸带按每段 ' + f(h, 1, d) + ' 米剪开。在答题条上涂出所得段数。', n * d + 2, 1, '段', n * d,
      '上一张图里，一行可以剪几段？别漏掉其他行。',
      '每米有 ' + d + ' 个 ' + f(h, 1, d) + ' 米，' + n + ' 米就有 ' + n + ' × ' + d + ' = ' + n * d + ' 段。', v);
  });

  skill('whole_divide', '整数除以单位分数', function (h, id) {
    var d = h.int(id, 2, 10), n = h.int(id + 'n', 2, 6);
    return num(h, id, '算一算 ' + n + ' ÷ ' + f(h, 1, d) + '。', n * d,
      '把算式读成：这些整份里一共有几个这样的小份？',
      '每个 1 里有 ' + d + ' 个 ' + f(h, 1, d) + '，所以 ' + n + ' 个 1 里有 ' + n * d + ' 个。');
  });

  skill('juice_divide', '分装饮料列式', function (h, id) {
    var d = h.int(id, 2, 10), n = h.int(id + 'n', 2, 6);
    return choose(h, id, '有 ' + n + ' 升果汁，每瓶装 ' + f(h, 1, d) + ' 升。哪个算式能求装满几瓶？',
      n + ' ÷ 1/' + d, [n + ' × 1/' + d, '1/' + d + ' ÷ ' + n], '总量已知，每瓶用量也已知，找的是份数。',
      '用总量除以一瓶的用量，' + n + ' ÷ ' + f(h, 1, d) + ' = ' + n * d + ' 瓶。');
  });

  skill('fraction_divide', '用同样的小份比大小', function (h, id) {
    var d = h.int(id, 4, 10), n = h.int(id + 'n', 3, 6);
    return frac(h, id, f(h, n, d) + ' ÷ ' + f(h, 2, d) + ' 等于多少？', n, 2,
      '两个分数的分母相同，可以用同一种小格数一数。',
      '被除数有 ' + n + ' 个 ' + f(h, 1, d) + '，除数有 2 个同样大小的格。每 2 格算一组，所以有 ' + f(h, n, 2) + ' 组。');
  });

  skill('fraction_servings', '剩下的纸能用几次', function (h, id) {
    var d = h.int(id, 3, 10), n = h.int(id + 'n', 2, 6);
    return num(h, id, '还剩 ' + f(h, n, d) + ' 米彩带，每个拉花用 ' + f(h, 1, d) + ' 米。能做几个？', n,
      '把剩下的彩带画成用相同小格拼成的线段。',
      '彩带有 ' + n + ' 个 ' + f(h, 1, d) + ' 米，每个拉花刚好用掉一小格，因此能做 ' + n + ' 个。');
  });

  skill('mixed_divide', '带分数除以带分数', function (h, id) {
    var d = h.int(id, 3, 10), n = h.int(id + 'n', 2, 5);
    return frac(h, id, '（' + n + ' + ' + f(h, 1, d) + '）÷（1 + ' + f(h, 1, d) + '）等于多少？',
      n * d + 1, d + 1, '把两个括号里的整数都用同样大小的小份表示。',
      '被除数是 ' + f(h, n * d + 1, d) + '，除数是 ' + f(h, d + 1, d) + '。' +
      '每组 ' + (d + 1) + ' 个小份，' + (n * d + 1) + ' 个小份就是 ' + f(h, n * d + 1, d + 1) + ' 组。');
  });

  unit('zh-hans-v2-fen-shu-chu-fa-2', '分数除法', '✂️', '从平均分与数份数出发，理解为什么除以分数等于乘它的倒数。', '均分溪谷', '切片星桥', [{ ico: '🍎', text: '分果亭' }, { ico: '✂️', text: '逆算台' }], [
    ['求一份', '把 1/3 升果汁均分成 2 杯，每杯是 1/3 的一半。用分数除以整数可以想成乘这个整数的倒数。'],
    ['求几份', '两米彩带按半米一段剪开，每米可剪两段。除以 1/2，就是数一数总长里有几个半米。'],
    ['同分母相除', '把两个分数都看成相同小格的个数。6/8 ÷ 3/8 相当于 6 格里有几个 3 格，答案是 2。'],
    ['写成乘倒数', '当分法不好直接看出来时，可以把除数取倒数并改成乘法。带分数要先写成假分数。']
  ], [
    level('把分数平均分', '🥛', 'division_strip unit_divide fraction_int_divide', [
      'dividing-fractions-by-whole-numbers-introduction', 'dividing_fractions_0.5', 'divide-fractions-by-whole-numbers'
    ], '把已有的一块纸均分给几个人，每个人还能用整体的几分之几来表示。再切一次，每份就更小了。',
    '分数 ÷ 正整数 = 分数 × 这个整数的倒数', '四分之一块纸平分三份',
    ['整张先分成 4 块，拿 1 块。', '再把拿到的一块分成 3 份，相当于整张能分成 12 份。', '每人拿到 1/12 张纸。'], '这里只分拿到的一块，最后的答案却要用整张纸作参照。'),
    level('整份里数小份', '🍼', 'whole_divide_grid whole_divide juice_divide', [
      'dividing-whole-numbers-by-unit-fractions-introduction', 'dividing_fractions', 'division-with-fractions-and-whole-numbers'
    ], '知道每份有多大，就用除法数一数总量里能装几份。每份不到 1，得到的份数可以比原来的整数大。',
    'n ÷ (1/b) = n × b', '三升果汁用四分之一升瓶装',
    ['每瓶装 1/4 升。', '每升可以装 4 瓶。', '三升装 3 × 4 = 12 瓶。'], '这里的答案单位是瓶，别写成升。'),
    level('分数也能除分数', '📏', 'fraction_divide fraction_servings mixed_divide', [
      'dividing_fractions_1.5', 'dividing-fractions-by-fractions-word-problems', 'divide-mixed-numbers'
    ], '先把两种长度换成同样的小格，就能像整数一样数每组几格。带分数也可以把整数部分换成小格再数。',
    'a ÷ (c/d) = a × (d/c)，c、d 均非 0', '四分之三米有几个八分之一米',
    ['把 3/4 米换成 6/8 米。', '每个小段长 1/8 米，相当于 1 格。', '一共有 6 格，所以能剪 6 段。'], '改成乘法时只倒过来写除数。'),
    level('分数除法挑战', '🏆', 'division_strip whole_divide_grid juice_divide fraction_divide mixed_divide', [],
    '分果汁之前先弄清是求每杯装多少，还是求能装几杯。画一条线段，给总量、每份量、份数中的两个标上已知数。',
    '总量 ÷ 份数 = 每份量；总量 ÷ 每份量 = 份数', '四分之三升果汁两种分法',
    ['分给 3 人，算 3/4 ÷ 3。', '每人得到 1/4 升。', '若每杯装 1/8 升，则 3/4 ÷ 1/8 = 6，能装满 6 杯。'], '同样用除法，答案的单位需要根据问题来定。')
  ]);

  skill('read_ratio', '读清比的前后项', function (h, id) {
    var a = h.int(id, 2, 6), b = h.int(id + 'b', 7, 11);
    return choose(h, id, '盒里有 ' + a + ' 支红笔、' + b + ' 支蓝笔。红笔支数与蓝笔支数的比怎样写？',
      a + ':' + b, [b + ':' + a, a + ':' + (a + b)], '读到“谁与谁的比”，先出现的量放在前面。',
      '红笔放前、蓝笔放后，所以写成 ' + a + ':' + b + '。两种笔的总支数没有进入这个比。');
  });

  skill('ratio_parts', '部分与整体分别配对', function (h, id) {
    var a = h.int(id, 2, 6), b = h.int(id + 'b', 7, 12);
    return h.match(id, '有 ' + a + ' 个足球、' + b + ' 个篮球。把说法和直接写出的比配对。',
      [['足球数与篮球数', a + ':' + b], ['篮球数与总球数', b + ':' + (a + b)], ['总球数与足球数', (a + b) + ':' + a]],
      options('先算出总球数，再看每个比的顺序。', '总球数为 ' + (a + b) + '。按所说顺序分别写出 ' + a + ':' + b + '、' + b + ':' + (a + b) + '、' + (a + b) + ':' + a + '。'));
  });

  skill('equal_ratio', '按相同比例调饮料', function (h, id) {
    var n = h.int(id, 2, 6), b = h.int(id + 'b', 2, 7);
    return num(h, id, '调饮料每 2 杯果汁配 ' + b + ' 杯水。现在倒 ' + 2 * n + ' 杯果汁，要倒几杯水才能保持味道？', b * n,
      '数一数现在有几组“2 杯果汁”。', '果汁有 ' + n + ' 组，每组配 ' + b + ' 杯水。水也要取 ' + n + ' 组，共 ' + b * n + ' 杯。');
  });

  skill('ratio_table', '在比值表里补数', function (h, id) {
    var p = h.int(id, 2, 8), n = h.int(id + 'n', 2, 7);
    return num(h, id, '每盒彩笔价格相同。<br>盒彩笔数：1、2、' + (n + 1) + '<br>总价（元）：' + p + '、' + p * 2 + '、？<br>问号处是多少？',
      p * (n + 1), '找准每一列的两个数分别表示什么，再从 1 盒那列出发。',
      '1 盒 ' + p + ' 元，增加到 ' + (n + 1) + ' 盒，总价也变成原来的 ' + (n + 1) + ' 倍，即 ' + p * (n + 1) + ' 元。');
  });

  skill('fraction_rate', '含分数的每份用量', function (h, id) {
    var a = h.int(id, 3, 10), b = h.int(id + 'b', 2, 6);
    return frac(h, id, '骑车 ' + f(h, 1, b) + ' 小时走了 ' + f(h, 2, a) + ' 千米。照这样骑，1 小时走多少千米？', 2 * b, a,
      '一小时可以分成几个题目给出的时间段？', '一小时有 ' + b + ' 段这样的时间，路程同样乘 ' + b + '，共 ' + f(h, 2 * b, a) + ' 千米。');
  });

  skill('unit_price', '总价和单价配对', function (h, id) {
    var p = h.int(id, 2, 13), n = h.int(id + 'n', 2, 6);
    return h.match(id, '三家文具店各卖 ' + n + ' 本一包的本子，最便宜的一包是 ' + p * n + ' 元。把包价和单价配对。',
      [[p * n + ' 元/包', p + ' 元/本'], [(p + 2) * n + ' 元/包', p + 2 + ' 元/本'], [(p + 1) * n + ' 元/包', p + 1 + ' 元/本']],
      options('每包几本，就把包价平均分成几份。', '每本价格 = 包价 ÷ ' + n +
        '，三种包价分别除以 ' + n + '，得到 ' + p + ' 元、' + (p + 2) + ' 元、' + (p + 1) + ' 元。'));
  });

  skill('compare_price', '按单价给文具排序', function (h, id) {
    var p = h.int(id, 2, 13), n = h.int(id + 'n', 2, 6);
    return h.sort(id, '第一家按 ' + n + ' 支一盒卖，盒价 ' + n * p + ' 元。请把三种买法按单价从低到高排。',
      [n + ' 支 ' + n * p + ' 元', '2 支 ' + 2 * (p + 1) + ' 元', '3 支 ' + 3 * (p + 2) + ' 元'],
      options('先把每种买法都换成买 1 支要几元。', '三种买法的单价依次是 ' + p + '、' + (p + 1) + '、' + (p + 2) + ' 元。用单价比，整盒彩笔支数不同也能公平比较。'));
  });

  skill('rate_time', '用每分钟用量倒推时间', function (h, id) {
    var p = h.int(id, 2, 10), n = h.int(id + 'n', 3, 9);
    return num(h, id, '每分钟折 ' + p + ' 颗纸星星。照这样折，做 ' + p * n + ' 颗需要几分钟？', n,
      '把总数按每分钟能折的颗数圈组。', '每 ' + p + ' 颗算一分钟的工作量。' + p * n + ' ÷ ' + p + ' = ' + n + '，所以要 ' + n + ' 分钟。');
  });

  unit('zh-hans-v2-bi', '比', '🥤', '看清两个量的比较顺序，保持比值，再用单位量解决问题。', '同配茶岭', '比值星站', [{ ico: '🥤', text: '调饮坊' }, { ico: '🖍️', text: '单价集' }], [
    ['比的顺序', '红球数与白球数的比，红球数先写。若问白球数与红球数，前后位置要交换。'],
    ['保持同一种配方', '一杯原汁配三杯水，两种用量都翻倍，味道就一样。比的前后项同时乘或除以同一个非零数，比值不变。'],
    ['一组一组写表', '表中同一列的两个量彼此对应。先找到最容易看懂的一列，再把两个数一起放大或缩小。'],
    ['统一到一份', '一盒几支笔和一盒多少钱都知道，就可以求每支笔的钱数。都换成一支的价格，比起来才公平。']
  ], [
    level('谁和谁相比', '🎨', 'read_ratio ratio_parts', ['representing-ratios'],
    '把红笔和蓝笔分开放，数清两个量。题目要求的顺序反映了谁在和谁比，写比时跟着这个顺序走。',
    '前项 : 后项，后项不能为 0', '足球与球的总数',
    ['有 3 个足球、5 个篮球。', '先求总数 3 + 5 = 8。', '足球数与总数的比是 3:8。'], '部分与部分相比，和部分与总数相比，后项不同。'),
    level('配方一起变', '🥤', 'equal_ratio ratio_table', ['ratio_word_problems', 'solving-ratio-problems-with-tables'],
    '想象把完全一样的两杯饮料倒在一起。原汁和水都变成原来的两倍，每一小口的味道依旧一样。',
    '比的前后项同时乘或除以同一个非零数，比值不变', '两套相同的颜料',
    ['一套用 2 勺蓝色和 3 勺白色。', '两套用量都乘 2，得到 4 勺和 6 勺。', '因此 2:3 = 4:6。'], '要保持配方，两个量得用同一个倍数。'),
    level('都换成一份', '🏷️', 'fraction_rate unit_price compare_price rate_time', ['rate_problems_1', 'rate_problems_0.5', 'comparing-rates', 'rate_problems_2'],
    '盒里笔数不一样，只看盒价没法知道哪家单价便宜。先平均分到一支，再比较或反推总量。',
    '单位量 = 总量 ÷ 份数', '两种本子哪种便宜',
    ['4 本 12 元，每本 12 ÷ 4 = 3 元。', '6 本 12 元，每本 12 ÷ 6 = 2 元。', '第二种每本便宜 1 元。'], '比快慢时也要统一时间单位，再比较同样长的时间走多远。'),
    level('比与单位量挑战', '🏆', 'ratio_parts equal_ratio fraction_rate compare_price rate_time', [],
    '先圈出两个量及它们的顺序。要保持配方就一起缩放，要比价格或速度就换算到同样的一份。',
    '每份量 × 份数 = 总量', '用两种速度走同一段路',
    ['小明每分钟走 60 米，小丽每分钟走 50 米。', '同一分钟里小明走得远，所以小明更快。', '走 300 米时，他们分别需要 5 分钟和 6 分钟。'], '同路程比用时，用时少的更快。')
  ]);

  function money(n) {
    return Number(n.toFixed(2));
  }

  function disk(h, mode, label) {
    var fill = mode === 'ring' ? '#93c5fd' : '#dbeafe';
    var svg = '<circle cx="104" cy="66" r="46" fill="' + fill + '" stroke="#2563eb" stroke-width="2"/>';
    if (mode === 'ring') {
      svg += '<circle cx="104" cy="66" r="23" fill="#f8fafc" stroke="#2563eb"/>';
    }
    if (mode === 'sector') {
      svg += '<path d="M104 66V20A46 46 0 0 1 150 66Z" fill="#93c5fd" stroke="#2563eb"/>' +
        '<path d="M104 57h9v9" fill="none" stroke="#334155"/>';
    }
    svg += '<path d="M' + (mode === 'diameter' ? 58 : 104) + ' 66H150" stroke="#334155"/>' +
      h.dot(104, 66, '#1e40af', 'O', -12, 17);
    return h.svg(svg + caption(label), label);
  }

  skill('circle_radius', '通过圆心找直径', function (h, id) {
    var r = h.int(id, 2, 17);
    return num(h, id, '圆的直径长 ' + r * 2 + ' 厘米，半径长多少厘米？', r,
      '在图上找圆心 O，想一想整条线被 O 分成几段等长的线。',
      '直径两端都在圆上，O 把它分成两条等长的半径。所以半径是 ' + r * 2 + ' ÷ 2 = ' + r + ' 厘米。',
      disk(h, 'diameter', '直径 ' + r * 2 + ' cm，半径 ?'));
  });

  skill('circle_points', '在网格上找圆的端点', function (h, id) {
    var r = h.int(id, 2, 5), direction = h.pick([[1, 0], [0, 1], [-1, 0], [0, -1]]);
    var x = r * direction[0], y = r * direction[1];
    var opts = options('先从 A 走到圆心，再沿同一方向走同样多的格。',
      'A 到圆心有 ' + r + ' 格。另一端在圆心的正对面，也离圆心 ' + r + ' 格，坐标为（' + -x + '，' + -y + '）。');
    opts.rings = [r];
    opts.marks = [{ x: x, y: y, label: 'A' }, { x: 0, y: 0, label: 'O' }];
    return h.point(id, '圆心 O 在原点，半径 ' + r + ' 格。A 在（' + x + '，' + y + '）。请标出以 A 为一端的直径的另一端。', [-x, -y], opts);
  });

  skill('circle_perimeter', '围圆一圈有多长', function (h, id) {
    var d = h.int(id, 2, 17), c = money(3.14 * d);
    return num(h, id, '直径 ' + d + ' 米的圆形花坛，绕边走一圈是多少米？π 取 3.14。', c,
      '把圆边剪开拉直，长度约是直径的几倍？', '周长与直径的比约是 3.14，所以走一圈是 ' + d + ' × 3.14 = ' + c + ' 米。',
      disk(h, 'diameter', '直径 ' + d + ' m，周长 ?'));
  });

  skill('diameter_from_c', '从周长找直径', function (h, id) {
    var d = h.int(id, 2, 17), c = money(3.14 * d);
    return num(h, id, '圆桌边沿长 ' + c + ' 分米。π 取 3.14，桌面直径长多少分米？', d,
      '沿边的长度等于几倍直径？倒过来怎样算？', c + ' 分米相当于 3.14 倍直径。除以 3.14，得到直径 ' + d + ' 分米。',
      disk(h, 'diameter', '周长 ' + c + ' dm，直径 ?'));
  });

  skill('circle_area', '半径平方求圆面积', function (h, id) {
    var r = h.int(id, 2, 15), area = money(3.14 * r * r);
    return num(h, id, '圆形剪纸半径 ' + r + ' 厘米，面积是多少平方厘米？π 取 3.14。', area,
      '想象把圆切成小扇形交错拼起来，拼出图形的高相当于半径。',
      '拼成的近似长方形长是半个圆周，即 3.14 × ' + r + '，宽是 ' + r + '。所以面积是 3.14 × ' + r * r + ' = ' + area + ' 平方厘米。',
      disk(h, 'radius', '半径 ' + r + ' cm，面积 ?'));
  });

  skill('circle_area_from_c', '已知周长求面积', function (h, id) {
    var r = h.int(id, 2, 12), c = money(6.28 * r), area = money(3.14 * r * r);
    return h.sort(id, '圆形桌布的周长是 ' + c + ' 分米，π 取 3.14。把求面积的算式按先后排好。',
      [c + ' ÷ 3.14，求直径', 2 * r + ' ÷ 2，求半径', '3.14 × ' + r + '²，求面积'],
      options('面积公式用半径。先找只用周长就能求出的量。',
        '周长除以 π 得直径 ' + 2 * r + ' 分米，再除以 2 得半径 ' + r + ' 分米。最后得到面积 ' + area + ' 平方分米。',
        disk(h, 'diameter', '周长 ' + c + ' dm，面积 ?')));
  });

  skill('sector_area', '四分之一圆的面积', function (h, id) {
    // 半径取偶数：r² 能被 4 整除，面积恰好是两位小数；奇数半径会出现 7.065 这类要四舍五入的数。
    // 取 2~14 共 13 个值，变式足够多，不会偶然只剩 7 种题面。
    var r = h.int(id, 2, 14) * 2, area = money(3.14 * r * r / 4);
    return num(h, id, '图中的蓝色扇形圆心角为 90°，半径 ' + r + ' 厘米。面积是多少平方厘米？π 取 3.14。', area,
      '几个这样的直角扇形能拼回整圆？', '90° 占 360° 的四分之一。整圆面积为 3.14 × ' + r * r + '，再除以 4 得 ' + area + ' 平方厘米。',
      disk(h, 'sector', '半径 ' + r + ' cm，圆心角 90°，面积 ?'));
  });

  skill('ring_area', '外圆减内圆求圆环', function (h, id) {
    var r = h.int(id, 2, 8), R = r + h.int(id + 'gap', 2, 6), area = money(3.14 * (R * R - r * r));
    return choose(h, id, '圆形贴纸外圆半径 ' + R + ' 厘米，剪去半径 ' + r + ' 厘米的同心圆。蓝色面积是多少平方厘米？π 取 3.14。（图为示意，不按比例。）',
      area, [money(3.14 * r * r), money(3.14 * R * R)], '把蓝色圆环和剪掉的小圆拼回去，原来是什么形状？',
      '用大圆面积减小圆面积，算式是 3.14 ×（' + R + '² − ' + r + '²）= ' + area + ' 平方厘米。',
      disk(h, 'ring', '示意图：外半径 ' + R + ' cm，内半径 ' + r + ' cm，面积 ?'));
  });

  unit('zh-hans-v2-yuan', '圆', '⭕', '从圆心和半径出发，算圆周、圆面积和阴影部分。', '月轮石阵', '环轨星庭', [{ ico: '🧭', text: '对径门' }, { ico: '🌙', text: '月弧台' }], [
    ['圆心与半径', '圆上的点离圆心一样远。这段距离叫半径，经过圆心的直径长度是半径的两倍。'],
    ['把圆周拉直', '把一根线绕杯口一圈，拉直后量到的是周长。周长除以直径约等于 3.14。'],
    ['把圆拼平', '把相同的小扇形一正一反排开，拼出的形状越来越像长方形。高约是半径，底约是半个圆周。'],
    ['从整圆取一块', '90° 扇形占整圆四分之一。剪掉中间一块圆后的余下部分，可以用大圆面积减小圆面积。']
  ], [
    level('圆心到圆边', '📍', 'circle_radius circle_points', ['radius_diameter_and_circumference'],
    '从圆心朝每个方向画相同长的线，线的端点都落在同一个圆上。把一条半径往相反方向接长一倍，就画出一条直径。',
    '直径 = 2 × 半径', '铅笔画一直径',
    ['画半径 3 厘米的圆，标出圆心。', '画一条经过圆心并连接两侧圆边的线段。', '两段各 3 厘米，全长 6 厘米。'], '连接圆上两点的线段只有经过圆心时才是直径。'),
    level('一圈有多长', '🪢', 'circle_perimeter diameter_from_c', ['find-the-radius-or-diameter-of-a-circle-from-the-circumference-or-area'],
    '用棉线贴着圆边绕一圈，再拉直测量。把几个圆的周长分别除以各自直径，会发现所得的数都接近 π。',
    '周长 = π × 直径 = 2 × π × 半径', '圆杯口的直径',
    ['棉线绕杯口一圈，长 31.4 厘米。', '以 π 约等于 3.14 计算，周长是直径的 3.14 倍。', '直径是 31.4 ÷ 3.14 = 10 厘米。'], '由周长算出直径后，想求半径还要除以 2。'),
    level('圆面、扇形和圆环', '🌙', 'circle_area circle_area_from_c sector_area ring_area', [
      'area_of_a_circle', 'area-and-circumference-of-circles', 'area-and-circumference-of-parts-of-circles', 'shaded_areas'
    ], '把圆切成许多窄扇形，一正一反拼成近似长方形。面积与扇形的圆心角成正比，所以能从整圆面积算一块扇形。',
    '圆面积 = π × 半径²；扇形面积 = 圆面积 × 圆心角 ÷ 360°', '半径 4 厘米的直角扇形',
    ['整圆面积是 3.14 × 16 = 50.24 平方厘米。', '四个 90° 扇形拼回整圆。', '每块面积是 50.24 ÷ 4 = 12.56 平方厘米。'], '求圆环面积要分别平方再相减，半径相减后平方会漏掉面积。'),
    level('圆的测量挑战', '🏆', 'circle_points diameter_from_c circle_area_from_c sector_area ring_area', [],
    '用手指沿边绕一圈想到周长，用手掌盖住纸面想到面积。把直径换成半径之后，再看求的是整圆、扇形还是挖空后剩下的部分。',
    '周长 = πd；面积 = πr²；圆环面积 = 大圆面积 − 小圆面积', '环形花带',
    ['外半径 2 米、内半径 1 米。', '外圆面积 12.56 平方米，内圆面积 3.14 平方米。', '相减得花带面积 9.42 平方米。'], '半径放大两倍时，周长放大两倍，面积放大四倍。')
  ]);

  skill('percent_read', '百分号表示每百份', function (h, id) {
    var p = h.int(id, 2, 19) * 5;
    return choose(h, id, '图书角的书有 ' + p + '% 是科普书。这个百分数怎样理解？',
      '每 100 份里科普书占 ' + p + ' 份', ['每 ' + p + ' 份里科普书占 1 份', '每 100 份里科普书占 ' + (100 - p === p ? p + 5 : 100 - p) + ' 份'],
      '想象把所有书平均分成 100 份，百分号前的数在数什么？',
      p + '% 表示科普书占总数的 ' + f(h, p, 100) + '，用同样大小的百分之一作参照。');
  });

  skill('percent_shade', '用格子表示百分数', function (h, id) {
    var k = h.int(id, 2, 19);
    return bar(h, id, '每格表示整条的 5%。请涂出整条的 ' + 5 * k + '%。', 20, 5, '%', k,
      '数一数目标百分数里有几份 5%。', '20 格就是 100%。每格 5%，所以 ' + 5 * k + ' ÷ 5 = ' + k + ' 格。');
  });

  skill('percent_forms', '同一个数三种写法', function (h, id) {
    var a = h.int(id, 1, 17), p = a * 5;
    return h.match(id, '先从 ' + f(h, a, 20) + ' 入手，把左右两列中表示同一个数的写法配对。',
      [[a + '/20', p + '%'], [(p + 5) / 100, (p + 5) + '%'], [(p + 10) + '%', (p + 10) / 100]],
      options('把二十分之几的分子和分母同时乘 5，小数可以先按位值换成百分之几。',
        f(h, a, 20) + ' = ' + f(h, p, 100) + ' = ' + p + '%。另两组是 ' + (p + 5) / 100 +
        ' = ' + (p + 5) + '%，以及 ' + (p + 10) + '% = ' + (p + 10) / 100 + '。'));
  });

  skill('decimal_to_p', '小数化成百分数', function (h, id) {
    var p = h.int(id, 1, 23) * 5;
    return num(h, id, '把 ' + p / 100 + ' 写成百分数。百分号前应填多少？', p,
      '先用分母为 100 的分数写出这个小数。',
      p / 100 + ' = ' + f(h, p, 100) + '，所以写成 ' + p + '%。');
  });

  skill('p_to_decimal', '百分数化成小数', function (h, id) {
    var p = h.int(id, 1, 25) * 5;
    return num(h, id, p + '% 写成小数是多少？', p / 100, '百分号可读成“除以 100”。',
      p + '% = ' + p + ' ÷ 100 = ' + p / 100 + '。小数点向左移两位，不够时补 0。');
  });

  skill('p_to_fraction', '百分数化成分数', function (h, id) {
    var k = h.int(id, 1, 19);
    return frac(h, id, '用分数表示 ' + k * 5 + '%。', k, 20,
      '把百分数看成分母为 100 的分数，然后试试约分。',
      k * 5 + '% = ' + f(h, k * 5, 100) + '。分子和分母都除以 5，得到 ' + f(h, k, 20) + '，还可按公因数继续约分。');
  });

  skill('find_percent', '先求比值再写百分数', function (h, id) {
    var k = h.int(id, 2, 18), n = h.int(id + 'n', 1, 3);
    return num(h, id, '班里 ' + 20 * n + ' 人，其中 ' + k * n + ' 人报名跳绳。跳绳报名率是百分之几？填百分号前的数。', 5 * k,
      '问的是报名人数占全班的哪一部分。把相除结果换成分母为 100 的分数。',
      '报名人数 ÷ 全班人数 = ' + f(h, k * n, 20 * n) + ' = ' + f(h, k, 20) + ' = ' + f(h, 5 * k, 100) + '，所以是 ' + 5 * k + '%。');
  });

  skill('percent_raise', '先算涨价金额', function (h, id) {
    var n = h.int(id, 2, 15), p = h.int(id + 'p', 1, 5) * 5;
    return num(h, id, '滑板原价 ' + n * 20 + ' 元，提价 ' + p + '%。现在卖多少元？', n * 20 + n * p / 5,
      '先把原价看作 100%，求增加的那部分钱，再加回原价。',
      '增加 ' + n * 20 + ' × ' + p + '% = ' + n * p / 5 + ' 元。新价是 ' + n * 20 + ' + ' + n * p / 5 + ' = ' + (n * 20 + n * p / 5) + ' 元。');
  });

  skill('percent_part', '求总数的一定百分比', function (h, id) {
    var n = h.int(id, 2, 10), k = h.int(id + 'k', 2, 18);
    return num(h, id, '一卷彩纸长 ' + n * 20 + ' 厘米，用去了 ' + k * 5 + '%。用去多少厘米？', n * k,
      '先把卷纸等分 20 段，每段代表 5%，再数用去几段。',
      '每 5% 长 ' + n + ' 厘米。用去 ' + k * 5 + '% 即 ' + k + ' 段，长度是 ' + n + ' × ' + k + ' = ' + n * k + ' 厘米。');
  });

  skill('percent_tax', '按标价计算税额', function (h, id) {
    var n = h.int(id, 2, 16), p = h.int(id + 'p', 1, 4) * 5;
    return num(h, id, '在班级商店模拟活动中，商品标价 ' + n * 20 + ' 元，规定另收标价的 ' + p + '% 作模拟税款。结账共多少元？',
      n * 20 + n * p / 5, '判断模拟税款是按哪个金额算的，结账时需把这笔钱算进去。',
      '按标价算出模拟税款 ' + n * 20 + ' × ' + p + '% = ' + n * p / 5 +
      ' 元。结账需付标价加税款，合计 ' + (n * 20 + n * p / 5) + ' 元。');
  });

  skill('percent_discount', '折扣后付多少钱', function (h, id) {
    var n = h.int(id, 2, 16), p = h.int(id + 'p', 1, 5) * 5;
    var off = n * p / 5, total = n * 20 - off;
    return h.multi(id, '书包原价 ' + n * 20 + ' 元，降价 ' + p + '%。哪些说法正确？',
      ['现价是 ' + total + ' 元', '现价占原价 ' + (100 - p) + '%'],
      ['现价是 ' + off + ' 元', '现价占原价 ' + p + '%'],
      options('100% 代表原价，扣去的百分数和剩下的百分数要分清。',
        '少付 ' + n * 20 + ' × ' + p + '% = ' + off + ' 元。还要付原价的 ' + (100 - p) + '%，也就是 ' + total + ' 元。'));
  });

  unit('zh-hans-v2-bai-fen-shu-1', '百分数', '💯', '用统一的百分之一作比较，再算折扣、增减与实际用量。', '百格书院', '百份星街', [{ ico: '🎨', text: '百格墙' }, { ico: '🛒', text: '折扣铺' }], [
    ['百分数的参照', '把总量看成 100 份，百分数说明其中占多少份。可以超过 100%，那就比参照的整体还多。'],
    ['三种写法', '0.25、25/100 和 25% 都表示同一个数。换写法时，要让数的大小保持一样。'],
    ['部分占多少', '先用部分量除以整体量，再把比值写成百分数。先想清楚整体指谁，才能选对除数。'],
    ['涨价和降价', '先把原价看成 100%。算出增减金额再加回或扣掉，也可以直接用变化后的百分数乘原价。']
  ], [
    level('把整体看成一百份', '🟩', 'percent_read percent_shade percent_forms',
    ['intro-to-percents', 'percents-from-fraction-models', 'relate-fractions--decimals--and-percents'],
    '在格子纸上把整张纸涂出一部分，再想象把方格补成 100 份。用百分数表示这块颜色占多少份，和用小数或分数说明的是同一个大小。',
    'p% = p/100', '涂半张方格纸', ['整张分 20 格，每格占 5%。', '半张纸占其中 10 格。', '10 × 5% = 50%，也就是 0.5。'], '百分号前写 50 时，整个百分数等于 0.5。'),
    level('同一个量换写法', '🔄', 'decimal_to_p p_to_decimal p_to_fraction find_percent',
    ['converting_decimals_to_percents', 'converting_percents_to_decimals', 'converting-between-fractions-and-percents', 'finding_percents'],
    '换写法像换一把尺，数的大小保持不变。先用百分之一来数，就容易在分数、小数和百分数之间来回换。',
    '部分 ÷ 整体 = 部分占整体的比值，再化成百分数', '四十人里十六人跑步',
    ['把 40 人当作整体。', '16 ÷ 40 = 0.4。', '0.4 = 40/100 = 40%。'], '分数和小数可以先互化，约分前后表示同样大小。'),
    level('价格和实际用量', '🛍️', 'percent_raise percent_part percent_tax percent_discount',
    ['markup_and_commission_word_problems', 'percentage_word_problems_1', 'tax-and-tip-word-problems', 'discount_tax_and_tip_word_problems'],
    '在纸上画一条线段当原价，把它标为 100%。涨价在末尾加一段，打折就从末尾去掉一段。',
    '实际量 = 整体量 × 所占百分比', '八十元书包降价百分之十五',
    ['原价 80 元看成 100%。', '降价后还需付 85%。', '80 × 0.85 = 68 元。'], '八五折表示付原价的 85%，降价部分是另外的 15%。'),
    level('百分数应用挑战', '🏆', 'percent_shade percent_forms find_percent percent_raise percent_discount', [],
    '先说清谁是整体，再决定要找部分量还是百分比。画条形图能看出来付的钱是原价的一部分，还是原价再增加一截。',
    '部分量 = 整体量 × 百分比；百分比 = 部分量 ÷ 整体量', '零花钱账本',
    ['有 40 元，把这笔钱当整体。', '买文具用了 25%，花了 40 × 0.25 = 10 元。', '还剩 30 元，占 30 ÷ 40 = 75%。'], '继续用剩下的钱时，先读清新问题是否把 30 元当整体。')
  ]);

  function pie(h, percent, detail) {
    var a = Math.PI * 2 * percent / 100;
    var x = (67 + 44 * Math.sin(a)).toFixed(2);
    var y = (69 - 44 * Math.cos(a)).toFixed(2);
    return h.svg('<circle cx="67" cy="69" r="44" fill="#fde68a" stroke="#9a6700"/>' +
      '<path d="M67 69V25A44 44 0 ' + (percent > 50 ? 1 : 0) + ' 1 ' + x + ' ' + y +
      'Z" fill="#93c5fd" stroke="#2563eb"/>' +
      '<rect x="122" y="45" width="12" height="12" fill="#93c5fd"/><text x="142" y="55" font-size="11" fill="#172554">' +
      detail[0] + '</text><rect x="122" y="70" width="12" height="12" fill="#fde68a"/>' +
      '<text x="142" y="80" font-size="11" fill="#172554">' + detail[1] + '</text>' + caption(detail[2]),
      detail.join('，'));
  }

  skill('pie_part', '从扇形比例求人数', function (h, id) {
    var k = h.int(id, 2, 18), n = h.int(id + 'n', 1, 3);
    var v = pie(h, k * 5, ['步行 ' + k * 5 + '%', '其他方式', '全班 ' + 20 * n + ' 人，步行 ? 人']);
    return num(h, id, '图中蓝色表示步行上学的人。全班 ' + 20 * n + ' 人，步行的占 ' + k * 5 + '%。有几人步行？', n * k,
      '圆是一整个班，蓝色占圆的几分之几，就取全班的同样一部分。',
      '全班的 5% 是 ' + n + ' 人。蓝色是 ' + k + ' 个 5%，所以步行的有 ' + n * k + ' 人。', v);
  });

  skill('pie_left', '用另一块补足一整圆', function (h, id) {
    var p = h.int(id, 1, 18) * 5;
    var v = pie(h, p, ['科普 ' + p + '%', '故事 ?', '图书角只统计这两类书']);
    return bar(h, id, '图书角蓝色扇形占 ' + p + '%。请用条形格子涂出黄色扇形占的百分数，每格表示 5%。',
      20, 5, '%', (100 - p) / 5, '蓝色和黄色拼在一起正好是一个圆。先算黄色所占百分比。',
      '一整圆是 100%，蓝色占 ' + p + '%，黄色占 100% − ' + p + '% = ' + (100 - p) + '%。因此要涂 ' + (100 - p) / 5 + ' 格。', v);
  });

  skill('pie_angle', '从百分数画圆心角', function (h, id) {
    var p = h.int(id, 2, 18) * 5;
    var v = pie(h, p, ['球类 ' + p + '%', '其他项目', '蓝色扇形的圆心角 ?']);
    return choose(h, id, '体育节报名项目中球类占 ' + p + '%。蓝色扇形的圆心角应画成多少度？',
      360 * p / 100, [p, 180 * p / 100], '想一想圆心走完整一圈有多少度。取整圈的同样比例。',
      '圆心转一圈是 360°，蓝色占它的 ' + p + '%，所以圆心角为 360° × ' + p + '% = ' + 360 * p / 100 + '°。', v);
  });

  skill('pie_angle_match', '圆心角和百分数配对', function (h, id) {
    var k = h.int(id, 1, 17), p = k * 5;
    var v = pie(h, p, ['蓝色 ' + p + '%', '黄色其余', '蓝色圆心角 ?']);
    return h.match(id, '蓝色扇形占整圆 ' + p + '%，示意图仅展示这一项。请把三组圆心角和百分数配对。',
      [[p + '%', k * 18 + '°'], [(p + 5) + '%', (k + 1) * 18 + '°'], [(p + 10) + '%', (k + 2) * 18 + '°']],
      options('整圆分成 20 份，每份是 5%。看看一份对应多少度。',
        '360° ÷ 20 = 18°，每多 5% 就多 18°。三种比例依次包含 ' + k + '、' + (k + 1) + '、' + (k + 2) + ' 个 5%。', v));
  });

  skill('pie_compare', '比较扇形时先看总数', function (h, id) {
    var p = h.int(id, 2, 18) * 5, n = h.int(id + 'n', 1, 6);
    var v = pie(h, p, ['科普 ' + p + '%', '其他图书', '两班的统计图外观一致']);
    return h.multi(id, '甲班有 ' + n * 20 + ' 本书，乙班有 ' + n * 40 + ' 本书，两班的科普书都占 ' + p + '%。哪些判断正确？',
      ['两班科普书所占百分比相同', '乙班科普书的本数是甲班的 2 倍'],
      ['两班科普书的本数相同', '甲班科普书所占百分比较大'],
      options('想一想圈出了同样一部分时，两个班各自的一整份一样大吗？',
        '两班都取各自藏书的 ' + p + '%。乙班总量是 2 倍，取同样比例时，乙班科普书本数也变成 2 倍。', v));
  });

  skill('pie_total', '由一块扇形倒推总数', function (h, id) {
    var k = h.int(id, 2, 15), n = h.int(id + 'n', 2, 6);
    var v = pie(h, k * 5, ['唱歌 ' + k * 5 + '%', '其他节目', '唱歌 ' + n * k + ' 人，合计 ? 人']);
    return num(h, id, '参加文艺节的同学各报一项。唱歌的 ' + n * k + ' 人，占总人数的 ' + k * 5 + '%。一共有多少人？',
      n * 20, '由蓝色部分先算出每 5% 有多少人，再找整个圆有几个 5%。',
      k * 5 + '% 是 ' + k + ' 个 5%，每 5% 有 ' + n * k + ' ÷ ' + k + ' = ' + n + ' 人。20 个 5% 共 ' + n * 20 + ' 人。', v);
  });

  unit('zh-hans-v2-shan-xing-tong-ji-tu-2', '扇形统计图', '📊', '把整圆看作整体，用扇形比较各部分的占比。', '扇影花园', '扇图星盘', [{ ico: '🟡', text: '全圆广场' }, { ico: '📊', text: '图例廊' }], [
    ['先找整体', '扇形统计图用整个圆表示全部。画圆之前，先确定统计了谁、共有多少。'],
    ['大小看占比', '离圆心同样远的一圈边上，扇形越大，所占份额越多。图例告诉我们每种颜色是谁。'],
    ['占比决定角度', '圆心角转一圈是 360°，半圆是 180°。把 360° 乘对应百分比，就能定出这一块的角。'],
    ['同占比也要看总量', '同样大的两块扇形，可能来自总量不同的两组数据。想比较实际个数，还要把各自的总量乘占比。']
  ], [
    level('整圆里的每一块', '🟡', 'pie_part pie_left pie_compare', [],
    '把整圆当成一整个班或一整组图书，再根据颜色找到所说的那一块。扇形占圆的百分比就是该类占总量的百分比。',
    '部分量 = 总量 × 占比；各部分占比相加是 100%', '班级通学方式',
    ['全班 40 人，步行占 25%。', '步行人数为 40 × 25% = 10 人。', '其他方式占 75%，有 40 − 10 = 30 人。'], '先读图例，再用百分数对应题目问的类别。'),
    level('按占比画扇形', '📐', 'pie_angle pie_angle_match pie_total', [],
    '把圆心当作转身的地方，一圈转 360°。扇形越大，表示转过的角越多，占的比例也越大。',
    '圆心角 = 360° × 占比；总量 = 部分量 ÷ 占比', '绘制三成的扇形',
    ['把整圆转过的角记为 360°。', '求 30% 对应的角，360° × 0.3 = 108°。', '画两条半径，夹角取 108°，再标出类别和 30%。'], '百分数和角度要换算，30% 的圆心角是 108°。'),
    level('扇形统计图挑战', '🏆', 'pie_part pie_left pie_angle_match pie_compare pie_total', [],
    '读图先找整体和图例，求数量要看总数，画图要看圆心角。两张统计图放在一起时，再问两个整体是否一样大。',
    '占比 = 部分量 ÷ 总量 = 圆心角 ÷ 360°', '两组队员的跳绳人数',
    ['甲组 20 人、乙组 40 人，各有 50% 选跳绳。', '占比相等，两张图的扇形圆心角同为 180°。', '人数分别是 10 和 20，占比相同而人数不同。'], '把占比当人数直接比较容易误读不同总量的图。')
  ]);

  function solid(h, cone, label) {
    var shapes = cone ?
      '<path d="M94 20L42 100A52 15 0 0 0 146 100Z" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>' +
      '<ellipse cx="94" cy="100" rx="52" ry="15" fill="none" stroke="#2563eb"/>' :
      '<path d="M42 35V100A52 15 0 0 0 146 100V35Z" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>' +
      '<ellipse cx="94" cy="35" rx="52" ry="15" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>' +
      '<path d="M42 100A52 15 0 0 1 146 100" fill="none" stroke="#2563eb" stroke-dasharray="4 3"/>';
    return shapes + '<path d="M94 ' + (cone ? 20 : 35) + 'V100H146M94 91h9v9" fill="none" stroke="#334155" stroke-dasharray="4 3"/>' + caption(label);
  }

  function solidVisual(h, cone, label) {
    return h.svg(solid(h, cone, label), (cone ? '圆锥' : '圆柱') + '，' + label);
  }

  skill('cylinder_volume', '圆柱的底面积乘高', function (h, id) {
    var r = h.int(id, 2, 6), height = h.int(id + 'h', 2, 8), v = money(3.14 * r * r * height);
    return num(h, id, '圆柱形笔筒内半径 ' + r + ' 厘米，内高 ' + height + ' 厘米。内部体积多少立方厘米？π 取 3.14。图为示意图，不一定按比例。',
      v, '先求一张底面圆片的面积，再沿高叠起来。', '底面积为 3.14 × ' + r * r + ' = ' + money(3.14 * r * r) +
      ' 平方厘米。乘高 ' + height + ' 厘米，得到 ' + v + ' 立方厘米。', solidVisual(h, false, 'r=' + r + ' cm，h=' + height + ' cm，体积 ?'));
  });

  skill('cylinder_height', '由体积反求圆柱高', function (h, id) {
    var s = h.int(id, 3, 15), height = h.int(id + 'h', 2, 7);
    return num(h, id, '圆柱底面积 ' + s + ' 平方厘米，体积 ' + s * height + ' 立方厘米。垂直高是多少厘米？图为示意图，不一定按比例。',
      height, '把底面积看成每 1 厘米高的一层所用的立方厘米数。',
      '每叠 1 厘米高就增加 ' + s + ' 立方厘米。用总量 ' + s * height + ' ÷ ' + s + ' = ' + height + '，高为 ' + height + ' 厘米。',
      solidVisual(h, false, '底 ' + s + ' cm²，体积 ' + s * height + ' cm³，高 ?'));
  });

  skill('cylinder_compare', '比较同高圆柱体积', function (h, id) {
    var s = h.int(id, 3, 16), height = h.int(id + 'h', 2, 9);
    var v = h.svgBox(solid(h, false, '甲：底 ' + s + ' cm²，高 ' + height + ' cm') +
      '<g transform="translate(230 0)">' + solid(h, false, '乙：底 ' + 2 * s + ' cm²，高 ' + height + ' cm') +
      '</g>' + '<text x="235" y="155" text-anchor="middle" fill="#172554" font-size="12">体积关系 ?</text>', '两个同高的圆柱，乙的底面积是甲的两倍', 470, 170);
    return h.multi(id, '甲、乙圆柱都高 ' + height + ' 厘米，底面积分别是 ' + s + ' 和 ' + 2 * s + ' 平方厘米。哪些判断正确？图为示意图，不一定按比例。',
      ['乙的体积是甲的 2 倍', '两圆柱每厘米高的体积不同'],
      ['甲的体积是乙的 2 倍', '甲乙的体积相等'],
      options('对于同样的高，只比较每层圆片的大小。', '甲每厘米高有 ' + s + ' 立方厘米，乙有 ' + 2 * s +
        ' 立方厘米。叠同样多的层，乙的总体积仍是甲的 2 倍。', v));
  });

  skill('solid_shapes', '看底面与顶点认立体', function (h, id) {
    var r = h.int(id, 2, 6), height = h.int(id + 'h', 2, 8), first = h.pick([true, false]);
    var a = '甲：r=' + r + '，h=' + height, b = '乙：r=' + r + '，h=' + height;
    var v = h.svgBox(solid(h, first, a) + '<g transform="translate(230 0)">' + solid(h, !first, b) +
      '</g><text x="235" y="155" text-anchor="middle" fill="#172554" font-size="12">甲、乙各是什么立体？</text>', '甲乙是同底等高的圆柱和圆锥', 470, 170);
    return h.match(id, '给半径 ' + r + ' 厘米、高 ' + height + ' 厘米的两个立体配上名称。图为示意图，不一定按比例。',
      [['甲', first ? '圆锥' : '圆柱'], ['乙', first ? '圆柱' : '圆锥']],
      options('手指沿图往上走，看看是收成一个尖点，还是仍有一个圆面。',
        (first ? '甲' : '乙') + ' 只有一个圆底面和一个顶点，是圆锥。' + (first ? '乙' : '甲') + ' 有两个平行且等大的圆底面，是圆柱。', v));
  });

  skill('cone_volume', '圆锥是同底等高圆柱的三分之一', function (h, id) {
    var s = h.int(id, 4, 18), height = h.int(id + 'h', 1, 5) * 3;
    return num(h, id, '圆锥形装饰的底面积是 ' + s + ' 平方厘米，高是 ' + height + ' 厘米。体积是多少立方厘米？图为示意图，不一定按比例。',
      s * height / 3, '想象找一个和它底面、高都一样的圆柱，再考虑三个圆锥的装沙实验。',
      '同底等高的圆柱体积是 ' + s + ' × ' + height + ' = ' + s * height + ' 立方厘米。三个圆锥的装沙量能装满这个圆柱，所以圆锥体积是 ' +
      s * height + ' ÷ 3 = ' + s * height / 3 + ' 立方厘米。', solidVisual(h, true, '底 ' + s + ' cm²，高 ' + height + ' cm，体积 ?'));
  });

  unit('zh-hans-v2-yuan-zhu-yu-yuan-zhui', '圆柱与圆锥', '🥫', '沿垂直方向看叠层，用同底等高的圆柱认识圆锥体积。', '柱锥工坊', '立体星舱', [{ ico: '🥫', text: '圆筒仓' }, { ico: '🍦', text: '堆沙台' }], [
    ['看底面和高', '圆柱有两个大小相同的圆底面，圆锥从一个圆底面收成一个顶点。高沿垂直于底面的方向量。'],
    ['圆柱一层层一样大', '把硬币一枚枚平着叠起来，看起来像一个圆柱。底面积乘叠起的高度，就是圆柱体积。'],
    ['圆锥越往上越细', '用同底等高的圆柱和圆锥装细沙，三个锥形容器的量刚好能填满圆柱。圆锥体积因此是底面积乘高再除以 3。'],
    ['从体积倒推', '已知体积和底面积时，先找到乘高之前的关系。圆锥可以先把体积乘 3，再用同底等高的圆柱体积求高。']
  ], [
    level('圆柱的一层又一层', '🥫', 'cylinder_volume cylinder_height cylinder_compare', ['volumes-of-cones--cylinders--and-spheres'],
    '想象一叠形状完全一样的薄圆片。每片面积和厚度相乘得到体积，所有薄片的厚度加起来就是圆柱的高。',
    '圆柱体积 = 底面积 × 高 = πr²h', '圆柱形文具盒',
    ['底面半径 2 厘米，面积 3.14 × 4 = 12.56 平方厘米。', '垂直高 3 厘米，可以想成三个 1 厘米高的薄圆柱。', '总体积是 12.56 × 3 = 37.68 立方厘米。'], '题目给直径时，要先除以 2 才是底面半径。'),
    level('圆锥收成一个尖点', '🔺', 'solid_shapes cone_volume', ['identify-geometric-solids--3d-figures-', 'volume-of-cones'],
    '圆锥有一面圆底，另一端收成一点。若给圆柱和圆锥做同样大的底和同样的高，三锥沙刚好装满一柱。',
    '圆锥体积 = 底面积 × 高 ÷ 3', '圆锥形沙堆',
    ['底面积 6 平方分米，高 4 分米。', '同底等高的圆柱体积是 6 × 4 = 24 立方分米。', '圆锥体积为 24 ÷ 3 = 8 立方分米。'], '沿底面边缘到顶点的斜线比高长，公式用垂直高。'),
    level('圆柱与圆锥挑战', '🏆', 'cylinder_volume cylinder_height cylinder_compare solid_shapes cone_volume', [],
    '先认形状，再看有没有直接给底面积和垂直高。底面积相同、高也相同，才可直接用圆柱与圆锥三倍关系比较。',
    '底面积 × 高得到圆柱体积；同底等高的圆锥再除以 3', '共用一个底面大小',
    ['两物体底面积均为 9 平方厘米，高均为 6 厘米。', '圆柱体积是 9 × 6 = 54 立方厘米。', '圆锥体积是 54 ÷ 3 = 18 立方厘米。'], '只知道等高或只知道等底时，要先找全已知量才能判断体积关系。')
  ]);

  skill('constant_rate', '找正比例的固定比值', function (h, id) {
    var k = h.int(id, 2, 15);
    return h.multi(id, '已知一辆车匀速行驶，每分钟走 ' + k + ' 百米。哪些记录符合这个速度？',
      ['2 分钟走 ' + 2 * k + ' 百米', '4 分钟走 ' + 4 * k + ' 百米'],
      ['2 分钟走 ' + (2 * k + 1) + ' 百米', '4 分钟走 ' + (4 * k - 1) + ' 百米'],
      options('每条记录都算路程除以时间，比较它们的商。',
        '如果符合这个速度，路程除以时间就应等于 ' + k + '。2 分钟应走 ' + 2 * k + ' 百米，4 分钟应走 ' + 4 * k + ' 百米。'));
  });

  skill('proportion_table', '识别正比例表', function (h, id) {
    var k = h.int(id, 2, 12);
    return choose(h, id, '三家店的记录都按买 1 本、2 本、3 本的顺序写。哪张价格表中总价与本数成正比例？',
      [k, 2 * k, 3 * k].join('、'), [[k, 2 * k, 3 * k - 1].join('、'), [k, k + 1, k + 2].join('、')],
      '把每个总价都除以对应本数，比较三个商。', '正比例要求每本单价相同。以 1 本 ' + k +
        ' 元为准，2 本、3 本必须是 ' + 2 * k + ' 元、' + 3 * k + ' 元。');
  });

  skill('proportion_graph', '在正比例图上找点', function (h, id) {
    var k = h.int(id, 1, 4), x = h.int(id + 'x', 2, Math.min(6, Math.floor(12 / k)));
    var opts = options('已知点告诉你一盒装几支。再求目标盒彩笔的总支数。', '每盒 ' + k + ' 支，' + x + ' 盒共 ' + k * x +
      ' 支。横坐标记盒数，纵坐标记总支数，所以点在（' + x + '，' + k * x + '）。');
    opts.xMin = 0;
    opts.xMax = 6;
    opts.yMin = 0;
    opts.yMax = 12;
    opts.marks = [{ x: 1, y: k, label: '1 盒' }];
    return h.point(id, '横轴是盒数，纵轴是笔的支数。图上点（1，' + k + '）表示 1 盒装 ' + k + ' 支。点出 ' + x + ' 盒对应的点。', [x, k * x], opts);
  });

  skill('inverse_compare', '分清正比例和反比例', function (h, id) {
    var n = h.int(id, 2, 15);
    return h.match(id, '用 ' + n + ' 千克一袋，或指定总量 ' + n * 12 + ' 千克来装粮。按每个情境的固定量配对。',
      [['每袋 ' + n + ' 千克，袋数与总重量', '正比例'], ['总重 ' + n * 12 + ' 千克，袋数与每袋重量', '反比例'],
        ['总重 ' + n * 12 + ' 千克，已装重量与剩余重量', '两者都不是']],
      options('分别检查是商固定、积固定，还是另一个关系。',
        '总重量除以袋数固定为 ' + n + '，所以第一对成正比例。袋数乘每袋重量固定为 ' + n * 12 +
        '，第二对成反比例。已装和剩余的和固定，第三对不属于前两种。'));
  });

  skill('solve_proportion', '解一个简单比例', function (h, id) {
    var k = h.int(id, 2, 8), n = h.int(id + 'n', 2, 7);
    return num(h, id, '等式 ' + h.fmt('x') + ':' + k + ' = ' + 3 * n + ':' + 3 + ' 中，' + h.fmt('x') + ' 等于多少？',
      k * n, '先算右边的比值，让左边有相同的比值。',
      '右边 ' + 3 * n + ' ÷ 3 = ' + n + '，左边也要用某个数除以 ' + k + ' 得 ' + n + '。所以这个数是 ' + k * n + '。');
  });

  skill('write_proportion', '按同样顺序写比例', function (h, id) {
    var n = h.int(id, 2, 10), p = h.int(id + 'p', 2, 8);
    return choose(h, id, '每盒铅笔数量相同。2 盒有 ' + 2 * p + ' 支，' + n * 2 + ' 盒有 ' + n * 2 * p + ' 支。哪个比例两边都按“盒数:支数”写？',
      '2:' + 2 * p + ' = ' + n * 2 + ':' + n * 2 * p,
      [2 * p + ':2 = ' + n * 2 * p + ':' + n * 2, '2:' + 2 * p + ' = ' + n * 2 * p + ':' + n * 2],
      '给每个数标上单位，两边依次都应是盒、支。', '左边是 2 盒比 ' + 2 * p + ' 支，右边是 ' + n * 2 +
        ' 盒比 ' + n * 2 * p + ' 支。两边比值均是 ' + f(h, 1, p) + ' 盒/支。');
  });

  skill('proportion_story', '用比例求袋数', function (h, id) {
    var p = h.int(id, 2, 8), k = h.int(id + 'k', 2, 7);
    return num(h, id, '每袋装糖数固定，3 袋有 ' + 3 * p + ' 颗。装 ' + 3 * p * k + ' 颗需要几袋？', 3 * k,
      '糖的总数扩大几倍时，相应的袋数也扩大几倍。',
      '第一组的袋数:糖数为 3:' + 3 * p + '。第二组的糖是 ' + k + ' 倍，袋数也乘 ' + k + '，需要 ' + 3 * k + ' 袋。');
  });

  skill('shape_scale', '图形要全方向同比缩放', function (h, id) {
    var a = h.int(id, 2, 7), b = h.int(id + 'b', 3, 8);
    return choose(h, id, '有一张长 ' + (a + b) + ' 厘米、宽 ' + a + ' 厘米的长方形纸。将它的两边各放大到 2 倍应得到哪张？',
      2 * (a + b) + ' cm × ' + 2 * a + ' cm',
      [(2 * (a + b)) + ' cm × ' + a + ' cm', (a + b + 2) + ' cm × ' + (a + 2) + ' cm'],
      '长和宽分别乘同一个倍数。', '长变为 2 × ' + (a + b) + '，宽变为 2 × ' + a +
      '，两条边都按 2 倍变化，纸张的长宽比也保持一样。');
  });

  skill('corresponding', '在两张图上找对应边', function (h, id) {
    var a = h.int(id, 3, 9), k = h.int(id + 'k', 2, 5);
    return h.match(id, '三角形 ABC 的三边 AB、BC、CA 依次长 ' + a + '、' + (a + 1) + '、' + (a + 2) +
      ' 厘米。点 A、B、C 依次对应 D、E、F，放大后边长变为 ' + k + ' 倍。请配对对应边。',
      [['AB（' + a + ' cm）', 'DE（' + a * k + ' cm）'], ['BC（' + (a + 1) + ' cm）', 'EF（' + (a + 1) * k + ' cm）'],
        ['CA（' + (a + 2) + ' cm）', 'FD（' + (a + 2) * k + ' cm）']],
      options('把边的两个端点分别换成它们的对应点。', 'A 对 D、B 对 E、C 对 F，所以 AB 对 DE，BC 对 EF，CA 对 FD。各边长度都乘 ' + k + '。'));
  });

  skill('identify_scale', '看比值识别相似长方形', function (h, id) {
    var k = h.int(id, 2, 12);
    return h.multi(id, '原图是 ' + 3 * k + ' 厘米 × ' + 2 * k + ' 厘米的长方形。哪些长方形和它相似？',
      [6 * k + ' cm × ' + 4 * k + ' cm', '3 cm × 2 cm'],
      [6 * k + ' cm × ' + 2 * k + ' cm', '4 cm × 3 cm'],
      options('先约出原图的长宽比，再对照每一项。',
        '原图的长宽比为 3:2。' + 6 * k + ':' + 4 * k + ' 约成 3:2，3:2 本身也相同。这两项的四个角与原图也都一样大。'));
  });

  skill('scale_factor', '找新旧边长的倍数', function (h, id) {
    var n = h.int(id, 2, 15), k = h.int(id + 'k', 2, 5);
    return frac(h, id, '模型原来的一边长 ' + n * k + ' 厘米，缩小后对应边为 ' + n + ' 厘米。新边长是原来的几分之几？',
      1, k, '问题问新长度占原长度的几分之几，先确定谁作分母。',
      '新边长 ÷ 原边长 = ' + f(h, n, n * k) + '。分子分母同除以 ' + n + '，缩放倍数是 ' + f(h, 1, k) + '。');
  });

  skill('interpret_scale', '读懂缩放倍数的方向', function (h, id) {
    var n = h.int(id, 2, 10), k = h.int(id + 'k', 2, 5);
    return choose(h, id, '打印时选原图的 ' + f(h, 1, k) + ' 倍。原图上有一条 ' + n * k + ' 厘米的线段，下面哪句话正确？',
      '打印后长 ' + n + ' 厘米', ['打印后长 ' + n * k * k + ' 厘米', '打印后长 ' + n * k + ' 厘米'],
      '把原线段平均分成几份，打印后相当于其中几份？',
      '倍数只有 ' + f(h, 1, k) + '，打印后等于原来 ' + n * k + ' 厘米的 ' + f(h, 1, k) + '，长度为 ' + n + ' 厘米。');
  });

  skill('coordinate_scale', '放大图形上的点', function (h, id) {
    var x = h.int(id, 1, 4), y = h.int(id + 'y', 1, 4);
    var opts = options('横向距离和纵向距离都以原点为起点，各放大到两倍。',
      '横向 ' + x + ' 格变成 ' + 2 * x + ' 格，纵向 ' + y + ' 格变成 ' + 2 * y + ' 格，新点为（' + 2 * x + '，' + 2 * y + '）。');
    opts.xMin = 0;
    opts.yMin = 0;
    opts.xMax = 8;
    opts.yMax = 8;
    opts.marks = [{ x: x, y: y, label: 'A' }];
    return h.point(id, '小图上的 A 在（' + x + '，' + y + '）。从原点量，横向距离和纵向距离都放大到 2 倍，点出新的 A。', [2 * x, 2 * y], opts);
  });

  skill('map_distance', '图上长度换成实际距离', function (h, id) {
    var n = h.int(id, 2, 10), m = h.int(id + 'm', 2, 8);
    return num(h, id, '操场示意图上 1 厘米代表实际 ' + m * 5 + ' 米。跑道的一段在图上长 ' + n + ' 厘米，实际长多少米？',
      n * m * 5, '把图上这段线分出一个个 1 厘米，每段代表相同的实际长度。',
      '每个图上 1 厘米代表 ' + m * 5 + ' 米，共有 ' + n + ' 个 1 厘米，对应 ' + n * m * 5 + ' 米。');
  });

  skill('draw_map', '按比例尺在格纸上取点', function (h, id) {
    var x = h.int(id, 1, 5), y = h.int(id + 'y', 1, 5);
    var opts = options('先把向右和向上的两个距离各除以一格代表的米数。',
      '向东 ' + x * 10 + ' 米对应 ' + x + ' 格，向北 ' + y * 10 + ' 米对应 ' + y + ' 格，所以在（' + x + '，' + y + '）。');
    opts.xMin = 0;
    opts.yMin = 0;
    opts.marks = [{ x: 0, y: 0, label: '校门' }];
    return h.point(id, '以校门为原点，向右为东，向上为北。每格代表 10 米。花坛在校门以东 ' + x * 10 + ' 米、以北 ' + y * 10 + ' 米，请标出花坛。', [x, y], opts);
  });

  skill('scale_area', '比例图的面积换算', function (h, id) {
    var a = h.int(id, 2, 8), b = h.int(id + 'b', 2, 6);
    return num(h, id, '图上 1 厘米代表实际 2 米。苗圃在图上画成长 ' + a + ' 厘米、宽 ' + b + ' 厘米的长方形。实际面积是多少平方米？',
      4 * a * b, '先分别找实际的长和宽，再相乘。',
      '实际长 ' + 2 * a + ' 米、宽 ' + 2 * b + ' 米。相乘得 ' + 4 * a * b +
      ' 平方米。长和宽的数值各乘 2，所以图上每平方厘米对应 4 平方米。');
  });

  unit('zh-hans-v2-bi-li', '比例', '🗺️', '判断两个量怎样一起变，再用等比、相似图形与比例尺作图。', '等比云关', '比例星图', [{ ico: '📏', text: '倍尺塔' }, { ico: '🗺️', text: '测绘所' }], [
    ['什么保持不变', '买同价本子，单价固定，总价除以本数不变。固定总价来买不同价的本子时，本数乘单价不变。'],
    ['写出两个相等的比', '用比例写已知组和未知组的关系。先对齐量的顺序，再利用相同的比值求空格。'],
    ['相似的对应关系', '缩放图形时，各对应边用同一个倍数，对应角保持大小。先找对应的顶点，就能找对应边。'],
    ['图上的长度和面积', '比例尺把图上的长度对应到实际长度。求实际面积时，长和宽都要先换算。']
  ], [
    level('找固定的比值', '📈', 'constant_rate proportion_table proportion_graph', [
      'analyzing-and-identifying-proportional-relationships', 'analyzing-and-identifying-proportional-relationships-2', 'interpreting-graphs-of-proportional-relationships'
    ], '两盒变四盒时，笔也翻倍，每盒的支数保持一样。把每一组盒数和笔数画成点，正比例的点排在一条经过原点的直线上。',
    '两个量的比值固定且非零，就成正比例', '每盒两支铅笔',
    ['1 盒 2 支，可以标点（1，2）。', '3 盒 6 支，可以标点（3，6）。', '两点的总支数除以盒数均为 2。'], '每组数相减相同，无法据此认定比值相同。'),
    level('商固定还是积固定', '⚖️', 'constant_rate inverse_compare', ['direct_and_inverse_variation'],
    '买同价的文具，买几份总价就是几倍。若花的钱固定，一份越贵就能买得越少，这时每份价格乘份数保持不变。',
    '正比例看固定的商；反比例看固定的积', '二十四张卡片平均装袋',
    ['若装 3 袋，每袋 8 张。', '若装 6 袋，每袋 4 张。', '袋数乘每袋张数总等于 24，所以两量成反比例。'], '一个量变大、另一个变小，只是一个线索，还要验证积是否固定。'),
    level('用比例找未知量', '🧩', 'solve_proportion write_proportion proportion_story', [
      'proportions_1', 'writing_proportions', 'constructing-proportions-to-solve-application-problems'
    ], '把两组相同配方写成两个比。摆在比号同一侧的数要表示同一种量，才方便用倍数找未知数。',
    'a:b = c:d 时，a × d = b × c', '按同样价格买笔',
    ['2 支笔 6 元，5 支笔要 x 元。', '按支数与钱数写比例 2:6 = 5:x。', '每支 3 元，所以 x = 5 × 3 = 15。'], '可以比较同一组里的单价，也可以比较组与组之间的倍数。'),
    level('同样的形状换大小', '🖼️', 'shape_scale corresponding identify_scale', [
      'explore-scale-copies', 'corresponding-sides-and-points-in-scale-drawings', 'identify-scale-copies'
    ], '给两个图上的角配对，再看相邻的边。形状相同的图，角保持一样大，所有对应边都按同一个倍数变化。',
    '相似图形的对应角相等，对应边成比例', '放大三角形',
    ['原三角形三边长 3、4、5 厘米。', '放大到 2 倍，对应边变为 6、8、10 厘米。', '三个新旧边长的比值都是 2，三角形形状保持相同。'], '一条边放大两倍、另一条边放大三倍会改变形状。'),
    level('缩放倍数和坐标', '🔎', 'scale_factor interpret_scale coordinate_scale', [
      'scale-factor-in-scale-drawings', 'interpret-scale-factor-in-scale-drawings', 'scale-copies'
    ], '先说清楚从哪张图变到哪张图。变换方向一交换，缩放倍数就会倒过来。',
    '缩放倍数 = 新图的对应边长 ÷ 原图的边长', '把点拉到原来的两倍距离',
    ['以原点为起点，点 A 向右 2 格、向上 3 格。', '两个距离都乘 2，变成 4 格和 6 格。', '因此新点在（4，6）。'], '标点时仍是先横后纵，倍数小于 1 时距离会缩短。'),
    level('把实地搬到纸上', '🗺️', 'map_distance draw_map scale_area', ['interpreting-scale-drawings', 'constructing-scale-drawings', 'relate-scale-drawings-to-area'],
    '在图上用很短的一段表示实际很长的一段。画图时把实际距离换小，读图时再放回实际大小。',
    '比例尺 = 图上距离 : 实际距离（同单位）', '画四米长的教室墙',
    ['图上每 1 厘米代表 2 米，实际长 4 米。', '4 ÷ 2 = 2，图上画 2 厘米长。', '2 米等于 200 厘米，比例尺是 1:200。'], '换算面积时，长和宽都要换算，不能只换一次。'),
    level('比例与地图挑战', '🏆', 'proportion_graph inverse_compare write_proportion identify_scale scale_area', [],
    '先看哪两个量在变，再找固定的商或积。处理地图和相似图形时，把对应边记在一起，最后查所求的是长度还是面积。',
    '长度按同一倍数变化；相似图形的面积按该倍数的平方变化', '比例图上的活动场地',
    ['图上 1 厘米代表实际 3 米。', '图上长 4 厘米、宽 2 厘米，实际是 12 米和 6 米。', '实际面积为 72 平方米。'], '同样的比例尺对两个方向都要使用。')
  ]);

  skill('review_parity', '数轴上找下一个偶数', function (h, id) {
    var n = h.int(id, -6, 4), target = n + (n % 2 === 0 ? 2 : 1);
    return h.numLine(id, '在数轴上点出比 ' + n + ' 大的最小偶数。', target, n,
      '相邻的整数一奇一偶。' + n + (n % 2 === 0 ? ' 是偶数，要往右跨过一个奇数。' : ' 是奇数，向右一格就是偶数。') +
      '所以点在 ' + target + '。', '沿数轴向右看，每隔一个整数遇到一个偶数。');
  });

  skill('review_four_place', '面积模型拆四位数', function (h, id) {
    var a = h.int(id, 1, 4), b = h.int(id + 'b', 1, 7), c = h.int(id + 'c', 1, 6);
    var n = a * 1000 + b * 100 + 20 + c, k = 3;
    var label = a * 1000 + '、' + b * 100 + '、20、' + c;
    var v = h.svg('<rect x="20" y="35" width="200" height="55" fill="#dbeafe" stroke="#2563eb"/>' +
      '<path d="M72 35v55M127 35v55M179 35v55" stroke="#2563eb"/><text x="7" y="66" font-size="12">3</text>' + caption('四块的宽依次是 ' + label), '分成四块的面积模型，高为 3');
    return num(h, id, '用图里的四块相加求 ' + n + ' × ' + k + '。图为示意图，不一定按比例。',
      n * k, '按千、百、十、个位拆开，各部分都要乘 3。',
      '四块面积依次是 ' + a * 3000 + '、' + b * 300 + '、60、' + c * 3 + '，相加是 ' + n * k + '。', v);
  });

  skill('review_two_area', '用四小块算两位数乘法', function (h, id) {
    var a = h.int(id, 1, 5), b = h.int(id + 'b', 2, 7);
    var x = a * 10 + 2, y = b * 10 + 3;
    var v = cut(h, 2, 2, function (col, row) { return col === row ? '#bfdbfe' : '#dbeafe'; },
      '长分为 ' + a * 10 + ' 和 2，宽分为 ' + b * 10 + ' 和 3');
    return num(h, id, '按图拆分两边，求长方形面积 ' + x + ' × ' + y + '。图为示意图，不一定按比例。', x * y,
      '一边分成两段，另一边也分两段，一共要数四小块。',
      '四块面积为 ' + a * b * 100 + '、' + a * 30 + '、' + b * 20 + '、6。把它们加起来得到 ' + x * y + '。', v);
  });

  skill('review_no_carry', '乘法不进位', function (h, id) {
    var a = h.int(id, 1, 4), b = h.int(id + 'b', 0, 4), c = h.int(id + 'c', 1, 4);
    var n = a * 100 + b * 10 + c;
    return num(h, id, n + ' × 2 等于多少？', n * 2,
      '被乘数的每一位翻倍都不到十，可以按数位各算各的。',
      '个位 ' + c + ' × 2 = ' + c * 2 + '，十位 ' + b + ' × 2 = ' + b * 2 +
      '，百位 ' + a + ' × 2 = ' + a * 2 + '。拼起来是 ' + n * 2 + '。');
  });

  skill('review_carry', '乘法满十向前进', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 5, 9), n = a * 10 + b;
    return num(h, id, n + ' × 3 等于多少？', n * 3,
      '先乘个位，满十的部分变成几个十，要加到十位计算里。',
      '个位 ' + b + ' × 3 = ' + b * 3 + '，进 ' + Math.floor(b * 3 / 10) + ' 个十，写 ' + b * 3 % 10 +
      ' 个一。十位 3 × ' + a + ' 加上进位，共 ' + Math.floor(n * 3 / 10) + ' 个十。结果是 ' + n * 3 + '。');
  });

  skill('review_long_division', '几百几十平均分', function (h, id) {
    var a = h.int(id, 12, 49), d = h.int(id + 'd', 3, 8), n = a * d;
    return num(h, id, '有 ' + n + ' 张卡片平均分给 ' + d + ' 个小组。每组几张？', a,
      '先从几十张一组开始试，再把还没分掉的卡片分完。',
      '先给每组 ' + Math.floor(a / 10) * 10 + ' 张，还剩 ' + a % 10 * d + ' 张。余下每组再分 ' + a % 10 +
      ' 张，共 ' + a + ' 张。乘回去 ' + a + ' × ' + d + ' = ' + n + '。');
  });

  skill('review_addition', '多位数相加', function (h, id) {
    var a = h.int(id, 12, 47) * 100 + 58, b = h.int(id + 'b', 11, 40) * 100 + 67;
    return num(h, id, a + ' + ' + b + ' 等于多少？', a + b,
      '先对齐数位，可以先合并整百，再单独处理最后两位。',
      '整百共有 ' + (a + b - 125) + '。余下两部分 58 + 67 = 125，要再加上 1 个百和 25，合计 ' + (a + b) + '。');
  });

  skill('review_subtraction', '多位数相减', function (h, id) {
    var a = h.int(id, 15, 45) * 100 + 26, b = h.int(id + 'b', 4, 12) * 100 + 81;
    return num(h, id, a + ' − ' + b + ' 等于多少？', a - b,
      '先减掉整百，再想剩下的 81 怎样从只露出 26 的末两位里减。',
      '减掉 ' + (b - 81) + '，剩 ' + (a - b + 81) + '。再退 1 个百，末尾的 26 变 126，126 − 81 = 45，所以得 ' + (a - b) + '。');
  });

  skill('review_round_add', '四舍五入到百位再求和', function (h, id) {
    var a = h.int(id, 12, 42) * 100 + 63, b = h.int(id + 'b', 11, 40) * 100 + 24;
    return num(h, id, '两次捐书分别有 ' + a + ' 本和 ' + b + ' 本。各自四舍五入到最接近的整百后再相加，约有多少本？',
      a + b + 13, '每个数单独看十位，决定靠近哪个整百。',
      a + ' 更靠近 ' + (a + 37) + '，' + b + ' 更靠近 ' + (b - 24) + '。两个整百相加得 ' + (a + b + 13) + ' 本。');
  });

  skill('review_remainder', '除法有余数时找整包', function (h, id) {
    var d = h.int(id, 6, 9), a = h.int(id + 'a', 11, 35), r = h.int(id + 'r', 1, 5);
    return num(h, id, '有 ' + (a * d + r) + ' 颗珠子，每 ' + d + ' 颗装满一包。装满后剩几颗？', r,
      '找一个不超过总数且最接近总数的 ' + d + ' 的倍数。',
      '装满 ' + a + ' 包用掉 ' + a * d + ' 颗。原有 ' + (a * d + r) + ' 颗，相减剩 ' + r + ' 颗，少于装下一包需要的颗数。');
  });

  skill('review_estimate_cost', '先近似每份价再估总价', function (h, id) {
    var a = h.int(id, 2, 12) * 10 + 1, b = h.int(id + 'b', 2, 7) * 10 + 2;
    var k = h.int(id + 'k', 2, 6);
    return num(h, id, '每套画笔 ' + a + ' 元，每本画册 ' + b + ' 元。每人各买一套、一本，为 ' + k +
      ' 人购买。把两种单价分别四舍五入到整十后，估计总价多少元？', (a + b - 3) * k,
      '先把两种单价都凑成最接近的整十，合成每人一份的估计价格。',
      '两种商品约 ' + (a - 1) + ' 元、' + (b - 2) + ' 元，每人约 ' + (a + b - 3) + ' 元，' + k + ' 人约 ' + (a + b - 3) * k + ' 元。');
  });

  skill('review_buy_change', '先合计后找零', function (h, id) {
    var a = h.int(id, 2, 12), b = h.int(id + 'b', 2, 6);
    return num(h, id, '买 ' + b + ' 本 ' + a + ' 元的本子和 1 支 5 元的笔，付 100 元，应找回多少元？',
      95 - a * b, '先算彩笔和本子一共的花费，再从付的钱中扣掉。',
      '本子总价是 ' + b + ' × ' + a + ' = ' + a * b + ' 元。加上笔钱是 ' + (a * b + 5) +
      ' 元，找回 100 − ' + (a * b + 5) + ' = ' + (95 - a * b) + ' 元。');
  });

  skill('review_distribute', '把面积拆成两个乘积', function (h, id) {
    var a = h.int(id, 2, 8), b = h.int(id + 'b', 3, 9), c = h.int(id + 'c', 2, 7);
    return choose(h, id, '长方形宽 ' + a + ' 米，长分成 ' + b + ' 米和 ' + c + ' 米两段。把它沿长拆成两小块后，哪个算式计算总面积？',
      a + ' × ' + b + ' + ' + a + ' × ' + c, [a + ' × ' + b + ' + ' + c, a + ' × ' + b + ' × ' + c],
      '切开后两块的宽都还是原来的宽。', '每块面积都是宽乘自己的长，得到 ' + a * b + ' 和 ' + a * c +
      ' 平方米，相加与 ' + a + ' ×（' + b + ' + ' + c + '）相同。');
  });

  skill('review_times_groups', '乘除法三个量配对', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    return h.match(id, '一袋有 ' + a + ' 颗糖，' + b + ' 袋共 ' + a * b + ' 颗。将问题与算法配对。',
      [['求总颗数', a + ' × ' + b], ['由总颗数求袋数', a * b + ' ÷ ' + a], ['由总颗数求每袋颗数', a * b + ' ÷ ' + b]],
      options('总颗数、每袋颗数、袋数三个量里，先划出题目要求的是哪一个。',
        '每袋颗数乘袋数得到总颗数。已知总颗数，除以每袋颗数得到袋数，除以袋数则得到每袋颗数。'));
  });

  skill('review_estimate_left', '两步估算还剩多少', function (h, id) {
    var a = h.int(id, 11, 24) * 10 + 2, b = h.int(id + 'b', 2, 9) * 10 + 1;
    return num(h, id, '图书角有 ' + a + ' 本书，上午借走 ' + b + ' 本，下午借走 22 本。把三个数分别四舍五入到整十再算，约剩多少本？',
      a - b - 21, '把原有、上午借走、下午借走分别估成整十，再用减法。',
      '三个数依次估成 ' + (a - 2) + '、' + (b - 1) + '、20。两次借出的估计合计 ' + (b + 19) +
      ' 本，估计剩 ' + (a - b - 21) + ' 本。');
  });

  skill('review_two_step', '括号表示先合成一组', function (h, id) {
    var a = h.int(id, 2, 12), b = h.int(id + 'b', 3, 8), k = h.int(id + 'k', 2, 6);
    return choose(h, id, '每个礼物盒装 ' + a + ' 支彩笔、' + b + ' 支铅笔。' + k + ' 个礼物盒里一共有几支笔？选择合适的算式。',
      '（' + a + ' + ' + b + '）× ' + k, [a + ' + ' + b + ' × ' + k, '（' + a + ' + ' + b + '）÷ ' + k],
      '每一盒两种笔都要算，先写出一盒的支数。', '括号里的加法算一盒共有 ' + (a + b) +
      ' 支笔。再乘盒数 ' + k + '，得 ' + (a + b) * k + ' 支。');
  });

  skill('review_equation_steps', '把多步故事拼成算式', function (h, id) {
    var n = h.int(id, 2, 8), p = h.int(id + 'p', 2, 7), a = h.int(id + 'a', 2, 5);
    var chips = [
      { id: 'group', labelHtml: '先算分装前共有 ' + n + ' × ' + p + ' 颗' },
      { id: 'add', labelHtml: '再把另外的 ' + a + ' 颗加上，得 ' + (n * p + a) + ' 颗' },
      { id: 'give', labelHtml: '最后减去送出的 3 颗，得 ' + (n * p + a - 3) + ' 颗' },
      { id: 'extra', labelHtml: '把送出的 3 颗乘盒数' }
    ];
    var q = h.steps(id, '有 ' + n + ' 盒珠子，每盒 ' + p + ' 颗。先倒在一起，再添 ' + a +
      ' 颗，最后从中送出 3 颗。按题目的先后过程选出正确的步骤。', chips, ['group', 'add', 'give'],
      '用 ' + n + ' × ' + p + ' 算原有的总数，加 ' + a + ' 颗是添入，减 3 颗是送出。合为算式 ' + n + ' × ' + p +
      ' + ' + a + ' − 3 = ' + (n * p + a - 3) + '。');
    q.hint = '先算整盒里的珠子，再把添入和送出分别写成加法和减法。';
    return q;
  });

  skill('review_equation', '从话里找一步方程', function (h, id) {
    var n = h.int(id, 6, 25), a = h.int(id + 'a', 2, 8);
    return num(h, id, '小兰原有 x 张贴纸，送出 ' + a + ' 张后还剩 ' + n + ' 张。列方程并填原来有几张。', a + n,
      '把“原有减送出等于剩下”里的原有写成 x。',
      '方程是 x − ' + a + ' = ' + n + '。把送出的 ' + a + ' 张加回去，x = ' + n + ' + ' + a + ' = ' + (n + a) + '。');
  });

  skill('review_shape_attributes', '按边和顶点识别多边形', function (h, id) {
    var n = h.int(id, 3, 13);
    return choose(h, id, '一个简单多边形由 ' + n + ' 条线段首尾相接围成，有多少个顶点？',
      n, [n - 1, n + 1], '想象用小棒围成闭合一圈，每根小棒的终点也是下一根的起点。',
      '每走完一条边就遇到一个顶点，最后一条边接回起点；它也只数一次。因此有 ' + n + ' 个顶点。');
  });

  skill('review_quads', '找长方形也具备的性质', function (h, id) {
    var a = h.int(id, 5, 16), b = h.int(id + 'b', 2, 4);
    return h.multi(id, '长 ' + a + ' 厘米、宽 ' + b + ' 厘米的长方形，哪些描述成立？',
      ['两组对边分别平行', '四个角都是直角'], ['四条边都相等', '只有一组对边平行'],
      options('沿着两条长边和两条宽边分别看方向，再看拐角。',
        '两条长边平行，两条宽边也平行，四个拐角都是直角。长有 ' + a + ' 厘米，宽有 ' + b + ' 厘米，所以四边并不都等长。'));
  });

  skill('review_polygon_count', '根据边长属性认正多边形', function (h, id) {
    var n = h.int(id, 3, 12);
    return h.match(id, '把三种 ' + n + ' 边形按给出的特征配对。',
      [['所有边都等长，所有角都相等', '正' + n + '边形'], ['有两条边不等长', '一定不是正' + n + '边形']],
      options('“正”同时要求边等长、角等大。先检查哪条性质已经足以判断。',
        '所有边等长且所有角相等，才是正' + n + '边形。有两条边不同长，就不满足第一条。'));
  });

  skill('review_angles', '一个大角里分出两个小角', function (h, id) {
    var a = h.int(id, 2, 15) * 5;
    var rad = a * Math.PI / 180;
    var x = (55 + 65 * Math.sin(rad)).toFixed(2), y = (106 - 65 * Math.cos(rad)).toFixed(2);
    var v = h.svg('<path d="M55 23V106H162M55 106L' + x + ' ' + y +
      '" stroke="#2563eb" stroke-width="2" fill="none"/><path d="M55 94h12v12" fill="none" stroke="#334155"/>' +
      caption('从竖直边转 ' + a + '°，剩余 ?'), '一个直角被分成 ' + a + ' 度和未知角');
    return num(h, id, '图中的直角被分成两部分，一部分是 ' + a + '°。另一部分是几度？', 90 - a,
      '先说出一个完整直角的度数，再减去已标的那一块。',
      '两部分合起来是 90°，扣掉 ' + a + '°，剩下 90° − ' + a + '° = ' + (90 - a) + '°。', v);
  });

  skill('review_triangle', '沿角的大小给三角形分类', function (h, id) {
    var a = h.int(id, 20, 39), sum = h.pick([75, 90, 105]);
    var b = sum - a, c = 180 - sum;
    var choices = ['锐角三角形', '直角三角形', '钝角三角形'];
    var answer = c > 90 ? choices[2] : c === 90 ? choices[1] : choices[0];
    return choose(h, id, '三角形有两个角是 ' + a + '° 和 ' + b + '°。按角的大小，属于哪一类？',
      answer, choices.filter(function (name) { return name !== answer; }),
      '先用三个内角的总度数减去两个已知角，再和 90° 比较最大的角。',
      '第三个角是 180° − (' + a + '° + ' + b + '°) = ' + c + '°。三个角中最大的是 ' +
      Math.max(a, b, c) + '°，所以是' + answer + '。');
  });

  function pictures(h, a, b, c, step) {
    var names = ['甲', '乙', '丙'];
    return h.svg([a, b, c].map(function (n, row) {
      var y = 27 + row * 33;
      var dots = '';
      var i;
      for (i = 0; i < n; i++) {
        dots += '<circle cx="' + (60 + i * 18) + '" cy="' + y + '" r="6" fill="#60a5fa" stroke="#2563eb"/>';
      }
      return '<text x="22" y="' + (y + 4) + '" fill="#172554" font-size="13">' + names[row] + '</text>' + dots;
    }).join('') + caption('每个圆点代表 ' + step + ' 本'), '甲乙丙图书统计图，每点 ' + step + ' 本');
  }

  skill('review_picture_build', '一个图标代表多本书', function (h, id) {
    var a = h.int(id, 2, 10), step = h.int(id + 's', 2, 5);
    return bar(h, id, '要绘制图书角的图像统计图。每个图标代表 ' + step + ' 本，科普书有 ' + a * step + ' 本。每格代表一个图标，涂出所需图标数。',
      12, 1, '个图标', a, '把科普书按图例的数量圈组，一组对应一个图标。',
      '每组 ' + step + ' 本，' + a * step + ' 本刚好分成 ' + a + ' 组，因此画 ' + a + ' 个图标。');
  });

  skill('review_picture_read', '数圆点再按图例换算', function (h, id) {
    var a = h.int(id, 2, 9), step = h.int(id + 's', 2, 5);
    return num(h, id, '图上每个圆点表示 ' + step + ' 本书。乙组有多少本？', a * step,
      '先找到乙组那一行，数它的圆点，再读每点代表多少本。',
      '乙组有 ' + a + ' 点，一个点代表 ' + step + ' 本，共 ' + a + ' × ' + step + ' = ' + a * step + ' 本。',
      pictures(h, 3, a, 5, step));
  });

  skill('review_picture_twostep', '读图求两组合计', function (h, id) {
    var a = h.int(id, 2, 8), b = h.int(id + 'b', 2, 8), step = h.int(id + 's', 2, 5);
    return num(h, id, '图上每点代表 ' + step + ' 本。甲组和丙组合起来比乙组多多少本？', (a + b - 3) * step,
      '先把甲组、丙组的点合并，再扣掉乙组的点。',
      '甲、丙共有 ' + (a + b) + ' 点，比乙的 3 点多 ' + (a + b - 3) + ' 点。每点 ' + step + ' 本，所以多 ' + (a + b - 3) * step + ' 本。',
      pictures(h, a, 3, b, step));
  });

  skill('review_picture_one', '每个图标对应一本', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 8);
    return num(h, id, '图中每点代表 1 本书。甲、乙两组一共收集多少本？', a + b,
      '只数题目点名的两行；这里图例说一点是一本。',
      '甲组 ' + a + ' 点是 ' + a + ' 本，乙组 ' + b + ' 点是 ' + b + ' 本。加起来共有 ' + (a + b) + ' 本。',
      pictures(h, a, b, 4, 1));
  });

  skill('review_picture_draw', '用一对一图标准确作图', function (h, id) {
    var a = h.int(id, 2, 10), b = h.int(id + 'b', 2, 9), c = h.int(id + 'c', 1, 8);
    return bar(h, id, '已知甲、乙、丙三组各收集 ' + b + ' 本、' + a + ' 本、' + c + ' 本。用一点表示一本，涂出乙组要画的点数。',
      10, 1, '个圆点', a, '这题只画乙组，一本和一个点相对应。',
      '乙组有 ' + a + ' 本书。因为图例是一点表示一本，所以画 ' + a + ' 个圆点。');
  });

  skill('review_pattern', '按固定差续写数列', function (h, id) {
    var a = h.int(id, 2, 15), d = h.int(id + 'd', 2, 7);
    return num(h, id, '按每次增加同一个数的规律填空：' + a + '、' + (a + d) + '、' + (a + 2 * d) + '、？', a + 3 * d,
      '用相邻两个数相减，看它们增加了多少。',
      (a + d) + ' − ' + a + ' = ' + d + '，下一步也加 ' + d + '。因此问号处为 ' + (a + 2 * d) + ' + ' + d +
      ' = ' + (a + 3 * d) + '。');
  });

  /* ====== 整理和复习 ====== */
  unit('zh-hans-v2-zheng-li-fu-xi', '整理和复习', '🧠', '把数与代数、几何、统计和规律连起来解决问题。', '百题研习', '知识星图',
    [{ ico: '🧮', text: '心算屋' }, { ico: '🧭', text: '全景台' }], [
      ['数与代数', '先读清位值，再看可不可以口算或估算。应用题要用括号和等式表明事情发生的顺序。'],
      ['图形与几何', '辨认形状先看边、角和顶点。求大小时分清长度、面积和体积，留意单位。'],
      ['统计图与图例', '同一个图标可能代表多个对象。先看图例，再把图标个数乘以每一格代表的量。'],
      ['从例子找规律', '把数据的相邻两项拿来比较。若发现规律，还要用已有的其余数据核对，才能续写。']
    ], [
    level('数的规律和位值', '🧮', 'review_parity review_four_place review_two_area',
      ['patterns-with-even-and-odd', 'multiplying-by-4-digit-numbers-with-visual-models', 'multiplying-2-digit-numbers-with-area-models'],
      '数列的相邻项可以帮助找规则。位值也有规律，从个位到十位、百位，每前进一位就扩大十倍。',
      '多位数可按位值拆开；乘法对加法有分配律。',
      '用面积拆四位数',
      ['把 1203 拆成 1000 + 200 + 3。', '每一部分乘 4，得到 4000、800、12。', '合起来是 4812，这就是 1203 × 4。'],
      '0 个十可以不写，不能把 1203 误拆成 1230。'),
    level('乘法进位和除法', '🔢', 'review_no_carry review_carry review_long_division',
      ['multiplication_1.5', 'multiplication_2', 'division_4'],
      '一位上如果凑够十个单位，可以换成前一位的一个单位。除法则可以把一个大的单位拆成十个较小的来平均分。',
      '满十进一；除不尽的部分可换到下一数位。',
      '算 27 乘 3',
      ['个位 7 × 3 = 21，写 1，向十位进 2。', '十位 2 × 3 = 6，再加进位 2 得 8。', '答案是 81，可用 60 + 21 验算。'],
      '不要漏掉进位，也不要把进位写进个位。'),
    level('加减估算与有余', '📦', 'review_addition review_subtraction review_round_add review_remainder',
      ['multi-digit-addition', 'multi-digit-subtraction', 'estimate-to-add-multi-digit-whole-numbers-', 'division_2'],
      '精确加减要把同一个数位对齐。估算可先取整；分装出现余数时，要看题目是否需要把余下的也装进去。',
      '被除数 = 除数 × 商 + 余数；0 ≤ 余数 ＜ 除数。',
      '装进纸盒',
      ['有 38 本书，每盒装 6 本。', '38 = 6 × 6 + 2，装满 6 盒还剩 2 本。', '若要全部装完，就再拿 1 盒，需要 7 盒。'],
      '“装满几盒”和“至少几个盒”问的不是同一件事。'),
    level('先估再算应用题', '💰', 'review_estimate_cost review_buy_change review_distribute review_times_groups',
      ['multi-step-estimation-word-problems', 'multi-step-word-problems-with-whole-numbers', 'area-and-the-distributive-property', 'multiplication-and-division-word-problems--within-100-'],
      '读题后先想大约会落在哪个范围，再做精确计算。用乘法分配律还可以把难算的数拆成好算的部分。',
      'a × (b + c) = a × b + a × c。',
      '买四本练习本',
      ['每本 19 元，先按每本 20 元估算，总价接近 80 元。', '用分配律算 4 × (20 − 1) = 80 − 4 = 76 元。', '付 100 元要找 100 − 76 = 24 元。'],
      '估算能检查数量级，不替代需要精确答案的结算。'),
    level('把故事写成算式', '✍️', 'review_estimate_left review_two_step review_equation_steps review_equation',
      ['2-step-estimation-word-problems', 'represent-2-step-word-problems-using-equations', 'represent-multi-step-word-problems-using-equations', 'translate-one-step-equations-and-solve--basic-'],
      '用箭头按先后分出每一步。未知量可先用一个符号表示，再用等号把同样大的两边连接起来。',
      '括号内先计算；方程等号两边做同样的运算，等式仍成立。',
      '取出三盒彩笔后补货',
      ['每盒 4 支，先把 3 盒合成一组，得到 4 × 3 = 12 支。', '还剩 8 支，原有 x 支，可写 x − 12 = 8。', '等式两边都加 12，所以 x = 20 支。'],
      '题目先讲的动作未必先写在算式最左边，靠括号和运算符表达先后。'),
    level('回顾百分数和比例', '⚖️', 'percent_part percent_discount inverse_compare proportion_story',
      ['percentage_word_problems_1', 'direct_and_inverse_variation'],
      '在同一道生活题里，需要先决定谁是原来的量，再辨认变化关系。说“同样单价”与说“总价固定”会得到不同规律。',
      '折后价 = 原价 × 折扣率；总价固定时，单价 × 数量是定值。',
      '用八折价买文具',
      ['原价每本 10 元，八折后是 8 元。', '预算固定为 40 元时，按八折价正好买 40 ÷ 8 = 5 本。', '单价改变后，可买数量按反比例变化，因为积始终等于 40 元。'],
      '八折后付 80%，不是少付 80%。'),
    level('按属性认识形状', '🟦', 'review_shape_attributes review_quads review_polygon_count',
      ['properties-of-shapes', 'quadrilateral_types', 'attributes-of-shapes'],
      '先数边和顶点，再看角是不是直角、边是不是相等。某些图形可以同时符合两类名称。',
      '正方形有四条等长的边和四个直角，因此也是特殊的长方形。',
      '给小卡片分类',
      ['卡片有四条直边，所以归入四边形。', '四个角都是直角，因此符合长方形的条件。', '四条边也相等，所以它还是正方形。'],
      '有四条等长边并不能保证有四个直角。'),
    level('拆角和三角分类', '📐', 'review_angles review_triangle',
      ['decomposing-angles', 'classifying-shapes-by-line-and-angle-types'],
      '把大角分成相邻小角，角度能相加。给三角形分类则要找最大的角，看它与 90° 的关系。',
      '三角形内角和为 180°；相邻无重叠的小角相加得总角。',
      '判断一个三角形',
      ['已知两角是 35° 和 55°，它们的和是 90°。', '第三个角为 180° − 90° = 90°。', '它有一个直角，所以是直角三角形。'],
      '不要只看已知的两个角都小于 90° 就断定是锐角三角形。'),
    level('再来测一测体积', '📦', 'box_capacity fraction_volume',
      ['volume-word-problems-with-fractions'],
      '把长、宽、高用同一个长度单位表示，再一起相乘。用分数算时可以先约分，让乘法少一点。',
      '长方体体积 = 长 × 宽 × 高。',
      '量一个小收纳箱',
      ['长 1/2 米、宽 3/5 米、高 1/3 米。', '先求底面积 1/2 × 3/5 = 3/10 平方米。', '再乘高得到 3/10 × 1/3 = 1/10 立方米。'],
      '底面积还没有乘高，不能直接写成立方米。'),
    level('看懂一图多份', '📊', 'review_picture_build review_picture_read review_picture_twostep',
      ['creating-picture-and-bar-graphs-2', 'solving-problems-with-picture-graphs-2', 'reading_pictographs_2'],
      '图例告诉你一个圆点代表几本，不能只数点。比较相差量时，可以先数相差几个点，再按比例换算。',
      '实际数量 = 图标数 × 每个图标代表的数量。',
      '两组借书比较',
      ['图例说一点是 3 本，甲组 5 点，乙组 2 点。', '相差 5 − 2 = 3 点。', '每点 3 本，所以甲组比乙组多 9 本。'],
      '问“相差多少本”时不能答相差 3 个圆点。'),
    level('作一对一统计图', '📚', 'review_picture_one review_picture_draw',
      ['solving-problems-with-picture-graphs-1', 'make-picture-graphs-1'],
      '先写清“一点代表一本”，再对每组数据画对应点数。读图时既能数每组，也能把指定几组加起来。',
      '图例为一对一时，图标数 = 实际数量。',
      '图书角记录',
      ['语文书 4 本、科学书 7 本，所以分别画 4 点和 7 点。', '语文书与科学书合计点数 4 + 7 = 11。', '每点一本，共 11 本。'],
      '只合计题目指定的类别，不要把其余类别算进去。'),
    level('找相邻数的变化', '🧩', 'review_pattern review_parity',
      ['math-patterns'],
      '按顺序比较相邻两项，别只猜一个看似顺眼的数。把猜出的差在前几步上都检验一下，再用它向后推。',
      '固定差数列：下一项 = 本项 + 公差。',
      '续写一串数',
      ['看 4、7、10、13；7 − 4 = 3。', '10 − 7 和 13 − 10 也都是 3。', '所以下一项是 13 + 3 = 16。'],
      '如果相邻差不同，就不能套固定差的规律。'),
    level('全册知识试炼', '🏆', 'review_two_step percent_part inverse_compare box_capacity review_picture_twostep review_pattern',
      [],
      '复习时把题目归到四类：数与运算、图形与测量、统计读图、找规律。解一道题也可能跨两类，所以先找关系再选工具。',
      '方程表达数量关系；图形先统一单位；统计先读图例；找规律要复核。',
      '图书角的综合计划',
      ['一共 80 本书，科普占 25%，先用 80 ÷ 4 得 20 本。', '要画统计图，每点表示 5 本，科普书应画 20 ÷ 5 = 4 点。', '若再按每箱 10 本装书，80 ÷ 10 = 8 箱。这三问用了比例、统计和分组。'],
      '每做完一步写下这个数代表什么，不要把“点”“本”“箱”写混。')
    ]);

  global.MathContent.register('g6', {
    id: 'g6', slug: 'zh-grade-6', title: '六年级', order: 6,
    khanRef: '可汗中文版 · 六年级', khanUrl: 'https://zh.khanacademy.org/math/zh-grade-6',
    realm: { ascend: '数海启航', galaxy: '启明星域' },
    units: units, skills: skills
  });
})(window);
