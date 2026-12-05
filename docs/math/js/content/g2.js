/* 数学冒险课程内容：二年级。对应可汗学院中文版 10 个单元、80 个练习。 */
(function (global) {
  'use strict';

  var skills = {};
  var units = [];

  function skill(name, title, make) {
    var id = 'g2_' + name;
    skills[id] = { title: title, make: function (h) { return make(h, id); } };
  }

  function options(hint, why, visual) {
    return { hint: hint, explanationHtml: why, visualHtml: visual || '' };
  }

  function fill(h, id, prompt, answer, hint, why, unit, visual) {
    var opts = options(hint, why, visual);
    opts.numericValue = answer;
    opts.unit = unit || '';
    return h.keypad(id, prompt, answer, opts);
  }

  function choose(h, id, prompt, answer, wrong, hint, why, visual) {
    var opts = options(hint, why, visual);
    opts.optionLimit = wrong.length + 1;
    return h.choice(id, prompt, answer, wrong, opts);
  }

  function steps(h, id, prompt, ordered, wrong, hint, why) {
    var chips = ordered.concat(wrong).map(function (label, i) {
      return { id: 'p' + i, labelHtml: h.fmt(label) };
    });
    var q = h.steps(id, prompt, chips, ordered.map(function (_, i) { return 'p' + i; }), why);
    q.hint = hint;
    return q;
  }

  function level(title, names, khan, intro, rule, example, exampleSteps, tip) {
    return {
      title: title, khan: khan,
      skills: names.split(' ').map(function (name) { return 'g2_' + name; }),
      lesson: { intro: intro, formulaHtml: rule, exampleTitle: example, exampleSteps: exampleSteps, tip: tip }
    };
  }

  function unit(slug, title, icon, subtitle, ascend, galaxy, landmarks, guidebook, levels) {
    var id = 'g2_u' + (units.length + 1);
    levels.forEach(function (item, i) {
      item.isBoss = i === levels.length - 1;
      item.id = id + (item.isBoss ? '_boss' : '_l' + (i + 1));
      item.icon = item.isBoss ? '🏆' : icon;
    });
    units.push({
      id: id, khan: 'xbc84a0ecd1012b5c:' + slug, title: title, icon: icon, subtitle: subtitle,
      realm: { ascend: ascend, galaxy: galaxy },
      landmarks: landmarks.map(function (entry) { return { ico: entry[0], text: entry[1] }; }),
      guidebook: guidebook.map(function (entry) { return { title: entry[0], body: entry[1] }; }),
      levels: levels
    });
  }

  function label(x, y, value, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="#172554" font-size="' +
      (size || 12) + '">' + value + '</text>';
  }

  function line(x1, y1, x2, y2, color, width) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
      '" stroke="' + color + '" stroke-width="' + (width || 2) + '" stroke-linecap="round"/>';
  }

  function rect(x, y, width, height, color) {
    return '<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" fill="' + color + '"/>';
  }

  function dots(rows, cols, x, y, dx, dy, color) {
    var svg = '', r, c;
    for (r = 0; r < rows; r++) {
      for (c = 0; c < cols; c++) {
        svg += '<circle cx="' + (x + c * dx) + '" cy="' + (y + r * dy) + '" r="4" fill="' + color + '"/>';
      }
    }
    return svg;
  }

  // 长度单位
  function strips(h, lengths, divisions) {
    var colors = ['#2563eb', '#b45309', '#047857'];
    var svg = line(66, 22, 66, 132, '#94a3b8', 1);
    lengths.forEach(function (entry, i) {
      var y = 39 + i * 34;
      svg += label(38, y + 4, entry[0]);
      svg += rect(66, y - 7, 13 * entry[1], 14, colors[i]);
      if (divisions) {
        for (var j = 1; j < entry[1]; j++) {
          svg += line(66 + 13 * j, y - 7, 66 + 13 * j, y + 7, '#fff', 1);
        }
      }
    });
    return h.svg(svg, divisions ? '两次用同样长的小棒首尾相接地量。' : '各物体左端对齐。');
  }

  function ruler(h, start, end) {
    var svg = rect(15, 78, 210, 49, '#fde68a');
    for (var i = 0; i <= 10; i++) {
      var x = 20 + 20 * i;
      svg += line(x, 78, x, 92, '#334155', 1) + label(x, 110, i);
    }
    svg += label(40, 140, '厘米') + rect(20 + 20 * start, 44, 20 * (end - start), 11, '#2563eb');
    svg += line(20 + 20 * start, 54, 20 + 20 * start, 78, '#2563eb', 1);
    svg += line(20 + 20 * end, 54, 20 + 20 * end, 78, '#2563eb', 1);
    return h.svg(svg, '蓝纸条两端对着尺子的 ' + start + ' 和 ' + end + ' 刻度。');
  }

  skill('more_dots', '比较两排的数量', function (h, id) {
    var a = h.int(id, 2, 10);
    var b = a + h.pick([-1, 1]);
    var visual = h.svg(label(32, 49, '上排') + label(32, 96, '下排') +
      dots(1, a, 64, 45, 15, 0, '#2563eb') + dots(1, b, 64, 92, 15, 0, '#047857'),
      '上排 ' + a + ' 颗珠子，下排 ' + b + ' 颗珠子。');
    return choose(h, id, '哪一排的珠子更多？', a > b ? '上排' : '下排', [a > b ? '下排' : '上排', '一样多'],
      '从左边开始，两排珠子一颗对一颗。', '上排有 ' + a + ' 颗，下排有 ' + b + ' 颗。' +
      (a > b ? '上排' : '下排') + '配完还剩 1 颗，所以这一排更多。', visual);
  });

  skill('compare_length', '看图比长短', function (h, id) {
    var a = h.int(id, 2, 9), b = a + h.pick([-1, 1, 2]);
    return choose(h, id, '两根纸条左端齐平。哪根更长？', a > b ? '蓝纸条' : '橙纸条',
      [a > b ? '橙纸条' : '蓝纸条', '一样长'], '看哪根纸条的右端伸得更远。',
      '两根从同一条线起量。' + (a > b ? '蓝纸条' : '橙纸条') + '的右端伸得更远，所以它更长。',
      strips(h, [['蓝纸条', a], ['橙纸条', b]]));
  });

  skill('length_order', '给文具按长短排序', function (h, id) {
    var start = h.int(id, 1, 6), gap = h.int(id + 'gap', 1, 3);
    var names = h.shuffle(['铅笔', '小棒', '绳子']);
    var lengths = [[names[0], start], [names[1], start + gap], [names[2], start + 2 * gap]];
    return h.sort(id, '把这三样物品从短到长排列。', names,
      options('沿着左边的竖线看起点，再比右端的位置。',
        names[0] + '的右端最近，' + names[2] + '的右端最远。顺序是' + names.join('、') + '。',
        strips(h, h.shuffle(lengths))));
  });

  skill('same_stick', '借小棒比较长度', function (h, id) {
    var a = h.int(id, 3, 8), diff = h.int(id + 'd', 1, 4);
    var b = a + (h.pick([true, false]) ? diff : -Math.min(diff, a - 1));
    return choose(h, id, '桌边和书架边不能搬到一起。用同样长的小棒量，哪条边更长？',
      a > b ? '桌边' : '书架边', [a > b ? '书架边' : '桌边', '一样长'],
      '两次用的小棒一样长，可以直接比较用了几根。', '桌边长 ' + a + ' 根小棒，书架边长 ' + b +
      ' 根小棒。每根小棒一样长，' + (a > b ? '桌边' : '书架边') + '用得更多，所以更长。',
      strips(h, [['桌边', a], ['书架边', b]], true));
  });

  skill('ruler_zero', '从零刻度量长度', function (h, id) {
    var end = h.int(id, 1, 10);
    var object = h.pick(['蓝纸条', '书签', '纸带']);
    return fill(h, id, '图里的' + object + '从 0 刻度开始，长多少厘米？', end,
      '从 0 开始数相邻刻度之间的格。', '每一格长 1 厘米，从 0 到 ' + end +
      ' 有 ' + end + ' 格，所以长 ' + end + ' 厘米。', '厘米', ruler(h, 0, end));
  });

  skill('ruler_offset', '从非零刻度量长度', function (h, id) {
    var start = h.int(id, 1, 5), length = h.int(id + 'l', 1, 5), end = start + length;
    return fill(h, id, '蓝纸条长多少厘米？', length, '左端没有对准 0，要减去左端的刻度。',
      '左端在 ' + start + '，右端在 ' + end + '。两端相隔 ' + end + ' − ' + start + ' = ' +
      length + ' 格，每格 1 厘米。', '厘米', ruler(h, start, end));
  });

  skill('length_estimate', '估计物品的长度', function (h, id) {
    var item = h.pick([['普通铅笔', 18, '厘米'], ['教室门的高度', 2, '米'], ['橡皮的长度', 4, '厘米'],
      ['操场直道', 60, '米'], ['语文课本的长边', 26, '厘米'], ['一张单人床的长度', 2, '米'],
      ['手掌的宽度', 7, '厘米'], ['教室黑板的宽度', 4, '米'], ['回形针的长度', 3, '厘米'],
      ['一层楼的高度', 3, '米'], ['饭勺的长度', 15, '厘米'], ['篮球架篮圈的高度', 3, '米'],
      ['牙刷的长度', 17, '厘米'], ['校车的长度', 8, '米'], ['粉笔的长度', 8, '厘米'],
      ['教室的长度', 8, '米'], ['小学生的一拃', 13, '厘米'], ['学校旗杆的高度', 10, '米']]);
    var other = item[2] === '米' ? '厘米' : '米';
    return choose(h, id, item[0] + '大约是 ' + item[1] + '（ ）。选合适的单位。', item[2], [other],
      '想一想，1 厘米大约是一小格，1 米有 100 个这样的小格。',
      item[0] + '约为 ' + item[1] + ' ' + item[2] + '。' +
        (item[2] === '米' ? '换成厘米时，数值要比 ' + item[1] + ' 大得多。' : '用米表示同一长度时，数值会小得多。'));
  });

  skill('meters', '米换算成厘米', function (h, id) {
    var m = h.int(id, 1, 7), cm = h.int(id + 'cm', 1, 25);
    return fill(h, id, '绳子长 ' + m + ' 米 ' + cm + ' 厘米，合多少厘米？', 100 * m + cm,
      '先把整米都换成厘米，再加上剩下的厘米。',
      '每米有 100 厘米。' + m + ' 米是 ' + (100 * m) + ' 厘米，再加 ' + cm + ' 厘米，合 ' +
      (100 * m + cm) + ' 厘米。', '厘米');
  });

  unit('zh-v2-chang-du-dan-wei', '长度单位', '📏', '比一比，量一量，认识厘米和米。', '量尺竹径', '刻度星湾',
    [['🎋', '小棒桥'], ['🧵', '绳尺台']], [
      ['齐头比长短', '把两样东西的一端对齐，再看另一端。伸出去更远的那样更长。'],
      ['用同样的单位量', '可以用同样长的小棒量两样东西。小棒要首尾相接，不能重叠或留空。'],
      ['尺子读两端', '尺上相邻的整厘米刻度之间是 1 厘米。起点如果不在 0，就用右端刻度减左端刻度。'],
      ['厘米和米', '1 米等于 100 厘米。量橡皮常用厘米，量教室的长常用米。']
    ], [
      level('比一比排一排', 'more_dots compare_length length_order', ['which-has-more-', 'order-by-length'],
        '排成一排的物品可以一一对应。比长短时先对齐一端，再看另一端。', '起点相同，伸得更远的更长。',
        '小棒和铅笔比长短', ['把小棒和铅笔的左端对齐。', '看见铅笔右端伸得更远。', '所以铅笔比小棒长。'], '两端都不齐时，不能只看谁的右端更远。'),
      level('用小棒和尺量', 'same_stick ruler_zero ruler_offset', ['indirect-measurement', 'measuring-lengths-1'],
        '用小棒和用尺都在数相同长度的小段。尺上的数字告诉我们从 0 数了几格。', '长度 = 右端刻度 − 左端刻度',
        '纸带从刻度 2 到刻度 7', ['读到左端是 2。', '读到右端是 7。', '7 − 2 = 5，纸带长 5 厘米。'], '数的是两刻度之间的格，别把 2 和 7 两个刻度都算一格。'),
      level('选对长度单位', 'length_estimate meters', ['measuring-lengths-2', 'estimating-lengths'],
        '一米比一厘米长得多。量小物品和量大场地时，常用不同的单位。', '1 米 = 100 厘米',
        '2 米 30 厘米合多少厘米', ['2 米里有两个 100 厘米。', '合起来是 200 厘米。', '再加 30 厘米，得到 230 厘米。'], '先化成同一种单位，再把数相加。'),
      level('长度测量挑战', 'compare_length length_order same_stick ruler_offset length_estimate meters', [],
        '先看题目是要比较、测量，还是估计。比较要统一标准，测量要读清起点和终点。', '统一单位再比较。',
        '1 米的彩带和 85 厘米的彩带', ['把 1 米换成 100 厘米。', '100 大于 85。', '所以 1 米的彩带长。'], '不要直接拿 1 和 85 比。')
    ]);

  // 100 以内的加减法
  function jumpAxis(h, values, marks, jumps, caption) {
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    var svg = line(16, 81, 224, 81, '#334155') + '<path d="M217 76l7 5-7 5" fill="none" stroke="#334155" stroke-width="2"/>';
    function x(value) { return Math.round(30 + 180 * (value - min) / (max - min)); }
    values.forEach(function (v, i) {
      var px = x(v);
      svg += line(px, 76, px, 87, '#334155', 1) + label(px, 107, marks[i], 11);
      if (i < jumps.length) {
        var to = x(values[i + 1]);
        var mid = Math.round((px + to) / 2);
        var tail = mid + (to > px ? -6 : 6);
        svg += '<path d="M' + px + ' 70V51H' + to + 'v19M' + tail + ' 47L' +
          mid + ' 51L' + tail + ' 55" fill="none" stroke="#2563eb" stroke-width="2"/>';
        svg += label(mid, 43, jumps[i], 11);
      }
    });
    return h.svg(svg, caption);
  }

  skill('carry_add', '笔算进位加', function (h, id) {
    var a = h.int(id, 2, 5), b = h.int(id + 'b', 1, 8 - a);
    var c = h.int(id + 'c', 3, 9), d = h.int(id + 'd', 10 - c, 9);
    var x = 10 * a + c, y = 10 * b + d;
    return fill(h, id, '列竖式算 ' + x + ' + ' + y + '。', x + y,
      '相同数位对齐。从个位加起，满十向十位进一。',
      '个位 ' + c + ' + ' + d + ' = ' + (c + d) + '，写 ' + (c + d - 10) + '，向十位进 1。十位 ' +
      a + ' + ' + b + ' + 1 = ' + (a + b + 1) + '，和是 ' + (x + y) + '。');
  });

  skill('split_add', '拆成整十和几', function (h, id) {
    var a = h.int(id, 15, 56), t = h.int(id + 't', 1, 3), u = h.int(id + 'u', 1, 9);
    var b = 10 * t + u, expr = a + ' + ' + b, mid = a + 10 * t;
    return steps(h, id, '用拆数法算 ' + expr + '，按顺序选等号右边的式子。',
      [a + ' + ' + (10 * t) + ' + ' + u, mid + ' + ' + u, String(a + b)], [a + ' + ' + t + ' + ' + u],
      '先把第二个加数拆成整十和几，再加整十。',
      b + ' 里有 ' + t + ' 个十和 ' + u + ' 个一。' + expr + ' = ' + a + ' + ' + (10 * t) +
      ' + ' + u + ' = ' + mid + ' + ' + u + ' = ' + (a + b) + '。');
  });

  skill('next_ten', '先凑到下一个整十', function (h, id) {
    var a = 10 * h.int(id, 2, 6) + h.int(id + 'u', 1, 9), need = 10 - a % 10;
    var b = need + h.int(id + 'extra', 1, 9);
    return choose(h, id, '算 ' + a + ' + ' + b + '，先从 ' + b + ' 中拿出几，能把 ' + a + ' 凑成下一个整十？',
      need + ' 个一', [a % 10 === need ? '0 个一' : a % 10 + ' 个一', (need + 1) + ' 个一'],
      '先看第一个加数的个位离 10 还差几。',
      a + ' 的个位是 ' + (a % 10) + '，再加 ' + need + ' 就是 ' + (a + need) + '。剩下 ' + (b - need) +
      '，再加上它得到 ' + (a + b) + '。');
  });

  skill('make_hundred', '凑成一百', function (h, id) {
    var a = h.int(id, 21, 89), next = a + (10 - a % 10) % 10;
    return fill(h, id, a + ' 加多少等于 100？', 100 - a,
      '可以先到下一个整十（已经是整十就直接出发），再到 100。',
      '先加 ' + (next - a) + ' 到 ' + next + '，再加 ' + (100 - next) + ' 到 100。一共加 ' + (100 - a) + '。');
  });

  skill('near_hundred', '先凑一百再减去多加的', function (h, id) {
    var missing = h.int(id, 2, 9), a = 100 - missing, back = h.int(id + 'b', 1, missing - 1);
    var b = missing - back;
    return choose(h, id, '算 ' + a + ' + ' + b + '。把加 ' + b + ' 临时看成加 ' + missing + '，接着怎样算？',
      '100 − ' + back, ['100 + ' + back, '100 − ' + missing],
      '临时多加了几个，就要拿走几个。', a + ' + ' + missing + ' = 100。这一步多加了 ' + missing + ' − ' +
      b + ' = ' + back + '，所以要用 100 − ' + back + '，得到 ' + (a + b) + '。');
  });

  skill('add_strategy', '选整十加法策略', function (h, id) {
    var a = h.int(id, 12, 46), b = 10 * h.int(id + 'b', 1, 4) - 1;
    return choose(h, id, '算 ' + a + ' + ' + b + '。把 ' + b + ' 换成大 1 的整十后，哪种算法正确？',
      a + ' + ' + (b + 1) + ' − 1', [a + ' + ' + (b + 1) + ' + 1', a + ' − ' + (b + 1) + ' + 1'],
      '你加的整十比原来多了 1。', '先加 ' + (b + 1) + ' 比加 ' + b + ' 多加了 1，所以再减 1，得 ' + (a + b) + '。');
  });

  skill('axis_add_sub', '在数轴上加减', function (h, id) {
    var start = h.int(id, 31, 67), tens = 10, ones = h.int(id + 'u', 4, 9);
    var sign = h.pick([-1, 1]), mid = start + sign * tens, end = mid + sign * ones;
    var op = sign === 1 ? '+' : '−';
    return fill(h, id, '沿箭头跳两次，问号处是几？', end,
      '往右跳就加，往左跳就减。每次看箭头上写了几。',
      '从 ' + start + ' 出发，先 ' + op + ' 10 到 ' + mid + '，再 ' + op + ' ' + ones + ' 到 ' + end + '。',
      '', jumpAxis(h, [start, mid, end], [start, mid, '?'], [op + ' 10', op + ' ' + ones],
        '从 ' + start + ' 出发，依次 ' + op + ' 10、' + op + ' ' + ones + '。'));
  });

  skill('subtract_plain', '笔算不退位减', function (h, id) {
    var a = h.int(id, 3, 9), b = h.int(id + 'b', 1, a - 1);
    var c = h.int(id + 'c', 1, 9), d = h.int(id + 'd', 0, c);
    var x = a * 10 + c, y = b * 10 + d;
    return fill(h, id, '列竖式算 ' + x + ' − ' + y + '。', x - y,
      '个位够减，直接各减各的。',
      '个位 ' + c + ' − ' + d + ' = ' + (c - d) + '，十位 ' + a + ' − ' + b + ' = ' + (a - b) +
      '。差是 ' + (x - y) + '。');
  });

  skill('subtract_borrow', '笔算退位减', function (h, id) {
    var a = h.int(id, 3, 9), b = h.int(id + 'b', 1, a - 1);
    var c = h.int(id + 'c', 0, 7), d = h.int(id + 'd', c + 1, 9);
    var x = a * 10 + c, y = b * 10 + d;
    return fill(h, id, '列竖式算 ' + x + ' − ' + y + '。', x - y,
      '个位不够减。把 1 个十拆成 10 个一。',
      '个位 ' + c + ' 不够减 ' + d + '，借来 10 后，' + (10 + c) + ' − ' + d + ' = ' + (10 + c - d) +
      '。十位只剩 ' + (a - 1) + '，减去 ' + b + ' 得 ' + (a - 1 - b) + '。差是 ' + (x - y) + '。');
  });

  skill('missing_add_sub', '求算式里的未知数', function (h, id) {
    var a = h.int(id, 15, 45), b = h.int(id + 'b', 11, 34), n = a + b;
    if (h.pick([true, false])) {
      return fill(h, id, a + ' + □ = ' + n + '。□ 里是几？', b, '从总数中减去已经知道的一部分。',
        n + ' 是两部分合起来的数。去掉 ' + a + '，另一部分就是 ' + n + ' − ' + a + ' = ' + b + '。');
    }
    return fill(h, id, '□ − ' + b + ' = ' + a + '。□ 里是几？', n, '把减掉的那部分还回去。',
      '减去 ' + b + ' 后剩 ' + a + '。减之前有 ' + a + ' + ' + b + ' = ' + n + '。');
  });

  skill('axis_story', '看路线求剩下的路', function (h, id) {
    var a = h.int(id, 20, 45), b = h.int(id + 'b', 15, 46), total = a + b;
    return fill(h, id, '跑道长 ' + total + ' 米。小青跑了 ' + a + ' 米，还要跑多少米？', b,
      '找从已经跑到的位置到终点的那一段。', '全长 ' + total + ' 米减去已跑的 ' + a + ' 米，还剩 ' +
      total + ' − ' + a + ' = ' + b + ' 米。', '米',
      jumpAxis(h, [0, a, total], [0, a, total], [a + ' 米', '? 米'], '从 0 到 ' + a + ' 米是已跑路程。'));
  });

  skill('story_add', '两个部分合起来', function (h, id) {
    var a = h.int(id, 17, 45), b = h.int(id + 'b', 16, 44);
    return fill(h, id, '盒里有 ' + a + ' 支红笔、' + b + ' 支蓝笔。一共有多少支笔？', a + b,
      '红笔是一部分，蓝笔是另一部分。', '把两部分合在一起，用 ' + a + ' + ' + b + '，得到 ' + (a + b) + ' 支。', '支');
  });

  skill('story_sub', '从总数中减一部分', function (h, id) {
    var a = h.int(id, 40, 89), b = h.int(id + 'b', 12, 37);
    return fill(h, id, '书架有 ' + a + ' 本书，借走 ' + b + ' 本。还剩几本？', a - b,
      '借走后，书架上的书变少了。', '从原来的 ' + a + ' 本中减掉借走的 ' + b + ' 本，还剩 ' + (a - b) + ' 本。', '本');
  });

  skill('story_add_twice', '分三次收集', function (h, id) {
    var a = h.int(id, 12, 29), b = h.int(id + 'b', 11, 32), c = h.int(id + 'c', 11, 32);
    return fill(h, id, '小队三天分别捡了 ' + a + '、' + b + '、' + c + ' 片树叶。一共捡了几片？', a + b + c,
      '先合并前两天，再加第三天。', '前两天一共 ' + a + ' + ' + b + ' = ' + (a + b) + ' 片，再加 ' + c +
      ' 片是 ' + (a + b + c) + ' 片。', '片');
  });

  skill('story_sub_twice', '先后用掉两次', function (h, id) {
    var a = h.int(id, 60, 99), b = h.int(id + 'b', 12, 28), c = h.int(id + 'c', 11, 27);
    return fill(h, id, '有 ' + a + ' 张彩纸。上午用了 ' + b + ' 张，下午用了 ' + c + ' 张。还剩几张？', a - b - c,
      '从原有张数里，先减上午用掉的，再减下午用掉的。', '上午还剩 ' + a + ' − ' + b + ' = ' + (a - b) +
      ' 张。下午再用 ' + c + ' 张，还剩 ' + (a - b - c) + ' 张。', '张');
  });

  skill('length_story', '比高度', function (h, id) {
    var a = h.int(id, 42, 76), b = h.int(id + 'b', 2, 13);
    var taller = h.pick([true, false]), who = taller ? '高' : '矮', answer = taller ? a + b : a - b;
    return fill(h, id, '甲树苗高 ' + a + ' 厘米。乙树苗比甲树苗' + who + ' ' + b + ' 厘米。乙树苗高多少厘米？', answer,
      '先判断小羽的身高应该比 ' + a + ' 大还是小。', '乙树苗比甲树苗' + who + '，用 ' + a +
      (taller ? ' + ' : ' − ') + b + ' 得 ' + answer + ' 厘米。', '厘米');
  });

  unit('zh-v2-100-yi-nei-de-jia-fa-he-jian-fa-er', '百以内加减法（二）', '🧮', '学会进位、退位和灵活的加减方法。', '筹算书院', '进退星台',
    [['📚', '十位阁'], ['🪜', '数轴梯']], [
      ['进位加', '列竖式时相同数位要对齐。个位满十，就向十位进一。'],
      ['退位减', '个位不够减，就从十位借一个十。十位借出一以后，要少算一个十。'],
      ['拆数和凑整', '把两位数拆成整十和几，可以分两次加。凑整时多加了几，最后就要减去几。'],
      ['读懂数量关系', '求一共有多少，常把几个部分合起来。求还剩多少，从原有数量里减去用掉的部分。']
    ], [
      level('进位加与拆数', 'carry_add split_add', ['addition_3', 'breaking-apart-two-digit-addition-problems'],
        '加法可以从个位和十位分别算。把第二个加数拆开，也能先加十再加一。', '10 个一 = 1 个十',
        '算 35 + 27', ['27 可以拆成 20 和 7。', '35 + 20 = 55。', '55 + 7 = 62，最后一步个位满十进一。'], '个位写下 2 以后，十位还要加进来的 1。'),
      level('凑整十和一百', 'next_ten make_hundred near_hundred add_strategy', ['making-100', 'making-100-level-2', 'select-strategies-for-adding-within-100'],
        '加到整十或一百后，接下来的计数更容易。遇到接近整十的加数，也可以先加整十再修正。', '多加几，减回几。',
        '算 46 + 29', ['29 比 30 少 1。', '先算 46 + 30 = 76。', '减回多加的 1，得 75。'], '把小的加数换大之后，最后要减。'),
      level('数轴与不退位减', 'axis_add_sub subtract_plain', ['add-sub-within-100-w-num-line', 'subtract-within-100-level-2'],
        '在数轴上，向右表示加，向左表示减。减两位数也可以先减整十，再减几个一。', '67 − 24 = 67 − 20 − 4',
        '从 67 向左跳', ['24 拆成 20 和 4。', '先向左跳 20，来到 47。', '再向左跳 4，来到 43。'], '相邻的落点要接着数，第二跳不要回到起点。'),
      level('退位和找未知数', 'subtract_borrow missing_add_sub', ['subtraction_3', 'find-the-missing-number-add-sub-within-100'],
        '个位不够减，就把一个十拆成十个一。加和减可以互相检查。', '原有数 = 减掉的数 + 剩下的数',
        '算 54 − 28', ['4 不够减 8，从十位借一个十。', '14 − 8 = 6，十位剩 4 个十，4 − 2 = 2。', '得 26，用 26 + 28 = 54 检查。'], '借出一个十以后，别忘了把十位减 1。'),
      level('一步加减应用', 'axis_story story_add story_sub length_story',
        ['adding-and-subtracting-on-the-number-line-word-problems', 'addition-and-subtraction-word-problems-within-100--level-1',
          'addition-and-subtraction-word-problems-within-100--level-2', 'length-word-problems'],
        '把部分合起来可以用加法。已知总数和一个部分，可以用减法找另一个部分。', '总数 − 一个部分 = 另一个部分',
        '80 米还差多少', ['跑道长 80 米。', '已经跑了 56 米，要求剩下的一段。', '80 − 56 = 24，还要跑 24 米。'], '问剩下多少，要用全长减已跑的路。'),
      level('两步加减应用', 'story_add_twice story_sub_twice',
        ['addition-and-subtraction-word-problems-within-100--level-3', 'addition-and-subtraction-word-problems-within-100--level-4'],
        '有三个部分时，可以分两次合起来。先后拿走两次，也可以逐次计算还剩多少。', '原有 − 第一次用掉 − 第二次用掉 = 最后剩下',
        '两次借走图书', ['原来有 72 本，上午借走 18 本。', '上午剩 72 − 18 = 54 本。', '下午借走 16 本，还剩 54 − 16 = 38 本。'], '第二步要从第一步的剩余量接着减。'),
      level('百以内加减挑战', 'carry_add add_strategy axis_add_sub subtract_borrow story_sub_twice length_story', [],
        '读清已知量和所求量，再选心算、笔算或画图。算完要想一想结果是否符合题意。', '差 + 减数 = 被减数',
        '检查 62 − 27', ['借一个十，个位算 12 − 7 = 5。', '十位算 5 − 2 = 3，得 35。', '35 + 27 = 62，减法结果正确。'], '减去的是正数，差应该比原数小。')
    ]);

  // 角的初步认识
  function angle(x, y, opening, turn, size) {
    var svg = line(x, y, x + size, y, '#2563eb', 3) + '<g transform="rotate(' + (-opening) + ' ' + x + ' ' + y + ')">' +
      line(x, y, x + size, y, '#2563eb', 3) + '</g>';
    if (opening === 90) {
      svg += '<path d="M' + (x + 9) + ' ' + y + 'v-9h-9" fill="none" stroke="#b45309" stroke-width="1.5"/>';
    }
    return '<g transform="rotate(' + turn + ' ' + x + ' ' + y + ')">' + svg + '</g>';
  }

  function angleCards(h, indices, draw, description) {
    var svg = '';
    indices.forEach(function (item, i) {
      var x = 42 + 78 * i;
      svg += draw(item, x, 65) + label(x, 127, '图 ' + (i + 1));
    });
    return h.svg(svg, description);
  }

  skill('recognize_angle', '找有共同顶点的两条边', function (h, id) {
    var indices = h.shuffle(['angle', 'gap', 'arc']);
    var opening = h.int(id, 45, 132), turn = h.int(id + 'r', -25, 25);
    var visual = angleCards(h, indices, function (item, x, y) {
      if (item === 'angle') return angle(x, y, opening, turn, 25);
      if (item === 'gap') return line(x - 24, y + 8, x - 3, y - 11, '#2563eb', 3) + line(x + 3, y - 11, x + 25, y + 8, '#2563eb', 3);
      return '<path d="M' + (x - 23) + ' ' + (y + 9) + 'q23 -45 46 0" fill="none" stroke="#2563eb" stroke-width="3"/>';
    }, '三个图分别由相接的直线、分开的直线或弯线画成。');
    var names = ['图 1', '图 2', '图 3'], answer = names[indices.indexOf('angle')];
    return choose(h, id, '哪个图画的是一个角？', answer, names.filter(function (n) { return n !== answer; }),
      '找两条直直的边，还要看它们是不是从同一点出发。',
      answer + '的两条直边从同一点出发，这个点是顶点。另两图的两条线没有相接，或者线是弯的。', visual);
  });

  skill('vertex', '数一个角的边和顶点', function (h, id) {
    var a = h.int(id, 34, 144), turn = h.int(id + 'r', -50, 70);
    return choose(h, id, '图中的一个角有几个顶点、几条边？', '1 个顶点，2 条边',
      ['2 个顶点，1 条边', '2 个顶点，2 条边', '1 个顶点，3 条边'],
      '从两条边出发的地方找顶点。', '两条直边从同一个点出发。这个共同的点就是唯一的顶点，伸出的直线部分是两条边。',
      h.svg(angle(120, 82, a, turn, 48), '从同一点伸出的两条直边。'));
  });

  skill('angle_type', '给角分类', function (h, id) {
    var angles = ['锐角', '直角', '钝角'];
    var kind = h.int(id, 0, 2), turn = h.int(id + 'r', -60, 80);
    var opening = kind === 0 ? h.int(id + 'acute', 32, 65) : kind === 1 ? 90 : h.int(id + 'obtuse', 115, 152);
    return choose(h, id, '这个角是什么角？', angles[kind], angles.filter(function (_, i) { return i !== kind; }),
      '想象用三角尺的直角对齐角的一条边，再看另一条边。',
      ['这个角比直角张开得小，所以是锐角。', '小方角表示两条边正好成直角。', '这个角比直角张得开，又比平角小，所以是钝角。'][kind],
      h.svg(angle(120, 78, opening, turn, 46), '一个待分类的角。'));
  });

  skill('compare_right', '和直角比大小', function (h, id) {
    var smaller = h.pick([true, false]), a = smaller ? h.int(id, 30, 68) : h.int(id, 111, 149);
    return choose(h, id, '左边的角比右边的直角怎样？', smaller ? '小' : '大', [smaller ? '大' : '小', '一样大'],
      '想象把两个角的顶点和一条边重合，比较张开程度。',
      '右边角的小方角标明它是直角。左边的角张开得更' + (smaller ? '小，是锐角。' : '大，是钝角。'),
      h.svg(angle(61, 94, a, 0, 39) + angle(166, 94, 90, 0, 39) + label(61, 125, '左') + label(166, 125, '右'),
        '左边一个角，右边一个带小方角的直角。'));
  });

  skill('draw_angle', '选画好的角', function (h, id) {
    var order = h.shuffle(['锐角', '直角', '钝角']);
    var target = h.pick(order), turn = h.int(id, -32, 32);
    var visual = angleCards(h, order, function (kind, x, y) {
      return angle(x, y, kind === '锐角' ? 52 : kind === '直角' ? 90 : 127, turn, 29);
    }, '三种张开程度不同的角。');
    var answer = '图 ' + (order.indexOf(target) + 1);
    return choose(h, id, '给一条边画好后，要再画一条边组成' + target + '。哪个图画对了？',
      answer, ['图 1', '图 2', '图 3'].filter(function (n) { return n !== answer; }),
      '看新画的边和原来那条边张开了多大。',
      '先定一个顶点，两条边都从这里出发。要画' + target + '，张开程度应' +
      ({ 锐角: '小于直角。', 直角: '正好和三角尺上的直角一样。', 钝角: '大于直角，又小于平角。' })[target] + answer + '符合。', visual);
  });

  skill('angle_edge', '边画长了角会怎样', function (h, id) {
    var a = h.int(id, 38, 137), short = h.int(id + 's', 18, 34);
    return choose(h, id, '左边的角把两条边沿原方向画长，得到右边的角。角的大小怎样变化？',
      '一样大', ['变大了', '变小了'], '比较两条边的方向，先别看它们画得有多长。',
      '两条边只是沿原方向画长，张开程度没变，所以角的大小没变。',
      h.svg(angle(56, 92, a, 0, short) + angle(161, 92, a, 0, 44) + label(56, 127, '左') + label(161, 127, '右'),
        '两角的边方向相同，右边的边画得更长。'));
  });

  unit('zh-v2-jiao-de-chu-bu-ren-shi', '角的初步认识', '📐', '看顶点和边，认识直角、锐角和钝角。', '角尺云阁', '折角星岭',
    [['📍', '顶点台'], ['🪟', '直角窗']], [
      ['角的两条边', '一个角有一个顶点和两条边。两条直边都从同一个点出发。'],
      ['直角', '课本封面的四个角都是直角。图中常画小方角来标记直角。'],
      ['锐角和钝角', '比直角小的角是锐角。比直角大、比平角小的是钝角。'],
      ['角的大小', '角的大小取决于两条边张开的程度。沿原方向把边画长，角的大小不变。']
    ], [
      level('认识顶点和边', 'recognize_angle vertex', ['recognizing-angles'],
        '从同一点画出两条不同方向的直边，就能看见一个角。这个共同的点叫顶点。', '一个角有 1 个顶点、2 条边。',
        '看张开的剪刀', ['看两片刀刃靠在一起的地方。', '把这里当作顶点，沿两片刀刃各画一条直边。', '两条边从顶点向外伸出，组成了角。'], '分开的两条线没有共同顶点。'),
      level('和直角比较', 'angle_type compare_right', ['angle_types'],
        '可以用三角尺上的直角给角分类。把顶点和一条边放齐，再看另一条边张开了多少。', '锐角 ＜ 直角 ＜ 钝角',
        '判断课本的角', ['把三角尺的直角顶点放到课本角上。', '把一条边对齐课本的一边。', '另一条边也对齐，课本这个角是直角。'], '三角尺上还有别的角，比较时要用直角。'),
      level('画出不同的角', 'draw_angle angle_edge', ['drawing-right--acute--and-obtuse-angles'],
        '画角可以先定顶点、画一条边。第二条边的方向决定了角张开多少。', '画直角时，两条边要互相垂直。',
        '用三角尺画直角', ['画一点，从这点画一条边。', '对齐三角尺的直角顶点和一条边。', '沿三角尺的另一条直角边画线，再标上小方角。'], '第二条边要从原来的顶点出发。'),
      level('角尺挑战', 'recognize_angle vertex angle_type draw_angle angle_edge', [],
        '先认共同顶点，再判断角的大小。判断大小时可以用直角作为标准。', '顶点对齐，边对齐，再比较张开程度。',
        '画一大一小两个角', ['先画一个直角作参照。', '从另一个点画两边，让它张开得比直角小。', '后一幅图的角是锐角。'], '角转了方向，大小不会改变。')
    ]);

  // 表内乘法
  function productChoices(a, b) {
    return [a + ' × ' + (b + 1), (a + 1) + ' × ' + b];
  }

  skill('repeated_sum', '用乘法写相同加数', function (h, id) {
    var a = h.int(id, 2, 8), b = h.int(id + 'b', 2, 8);
    var terms = [];
    for (var i = 0; i < b; i++) terms.push(a);
    return choose(h, id, '哪一个乘法算式能表示 ' + terms.join(' + ') + '？', a + ' × ' + b, productChoices(a, b),
      '先找重复的数，再数这个数加了几次。', '每一项是 ' + a + '，有 ' + b + ' 项，所以是 ' + b +
      ' 个 ' + a + ' 相加，可以写成 ' + a + ' × ' + b + '。');
  });

  skill('equal_groups', '几个相同的组', function (h, id) {
    var a = h.int(id, 2, 8), b = h.int(id + 'b', 2, 8);
    return choose(h, id, b + ' 盒彩笔，每盒 ' + a + ' 支。选出求一共多少支的乘法算式。',
      a + ' × ' + b, productChoices(a, b),
      '把每盒的支数写下来，想想一共要写几次。', '每盒是 ' + a + ' 支，' + b +
      ' 盒就是 ' + b + ' 个 ' + a + ' 相加，可以写成 ' + a + ' × ' + b + '。');
  });

  skill('array_product', '用点子方阵求积', function (h, id) {
    var rows = h.int(id, 2, 7), cols = h.int(id + 'c', 2, 9);
    return fill(h, id, '每横行有 ' + cols + ' 个点。图上一共有多少个点？', rows * cols,
      '数横行有几行，再想每行有几个。', '有 ' + rows + ' 行，每行 ' + cols + ' 个，所以 ' + cols +
      ' × ' + rows + ' = ' + (rows * cols) + ' 个。', '个',
      h.svg(dots(rows, cols, 120 - 10 * (cols - 1), 75 - 9 * (rows - 1), 20, 18, '#2563eb'),
        rows + ' 行，每行 ' + cols + ' 个点。'));
  });

  skill('basic_product', '表内乘法求积', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    return fill(h, id, a + ' × ' + b + ' 等于多少？', a * b,
      '用乘法口诀，也可以想成把同一个数加几次。',
      a + ' × ' + b + ' 表示 ' + b + ' 个 ' + a + ' 相加，合起来是 ' + (a * b) + '。');
  });

  skill('multiply_jump', '数轴上相同的几跳', function (h, id) {
    var count = h.int(id, 2, 5), distance = h.int(id + 'd', 2, 9), values = [0], marks = [0], jumps = [];
    for (var i = 1; i <= count; i++) {
      values.push(i * distance);
      marks.push(i === count ? '?' : i * distance);
      jumps.push('+' + distance);
    }
    return fill(h, id, '从 0 开始，每次向右跳 ' + distance + ' 格，跳 ' + count + ' 次到几？', count * distance,
      '每一步加的是同一个数，可以用乘法。', '一共加了 ' + count + ' 个 ' + distance + '，' +
      distance + ' × ' + count + ' = ' + (count * distance) + '，最后落在 ' + (count * distance) + '。',
      '', jumpAxis(h, values, marks, jumps, '从 0 向右跳 ' + count + ' 次，每次 ' + distance + ' 格。'));
  });

  function multiplicationRhyme(a, b) {
    var digits = '零一二三四五六七八九', product = a * b;
    var result = product < 10 ? '得' + digits.charAt(product) : product === 10 ? '一十' :
      chineseNumber(0, 0, Math.floor(product / 10), product % 10);
    return digits.charAt(Math.min(a, b)) + digits.charAt(Math.max(a, b)) + result;
  }

  function timesSkills(a) {
    skill('times_' + a, a + ' 的口诀求积', function (h, id) {
      var b = h.int(id, 1, 9);
      var ctx = h.pick([['格', '每排', '排'], ['颗', '每袋', '袋'], ['支', '每盒', '盒']]);
      return fill(h, id, ctx[1] + '有 ' + a + ' ' + ctx[0] + '，共 ' + b + ' ' + ctx[2] +
        '。用口诀算 ' + a + ' × ' + b + '。', a * b,
        '想 ' + a + ' 的乘法口诀，找含有 ' + b + ' 的那一句。',
        '每份有 ' + a + ' ' + ctx[0] + '，一共有 ' + b + ' 份。用口诀“' + multiplicationRhyme(a, b) +
        '”，得到 ' + (a * b) + ' ' + ctx[0] + '。', ctx[0]);
    });
    skill('times_neighbor_' + a, '用相邻口诀算 ' + a + ' 的乘法', function (h, id) {
      var b = h.int(id, 2, 8), move = h.pick([-1, 1]), next = b + move;
      return fill(h, id, '已知 ' + a + ' × ' + b + ' = ' + a * b + '。' + a + ' × ' + next + ' 等于几？', a * next,
        '看看新算式比原算式多一份还是少一份，每份都是 ' + a + '。',
        '“' + multiplicationRhyme(a, b) + '”给出了原来的积。' + next + ' 份比 ' + b + ' 份' +
        (move > 0 ? '多' : '少') + '一份。' + (a * b) +
        (move > 0 ? ' + ' : ' − ') + a + ' = ' + (a * next) + '。');
    });
  }

  for (var factor = 2; factor <= 9; factor++) timesSkills(factor);

  skill('times_zero_one', '乘 0 和乘 1', function (h, id) {
    var a = h.int(id, 2, 9), b = h.pick([0, 1]), reverse = h.pick([false, true]);
    var expr = reverse ? b + ' × ' + a : a + ' × ' + b;
    return fill(h, id, expr + ' 等于几？', a * b,
      b === 0 ? '想一想，每一份都空着，一共会有几个。' : '只取一份 ' + a + '，一共有多少？',
      b === 0 ? '没有任何一个，或者一份也不取，得到的都是 0。' : '取 1 份 ' + a + '，积就是 ' + a + '。');
  });

  skill('times_pattern', '读乘法表一行的规律', function (h, id) {
    var a = h.int(id, 2, 9), start = h.int(id + 's', 1, 6);
    var svg = '';
    for (var i = 0; i < 4; i++) {
      var x = 18 + 51 * i, b = start + i;
      svg += rect(x, 36, 49, 34, '#dbeafe') + label(x + 24, 57, a + ' × ' + b);
      svg += rect(x, 73, 49, 34, '#e2e8f0') + label(x + 24, 94, a * b);
    }
    return fill(h, id, '从左往右，表中的积每次增加几？', a,
      '比一比相邻两列的积，想想多了几个相同的加数。',
      '第二个因数每次多 1，表示多加一个 ' + a + '。用 ' + a * (start + 1) + ' − ' + a * start +
      ' 也能算出每次增加 ' + a + '。', '', h.svg(svg, a + ' 的乘法表中，从乘 ' + start + ' 到乘 ' + (start + 3) + ' 的四列。'));
  });

  function tablesLevel(a, b, ex, stepsForEx) {
    return level(a + ' 和 ' + b + ' 的乘法口诀', 'times_' + a + ' times_neighbor_' + a + ' times_' + b + ' times_neighbor_' + b,
      ['multiplying-by-' + a, 'multiplying-by-' + b],
      '乘法口诀把常用的积记了下来。相邻两句口诀正好多一份或少一份。', '每多一份，就加上每份的数量。', ex, stepsForEx,
      '每次加的是每份的数量，不能只加 1。');
  }

  unit('zh-v2-biao-nei-cheng-fa', '表内乘法', '✖️', '用相同的加数、点子图和口诀学乘法。', '口诀松林', '乘阵星港',
    [['🟦', '点子阵'], ['🎵', '口诀亭']], [
      ['相同加数', '4 + 4 + 4 是三个 4 相加。可以写成 4 × 3，也可以写成 3 × 4。'],
      ['点子图', '每行有同样多的点，可以用乘法算总数。数有几行，再数每行有几个。'],
      ['用一句推一句', '已知 6 × 4，就能加一个 6 得到 6 × 5。要算 6 × 3，就减去一个 6。'],
      ['乘 0 和乘 1', '一个数乘 1，仍是这个数。一个数乘 0，积是 0。']
    ], [
      level('几个几相加', 'repeated_sum equal_groups array_product', ['repeated-addition', 'meaning-of-multiplication', 'multiplying-with-arrays'],
        '当每份同样多时，可以把加法写成乘法。一共有几份和每份有几个，分别是两个因数。', '总数 = 每份数量 × 份数',
        '4 排小椅子，每排 5 把', ['每排记下一个 5。', '4 排就是 5 + 5 + 5 + 5。', '可以用 5 × 4 = 20，得到 20 把。'], '各排数量相同，才可以这样直接用乘法。'),
      level('算乘法与跳格', 'basic_product multiply_jump', ['multiplication_0.5', 'number_line'],
        '每次跳同样多格，可以用乘法求跳过的总格数。从 0 出发时，总格数就是落点的数。', '每跳格数 × 跳数 = 总格数',
        '每次向右跳 3 格，跳 4 次', ['从 0 出发，第一次到 3。', '后面依次到 6、9、12。', '加了四个 3，所以到 12。'], '数跳了几段，不要把起点也数成一次。'),
      tablesLevel(2, 3, '从三四十二推三五', ['三四十二，4 份 3 是 12。', '5 份 3 多 1 份，多 3。', '12 + 3 = 15，三五十五。']),
      tablesLevel(4, 5, '从四五二十推四六', ['四五二十，5 份 4 是 20。', '再加 1 份 4，得到 6 份。', '20 + 4 = 24，四六二十四。']),
      tablesLevel(6, 7, '从六七四十二推六六', ['7 份 6 是 42。', '少 1 份 6，变成 6 份。', '42 − 6 = 36，六六三十六。']),
      tablesLevel(8, 9, '从八八六十四推八九', ['八八六十四。', '9 份 8 比 8 份 8 多 8。', '64 + 8 = 72，八九七十二。']),
      level('乘零乘一和规律', 'times_zero_one times_pattern', ['multiplying-by-0-or-1', 'patterns-in-the-addition-table-and-multiplication-table'],
        '乘 0 表示其中一项是 0，结果是 0。固定每份数量，份数每次多 1，积就多一份。', 'a × 0 = 0，a × 1 = a',
        '读 5 的一行', ['5 × 1 = 5。', '5 × 2 = 10，比 5 多 5。', '下一项再加 5，5 × 3 = 15。'], '5 × 0 是 0，5 × 1 才是 5。'),
      level('乘法口诀挑战', 'equal_groups array_product times_neighbor_4 times_7 times_neighbor_9 times_pattern', [],
        '先认出有几份、每份多少，再选口诀。忘了口诀，可以用已经会的相邻口诀推一步。', '相邻积的差 = 每份数量',
        '用 7 × 5 算 7 × 6', ['五七三十五。', '6 份比 5 份多 1 份 7。', '35 + 7 = 42，六七四十二。'], '同一句口诀可以求交换两个因数后的积。')
    ]);

  // 认识钟表
  function clock(h, hour, minute) {
    var svg = '<circle cx="120" cy="75" r="66" fill="#fff" stroke="#334155" stroke-width="2"/>';
    var i, radians;
    for (i = 0; i < 60; i++) {
      svg += '<g transform="rotate(' + (6 * i) + ' 120 75)">' +
        line(120, 13, 120, i % 5 === 0 ? 19 : 16, '#64748b', i % 5 === 0 ? 2 : 1) + '</g>';
    }
    for (i = 1; i <= 12; i++) {
      radians = i * Math.PI / 6;
      svg += label(Math.round(120 + 47 * Math.sin(radians)), Math.round(79 - 47 * Math.cos(radians)), i);
    }
    svg += '<g transform="rotate(' + ((hour % 12) * 30 + minute * 0.5) + ' 120 75)">' +
      line(120, 75, 120, 48, '#172554', 5) + '</g>';
    svg += '<g transform="rotate(' + (minute * 6) + ' 120 75)">' +
      line(120, 75, 120, 31, '#1d4ed8', 2) + '</g><circle cx="120" cy="75" r="3" fill="#172554"/>';
    return h.svg(svg, '钟面有 12 个数字与 60 个小格，时针短而粗，分针长而细。');
  }

  function timeText(total) {
    var hour = Math.floor(total / 60), minute = total % 60;
    return hour + ' 时 ' + (minute < 10 ? '0' : '') + minute + ' 分';
  }

  function clockChoices(h, id, hour, minute, alternate, hint, why) {
    var current = hour * 60 + minute, nextHour = hour === 12 ? 1 : hour + 1;
    return choose(h, id, '钟面上是几时几分？', timeText(current),
      [timeText(hour * 60 + alternate), timeText(nextHour * 60 + minute)], hint, why, clock(h, hour, minute));
  }

  skill('time_half', '读整时和半时', function (h, id) {
    var hour = h.int(id, 1, 12), minute = h.pick([0, 30]);
    return clockChoices(h, id, hour, minute, 30 - minute,
      '分针指向 12 是整时，指向 6 是半时。', minute === 0 ?
        '分针指向 12，分钟数是 0。时针正指着 ' + hour + '，所以是 ' + hour + ' 时。' :
        '分针指向 6，走了半圈，也就是 30 分。时针已经过了 ' + hour + '，所以是 ' + timeText(hour * 60 + minute) + '。');
  });

  skill('time_fives', '五分五分读钟面', function (h, id) {
    var hour = h.int(id, 1, 12), mark = h.int(id + 'mark', 1, 11);
    return clockChoices(h, id, hour, 5 * mark, mark,
      '分针从 12 开始，每走到下一个数字就过去 5 分钟。',
      '分针从 12 走过 ' + mark + ' 大格，' + mark + ' 个 5 分是 ' + (5 * mark) +
      ' 分。时针所在的这一小时是 ' + hour + ' 时。');
  });

  skill('time_read', '读几时几分', function (h, id) {
    var hour = h.int(id, 1, 12), tens = 5 * h.int(id + 'mark', 1, 10), extra = h.int(id + 'extra', 1, 4);
    var minute = tens + extra;
    return clockChoices(h, id, hour, minute, tens,
      '先按大格数出整五分，再数后面的小格。',
      '分针从 12 走了 ' + tens / 5 + ' 个大格，又走 ' + extra + ' 个小格，是 ' + tens + ' + ' + extra +
      ' = ' + minute + ' 分。时针已经过了 ' + hour + '。');
  });

  skill('time_exact', '读靠近整时的钟面', function (h, id) {
    var hour = h.int(id, 1, 12), minute = h.int(id + 'm', 51, 59);
    return clockChoices(h, id, hour, minute, 60 - minute,
      '分针还没到 12，时针也还没到下一个小时。',
      '分针离 12 还差 ' + (60 - minute) + ' 小格，已经走了 60 − ' + (60 - minute) + ' = ' + minute +
      ' 分。时针所在的这一小时仍是 ' + hour + ' 时。');
  });

  skill('elapsed_minutes', '求跨整时的经过时间', function (h, id) {
    var startHour = h.int(id, 7, 11), startMin = h.int(id + 'm', 41, 55), endMin = h.int(id + 'e', 6, 25);
    var a = 60 - startMin, elapsed = a + endMin;
    return fill(h, id, '课外阅读从 ' + timeText(60 * startHour + startMin) + ' 到 ' +
      timeText(60 * (startHour + 1) + endMin) + '，经过多少分钟？', elapsed,
      '以中间的整时为界，分成两段来算。',
      '先过 60 − ' + startMin + ' = ' + a + ' 分钟到整时，再过 ' + endMin + ' 分钟，共 ' + elapsed + ' 分钟。', '分钟');
  });

  skill('time_axis_point', '读时间轴上的时刻', function (h, id) {
    var start = 60 * h.int(id, 7, 15) + 5 * h.int(id + 'm', 0, 11), step = h.pick([10, 15, 20]);
    var values = [start, start + step, start + 2 * step];
    var visual = jumpAxis(h, values, [timeText(start), '?', timeText(values[2])],
      ['+' + step + ' 分', '+' + step + ' 分'], '从 ' + timeText(start) + ' 开始，每段长 ' + step + ' 分钟。');
    return choose(h, id, '时间轴上问号处是几时几分？', timeText(values[1]), [timeText(start + 5), timeText(values[2])],
      '问号是第一段的终点，算一次就够了。', '从 ' + timeText(start) + ' 到问号正好过 ' + step +
      ' 分钟，所以是 ' + timeText(values[1]) + '。', visual);
  });

  skill('arrival_time', '求到达时刻', function (h, id) {
    var hour = h.int(id, 7, 10), minute = h.int(id + 'm', 42, 53), duration = h.int(id + 'd', 22, 39);
    var start = 60 * hour + minute, end = start + duration;
    return choose(h, id, '校车 ' + timeText(start) + ' 出发，开了 ' + duration + ' 分钟。几时到校？', timeText(end),
      [timeText(end - 60), timeText(end + 10)], '先算离下一个整时还差几分钟。',
      '先用 ' + (60 - minute) + ' 分钟到 ' + (hour + 1) + ' 时。还要开 ' + duration + ' − ' + (60 - minute) +
      ' = ' + end % 60 + ' 分钟，到校时是 ' + timeText(end) + '。');
  });

  skill('time_axis_story', '用时间轴求经过几分钟', function (h, id) {
    var hour = h.int(id, 8, 14), first = h.int(id + 'a', 10, 23), second = h.int(id + 'b', 10, 24);
    var middle = 60 * (hour + 1), start = middle - first, end = middle + second;
    return fill(h, id, '小乐从 ' + timeText(start) + ' 到 ' + timeText(end) + ' 练球。练了几分钟？', first + second,
      '借助中间的整时，把两段时间合起来。', '时间轴上第一段 ' + first + ' 分钟，第二段 ' +
      second + ' 分钟。两段合起来是 ' + (first + second) + ' 分钟。', '分钟',
      jumpAxis(h, [start, middle, end], [timeText(start), timeText(middle), timeText(end)],
        [first + ' 分', second + ' 分'], '练球时间分成 ' + first + ' 分钟和 ' + second + ' 分钟。'));
  });

  skill('departure_time', '倒推出发时刻', function (h, id) {
    var hour = h.int(id, 8, 15), minute = h.int(id + 'm', 11, 23), duration = h.int(id + 'd', 27, 42);
    var end = 60 * hour + minute, start = end - duration;
    return choose(h, id, '小雨走了 ' + duration + ' 分钟，' + timeText(end) + ' 到图书馆。她几时出发？',
      timeText(start), [timeText(start + 60), timeText(end)], '从到达时刻向前倒数。',
      '先倒数 ' + minute + ' 分钟到 ' + hour + ' 时整，还要倒数 ' + (duration - minute) +
      ' 分钟，回到 ' + timeText(start) + '。');
  });

  skill('whole_hours', '求经过几小时', function (h, id) {
    var start = h.int(id, 8, 13), length = h.int(id + 'l', 1, 4), min = 5 * h.int(id + 'm', 0, 6);
    return fill(h, id, '图书角从 ' + timeText(start * 60 + min) + ' 开到 ' + timeText((start + length) * 60 + min) +
      '。开了几小时？', length, '开始和结束的分钟数一样，可以按整小时数。',
      '从开始到结束每过 1 小时时针走过一个大格，分钟数又回到同一个数。' + (start + length) + ' − ' +
      start + ' = ' + length + '，共 ' + length + ' 小时。', '小时');
  });

  unit('zh-v2-ren-shi-zhong-biao', '认识钟表', '🕰️', '看懂两根指针，算算事情经过了多久。', '时针竹楼', '分秒星钟',
    [['⌚', '整时桥'], ['🔔', '报时塔']], [
      ['先认两根针', '钟面上短而粗的是时针，长而细的是分针。分针走一整圈，时针走过一个大格。'],
      ['大格和小格', '分针每走一小格是 1 分钟。沿数字向前走一个大格，就是 5 分钟。'],
      ['读几时几分', '时针在两个数字之间时，读它刚走过的小时数。分针从 12 开始数出分钟数。'],
      ['用整时分段', '跨过整时可以分两段算。先求从开始到整时的分钟数，再加整时到结束的分钟数。']
    ], [
      level('整时半时和五分', 'time_half time_fives', ['tell-time-to-hour-or-half-hour', 'telling_time_0.5'],
        '分针指 12 时是整时，指 6 时是半时。读分针时，可以从 12 开始数走了几个大格。', '1 大格 = 5 分钟',
        '分针指 6，时针在 3 和 4 之间', ['短针是时针，已经过 3。', '长针走了 6 大格，6 个 5 分是 30 分。', '所以是 3 时 30 分。'], '时针走在 3 和 4 中间时，读 3 时多。'),
      level('精确读到分', 'time_read time_exact', ['telling_time', 'telling-time-to-the-nearest-minute'],
        '分针停在大格之间，要继续数小格。分针接近 12 时，时针也会接近下一个小时。', '分钟数 = 大格数 × 5 + 多出的小格数',
        '分针刚过 4 三小格', ['分针从 12 到 4 是 20 分。', '再数 3 小格，得到 23 分。', '如果时针刚过 9，就是 9 时 23 分。'], '时针很接近下一个数时，也要看它有没有到那个数。'),
      level('时间轴与经过时间', 'elapsed_minutes time_axis_point time_axis_story',
        ['time-differences', 'telling-time-on-the-number-line', 'telling-time-word-problems-with-the-number-line'],
        '时间轴上的点表示时刻，两点之间的一段表示经过的时间。跨整时可以把一段拆成两段。', '经过时间 = 前一段 + 后一段',
        '8 时 45 分到 9 时 10 分', ['从 8 时 45 分到 9 时是 15 分钟。', '从 9 时到 9 时 10 分是 10 分钟。', '15 + 10 = 25，共经过 25 分钟。'], '45 和 10 属于两个小时，不能只比较这两个分钟数。'),
      level('出发和到达', 'arrival_time departure_time whole_hours', ['telling-time-word-problems', 'telling-time-word-problems-'],
        '从出发时刻往后数，可以求到达时刻。从到达时刻往前数，可以求出发时刻。', '到达时刻 = 出发时刻 + 经过时间',
        '7 时 50 分出发，路上 25 分钟', ['先走 10 分钟，到 8 时。', '还要走 25 − 10 = 15 分钟。', '到达时是 8 时 15 分。'], '超过 60 分钟要换成整小时和剩下的分钟。'),
      level('钟表时间挑战', 'time_half time_exact elapsed_minutes time_axis_point arrival_time departure_time', [],
        '见到钟面先读时针和分针。遇到时间问题，先说清楚要求的是某个时刻，还是两时刻之间的长短。', '1 小时 = 60 分钟',
        '10 时 05 分到，路上走了 18 分钟', ['先倒数 5 分钟到 10 时整。', '还要倒数 18 − 5 = 13 分钟。', '9 时再过 47 分就是 10 时前 13 分，所以是 9 时 47 分出发。'], '求出发时刻要向前倒着数。')
    ]);

  // 表内除法和有余数的除法
  skill('share_each', '平均分后求每份几个', function (h, id) {
    var a = h.int(id, 2, 8), b = h.int(id + 'b', 2, 9);
    return fill(h, id, a * b + ' 支笔平均分给 ' + a + ' 人。每人几支？', b,
      '每人拿的一样多，想几个 ' + a + ' 支正好分完。',
      '每轮每人拿 1 支，一轮拿走 ' + a + ' 支。' + a + ' × ' + b + ' = ' + (a * b) +
      '，所以拿 ' + b + ' 轮，每人 ' + b + ' 支。', '支');
  });

  skill('share_groups', '每份一样多，求份数', function (h, id) {
    var a = h.int(id, 2, 8), b = h.int(id + 'b', 2, 9);
    return fill(h, id, a * b + ' 颗糖，每 ' + a + ' 颗装一袋。能装几袋？', b,
      '从总数里一次取走一袋的颗数。',
      '每袋 ' + a + ' 颗，装 ' + b + ' 袋正好用 ' + a + ' × ' + b + ' = ' + (a * b) +
      ' 颗。用总数 ÷ 每袋颗数，得 ' + b + ' 袋。', '袋');
  });

  skill('division_picture', '看图数分成几份', function (h, id) {
    var items = h.int(id, 2, 7), groups = h.int(id + 'g', 2, 6);
    var svg = '';
    for (var i = 0; i < groups; i++) {
      var x = 15 + 72 * (i % 3), y = i < 3 ? 27 : 86;
      svg += '<rect x="' + x + '" y="' + y + '" width="66" height="39" rx="8" fill="#dbeafe"/>';
      for (var j = 0; j < items; j++) {
        svg += dots(1, 1, x + 13 + j % 4 * 13, y + 12 + Math.floor(j / 4) * 14, 0, 0, '#2563eb');
      }
    }
    return fill(h, id, items * groups + ' 颗珠子，每框 ' + items + ' 颗。分成几框？', groups,
      '一框是一份。每份颗数一样，可以数框来检查商。',
      items * groups + ' ÷ ' + items + ' = ' + groups + '。图上确实有 ' + groups + ' 个同样装法的框。', '框',
      h.svg(svg, '若干个框，每框放 ' + items + ' 颗珠子。'));
  });

  skill('basic_division', '除数是一位数', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 1, 9);
    return fill(h, id, a * b + ' ÷ ' + a + ' 等于几？', b,
      '找一个数，和除数相乘能得到被除数。',
      a + ' × ' + b + ' = ' + (a * b) + '，所以 ' + (a * b) + ' ÷ ' + a + ' = ' + b + '。');
  });

  skill('divide_1', '除以 1', function (h, id) {
    var a = h.int(id, 2, 40);
    return fill(h, id, a + ' ÷ 1 等于几？', a,
      '想象每 1 块积木分成一份，要分几份。',
      a + ' 块积木，每块单独一份，分成 ' + a + ' 份。所以 ' + a + ' ÷ 1 = ' + a + '。');
  });

  function divisionSkill(divisor) {
    skill('divide_' + divisor, '用口诀除以 ' + divisor, function (h, id) {
      var quotient = h.int(id, 1, 9), total = divisor * quotient;
      var story = h.pick([['把', '个橙子', '袋'], ['把', '张贴纸', '组'], ['把', '支笔', '盒']]);
      return fill(h, id, story[0] + ' ' + total + ' ' + story[1] + '平均分成 ' + divisor + ' ' + story[2] +
        '。算 ' + total + ' ÷ ' + divisor + '。', quotient,
        '从 ' + divisor + ' 的口诀里找积是 ' + total + ' 的那句。',
        divisor + ' 份，每份都取 ' + quotient + '，总数是 ' + divisor + ' × ' + quotient +
        ' = ' + total + '。因此每份是 ' + quotient + '。');
    });
  }

  for (var divisor = 2; divisor <= 9; divisor++) divisionSkill(divisor);

  skill('inverse_fact', '乘法和除法配一配', function (h, id) {
    var a = h.int(id, 2, 8), b = a + h.int(id + 'b', 1, 9 - a), total = a * b;
    return h.match(id, '已知 ' + a + ' × ' + b + ' = ' + total + '。给算式配结果。',
      [[total + ' ÷ ' + a, b], [total + ' ÷ ' + b, a], [a + ' × ' + b, total]],
      options('积除以一个因数，会得到另一个因数。',
        '总数是 ' + total + '。按 ' + a + ' 个一份可分 ' + b + ' 份，按 ' + b + ' 个一份可分 ' + a + ' 份。'));
  });

  skill('inverse_story', '用乘法想除法应用题', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    return fill(h, id, '每盘摆 ' + a + ' 个桃子。' + (a * b) + ' 个桃子正好摆几盘？', b,
      '哪句口诀能告诉你几个 ' + a + ' 是 ' + (a * b) + '？',
      a + ' × ' + b + ' = ' + (a * b) + '，说明 ' + b + ' 盘共放 ' + (a * b) +
      ' 个桃子。所以 ' + (a * b) + ' ÷ ' + a + ' = ' + b + '。', '盘');
  });

  skill('division_unknown', '求未知的因数或除数', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9), total = a * b;
    var symbol = h.pick(['□', '△', 'a']);
    if (h.pick([false, true])) {
      return fill(h, id, total + ' ÷ ' + symbol + ' = ' + a + '。' + symbol + ' 表示几？', b,
        '一个数和商相乘，积等于被除数。',
        a + ' × ' + b + ' = ' + total + '，所以除数是 ' + b + '。代回去算，' + total + ' ÷ ' + b + ' = ' + a + '。');
    }
    return fill(h, id, symbol + ' × ' + a + ' = ' + total + '。' + symbol + ' 表示几？', b,
      '用积除以已经知道的因数。', total + ' ÷ ' + a + ' = ' + b + '，所以 ' + symbol + ' 表示 ' + b + '。');
  });

  skill('mul_div_story', '选择用乘法或除法', function (h, id) {
    var a = h.int(id, 3, 8), b = h.int(id + 'b', 2, 8);
    var expr = [a + ' × ' + b, (a * b) + ' ÷ ' + a, a + ' + ' + b, (a * b) + ' − ' + a];
    var findTotal = h.pick([true, false]), correct = findTotal ? 0 : 1;
    var prompt = findTotal ? '有 ' + b + ' 袋橘子，每袋 ' + a + ' 个。求总数，怎么列式？' :
      '有 ' + (a * b) + ' 个橘子，每袋装 ' + a + ' 个。求袋数，怎么列式？';
    return choose(h, id, prompt, expr[correct], expr.filter(function (_, i) { return i !== correct; }),
      findTotal ? '每袋一样多，找几个相同的加数。' : '已知总数和每袋的个数，找能分几袋。',
      findTotal ? '把 ' + b + ' 个 ' + a + ' 合起来，用 ' + expr[0] + ' 求总数。' :
        '每次分出 ' + a + ' 个，看总数里有几份 ' + a + '，用 ' + expr[1] + '。');
  });

  function remainderData(h, id) {
    var d = h.int(id, 2, 9), q = h.int(id + 'q', Math.max(2, Math.ceil(9 / d)), 9);
    var r = h.int(id + 'r', 1, d - 1);
    return { d: d, q: q, r: r, total: d * q + r };
  }

  skill('remainder_quotient', '有余数时求商', function (h, id) {
    var n = remainderData(h, id);
    return fill(h, id, n.total + ' 个苹果，每袋装满 ' + n.d + ' 个。最多装满几袋？', n.q,
      '找最大的袋数，装进去的苹果数不能超过总数。',
      n.d + ' × ' + n.q + ' = ' + (n.d * n.q) + '，还剩 ' + n.r + ' 个，比 ' + n.d +
      ' 个少，不能再装满一袋。所以商是 ' + n.q + '。', '袋');
  });

  skill('remainder_left', '有余数时求余数', function (h, id) {
    var n = remainderData(h, id);
    return fill(h, id, n.total + ' ÷ ' + n.d + '，余数是几？', n.r,
      '先找相乘不超过被除数的最大整份数，再求还剩几个。',
      '最接近 ' + n.total + ' 又不超过它的整份总数是 ' + n.d + ' × ' + n.q + ' = ' +
      (n.d * n.q) + '。余数是 ' + n.total + ' − ' + (n.d * n.q) + ' = ' + n.r + '，比除数小。');
  });

  skill('remainder_pair', '验证商和余数', function (h, id) {
    var n = remainderData(h, id);
    function result(q, r) { return '商 ' + q + '，余数 ' + r; }
    return choose(h, id, n.total + ' ÷ ' + n.d + ' 的商和余数是哪一组？', result(n.q, n.r),
      [result(n.q - 1, n.r + n.d), result(n.q, n.r - 1)],
      '检查除数乘商加余数能否得到被除数，还要检查余数是否小于除数。',
      n.d + ' × ' + n.q + ' + ' + n.r + ' = ' + n.total + '，而且 ' + n.r + ' ＜ ' + n.d +
      '。少分一份会留下 ' + (n.r + n.d) + '，还能再分，所以那组不合要求。');
  });

  unit('zh-v2-biao-nei-chu-fa-he-you-yu-shu-de-chu-fa', '表内除法和有余数的除法', '➗', '把东西平均分，用乘法口诀求商。', '均分水榭', '余数星环',
    [['🎒', '分物台'], ['🍎', '余果园']], [
      ['平均分', '平均分时，每份的数量一样。可以求每份几个，也可以求能分几份。'],
      ['用乘法口诀算除法', '想除数乘几等于被除数。找到的那个数就是商。'],
      ['从一个乘法找除法', '4 × 6 = 24，所以 24 ÷ 4 = 6，也有 24 ÷ 6 = 4。积除以任何一个非零因数，就得到另一个因数。'],
      ['什么是余数', '分完所有能分成的整份后，剩下的个数是余数。如果余数还够分一份，就没有分完。']
    ], [
      level('看图学平均分', 'share_each share_groups division_picture basic_division',
        ['meaning-of-division', 'dividing-with-visuals', 'division_1'],
        '每份同样多叫平均分。有时先知道有几份，有时先知道每份几个。', '总数 ÷ 份数 = 每份数量',
        '12 支笔平均分给 3 人', ['一轮每人拿 1 支，一共拿走 3 支。', '4 轮正好拿走 12 支。', '12 ÷ 3 = 4，每人 4 支。'], '平均分要让每人拿到的数量相同。'),
      level('除以一二三四', 'divide_1 divide_2 divide_3 divide_4', ['dividing-by-1', 'dividing-by-2', 'dividing-by-3', 'dividing-by-4'],
        '除以 1 就是按一个一份来分。除以 2、3 或 4 时，也可以从对应口诀找商。', '除数 × 商 = 被除数（没有余数时）',
        '算 28 ÷ 4', ['除数是 4，想 4 的口诀。', '四七二十八，所以商是 7。', '用 4 × 7 = 28 检查。'], '口诀中要选积等于被除数的那一句。'),
      level('除以五六七', 'divide_5 divide_6 divide_7', ['dividing-by-5', 'dividing-by-6', 'dividing-by-7'],
        '先认清除数，再找对应口诀。口诀里的两个因数都出现时，除数以外的那个数是商。', '积 ÷ 一个非零因数 = 另一个因数',
        '算 35 ÷ 7', ['用除数 7 和被除数 35 找口诀。', '五七三十五，另一个因数是 5。', '所以 35 ÷ 7 = 5。'], '35 ÷ 7 和 35 ÷ 5 的商不同。'),
      level('除以八和九', 'divide_8 divide_9', ['dividing-by-8', 'dividing-by-9'],
        '同一句口诀可以写成不同的除法。读清除数才能确定商。', '8 × 9 = 72，72 ÷ 8 = 9，72 ÷ 9 = 8',
        '算 56 ÷ 8', ['用 8 找积是 56 的口诀。', '七八五十六。', '另一个因数是 7，所以商是 7。'], '写完商以后，可以再乘除数检查。'),
      level('乘除互算和应用', 'inverse_fact inverse_story division_unknown mul_div_story',
        ['relate-division-to-multiplication', 'relate-division-to-multiplication-word-problems',
          'letters-and-symbols-in-multiplication-and-division-equations', 'arithmetic_word_problems'],
        '每份数量、份数和总数可以互相求。未知的数可以先用方框或字母表示。', '每份数量 × 份数 = 总数',
        '24 ÷ □ = 6', ['商是 6，被除数是 24。', '想 6 乘几等于 24，口诀是四六二十四。', '方框填 4，检查 24 ÷ 4 = 6。'], '先看方框在算式里的位置，再决定怎么求。'),
      level('商和余数', 'remainder_quotient remainder_left remainder_pair', ['division-with-remainders-1'],
        '物品按固定数量分组，可能最后不够分一组。能分的组数是商，剩下的是余数。', '被除数 = 除数 × 商 + 余数，余数 ＜ 除数',
        '23 颗糖，每袋放 5 颗', ['4 袋放 20 颗，5 袋要 25 颗，糖不够。', '23 − 20 = 3。', '所以商是 4、余数是 3。'], '余数如果大于或等于除数，还能分一整份。'),
      level('平均分挑战', 'share_each division_picture divide_7 inverse_fact division_unknown remainder_pair', [],
        '先问自己要求每份几个还是一共几份。算出商后看是否有余数，再用乘法检查。', '除数 × 商 + 余数 = 被除数',
        '32 支笔，每盒能放 6 支', ['5 盒共放满 30 支，6 盒需要 36 支。', '32 − 30 = 2，2 小于 6。', '可以装满 5 盒，还剩 2 支。'], '若题目问装满几盒，剩下的 2 支不算一满盒。')
    ]);

  // 混合运算
  skill('order_steps', '勾出先算的一步', function (h, id) {
    var a = h.int(id, 10, 23), b = h.int(id + 'b', 2, 7), c = h.int(id + 'c', 2, 5);
    return steps(h, id, '算 ' + a + ' + ' + b + ' × ' + c + '。选出先算的部分，再选化简后的算式，最后选结果。',
      [b + ' × ' + c, a + ' + ' + (b * c), String(a + b * c)], [a + ' + ' + b],
      '没有括号，先找乘法。', '先算 ' + b + ' × ' + c + ' = ' + (b * c) + '，再算 ' + a +
      ' + ' + (b * c) + ' = ' + (a + b * c) + '。');
  });

  skill('divide_first', '有除法和减法', function (h, id) {
    var a = h.int(id, 15, 49), b = h.int(id + 'b', 2, 8), c = h.int(id + 'c', 2, 8);
    return fill(h, id, a + ' − ' + (b * c) + ' ÷ ' + b + ' 等于几？', a - c,
      '先算除法，再做减法。', '先算 ' + (b * c) + ' ÷ ' + b + ' = ' + c + '，原式成为 ' +
      a + ' − ' + c + ' = ' + (a - c) + '。');
  });

  skill('bracket_steps', '先算括号里的数', function (h, id) {
    var a = h.int(id, 5, 9), b = h.int(id + 'b', 1, a - 2), c = h.int(id + 'c', 2, 8);
    return steps(h, id, '算（' + a + ' − ' + b + '）× ' + c + '。选出先算的部分，再选化简后的算式，最后选结果。',
      [a + ' − ' + b, (a - b) + ' × ' + c, String((a - b) * c)], [a + ' × ' + c],
      '找小括号圈住了哪一部分。', '括号里的 ' + a + ' − ' + b + ' = ' + (a - b) + ' 先算，再乘 ' +
      c + '，得到 ' + ((a - b) * c) + '。');
  });

  skill('left_to_right', '同级运算从左到右', function (h, id) {
    var a = h.int(id, 2, 8), b = h.int(id + 'b', 2, 8), c = h.int(id + 'c', 2, 8);
    return fill(h, id, (a * b) + ' ÷ ' + a + ' × ' + c + ' 等于几？', b * c,
      '乘法和除法同级，从左往右算。',
      a * b + ' ÷ ' + a + ' = ' + b + '，再用 ' + b + ' × ' + c + ' = ' + (b * c) + '。');
  });

  skill('story_two_first', '两步题先算什么', function (h, id) {
    var a = h.int(id, 2, 8), b = h.int(id + 'b', 2, 8), c = h.int(id + 'c', 2, 9);
    return choose(h, id, '有 ' + b + ' 盒粉笔，每盒 ' + a + ' 支，另有 ' + c + ' 支散装粉笔。要求共有几支，先算什么？',
      '盒里共有几支', ['还剩几支散装粉笔', '一盒加上散装有几支'],
      '先把同样多的几盒合成一部分。', '先算盒里的 ' + a + ' × ' + b + ' = ' + (a * b) + ' 支，再把 ' +
      c + ' 支散装的加上，得到 ' + (a * b + c) + ' 支。');
  });

  skill('story_two_div', '先求剩下多少再平分', function (h, id) {
    var a = h.int(id, 2, 8), b = h.int(id + 'b', 2, 9), gift = h.int(id + 'gift', 3, 18);
    var total = a * b + gift;
    return fill(h, id, '有 ' + total + ' 个橘子，送走 ' + gift + ' 个。剩下的平均分给 ' + a + ' 人，每人几个？',
      b, '先找能拿来分的橘子有多少，再平均分。', '先算剩下的 ' + total + ' − ' + gift + ' = ' +
      (a * b) + ' 个，再算 ' + (a * b) + ' ÷ ' + a + ' = ' + b + '，每人 ' + b + ' 个。', '个');
  });

  unit('zh-v2-hun-he-yun-suan', '混合运算', '🧩', '按顺序算混合算式，分两步解决问题。', '算序石阶', '括弧星门',
    [['🧱', '算式阶'], ['🛤️', '两步径']], [
      ['先乘除后加减', '一个算式里既有乘除又有加减，先算乘除。把乘除得到的数带回原来的位置。'],
      ['先算括号', '括号把要先做的运算圈起来。算完括号内，再接着算括号外。'],
      ['同一级从左到右', '只有加减时，从左向右算。只有乘除时，也是从左向右算。'],
      ['两步应用题', '先看题目问什么。要是还缺一个数量，先用一步把它求出来。']
    ], [
      level('先乘除后加减', 'order_steps divide_first', ['order_of_operations_2'],
        '同一个算式中，乘除可以先帮我们求出一份数量或一组总数。接下来再加减。', '无括号时，乘除排在加减前。',
        '算 20 − 12 ÷ 3', ['找到 12 ÷ 3。', '12 ÷ 3 = 4。', '再算 20 − 4 = 16。'], '减号虽然写在前面，也要先算除法。'),
      level('括号和同级运算', 'bracket_steps left_to_right', [],
        '小括号告诉我们哪一部分先算。没有括号的同级运算从左向右。', '先括号内，再括号外。',
        '算（9 − 4）× 3', ['找括号里的 9 − 4。', '9 − 4 = 5。', '再算 5 × 3 = 15。'], '括号不能直接丢掉，要先算成一个数。'),
      level('两步解决问题', 'story_two_first story_two_div', ['two-step-word-problems-with-addition--subtraction--multiplication--and-division'],
        '要把事情按顺序想清楚。第一步求出的数，是第二步要用到的数。', '先求剩下的总数，再按份数平均分。',
        '23 颗糖先拿出 5 颗，再平分给 3 人', ['先算 23 − 5 = 18，得到可以分的颗数。', '想几乘 3 等于 18。', '18 ÷ 3 = 6，每人 6 颗。'], '不能直接把原来的总数拿去平均分。'),
      level('两步运算挑战', 'order_steps divide_first bracket_steps story_two_first story_two_div', [],
        '算之前先标出第一步。写综合算式时，如果第一步是加减、下一步是乘除，可以用括号保留顺序。', '（总数 − 拿走的数）÷ 份数 = 每份数',
        '32 个杯子用掉 8 个，其余分给 4 组', ['先用 32 − 8 得到 24 个。', '再用 24 ÷ 4 得到 6 个。', '合写是（32 − 8）÷ 4，每组 6 个。'], '写成 32 − 8 ÷ 4 会先去算 8 ÷ 4。')
    ]);

  // 轴对称图形
  function polygon(points, color) {
    return '<polygon points="' + points.map(function (p) { return p.join(','); }).join(' ') +
      '" fill="' + color + '" stroke="#1e3a8a" stroke-width="1.5"/>';
  }

  function dashed(x1, y1, x2, y2, color) {
    return '<g stroke-dasharray="5 4">' + line(x1, y1, x2, y2, color) + '</g>';
  }

  skill('is_symmetric', '判断图形能否完全重合', function (h, id) {
    var symmetrical = h.pick([true, false]), center = h.int(id, 99, 141);
    var half = h.int(id + 'w', 31, 44), height = h.int(id + 'h', 90, 111);
    var tip = center + (symmetrical ? 0 : h.int(id + 'tip', 12, 23));
    return choose(h, id, '图中的三角形是轴对称图形吗？', symmetrical ? '是' : '不是', [symmetrical ? '不是' : '是'],
      '看左右两条斜边能不能沿一条折线完全重合。',
      symmetrical ? '顶点正好在底边中点的上方。从顶点到底边中点对折，左右两半完全重合。' :
        '这个三角形的三条边都不一样长。沿任何一条线对折，都无法让两半重合。',
      h.svg(polygon([[center - half, 129], [tip, 129 - height], [center + half, 129]], '#bfdbfe'),
        symmetrical ? '三角形的顶点在水平底边中点的正上方。' : '三角形的顶点偏向水平底边的一端，两条斜边不等长。'));
  });

  skill('fold_check', '检验一条折线', function (h, id) {
    var width = 2 * h.int(id, 51, 78), height = 2 * h.int(id + 'h', 22, 45);
    var centered = h.pick([true, false]), x = 120 + (centered ? 0 : h.pick([-1, 1]) * 18);
    return choose(h, id, '沿竖虚线对折，两边能完全重合吗？', centered ? '能' : '不能', [centered ? '不能' : '能'],
      '从虚线向左和向右，量到边的距离是不是一样。',
      centered ? '虚线在长方形正中，两边一样宽，对折时四个角能两两重合。' :
        '虚线偏离正中，两边宽度不一样。对折后宽的那边会露出一条。',
      h.svg(rect(120 - width / 2, 75 - height / 2, width, height, '#bfdbfe') + dashed(x, 15, x, 135, '#b45309'),
        centered ? '竖虚线穿过长方形的中心。' : '竖虚线没有穿过长方形的中心。'));
  });

  skill('symmetry_axis', '找长方形的一条对称轴', function (h, id) {
    var half = h.int(id, 61, 83), height = h.int(id + 'h', 32, 49), flip = h.pick([true, false]);
    var color = '#a21caf', blue = '#1d4ed8', orange = '#b45309';
    var svg = rect(120 - half, 75 - height, 2 * half, 2 * height, '#e0f2fe');
    svg += dashed(120 - half, 75 + height, 120 + half, 75 - height, blue);
    svg += dashed(120, 16, 120, 134, flip ? color : orange) +
      dashed(120 + 32, 16, 120 + 32, 134, flip ? orange : color);
    svg += label(120, 13, flip ? '甲' : '乙') + label(152, 13, flip ? '乙' : '甲') +
      label(127 + half, 69 - height, '丙');
    return choose(h, id, '这三条虚线里，哪条是长方形的对称轴？', flip ? '甲' : '乙', [flip ? '乙' : '甲', '丙'],
      '想一想，沿哪条线折，左半边能和右半边完全重合。',
      (flip ? '甲' : '乙') + '穿过长方形上下两边的中点，两边宽度一样。偏开的竖线和这个长方形的斜线都不能使两半重合。',
      h.svg(svg, '长方形上有两条竖虚线和一条对角虚线。'));
  });

  skill('axis_count', '数一数对称轴', function (h, id) {
    var square = h.pick([false, true]), half = h.int(id, 21, 55);
    var width = square ? half : half + h.int(id + 'w', 14, 35);
    return choose(h, id, '这个' + (square ? '正方形' : '长方形') + '有几条对称轴？', square ? '4 条' : '2 条',
      [square ? '2 条' : '4 条', '1 条'], '可以试着沿中间横折、竖折，还可以试两条对角线。',
      square ? '正方形沿中间横折、竖折都能重合，沿两条对角线也能重合，共 4 条。' :
        '这个长方形长和宽不同。沿中间横折、竖折能重合，沿对角线不能重合，共 2 条。',
      h.svg(rect(120 - width, 75 - half, 2 * width, 2 * half, '#bfdbfe'), square ? '一个正方形。' : '一个长和宽不同的长方形。'));
  });

  skill('mirror_half', '选择对称图形的另一半', function (h, id) {
    var long = h.int(id, 22, 31), short = h.int(id + 's', 10, 18), reverse = h.pick([true, false]);
    var shapes = h.shuffle(['mirror', 'upside', 'narrow']);
    var top = reverse ? short : long, bottom = reverse ? long : short;
    var visual = angleCards(h, shapes, function (shape, x) {
      var rightTop = shape === 'mirror' ? top : shape === 'upside' ? bottom : top - 4;
      var rightBottom = shape === 'upside' ? top : bottom;
      return polygon([[x, 38], [x - top, 51], [x - bottom, 89], [x, 102]], '#bfdbfe') +
        polygon([[x, 38], [x + rightTop, 51], [x + rightBottom, 89], [x, 102]], '#bbf7d0') +
        dashed(x, 29, x, 111, '#b45309');
    }, '三幅图左边相同，右半边位置各有不同。');
    var answer = '图 ' + (shapes.indexOf('mirror') + 1);
    return choose(h, id, '左半边已经画好。哪一幅的绿图是正确的另一半？', answer,
      ['图 1', '图 2', '图 3'].filter(function (n) { return n !== answer; }),
      '对应的尖角在虚线两侧，应该一样高，离虚线一样远。',
      answer + '中左右两个上方尖角等高，到虚线一样远；两个下方尖角也是这样。沿虚线对折就能重合。', visual);
  });

  skill('mirror_distance', '把点画到虚线另一侧', function (h, id) {
    var dist = h.int(id, 2, 6), shift = h.int(id + 's', 0, 4), y = 32 + shift * 15;
    var svg = '';
    for (var i = 1; i < 16; i++) svg += line(120 + (i - 8) * 13, 19, 120 + (i - 8) * 13, 131, '#cbd5e1', 1);
    for (var j = 0; j < 7; j++) svg += line(29, 32 + 15 * j, 211, 32 + 15 * j, '#cbd5e1', 1);
    svg += dashed(120, 19, 120, 131, '#b45309') + h.dot(120 - 13 * dist, y, '#2563eb');
    return fill(h, id, '蓝点的对称点在同一横线上，离橙色虚线向右几格？', dist,
      '先数蓝点到虚线之间的格数。', '蓝点在虚线左边 ' + dist + ' 格，到虚线右边也数 ' + dist +
      ' 格，两点折过去就能重合。', '格', h.svg(svg, '蓝点位于橙色竖虚线左侧的格点上。'));
  });

  unit('zh-v2-tu-xing-de-yun-dong-yi', '图形的运动（一）', '🦋', '从对折认识轴对称图形和对称轴。', '对折花谷', '镜影星桥',
    [['🪞', '照影台'], ['✂️', '剪纸室']], [
      ['轴对称图形', '如果一个图形能沿一条直线对折，两半完全重合，它就是轴对称图形。可以拿纸剪一个图案来试。'],
      ['对称轴', '能使图形两半完全重合的折线叫对称轴。我们常用虚线表示它。'],
      ['对称轴可以不止一条', '长和宽不同的长方形有两条对称轴。正方形还有两条对角线可以对折，共四条。'],
      ['找对应点', '对应的两点在对称轴两侧，到对称轴的距离相等。对称轴本身上的点折过去仍在原处。']
    ], [
      level('对折能重合吗', 'is_symmetric fold_check', ['identify-symmetrical-figures'],
        '有些图形对折后，两边的形状和位置能够完全重合。只差一点也不算重合。', '沿某条直线对折，两半完全重合，就是轴对称图形。',
        '对折纸上的心形', ['想象画一条从上方凹口到下方尖端的直线。', '沿这条线把左半边翻到右边。', '如果轮廓完全贴合，心形就是轴对称图形。'], '要检查整个轮廓，光有一个点重合还不够。'),
      level('找图形的对称轴', 'symmetry_axis axis_count', ['axis_of_symmetry'],
        '对称轴就是对折时用的那条直线。同一个图形可能有多条对称轴。', '长和宽不同的长方形有 2 条对称轴。',
        '用一张长方形纸找对称轴', ['把左右短边对齐，压出一条折痕。', '展开，再把上下长边对齐，压出另一条。', '这两条折痕都让纸的两半重合。'], '长和宽不同的长方形沿对角线折，边不能完全重合。'),
      level('补画图形的另一半', 'mirror_half mirror_distance', ['drawing-lines-of-symmetry-and-symmetrical-figures'],
        '补画另一半，要一个点一个点地找对应位置。对称轴是竖线时，对应的两点在同一横线上。', '左边几格，右边也数几格。',
        '在方格上找到一个点的另一半', ['找到点所在的横线。', '向右数到对称轴，假设相隔 3 格。', '沿这条横线从轴向右再数 3 格，就是对应点。'], '虚线是分界，不当作一格来数。'),
      level('折纸图形挑战', 'is_symmetric symmetry_axis axis_count mirror_half mirror_distance', [],
        '先试一条折线，再看两侧能不能处处重合。画对称图时，先找关键拐角的对应点。', '对应点到对称轴的距离相等。',
        '把旗形沿竖线补完整', ['找左边旗形每个拐角到竖线的格数。', '在同一横线的右边数同样多的格。', '按原来的连接顺序连起对应点。'], '上面的拐角要画在同样高的位置。')
    ]);

  // 万以内数的认识
  skill('skip_fives', '每次加五', function (h, id) {
    var a = 5 * h.int(id, 2, 97);
    return h.sort(id, '从 ' + a + ' 开始，5 个 5 个地往上数。把接下来的四个数按顺序排好。',
      [a + 5, a + 10, a + 15, a + 20], options('先找比起点多 5 的数，再多 5。',
        '从 ' + a + ' 往后每次加 5，依次是 ' + [a + 5, a + 10, a + 15, a + 20].join('、') + '。'));
  });

  skill('skip_tens', '每次加十', function (h, id) {
    var a = 10 * h.int(id, 6, 93) + h.int(id + 'u', 1, 9);
    return fill(h, id, '10 个 10 个地数：' + a + '，' + (a + 10) + '，□，' + (a + 30) + '。□ 里是几？',
      a + 20, '从空格前面的数再往上数 1 个十。', (a + 10) + ' 再加 10 是 ' + (a + 20) +
      '。往后再加 10，正好是 ' + (a + 30) + '。');
  });

  skill('skip_hundreds', '每次加一百', function (h, id) {
    var a = 100 * h.int(id, 6, 94) + h.pick([0, 20, 45, 69]);
    return fill(h, id, '100 个 100 个地数：' + a + '，' + (a + 100) + '，' + (a + 200) + '，□。下一数是几？',
      a + 300, '在最后一个数的基础上再添 1 个百。',
      '从 ' + (a + 200) + ' 加 100，得到 ' + (a + 300) + '。个位和十位仍然和原来一样。');
  });

  skill('hundreds_tens_ones', '根据几个百十一个写数', function (h, id) {
    var a = h.int(id, 1, 9), b = h.int(id + 'b', 0, 9), c = h.int(id + 'c', 0, 9), n = a * 100 + b * 10 + c;
    return fill(h, id, a + ' 个百、' + b + ' 个十、' + c + ' 个一合起来是多少？', n,
      '百写在百位，十写在十位，一写在个位。',
      a + ' 个百是 ' + a * 100 + '，' + b + ' 个十是 ' + b * 10 + '，加上 ' + c + '，合起来是 ' + n + '。');
  });

  skill('thousands_place', '读千位上的数字', function (h, id) {
    var a = h.int(id, 1, 9), b = h.int(id + 'b', 0, 9), c = h.int(id + 'c', 0, 9), d = h.int(id + 'd', 0, 9);
    var n = a * 1000 + b * 100 + c * 10 + d;
    return fill(h, id, n + ' 里面有几个千？', a,
      '从右向左依次是个位、十位、百位、千位。', n + ' 的右起第四位是 ' + a +
      '，这位是千位。所以有 ' + a + ' 个千。', '个');
  });

  skill('make_ten_thousand', '几个千合成一万', function (h, id) {
    var thousands = h.int(id, 2, 9);
    var scene = h.pick(['仓库要备足一万张纸', '展览要凑齐一万张票', '学校要收集一万粒种子']);
    return fill(h, id, scene + '。已有 ' + thousands + ' 千，还差几个千？', 10 - thousands,
      '先想一万里面有几个千。', '10 个千合成一万，已经有 ' + thousands + ' 个千，还差 10 − ' + thousands +
      ' = ' + (10 - thousands) + ' 个千。', '个');
  });

  function chineseNumber(a, b, c, d) {
    var digits = '零一二三四五六七八九';
    var values = [a, b, c, d], units = ['千', '百', '十', ''];
    var result = '', hasZero = false;
    values.forEach(function (v, i) {
      if (v) {
        if (hasZero) result += '零';
        if (v !== 1 || i !== 2 || result) result += digits.charAt(v);
        result += units[i];
        hasZero = false;
      } else if (result) {
        hasZero = true;
      }
    });
    return result || '零';
  }

  skill('write_number', '读中文写有零的数', function (h, id) {
    var a = h.int(id, 1, 9), b = h.int(id + 'b', 1, 9), d = h.int(id + 'd', 0, 9);
    var hasThousands = h.pick([true, false]);
    var parts = hasThousands ? h.pick([[a, b, 0, d], [a, 0, b, 0], [a, 0, 0, d]]) : [0, a, 0, d];
    var n = 1000 * parts[0] + 100 * parts[1] + 10 * parts[2] + parts[3];
    var words = chineseNumber(parts[0], parts[1], parts[2], parts[3]);
    var places = ['千位', '百位', '十位', '个位'];
    var shown = parts.map(function (v, i) { return places[i] + '写 ' + v; }).slice(hasThousands ? 0 : 1);
    return fill(h, id, '把“' + words + '”写成数字。', n,
      '先找到读到的数位。没有数量的数位写 0 占位置。', '“' + words + '”里，' +
      shown.join('，') + '，写作 ' + n + '。末尾的 0 要写出来，读数时不用读。');
  });

  skill('read_number', '读中间或末尾有零的数', function (h, id) {
    var a = h.int(id, 1, 9), b = h.int(id + 'b', 1, 9);
    var withOnes = h.pick([true, false]), total = a * 1000 + (withOnes ? b : b * 100);
    var answer = withOnes ? chineseNumber(a, 0, 0, b) : chineseNumber(a, b, 0, 0);
    var wrong = withOnes ? [chineseNumber(a, 0, b, 0), chineseNumber(a, b, 0, 0)] :
      [chineseNumber(a, 0, 0, b), chineseNumber(a, 0, b, 0)];
    return choose(h, id, total + ' 怎么读？', answer, wrong,
      '从千位向右读。遇到中间和末尾的 0，想一想各怎么处理。',
      withOnes ? '先读 ' + chineseNumber(a, 0, 0, 0) + '。百位、十位连着两个 0，中间只读一个“零”，最后读个位。' :
        '先读千位，再读百位。十位和个位在末尾，都是 0，不读出来。');
  });

  function squareGrid(x, y, columns, rows, step, color) {
    var w = columns * step, h = rows * step, svg = rect(x, y, w, h, color), i;
    for (i = 0; i <= columns; i++) svg += line(x + step * i, y, x + step * i, y + h, '#334155', 0.55);
    for (i = 0; i <= rows; i++) svg += line(x, y + step * i, x + w, y + step * i, '#334155', 0.55);
    return svg;
  }

  skill('place_blocks', '数百格板十格条和小方块', function (h, id) {
    var a = h.int(id, 1, 5), b = h.int(id + 'b', 0, 6), c = h.int(id + 'c', 0, 9);
    var svg = '', i;
    for (i = 0; i < a; i++) svg += squareGrid(16 + i * 42, 18, 10, 10, 3, '#bfdbfe');
    for (i = 0; i < b; i++) svg += squareGrid(16 + i * 35, 67, 10, 1, 3, '#bbf7d0');
    for (i = 0; i < c; i++) svg += squareGrid(16 + i * 13, 106, 1, 1, 3, '#fde68a');
    svg += label(120, 58, '百格板') + label(120, 88, '十格条') + label(120, 128, '小方块');
    return fill(h, id, '每块大板是 100，每根长条是 10，每个小方块是 1。合起来是多少？',
      a * 100 + b * 10 + c, '按百、十、一分开数，把每种的数目写进对应的数位。',
      '有 ' + a + ' 块百格板、' + b + ' 根十格条、' + c + ' 个小方块。' + (a * 100) +
      ' + ' + (b * 10) + ' + ' + c + ' = ' + (a * 100 + b * 10 + c) + '。', '',
      h.svg(svg, a + ' 块百格板、' + b + ' 根十格条、' + c + ' 个小方块。'));
  });

  skill('compare_place', '按数位比大小', function (h, id) {
    var lower = h.int(id, 200, 899), place = h.pick([1, 10, 100]);
    var diff = h.pick([-1, 0, 1]) * place, other = lower + diff;
    var symbol = diff < 0 ? '＞' : diff === 0 ? '＝' : '＜';
    var s = String(lower), t = String(other), p = 0;
    while (p < s.length && s.charAt(p) === t.charAt(p)) p++;
    return choose(h, id, lower + ' □ ' + other + '，□ 里填哪个符号？', symbol,
      ['＞', '＜', '＝'].filter(function (v) { return v !== symbol; }),
      '先比百位，百位相同再往右比。',
      diff === 0 ? '三个数位上的数字都相同，所以填等号。' : '从左往右，先在' + ['百位', '十位', '个位'][p] +
      '看到不同：' + s.charAt(p) + ' 和 ' + t.charAt(p) + '。所以 ' + lower + ' ' + symbol + ' ' + other + '。');
  });

  unit('zh-v2-wan-yi-nei-shu-de-ren-shi', '万以内数的认识', '🔢', '跳着数，看懂数位，读写和比较大数。', '万数云原', '千位星野',
    [['🧊', '方块坪'], ['🏔️', '万数峰']], [
      ['跳着数', '数 5 个、10 个或 100 个，可以一次加这么多。每次要用同一个步长。'],
      ['个位到千位', '从右向左是个位、十位、百位、千位。10 个千是一万。'],
      ['读写含零的数', '没有数量的数位写 0。中间连续几个 0 只读一个，末尾的 0 都不读。'],
      ['比较大小', '位数多的数更大。位数相同时，从最高位起，一位一位比。']
    ], [
      level('跳着数更快', 'skip_fives skip_tens skip_hundreds', ['skip-counting-by-5s', 'skip-counting-by-10s', 'skip-counting-by-100s'],
        '按相同的间隔跳着数，会比一个一个数快。每一步都从刚数到的数继续往下数。', '下一数 = 当前数 + 每次增加的数',
        '从 870 开始，100 个 100 个地数', ['先加 100 到 970。', '再加 100 到 1070。', '再加 100 到 1170。'], '过了 999 以后，数可以有千位。'),
      level('用方块认识数位', 'hundreds_tens_ones place_blocks thousands_place', ['hundreds--tens--and-ones', 'place-value-blocks'],
        '图中一小格当作一个一。一条有十小格，一板有一百小格。', '10 个一 = 1 个十，10 个十 = 1 个百',
        '3 块百格板、0 根十格条、6 个小方块', ['3 块百格板是 300。', '没有十格条，十位写 0。', '再加 6 个一，写成 306。'], '中间空着的十位不能省掉。'),
      level('读数写数到一万', 'write_number read_number make_ten_thousand', ['writing-numbers-to-1000'],
        '读写四位数，要从千位开始看。数位里没有数量时，用 0 把那个位置留住。', '10 个千 = 1 万，写作 10000。',
        '读写四千零七', ['千位写 4。', '百位和十位都没有，分别写 0。', '个位写 7，得到 4007，中间只读一个“零”。'], '末尾的 0 在写数时要写，读数时不读。'),
      level('从高位开始比', 'compare_place thousands_place', ['comparing-numbers-within-1000'],
        '两个数位数一样多，就从最高位比。第一个不同的数位决定大小。', '先比最高位，再逐位向右。',
        '比较 527 和 572', ['百位都是 5。', '十位是 2 和 7，2 比 7 小。', '所以 527 ＜ 572，不必再比个位。'], '看到个位更大，也要先看高位的比较结果。'),
      level('大数数位挑战', 'skip_hundreds place_blocks write_number read_number make_ten_thousand compare_place', [],
        '数位告诉我们这一位上有几个千、百、十或一。读写和比较时都可以把数字放进数位里看。', '一百是 100，一千是 1000，一万是 10000。',
        '比较 3010 和 3100', ['两数都是四位数，千位都为 3。', '3010 的百位为 0，3100 的百位为 1。', '所以 3010 ＜ 3100。'], '写数要从高位写起，没有数量的数位用 0。')
    ]);

  // 克和千克
  skill('mass_estimate', '估计物体有多重', function (h, id) {
    var a = h.pick([['一个苹果', 200, '克'], ['一块橡皮', 20, '克'], ['一个鸡蛋', 50, '克'],
      ['一根香蕉', 150, '克'], ['一支铅笔', 6, '克'], ['一个橘子', 160, '克'], ['一块小饼干', 12, '克'],
      ['一片面包', 30, '克'], ['一颗草莓', 20, '克'], ['一袋大米', 5, '千克'], ['一个西瓜', 4, '千克'],
      ['一条成年金毛犬', 30, '千克'], ['一辆儿童自行车', 10, '千克'], ['一桶饮用水', 18, '千克'],
      ['一张单人木桌', 15, '千克'], ['一只小猫', 3, '千克'], ['一袋面粉', 2, '千克'], ['一个大南瓜', 6, '千克']]);
    var other = a[2] === '克' ? '千克' : '克';
    return choose(h, id, a[0] + '约重 ' + a[1] + '（ ）。选合适的单位。', a[2], [other],
      '拿重 1 千克的物品作参照，想想谁更重。',
      a[0] + '约重 ' + a[1] + ' ' + a[2] + '。' +
      (a[2] === '克' ? '它明显比 1 千克轻，' + a[1] + ' 千克太重。' : '它比 1 千克重，' + a[1] + ' 克太轻。'));
  });

  skill('mass_scale', '从平衡的天平称质量', function (h, id) {
    var a = h.pick([50, 100, 200, 500]), b = h.pick([50, 100, 200, 500]);
    var object = h.pick(['米袋', '蔬菜', '糖袋', '书本']);
    var svg = line(120, 58, 120, 115, '#334155', 4) + line(98, 116, 142, 116, '#334155', 4) +
      line(55, 58, 185, 58, '#334155', 3) + line(55, 59, 55, 87, '#334155') + line(185, 59, 185, 87, '#334155') +
      rect(25, 91, 62, 7, '#2563eb') + rect(150, 91, 76, 7, '#2563eb') +
      rect(31, 67, 47, 24, '#bbf7d0') + label(54, 84, object) +
      rect(151, 67, 36, 24, '#fde68a') + label(169, 83, a + ' 克', 10) +
      rect(188, 67, 36, 24, '#fde68a') + label(206, 83, b + ' 克', 10);
    return fill(h, id, '天平平衡。右盘是 ' + a + ' 克和 ' + b + ' 克的砝码，' + object + '重多少克？', a + b,
      '天平平衡，两盘总质量一样。', '两个砝码共重 ' + a + ' + ' + b + ' = ' + (a + b) + ' 克。' +
      object + '和它们一样重。' + (a + b === 1000 ? '1000 克也就是 1 千克。' : ''), '克',
      h.svg(svg, '天平平衡，一边是' + object + '，另一边是 ' + a + ' 克和 ' + b + ' 克的砝码。'));
  });

  skill('mass_pair', '用砝码凑一千克', function (h, id) {
    var a = 50 * h.int(id, 2, 18);
    return fill(h, id, '两个砝码共重 1 千克。一个重 ' + a + ' 克，另一个重多少克？', 1000 - a,
      '先把两砝码的总质量换成克。', '1 千克是 1000 克。减掉已知砝码的 ' + a + ' 克，另一个重 ' +
      (1000 - a) + ' 克。', '克');
  });

  skill('kilo_to_grams', '千克换算成克', function (h, id) {
    var kg = h.int(id, 1, 12), item = h.pick(['大米', '面粉', '玉米', '水果']);
    return fill(h, id, kg + ' 千克' + item + '有多少克？', kg * 1000,
      '每 1 千克都换成 1000 克。', kg + ' 千克就是 ' + kg + ' 个 1000 克，合 ' + (kg * 1000) + ' 克。', '克');
  });

  skill('mass_mixed', '把两种质量单位合成克', function (h, id) {
    var kg = h.int(id, 1, 6), grams = 50 * h.int(id + 'g', 1, 19);
    return fill(h, id, '袋子里有 ' + kg + ' 千克 ' + grams + ' 克的豆子。合多少克？', kg * 1000 + grams,
      '先换算整千克，再加上零头的克数。', kg + ' 千克是 ' + (kg * 1000) + ' 克。再加 ' + grams +
      ' 克，合 ' + (kg * 1000 + grams) + ' 克。', '克');
  });

  unit('zh-v2-ke-he-qian-ke', '克和千克', '⚖️', '估一估物体的质量，用砝码称一称。', '衡石竹院', '质量星秤',
    [['🍐', '鲜果铺'], ['🪙', '砝码台']], [
      ['用克称轻物品', '克是质量单位，常用来称较轻的物品。一枚小回形针约重 1 克。'],
      ['用千克称较重的东西', '千克比克大，常用来称米袋、西瓜或书包。1 千克等于 1000 克。'],
      ['看天平是否平衡', '两边一样重，天平就平衡。把砝码的质量相加，就知道另一边的物品有多重。'],
      ['单位换算', '1 千克换成 1000 克，几千克就是几个 1000 克。要把质量相加，先看用的是不是同一种单位。']
    ], [
      level('估一估有多重', 'mass_estimate mass_pair', ['estimating-mass'],
        '常见物品的质量可以帮我们估计。先想它比一千克轻很多，还是比一千克重。', '1 千克 = 1000 克',
        '给一个苹果选单位', ['拿起一个苹果，再想想一袋 1 千克的大米。', '苹果比整袋大米轻得多。', '一个苹果大约重 200 克。'], '千克是较大的单位，不能只看数字大小。'),
      level('看天平称质量', 'mass_scale mass_pair', ['measure-mass'],
        '天平平衡说明两边一样重。一个盘里放物品，另一个盘里放的砝码可以合起来算质量。', '平衡时，物品质量 = 砝码总质量',
        '两枚 500 克的砝码', ['天平的一边放物品，另一边放两枚砝码。', '平衡后算 500 + 500 = 1000 克。', '物品重 1000 克，也就是 1 千克。'], '有几个砝码就要算几个，别漏加一个。'),
      level('千克换算成克', 'kilo_to_grams mass_mixed', ['converting-larger-units-to-smaller-units--grams-and-kilograms-'],
        '用不同单位，可以表示同一个质量。每 1 千克都能换成 1000 克。', '3 千克 = 3000 克',
        '2 千克 250 克合多少克', ['把 2 千克换成 2000 克。', '250 克已经是克，不用换。', '2000 + 250 = 2250 克。'], '把整千克换好以后，别漏掉剩下的克数。'),
      level('称重换算挑战', 'mass_estimate mass_scale mass_pair kilo_to_grams mass_mixed', [],
        '选单位时先想物品有多重。要计算或比较时，先把几个量换成同一种单位。', '把千克换成克后再相加或比较。',
        '比 1 千克和 900 克', ['1 千克换成 1000 克。', '1000 克比 900 克多 100 克。', '因此 1 千克更重。'], '不能直接拿 1 和 900 比。')
    ]);

  global.MathContent.register('g2', {
    id: 'g2',
    slug: 'zh-grade-2',
    title: '二年级',
    order: 2,
    khanRef: '可汗中文版 · 二年级',
    khanUrl: 'https://zh.khanacademy.org/math/zh-grade-2',
    realm: { ascend: '童算云庭', galaxy: '启算星域' },
    units: units,
    skills: skills
  });
})(window);
