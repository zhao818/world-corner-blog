/* 数学冒险课程内容：一年级。六个单元，覆盖可汗中文版的 50 个练习。 */
(function (global) {
  'use strict';

  var skills = {};
  var units = [];
  var colors = ['#2563eb', '#c2410c', '#047857'];

  function skill(name, title, make) {
    var id = 'g1_' + name;
    skills[id] = { title: title, make: function (h) { return make(h, id); } };
  }

  function options(hint, explanationHtml, visualHtml) {
    return { hint: hint, explanationHtml: explanationHtml, visualHtml: visualHtml || '' };
  }

  function number(h, id, prompt, answer, hint, why, visual, unitLabel) {
    var opts = options(hint, why, visual);
    opts.numericValue = Number(answer);
    if (unitLabel) opts.unit = unitLabel;
    return h.keypad(id, prompt, answer, opts);
  }

  function choice(h, id, prompt, answer, wrong, hint, why, visual) {
    var opts = options(hint, why, visual);
    opts.optionLimit = wrong.length + 1;
    return h.choice(id, prompt, answer, wrong, opts);
  }

  function steps(h, id, prompt, ordered, distractor, hint, why, visual) {
    var chips = ordered.concat(distractor).map(function (label, i) {
      return { id: 'p' + i, labelHtml: label };
    });
    var order = ordered.map(function (_, i) { return 'p' + i; });
    var q = h.steps(id, prompt, chips, order, why, visual);
    q.hint = hint;
    return q;
  }

  function level(title, icon, names, khan, intro, formulaHtml, exampleTitle, exampleSteps, tip) {
    return {
      title: title, icon: icon, khan: khan,
      skills: names.split(' ').map(function (name) { return 'g1_' + name; }),
      lesson: { intro: intro, formulaHtml: formulaHtml, exampleTitle: exampleTitle, exampleSteps: exampleSteps, tip: tip }
    };
  }

  function unit(khan, title, icon, subtitle, ascend, galaxy, landmarks, guide, levels) {
    var id = 'g1_u' + (units.length + 1);
    levels.forEach(function (entry, i) {
      entry.isBoss = i === levels.length - 1;
      entry.id = id + (entry.isBoss ? '_boss' : '_l' + (i + 1));
    });
    units.push({
      id: id, khan: 'x5448e77ecc4e60dc:' + khan, title: title, icon: icon, subtitle: subtitle,
      realm: { ascend: ascend, galaxy: galaxy },
      landmarks: landmarks.map(function (entry) { return { ico: entry[0], text: entry[1] }; }),
      guidebook: guide.map(function (entry) { return { title: entry[0], body: entry[1] }; }),
      levels: levels
    });
  }

  function label(x, y, value, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size +
      '" fill="#172554">' + value + '</text>';
  }

  function dotRows(h, rows, description) {
    var inner = '';
    var width = 240;
    rows.forEach(function (row, r) {
      var x = 53;
      var i;
      var y = 30 + 28 * r;
      width = Math.max(width, x + 18 * row[1]);
      inner += label(26, y + 5, row[0], 13);
      for (i = 0; i < row[1]; i++) {
        inner += '<circle cx="' + (x + 18 * i) + '" cy="' + y + '" r="6" fill="' + colors[r] + '"/>';
      }
    });
    return h.svgBox(inner, description, width, 32 + 28 * rows.length);
  }

  function frame(h, groups, description) {
    var first = groups[0];
    var second = groups[1] || 0;
    var crossed = groups[2] || 0;
    var cells = first + second > 10 ? 20 : 10;
    var inner = '';
    var i, x, y;
    for (i = 0; i < cells; i++) {
      x = 40 + 32 * (i % 5);
      y = 22 + 23 * Math.floor(i / 5) + (i >= 10 ? 8 : 0);
      inner += '<rect x="' + x + '" y="' + y + '" width="32" height="23" fill="#fff" stroke="#64748b"/>';
      if (i < first + second) {
        inner += '<circle cx="' + (x + 16) + '" cy="' + (y + 11) + '" r="7" fill="' + colors[i < first ? 0 : 1] + '"/>';
        if (i >= first + second - crossed) {
          inner += '<path d="M' + (x + 8) + ' ' + (y + 4) + 'l16 15m0 -15l-16 15" stroke="#111827" stroke-width="2"/>';
        }
      }
    }
    return h.svgBox(inner, description, 240, cells === 20 ? 140 : 86);
  }

  function symbols(items, columns) {
    return items.map(function (item, i) {
      return label(36 + 32 * (i % columns), 37 + 32 * Math.floor(i / columns), item, 23);
    }).join('');
  }

  // 第一单元：从数物品到说位置。
  skill('scene', '数出指定物品', function (h, id) {
    var n = h.int(id, 2, 9);
    var spare = h.int(id + '_spare', 1, 5);
    var pair = h.pick([['🍎', '苹果', '🍐'], ['🌼', '花', '🍄'], ['🐟', '小鱼', '🐚'], ['⭐', '星星', '☁️']]);
    var items = [];
    var i;
    for (i = 0; i < n; i++) items.push(pair[0]);
    for (i = 0; i < spare; i++) items.push(pair[2]);
    var arranged = h.shuffle(items);
    return number(h, id, '图中有几个' + pair[1] + '？', n,
      '每找到一个' + pair[1] + '，就用手指点一下，从 1 开始数。',
      '只点' + pair[1] + '，其它物品跳过。最后数到 ' + n + '，所以有 ' + n + ' 个。',
      h.svg(symbols(arranged, 6), arranged.join(' ')));
  });

  skill('row_count', '沿着一排数', function (h, id) {
    var n = h.int(id, 2, 10);
    var icon = h.pick(['🔵', '🟢', '🟠', '🟣']);
    var items = [];
    var i;
    for (i = 0; i < n; i++) items.push(icon);
    return number(h, id, '这一排有几个圆？', n,
      '从最左边开始，点一个，数一个。',
      '从左到右，每个圆只数一次。最后一个圆数到 ' + n + '，总共就有 ' + n + ' 个。',
      h.svgBox(items.map(function (item, j) { return label(25 + j * 24, 43, item, 16); }).join(''), items.join(' '), 266, 65));
  });

  skill('rows_count', '两排一共几个', function (h, id) {
    var top = h.int(id, 1, 5);
    var bottom = h.int(id + '_bottom', 1, 5);
    return number(h, id, '两排一共有几个圆点？', top + bottom,
      '数完上排，接着数下排。',
      '上排数到 ' + top + '。下排从 ' + (top + 1) + ' 接着数，最后数到 ' + (top + bottom) + '。',
      dotRows(h, [['上排', top], ['下排', bottom]], '两排圆点，上排 ' + top + ' 个，下排 ' + bottom + ' 个'));
  });

  skill('position', '上面下面和前后', function (h, id) {
    var items = h.shuffle(['小兔', '小猫', '小狗', '小熊', '小猴', '小羊']);
    var direction = h.pick(['上面', '下面', '前面', '后面', '左边', '右边']);
    var vertical = direction === '上面' || direction === '下面';
    var queue = direction === '前面' || direction === '后面';
    var earlier = direction === '上面' || direction === '前面' || direction === '左边';
    var answer = items[earlier ? 0 : 2];
    var tags = items.slice(0, 3).map(function (item, i) {
      return label(vertical ? 120 : 39 + 80 * i, vertical ? 33 + 34 * i : 67, item, 16);
    });
    var front = queue ? label(62, 32, '← 队伍朝这边', 13) : '';
    return choice(h, id, items[1] + '紧挨着的' + direction + '是谁？', answer, [items[earlier ? 2 : 0]],
      '先找到' + items[1] + '。' + (queue ? '再看箭头，箭头指向队伍的前面。' : '再朝题目说的方向看。'),
      '从' + items[1] + '朝' + direction + '看，紧挨着的是' + answer + '。',
      h.svgBox(front + tags.join(''), (queue ? '队伍朝左。' : '') + (vertical ? '从上到下' : '从左到右') +
        '依次是' + items.slice(0, 3).join('、'), 240, vertical ? 126 : 95));
  });

  skill('ordinal', '从队头数第几', function (h, id) {
    var items = h.shuffle(['小兔', '小猫', '小狗', '小熊', '小猴', '小羊']);
    var index = h.int(id, 0, 5);
    var names = items.map(function (item, i) { return label(40 + 46 * i, 66, item, 14); }).join('');
    return number(h, id, '从队头数，' + items[index] + '排第几？', index + 1,
      '看箭头找到队头。队头的第一个算第 1。',
      '从队头依次数到' + items[index] + '，经过的是' + items.slice(0, index + 1).join('、') +
        '。数到 ' + (index + 1) + '，所以它排第 ' + (index + 1) + '。',
      h.svgBox(label(48, 30, '← 队头', 15) + names, '队头在左，从左到右是' + items.join('、'), 312, 88));
  });

  unit('zh-v2-zhun-bei-ke-he-ren-shi-wei-zhi', '准备课与位置', '🐾', '数一数有几个，说一说在哪里。', '点数山径', '方位星港',
    [['🌳', '点数林'], ['🚩', '队头旗']], [
      ['一个一个数', '手指点到一件物品，就说一个数。从 1 开始，每件只点一次。'],
      ['只数要找的物品', '图里有不同物品时，先看清题目问什么。数苹果时，梨跳过去。'],
      ['先找参照物', '问谁在小兔上面，就先找到小兔。看队伍的前后时，先看队伍朝哪边。'],
      ['第几和几个', '从队头数到小猫时说到 3，小猫就排第 3。整队有几个，要数到队尾。']
    ], [
      level('看图数一数', '🔵', 'scene row_count rows_count',
        ['counting-in-scenes', 'how-many-objects-1', 'how-many-objects-2'],
        '数数时，一个物品对一个数。最后说的数就是物品的总数。',
        '最后数到的数 = 一共有几个', '数两排圆点',
        ['上排从 1 数到 3。', '下排接着数 4、5。', '最后数到 5，两排共有 5 个圆点。'], '数下排时接着数。'),
      level('找位置和第几', '🚩', 'position ordinal', ['relative-position'],
        '说位置要先找一个参照物。说第几要先找从哪一头数。',
        '从队头数，第一个是第 1', '给小动物找位置',
        ['小兔、小猫、小熊从队头依次排好。', '从小兔开始数 1、2，小猫排第 2。', '小熊紧跟小猫，所以小熊在小猫后面。'], '队伍的前后看队头。'),
      level('点数小队试炼', '🏆', 'scene row_count rows_count position ordinal', [],
        '问总数时要数完全组。问某个物品排第几时，数到那个物品就停。',
        '几个看全组，第几看顺序', '给四个书包排队',
        ['从队头开始，每个书包数一次。', '第三次数到红书包，它排第 3。', '再数一个到队尾，一共有 4 个书包。'], '先把题目里的“几个”或“第几”读清楚。')
    ]);

  // 第二单元：看图认识数量，练习分、合与加减。
  function compare(h, id, prompt, a, b, hint, why, visual) {
    var signs = ['＞', '＜', '＝'];
    var answer = a === b ? signs[2] : a > b ? signs[0] : signs[1];
    return choice(h, id, prompt, answer, signs.filter(function (sign) { return sign !== answer; }),
      hint, why + '所以 ' + a + ' ' + answer + ' ' + b + '。', visual);
  }

  skill('count_out', '涂出指定个数', function (h, id) {
    var n = h.int(id, 1, 20);
    return h.bar(id, '涂出 ' + n + ' 个格子。', {
      totalCells: 20, cellStepValue: 1, unitLabel: '格', targetCells: n,
      hint: '每涂一格就数一个数，数到题目给的数就停。',
      explanationHtml: '从 1 开始数，每数一次涂一格。数到 ' + n + ' 时，正好涂了 ' + n + ' 格。'
    });
  });

  skill('count_order', '把数排整齐', function (h, id) {
    var a = h.int(id, 1, 8);
    var order = h.int(id + '_order', 0, 1);
    var values = [a, a + 1, a + 2];
    if (order) values.reverse();
    return h.sort(id, '把 ' + (a + 1) + '、' + (a + 2) + '、' + a + ' 从' + (order ? '大到小' : '小到大') + '排好。',
      values, options(order ? '先找最大的数，再倒着数。' : '先找最小的数，再往后数。',
        '从' + (order ? '最大' : '最小') + '的 ' + values[0] + ' 开始，每次' + (order ? '少' : '多') +
        ' 1，依次是 ' + values.join('、') + '。'));
  });

  skill('compare_groups', '圆点比多少', function (h, id) {
    var a = h.int(id, 1, 10);
    var b = h.int(id + '_bottom', 1, 10);
    return compare(h, id, '上排和下排比，选哪个符号？', a, b,
      '上、下各取 1 个圆点配一对，看看哪排有剩下的。',
      '上排有 ' + a + ' 个，下排有 ' + b + ' 个。' +
        (a === b ? '每个圆点都能配到一对。' : (a > b ? '上排' : '下排') + '多出 ' + Math.abs(a - b) + ' 个。'),
      dotRows(h, [['上排', a], ['下排', b]], '上排 ' + a + ' 个圆点，下排 ' + b + ' 个圆点'));
  });

  skill('compare_small', '比十以内的数', function (h, id) {
    var a = h.int(id, 0, 10);
    var b = h.pick([a, h.int(id + '_right', 0, 10), h.int(id + '_other', 0, 10)]);
    return compare(h, id, a + ' □ ' + b + '，选哪个符号？', a, b,
      '想想从 0 往后数时，哪个数先数到。',
      a === b ? '两边写的是同一个数，大小相同。' : '从 0 往后数，先数到 ' + Math.min(a, b) +
        '，后数到 ' + Math.max(a, b) + '。后数到的数更大。');
  });

  skill('sort_groups', '按圆点多少排组', function (h, id) {
    var a = h.int(id, 1, 5);
    var b = h.int(id + '_gap', 1, 3);
    var c = h.int(id + '_last', 1, 2);
    var names = h.shuffle(['甲组', '乙组', '丙组']);
    var groups = [[names[0], a], [names[1], a + b], [names[2], a + b + c]];
    var shown = h.shuffle(groups);
    return h.sort(id, '数一数，把这三组从少到多排列。', names,
      options('先在每一行数出圆点，再找最少的一行。',
        names[0] + '有 ' + a + ' 个，' + names[1] + '有 ' + (a + b) + ' 个，' + names[2] + '有 ' +
          (a + b + c) + ' 个。从少到多是' + names.join('、') + '。',
        dotRows(h, shown, shown.map(function (g) { return g[0] + ' ' + g[1] + ' 个'; }).join('，'))));
  });

  skill('add_small', '五以内相加', function (h, id) {
    var a = h.int(id, 0, 5);
    var b = h.int(id + '_part', 0, 5 - a);
    return number(h, id, a + ' + ' + b + ' 等于多少？', a + b,
      '先看蓝点有几个，再添橙点。',
      '原有 ' + a + ' 个蓝点，添上 ' + b + ' 个橙点。一共有 ' + (a + b) + ' 个点。',
      frame(h, [a, b], a + ' 个蓝点，' + b + ' 个橙点'));
  });

  skill('subtract_small', '五以内相减', function (h, id) {
    var a = h.int(id, 0, 5);
    var b = h.int(id + '_part', 0, a);
    return number(h, id, a + ' − ' + b + ' 等于多少？', a - b,
      '划掉的圆点表示拿走，只数留下的点。',
      '从 ' + a + ' 个点里拿走 ' + b + ' 个。剩下的点有 ' + (a - b) + ' 个。',
      frame(h, [a, 0, b], a + ' 个点，划掉 ' + b + ' 个'));
  });

  skill('make_five', '凑满五格', function (h, id) {
    var a = h.int(id, 1, 4);
    var name = h.pick([['贴纸', '张'], ['珠子', '颗'], ['棋子', '枚'], ['纽扣', '粒']]);
    return number(h, id, '有 ' + a + ' ' + name[1] + name[0] + '，再放几' + name[1] + '才有 5 ' + name[1] + '？', 5 - a,
      '只看上排，一排正好 5 格。数上排的空格。',
      '上排已有 ' + a + ' 格，还空 ' + (5 - a) + ' 格。补上后 ' + a + ' + ' + (5 - a) + ' = 5。',
      frame(h, [a], '上排 5 格，有 ' + a + ' 格放了点'));
  });

  skill('make_ten', '十格阵里凑十', function (h, id) {
    var a = h.int(id, 0, 10);
    var item = h.pick(['圆点', '棋子', '小珠']);
    return number(h, id, '每点表示一个' + item + '。已有 ' + a + ' 个，还差几个到 10？', 10 - a,
      '把十格阵里的空格一个一个数出来。',
      '共有 10 格，放了 ' + a + ' 个，还空 ' + (10 - a) + ' 格。补上这么多个就凑足 10 个。',
      frame(h, [a], '十格阵已有 ' + a + ' 个点'));
  });

  skill('ten_sums', '选出和是十的算式', function (h, id) {
    var a = h.int(id, 1, 9);
    var b = h.int(id + '_other', 1, 8);
    if (b >= a) b++;
    return h.multi(id, '选出得数是 10 的两道算式。', [a + ' + ' + (10 - a), b + ' + ' + (10 - b)],
      [a + ' + ' + (9 - a), b + ' + ' + (11 - b)], options('想想每个算式的第一个数离 10 还差几。',
        a + ' 差 ' + (10 - a) + ' 到 10，' + b + ' 差 ' + (10 - b) + ' 到 10。',
        dotRows(h, [['甲', a], ['乙', b]], '甲排 ' + a + ' 个点，乙排 ' + b + ' 个点')));
  });

  skill('split_total', '用不同方法分一分', function (h, id) {
    var total = h.int(id, 4, 10);
    var a = h.int(id + '_part', 1, total - 2);
    var b = total - a;
    return h.multi(id, '分成蓝、橙两份。哪两种分法都能合成 ' + total + '？',
      ['蓝 ' + a + '，橙 ' + b, '蓝 ' + (a + 1) + '，橙 ' + (b - 1)],
      ['蓝 ' + a + '，橙 ' + (b - 1), '蓝 ' + (a + 1) + '，橙 ' + b], options('把每个选项中的两个数加起来。',
        '先分成 ' + a + ' 和 ' + b + '。从第二份移 1 个到第一份，就成了 ' + (a + 1) +
          ' 和 ' + (b - 1) + '，总数还是 ' + total + '。',
        frame(h, [a, b], a + ' 个蓝点和 ' + b + ' 个橙点')));
  });

  skill('fact_family', '一图四式', function (h, id) {
    var total = h.int(id, 3, 10);
    var a = h.int(id + '_part', 1, total - 1);
    if (a * 2 === total) a--;
    var b = total - a;
    var exercise = h.pick([
      [a + ' + ' + b, total, '先数蓝点，再接着数橙点。'],
      [b + ' + ' + a, total, '先数橙点，再接着数蓝点。'],
      [total + ' − ' + b, a, '从全部圆点里去掉橙点。'],
      [total + ' − ' + a, b, '从全部圆点里去掉蓝点。']
    ]);
    return number(h, id, '看两种颜色的点。' + exercise[0] + ' = □，□ 里填几？', exercise[1],
      exercise[2],
      '合起来有两种写法：' + a + ' + ' + b + ' = ' + total + '，' + b + ' + ' + a + ' = ' + total +
        '。从总数里去掉一份，就得到另一份：' + total + ' − ' + b + ' = ' + a + '，' + total + ' − ' + a + ' = ' + b + '。',
      frame(h, [a, b], a + ' 个蓝点和 ' + b + ' 个橙点'));
  });

  skill('put_together', '把两盒合起来', function (h, id) {
    var a = h.int(id, 1, 6);
    var b = h.int(id + '_second', 1, 10 - a);
    return number(h, id, '甲盒有 ' + a + ' 枚棋子，乙盒有 ' + b + ' 枚。合起来有几枚？', a + b,
      '甲盒和乙盒都是要数的。',
      '把两个盒子的棋子放在一起，用加法 ' + a + ' + ' + b + ' = ' + (a + b) + ' 枚。',
      dotRows(h, [['甲盒', a], ['乙盒', b]], '甲盒 ' + a + ' 枚，乙盒 ' + b + ' 枚。一个点表示一枚棋子'));
  });

  skill('take_apart', '知道总数求一份', function (h, id) {
    var a = h.int(id, 3, 10);
    var b = h.int(id + '_blue', 1, a - 1);
    return number(h, id, '有 ' + a + ' 颗珠子，其中 ' + b + ' 颗是蓝色，其余是橙色。橙珠有几颗？', a - b,
      '圈出已知的蓝珠，剩下的就是要找的橙珠。',
      '总数是 ' + a + '，去掉蓝珠的 ' + b + '，就得到橙珠的颗数 ' + (a - b) + '。',
      frame(h, [b, a - b], b + ' 个蓝点，其余为橙点，每点表示一颗珠子'));
  });

  skill('story_add_small', '看故事求现在的数', function (h, id) {
    var a = h.int(id, 1, 6);
    var b = h.int(id + '_more', 1, 10 - a);
    return number(h, id, '池里有 ' + a + ' 只青蛙，又跳进 ' + b + ' 只。现在有几只？', a + b,
      '“又跳进”让池里的青蛙变多了。',
      '从原来的 ' + a + ' 只接着数 ' + b + ' 只。' + a + ' + ' + b + ' = ' + (a + b) + '，所以现在有 ' +
        (a + b) + ' 只。',
      frame(h, [a, b], '蓝点是原来的青蛙，橙点是跳进来的青蛙，每点一只'));
  });

  skill('story_sub_small', '看故事求剩下的数', function (h, id) {
    var a = h.int(id, 3, 10);
    var b = h.int(id + '_gone', 1, a);
    return number(h, id, '盘里有 ' + a + ' 块饼干，吃掉 ' + b + ' 块。还剩几块？', a - b,
      '被吃掉的饼干从原来的数量里去掉。',
      '从 ' + a + ' 块里减去吃掉的 ' + b + ' 块。' + a + ' − ' + b + ' = ' + (a - b) + ' 块。',
      frame(h, [a, 0, b], '一共 ' + a + ' 个点，划掉 ' + b + ' 个，每点一块饼干'));
  });

  unit('zh-v2-10-yi-nei-shu-de-ren-shi-ji-jia-jian-fa', '10以内数的认识及加减法', '🔟',
    '比较数量，学会凑五、凑十，用加减法讲小故事。', '十格青谷', '凑十星环',
    [['🪵', '分合桥'], ['🔷', '十格台']], [
      ['比多少', '上下一对一地配。哪组有没配上的，哪组就多。'],
      ['比较符号', '大口朝向较大的数。两边一样大时，写 ＝。'],
      ['分与合', '两份合起来用加法。知道总数和一份，用减法求另一份。'],
      ['凑五和凑十', '一排有 5 格，两排有 10 格。还差几个，就看目标范围里还空几格。']
    ], [
      level('数数和排顺序', '🎨', 'count_out count_order', ['counting-out-1-20-objects', 'counting-objects'],
        '涂格时，每涂一格就数一下。把数从小到大排，就是按数数的顺序排。',
        '从小到大，每次多 1', '涂 7 格',
        ['从第一格开始涂，数 1、2、3。', '接着涂，数 4、5、6。', '涂到第 7 格就停。'], '涂过的格子只数一次。'),
      level('比多少与比大小', '⚖️', 'compare_groups compare_small sort_groups',
        ['compare-groups-through-10', 'comparing-numbers-through-10', 'sort-groups-by-count'],
        '两组圆点可以一个对一个地比。排三组时，先数各组的数量，再从少到多排。',
        '大口朝大数，两边相等写 ＝', '比较 4 个和 6 个',
        ['上排摆 4 个，下排摆 6 个。', '配完 4 对，下排多出 2 个。', '上排较少，所以 4 ＜ 6。'], '先看题目把哪个数放在左边。'),
      level('加一加减一减', '➕', 'add_small subtract_small', ['addition_1', 'subtraction_1'],
        '合起来时，两个部分都要数。拿走一些时，只数留下的。',
        '原有 + 添来 = 现在，原有 − 拿走 = 剩下', '摆五枚棋子',
        ['先摆 2 枚，再添 3 枚。', '合起来是 2 + 3 = 5 枚。', '拿走刚添的 3 枚，5 − 3 = 2 枚。'], '看到“拿走”要从原来的数里减。'),
      level('凑五凑十', '🧩', 'make_ten ten_sums make_five', ['making-ten', 'making-ten-2', 'making-five'],
        '凑五是填满一排五格。凑十是填满两排十格。',
        '已有的格数 + 空格数 = 要凑的数', '用 3 个点凑五和凑十',
        ['把 3 个点摆进上排的前三格。', '上排有 2 个空格，3 + 2 = 5。', '两排共有 7 个空格，3 + 7 = 10。'], '先看要凑 5 还是 10，再数对应的空格。'),
      level('一图四式', '🧮', 'split_total fact_family', ['making-totals-in-different-ways-within-10', 'relate-addition-and-subtraction'],
        '一张图里有两份和一个总数。两份交换位置，合起来的数不变。',
        '部分 + 部分 = 总数，总数 − 一部分 = 另一部分', '用 3 个蓝点和 2 个橙点写算式',
        ['合起来有 5 个点。', '写两道加法，3 + 2 = 5，2 + 3 = 5。', '写两道减法，5 − 2 = 3，5 − 3 = 2。'], '减法要从总数 5 开始写。'),
      level('十以内的小故事', '🍪', 'put_together take_apart story_add_small story_sub_small',
        ['put-together', 'take-apart', 'addition-word-problems-within-10', 'subtraction-word-problems-within-10'],
        '问一共多少时，找出要合起来的两份。知道一共多少、还知道其中一份，就能找出另一份。',
        '两份相加求总数，总数减已知份求另一份', '红蓝蜡笔',
        ['盒里共 8 支蜡笔，其中 3 支红色，其余蓝色。', '从 8 支里去掉 3 支红的，8 − 3 = 5。', '蓝色有 5 支，3 + 5 = 8，可以用加法检查。'], '先圈出问题要找的那一份。'),
      level('十格谷试炼', '🏆', 'compare_groups make_five make_ten fact_family story_add_small story_sub_small', [],
        '看图先分清每一份，再看问题是在问总数、差多少，还是哪组更多。十格阵能帮你看清离 10 还有几格。',
        '凑满十格，已填格数 + 空格数 = 10', '分两次贴满十格',
        ['先贴了 6 张，再贴了 2 张，一共贴 8 张。', '十格里还有 10 − 8 = 2 格没贴。', '补上 2 张，8 + 2 = 10，正好贴满。'], '图上空着的格子表示还没贴。')
    ]);

  // 第三单元：认识十几，练习凑十与破十。
  skill('neighbor', '多一和少一', function (h, id) {
    var a = h.int(id, 2, 19);
    var more = h.int(id + '_direction', 0, 1);
    var answer = a + (more ? 1 : -1);
    return number(h, id, '比 ' + a + (more ? ' 多' : ' 少') + ' 1 的数是几？', answer,
      more ? '从这个数再往后数一个。' : '想想数到这个数之前说的是几。',
      '数数时，' + a + (more ? ' 后' : ' 前') + '面的一个数是 ' + answer + '，它比 ' + a +
        (more ? ' 多' : ' 少') + ' 1。');
  });

  skill('teen', '十几由什么组成', function (h, id) {
    var a = h.int(id, 11, 20);
    var scene = h.pick(['小珠', '棋子', '纽扣']);
    var twoTens = a === 20;
    return number(h, id, '每个点表示一个' + scene + '。' + (twoTens ? '图中有几个十？' : '1 个十和几个一合成 ' + a + '？'),
      twoTens ? 2 : a - 10,
      twoTens ? '一个十格阵填满就是 1 个十。' : '看第一个整十之外还有几个点。',
      twoTens ? '两个十格阵都填满了。有 2 个十和 0 个一，就是 20。' :
        '第一框有 10 个，第二框有 ' + (a - 10) + ' 个，合成 ' + a + '。也就是 1 个十和 ' + (a - 10) + ' 个一。',
      frame(h, [10, a - 10], '第一框有 10 个点，第二框有 ' + (a - 10) + ' 个点'));
  });

  skill('count_middle', '补上缺少的数', function (h, id) {
    var a = h.int(id, 2, 19);
    return number(h, id, (a - 1) + '、□、' + (a + 1) + '。□ 里填几？', a,
      '从第一个数起，一个一个往后数。',
      '比 ' + (a - 1) + ' 多 1 的数是 ' + a + '。再多 1 就是后面的 ' + (a + 1) + '。');
  });

  skill('add_bridge', '进位加法', function (h, id) {
    var a = h.int(id, 4, 9);
    var b = h.int(id + '_part', 11 - a, 9);
    var need = 10 - a;
    return number(h, id, a + ' + ' + b + ' 等于多少？', a + b,
      '先只看蓝点，想想几个橙点能和蓝点凑成 10。',
      '把 ' + b + ' 分成 ' + need + ' 和 ' + (b - need) + '。先凑成 ' + a + ' + ' + need + ' = 10，再加 ' +
        (b - need) + ' 就是 ' + (a + b) + '。',
      frame(h, [a, b], a + ' 个蓝点和 ' + b + ' 个橙点'));
  });

  skill('add_bridge_steps', '用凑十法拼步骤', function (h, id) {
    var a = h.int(id, 4, 9);
    var need = 10 - a;
    var b = h.int(id + '_part', need + 1, 9);
    var rest = b - need;
    return steps(h, id, '用凑十法算 ' + a + ' + ' + b + '，按顺序选三步。',
      ['把 ' + b + ' 分成 ' + need + ' 和 ' + rest, '先算 ' + a + ' + ' + need + ' = 10', '再算 10 + ' + rest + ' = ' + (a + b)],
      ['再算 10 + ' + b + ' = ' + (10 + b)],
      '先找第一个数差几到十，再拆第二个数。',
      a + ' 差 ' + need + ' 到 10。从 ' + b + ' 里拿 ' + need + ' 凑十，剩下 ' + rest + '。' +
        '10 + ' + rest + ' = ' + (a + b) + '。',
      dotRows(h, [['蓝点', a], ['橙点', b]], '蓝点 ' + a + ' 个，橙点 ' + b + ' 个'));
  });

  skill('subtract_bridge', '退位减法', function (h, id) {
    var ones = h.int(id, 1, 7);
    var b = h.int(id + '_take', ones + 1, 9);
    return number(h, id, (10 + ones) + ' − ' + b + ' 等于多少？', 10 + ones - b,
      '把十几分成 10 和几个一。先从 10 里减。',
      '先算 10 − ' + b + ' = ' + (10 - b) + '。另外还有 ' + ones + ' 个一，加上它们就是 ' +
        (10 + ones - b) + '。',
      frame(h, [10, ones], '1 个十和 ' + ones + ' 个一'));
  });

  skill('subtract_bridge_steps', '用破十法拼步骤', function (h, id) {
    var ones = h.int(id, 1, 7);
    var b = h.int(id + '_take', ones + 1, 9);
    var left = 10 - b;
    return steps(h, id, '用破十法算 ' + (10 + ones) + ' − ' + b + '，按顺序选三步。',
      ['把 ' + (10 + ones) + ' 分成 10 和 ' + ones, '先算 10 − ' + b + ' = ' + left,
        '再算 ' + left + ' + ' + ones + ' = ' + (left + ones)],
      ['只留下从 10 减完的 ' + left],
      '把整十拆开来减，原来的几个一先放在旁边。',
      '从 10 里去掉 ' + b + '，还剩 ' + left + '。原来另有 ' + ones + ' 个一，合起来是 ' + (left + ones) + '。',
      frame(h, [10, ones], '第一框 10 个点，第二框 ' + ones + ' 个点'));
  });

  skill('missing_part', '二十以内填空', function (h, id) {
    var total = h.int(id, 11, 18);
    var a = h.int(id + '_known', total - 9, 9);
    var subtract = h.int(id + '_sign', 0, 1);
    var prompt = subtract ? total + ' − □ = ' + a : '□ + ' + a + ' = ' + total;
    return number(h, id, prompt + '，□ 里填几？', total - a,
      subtract ? '从总数去掉一份，剩下已知的一份。想想去掉多少。' : '从总数里去掉已知的一份，就能找出空格。',
      '图里一共有 ' + total + ' 个，已知的一份有 ' + a + ' 个。另一份是 ' + total + ' − ' + a + ' = ' +
        (total - a) + ' 个。把这个数放回去，算式两边一样多。',
      frame(h, [a, total - a], '一共 ' + total + ' 个点，蓝点有 ' + a + ' 个，橙点表示要找的一份'));
  });

  skill('story_total', '求一共多少', function (h, id) {
    var a = h.int(id, 5, 9);
    var b = h.int(id + '_other', 6, 10);
    return number(h, id, '一篮有 ' + a + ' 个苹果，另一篮有 ' + b + ' 个。一共有几个？', a + b,
      '两篮里的苹果都要算进去。',
      '两份合起来用加法：' + a + ' + ' + b + ' = ' + (a + b) + ' 个。',
      dotRows(h, [['甲篮', a], ['乙篮', b]], '甲篮 ' + a + ' 个，乙篮 ' + b + ' 个，每点一个苹果'));
  });

  skill('story_left', '求还剩多少', function (h, id) {
    var total = h.int(id, 11, 20);
    var removed = h.int(id + '_gone', 3, 9);
    return number(h, id, '树上有 ' + total + ' 只鸟，飞走 ' + removed + ' 只。还剩几只？', total - removed,
      '从树上原来的只数里去掉飞走的只数。',
      '原来有 ' + total + ' 只。飞走 ' + removed + ' 只后，剩下 ' + total + ' − ' + removed + ' = ' + (total - removed) + ' 只。',
      frame(h, [total, 0, removed], '一共 ' + total + ' 个点，划掉 ' + removed + ' 个，每点一只鸟'));
  });

  skill('story_part', '求原来的一份', function (h, id) {
    var total = h.int(id, 11, 20);
    var more = h.int(id + '_more', 3, 9);
    return number(h, id, '书架上又放了 ' + more + ' 本书，现在有 ' + total + ' 本。原来有几本？', total - more,
      '现在的书分成原来的和后来放上的两份。',
      '从现在的 ' + total + ' 本里去掉后来放的 ' + more + ' 本：' + total + ' − ' + more + ' = ' +
        (total - more) + ' 本。这就是原来的本数。',
      frame(h, [total - more, more], '每点一本，橙点是后来放的 ' + more + ' 本'));
  });

  skill('story_difference', '求两组相差多少', function (h, id) {
    var a = h.int(id, 11, 19);
    var b = h.int(id + '_less', 4, 10);
    return number(h, id, '小明折了 ' + a + ' 颗星，小禾折了 ' + b + ' 颗。小禾少折几颗？', a - b,
      '把两人折的星星一颗对一颗地配。',
      '两人各取 ' + b + ' 颗配好后，小明多出来的部分是 ' + a + ' − ' + b + ' = ' + (a - b) +
        ' 颗。小禾就少折这么多。',
      dotRows(h, [['小明', a], ['小禾', b]], '小明 ' + a + ' 颗，小禾 ' + b + ' 颗，每点代表一颗星'));
  });

  skill('triple_add', '三个数连加', function (h, id) {
    var a = h.int(id, 2, 8);
    var c = h.int(id + '_extra', 1, 9);
    return number(h, id, a + ' + ' + (10 - a) + ' + ' + c + ' 等于多少？', 10 + c,
      '先看看前两组能不能凑成十。',
      '前两组是 ' + a + ' + ' + (10 - a) + ' = 10。再加第三组的 ' + c + ' 个，10 + ' + c + ' = ' + (10 + c) + '。',
      dotRows(h, [['甲', a], ['乙', 10 - a], ['丙', c]], '三组圆点分别有 ' + a + '、' + (10 - a) + '、' + c + ' 个'));
  });

  unit('zh-v2-20-yi-nei-shu-de-ren-shi-ji-jia-jian-fa', '20以内数的认识及加减法', '🧮',
    '认识十几，用凑十法进位，用破十法退位。', '盈十山居', '进退星门',
    [['⛰️', '凑十坡'], ['🪜', '破十梯']], [
      ['认识十几和二十', '十几由 1 个十和几个一组成。20 有 2 个十，个位是 0。'],
      ['凑十法', '看第一个数差几到 10。从第二个数里拿那么多去凑，接着加上剩下的数。'],
      ['破十法', '把十几拆成 10 和几个一。先从 10 里减，再把剩下的数与原来的几个一合起来。'],
      ['两组比多少', '两组先一对一配好。较多的一组多出的数就是相差的数。']
    ], [
      level('数到二十', '🔢', 'neighbor teen count_middle', ['one-more--one-less', 'teen-numbers-1', 'count-from-any-number'],
        '十几可以先摆满一框，再摆几个一。相邻的两个数相差 1。',
        '十几 = 10 + 几，20 = 10 + 10', '认识 16',
        ['先摆满一个十格阵，里面有 10 个点。', '再摆 6 个点，10 + 6 = 16。', '再添 1 个就是 17，拿走 1 个就是 15。'], '20 的两框都满了，合成 2 个十。'),
      level('凑十再相加', '➕', 'add_bridge add_bridge_steps', ['addition_2'],
        '先看头一个数差几到 10。从第二个数里取够，再加上第二个数剩下的部分。',
        '8 + 5 = 8 + 2 + 3 = 10 + 3', '口算 8 + 5',
        ['8 差 2 到 10，把 5 分成 2 和 3。', '先算 8 + 2 = 10。', '再算 10 + 3 = 13。'], '凑到 10 以后，只加拆开后剩下的那份。'),
      level('破十与填空', '➖', 'subtract_bridge subtract_bridge_steps missing_part',
        ['subtraction_2', 'missing-number-within-20--add-and-subtract-'],
        '个位不够减时，可以先用 10 来减。求空格时，可以用总数减去已知的一份。',
        '13 − 5 = 10 − 5 + 3', '口算 13 − 5',
        ['把 13 分成 10 和 3。', '先算 10 − 5 = 5。', '把减剩的 5 和原来的 3 合起来，5 + 3 = 8。'], '原来另外放着的 3 也要加回来。'),
      level('求总数和剩余', '🧺', 'story_total story_left',
        ['addition-and-subtraction-word-problems-within-20--level-1', 'addition-and-subtraction-word-problems-within-20--level-2'],
        '问“一共”时，把两份合起来。问拿走后“还剩”时，从原来的总数减去拿走的一份。',
        '两份相加求总数，原有量减去拿走量求剩余', '篮里的梨',
        ['先有 9 个梨，再放 6 个，共 9 + 6 = 15 个。', '拿走 7 个，就用 15 − 7。', '算出还剩 8 个梨。'], '第二问的原有量是放完之后的 15。'),
      level('找一份和比多少', '⚖️', 'story_part story_difference',
        ['addition-and-subtraction-word-problems-within-20--level-3', 'addition-and-subtraction-word-problems-within-20--level-4'],
        '知道总数和一份，用减法求另一份。比多少也用减法，从多的那组里去掉与少的一组相同的部分。',
        '相差多少 = 较多的数 − 较少的数', '两人贴星星',
        ['小禾贴了 14 颗，小乐贴了 9 颗。', '每人各取 9 颗，可以配成 9 对。', '小禾还多出 14 − 9 = 5 颗。'], '“少几颗”问的是两人之间的差。'),
      level('三个数一起加', '🎲', 'triple_add add_bridge', ['adding-three-numbers'],
        '三个数相加，要把三份都算上。看到两个数正好凑成 10，就先合起来。',
        '第一份 + 第二份 + 第三份 = 总数', '算 7 + 3 + 5',
        ['看前两份，7 和 3 可以凑十。', '算 7 + 3 = 10。', '再加 5，10 + 5 = 15。'], '加完前两份，还要加第三份。'),
      level('盈十山试炼', '🏆', 'teen add_bridge_steps subtract_bridge_steps missing_part story_difference triple_add', [],
        '先看问题是在求总数还是在找一份。算十几时，十格阵能帮你看清整十和几个一。',
        '加法可先凑 10，减法可先从 10 减', '来来去去的小鱼',
        ['原有 8 条，又游来 6 条。', '8 + 2 = 10，再加 4 得到 14 条。', '游走 5 条时，用破十法算 10 − 5 + 4 = 9 条。'], '算第二问时，要从刚得到的 14 条开始。')
    ]);

  // 第四单元：用整捆和散根理解数位与口算。
  function bundles(h, rows, description) {
    var inner = '';
    rows.forEach(function (row, r) {
      var tens = Math.floor(row[1] / 10);
      var ones = row[1] % 10;
      var y = 24 + r * 52;
      var i, x;
      inner += label(24, y + 13, row[0], 13);
      for (i = 0; i < tens; i++) {
        x = 50 + i * 19;
        inner += '<rect x="' + x + '" y="' + y + '" width="13" height="30" rx="2" fill="#bfdbfe" stroke="#2563eb"/>' +
          '<path d="M' + x + ' ' + (y + 15) + 'h13" stroke="#2563eb"/>';
      }
      for (i = 0; i < ones; i++) {
        x = 251 + (i % 5) * 12;
        inner += '<circle cx="' + x + '" cy="' + (y + 6 + 16 * Math.floor(i / 5)) + '" r="4" fill="#c2410c"/>';
      }
    });
    return h.svgBox(inner + label(180, 22 + rows.length * 52, '一捆是 10 个，散点是 1 个', 13),
      description, 330, 38 + rows.length * 52);
  }

  skill('count_hundred', '百以内接着数', function (h, id) {
    var a = h.int(id, 10, 99);
    return number(h, id, (a - 2) + '、' + (a - 1) + '、' + a + '、□。接下来是几？', a + 1,
      '每次往后数一个数，看看个位满十时会怎样。',
      '这串数每次多 1。' + a + ' + 1 = ' + (a + 1) + '，所以接下来是 ' + (a + 1) + '。');
  });

  skill('order_120', '一百二十以内排顺序', function (h, id) {
    var a = h.int(id, 97, 117);
    return h.sort(id, '接着数。把 ' + (a + 2) + '、' + (a + 3) + '、' + (a + 1) + ' 排在 ' + a + ' 后面。',
      [a + 1, a + 2, a + 3], options('从给出的数起，每次往后数 1 个。',
        '从 ' + a + ' 接着往后数，每一步多 1，依次是 ' + (a + 1) + '、' + (a + 2) + '、' + (a + 3) + '。'));
  });

  skill('count_tens', '十个十个地数', function (h, id) {
    var a = h.int(id, 1, 7);
    var descending = h.int(id + '_order', 0, 1);
    var first = (a + (descending ? 3 : 0)) * 10;
    var step = descending ? -10 : 10;
    return number(h, id, first + '、' + (first + step) + '、' + (first + 2 * step) + '、□。接下来是几？',
      first + 3 * step, descending ? '每次少一个十，倒着数。' : '每次多一个十，接着数。',
      '每步' + (descending ? '少' : '多') + ' 10。从 ' + (first + 2 * step) + ' 再' + (descending ? '减' : '加') +
        ' 10，就到 ' + (first + 3 * step) + '。');
  });

  skill('tens_only', '整十数里有几个十', function (h, id) {
    var tens = h.int(id, 1, 10);
    var name = h.pick(['小棒', '吸管', '纸条']);
    return number(h, id, tens * 10 + ' 根' + name + '，每 10 根捆成一捆。能捆几捆？', tens,
      '把 10 当作一组，看图数一数组数。',
      '每捆有 10 根，图中共有 ' + tens + ' 捆，就是 ' + tens + ' 个十，合起来是 ' + tens * 10 + ' 根。',
      bundles(h, [['共有', tens * 10]], '每捆 ' + name + '有 10 根，图中有 ' + tens + ' 捆'));
  });

  skill('place_digit', '十位和个位', function (h, id) {
    var a = h.int(id, 10, 99);
    var tens = h.int(id + '_place', 0, 1);
    var answer = tens ? Math.floor(a / 10) : a % 10;
    var name = tens ? '十位' : '个位';
    return number(h, id, a + ' 的' + name + '上是几？', answer,
      tens ? '从右往左，第二位是十位。' : '从右往左，第一位是个位。',
      a + ' 中，左边的 ' + Math.floor(a / 10) + ' 表示几个十，右边的 ' + (a % 10) +
        ' 表示几个一。' + name + '上是 ' + answer + '。');
  });

  skill('build_number', '由几个十和几个一组成', function (h, id) {
    var a = h.int(id, 1, 9);
    var b = h.int(id + '_ones', 0, 9);
    return number(h, id, a + ' 个十和 ' + b + ' 个一，合起来是几？', 10 * a + b,
      '先数整捆有多少，再把散点加上。',
      a + ' 个十是 ' + 10 * a + '，再加上 ' + b + ' 个一，得到 ' + 10 * a + ' + ' + b + ' = ' + (10 * a + b) + '。',
      bundles(h, [['共有', 10 * a + b]], a + ' 捆和 ' + b + ' 个散点'));
  });

  skill('equal_sign', '判断等号两边', function (h, id) {
    var a = h.int(id, 2, 8);
    var b = h.int(id + '_part', 1, 10 - a);
    var same = h.int(id + '_same', 0, 1);
    var reverse = h.int(id + '_side', 0, 1);
    var count = reverse ? a + (same ? 0 : 1) : a + b + (same ? 0 : 1);
    var sum = a + b;
    var lhs = reverse ? count : a + ' + ' + b;
    var rhs = reverse ? sum + ' − ' + b : count;
    var why = reverse ? '右边 ' + sum + ' − ' + b + ' = ' + a + '，左边是 ' + count + '。' :
      '左边 ' + a + ' + ' + b + ' = ' + sum + '，右边是 ' + count + '。';
    return choice(h, id, lhs + ' = ' + rhs + '，成立吗？', same ? '成立' : '不成立', [same ? '不成立' : '成立'],
      '先算有加号或减号的那边，再比两边的结果。',
      why + (same ? '两边同样多，所以成立。' : '两边数量不同，所以不成立。'),
      reverse ? frame(h, [sum, 0, b], '右边从 ' + sum + ' 个点里划去 ' + b + ' 个') :
        frame(h, [a, b], '左边合起 ' + a + ' 个蓝点与 ' + b + ' 个橙点'));
  });

  skill('compare_whole', '十位不同先看十位', function (h, id) {
    var a = h.int(id, 1, 9);
    var b = h.int(id + '_different', 1, 8);
    if (b >= a) b++;
    var first = 10 * a + h.int(id + '_left', 0, 9);
    var second = 10 * b + h.int(id + '_right', 0, 9);
    return compare(h, id, first + ' □ ' + second + '，选哪个符号？', first, second,
      '先比较两边各有几捆，每捆是一个十。',
      '左边十位是 ' + a + '，右边十位是 ' + b + '。十位不同，十位上的数较大的那边更大。',
      bundles(h, [['左数', first], ['右数', second]], '左数和右数分别用整捆与散点表示'));
  });

  skill('compare_ones', '十位相同再看个位', function (h, id) {
    var tens = h.int(id, 1, 9);
    var a = h.int(id + '_left', 0, 9);
    var b = h.pick([a, h.int(id + '_right', 0, 9), h.int(id + '_other', 0, 9)]);
    return compare(h, id, (10 * tens + a) + ' □ ' + (10 * tens + b) + '，选哪个符号？', 10 * tens + a, 10 * tens + b,
      '两边的十位相同，接着看个位。',
      '两边都有 ' + tens + ' 个十。左边有 ' + a + ' 个一，右边有 ' + b + ' 个一。' +
        (a === b ? '个位也相同。' : '个位上的数较大的那边更大。'));
  });

  skill('add_one_or_ten', '口算加一或加十', function (h, id) {
    var a = h.int(id, 11, 89);
    var b = h.pick([1, 10]);
    return number(h, id, a + ' + ' + b + ' 等于多少？', a + b,
      b === 10 ? '加 10 就是多一捆。' : '加 1 就是接着数一个数。',
      b === 10 ? '添上 1 个十，原来的散点不变。' + a + ' + 10 = ' + (a + b) + '。' :
        '从 ' + a + ' 往后数一个数，就是 ' + (a + 1) + '。' +
          (a % 10 === 9 ? '十个一正好换成一捆。' : ''),
      bundles(h, [['原有', a], ['添上', b]], '原有 ' + a + ' 个，再添 ' + b + ' 个'));
  });

  skill('add_without_carry', '口算不进位加法', function (h, id) {
    var tens = h.int(id, 1, 7);
    var ones = h.int(id + '_ones', 0, 7);
    var a = 10 * tens + ones;
    var b = h.pick([h.int(id + '_unit', 2, 9 - ones), 10 * h.int(id + '_tens', 1, 9 - tens)]);
    var answer = a + b;
    return number(h, id, a + ' + ' + b + ' 等于多少？', answer,
      b < 10 ? '只添散点，看看个位变成几。' : '只添整捆，看看十位变成几。',
      b < 10 ? '先算散点 ' + ones + ' + ' + b + ' = ' + (ones + b) + '，再和原来的 ' + 10 * tens +
        ' 合起来，得到 ' + answer + '。' : '加的是 ' + (b / 10) + ' 个十，十位变成 ' + (tens + b / 10) +
        '。个位仍是 ' + ones + '，所以得 ' + answer + '。',
      bundles(h, [['原有', a], ['添上', b]], '原有 ' + a + ' 个，再添 ' + b + ' 个'));
  });

  skill('add_carry_steps', '两位数进位加', function (h, id) {
    var tens = h.int(id, 2, 8);
    var ones = h.int(id + '_ones', 2, 9);
    var b = h.int(id + '_unit', 10 - ones, 9);
    var a = 10 * tens + ones;
    var combined = ones + b;
    return steps(h, id, '口算 ' + a + ' + ' + b + '，按顺序选三步。',
      ['先算个位的 ' + ones + ' + ' + b + ' = ' + combined,
        '满十进一，换 1 捆，还剩 ' + (combined - 10) + ' 个一',
        '合起来是 ' + (tens + 1) + ' 个十和 ' + (combined - 10) + ' 个一'],
      ['还用原来的 ' + tens + ' 个十'],
      '先合散点，数够 10 个就捆成一捆。',
      '散点共有 ' + combined + ' 个。拿 10 个换成一捆后，整捆共有 ' + (tens + 1) + ' 捆，散点剩 ' +
        (combined - 10) + ' 个，合起来是 ' + (a + b) + '。',
      bundles(h, [['原有', a], ['添上', b]], '原有 ' + a + ' 个，再添 ' + b + ' 个'));
  });

  skill('subtract_one_or_ten', '口算减一或减十', function (h, id) {
    var a = h.int(id, 11, 99);
    var b = h.pick([1, 10]);
    return number(h, id, a + ' − ' + b + ' 等于多少？', a - b,
      b === 10 ? '拿掉一捆，散点保持原样。' : '向前数一个数。',
      b === 10 ? '原来有 ' + Math.floor(a / 10) + ' 个十。去掉一个十后，' + a + ' − 10 = ' + (a - b) + '。' :
        a + ' 的前一个数是 ' + (a - 1) + '。' + (a % 10 === 0 ? '拆开一捆，取走 1 个，散点还剩 9 个。' : ''),
      bundles(h, [['原有', a]], '原有 ' + a + ' 个，要拿走 ' + b + ' 个'));
  });

  skill('subtract_without_borrow', '口算不退位减法', function (h, id) {
    var tens = h.int(id, 2, 9);
    var ones = h.int(id + '_ones', 2, 9);
    var a = 10 * tens + ones;
    var b = h.pick([h.int(id + '_unit', 2, ones), 10 * h.int(id + '_tens', 1, tens - 1)]);
    return number(h, id, a + ' − ' + b + ' 等于多少？', a - b,
      b < 10 ? '数一数散点够不够直接减。' : '看要拿走几捆。',
      b < 10 ? '个位 ' + ones + ' − ' + b + ' = ' + (ones - b) + '。整捆不动，和剩下的散点合起来是 ' + (a - b) + '。' :
        '整捆拿走 ' + b / 10 + ' 捆，还剩 ' + (tens - b / 10) + ' 捆。散点仍是 ' + ones + ' 个，合起来是 ' + (a - b) + '。',
      bundles(h, [['原有', a]], '原有 ' + a + ' 个，要拿走 ' + b + ' 个'));
  });

  skill('subtract_borrow_steps', '两位数退位减', function (h, id) {
    var tens = h.int(id, 2, 9);
    var ones = h.int(id + '_ones', 0, 7);
    var b = h.int(id + '_unit', ones + 1, 9);
    var a = 10 * tens + ones;
    return steps(h, id, '口算 ' + a + ' − ' + b + '，按顺序选三步。',
      ['个位不够减，从十位拿 1 个十换成 10 个一',
        '先算 ' + (10 + ones) + ' − ' + b + ' = ' + (10 + ones - b),
        '跟剩下的 ' + (tens - 1) + ' 个十合起来'],
      ['十位还保留 ' + tens + ' 个十'],
      '散点不够拿时，先解开一捆。',
      '个位有 ' + ones + ' 个一，不够拿走 ' + b + ' 个。拆掉一捆后有 ' + (ones + 10) + ' 个一，拿走 ' + b +
        ' 个还剩 ' + (ones + 10 - b) + ' 个一。跟 ' + (tens - 1) + ' 个十合起来就是 ' + (a - b) + '。',
      bundles(h, [['原有', a]], '原有 ' + a + ' 个，要拿走 ' + b + ' 个'));
  });

  unit('zh-v2-100-yi-nei-shu-de-ren-shi-ji-jia-jian-fa-yi', '100以内数与加减法（一）', '🪵',
    '会读数位，会比较大小，会口算两位数加减。', '整十竹海', '数位星阶',
    [['🎋', '整捆坡'], ['🌉', '进退桥']], [
      ['一个一和一个十', '一个散点表示计数单位“一”。十个一可以捆成一个十，十个十组成一个百。'],
      ['个位、十位、百位', '从右向左，第一位是个位，第二位是十位，第三位是百位。100 中的 1 在百位上，表示 1 个百。'],
      ['比两位数', '十位上的数不同，先比较十位。十位相同，才比较个位。'],
      ['怎样进位和退位', '个位相加满十，就把十个一换成一个十。个位不够减，拆开一个十，再用拆出的十个一来减。']
    ], [
      level('接着数到一百二十', '🔢', 'count_hundred order_120 count_tens', ['count-to-100', 'numbers-to-120', 'counting-tens'],
        '一个一个数，每次多 1。十个十个数，每次多 10。',
        '接着数，每一步加同样多', '从 98 开始数',
        ['比 98 多 1 的数是 99。', '比 99 多 1 的数是 100。', '接着是 101、102。'], '遇到 99 也继续加 1。'),
      level('几个十和几个一', '🎋', 'tens_only place_digit build_number',
        ['groups-of-tens', 'tens-and-ones', 'understanding-2-digit-numbers'],
        '一个一个地数时，计数单位是一。每满十个捆成一捆，就可以用十作计数单位。',
        '两位数 = 几个十 + 几个一', '用小棒摆出 46',
        ['先摆 4 捆，每捆 10 根，合起来 40 根。', '再摆 6 根散棒，一共 46 根。', '4 在十位，6 在个位。'], '4 在十位时表示 4 个十。'),
      level('等号和大小比较', '⚖️', 'equal_sign compare_whole compare_ones',
        ['meaning-of-equal-sign-1', 'comparing_whole_numbers', 'comparing-two-digit-numbers-1'],
        '等号表示左右两边同样多。比两位数时，先比十位，十位相同再比个位。',
        '大口朝大数，一样多写 ＝', '判断 6 = 10 − 5',
        ['左边已经是 6。', '右边 10 − 5 = 5。', '6 比 5 大，所以这个式子不成立。'], '算式可以在等号左边，也可以在右边。'),
      level('口算两位数加法', '➕', 'add_one_or_ten add_without_carry add_carry_steps',
        ['add-within-100--level-1', 'adding-1s-or-10s-to-two-digit-numbers', 'regroup-two-digit-plus-one-digit'],
        '加整十数就添整捆。加一位数先算个位，满十就进一。',
        '10 个一换成 1 个十', '口算 38 + 7',
        ['先算个位，8 + 7 = 15。', '15 个一换成 1 个十和 5 个一。', '原有 3 个十，现在有 4 个十，合起来得 45。'], '个位相加正好等于 10 时，也要进一。'),
      level('口算两位数减法', '➖', 'subtract_one_or_ten subtract_without_borrow subtract_borrow_steps',
        ['subtract-with-in-100-level-1', 'subtracting-1s-or-10s', 'regroup-two-dig-minus-one-dig'],
        '减整十数就去掉整捆。减一位数时，如果个位不够减，可以拆开一捆。',
        '1 个十换成 10 个一', '口算 32 − 5',
        ['个位有 2 个一，不够减 5。', '拆 1 个十，变成 12 个一，12 − 5 = 7。', '还剩 2 个十，合起来是 27。'], '拆开一捆后，十位少 1。'),
      level('数位竹海试炼', '🏆', 'order_120 build_number equal_sign compare_whole add_carry_steps subtract_borrow_steps', [],
        '看数先分清十和一。添上或拿走一些时，想一想需要动散点还是整捆。',
        '十个一可捆成一捆，一个十可拆成十个一', '把 47 添到 50，再验算',
        ['47 有 4 个十和 7 个一，再添 3 个一。', '把 10 个一扎成一捆，就有 5 个十，是 50。', '从 50 拆一捆，拿走 3 个一，得到 4 个十和 7 个一，回到 47。'], '交换整捆和散点时，物品总数没有改变。')
    ]);

  // 第五单元：用轮廓和边角认图形，用纸片拼图。
  var shapes = [
    { name: '长方形', sides: 4, clue: '有 4 个直角，图中有一对长边和一对短边。' },
    { name: '正方形', sides: 4, clue: '有 4 个直角，4 条边一样长。' },
    { name: '三角形', sides: 3, clue: '有 3 条直边和 3 个角。' },
    { name: '圆', sides: 0, clue: '边缘是一条圆圆的曲线，没有直边，也没有角。' },
    { name: '平行四边形', sides: 4, clue: '两组对边分别平行。图中左边和右边向同一个方向倾斜。' }
  ];

  function drawShape(index, x, y, size, angle, fill) {
    var outlines = [
      '<rect x="-30" y="-18" width="60" height="36"/>',
      '<rect x="-23" y="-23" width="46" height="46"/>',
      '<polygon points="0,-27 29,20 -29,20"/>',
      '<circle r="24"/>',
      '<polygon points="-16,-19 34,-19 16,19 -34,19"/>'
    ];
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + (size / 100).toFixed(2) +
      ')" fill="' + fill + '" stroke="#172554" stroke-width="2">' + outlines[index] + '</g>';
  }

  skill('name_shape', '看轮廓认图形', function (h, id) {
    var index = h.int(id, 0, 4);
    var size = h.int(id + '_size', 75, 150);
    var color = h.pick(colors);
    var angle = index === 1 || index === 2 ? h.pick([0, 15, 35, 45]) : 0;
    var names = ['长方形（有长边和短边）', '正方形', '三角形', '圆', '平行四边形（没有直角）'];
    var wrong = h.shuffle(names.filter(function (_, i) { return i !== index; })).slice(0, 3);
    return choice(h, id, '图中是什么图形？', names[index], wrong,
      '沿轮廓看一圈，数数直边和角。',
      shapes[index].clue + '图中是' + shapes[index].name + '。',
      h.svg(drawShape(index, 120, 75, size, angle, color), '观察图形的轮廓及边和角'));
  });

  skill('pick_shape', '在几张纸片中找图形', function (h, id) {
    var order = h.shuffle([0, 1, 2, 3, 4]);
    var target = h.int(id, 0, 2);
    var labels = ['甲', '乙', '丙'];
    var index = order[target];
    var inner = order.slice(0, 3).map(function (kind, i) {
      return drawShape(kind, 50 + i * 100, 59, 100, kind === 1 ? 25 : 0, colors[i]) + label(50 + i * 100, 111, labels[i], 16);
    }).join('');
    return choice(h, id, '哪张纸片是' + shapes[index].name + '？' + (index === 0 ? '找一找有长边和短边的那张。' : '') +
      (index === 4 ? '找有四条直边、没有直角的那张。' : ''), labels[target],
      labels.filter(function (_, i) { return i !== target; }),
      '逐张看，可以转动纸片来看边和角。',
      labels[target] + '这张纸片' + shapes[index].clue + '所以要选' + labels[target] + '。',
      h.svgBox(inner, '从左到右是甲、乙、丙三张纸片', 300, 128));
  });

  skill('compare_shapes', '比较两张纸片的直边数', function (h, id) {
    var a = h.int(id, 0, 4);
    var b = h.int(id + '_other', 0, 4);
    return choice(h, id, '哪张纸片的直边更多？',
      shapes[a].sides === shapes[b].sides ? '一样多' : shapes[a].sides > shapes[b].sides ? '甲' : '乙',
      (shapes[a].sides === shapes[b].sides ? ['甲', '乙'] :
        [shapes[a].sides > shapes[b].sides ? '乙' : '甲', '一样多']),
      '分别数两张纸片的直边，弯弯的边不算直边。',
      '甲是' + shapes[a].name + '，有 ' + shapes[a].sides + ' 条直边。乙是' + shapes[b].name + '，有 ' +
        shapes[b].sides + ' 条直边。' + (shapes[a].sides === shapes[b].sides ? '直边一样多。' :
          (shapes[a].sides > shapes[b].sides ? '甲' : '乙') + '的直边更多。'),
      h.svg(drawShape(a, 60, 68, 100, 0, colors[0]) + drawShape(b, 180, 68, 100, 0, colors[1]) +
        label(60, 126, '甲', 16) + label(180, 126, '乙', 16), '左边是甲纸片，右边是乙纸片'));
  });

  skill('join_squares', '用两个正方形拼图', function (h, id) {
    var size = h.int(id, 65, 135);
    var rotate = h.int(id + '_direction', 0, 1);
    var left = rotate ? 120 : 60;
    var right = rotate ? 120 : 180;
    var top = rotate ? 39 : 75;
    var bottom = rotate ? 111 : 75;
    return choice(h, id, '把两个同样大的正方形' + (rotate ? '上下' : '左右') + '沿整条边拼齐。外框是什么？', '长方形',
      ['正方形', '三角形', '平行四边形（没有直角）'],
      '让整条边贴齐，再沿拼好后的外边走一圈。',
      '两张纸片贴齐后，外框有 4 个直角。拼接的方向让一对边变成原来的两倍，另一对边的长度没变，所以拼成长方形。',
      h.svg(drawShape(1, left, top, size, 0, colors[0]) + drawShape(1, right, bottom, size, 0, colors[1]),
        '两个分开的、同样大的正方形'));
  });

  skill('half_square', '看正方形怎样分开', function (h, id) {
    var size = 56 + 2 * h.int(id, 0, 20);
    var x = 120 - size / 2;
    var y = 75 - size / 2;
    var backward = h.int(id + '_direction', 0, 1);
    var inner = '<rect x="' + x + '" y="' + y + '" width="' + size + '" height="' + size +
      '" fill="#bfdbfe" stroke="#172554" stroke-width="2"/><path d="M' +
      (backward ? x + size : x) + ' ' + y + 'L' + (backward ? x : x + size) + ' ' + (y + size) +
      '" stroke="#172554" stroke-width="2" stroke-dasharray="5 3"/>';
    return choice(h, id, '沿虚线剪开。两块纸片都是什么形状？', '三角形',
      ['正方形', '长方形', '圆'],
      '沿一块纸片的边走一圈。虚线也算这一块的一条边。',
      '每一块都有原正方形的两条边，还有沿虚线剪出的一条边。每块有 3 条边，是三角形。反过来，原样拼回去就是正方形。',
      h.svg(inner, '一张正方形纸片，两个相对的角之间画了虚线'));
  });

  unit('zh-v2-ren-shi-tu-xing', '认识图形', '🔶', '看边和角认图形，再试试用纸片拼图。', '纸形画苑', '图形星廊',
    [['🎨', '轮廓墙'], ['✂️', '纸片坊']], [
      ['看轮廓', '图形转了方向，边和角的特点还在。可以顺着边走一圈来数。'],
      ['三角形和圆', '三角形有三条直边。圆的边缘是圆圆的曲线。'],
      ['长方形、正方形和平行四边形', '长方形和正方形都有四个直角，正方形的四条边一样长。平行四边形的两组对边分别平行，斜着画的那种常见于拼图。'],
      ['沿边拼接', '想把纸片拼得严实，就把要接的边对齐。观察新图形时，看最外面一圈。']
    ], [
      level('看边角认图形', '📐', 'compare_shapes name_shape pick_shape',
        ['compare-shapes', 'naming-shapes', 'naming-shapes-2'],
        '看图形可以先数直边，再看角。转动纸片，边和角的特点不会变。',
        '三角形有 3 条直边，正方形有 4 条等长的边和 4 个直角', '认出转过的正方形',
        ['沿着轮廓数一圈，有 4 条直边。', '四条边一样长，四个角都是直角。', '纸片斜着摆也还是正方形。'], '光看四条边还不够，要看边长和角。'),
      level('剪一剪拼一拼', '✂️', 'join_squares half_square', ['compose-shapes'],
        '纸片沿一整条边贴好，可以拼成新的图形。要认新图形，就看拼完后最外面的一圈。',
        '两块同样大的正方形沿整边相拼，可以拼成长方形', '把两张正方形向右拼',
        ['让第一张的右边贴紧第二张的左边。', '上边和下边各由两条同样长的边接起来。', '新的外框有四个直角，两条长边和两条短边。'], '贴在里面的接缝不算外边。'),
      level('纸片工坊试炼', '🏆', 'name_shape pick_shape compare_shapes join_squares half_square', [],
        '认图先观察边和角。拼图时把边对齐，剪图时把新剪出的边也数进去。',
        '拼图数外边，剪图数每一块的边', '把正方形剪成两块',
        ['找出正方形相对的两个角。', '从一个角沿直线剪到另一个角。', '每块有两条原来的边和一条新边，都是三角形。'], '剪完要分别数每一块的边。')
    ]);

  // 第六单元：用文字标注面值，不使用真实钱币图案。
  function moneyCards(h, cards) {
    var width = 98 * cards.length + 12;
    var inner = cards.map(function (card, i) {
      var x = 12 + 98 * i;
      return '<rect x="' + x + '" y="15" width="86" height="55" rx="8" fill="#eff6ff" stroke="#64748b"/>' +
        label(x + 43, 39, card[0], 16) + label(x + 43, 59, card[1], 13);
    }).join('');
    return h.svgBox(inner, cards.map(function (card) { return card.join('，'); }).join('。'), width, 85);
  }

  skill('yuan_jiao', '元换成角', function (h, id) {
    var n = h.int(id, 1, 20);
    return number(h, id, n + ' 元可以换几张 1 角纸币？', 10 * n,
      '每 1 元可以换 10 张 1 角，按十个十个地数。',
      '1 元 = 10 角。' + n + ' 元就是 ' + n + ' 个十角，合计 ' + (10 * n) + ' 角。每张 1 角，所以要 ' +
        (10 * n) + ' 张。',
      moneyCards(h, [[n + ' 元', '要换的钱'], ['1 角', '每张']]), '张');
  });

  skill('jiao_fen', '角换成分', function (h, id) {
    var n = h.int(id, 1, 20);
    return number(h, id, n + ' 角等于几分？', n * 10,
      '1 角里有 10 分。数一数有几个十。',
      n + ' 角是 ' + n + ' 个 10 分。一共是 ' + (n * 10) + ' 分。',
      moneyCards(h, [[n + ' 角', '原有'], ['？分', '换成分']]), '分');
  });

  skill('mixed_money', '把元和角合写成元', function (h, id) {
    var yuan = h.int(id, 1, 9);
    var jiao = h.int(id + '_jiao', 1, 9);
    var answer = (yuan + jiao / 10).toFixed(1);
    return number(h, id, yuan + ' 枚 1 元硬币和 ' + jiao + ' 张 1 角纸币，一共几元？', answer,
      '用元作单位，整元写在小数点前，角的数写在小数点后。',
      yuan + ' 枚 1 元硬币合 ' + yuan + ' 元，' + jiao + ' 张 1 角纸币合 ' + jiao +
        ' 角。' + jiao + ' 角写成 ' + (jiao / 10).toFixed(1) + ' 元，合起来是 ' + answer + ' 元。',
      moneyCards(h, [['1 元硬币', yuan + ' 枚'], ['1 角纸币', jiao + ' 张']]), '元');
  });

  skill('face_total', '按面值数角', function (h, id) {
    var fives = h.int(id, 1, 5);
    var singles = h.int(id + '_singles', 1, 9);
    return number(h, id, fives + ' 张 5 角纸币和 ' + singles + ' 张 1 角纸币，一共几角？', fives * 5 + singles,
      '5 角纸币要五角五角地数，最后再数 1 角纸币。',
      '先数 ' + fives + ' 个 5 角，得到 ' + fives * 5 + ' 角。再加 ' + singles +
        ' 个 1 角，一共 ' + (fives * 5 + singles) + ' 角。',
      moneyCards(h, [['5 角纸币', fives + ' 张'], ['1 角纸币', singles + ' 张']]), '角');
  });

  skill('shop_total', '购物求总价', function (h, id) {
    var yuan = h.int(id, 1, 9);
    var jiao = h.int(id + '_jiao', 1, 9);
    var items = h.pick([['铅笔', '橡皮'], ['练习本', '贴纸'], ['信封', '标签']]);
    var answer = (yuan + jiao / 10).toFixed(1);
    return number(h, id, items[0] + ' ' + yuan + ' 元，' + items[1] + ' ' + jiao + ' 角。一共几元？', answer,
      '一件是整元，另一件不到一元。把两件的价钱合起来。',
      '先把 ' + jiao + ' 角写成 ' + (jiao / 10).toFixed(1) + ' 元。再和 ' + yuan + ' 元合起来，共 ' + answer + ' 元。',
      moneyCards(h, [[items[0], yuan + ' 元'], [items[1], jiao + ' 角']]), '元');
  });

  skill('shop_change', '购物求找零', function (h, id) {
    var yuan = h.pick([1, 2, 5, 10]);
    var price = h.int(id, 1, 9);
    var answer = 10 * yuan - price;
    return number(h, id, '一块橡皮 ' + price + ' 角，付了 ' + yuan + ' 元。应找回几角？', answer,
      '先把付的钱换成角，再减去价格。',
      yuan + ' 元 = ' + 10 * yuan + ' 角。找回的钱是 ' + 10 * yuan + ' − ' + price + ' = ' + answer + ' 角。',
      moneyCards(h, [[yuan + ' 元', '付出的钱'], [price + ' 角', '橡皮价格']]), '角');
  });

  unit('zh-v2-ren-shi-huo-bi', '认识货币', '🪙', '认识人民币的元、角和分，练习换钱与购物。', '零钱街市', '钱币星站',
    [['🧺', '购物摊'], ['🏪', '换钱铺']], [
      ['元、角和分', '元、角、分是人民币的单位。用同一个单位说钱数，才容易比较。'],
      ['换成较小单位', '1 元可以换 10 角，1 角可以换 10 分。换完以后，钱的总值一样。'],
      ['几元几角', '1 元 5 角写成 1.5 元。小数点前的 1 表示 1 元，小数点后的 5 表示 5 角。'],
      ['买东西和找零', '买了两件，就把两件的价钱相加。找零时，先把钱数换成同一个单位，再用付的钱减价格。']
    ], [
      level('元角分换一换', '🪙', 'yuan_jiao jiao_fen', [],
        '元、角、分可以表示同一笔钱。用较小的单位表示时，要用更多个小单位。',
        '1 元 = 10 角，1 角 = 10 分', '把 2 元换成角',
        ['1 元可以换 10 个 1 角。', '另一个 1 元也换 10 个 1 角。', '10 + 10 = 20，所以 2 元 = 20 角。'], '答题时看清问的是角、分，还是纸币的张数。'),
      level('看面值数钱', '💰', 'mixed_money face_total', [],
        '数钱要看每张纸币或每枚硬币值多少。把这些面值合起来，才是这笔钱的总值。',
        '面值相加求总钱数，1 元 5 角 = 1.5 元', '1 枚 1 元硬币和 1 张 5 角纸币',
        ['1 枚 1 元硬币值 1 元。', '1 张 5 角纸币值 5 角。', '合起来是 1 元 5 角，写成 1.5 元。'], '有几张和有几角要分开看。'),
      level('算总价和找零', '🧺', 'shop_total shop_change', [],
        '把几件商品的价格加起来，就知道要付多少钱。付得多一些时，商家要找回多付的钱。',
        '找回的钱 = 付的钱 − 商品价格', '用 2 元买 7 角的橡皮',
        ['付了 2 元，把它换成 20 角。', '橡皮要 7 角，从 20 角里减 7 角。', '20 − 7 = 13，所以找回 13 角。'], '做减法前，两个钱数先用同一个单位。'),
      level('零钱街市试炼', '🏆', 'yuan_jiao jiao_fen mixed_money face_total shop_total shop_change', [],
        '先看每个钱数的单位。计算完再按题目要求，用元、角或分写出答案。',
        '总价用加法，找零用减法', '买铅笔和橡皮',
        ['铅笔 2 元，橡皮 6 角。', '2 元 = 20 角，总价是 20 + 6 = 26 角。', '付 5 元就是付 50 角，找回 50 − 26 = 24 角。'], '算出的 24 角可以写成 2.4 元，但题目问角时就填 24。')
    ]);

  global.MathContent.register('g1', {
    id: 'g1', slug: 'zh-grade-1', title: '一年级', order: 1,
    khanRef: '可汗中文版 · 一年级', khanUrl: 'https://zh.khanacademy.org/math/zh-grade-1',
    realm: { ascend: '童数仙境', galaxy: '童数星域' },
    units: units, skills: skills
  });
})(window);
