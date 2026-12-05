/* 数学冒险课程内容：四年级。覆盖可汗中文版 13 个单元、109 个不同的练习。 */
(function (global) {
  'use strict';

  var units = [];
  var skills = {};

  function skill(name, title, make) {
    var id = 'g4_' + name;
    skills[id] = { title: title, make: function (h) { return make(h, id); } };
  }

  function options(hint, explanationHtml, visualHtml) {
    return { hint: hint, explanationHtml: explanationHtml, visualHtml: visualHtml || '' };
  }

  function number(h, id, prompt, answer, hint, why, visual) {
    var opts = options(hint, why, visual);
    opts.numericValue = Number(answer);
    return h.keypad(id, prompt, answer, opts);
  }

  function choice(h, id, prompt, answer, wrong, hint, why, visual) {
    var opts = options(hint, why, visual);
    opts.optionLimit = wrong.length + 1;
    return h.choice(id, prompt, answer, wrong, opts);
  }

  function steps(h, id, prompt, ordered, wrong, hint, why, visual) {
    var chips = ordered.concat(wrong).map(function (label, i) {
      return { id: 'p' + i, labelHtml: h.fmt(label) };
    });
    var q = h.steps(id, prompt, chips, ordered.map(function (_, i) { return 'p' + i; }), why, visual);
    q.hint = hint;
    return q;
  }

  function level(title, names, khan, intro, rule, example, walk, tip) {
    return {
      title: title,
      skills: names.split(' ').map(function (name) { return 'g4_' + name; }),
      khan: khan ? khan.split(' ') : [],
      lesson: { intro: intro, formulaHtml: rule, exampleTitle: example, exampleSteps: walk, tip: tip }
    };
  }

  function unit(slug, title, icon, subtitle, ascend, galaxy, landmarks, guide, levels) {
    var id = 'g4_u' + (units.length + 1);
    levels.forEach(function (entry, i) {
      entry.isBoss = i === levels.length - 1;
      entry.id = id + (entry.isBoss ? '_boss' : '_l' + (i + 1));
      entry.icon = entry.isBoss ? '🏆' : icon;
    });
    units.push({
      id: id, khan: 'x4d57c45ad7c8710d:' + slug, title: title, icon: icon, subtitle: subtitle,
      realm: { ascend: ascend, galaxy: galaxy },
      landmarks: landmarks.map(function (entry) { return { ico: entry[0], text: entry[1] }; }),
      guidebook: guide.map(function (entry) { return { title: entry[0], body: entry[1] }; }),
      levels: levels
    });
  }

  function line(x1, y1, x2, y2, color) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
      '" stroke="' + (color || '#334155') + '" stroke-width="2" />';
  }

  function label(x, y, value) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="12" fill="#172554">' + value + '</text>';
  }

  function rect(x, y, w, height, color) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + height +
      '" fill="' + color + '" stroke="#64748b" />';
  }

  function compare(a, b) {
    return a === b ? '=' : a < b ? '<' : '>';
  }

  function compareQuestion(h, id, left, right, sign, hint, why, visual) {
    return choice(h, id, left + ' ○ ' + right + '，圆圈里填哪个符号？', sign,
      ['<', '=', '>'].filter(function (s) { return s !== sign; }), hint, why, visual);
  }

  // 一、大数的认识
  var digits = '零一二三四五六七八九';

  skill('written_large', '读写含零的大数', function (h, id) {
    var thousands = h.int(id, 1, 9), tens = h.int(id + '_t', 1, 9), ones = h.int(id + '_o', 1, 9);
    var group = thousands * 1000 + tens * 10;
    var word = digits[thousands] + '千零' + digits[tens] + '十';
    var higher = h.pick(['万', '亿']), scale = higher === '万' ? 10000 : 100000000;
    return number(h, id, '用数字写出' + word + higher + '零' + digits[ones] + '。', group * scale + ones,
      '先写“' + higher + '”前面的一级，再把低位各级补足四位。',
      word + higher + '表示 ' + group + ' 个' + higher + '，末尾的零和末尾的' + digits[ones] +
      '提示低位只有个位有数，所以写作 ' + (group * scale + ones) + '。');
  });

  skill('large_compare', '从高位比较大数', function (h, id) {
    var lead = h.int(id, 12, 89) * 10000;
    var reverse = h.pick([true, false]);
    var lo = lead + 3980, hi = lead + 4102;
    return compareQuestion(h, id, reverse ? hi : lo, reverse ? lo : hi, reverse ? '>' : '<',
      '位数相同就从最高位开始，找到第一对不相同的数字。',
      '万级相同，个级的千位分别是 3 和 4。千位先决定大小，所以 ' + lo + ' 小于 ' + hi + '。');
  });

  skill('large_digit', '比较相同数字的位值', function (h, id) {
    var d = h.int(id, 2, 9);
    var places = h.pick([['十万', 100000, '万', 10000], ['百万', 1000000, '千', 1000], ['亿', 100000000, '百万', 1000000]]);
    var n = d * (places[1] + places[3]) + 8;
    return number(h, id, '在 ' + n + ' 中，' + places[0] + '位上的 ' + d + ' 是' + places[2] + '位上的 ' + d + ' 的几倍？',
      places[1] / places[3], '先把两个数字分别写成它们实际表示的数。',
      '这两个 ' + d + ' 分别表示 ' + (d * places[1]) + ' 和 ' + (d * places[3]) + '。前者除以后者等于 ' + places[1] / places[3] + '。');
  });

  skill('large_story', '用相同单位比较人数', function (h, id) {
    var a = h.int(id, 100, 850), difference = h.int(id + '_b', 100, 9900);
    var grew = h.pick([true, false]), last = a * 10000, current = last + (grew ? difference : -difference);
    return choice(h, id, '去年某展馆接待 ' + a + ' 万人次，今年接待 ' + current + ' 人次。哪一年较多？',
      grew ? '今年' : '去年', [grew ? '去年' : '今年', '一样多'], '把“万”换成人次，再比较原来的两个数量。',
      a + ' 万是 ' + last + '。今年比去年' + (grew ? '多' : '少') + ' ' + difference + ' 人次，所以' +
      (grew ? '今年' : '去年') + '较多。');
  });

  skill('round_wan', '四舍五入到万位', function (h, id) {
    var a = h.int(id, 104, 998), b = h.int(id + '_tail', 1, 9999);
    var up = b >= 5000 ? 1 : 0;
    return number(h, id, '将 ' + (a * 10000 + b) + ' 四舍五入到万位，约是多少万？', a + up,
      '看万位右边紧挨着的千位。',
      '千位是 ' + Math.floor(b / 1000) + '，' + (up ? '满 5 就向万位进 1' : '小于 5，直接舍去万位后面的数') +
      '，所以约为 ' + (a + up) + ' 万。');
  });

  skill('round_yi', '四舍五入到亿位', function (h, id) {
    var a = h.int(id, 1, 19), b = h.int(id + '_digit', 0, 9);
    var n = a * 100000000 + b * 10000000 + 329000;
    var result = a + (b >= 5 ? 1 : 0);
    return choice(h, id, n + ' 四舍五入到亿位是多少？', result + ' 亿',
      [(result === a ? a + 1 : a) + ' 亿', result + ' 万'], '亿位右边是千万位。',
      '千万位是 ' + b + '，' + (b >= 5 ? '要向亿位进 1' : '亿位保持原数') +
      '。其余数位改写为 0，就得到 ' + result + ' 亿。');
  });

  skill('round_people', '报告客流近似数', function (h, id) {
    var a = h.int(id, 31, 700), b = h.int(id + '_tail', 1000, 9800);
    var rounded = a + (b >= 5000 ? 1 : 0);
    return choice(h, id, '景区全年接待 ' + (a * 10000 + b) + ' 人次。公告要求四舍五入到万位，应怎样写？',
      '约 ' + rounded + ' 万人次', ['约 ' + (rounded === a ? a + 1 : a) + ' 万人次', '约 ' + rounded * 10 + ' 万人次'],
      '公告只保留到万位，先分出多出来的不足一万人次的部分。',
      '超出 ' + a + ' 万的部分是 ' + b + ' 人次，' + (b >= 5000 ? '至少半万，取相邻较大的整万数' : '不足半万，取相邻较小的整万数') + '。');
  });

  unit('zh-v2-da-shu-de-ren-shi', '大数的认识', '🔢', '按数级读写大数，用数位比较大小和求近似数。', '万数书岭', '亿数星海',
    [['🏯', '数位楼'], ['🌉', '亿万桥']],
    [
      ['数位顺序表', '从右向左每四位一级。个级是个、十、百、千位，万级是万、十万、百万、千万位，亿级从亿位开始，也按个、十、百、千排列。'],
      ['读写大数', '从最高级读起，在万级和亿级后加上“万”和“亿”。每级末尾的 0 不读，级中间的一个 0 或连续几个 0 只读一个“零”。'],
      ['大数怎么比', '位数不同时，位数多的数大。位数相同就从最高位比，第一处不同的数位决定大小。'],
      ['整万和近似数', '4080000 正好是 408 万。求近似数时看保留位右边一位，满五进一，余位写 0。']
    ], [
      level('分级读写', 'written_large large_digit', 'numbers-in-written-form comparing-multi-digit-numbers-pv-challenge',
        '同一个数字站在不同数位上，表示的数量会变。分好个级、万级、亿级，就能把很长的数分段读写。',
        '数位顺序表（从高到低）<br>亿级：千亿、百亿、十亿、亿<br>万级：千万、百万、十万、万<br>个级：千、百、十、个',
        '读 30400008', ['从右边数四位一组，分成 3040 和 0008。', '万级写着 3040，读“三千零四十万”。', '个级只在个位有 8，接着读“零八”。'], '跨级需要补读零时只读一次，万级末尾的 0 不另读。'),
      level('大数排大小', 'large_compare large_story', 'comparing-multi-digit-numbers compare-multi-digit-numbers-word-problems',
        '比较记录里的大数，先统一计数单位。位数一样时，高位代表的数量更大，应该先比高位。',
        '先比位数，再从最高位往低位比。', '比较 402 万和 4020300',
        ['把 402 万写成 4020000。', '万级相同，个级分别是 0000 和 0300。', '后者的百位多 3，所以 402 万较小。'], '数字带“万”时，别只拿前面的数字与另一个数比较。'),
      level('大数近似值', 'round_wan round_yi round_people', 'rounding_whole_numbers rounding-whole-numbers-2 round-whole-numbers-word-problems',
        '要看出大致规模，可以把零散的数量取成较近的整万或整亿。两边一样近时，约定取较大的那个。',
        '保留位右边一位小于 5 就舍去，满 5 就进 1。', '把 4086200 约到万位',
        ['万级是 408，确定要保留到万位。', '右边的千位是 6，满 5。', '万位进 1，写作 4090000，也就是 409 万。'], '约到亿位要看千万位，不能跳到更低的数位找 5。'),
      level('大数挑战', 'written_large large_digit large_story round_wan round_yi', '',
        '大数的读写、比较和取近似数都从找数位开始。先看清单位和题目要保留的位置，再动手计算。',
        '四位一分级，比较看高位，取近似数看保留位的右邻。', '比较并估计 6500800 和 650 万',
        ['把 650 万写成 6500000。', '6500800 多 800，所以原数更大。', '千位是 0，取到万位仍约为 650 万。'], '两个数约到同一数值，原来的两个数仍可能不同。')
    ]);


  // 二、角的度量
  function lineFigure(h, kind, tilt, a, b, pointOnly) {
    var ink = '#2563eb', y = 75 + tilt;
    var start = kind === 2 ? 24 : 65, end = kind === 0 ? 175 : 215;
    var dy = Math.round((end - 120) * tilt / 95);
    var yStart = 75 + Math.round((start - 120) * tilt / 95);
    var svg = pointOnly ? '' : line(start, yStart, end, 75 + dy, ink);
    if (!pointOnly && kind !== 0) svg += '<path d="M205 ' + (69 + dy) + 'L215 ' + (75 + dy) + 'L205 ' + (81 + dy) + '" fill="none" stroke="#2563eb" stroke-width="2"/>';
    if (!pointOnly && kind === 2) svg += '<path d="M34 ' + (yStart - 6) + 'L24 ' + yStart + 'L34 ' + (yStart + 6) + '" fill="none" stroke="#2563eb" stroke-width="2"/>';
    if (pointOnly) return h.svg(h.dot(120, y, ink, a), '点 ' + a);
    if (kind === 2) svg += h.dot(72, 75 - Math.round(48 * tilt / 95), ink, a);
    else svg += h.dot(start, yStart, ink, a);
    svg += h.dot(175, 75 + Math.round(55 * tilt / 95), ink, b);
    return h.svg(svg, '经过 ' + a + '、' + b + ' 的线，箭头表示继续延伸');
  }

  function angleFigure(h, degree, names, ruler) {
    var x = 120, y = 118, r = 96;
    var rad = degree * Math.PI / 180;
    var bx = x + 83 * Math.cos(rad), by = y - 83 * Math.sin(rad);
    var svg = '', numbers = '';
    var i;
    if (ruler) {
      svg += '<path d="M24 118 A96 96 0 0 1 216 118 Z" fill="#e0f2fe" stroke="#64748b"/>';
      for (i = 0; i <= 180; i += 5) {
        var a = i * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
        var tick = i % 10 === 0 ? 9 : 4;
        svg += line(x + r * c, y - r * s, x + (r - tick) * c, y - (r - tick) * s);
        if (i % 30 === 0) {
          var down = i === 0 || i === 180 ? 15 : 3;
          numbers += label(x + 76 * c, y - 76 * s + down, i);
          numbers += label(x + 49 * c, y - 49 * s + down, 180 - i);
        }
      }
    }
    svg += line(x, y, 211, y, '#2563eb') + line(x, y, bx, by, '#2563eb');
    svg += '<path d="M203 114L211 118L203 122 M' +
      (x + 75 * Math.cos(rad + 0.05)) + ' ' + (y - 75 * Math.sin(rad + 0.05)) + 'L' + bx + ' ' + by + 'L' +
      (x + 75 * Math.cos(rad - 0.05)) + ' ' + (y - 75 * Math.sin(rad - 0.05)) + '" fill="none" stroke="#2563eb"/>';
    if (degree === 90) svg += '<path d="M120 105h13v13" fill="none" stroke="#2563eb"/>';
    if (names) {
      svg += h.dot(187, y, '#2563eb', names[0], 4, 16) + h.dot(x, y, '#2563eb', names[1], -5, 18) +
        h.dot(x + 63 * Math.cos(rad), y - 63 * Math.sin(rad), '#2563eb', names[2], -13, -8);
    } else svg += h.dot(x, y, '#2563eb', '', 0, 0);
    svg += '<g stroke="#e0f2fe" stroke-width="2" paint-order="stroke">' + numbers + '</g>';
    return h.svg(svg.replace(/-?\d+\.\d+/g, function (value) { return String(Math.round(Number(value) * 100) / 100); }), ruler ? '量角器中心与角的顶点重合，蓝色一边指向外圈右端零刻度' : '从同一个顶点出发的两条射线');
  }

  skill('line_kind', '看箭头区分三种线', function (h, id) {
    var kind = h.int(id, 0, 2), tilt = h.int(id + '_tilt', -22, 22);
    var start = h.int(id + '_name', 0, 20), a = 'ABCDEFGHIJKLMNOPQRSTUVWX'[start], b = 'ABCDEFGHIJKLMNOPQRSTUVWX'[start + 2];
    var types = ['线段', '射线', '直线'];
    return choice(h, id, '观察经过 ' + a + '、' + b + ' 的蓝线。图上的每个箭头表示该方向无限延伸。这是什么图形？',
      types[kind], types.filter(function (_, i) { return i !== kind; }),
      '数可以无限延伸的方向，也就是数箭头。', [
        '没有箭头，两端都停在端点上。这样的线有确定的长度，叫线段。',
        '一端停在端点上，另一端有箭头，可以沿箭头一直延伸，这是一条射线。',
        '两端都有箭头，表示向两边无限延伸。经过标出的两个点的是一条直线。'
      ][kind], lineFigure(h, kind, tilt, a, b));
  });

  skill('draw_line', '过一点画射线或直线', function (h, id) {
    var a = 'ABCDEFGHIJKLMNOPQRSTUVWX'[h.int(id, 0, 23)];
    var ray = h.pick([true, false]);
    var descriptions = ['从该点向两边无限延伸', '以该点为端点，向一边无限延伸', '以该点为端点，画到 4 厘米处停下'];
    var n = ray ? 1 : 0;
    return choice(h, id, '怎样画一条' + (ray ? '以 ' + a + ' 为端点的射线' : '经过点 ' + a + ' 的直线') + '？',
      descriptions[n], descriptions.filter(function (_, i) { return i !== n; }),
      ray ? '射线的端点要画在哪？几个方向可以延伸？' : '想想直线有没有停下的地方。',
      ray ? a + ' 是射线的起点，只向选定的一边无限延伸。' : '过 ' + a + ' 选一个方向后，把线向两边延伸，就得到一条过 ' + a + ' 的直线。',
      lineFigure(h, 0, 0, a, '', true));
  });

  skill('vertex', '找角的顶点和边', function (h, id) {
    var i = h.int(id, 0, 20), names = 'ABCDEFGHIJKLMNOPQRSTUVWX'.slice(i, i + 3);
    var d = h.int(id + '_angle', 5, 15) * 10;
    return choice(h, id, '图中哪一点是角的顶点？（' + names.split('').join('、') + '）', names[1], [names[0], names[2]],
      '沿着蓝色的两条边往回找，找它们共同的起点。',
      '两条蓝色射线都从 ' + names[1] + ' 出发，它们是角的两条边，共同端点就是顶点。', angleFigure(h, d, names, false));
  });

  skill('name_angle', '用三个字母表示角', function (h, id) {
    var i = h.int(id, 0, 20), s = 'ABCDEFGHIJKLMNOPQRSTUVWX'.slice(i, i + 3);
    var a = s[0], b = s[1], c = s[2];
    return choice(h, id, '图中的角经过 ' + a + '、' + b + '、' + c + ' 三个标记点，哪个角名正确？',
      '∠' + a + b + c, ['∠' + b + a + c, '∠' + a + c + b],
      '先找到射线的共同端点，把这个字母放在中间。',
      '顶点是 ' + b + '，两边分别经过 ' + a + ' 和 ' + c + '，所以写成 ∠' + a + b + c + '，也可反过来写成 ∠' + c + b + a + '。',
      angleFigure(h, 65, s, false));
  });

  skill('measure_angle', '从量角器读角度', function (h, id) {
    var d = h.int(id, 4, 32) * 5;
    return number(h, id, '读量角器外圈，蓝色的一边对着右端的 0°，另一边对着多少度？（两条边围成的角是' +
      (d < 90 ? '锐角' : d === 90 ? '直角' : '钝角') + '，每小格 5°。）', d,
      '从右端的 0° 开始，沿同一圈刻度找另一条蓝线。',
      '中心与顶点对齐，右端外圈从 0° 开始。另一边对准外圈 ' + d + '° 的刻度，故角的度数为 ' + d + '°。', angleFigure(h, d, '', true));
  });

  skill('draw_angle', '排列量角器画角步骤', function (h, id) {
    var d = h.int(id, 4, 30) * 5;
    return steps(h, id, '用量角器画 ' + d + '° 的角。按先后顺序选择步骤。',
      ['画一条射线，标出端点', '量角器中心对端点，零刻度线对射线', '从重合的一边起读，在 ' + d + '° 的刻度处点点',
        '从端点经过所标的点画第二条射线'], ['把量角器中心对准射线上的任意一点'],
      '先画好角的一边，下一步才能决定量角器放在哪里。',
      '先用第一条射线确定顶点和零刻度方向，再找到 ' + d + '° 的刻度。把顶点与所标的点连成射线，张开的角就是 ' + d + '°。');
  });

  skill('angle_class', '按度数判断角的类别', function (h, id) {
    var d = h.pick([15, 25, 35, 45, 55, 65, 75, 85, 90, 95, 105, 115, 125, 135, 145, 155, 165, 175, 180, 360]);
    var names = ['锐角', '直角', '钝角', '平角', '周角'];
    var i = d < 90 ? 0 : d === 90 ? 1 : d < 180 ? 2 : d === 180 ? 3 : 4;
    return choice(h, id, d + '° 的角属于哪一类？', names[i], names.filter(function (_, j) { return j !== i; }).slice(i < 3 ? 0 : 1, i < 3 ? 3 : 4),
      '用 90° 和 180° 作界线，转满一整圈是 360°。',
      ['它比 90° 小，是锐角。', '它等于 90°，是直角。', '它在 90° 与 180° 之间，是钝角。',
        '它正好是 180°，两边在同一条直线上，方向相反。', '它正好转了一圈，等于 360°，是周角。'][i]);
  });

  unit('zh-v2-jiao-de-du-liang', '角的度量', '📐', '认识三种线，用量角器量角、画角并判断角的类别。', '量角云台', '度量星港',
    [['🧭', '量角台'], ['📍', '射线亭']],
    [
      ['三种线', '线段有两个端点，可以量出长度。射线有一个端点，向一端无限延伸。直线没有端点，向两端无限延伸。'],
      ['顶点和边', '从一点引出两条射线，就形成一个角。可以用编号写成 ∠1，也可以写成 ∠ABC，这时 B 是顶点。'],
      ['量角器的读法', '中心对顶点，零刻度线对一边。用跟这个 0° 同一圈的刻度去读另一边。'],
      ['角的类别', '大于 0° 小于 90° 是锐角，90° 是直角，大于 90° 小于 180° 是钝角。180° 是平角，360° 是周角。']
    ], [
      level('直线射线线段', 'line_kind draw_line', 'recognizing_rays_lines_and_line_segments drawing-lines',
        '端点决定线在图上哪里停下。箭头指向线无限延伸的一端。',
        '两个端点是线段，一个端点是射线，没有端点是直线。', '从点 P 画出一条射线',
        ['把 P 标作固定端点。', '用直尺从 P 出发向右画一段直的线。', '在线的右端加箭头，表示还能继续向右延伸。'], '射线上的另一个标记点可以用来指方向，它不必是端点。'),
      level('角的各部分', 'vertex name_angle', 'angle-basics naming-angles',
        '角由从同一点出发的两条射线组成。两条射线的共同端点叫作顶点。',
        '∠ABC 的顶点是中间的 B。', '给射线 BA 和 BC 形成的角命名',
        ['找到两条射线共同的起点 B。', '两条边上各取一个标记点 A 和 C。', '把 B 写在 A 与 C 之间，得到 ∠ABC 或 ∠CBA。'], '图上只有编号 1 时，可以写 ∠1。'),
      level('量角与画角', 'measure_angle draw_angle', 'measuring_angles drawing-angles',
        '量角时，用量角器比较两边之间张开的程度。画角时，先定一边，再用刻度定位另一边。',
        '中心对顶点，零线对一边，另一边读同圈。', '用量角器画 55°',
        ['画第一条射线，标出端点。', '中心对端点，让射线对齐这一圈的 0°。', '在同圈 55° 的刻度处点一点。', '从端点经过新点画第二条射线。'], '如果画的是锐角，别误读成 125° 的钝角。'),
      level('给角归类', 'angle_class measure_angle', 'benchmark-angles',
        '先用直角作比较，就能分清常见的三类角。还可以观察角的一边转了半圈或一整圈。',
        '锐角 &lt; 90°，直角 90°，90° &lt; 钝角 &lt; 180°，平角 180°，周角 360°。', '给 135° 的角分类',
        ['先和 90° 比，135° 大于 90°。', '再和 180° 比，135° 小于 180°。', '落在两者之间，所以是钝角。'], '180° 已经是平角，钝角到不了 180°。'),
      level('量角挑战', 'line_kind name_angle measure_angle draw_angle angle_class', '',
        '量角和画角之前，先认顶点和两条射线。读出度数后，用角的类别检查有没有读反。',
        '看顶点 → 找零线 → 读同圈 → 验角的类别。', '为什么应读 40° 而非 140°',
        ['顶点对着量角器中心。', '从一边对准的 0° 沿同圈数到 40°。', '两边张开不到直角，40° 与观察一致。'], '内圈和外圈各有一个 0°，要找与角的一边重合的那个。')
    ]);

  // 三、三位数乘两位数
  skill('multiply_parts', '算个位上的部分积', function (h, id) {
    var a = h.int(id, 112, 382), ones = h.int(id + '_ones', 2, 8);
    return number(h, id, a + ' × ' + (40 + ones) + ' 的竖式中，先用第二个因数的个位乘 ' + a + '，第一行部分积是多少？',
      a * ones, '拆开两位数，先取个位上的数字。', '个位是 ' + ones + '，先算 ' + a + ' × ' + ones + ' = ' + a * ones + '。');
  });

  skill('multiply_tens', '算十位上的部分积', function (h, id) {
    var a = h.int(id, 121, 419), t = h.int(id + '_tens', 2, 8);
    return number(h, id, a + ' × ' + (t * 10 + 3) + ' 的竖式中，十位这一行部分积实际是多少？',
      a * t * 10, '十位上的数字表示几个十。', '十位是 ' + t + '，乘的是 ' + (t * 10) + '，所以这一行实际是 ' + a * t * 10 + '。');
  });

  skill('multiply_steps', '拼出竖式的计算顺序', function (h, id) {
    var a = h.int(id, 121, 465), t = h.int(id + '_t', 2, 5), o = h.int(id + '_o', 2, 9);
    return steps(h, id, '按先算个位部分积、再算十位部分积的顺序，完成 ' + a + ' × ' + (t * 10 + o) + '。',
      ['算 ' + a + ' × ' + o + ' = ' + a * o, '算 ' + a + ' × ' + (t * 10) + ' = ' + a * t * 10,
        '相加得 ' + (a * o + a * t * 10)], ['十位的部分积按 ' + a * t + ' 与第一行相加'],
      '第二行表示若干个十，先换成完整的数。', '把两位数拆成 ' + (t * 10) + ' 和 ' + o + '，两份积相加就是原来的积。');
  });

  skill('multiply_zero_middle', '三位数中间有零的乘法', function (h, id) {
    var a = h.int(id, 2, 8) * 100 + h.int(id + '_o', 1, 9);
    var b = h.int(id + '_b', 11, 29);
    return number(h, id, '笔算 ' + a + ' × ' + b + '。', a * b,
      '三位数的十位虽然是 0，也要保留这个数位。',
      a + ' × ' + (b % 10) + ' = ' + a * (b % 10) + '，' + a + ' × ' + (b - b % 10) + ' = ' +
      a * (b - b % 10) + '。两个部分积相加得 ' + a * b + '。');
  });

  skill('multiply_zero_end', '因数末尾有零的乘法', function (h, id) {
    var a = h.int(id, 12, 49), b = h.int(id + '_b', 2, 9);
    return number(h, id, '笔算 ' + (10 * a) + ' × ' + (10 * b) + '。', 100 * a * b,
      '先找出两个因数里各自包含的 10，再算剩下的数。',
      (10 * a) + ' = ' + a + ' × 10，' + (10 * b) + ' = ' + b + ' × 10。' + a + ' × ' + b + ' = ' +
      a * b + '，乘上两个 10 就得 ' + 100 * a * b + '。');
  });

  skill('multiply_estimate', '估算整百乘整十', function (h, id) {
    var a = h.int(id, 105, 795), b = h.int(id + '_b', 16, 94);
    var ar = Math.round(a / 100), br = Math.round(b / 10);
    return number(h, id, '把 ' + a + ' 四舍五入到百位，把 ' + b + ' 四舍五入到十位，再估算两数的积。', ar * br * 1000,
      '第一个数看十位，第二个数看个位。',
      a + ' 约为 ' + ar * 100 + '，' + b + ' 约为 ' + br * 10 + '。这两个近似数相乘得 ' + ar * br * 1000 + '。');
  });

  unit('zh-v2-san-wei-shu-cheng-liang-wei-shu', '三位数乘两位数', '✖️', '从两个部分积理解竖式，学会处理零并估算。', '乘积双峰', '竖式星城',
    [['🧮', '算珠台'], ['🏔️', '整百峰']],
    [
      ['拆开两位数', '把两位数拆成几个十和几个一。分别乘三位数后，把两个部分积相加。'],
      ['十位怎样对齐', '用十位上的数字乘三位数，所得的数表示几个十。写竖式时，从十位写起，也可以在个位补 0。'],
      ['因数里有零', '中间的 0 占着数位，不能删去。末尾的 0 可以化成因数 10，最后再乘回去。'],
      ['估算作检查', '把因数取成容易相乘的近似数，可以看看准确值的大致范围。近似数相乘得到的是估计值。']
    ], [
      level('拆出两个部分积', 'multiply_parts multiply_tens', 'multiplication_4',
        '两位数由十位和个位组成。分别乘这两部分，再相加，数量就完整了。',
        'a × 23 = a × 20 + a × 3。', '用部分积计算 214 × 23',
        ['先算 214 × 3 = 642。', '再算 214 × 20 = 4280。', '合起来是 642 + 4280 = 4922。'], '十位上的 2 表示 20，第二个部分积不能只写作 428。'),
      level('竖式与中间的零', 'multiply_steps multiply_zero_middle', '',
        '竖式先算个位部分积，再算十位部分积。三位数中间的零也占一个数位，进位要从这一位经过。',
        '总积 = 个位部分积 + 十位部分积。', '笔算 306 × 24',
        ['个位部分积是 306 × 4 = 1224。', '十位部分积是 306 × 20 = 6120，写入时对齐十位。', '两行对齐相加得 7344。'], '306 的十位为 0，乘个位产生的进位仍要加到十位。'),
      level('末尾的零与估算', 'multiply_zero_end multiply_estimate', '',
        '末尾的零告诉我们因数含有几个 10。为了估计积的大小，也可以把因数凑成整百、整十。',
        'a × 10 × b × 10 = (a × b) × 100。', '计算并估计 240 × 30',
        ['把 240 和 30 分别写成 24 × 10 与 3 × 10。', '先算 24 × 3 = 72，再乘 100，得到 7200。', '把 240 约成 200，200 × 30 = 6000，估算和准确积都是几千。'], '原数末尾的 0 和估算时补出的 0 有不同来源。'),
      level('笔算乘法挑战', 'multiply_parts multiply_steps multiply_zero_middle multiply_zero_end multiply_estimate', '',
        '遇到三位数乘两位数，先判断能不能利用末尾零，再选笔算方法。估算有助于发现错位。',
        '算两行时分别乘个位、十位，按数位相加。', '检查 418 × 32 的积',
        ['估计 400 × 30 = 12000。', '准确算出两个部分积 836 和 12540。', '相加得 13376，与估计的数量级一致。'], '估算在这里用来检查积的大小，最后应交准确值。')
    ]);


  // 四、平行四边形和梯形
  function quadrilateral(h, kind, w, height) {
    var x = 65, y = 120, top = y - height;
    var shift = kind < 2 ? 0 : 24, inset = kind === 3 ? 25 : 0;
    return h.svg('<polygon points="' + x + ',' + y + ' ' + (x + w) + ',' + y + ' ' +
      (x + w + shift - inset) + ',' + top + ' ' + (x + shift) + ',' + top + '" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>',
      '蓝色四边形，上下两边水平');
  }

  skill('line_relation', '从图中辨别两直线关系', function (h, id) {
    var x = h.int(id, 54, 129), y = h.int(id + '_y', 45, 85), kind = h.int(id + '_kind', 0, 2);
    var svg = line(25, y, 215, y, '#2563eb');
    if (kind === 0) svg += line(25, y + 30, 215, y + 30, '#b45309');
    if (kind === 1) svg += line(x, 18, x, 135, '#b45309') + '<path d="M' + x + ' ' + (y - 10) + 'h10v10" fill="none" stroke="#334155"/>';
    if (kind === 2) svg += line(x - 25, y - 25, x + 45, y + 45, '#b45309');
    var answers = ['互相平行', '互相垂直', '相交但不垂直'];
    return choice(h, id, '图中的蓝线和橙线各表示一条直线。它们是什么关系？',
      answers[kind], answers.filter(function (_, i) { return i !== kind; }),
      '想一想两条线延长后是否相交，相交时看交角。', [
        '两条线同向，始终相隔相同的距离，在同一平面内也不相交，所以互相平行。',
        '相交处的小方角表示 90°，所以两条直线互相垂直。',
        '斜线穿过横线，交角不等于 90°，所以相交但不垂直。'
      ][kind], h.svg(svg + h.dot(x, y, '#2563eb', 'P'), '蓝线经过 P，橙线与蓝线的关系见图'));
  });

  skill('draw_parallel', '用三角尺过点画平行线', function (h, id) {
    var p = 'ABCDEFGHIJKLMNOPQRSTUVWX'[h.int(id, 0, 23)], y = h.int(id + '_y', 38, 83);
    return choice(h, id, '在图中经过点 ' + p + ' 作蓝线的平行线，怎样用三角尺和直尺？',
      '三角尺一边贴蓝线，靠着固定的直尺平移到该边经过点，再沿该边画线',
      ['三角尺一边贴蓝线，沿另一条直角边画经过点的线', '把三角尺绕着这个点转动，任意选一边画线'],
      '平行线要保持方向，移动时不要转动。',
      '固定直尺作导轨，沿直尺平移三角尺，原来贴蓝线的边方向不变。等这条边经过 ' + p + ' 时沿边画线，就得到平行线。',
      h.svg(line(25, 108, 215, 108, '#2563eb') + h.dot(120, y, '#b45309', p), '水平蓝线和线外点 ' + p));
  });

  skill('draw_perpendicular', '过点画垂线与最短线段', function (h, id) {
    var p = 'ABCDEFGHIJKLMNOPQRSTUVWX'[h.int(id, 0, 23)];
    return choice(h, id, '点 ' + p + ' 在直线外。要从 ' + p + ' 向这条直线画最短线段，怎样摆三角尺？',
      '一条直角边贴直线，另一条直角边经过该点',
      ['把斜边贴直线，沿任意一条直角边连向该点', '两条直角边都不贴直线，随意连一个线上的点'],
      '最短的线段与直线相交时会形成哪种角？',
      '点到直线的垂直线段最短。三角尺的两条直角边成 90°，沿经过 ' + p + ' 的边画到直线上就能得到它。');
  });

  skill('trapezoid', '辨认只有一组平行对边的四边形', function (h, id) {
    var kind = h.int(id, 2, 3), w = h.int(id + '_w', 70, 130), height = h.int(id + '_h', 34, 66);
    return choice(h, id, '观察图中蓝色四边形平行的对边组数。它属于哪一类？', kind === 3 ? '梯形' : '平行四边形',
      kind === 3 ? ['平行四边形', '两组对边都不平行的四边形'] : ['梯形', '两组对边都不平行的四边形'],
      '先看上下两边，再看左右两边是否方向相同。',
      kind === 3 ? '上下两边平行。左右两边方向不同，只有一组对边平行，所以是梯形。' :
        '上下两边平行，左右两边也同向且平行。两组对边分别平行，它是平行四边形。', quadrilateral(h, kind, w, height));
  });

  skill('quadrilateral_family', '选出四边形所属的类别', function (h, id) {
    var kind = h.int(id, 0, 1), side = h.int(id + '_side', 42, 65), w = kind === 0 ? side : side + 38;
    var types = ['四边形', '平行四边形', '长方形', '梯形'];
    var outer = h.pick([true, false]);
    if (outer) types[2] = '正方形';
    var correct = [types[0], types[1]];
    if (!outer || kind === 0) correct.push(types[2]);
    return h.multi(id, '一个四边形的四个角都是直角，相邻两边长 ' + w + ' 厘米和 ' + side +
      ' 厘米。从选项中选出它所属的所有类别。', correct, types.filter(function (t) { return correct.indexOf(t) < 0; }),
      options('可以同时符合几个类别。先数平行对边，再看直角和边长。',
        '它有四条边，两组对边分别平行且四角都是直角，所以是四边形、平行四边形和长方形。' +
        (kind === 0 ? '四条边又都相等，所以也是正方形。' : '相邻边长不同，因此它没有正方形的四边相等特征。'),
        quadrilateral(h, kind, w, side)));
  });

  var familyMap = '<div>四边形<br>├ 两组对边分别平行 → 平行四边形<br>│　└ 四角都是直角 → 长方形<br>│　　　└ 四条边也相等 → 正方形<br>└ 只有一组对边平行 → 梯形</div>';
  unit('zh-v2-ping-xing-si-bian-xing-he-ti-xing-2', '平行四边形和梯形', '🔶', '识别平行与垂直，用平行的对边给四边形分类。', '双线书峡', '四边星岛',
    [['🌁', '平行桥'], ['🪜', '梯形台']],
    [
      ['平行', '同一平面内不相交的两条直线叫平行线。图中只画出一部分时，还要想象它们延长后的样子。'],
      ['垂直', '两条直线相交成直角，就说它们互相垂直。直线外一点到这条直线所画的垂直线段最短。'],
      ['按对边来找', '两组对边分别平行的是平行四边形。只有一组对边平行的是梯形。'],
      ['四边形关系图', familyMap + '长方形和正方形是特殊的平行四边形。一个图形可以同时属于多种类别。']
    ], [
      level('平行与垂直', 'line_relation draw_parallel draw_perpendicular', 'recognizing-parallel-and-perpendicular-lines drawing-parallel-and-perpendicular-lines',
        '平行的直线延长也不相交。垂直的直线在交点处形成直角。',
        '平行：同一平面内不相交。垂直：相交成 90°。', '用三角尺过线外点 P 作垂线',
        ['一条直角边贴住已知直线。', '沿已知直线滑动，让另一条直角边经过 P。', '沿经过 P 的边画线，两条线相交成直角。'], '只有相交还不能断定垂直，要检查夹角。'),
      level('四边形的亲缘', 'trapezoid quadrilateral_family', 'recognizing-shapes categorize-quadrilaterals',
        '给四边形分类时，先找两组对边。对边是隔着图形相对的两条边。',
        familyMap, '正方形也是平行四边形吗',
        ['正方形有四条边，上下这组对边平行。', '左右这组对边也平行。', '它符合平行四边形的条件，也是四角为直角的长方形。'], '梯形只有一组平行的对边。'),
      level('四边形挑战', 'line_relation draw_parallel draw_perpendicular trapezoid quadrilateral_family', '',
        '先观察每条边的延伸方向，再考虑角与边的特征。分类可以从范围大的类别逐步细分。',
        '先数平行对边组数，接着看角和边长。', '给四角直、边长 8 厘米和 5 厘米的四边形分类',
        ['两组对边分别平行，属于平行四边形。', '四角都是直角，进一步归为长方形。', '相邻边长不相等，停在长方形这一层。'], '选所属类别时，细分类别成立之后，也要选它所属的大类。')
    ]);

  // 五、除数是两位数的除法
  skill('divide_ten', '整十数除以十', function (h, id) {
    var a = h.int(id, 11, 95);
    return number(h, id, (a * 10) + ' ÷ 10 = □。', a,
      '把被除数想成多少个十。', (a * 10) + ' 里面有 ' + a + ' 个十，所以商是 ' + a + '。');
  });

  skill('divide_factor', '用相同的十简化除法', function (h, id) {
    var a = h.int(id, 2, 9), q = h.int(id + '_q', 3, 27);
    return number(h, id, (a * q * 10) + ' ÷ ' + a * 10 + ' 等于多少？', q,
      '把两个数都用“几个十”表示。', a * q * 10 + ' 是 ' + a * q + ' 个十，' + a * 10 + ' 是 ' + a +
      ' 个十。问有几组，就是 ' + a * q + ' ÷ ' + a + ' = ' + q + '。');
  });

  skill('divide_easy', '用乘法口诀找商', function (h, id) {
    var a = h.int(id, 3, 9), q = h.int(id + '_q', 2, 9);
    return number(h, id, '每 ' + a * 10 + ' 张贴纸装一袋。' + (a * q * 10) + ' 张能装满几袋？', q,
      '想“几袋 × 每袋张数 = 总张数”，用十张作一小组。', '每袋 ' + a + ' 个十张，一共 ' + a * q +
      ' 个十张。因为 ' + a + ' × ' + q + ' = ' + a * q + '，所以能装满 ' + q + ' 袋。');
  });

  skill('divide_zeros', '消去相同个数的末尾零', function (h, id) {
    var d = h.int(id, 2, 9), q = h.int(id + '_q', 12, 57), s = h.pick([10, 100, 1000]);
    return choice(h, id, '把 ' + (d * q * s) + ' ÷ ' + d * s + ' 的两个数都除以 ' + s + '，得到哪个等商算式？',
      '(' + d * q + ' ÷ ' + d + ')', ['(' + d * q + ' ÷ ' + d * s + ')', '(' + d * q * s + ' ÷ ' + d + ')'],
      '等商要求被除数、除数同时缩小相同倍数。', '两数同除以 ' + s + '，问题仍是被除数里有几个除数，化为 ' + d * q + ' ÷ ' + d + '。');
  });

  skill('divide_exact', '两位数除法求商', function (h, id) {
    var d = h.int(id, 12, 39), q = h.int(id + '_q', 12, 24), n = d * q;
    return number(h, id, n + ' ÷ ' + d + ' 的商是多少？', q,
      '先估商的十位，乘回去，再看剩下的数里能放几组。',
      '先取 ' + (q - q % 10) + ' 组，减去 ' + d * (q - q % 10) + ' 后还剩 ' + d * (q % 10) +
      '。还能取 ' + q % 10 + ' 组，合计 ' + q + ' 组。');
  });

  skill('divide_steps', '排序商乘减落', function (h, id) {
    var d = h.int(id, 12, 29), first = h.int(id + '_q', 2, 3);
    var lead = d * first + h.int(id + '_r', 1, 8), tail = h.int(id + '_tail', 2, 9), n = lead * 10 + tail;
    return steps(h, id, '竖式计算 ' + n + ' ÷ ' + d + '。前两位是 ' + lead + '，把第一轮的步骤按顺序排好。',
      ['在十位写商 ' + first, '算 ' + first + ' × ' + d + ' = ' + first * d, '用 ' + lead + ' 减去 ' +
        first * d + '，余 ' + (lead - first * d), '落下个位 ' + tail + ' 得 ' + ((lead - first * d) * 10 + tail)],
      ['在个位写商 ' + first], '前两位已经够除，先商在十位上。',
      '先商，再用商乘除数。相减后落下还没有用过的个位，继续除。');
  });

  function remainderData(h, id) {
    var divisor = h.int(id, 13, 37), quotient = h.int(id + '_q', 4, 22), rest = h.int(id + '_r', 1, divisor - 1);
    return { d: divisor, q: quotient, r: rest, n: divisor * quotient + rest };
  }

  skill('divide_quotient', '有余数的除法求商', function (h, id) {
    var a = remainderData(h, id);
    return number(h, id, '计算 ' + a.n + ' ÷ ' + a.d + '，只填整数商。', a.q,
      '找一个整数商，乘除数后不超过被除数，并且再多 1 就超过。',
      a.d + ' × ' + a.q + ' = ' + a.d * a.q + '，没有超出 ' + a.n + '。再添一组就要 ' + a.d * (a.q + 1) +
      '，太多了，所以商是 ' + a.q + '。');
  });

  skill('divide_remainder', '有余数的除法求余数', function (h, id) {
    var a = remainderData(h, id);
    return number(h, id, a.n + ' ÷ ' + a.d + ' 的整数商是 ' + a.q + '。只填余数。', a.r,
      '先算已经分掉的数量，再用被除数减去它。',
      a.q + ' 组用掉 ' + a.d * a.q + '，还剩 ' + a.n + ' − ' + a.d * a.q + ' = ' + a.r +
      '。余数小于 ' + a.d + '，不能再分一组。');
  });

  skill('divide_trial', '用整十数试商并调小', function (h, id) {
    var t = h.int(id, 2, 5), extra = h.int(id + '_e', 2, 4);
    var d = 10 * t + extra, q = h.int(id + '_q', 5, 8), n = 10 * t * q;
    var result = Math.floor(n / d);
    return number(h, id, '把 ' + d + ' 看作 ' + (10 * t) + '，' + n + ' ÷ ' + d + ' 初试商 ' + q + '。用原除数检验，实际整数商是多少？',
      result, '用原除数乘试商，乘积大于被除数就把商调小。',
      d + ' × ' + q + ' = ' + d * q + '，太大。调到 ' + result + ' 时，乘积是 ' + d * result +
      '，再加一组将超过 ' + n + '，所以整数商为 ' + result + '。');
  });

  unit('zh-v2-chu-shu-shi-liang-wei-shu', '除数是两位数的除法', '➗', '用商不变的规律口算，试商后用乘法检验。', '试商书关', '余数星原',
    [['🚪', '试商门'], ['🎒', '分组站']],
    [
      ['整十数相除', '240 ÷ 30 可以看成 24 个十按每 3 个十为一组。这样就化成 24 ÷ 3。'],
      ['商不变的规律', '被除数和除数同时乘或除以同一个非零数，商不变。去末尾零时，两边去掉的零要一样多。'],
      ['试商和验商', '先把除数看成接近的整十数，再用原除数乘试出的商。乘积太大就调小，减后还够一组就调大。'],
      ['商和余数', '笔算按商、乘、减、落进行。有余数时，被除数 = 商 × 除数 + 余数，余数必须小于除数。']
    ], [
      level('整十口算', 'divide_ten divide_factor divide_easy divide_zeros', 'dividing-by-taking-out-factors-of-10 dividing-by-10 division_0.5 cancelling-zeros-in-division',
        '两个数量可以同时换成“十个一组”的单位。组数或每组份数的关系保持原样。',
        '240 ÷ 30 = 24 ÷ 3 = 8。', '口算 3600 ÷ 90',
        ['3600 有 360 个十，90 有 9 个十。', '同除以 10 得 360 ÷ 9。', '9 × 40 = 360，所以商是 40。'], '只能从两边去掉同样多个零。'),
      level('试商和调整', 'divide_exact divide_trial', 'basic-multi-digit-division estimate-multi-digit-division-problems',
        '除数接近整十数时，可以用它来快速试商。试商以后要用原除数检查乘积。',
        '若试商 × 原除数 &gt; 被除数，就调小试商。', '试算 180 ÷ 32 的整数商',
        ['把 32 看作 30，初试商 6。', '32 × 6 = 192，大于 180，调小。', '32 × 5 = 160，剩 20，20 小于 32，商是 5。'], '估商时用近似除数，验商时换回原除数。'),
      level('商乘减落与余数', 'divide_steps divide_quotient divide_remainder', 'division_3',
        '前两位够除时先在十位写商，再乘、减、落下下一位。最后剩下的数量如果不足一组，就是余数。',
        '被除数 = 除数 × 商 + 余数，0 ≤ 余数 &lt; 除数。', '笔算 587 ÷ 24',
        ['58 ÷ 24 先在十位商 2，乘得 48，减后剩 10。', '落下 7 得 107，个位商 4，乘得 96。', '107 − 96 = 11，最终商 24，余数 11。'], '求商和求余数要分清，余数要比除数小。'),
      level('两位数除法挑战', 'divide_factor divide_zeros divide_trial divide_steps divide_quotient divide_remainder', '',
        '两数末尾有零时可先化简求商。一般笔算用接近的整十数试商，再查余数。',
        '原被除数 − 原除数 × 商 = 原余数。', '检验 750 ÷ 40 的商和余数',
        ['750 ÷ 40 的整数商可以用 75 ÷ 4 求，得 18。', '用原除数乘商：40 × 18 = 720。', '750 − 720 = 30，且 30 小于 40，所以原余数是 30。'], '化简后的余数以新的单位计数，检验原题应使用原除数。')
    ]);


  // 六、条形统计图
  function barGraph(h, names, count, step, unitName) {
    var svg = label(45, 17, '单位：' + unitName);
    var max = 10, bottom = 143, i;
    for (i = 0; i <= max; i++) {
      var y = bottom - i * 11;
      svg += line(47, y, 236, y, i === 0 ? '#334155' : '#dbeafe') + label(29, y + 4, i * step);
    }
    svg += line(47, 28, 47, bottom);
    names.forEach(function (name, index) {
      var x = 72 + index * 60;
      if (count[index] != null) svg += rect(x, bottom - 11 * count[index], 21, 11 * count[index], '#60a5fa');
      else svg += label(x + 10, bottom - 10, '？');
      svg += label(x + 10, 162, name);
    });
    return h.svgBox(svg, '条形统计图，纵轴每格 ' + step + ' ' + unitName + '，横轴为各项目', 250, 174);
  }

  function chartData(h, id) {
    var counts = [h.int(id, 2, 5), h.int(id + '_b', 3, 7), h.int(id + '_c', 7, 10)];
    return { counts: counts, step: h.pick([2, 5, 10, 20]), names: h.pick([['故事', '科普', '绘本'], ['历史', '地理', '数学']]) };
  }

  skill('chart_read', '按刻度读取柱高', function (h, id) {
    var a = chartData(h, id), i = h.int(id + '_i', 0, 2);
    return number(h, id, '图书角有 ' + a.names[i] + '书多少本？图上每格代表 ' + a.step + ' 本。', a.counts[i] * a.step,
      '从该类书的柱顶沿网格线向左找到刻度。', '这一柱从 0 起有 ' + a.counts[i] + ' 格，每格 ' + a.step +
      ' 本，相乘得 ' + a.counts[i] * a.step + ' 本。', barGraph(h, a.names, a.counts, a.step, '本'));
  });

  skill('chart_smallest', '判断柱形最低的项目', function (h, id) {
    var a = chartData(h, id), b = h.int(id + '_short', 1, 6);
    var count = h.shuffle([b, b + 1, b + 3]), i = count.indexOf(b);
    return choice(h, id, '图书角统计了 ' + a.names.join('、') + ' 三类书。每格 ' + a.step +
      ' 本。最少的是哪类？', a.names[i],
      a.names.filter(function (_, j) { return j !== i; }), '三个直条都从 0 开始，找最矮的一根。',
      a.names[i] + '的柱高只有 ' + b + ' 格，其他两类都比它高，故它的本数最少。', barGraph(h, a.names, count, a.step, '本'));
  });

  skill('chart_height', '补全条形统计图的柱高', function (h, id) {
    var a = chartData(h, id), k = h.int(id + '_k', 1, 10);
    return number(h, id, '已有 ' + a.names[2] + '书 ' + (k * a.step) + ' 本，纵轴每格表示 ' + a.step +
      ' 本。从 0 开始，这一柱要画多少格？', k,
      '把本数平均分成每格表示的本数。', k * a.step + ' ÷ ' + a.step + ' = ' + k + '，从 0 向上画 ' + k + ' 格。',
      barGraph(h, a.names, [a.counts[0], a.counts[1], null], a.step, '本'));
  });

  skill('chart_scale', '按纵轴格数选比例', function (h, id) {
    var step = h.pick([2, 5, 10, 20]), low = h.int(id, 2, 7);
    return choice(h, id, '两项书量分别是 ' + (low * step) + ' 本和 ' + (10 * step) +
      ' 本。纵轴只画 10 格，从 0 起，要求最高的柱占满 10 格。每格代表多少本？',
      step + ' 本', [step * 2 + ' 本', step * 5 + ' 本', step * 10 + ' 本'], '把最大数量正好分成 10 格。',
      '最大的数量 ' + 10 * step + ' 本要占 10 格，所以每格代表 ' + 10 * step + ' ÷ 10 = ' + step + ' 本。');
  });

  skill('chart_sum', '读图求项目合计', function (h, id) {
    var a = chartData(h, id);
    var total = (a.counts[0] + a.counts[1] + a.counts[2]) * a.step;
    return number(h, id, '图中每格 ' + a.step + ' 本。' + a.names.join('、') + '三类书合起来有多少本？', total,
      '先把各个柱顶对应的刻度读出来，再相加。',
      '三根柱各表示 ' + a.counts.map(function (n) { return n * a.step; }).join('、') + ' 本，相加得 ' + total + ' 本。',
      barGraph(h, a.names, a.counts, a.step, '本'));
  });

  skill('chart_difference', '读图比较项目相差多少', function (h, id) {
    var a = chartData(h, id);
    var diff = a.counts[2] - a.counts[0];
    return number(h, id, a.names[2] + '比' + a.names[0] + '多几本？每格表示 ' + a.step + ' 本。', diff * a.step,
      '先看两根柱的顶部相差几小格。',
      '两柱分别有 ' + a.counts[2] + ' 格和 ' + a.counts[0] + ' 格，相差 ' + diff + ' 格，就是 ' +
      diff * a.step + ' 本。', barGraph(h, a.names, a.counts, a.step, '本'));
  });

  unit('zh-v2-tiao-xing-tong-ji-tu', '条形统计图', '📊', '读懂条形统计图的刻度，选择合适的比例并用图解题。', '直条书谷', '刻度星塔',
    [['📚', '图书角'], ['🗼', '柱形塔']],
    [
      ['图上有什么', '横轴标项目，纵轴标数量和单位。柱高对应数量，柱都从 0 开始。'],
      ['一格代表多少', '纵轴的相邻刻度之差就是一格的数量。数量较大时，一格可以代表 2、5、10 或 20。'],
      ['怎样画柱子', '先看最大数据，决定纵轴的刻度能不能容得下。每项数量除以每格代表的数量，就得到该柱的格数。'],
      ['读图解决问题', '求合计时把有关数据相加。求相差时，用较大的数据减较小的数据。']
    ], [
      level('读图例与刻度', 'chart_read chart_smallest', 'reading_bar_charts_2 solving-problems-with-bar-graphs-3',
        '从同一个零点出发，柱越高表示数量越大。读实际数量还要看纵轴。',
        '数量 = 柱的格数 × 一格代表的数量。', '每格 5 本，故事书柱高 7 格',
        ['在横轴找到故事书。', '数这根柱从 0 往上有 7 格。', '7 × 5 = 35，所以故事书有 35 本。'], '看到 7 格要先换成 35 本。'),
      level('选比例画条形', 'chart_scale chart_height', 'creating_bar_charts_1 make-bar-graphs-1',
        '画统计图之前要定好格子的大小。最大的数量能画下来，同一张图的各格就都用同一比例。',
        '要画的格数 = 项目数量 ÷ 每格代表的数量。', '用 10 格容纳最多 200 本',
        ['先用 200 ÷ 10 算出每格可定 20 本。', '科普书有 140 本，算 140 ÷ 20 = 7。', '从 0 刻度画到第 7 格。'], '画完后，纵轴别漏写数字和单位。'),
      level('条形图里找答案', 'chart_sum chart_difference', 'solving-problems-with-bar-graphs-1 solving-problems-with-bar-graphs-2',
        '比较或合计时，先从对应的柱读出数据。有时可以利用格数直接计算。',
        '合计用加法，相差用减法。', '每格 10 本，甲柱 6 格、乙柱 4 格',
        ['读出甲有 60 本、乙有 40 本。', '合起来是 60 + 40 = 100 本。', '甲比乙多 60 − 40 = 20 本。'], '“共多少”和“多多少”问的是不同的量。'),
      level('统计图挑战', 'chart_read chart_scale chart_height chart_sum chart_difference', '',
        '先看横轴项目、纵轴单位和比例，再选出与问题有关的量。要补画直条时，可以反向由数量计算格数。',
        '读图用格数乘比例，补图用数量除以比例。', '一格 5 本，两柱为 9 格与 6 格',
        ['逐项读取，两类分别有 45 本与 30 本。', '两柱相差 3 格，实际相差 15 本。', '如果要补画 25 本的柱，从零画到第 5 格。'], '不要把差的格数直接当成差的本数。')
    ]);

  // 七、四则运算
  skill('missing_large_add', '由和求大数加数', function (h, id) {
    var a = h.int(id, 115, 570), b = h.int(id + '_b', 135, 390);
    return number(h, id, a + ' + □ = ' + (a + b) + '。', b, '和里面去掉已经知道的那一部分。',
      (a + b) + ' − ' + a + ' = ' + b + '。把 ' + b + ' 加回去就得到原来的和。');
  });

  skill('missing_small_add', '二十以内补加数', function (h, id) {
    var a = h.int(id, 3, 12), b = h.int(id + '_b', 2, 8);
    return number(h, id, '□ + ' + a + ' = ' + (a + b) + '。', b,
      '从已知加数往上数到和，看差几。', '和 ' + (a + b) + ' 减去已知的 ' + a + '，得到另一个加数 ' + b + '。');
  });

  skill('missing_sub', '由差与减数求被减数', function (h, id) {
    var a = h.int(id, 15, 52), b = h.int(id + '_b', 10, 46);
    return number(h, id, '□ − ' + a + ' = ' + b + '。', a + b,
      '去掉的部分和剩下的部分合起来是多少？', '把减去的 ' + a + ' 和剩下的 ' + b + ' 合起来，得原数 ' + (a + b) + '。');
  });

  skill('missing_factor', '由积求未知因数', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + '_b', 2, 9);
    return number(h, id, '□ × ' + a + ' = ' + a * b + '。', b,
      '用乘积除以已知因数。', '' + a * b + ' ÷ ' + a + ' = ' + b + '，所以未知因数为 ' + b + '。');
  });

  skill('missing_division', '补全除法中的未知数', function (h, id) {
    var d = h.int(id, 2, 9), q = h.int(id + '_q', 3, 14), r = h.int(id + '_r', 0, d - 1);
    var n = d * q + r, askDividend = h.pick([true, false]);
    if (askDividend) return number(h, id, '□ ÷ ' + d + '，整数商 ' + q + '、余数 ' + r + '。求被除数。', n,
      '先算分掉的量，然后把剩下的加回来。', '分掉 ' + q + ' 组，每组 ' + d + '，再加余数 ' + r + '，总共是 ' + n + '。');
    return number(h, id, n + ' ÷ □，整数商 ' + q + '、余数 ' + r + '。求除数。', d,
      '扣掉余数后，剩下的数正好平均分成商那么多组。',
      n + ' − ' + r + ' = ' + d * q + '，这些数分成 ' + q + ' 组，每组是 ' + d + '。');
  });

  skill('rectangle_area_side', '用面积找长方形的宽', function (h, id) {
    var a = h.int(id, 12, 32), b = h.int(id + '_b', 4, 11);
    return number(h, id, '长方形花圃的长是 ' + a + ' 米，面积是 ' + a * b + ' 平方米，宽是多少米？', b,
      '面积相当于把一条一米宽的长条沿宽的方向排了几条。', '每条面积为 ' + a + ' 平方米，' + a * b +
      ' ÷ ' + a + ' = ' + b + '，宽是 ' + b + ' 米。');
  });

  skill('rectangle_perimeter_side', '用周长找长方形的宽', function (h, id) {
    var a = h.int(id, 11, 31), b = h.int(id + '_b', 3, 10);
    return number(h, id, '长方形周长是 ' + 2 * (a + b) + ' 厘米，长是 ' + a + ' 厘米，宽是多少厘米？', b,
      '一长一宽合起来等于周长的一半。',
      '周长除以 2 得 ' + (a + b) + ' 厘米，再减去一条长 ' + a + ' 厘米，得到宽 ' + b + ' 厘米。');
  });

  skill('operations_order', '先乘除后加减', function (h, id) {
    var a = h.int(id, 17, 65), b = h.int(id + '_b', 2, 9), c = h.int(id + '_c', 2, 9);
    return number(h, id, a + ' + ' + b + ' × ' + c + ' 等于多少？', a + b * c,
      '没有括号又有加法和乘法时，先处理乘法。', '先算 ' + b + ' × ' + c + ' = ' + b * c +
      '，再把它加到 ' + a + ' 上，得 ' + (a + b * c) + '。');
  });

  skill('parenthesis_add', '按指定结果加括号', function (h, id) {
    var d = h.int(id, 3, 9), a = d * h.int(id + '_a', 3, 14), b = d * h.int(id + '_b', 2, 9);
    return choice(h, id, '给 ' + a + ' + ' + b + ' ÷ ' + d + ' 加一组括号，使结果等于 ' + (a + b) / d + '。',
      '(' + a + ' + ' + b + ') ÷ ' + d,
      [a + ' + (' + b + ' ÷ ' + d + ')', '(' + a + ' + ' + b + ' ÷ ' + d + ')'],
      '想想除号前是第二个加数，还是两个数的和。',
      '先算 ' + a + ' + ' + b + ' = ' + (a + b) + '，再除以 ' + d + '，恰好得到目标 ' + (a + b) / d + '。');
  });

  skill('parenthesis_steps', '排列带括号算式的步骤', function (h, id) {
    var a = h.int(id, 12, 54), b = h.int(id + '_b', 3, 15), c = h.int(id + '_c', 2, 6), d = h.int(id + '_d', 3, 11);
    return steps(h, id, '依次完成 (' + a + ' + ' + b + ') × ' + c + ' − ' + d + '。',
      ['算括号里的和 ' + (a + b), '把这个和乘 ' + c + ' 得 ' + (a + b) * c,
        '再减去 ' + d + ' 得 ' + ((a + b) * c - d)], ['先算 ' + b + ' × ' + c],
      '小括号规定了要先算的部分。', '括号里的和为 ' + (a + b) + '，乘法先于最后的减法，得 ' + ((a + b) * c - d) + '。');
  });

  skill('parenthesis_story', '用带括号的算式表示合计', function (h, id) {
    var a = h.int(id, 6, 27), b = h.int(id + '_b', 3, 13), c = h.int(id + '_c', 2, 9);
    return choice(h, id, '每盒有 ' + a + ' 颗白棋和 ' + b + ' 颗黑棋，买 ' + c + ' 盒。哪个算式求总棋子数？',
      '(' + a + ' + ' + b + ') × ' + c, [a + ' + ' + b + ' × ' + c, '(' + a + ' + ' + b + ') + ' + c],
      '先求一盒的棋子总数，再求几盒。',
      '一盒是 ' + a + ' + ' + b + ' 颗，每盒同样多，用括号把每盒的数量括起来再乘盒数。');
  });

  unit('zh-v2-si-ze-yun-suan-2', '四则运算', '🧩', '根据算式中各部分的关系填空，按运算顺序列式和计算。', '四则书门', '运算星链',
    [['🗝️', '未知门'], ['📦', '括号屋']],
    [
      ['加减互相联系', '和 = 加数 + 加数，一个加数 = 和 − 另一个加数。被减数则等于差加减数。'],
      ['乘除互相联系', '积 = 因数 × 因数，可以用积除以已知因数。被除数 = 商 × 除数 + 余数。'],
      ['长方形里的关系', '面积等于长乘宽，周长的一半等于长加宽。已知面积和一边用除法，已知周长和一边要先除以 2。'],
      ['混合运算顺序', '有括号先算括号里面，同一级按从左到右算。没有括号且有两级运算时，先乘除后加减。']
    ], [
      level('加减法里的未知数', 'missing_large_add missing_small_add missing_sub',
        'find-the-missing-number--addition-and-subtraction-within-1000- missing-number-within-20--add-and-subtract- find-the-missing-number-add-sub-within-100',
        '可以把和看成两部分合起来的总量。找其中一个加数，就用总量减掉已知部分。',
        '和 = 加数 + 加数；被减数 = 差 + 减数。', '求 □ + 48 = 72',
        ['72 是两部分的和。', '用 72 − 48 得 24。', '代入验算 24 + 48 = 72。'], '先确定空格代表总量还是部分。'),
      level('乘除法里的未知数', 'missing_factor missing_division', 'division_1 finding-missing-factors--1-digit-multiplication-',
        '乘除法都可以用同样大小的组来解释。原来总数由所有满组和末尾余数合起来。',
        '积 = 因数 × 因数；被除数 = 商 × 除数 + 余数。', '求 □ ÷ 7，商 8 余 3',
        ['8 个满组，每组 7。', '满组共有 8 × 7 = 56。', '加还没分掉的 3，原数是 59。'], '用商和除数求总量时，有余数就别忘了加。'),
      level('找长方形的边', 'rectangle_area_side rectangle_perimeter_side',
        'find-a-missing-side-length-when-given-area-of-a-rectangle find-a-missing-side-length-when-given-perimeter',
        '长方形的周长量的是一圈的长度，面积量的是铺满里面的大小。两种已知量要用不同的关系找边长。',
        '面积 = 长 × 宽；周长 ÷ 2 = 长 + 宽。', '周长 48 厘米，长 15 厘米',
        ['一圈有两条长和两条宽。', '48 ÷ 2 = 24 厘米，是一长一宽。', '24 − 15 = 9 厘米，就是宽。'], '求宽时别用周长直接减一条长。'),
      level('怎样排计算顺序', 'operations_order parenthesis_steps', 'order_of_operations_2 expressions-with-parentheses',
        '括号提示把里面算成一个数后再参加外面的运算。没有括号时，乘除比加减先算。',
        '先括号，再乘除，后加减。', '计算 (12 + 8) ÷ 4',
        ['小括号先算，12 + 8 = 20。', '把括号替换成 20。', '20 ÷ 4 = 5。'], '去掉括号就会先算 8 ÷ 4，结果会变。'),
      level('按要求补括号', 'parenthesis_add parenthesis_story', 'creating-expressions-with-parenthesis translating-expressions-with-parentheses',
        '列式时先找要当作一个整体的量。括号可以使这个量先算出来。',
        '总数 = (一份里的甲 + 一份里的乙) × 份数。', '5 盘水果，每盘 6 个苹果和 4 个梨',
        ['先求每盘有 6 + 4 个水果。', '把一盘的数量用括号括起来。', '列式 (6 + 4) × 5 = 50。'], '每盘两种水果都要乘盘数。'),
      level('四则运算挑战', 'missing_large_add missing_division rectangle_perimeter_side operations_order parenthesis_steps parenthesis_story', '',
        '先理解量与量怎样关联，再写算式。写好后用运算顺序和代入检验。',
        '先找部分和整体的关系，有括号先处理。', '72 颗豆，每袋装 8 颗黄豆与 4 颗绿豆',
        ['一袋合起来是 (8 + 4) 颗。', '用 72 ÷ (8 + 4) 求袋数，得 6。', '反过来检查，6 × 12 = 72。'], '加上的括号要圈住完整的一袋。')
    ]);


  // 八、运算定律
  function areaModel(h, parts, height) {
    var x = 20;
    var width = Math.floor(200 / parts.length);
    var svg = label(120, 23, '高：' + height);
    parts.forEach(function (part, i) {
      svg += rect(x, 49, width, 61, i % 2 ? '#fde68a' : '#bfdbfe') + label(x + width / 2, 131, part);
      x += width;
    });
    return h.svg(svg, '长方形面积模型，各段长度标在下方，示意图不按比例');
  }

  skill('multiply_commute', '交换两个因数', function (h, id) {
    var a = h.int(id, 12, 35), b = h.int(id + '_b', 3, 9);
    return choice(h, id, '用乘法交换律改写 ' + a + ' × ' + b + '，选出正确的式子。', b + ' × ' + a,
      [a + ' + ' + b, b + ' × ' + b], '交换的是两个原来的因数。',
      a + ' 组、每组 ' + b + ' 个的方阵，按行或按列计数结果相同。因此 ' + a + ' × ' + b + ' = ' + b + ' × ' + a + '。');
  });

  skill('multiply_associate', '移动括号改变结合方式', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + '_b', 11, 37), c = h.int(id + '_c', 3, 8);
    return choice(h, id, '只用乘法结合律改写 (' + a + ' × ' + b + ') × ' + c + '。', a + ' × (' + b + ' × ' + c + ')',
      [a + ' × (' + b + ' + ' + c + ')', a + ' + (' + b + ' × ' + c + ')'],
      '三个因数的顺序和乘号都保持，改变先乘哪两个数。',
      '先把 ' + a + ' 与 ' + b + ' 相乘，或先把 ' + b + ' 与 ' + c + ' 相乘，最终都是同样三个数的乘积。');
  });

  skill('multiply_round', '先凑整百再相乘', function (h, id) {
    var a = h.int(id, 2, 9), pair = h.pick([[4, 25, 100], [5, 20, 100], [8, 125, 1000], [2, 50, 100]]);
    return number(h, id, '简算 ' + pair[0] + ' × ' + a + ' × ' + pair[1] + '。', a * pair[2],
      '先看看哪两个因数能凑成整百或整千。', '用交换律挪动因数，再用结合律先算 ' + pair[0] + ' × ' + pair[1] +
      ' = ' + pair[2] + '。再乘 ' + a + ' 得 ' + a * pair[2] + '。');
  });

  skill('multiply_distribute', '把乘数分到每个加数', function (h, id) {
    var a = h.int(id, 12, 36), b = h.int(id + '_b', 3, 9), c = h.int(id + '_c', 3, 8);
    return choice(h, id, '用乘法分配律改写 (' + a + ' + ' + b + ') × ' + c + '。', a + ' × ' + c + ' + ' + b + ' × ' + c,
      [a + ' + ' + b + ' × ' + c, a + ' × ' + c + ' + ' + b],
      '括号里每个加数都要与同一个数相乘。',
      '把每组中的 ' + a + ' 个和 ' + b + ' 个分别合起来，两部分各有 ' + c + ' 组，相加就是总数。');
  });

  skill('distribute_area', '从分块面积选算式', function (h, id) {
    var a = h.int(id, 10, 28), b = h.int(id + '_b', 3, 9), c = h.int(id + '_c', 3, 9);
    return choice(h, id, '图中蓝、黄两块共用高 ' + c + '。底边分别是 ' + a + ' 和 ' + b + '，怎样把总面积写成两个面积相加？（示意图，不一定按比例）',
      a + ' × ' + c + ' + ' + b + ' × ' + c, [a + ' × ' + b + ' × ' + c, a + ' × ' + c + ' + ' + b],
      '分别用各块的底乘同一个高。',
      '蓝块面积 ' + a * c + '，黄块面积 ' + b * c + '，加起来就是完整长方形的面积。', areaModel(h, [a, b], c));
  });

  skill('multiply_area_digits', '按数位分块求乘积', function (h, id) {
    var size = h.int(id, 2, 4), a = h.int(id + '_a', 2, 9), b = h.int(id + '_b', 1, 8), c = h.int(id + '_c', 1, 9);
    var factor = h.int(id + '_f', 2, 8);
    var parts = size === 2 ? [a * 10, c] : size === 3 ? [a * 100, b * 10, c] : [a * 1000, b * 100, b * 10, c];
    var base = parts.reduce(function (sum, p) { return sum + p; }, 0);
    return number(h, id, '用面积图算 ' + base + ' × ' + factor + '。（示意图，不一定按比例）', base * factor,
      '每一块宽度不同，但高都相同，把各块的面积相加。',
      '各部分积是 ' + parts.map(function (p) { return p + ' × ' + factor + ' = ' + p * factor; }).join('、') +
      '。合计 ' + base * factor + '。', areaModel(h, parts, factor));
  });

  unit('zh-v2-yun-suan-ding-lv', '运算定律', '🔀', '用乘法交换律、结合律和分配律简算。', '巧算书峰', '分配星桥',
    [['🔄', '换位门'], ['🧱', '分块墙']],
    [
      ['交换律', '两个因数交换位置，积不变。用字母写作 a × b = b × a。'],
      ['结合律', '三个因数连乘，可以先乘前两个，也可以先乘后两个。(a × b) × c = a × (b × c)。'],
      ['分配律', '一个和乘一个数，可以先分别乘，再把积相加。(a + b) × c = a × c + b × c。'],
      ['简算的时机', '几数连乘，先找能凑整百或整千的因数。多位数乘一位数时，也能按数位分开乘。']
    ], [
      level('换位置与改括号', 'multiply_commute multiply_associate multiply_round',
        'commutative-property-of-multiplication associative-property-of-multiplication- multiply-1-digit-number-by-multiple-of-10-100-1000',
        '交换律改变因数的位置，结合律改变先乘哪两个因数。常用两条定律把能凑整百的数靠在一起。',
        'a × b = b × a；(a × b) × c = a × (b × c)。', '简算 25 × 7 × 4',
        ['交换 7 和 4，得到 25 × 4 × 7。', '先算 25 × 4 = 100。', '再算 100 × 7 = 700。'], '结合律只搬括号，交换因数时要用交换律。'),
      level('用面积看分配律', 'multiply_distribute distribute_area multiply_area_digits',
        'distributive-property-of-multiplication- area-and-the-distributive-property multiplying-by-4-digit-numbers-with-visual-models',
        '长方形沿一条边分成几块后，各块高度相同。总面积可以由各块面积相加求得。',
        '(a + b) × c = a × c + b × c。' + areaModel(global.MathQuestHelpers, [20, 4], 3), '把 24 × 3 看成两块面积',
        ['把底边 24 分成 20 和 4，两块高都是 3。', '两块面积分别为 20 × 3 = 60 和 4 × 3 = 12。', '相加得 72。'], '括号里的每项都要乘同一个数。'),
      level('乘法定律挑战', 'multiply_commute multiply_associate multiply_round multiply_distribute multiply_area_digits', '',
        '看到连乘可以找能凑整的因数。看到一个和乘一个数时，可以分别乘后相加。',
        '连乘可交换、结合；和乘一个数可分配。', '简算 48 × 5',
        ['把 48 看成 40 + 8。', '用分配律得到 40 × 5 + 8 × 5。', '200 + 40 = 240。'], '分开后有两个部分积，要用加法合起来。')
    ]);

  // 九、小数的意义和性质
  function decimal(n) {
    return String(n / 100);
  }

  function fixed(n, places) {
    return (n / 100).toFixed(places);
  }

  function spokenDecimal(n) {
    var pieces = fixed(n, 2).split('.');
    return digits[Number(pieces[0])] + '点' + pieces[1].split('').map(function (d) { return digits[d]; }).join('');
  }

  function grid(h, counts, labels) {
    var svg = '';
    counts.forEach(function (count, i) {
      var index;
      var offset = 14 + i * 115;
      for (index = 0; index < 100; index++) {
        svg += rect(offset + index % 10 * 9, 20 + Math.floor(index / 10) * 9, 9, 9,
          index < count ? '#60a5fa' : '#fff');
      }
      svg += label(offset + 45, 132, labels[i]);
    });
    return h.svg(svg, '每个正方形有 100 小格，蓝色表示涂色部分');
  }

  function numberAxis(h, start, step, point, letter) {
    var y = 76, x = 22, delta = 19;
    var svg = line(x, y, 224, y) + '<path d="M220 71L226 76L220 81" fill="none" stroke="#334155"/>';
    var i;
    for (i = 0; i <= 10; i++) {
      svg += line(x + i * delta, y - (i % 5 === 0 ? 8 : 4), x + i * delta, y + (i % 5 === 0 ? 8 : 4));
      if (i % 5 === 0) svg += label(x + i * delta, 102, decimal(start + i * step));
    }
    svg += h.dot(x + point * delta, y, '#b45309', letter, -4, -13);
    return h.svg(svg, '带刻度的数轴，点 ' + letter + ' 标在一个刻度上');
  }

  skill('decimal_place', '辨认小数数位', function (h, id) {
    var a = h.int(id, 1, 9), b = h.int(id + '_b', 1, 9), c = (b + h.int(id + '_offset', 1, 8) - 1) % 9 + 1;
    var which = h.pick([true, false]);
    return choice(h, id, '在 ' + a + '.' + b + c + ' 中，数字 ' + (which ? b : c) + ' 在小数点右边第' +
      (which ? '一位' : '二位') + '，它在哪个数位？', which ? '十分位' : '百分位',
      [which ? '百分位' : '十分位', '个位'], '小数点向右第一位的计数单位是 0.1。',
      '从小数点向右依次是十分位、百分位，所以这个数字在' + (which ? '十分位。' : '百分位。'));
  });

  skill('decimal_value', '写出一个小数数字的值', function (h, id) {
    var a = h.int(id, 12, 89), b = h.int(id + '_b', 1, 9);
    return number(h, id, '小数 ' + fixed(a * 10 + b, 2) + ' 的百分位是 ' + b + '，它表示多少？', decimal(b),
      '百分位的计数单位是 0.01。', b + ' 个 0.01 合起来是 ' + decimal(b) + '。');
  });

  skill('decimal_digit_compare', '比较小数计数单位', function (h, id) {
    var a = h.int(id, 1, 9), b = h.int(id + '_b', 0, 9);
    return number(h, id, '在 ' + b + '.' + a + a + ' 中，十分位上的 ' + a + ' 表示的数，是百分位上同一个数字所表示的数的几倍？',
      10, '可以把这两个数都换成百分之一做单位。', a + ' 个十分之一等于 ' + 10 * a +
      ' 个百分之一，除以 ' + a + ' 个百分之一，得 10。');
  });

  skill('decimal_grid', '用百格图表示小数', function (h, id) {
    var n = h.int(id, 11, 89), cells = (n + 29) % 91 + 5;
    return number(h, id, '左板和右板大小相同。以一整板为 1，左板的蓝色部分表示哪个小数？右板只用来对照。',
      decimal(n), '一整板平均分成 100 格，数左板蓝格。',
      '左板有 ' + n + ' 格涂蓝，每格是 0.01，所以左板涂色表示 ' + decimal(n) + '。',
      grid(h, [n, cells], ['左板 A', '右板 B']));
  });

  skill('decimal_words', '选择小数的读法', function (h, id) {
    var a = h.int(id, 1, 9), b = h.int(id + '_b', 1, 9), n = 100 * a + b;
    return choice(h, id, fixed(n, 2) + ' 应该怎样读？', spokenDecimal(n),
      [digits[a] + '点' + digits[b], digits[a] + '点' + digits[b] + '零'],
      '小数点右边逐个念，0 也要占一声。',
      '整数部分读' + digits[a] + '，小数点读“点”，右边先读“零”再读“' + digits[b] + '”。');
  });

  skill('decimal_units_words', '把口述计数单位写成小数', function (h, id) {
    var a = h.int(id, 1, 9), b = h.int(id + '_b', 1, 9), c = h.int(id + '_c', 1, 9);
    return number(h, id, a + ' 个一、' + b + ' 个十分之一、' + c + ' 个百分之一，合起来写成哪个小数？',
      fixed(100 * a + 10 * b + c, 2), '依次在个位、十分位和百分位写上对应数量。',
      '个位写 ' + a + '，点后第一位写 ' + b + '，点后第二位写 ' + c + '，得到 ' + a + '.' + b + c + '。');
  });

  skill('decimal_written', '按读音写小数', function (h, id) {
    var n = h.int(id, 101, 989);
    return number(h, id, '把“' + spokenDecimal(n) + '”写成两位小数。', fixed(n, 2),
      '听到“点”后，把每个数字按念出的先后顺序写下来。',
      '“点”左侧是整数部分，“点”右侧依次写到百分位，所以写作 ' + fixed(n, 2) + '。');
  });

  skill('axis_tenth', '读整数之间的十分位', function (h, id) {
    var start = h.int(id, 1, 19) * 100, p = h.int(id + '_p', 1, 9);
    return number(h, id, '从 ' + decimal(start) + ' 到 ' + decimal(start + 100) + ' 平均分成 10 格，点 P 表示多少？',
      decimal(start + p * 10), '一个单位分成 10 份，所以每格加 0.1。',
      '点 P 在 ' + decimal(start) + ' 右边第 ' + p + ' 格，右移了 ' + decimal(p * 10) + '，读作 ' + decimal(start + p * 10) + '。',
      numberAxis(h, start, 10, p, 'P'));
  });

  skill('axis_move_tenth', '在数轴上向左数十分位', function (h, id) {
    var start = h.int(id, 0, 18) * 100, p = h.int(id + '_p', 1, 8);
    return number(h, id, '从右端刻度 ' + decimal(start + 100) + ' 往左数到点 Q，Q 表示多少？每格是 0.1。',
      decimal(start + p * 10), '往左走是减，数 Q 到右端之间的格数。',
      'Q 离右端 ' + (10 - p) + ' 格，每格 0.1，所以用 ' + decimal(start + 100) + ' 减去 ' + decimal((10 - p) * 10) + '。',
      numberAxis(h, start, 10, p, 'Q'));
  });

  skill('axis_hundredth', '读小于一的百分位刻度', function (h, id) {
    var start = h.int(id, 0, 8) * 10, p = h.int(id + '_p', 1, 9);
    return number(h, id, '数轴这一段从 ' + decimal(start) + ' 到 ' + decimal(start + 10) + '。点 M 在哪一个数上？',
      decimal(start + p), '相邻两个端点相差 0.1，再分 10 格，每格 0.01。',
      '从左端数 ' + p + ' 格，每格 0.01，得到 ' + decimal(start) + ' + ' + decimal(p) + ' = ' + decimal(start + p) + '。',
      numberAxis(h, start, 1, p, 'M'));
  });

  skill('axis_move_hundredth', '用中间刻度定位百分位', function (h, id) {
    var start = h.int(id, 11, 88) * 10, p = h.int(id + '_p', 6, 9);
    return number(h, id, '数轴中间的长刻度是 ' + decimal(start + 5) + '，每小格 0.01，点 N 表示多少？',
      decimal(start + p), '从中间有数字的刻度出发，向右数到 N。',
      'N 在中间刻度右侧第 ' + (p - 5) + ' 格，增加 ' + decimal(p - 5) + '，得到 ' + decimal(start + p) + '。',
      numberAxis(h, start, 1, p, 'N'));
  });

  skill('decimal_regroup', '把一个一换成十个十分之一', function (h, id) {
    var a = h.int(id, 2, 17), b = h.int(id + '_b', 1, 9) * 10;
    return number(h, id, decimal(a * 100 + b) + ' = ' + (a - 1) + ' + □。', decimal(100 + b),
      '整数部分少写 1，需要给小数这一部分加 1。',
      a + ' + ' + decimal(b) + ' 可以改写成 ' + (a - 1) + ' + 1 + ' + decimal(b) + '，所以空格是 ' + decimal(100 + b) + '。');
  });

  skill('decimal_regroup_units', '用不同计数单位拆分', function (h, id) {
    var a = h.int(id, 1, 8), b = h.int(id + '_b', 1, 8), c = h.int(id + '_c', 1, 9);
    return number(h, id, a + '.' + b + c + ' 也可以表示成 ' + a + ' 个一、' + (b - 1) + ' 个十分之一，再加 □ 个百分之一。', c + 10,
      '少了一个十分之一，要换成多少个百分之一？', '换下的一个十分之一等于 10 个百分之一，加上原有的 ' +
      c + ' 个百分之一，共有 ' + (c + 10) + ' 个。');
  });


  skill('decimal_end_zero', '添零后比较小数', function (h, id) {
    var n = h.int(id, 12, 88) * 10, a = fixed(n, 1), b = fixed(n, 2);
    return compareQuestion(h, id, a, b, '=', '把十分之一换成相同大小的一组百分之一。',
      a + ' 写到百分位是 ' + b + '。在小数末尾加 0 没有增加新的计数单位，所以两数相等。');
  });

  skill('decimal_grid_compare', '用同样大的百格板比较', function (h, id) {
    var a = h.int(id, 14, 57), b = a + h.int(id + '_d', 3, 25);
    var names = h.pick([['甲', '乙'], ['红队', '蓝队'], ['上午', '下午']]);
    var swapped = h.pick([true, false]), counts = swapped ? [b, a] : [a, b];
    return choice(h, id, '两块板同样大，蓝格数量相差 ' + (b - a) + ' 格。' + names.join('和') +
      '哪块板的涂色部分表示的小数更大？', names[swapped ? 0 : 1], [names[swapped ? 1 : 0], '一样大'],
      '每一小格都是同样大的百分之一，比较蓝格数。',
      '两板分别涂了 ' + counts.join(' 和 ') + ' 个百分之一。蓝格多的板表示较大的小数。', grid(h, counts, names));
  });

  skill('decimal_more_one', '合起来表示大于一的小数', function (h, id) {
    var n = h.int(id, 11, 89);
    return number(h, id, '一整块百格板全涂色，第二块板又涂了 ' + n + ' 格。以一块板为 1，涂色共表示多少？',
      decimal(100 + n), '一块涂满的板记作 1，第二块要按百分之一数。',
      '第一板是 1，第二板是 ' + n + ' 个 0.01，合起来是 ' + decimal(100 + n) + '。', grid(h, [100, n], ['第一板', '第二板']));
  });

  skill('decimal_same_whole', '整数部分相同比小数', function (h, id) {
    var n = h.int(id, 1, 19) * 100, a = h.int(id + '_d', 1, 8) * 10;
    var b = a + h.int(id + '_b', 1, 9);
    var swapped = h.pick([true, false]);
    return compareQuestion(h, id, decimal(n + (swapped ? b : a)), decimal(n + (swapped ? a : b)), swapped ? '>' : '<',
      '先对齐小数点，整数部分相同，再比十分位和百分位。',
      '整数和十分位相同，把较短的数补零后，百分位一个是 0，另一个是 ' + (b - a) + '，百分位大的一项更大。');
  });

  skill('decimal_challenge_compare', '识破位数越多就越大的误判', function (h, id) {
    var a = h.int(id, 1, 17) * 100, b = h.int(id + '_b', 2, 8) * 10, c = h.int(id + '_c', 1, 9);
    return compareQuestion(h, id, decimal(a + b), fixed(a + b - 10 + c, 2), '>',
      '数字多的那一项可能十分位更小，先比十分位。',
      '整数部分相同。左边十分位是 ' + b / 10 + '，右边十分位是 ' + (b / 10 - 1) + '，所以左边大。');
  });

  skill('decimal_order', '给不同位数的小数排序', function (h, id) {
    var a = h.int(id, 0, 18) * 100 + h.int(id + '_offset', 1, 7) * 10;
    var b = h.int(id + '_b', 1, 8);
    var values = [decimal(a), decimal(a + b), decimal(a + 10)];
    return h.sort(id, '把 ' + h.shuffle(values).join('、') + ' 从小到大排列。', values,
      options('对齐小数点，把短的小数末尾补零后逐位看。',
        '补到两位小数是 ' + [a, a + b, a + 10].map(function (n) { return fixed(n, 2); }).join('、') +
        '。先比较十分位，再比较百分位，就能得到这个顺序。'));
  });

  skill('decimal_story_compare', '比较小数记录的长度', function (h, id) {
    var a = h.int(id, 12, 82), b = h.int(id + '_d', 1, 9);
    var swap = h.pick([true, false]), left = a * 10, right = a * 10 + b;
    return choice(h, id, '甲丝带长 ' + decimal(swap ? right : left) + ' 米，乙丝带长 ' + decimal(swap ? left : right) +
      ' 米，哪条更长？', swap ? '甲丝带' : '乙丝带', [swap ? '乙丝带' : '甲丝带', '一样长'],
      '都用米，补到相同位数后从高位比较。',
      decimal(left) + ' 米写成 ' + fixed(left, 2) + ' 米，另一个数 ' + fixed(right, 2) + ' 多 ' + decimal(b) + ' 米，所以更长。');
  });

  skill('decimal_times_ten', '扩大或缩小到原来的十倍关系', function (h, id) {
    var n = h.int(id, 13, 98) * 10, times = h.pick([true, false]);
    var result = times ? n * 10 : n / 10;
    return number(h, id, decimal(n) + (times ? ' × 10' : ' ÷ 10') + ' 等于多少？', decimal(result),
      times ? '乘 10 后，每个数字移到左边一个数位。' : '除以 10 后，每个数字移到右边一个数位。',
      '同样的数字占到新的数位，小数点看起来向' + (times ? '右' : '左') + '移一位，得到 ' + decimal(result) + '。');
  });

  skill('decimal_scale_power', '乘以十、一百或一千', function (h, id) {
    var n = h.int(id, 12, 835), power = h.pick([10, 100, 1000]);
    return number(h, id, decimal(n) + ' × ' + power + ' 等于多少？', decimal(n * power),
      '看因数是 10、100 还是 1000，确定要向右移几位。',
      '乘 ' + power + '，小数点右移 ' + (String(power).length - 1) + ' 位。原数右边的数位不够时补 0，得到 ' + decimal(n * power) + '。');
  });

  skill('decimal_scale_down', '小数点左移与除法', function (h, id) {
    var n = h.int(id, 102, 925), power = h.pick([10, 100, 1000]);
    var result = String(n / power);
    return number(h, id, n + ' ÷ ' + power + ' 等于多少？', result,
      '整数的小数点可以看作在个位的右边。',
      '除数末尾有 ' + (String(power).length - 1) + ' 个零，小数点向左移动同样多的位数，得 ' + result + '。');
  });

  skill('decimal_direction', '从位值变化找小数点方向', function (h, id) {
    var n = h.int(id, 15, 88), m = h.pick([10, 100]), moves = m === 10 ? '一' : '两';
    return choice(h, id, decimal(n) + ' 变成 ' + decimal(n * m) + '，小数点向哪里移了几位？',
      '向右' + moves + '位', ['向左' + moves + '位', '向右' + (m === 10 ? '两' : '一') + '位'],
      '先看变大的数是原来的多少倍，再看决定这一倍率的是几个 10。',
      '每个原有数字的计数单位变为原来的 ' + m + ' 倍，所以小数点向右移动' + moves + '位。');
  });

  skill('decimal_round_one', '四舍五入保留一位小数', function (h, id) {
    var n = h.int(id, 106, 989), out = Math.round(n / 10) * 10;
    return number(h, id, fixed(n, 2) + ' 四舍五入保留一位小数是多少？', fixed(out, 1),
      '保留十分位只看百分位。',
      '百分位是 ' + n % 10 + '，' + (n % 10 >= 5 ? '应向十分位进 1' : '应舍去') + '，写作 ' + fixed(out, 1) + '。');
  });

  skill('decimal_round_two', '四舍五入保留两位小数', function (h, id) {
    var n = h.int(id, 1502, 4899), out = Math.round(n / 10);
    return number(h, id, (n / 1000).toFixed(3) + ' 四舍五入保留两位小数是多少？', fixed(out, 2),
      '保留百分位，检查小数点后第三位。',
      '千分位是 ' + n % 10 + '，' + (n % 10 >= 5 ? '满 5，百分位进 1' : '不到 5，百分位保持') +
      '。按要求写成两位小数是 ' + fixed(out, 2) + '。');
  });

  skill('decimal_round_axis', '在数轴上选较近的十分位', function (h, id) {
    var n = h.int(id, 11, 89) * 10, p = h.int(id + '_p', 1, 9);
    var out = p >= 5 ? n + 10 : n;
    return number(h, id, '点 P 表示 ' + decimal(n + p) + '。把这个数四舍五入到十分位。', fixed(out, 1),
      '比较它到左右两个十分位刻度的距离，正中间按约定取右边。',
      '它离左端 ' + p + ' 格，离右端 ' + (10 - p) + ' 格。' + (p === 5 ? '两边同样近，取右端。' :
        p < 5 ? '离左端较近，取左端。' : '离右端较近，取右端。') + '结果是 ' + fixed(out, 1) + '。',
      numberAxis(h, n, 1, p, 'P'));
  });

  skill('decimal_round_story', '把测量结果保留两位小数', function (h, id) {
    var n = h.int(id, 1017, 5719), out = Math.round(n / 10);
    return choice(h, id, '测得桌面长 ' + (n / 1000).toFixed(3) + ' 米。记录到百分位，应该写多少米？',
      fixed(out, 2) + ' 米', [fixed(out + 1, 2) + ' 米', fixed(out - 1, 2) + ' 米'],
      '要求到百分位，用千分位决定进还是舍。',
      '这个小数的千分位是 ' + n % 10 + '，' + (n % 10 >= 5 ? '百分位进 1' : '百分位不变') +
      '，保留两位写为 ' + fixed(out, 2) + ' 米。');
  });

  skill('decimal_why_estimate', '用估算判断预算大致够不够', function (h, id) {
    var a = h.int(id, 3, 19), b = h.int(id + '_b', 2, 9);
    var cost1 = a * 100 + 14, cost2 = b * 100 + 22, low = h.pick([true, false]);
    var cash = a + b + (low ? -2 : 2);
    return choice(h, id, '一本本子 ' + decimal(cost1) + ' 元，一支笔 ' + decimal(cost2) + ' 元。手里有 ' +
      cash + ' 元。只需快速判断，把两件商品的价钱四舍五入到元后，哪个说法合适？',
      low ? '大致不够，预算比估计总价少 2 元' : '大致够用，预算比估计总价多 2 元',
      [low ? '大致够用，预算比估计总价多 2 元' : '大致不够，预算比估计总价少 2 元', '两件商品估计总价正好等于预算'],
      '先取两件商品的整元近似数，估个总价，再和现有的钱比。',
      '两个价钱约是 ' + a + ' 元和 ' + b + ' 元，估计共 ' + (a + b) + ' 元。预算与估计差 2 元，各自舍去的零头合计不到 1 元，可以快速判断。');
  });

  unit('zh-v2-xiao-shu-de-yi-yi-he-xing-zhi', '小数的意义和性质', '🔍', '认识十分位和百分位，用数轴比较、移动小数点并取近似数。', '小数书泉', '点位星湾',
    [['💧', '百分泉'], ['🔭', '数轴台']],
    [
      ['认识小数数位', '小数点右边依次是十分位、百分位、千分位。计数单位分别是 0.1、0.01 和 0.001，每相邻两位是十进关系。'],
      ['数轴和读写', '小数点前按整数的读法，点后数字依次读出来。数轴上相邻小格表示相同的差，往右数值变大。'],
      ['性质和大小', '小数末尾添上 0 或去掉 0，大小不变。比较时先看整数部分，再依次看十分位、百分位。'],
      ['变大、变小和取近似数', '乘 10、100、1000，小数点向右移一、二、三位，除以这些数向左移。四舍五入只检查要保留的数位右边的一位。']
    ], [
      level('十分位和百分位', 'decimal_place decimal_value decimal_digit_compare decimal_grid',
        'identifying-decimal-place-values value-of-a-decimal-digit comparing-decimal-place-value decimal-intuition-with-grids',
        '把一整份平均分成十份，一份是 0.1。把每个十分之一再等分成十份，一份就是 0.01。',
        '1 = 10 个 0.1 = 100 个 0.01。', '用百格板表示 0.34',
        ['把一整板看作 1，一行 10 格表示 0.1。', '涂 3 行得到 0.3，再涂 4 格得到 0.04。', '一共涂了 34 格，记作 0.34。'], '0.34 的 4 在百分位，表示 0.04。'),
      level('小数的读法写法', 'decimal_words decimal_units_words decimal_written',
        'decimals-in-words writing-and-interpreting-decimals decimals-in-written-form',
        '整数部分照常读，小数点后的数逐个读。十分位是 0 也要读出，说明这个数位没有计数单位。',
        '2 个一 + 0 个十分之一 + 7 个百分之一 = 2.07。', '写出“三点零五”',
        ['把整数部分写成 3。', '写小数点，十分位写 0。', '百分位写 5，合起来是 3.05。'], '把 0 漏掉写成 3.5，5 就跑到了十分位。'),
      level('小数在数轴上', 'axis_tenth axis_move_tenth axis_hundredth axis_move_hundredth',
        'decimals-on-the-number-line-1 decimals_on_the_number_line_1 decimals-on-the-number-line--hundredths-0-1 decimals_on_the_number_line_2',
        '数轴上相邻小格表示同样大的差。把 1 分成 10 格，每格是 0.1；把 0.1 分成 10 格，每格是 0.01。',
        '每格的大小 = 两端刻度之差 ÷ 格数。', '点 M 在 0.4 右边第 7 小格',
        ['这段的范围从 0.4 到 0.5，两端相差 0.1。', '相差的 0.1 分成 10 格，每格是 0.01。', '七格合起来是 0.07，故点 M 表示 0.47。'], '先看每格表示多少，再数刻度间的空格。从右边往左数时要用减法。'),
      level('拆分并合并数位', 'decimal_regroup decimal_regroup_units decimal_end_zero', 'regrouping-decimals comparing_decimals_1',
        '一个一可以换成十个十分之一。小数末尾写上 0，相当于用下一位表示同一个数量。',
        '3.2 = 3 + 0.2 = 2 + 1.2；3.2 = 3.20。', '把 4.7 拆成 3 和另一个数',
        ['4.7 = 4 + 0.7。', '从整数 4 里分出 1，变成 3 + 1 + 0.7。', '把后两项合并得到 3 + 1.7。'], '小数末尾的零可以去掉，小数中间占位的零要保留。'),
      level('用图比较小数', 'decimal_grid_compare decimal_more_one decimal_same_whole',
        'comparing-decimals-visually decimals-greater-than-one-intuition comparing_decimals_2',
        '用同样大的百格板作一个单位时，蓝格多的数量较大。超过一板时，先比较完整的板数。',
        '先比整数部分，整数相同再比小数各位。', '比较 1.4 和 1.36',
        ['两边各有一整板，所以看多出来的格。', '0.4 是 40 格，0.36 是 36 格。', '40 大于 36，故 1.4 大于 1.36。'], '小数部分位数较多，数值也可能较小。'),
      level('小数排序和应用', 'decimal_challenge_compare decimal_order decimal_story_compare',
        'comparing-decimals-challenge ordering_decimals compare-decimals-word-problems',
        '对齐小数点可以让同一个数位正好对上。末尾添零方便逐位比较。',
        '相同整数部分下，由十分位起向右逐位比较。', '将 2.57、2.5、2.6 从小到大排',
        ['统一写成 2.57、2.50、2.60。', '2.60 的十分位最大，排最后。', '余下两个比百分位，得到 2.5、2.57、2.6。'], '比较长度等实际量时先统一单位。'),
      level('小数点搬家', 'decimal_times_ten decimal_scale_power decimal_scale_down decimal_direction',
        'multiplying-and-dividing-decimals-by-10 mult-div-decimals-by-10-100-1000 understanding_moving_the_decimal',
        '同一个数字移到相邻数位，计数单位会变成原来的 10 倍或十分之一。也可以固定数字的顺序，想象小数点在移动。',
        '乘 10、100、1000 向右移动一、二、三位；除法向左移。', '计算 0.34 × 100',
        ['乘 100，小数点向右移两位。', '从 3 的左边经过 3 和 4，移到 4 后。', '读作 34。'], '向左移到整数最前面后，还要在小数点前写 0。'),
      level('按要求保留小数', 'decimal_round_one decimal_round_two decimal_round_axis decimal_round_story',
        'rounding_numbers rounding-decimals rounding-decimals-using-a-number-line round-decimals-word-problems',
        '四舍五入是在找最近的指定刻度。同样近时取较大的那个，也就是遇到 5 时进一。',
        '保留一位看百分位，保留两位看千分位。', '把 2.396 保留两位小数',
        ['保留到百分位，右边的千分位是 6。', '百分位 9 加 1，向十分位进一，百分位变为 0。', '写 2.40，显示已经保留了两位小数。'], '题目指定保留位数时，末尾占位的 0 也要写。'),
      level('近似数的用处', 'decimal_why_estimate decimal_round_story', 'estimating-with-adding-decimals',
        '有时只需要决定钱大致够不够，先估总价能更快。若预算刚好与估值相同，应该再求准确金额。',
        '估计总量 ≈ 分别取近似数后相加。', '两件商品 7.17 元与 4.21 元，预算 15 元',
        ['分别约成 7 元和 4 元。', '估计一共要 11 元，预算多 4 元。', '零头小于 1 元，15 元足够。'], '要结账时使用准确总价。'),
      level('小数意义挑战', 'decimal_grid axis_move_hundredth decimal_end_zero decimal_order decimal_scale_power decimal_round_two', '',
        '先从数位读懂小数，再根据题目决定要比较、乘除整十整百还是求近似数。相同的小数大小可以有几种写法。',
        '0.1 = 0.10，移动小数点看倍数，取近似数看右邻。', '把 0.376 扩大到 100 倍，再保留一位小数',
        ['乘 100 时小数点向右移动两位。', '得到 37.6。', '百分位可以看成 0，保留一位仍是 37.6。'], '先完成题目要求的倍数变化，再对结果取近似数。')
    ]);


  // 十、三角形
  skill('triangle_inequality', '判断三条线段能否围成三角形', function (h, id) {
    var a = h.int(id, 3, 19), b = a + h.int(id + '_d', 1, 8), gap = h.int(id + '_gap', -2, 2);
    var c = a + b + gap;
    return choice(h, id, '三条线段长 ' + a + '、' + b + '、' + c + ' 厘米，首尾相接能围成三角形吗？',
      gap < 0 ? '能' : '不能', [gap < 0 ? '不能' : '能'],
      '先找最长的一边，然后把两条短边加起来。',
      '两条短边相加为 ' + (a + b) + ' 厘米，' + (gap < 0 ? '比最长边长，可以围成三角形。' :
        gap === 0 ? '正好等于最长边，只能排成一条直线。' : '比最长边还短，无法闭合。'));
  });

  skill('triangle_construct', '按指定两边选择可画的三角形', function (h, id) {
    var a = h.int(id, 4, 22), b = a + h.int(id + '_b', 2, 9);
    var c = a + b - 1;
    return choice(h, id, '要画一个三角形，已知其中两边长 ' + a + ' 厘米和 ' + b + ' 厘米。第三边可画多长？',
      c + ' 厘米', [(a + b) + ' 厘米', (b - a) + ' 厘米', (a + b + 2) + ' 厘米'],
      '第三边既要短于另外两边之和，又要长于它们之差。',
      '边长必须大于 ' + (b - a) + ' 厘米且小于 ' + (a + b) + ' 厘米。以第一边的两个端点为圆心，按另外两边的长度分别画弧，只有 ' +
      c + ' 厘米能使两道弧相交形成第三个顶点。');
  });

  skill('triangle_angles', '按最大内角识别三角形', function (h, id) {
    var largest = h.int(id, 60, 122), a = Math.floor((180 - largest) / 2), b = 180 - largest - a;
    var kinds = ['锐角三角形', '直角三角形', '钝角三角形'];
    var k = largest < 90 ? 0 : largest === 90 ? 1 : 2;
    return choice(h, id, '三个内角分别是 ' + a + '°、' + b + '°、' + largest + '°，这是哪类三角形？',
      kinds[k], kinds.filter(function (_, i) { return i !== k; }),
      '找出最大内角，看它与 90° 的关系。',
      '最大内角为 ' + largest + '°。' + ['它小于 90°，所以三个角都是锐角。', '它是直角，所以这是直角三角形。',
        '它大于 90°，所以这是钝角三角形。'][k]);
  });

  skill('triangle_sides', '按相等的边识别三角形', function (h, id) {
    var a = h.int(id, 4, 24), k = h.int(id + '_k', 0, 2);
    var sides = k === 0 ? [a, a + 1, a + 2] : k === 1 ? [a, a, a + 1] : [a, a, a];
    var kinds = ['不等边三角形', '有且只有两边相等的等腰三角形', '等边三角形'];
    return choice(h, id, '三边长分别是 ' + sides.join('、') + ' 厘米，按边长选择最具体的一类。', kinds[k],
      kinds.filter(function (_, i) { return i !== k; }), '数一下有几条边的长度相同。',
      ['三条边各不相同，因此是' + kinds[0] + '。', '有两条边长 ' + a + ' 厘米，第三边不同，因此恰有两边相等。',
        '三条边都是 ' + a + ' 厘米，因此最具体的名称是等边三角形。'][k]);
  });

  skill('triangle_missing_angle', '用内角和求第三个角', function (h, id) {
    var a = h.int(id, 31, 78), b = h.int(id + '_b', 25, 86);
    return number(h, id, '一个三角形的两个内角是 ' + a + '° 和 ' + b + '°，第三个角是多少度？', 180 - a - b,
      '把三个内角拼在一起，正好是一个平角。', '三角形的内角和是 180°，所以第三个角为 180° − ' +
      a + '° − ' + b + '° = ' + (180 - a - b) + '°。');
  });

  unit('zh-v2-san-jiao-xing', '三角形', '🔺', '根据三边和三个内角认识并分类三角形。', '三边书岭', '三角星礁',
    [['⛺', '三角营'], ['⛰️', '内角峰']],
    [
      ['三条边怎样围成', '三角形任意两边的和大于第三边。检验时只需用两条较短边的和去比最长边。'],
      ['按角分类', '三个角都是锐角的是锐角三角形，有一个直角的是直角三角形，有一个钝角的是钝角三角形。一个三角形至多有一个直角或钝角。'],
      ['按边分类', '三边都不等的是不等边三角形，至少两边相等的是等腰三角形。三边相等的是等边三角形，它也是特殊的等腰三角形。'],
      ['内角和、底和高', '三角形的内角和是 180°。选一条边为底，从它所对的顶点向底所在的直线画垂直线段，这条线段就是这条底对应的高。']
    ], [
      level('三边能围起来吗', 'triangle_inequality triangle_construct', 'triangle_inequality_theorem constructing-triangles',
        '较短的两条边折成角后，必须够得着最长边的两个端点。两短边之和恰好等于最长边时只会排平。',
        '两短边之和 &gt; 最长边。', '用 4、5、8 厘米的线段作三角形',
        ['最长边 8 厘米，先画它作底。', '4 + 5 = 9，比 8 大，另两边能相接。', '分别以底边两端为圆心画半径 4、5 厘米的弧，将交点与两端相连。'], '两短边之和必须严格大于最长边。'),
      level('按角与边分类', 'triangle_angles triangle_sides triangle_missing_angle', 'identifying-triangles-by-angles recognizing-triangles',
        '按角分类看最大内角，按边分类看边长是否相等。三角形三个内角合起来正好是平角。',
        '三角形的内角和 = 180°。', '给 45°、45°、90° 的三角形按角分类',
        ['找出最大的角 90°。', '90° 是直角，另外两个角都是锐角。', '有一个直角，所以这是直角三角形。'], '画高时，从所选底的对顶点出发，垂直到该底所在的直线。'),
      level('三角形挑战', 'triangle_inequality triangle_construct triangle_angles triangle_sides triangle_missing_angle', '',
        '选边长时先检验能否闭合，再数相等的边。已知两个角时，可以先找出第三个角再分类型。',
        '边长检查比较两短边之和与最长边，角度检查用 180°。', '两个角为 35° 和 55°，按角分类',
        ['两个已知角相加是 90°。', '用 180° − 90° 得第三个角 90°。', '最大角为直角，这个三角形是直角三角形。'], '高可能落在底边的延长线上，仍然要与底所在的直线垂直。')
    ]);

  // 十一、小数的加法和减法。计算统一使用整数个百分之一。
  skill('decimal_add_visual', '合并百格板的涂色', function (h, id) {
    var a = h.int(id, 11, 52), b = h.int(id + '_b', 11, 44);
    return number(h, id, '大小相同的两块板，每整板为 1。左板涂了 ' + a + ' 格，右板涂了 ' + b + ' 格。涂色合起来表示多少？',
      decimal(a + b), '把两块板上的蓝格合并，先求格数。', '合计 ' + (a + b) + ' 格，每格表示 0.01，因此是 ' +
      decimal(a + b) + '。', grid(h, [a, b], ['第一份', '第二份']));
  });

  skill('decimal_add_tenths', '把十分之一的个数相加', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + '_b', 2, 9);
    return number(h, id, decimal(a * 10) + ' + ' + decimal(b * 10) + ' 等于多少？', decimal((a + b) * 10),
      '把两个数都读成几个十分之一，先加个数。',
      a + ' 个十分之一加 ' + b + ' 个十分之一是 ' + (a + b) + ' 个十分之一，写作 ' + decimal((a + b) * 10) + '。');
  });

  skill('decimal_add_hundredths', '把百分之一的个数相加', function (h, id) {
    var a = h.int(id, 11, 62), b = h.int(id + '_b', 11, 35);
    return number(h, id, decimal(a) + ' + ' + decimal(b) + ' 等于多少？', decimal(a + b),
      '把两个加数都看成几个百分之一。', '先算 ' + a + ' + ' + b + ' = ' + (a + b) +
      '，这是百分之一的个数，所以和为 ' + decimal(a + b) + '。');
  });

  skill('decimal_add_match', '为加数配上位值拆分', function (h, id) {
    var a = h.int(id, 1, 8), b = h.int(id + '_b', 2, 9), c = h.int(id + '_c', 1, 9);
    return h.match(id, '先按位值拆开算式里的两个加数：' + decimal(a * 100 + b * 10) + ' + ' + decimal(c) + '。',
      [[decimal(a * 100 + b * 10), a + ' 个一与 ' + b + ' 个十分之一'], [decimal(c), c + ' 个百分之一']],
      options('分别找个位、十分位和百分位上的数字。', '第一个加数只含个位和十分位，第二个加数只有百分位有数。合起来就是 ' +
        decimal(a * 100 + b * 10 + c) + '。'));
  });

  skill('decimal_add_split', '拆分第二个加数', function (h, id) {
    var a = h.int(id, 112, 773), whole = h.int(id + '_w', 1, 8), tail = h.int(id + '_t', 11, 73);
    var b = whole * 100 + tail;
    return number(h, id, '先加整数，再加小数部分，计算 ' + decimal(a) + ' + ' + decimal(b) + '。', decimal(a + b),
      '把第二个加数拆成个位上的一和小数部分。',
      decimal(b) + ' = ' + whole + ' + ' + decimal(tail) + '。' + decimal(a) + ' 先加 ' + whole + ' 得 ' +
      decimal(a + whole * 100) + '，再加 ' + decimal(tail) + ' 得 ' + decimal(a + b) + '。');
  });

  skill('decimal_add_make_one', '先凑出一个整一', function (h, id) {
    var a = h.int(id, 23, 74), unit = h.int(id + '_u', 1, 8), b = unit * 100 - a;
    return number(h, id, '先把 ' + decimal(a) + ' 凑成 1，再算 ' + decimal(a) + ' + ' + decimal(b) + '。', unit,
      '看看第一个加数离 1 差多少，从第二个加数里取出这些。',
      '从 ' + decimal(b) + ' 中取 ' + decimal(100 - a) + '，与第一个加数凑成 1。第二个加数还剩 ' +
      (unit - 1) + '，合起来等于 ' + unit + '。');
  });

  skill('decimal_add_compensate', '用凑整和回补口算', function (h, id) {
    var a = h.int(id, 120, 896), w = h.int(id + '_w', 2, 9), b = w * 100 - h.int(id + '_gap', 1, 9);
    return number(h, id, '用凑整的方法算 ' + decimal(a) + ' + ' + decimal(b) + '。', decimal(a + b),
      '先把第二个加数看成更容易算的整数，想想多加了多少。',
      decimal(b) + ' 比 ' + w + ' 少 ' + decimal(w * 100 - b) + '。先加 ' + w + ' 得 ' + decimal(a + w * 100) +
      '，再减去多加的 ' + decimal(w * 100 - b) + '，得 ' + decimal(a + b) + '。');
  });

  skill('decimal_add_carry', '百分位满十向十分位进一', function (h, id) {
    var a = h.int(id, 11, 68) * 10 + h.int(id + '_x', 6, 9), b = h.int(id + '_b', 2, 35) * 10 + h.int(id + '_y', 6, 9);
    return number(h, id, '笔算 ' + fixed(a, 2) + ' + ' + fixed(b, 2) + '。', decimal(a + b),
      '小数点对齐，先从百分位加，满十要进位。',
      '百分位相加是 ' + (a % 10 + b % 10) + '，向十分位进 1，百分位留下 ' + (a + b) % 10 +
      '。继续按位相加，得到 ' + decimal(a + b) + '。');
  });

  skill('decimal_add_align', '补零对齐不同长度的小数', function (h, id) {
    var a = h.int(id, 11, 74) * 10, b = h.int(id + '_b', 11, 299);
    return number(h, id, '对齐数位计算 ' + decimal(a) + ' + ' + fixed(b, 2) + '。', decimal(a + b),
      '点对点，短的小数末尾可以补零。',
      '先把 ' + decimal(a) + ' 写成 ' + fixed(a, 2) + '，这样所有数位对齐。从百分位算起，得到 ' + decimal(a + b) + '。');
  });

  skill('decimal_sum_zero', '去掉小数和末尾的零', function (h, id) {
    var a = h.int(id, 12, 86) * 10 + h.int(id + '_a', 1, 9), b = h.int(id + '_b', 11, 32) * 10 + (10 - a % 10);
    return number(h, id, '笔算 ' + fixed(a, 2) + ' + ' + fixed(b, 2) + '，得数可化简为多少？', decimal(a + b),
      '百分位的和刚好是十时，要进位，留下 0。',
      '两数百分位相加得 10，进 1 后末位是 0。' + fixed(a + b, 2) + ' 末尾的零可以去掉，得 ' + decimal(a + b) + '。');
  });

  skill('decimal_estimate_add', '分别估成整数后加', function (h, id) {
    var a = h.int(id, 111, 893), b = h.int(id + '_b', 118, 739);
    var left = Math.round(a / 100), right = Math.round(b / 100);
    return number(h, id, '先把 ' + decimal(a) + ' 和 ' + decimal(b) + ' 分别四舍五入到个位，再估算它们的和。',
      left + right, '先分别看两数的十分位，再把整数组合起来。',
      '两个加数分别约为 ' + left + ' 和 ' + right + '，估算的和为 ' + (left + right) + '。');
  });

  skill('decimal_sub_visual', '用图比较涂色量之差', function (h, id) {
    var a = h.int(id, 47, 93), b = h.int(id + '_b', 12, 43);
    return number(h, id, '两块百格板一样大，甲板涂了 ' + a + ' 格，乙板涂了 ' + b + ' 格。以一整板为 1，甲的涂色比乙多多少？',
      decimal(a - b), '对齐两个部分，比较蓝格个数。',
      '蓝格相差 ' + a + ' − ' + b + ' = ' + (a - b) + ' 格，每格 0.01，所以相差 ' + decimal(a - b) + '。',
      grid(h, [a, b], ['甲板', '乙板']));
  });

  skill('decimal_sub_tenths', '相同单位的小数相减', function (h, id) {
    var a = h.int(id, 9, 38), b = h.int(id + '_b', 2, 8);
    return number(h, id, decimal(a * 10) + ' − ' + decimal(b * 10) + ' 等于多少？', decimal((a - b) * 10),
      '两个数都写成几个十分之一，再相减。',
      '从 ' + a + ' 个十分之一里去掉 ' + b + ' 个，剩下 ' + (a - b) + ' 个十分之一，也就是 ' + decimal((a - b) * 10) + '。');
  });

  skill('decimal_sub_count_up', '从减数向上数到被减数', function (h, id) {
    var a = h.int(id, 2, 8) * 100 + h.int(id + '_a', 11, 55), b = Math.ceil(a / 100) * 100 + h.int(id + '_d', 6, 95);
    return number(h, id, '用“往上加”的方法算 ' + decimal(b) + ' − ' + decimal(a) + '。', decimal(b - a),
      '从较小的数出发，先加到紧邻的整数。',
      '从 ' + decimal(a) + ' 到 ' + Math.ceil(a / 100) + ' 增加 ' + decimal(100 - a % 100) +
      '，接着到 ' + decimal(b) + ' 增加 ' + decimal(b - Math.ceil(a / 100) * 100) + '。两段合计 ' + decimal(b - a) + '。');
  });

  skill('decimal_sub_split', '减数拆成整一和零头', function (h, id) {
    var a = h.int(id, 412, 982), w = h.int(id + '_w', 1, 3), small = h.int(id + '_b', 13, 85);
    var b = w * 100 + small;
    return number(h, id, '先减整数，再减小数部分，计算 ' + decimal(a) + ' − ' + decimal(b) + '。', decimal(a - b),
      '把减数拆成整数部分和小数部分，依次减掉。',
      decimal(b) + ' = ' + w + ' + ' + decimal(small) + '。先减 ' + w + ' 得 ' + decimal(a - w * 100) +
      '，再减 ' + decimal(small) + '，得 ' + decimal(a - b) + '。');
  });

  skill('decimal_sub_compensate', '把减数凑整后补回来', function (h, id) {
    var a = h.int(id, 415, 948), w = h.int(id + '_w', 2, 4), gap = h.int(id + '_gap', 1, 9);
    return number(h, id, '用凑整的方法算 ' + decimal(a) + ' − ' + decimal(w * 100 - gap) + '。', decimal(a - w * 100 + gap),
      '先按减去整一数算，看看是不是减多了。',
      '先减 ' + w + ' 得 ' + decimal(a - w * 100) + '，比原来应减的多减了 ' + decimal(gap) +
      '，把这部分加回来得 ' + decimal(a - w * 100 + gap) + '。');
  });

  skill('decimal_sub_equal_shift', '被减数和减数同加后求差', function (h, id) {
    var a = h.int(id, 414, 941), b = h.int(id + '_b', 111, 318), extra = 100 - b % 100;
    return number(h, id, '先给两数同时加 ' + decimal(extra) + '，让减数成为整一数，再算 ' + decimal(a) + ' − ' + decimal(b) + '。',
      decimal(a - b), '数轴上两个点同向移动相同的距离，两点之间的距离保持不变。',
      '同加 ' + decimal(extra) + ' 后，新算式是 ' + decimal(a + extra) + ' − ' + decimal(b + extra) +
      '，与原算式差相同，等于 ' + decimal(a - b) + '。');
  });

  skill('decimal_sub_units', '减去若干个百分之一', function (h, id) {
    var a = h.int(id, 13, 89), b = h.int(id + '_b', 1, 9);
    return number(h, id, '从 ' + a + ' 个百分之一中去掉 ' + b + ' 个百分之一。剩下的写成小数。', decimal(a - b),
      '先算同样大小的小份还剩多少个，再换回小数。',
      a + ' − ' + b + ' = ' + (a - b) + '，这些百分之一就是 ' + decimal(a - b) + '。');
  });

  skill('decimal_sub_borrow', '从十分位借到百分位', function (h, id) {
    var a = h.int(id, 32, 94) * 10 + h.int(id + '_a', 1, 3), b = h.int(id + '_b', 10, 29) * 10 + h.int(id + '_c', 6, 9);
    return number(h, id, '笔算 ' + fixed(a, 2) + ' − ' + fixed(b, 2) + '。', decimal(a - b),
      '百分位不够减时，从前一位借一个十分之一，换成 10 个百分之一。',
      '百分位借来 10 后，可以算 ' + (10 + a % 10) + ' − ' + b % 10 + '。相邻的高位记得少 1，逐位相减得 ' + decimal(a - b) + '。');
  });

  skill('decimal_sub_integer', '从整数减去两位小数', function (h, id) {
    var a = h.int(id, 4, 21), b = h.int(id + '_b', 127, 386);
    return number(h, id, '用竖式计算 ' + a + ' − ' + fixed(b, 2) + '。', decimal(a * 100 - b),
      '先把整数写成末尾补两个零的小数。借来的一个一可以换成 100 个百分之一。',
      '把 ' + a + ' 写成 ' + fixed(a * 100, 2) + '。借 1 个一换成 100 个百分之一，从这些小份里减去减数的小数部分，' +
      '再减去减数的整数部分，得到 ' + decimal(a * 100 - b) + '。');
  });

  skill('decimal_sub_missing', '把减法同未知加数联系起来', function (h, id) {
    var a = h.int(id, 111, 533), b = h.int(id + '_b', 45, 316);
    return number(h, id, decimal(a + b) + ' − ' + decimal(a) + ' = □，也就是 ' + decimal(a) + ' + □ = ' + decimal(a + b) + '。',
      decimal(b), '用另一个加数与已知加数组成总数。',
      '两个数都化成百分之一的个数，用总数的 ' + (a + b) + ' 个减去已知的 ' + a + ' 个，差为 ' + b +
      ' 个百分之一，也就是 ' + decimal(b) + '。');
  });

  skill('decimal_estimate_sub', '取整后估算小数差', function (h, id) {
    var a = h.int(id, 428, 925), b = h.int(id + '_b', 113, 368);
    var left = Math.round(a / 100), right = Math.round(b / 100);
    return number(h, id, '两个数各四舍五入到个位，估算 ' + decimal(a) + ' − ' + decimal(b) + '。', left - right,
      '分别看两个数的十分位，从较大的近似数减去较小的近似数。',
      '被减数约为 ' + left + '，减数约为 ' + right + '。估计相差 ' + left + ' − ' + right + ' = ' + (left - right) + '。');
  });

  skill('decimal_sub_align', '用添零对齐被减数', function (h, id) {
    var a = h.int(id, 41, 95) * 10, b = h.int(id + '_b', 113, 315);
    return number(h, id, '对齐小数点后计算 ' + decimal(a) + ' − ' + fixed(b, 2) + '。', decimal(a - b),
      '先确认被减数的百分位表示几个百分之一。可以用零写出来。',
      decimal(a) + ' 可以补写成 ' + fixed(a, 2) + '。百分位 0 不够减时向前借位，再从右往左算，得 ' + decimal(a - b) + '。');
  });

  skill('decimal_sub_remove_zero', '把小数差化简', function (h, id) {
    var z = h.int(id, 1, 9), a = h.int(id + '_a', 45, 85) * 10 + z, b = h.int(id + '_b', 13, 38) * 10 + z;
    return number(h, id, fixed(a, 2) + ' − ' + fixed(b, 2) + ' 的差是多少？算完可简写。', decimal(a - b),
      '两数百分位相同，末位相减的结果想想怎样简写。',
      '百分位相减为 0，按位减得 ' + fixed(a - b, 2) + '。去掉小数末尾的 0，可以简写为 ' + decimal(a - b) + '。');
  });

  skill('decimal_add_sub_story', '用加减法计算购物找零', function (h, id) {
    var a = h.int(id, 118, 469), b = h.int(id + '_b', 129, 438), cash = 1000;
    return number(h, id, '小岚付 ' + decimal(cash) + ' 元，买一张 ' + decimal(a) + ' 元的卡片和一盒彩笔 ' +
      decimal(b) + ' 元。应找回多少元？', decimal(cash - a - b),
      '先把两个价格相加求花费，再看付的钱还剩多少。',
      '一共花 ' + decimal(a) + ' + ' + decimal(b) + ' = ' + decimal(a + b) + ' 元，应找 ' +
      decimal(cash) + ' − ' + decimal(a + b) + ' = ' + decimal(cash - a - b) + ' 元。');
  });


  unit('zh-v2-xiao-shu-jia-jian-fa-2', '小数的加法和减法', '🧮', '让相同数位对齐，用进退位、凑整和估算处理小数加减。', '小数算阁', '进退星桥',
    [['🪙', '零钱铺'], ['➕', '对齐台']],
    [
      ['相同数位对齐', '小数点对齐，就使个位、十分位和百分位分别对齐。末尾不够长的数可以补 0。'],
      ['从末位起算', '由右向左，满十向前一位进 1，不够减从前一位借 1 当作本位的 10。得数的小数末尾有 0 可以去掉。'],
      ['用计数单位想', '可以把同样大的百格板上的涂色合并或比较。一个十分之一能换成十个百分之一。'],
      ['估算和实际问题', '分别估成方便计算的数，再相加或相减，就是大致结果。花费、找零、测量等需要准确值时，用对齐数位的方法求准确得数。']
    ], [
      level('加法的位值模型', 'decimal_add_visual decimal_add_tenths decimal_add_hundredths decimal_add_match',
        'add-decimals-visually adding-decimals-without-the-standard-algorithm-1 adding-decimals-without-the-standard-algorithm-2 adding-decimals-without-the-standard-algorithm-3',
        '把两个小数合起来时，要把相同大小的计数单位相加。百格板让我们看得见每个百分之一有多大。',
        '0.1 = 10 个 0.01。', '用百格板计算 0.2 + 0.37',
        ['0.2 涂 20 格，0.37 涂 37 格。', '把格数相加，得 20 + 37 = 57。', '57 个百分之一等于 0.57。'], '两块板作单位时，大小和小格的分法应相同。'),
      level('拆分凑整与估和', 'decimal_add_split decimal_add_make_one decimal_add_compensate decimal_estimate_add',
        'adding-decimals-without-the-standard-algorithm-4 adding-decimals-without-the-standard-algorithm-5 adding-decimals-without-the-standard-algorithm-6 estimating-with-adding-decimals',
        '可以拆一个加数，把另一个凑成整数。估算时先按要求取近似数，算的是大致总量。',
        'a + b 也可写成 a + (b 拆出的部分) + (剩下的部分)。', '心算 1.78 + 2.36 并估计总量',
        ['1.78 离 2 差 0.22，把 2.36 拆成 0.22 和 2.14。', '1.78 + 0.22 = 2，再加 2.14，得 4.14。', '按个位估算时，1.78 约为 2，2.36 也约为 2，估计和为 4。'], '凑整后的剩余部分要加回去，估算用近似数，结果通常不精确。'),
      level('小数加法的竖式', 'decimal_add_carry decimal_add_align decimal_sum_zero',
        'adding_decimals_0.5 adding_decimals adding_decimals_2',
        '加法竖式中小数点对齐，才能把相同数位的数合起来。某位满十就在前一位增加一个单位。',
        '个位对个位，十分位对十分位，百分位对百分位。', '笔算 2.5 + 1.76',
        ['把 2.5 写成 2.50，小数点对齐。', '百分位和是 6，十分位 5 + 7 = 12，留下 2 向个位进 1。', '个位 2 + 1 + 1 = 4，得 4.26。'], '题目没有指定位数时，和末尾的小数零可去掉。'),
      level('减法的位值模型', 'decimal_sub_visual decimal_sub_tenths decimal_sub_count_up decimal_sub_units',
        'subtract-decimals-visually subtracting-decimals-without-the-standard-algorithm-1 subtracting-decimals-without-the-standard-algorithm-2 subtracting-decimals-without-the-standard-algorithm-3',
        '两个小数相减时，把相同计数单位的部分比较。也可以从较小的数往上数到较大的数，所加的量就是差。',
        '差 + 减数 = 被减数。', '比较 0.73 和 0.46',
        ['两数分别表示 73 个、46 个百分之一。', '相减得 73 − 46 = 27。', '换回小数是 0.27，也可用 0.46 + 0.27 = 0.73 验算。'], '单位相同时才可以直接将小份的个数相减。'),
      level('拆分凑整与估差', 'decimal_sub_split decimal_sub_compensate decimal_sub_equal_shift decimal_estimate_sub',
        'subtracting-decimals-without-the-standard-algorithm-4 subtracting-decimals-without-the-standard-algorithm-5 subtracting-decimals-without-the-standard-algorithm-6 estimating-with-subtracting-decimals',
        '减数接近整数，先减整数再加回来会较易算。估差时按指定数位先求两个近似数。',
        '多减多少，就把多少加回来。', '算 7.43 − 2.96，并估一估',
        ['把 2.96 看成 3，先算 7.43 − 3 = 4.43。', '多减 0.04，补回去，得 4.47。', '估算时把两数取成 7 和 3，估计差为 4。'], '补偿是在已经多减之后做加法。'),
      level('退位和整数减小数', 'decimal_sub_borrow decimal_sub_integer decimal_sub_align decimal_sub_remove_zero',
        'subtracting-decimals-without-the-standard-algorithm-7 subtracting_decimals_0.5 subtracting_decimals subtracting_decimals_2',
        '被减数的小数位数少时，可以在末尾补零。低位不够减就找高位退位，每退 1 到后一位就是 10。',
        '1 个一 = 10 个十分之一 = 100 个百分之一。', '计算 5 − 2.38',
        ['把 5 写成 5.00，和 2.38 的小数点对齐。', '从个位借一后，十分位可以分出一个十分之一给百分位。', '百分位 10 − 8 = 2，十分位 9 − 3 = 6，个位 4 − 2 = 2。', '写上小数点，得 2.62。'], '借位后，被借出的数位要少计一个单位。'),
      level('加减相连解问题', 'decimal_sub_missing decimal_add_sub_story',
        'subtracting-decimals-without-the-standard-algorithm-8 adding_and_subtracting_decimals_word_problems',
        '先确定已知的是总量还是其中一部分。算找零时，用付款减去全部花费。',
        '找零 = 付款 − (第一项花费 + 第二项花费)。', '付 10 元买 3.65 元和 2.6 元的物品',
        ['两个价格相加，3.65 + 2.60 = 6.25 元。', '付款金额补到百分位为 10.00 元。', '10.00 − 6.25 = 3.75 元。'], '先求总花费，选择花费中的一项来减会漏算。'),
      level('小数加减挑战', 'decimal_add_visual decimal_add_align decimal_estimate_add decimal_sub_borrow decimal_sub_integer decimal_add_sub_story', '',
        '先估算能找到答案的大致范围。再用相同数位对齐、进位或退位算出准确值。',
        '先对齐小数点，从末位起算，最后补上小数点。', '检查 8.4 − 3.78',
        ['将 8.4 与 3.78 取成 8 和 4，差大约是 4。', '将 8.4 写成 8.40，按位退位相减。', '差是 4.62，加回 3.78 得 8.40。'], '估算与验算承担不同的工作，最后可用加法验证减法。')
    ]);

  // 十二、图形的运动
  function symmetryGrid(h, half, other, point, axisX) {
    var x0 = 21, y0 = 19, tile = 17, svg = '';
    var i;
    for (i = 0; i <= 11; i++) svg += line(x0 + i * tile, y0, x0 + i * tile, y0 + 6 * tile, '#dbeafe');
    for (i = 0; i <= 6; i++) svg += line(x0, y0 + i * tile, x0 + 11 * tile, y0 + i * tile, '#dbeafe');
    [half, other].forEach(function (cells, j) {
      cells.forEach(function (cell) {
        svg += rect(x0 + cell[0] * tile, y0 + cell[1] * tile, tile, tile, j ? '#fbbf24' : '#60a5fa');
      });
    });
    svg += '<path d="M' + (x0 + axisX * tile) + ' 13v114" stroke="#b45309" stroke-width="2" stroke-dasharray="5 3"/>';
    if (point) svg += h.dot(x0 + point[0] * tile, y0 + point[1] * tile, '#2563eb', 'P', 4, -7);
    return h.svg(svg, '方格图，棕色竖虚线是折叠线');
  }

  skill('symmetry_axis', '找图中的竖直对称轴', function (h, id) {
    var center = h.int(id, 81, 158), width = h.int(id + '_w', 30, 48), height = h.int(id + '_h', 39, 70);
    var svg = rect(center - width, 82 - height / 2, width * 2, height, '#bfdbfe');
    var names = h.pick([['甲', '乙', '丙'], ['A', 'B', 'C']]);
    var axis = 1;
    var positions = [center - width / 2, center, center + width / 2];
    names = h.shuffle(names);
    positions.forEach(function (x, i) {
      svg += '<path d="M' + x + ' 32V133" stroke="#b45309" stroke-width="2" stroke-dasharray="4 3"/>' + label(x, 24, names[i]);
    });
    return choice(h, id, '长方形宽为 ' + (width * 2) + ' 个单位、高为 ' + height + ' 个单位。三条标出的虚线中，哪条是它的对称轴？',
      names[axis], names.filter(function (_, i) { return i !== axis; }),
      '沿虚线折叠，想象左右两侧能否完全重合。',
      names[axis] + '经过长方形的正中，上下边都被平分。沿这条线一折，左右两块完全重合。',
      h.svg(svg, '一个长方形和三条竖直候选折叠线'));
  });

  skill('symmetry_count_rect', '数普通长方形的对称轴', function (h, id) {
    var w = h.int(id, 84, 158), height = h.int(id + '_h', 33, 65);
    return number(h, id, '这个长方形长 ' + w + ' 个单位、宽 ' + height + ' 个单位。它有几条对称轴？', 2,
      '想象把上下两边对齐、左右两边对齐、再尝试沿对角线折。',
      '横着从中间折，能让上下重合；竖着从中间折，能让左右重合。沿对角线折时边长不匹配，共有 2 条。',
      h.svg(rect(120 - w / 2, 75 - height / 2, w, height, '#bfdbfe'), '长和宽不相等的长方形'));
  });

  skill('symmetry_count_square', '数正方形的对称轴', function (h, id) {
    var w = h.int(id, 45, 104);
    return number(h, id, '图中正方形的边长是 ' + w + ' 个单位。它共有几条对称轴？', 4,
      '试试过边的中点折，还可以让哪两个顶点对折？',
      '横中线和竖中线可分别对折。两条对角线也各能让两个等大的直角三角形重合，一共 4 条。',
      h.svg(rect(120 - w / 2, 75 - w / 2, w, w, '#bfdbfe'), '一个正方形'));
  });

  skill('symmetry_point', '数点到对称轴有几格', function (h, id) {
    var distance = h.int(id, 1, 4), row = h.int(id + '_row', 1, 5), axis = h.int(id + '_axis', 4, 6);
    return number(h, id, '点 P 的对称点在虚线右侧几格？',
      distance, '沿经过 P 的横格线，数到棕色虚线的格数。',
      'P 距对称轴 ' + distance + ' 格。折叠后对应点在同一条横线上，距轴也为 ' + distance + ' 格。',
      symmetryGrid(h, [], [], [axis - distance, row], axis));
  });

  skill('symmetry_finish', '补画轴对称图形的一半', function (h, id) {
    var axis = 5, inset = h.int(id, 1, 3), top = h.int(id + '_top', 0, 3), width = h.int(id + '_w', 2, 3);
    var left = [], i;
    for (i = 0; i < width; i++) left.push([axis - inset - i, top]);
    left.push([axis - inset, top + 1], [axis - inset, top + 2]);
    return choice(h, id, '蓝色图形最上面有 ' + width + ' 格，顶行上方还有 ' + top +
      ' 行空白。怎样在虚线右边补画另一半？（从贴着虚线的格子开始算第 1 列。）',
      '从右侧第 ' + inset + ' 列填一竖条，最上方横条向右伸出',
      ['从右侧第 ' + inset + ' 列填一竖条，最下方横条向右伸出', '从右侧第 ' + (inset + 1) + ' 列填一竖条，最上方横条向右伸出'],
      '每个蓝格都在原来同一行找对应格，左右格到虚线同样远。',
      '左半边的竖条从虚线往左数在第 ' + inset + ' 列。折过去仍从虚线数第 ' + inset +
      ' 列。横条还在原来那一行，从竖条向右伸出。', symmetryGrid(h, left, [], null, axis));
  });

  skill('symmetry_check', '检查两半能否重合', function (h, id) {
    var row = h.int(id, 0, 3), inset = h.int(id + '_inset', 1, 3), w = h.int(id + '_w', 2, 3);
    var x = 5 - inset;
    var left = [[x, row], [x, row + 1], [x - 1, row + 1]], rightX = 9 - x;
    var good = h.pick([true, false]);
    var right = [[rightX, row], [rightX, row + 1], [rightX + 1, row + 1 + (good ? 0 : 1)]];
    if (w === 3) {
      left.push([x - 2, row + 1]);
      right.push([rightX + 2, row + 1]);
    }
    return choice(h, id, '蓝色一半有 ' + (w + 1) + ' 格，最上格离虚线 ' + inset +
      ' 列，上面有 ' + row + ' 行空白。沿虚线对折，蓝色和黄色部分能完全重合吗？',
      good ? '能完全重合' : '不能完全重合', [good ? '不能完全重合' : '能完全重合'],
      '逐行核对左右格子离虚线的距离，注意是否错行。',
      good ? '左右每对格子在同一行，到虚线的距离相同，折起来正好重合。' :
        '至少有一个黄色格子比对应蓝格低一行，对折只改变左右位置，这两个格子无法重合。',
      symmetryGrid(h, left, right, null, 5));
  });

  unit('zh-v2-tu-xing-de-yun-dong-2', '图形的运动（二）', '🦋', '用对折找轴对称图形的对称轴，并在方格纸上补画。', '对称书庭', '镜像星廊',
    [['🪞', '镜面墙'], ['🦋', '蝶翼亭']],
    [
      ['轴对称', '沿一条直线对折，两侧完全重合，就得到轴对称图形。这条折痕所在的直线是对称轴。'],
      ['轴可能有几条', '有些图形有不止一条对称轴。普通长方形有两条，正方形还多了两条沿对角线的轴。'],
      ['找对应点', '两个对应点到轴的距离相等，它们的连线垂直于对称轴。对称轴上的点折过去位置不变。'],
      ['补画另一半', '先找原图每个关键点到轴的方向和距离，再在轴的另一边定位。最后按原来的顺序把对应点连起来。']
    ], [
      level('对折找对称轴', 'symmetry_axis symmetry_count_rect', 'axis_of_symmetry',
        '图形沿直线折过去时，要两边处处对得上。能这样折叠的直线就是对称轴。',
        '对折后的两半应完全重合。', '找普通长方形的对称轴',
        ['沿竖直中线折，左右的短边重合。', '沿水平中线折，上下的长边重合。', '沿对角线折时相邻两边长度不同，不能重合。'], '把图形分成面积一样大的两部分，还要检查形状能否完全叠上。'),
      level('在格纸上补画', 'symmetry_point symmetry_finish', 'drawing-lines-of-symmetry-and-symmetrical-figures',
        '对称轴像方格纸上的折痕。面对一条竖直的对称轴，原点和对应点仍在同一横行。',
        '对应点到轴等距，跨过去的方向与轴垂直。', '点 P 在竖直轴左侧 3 格',
        ['沿 P 所在的横格线向右找到轴。', '过轴后再数 3 格，标出对应点。', '其余各点也这样标出，再把对应点依次连起来。'], '连线时要记住各个点原来的连接顺序。'),
      level('多条轴与重合检验', 'symmetry_count_square symmetry_check', '',
        '一个图形可能沿几个不同方向折叠。每次候选的轴都要用完全重合来检验。',
        '同一图形的每条轴，都要让对应部分完全重合。', '检验正方形的一条对角线',
        ['把正方形沿一条对角线分成两个三角形。', '沿这条对角线折，两个三角形的对应边和顶点重合。', '另一条对角线也能这样折，加上横、竖中线共 4 条。'], '检查方格图时，对称的格子要同一行、等距离。'),
      level('轴对称挑战', 'symmetry_axis symmetry_count_square symmetry_point symmetry_finish symmetry_check', '',
        '遇到候选轴，先看看轴两边有没有对应点。补画好后再对折核查。',
        '到轴距离相等，而且对应点的连线垂直于轴。', '检验一对格子在竖轴两侧',
        ['从左格右移两格到轴。', '从轴再右移两格，定位对应的右格。', '若给出的右格在上一行，就不重合。'], '不要只检验离轴的格数，还要检查在同一横行。')
    ]);

  // 十三、平均数
  skill('mean_list', '列式求几个数的平均数', function (h, id) {
    var mean = h.int(id, 11, 43), delta = h.int(id + '_d', 2, 9);
    var values = h.shuffle([mean - delta, mean - 1, mean + delta + 1]);
    return number(h, id, '小乔三天分别读了 ' + values.join('、') + ' 页，平均每天读多少页？', mean,
      '先合计三天的页数，再平均分回三天。',
      values.join(' + ') + ' = ' + (mean * 3) + '。把总页数平均分成 3 份，每份就是 ' + mean + ' 页。');
  });

  skill('mean_chart', '从统计图求平均数', function (h, id) {
    var start = h.int(id, 4, 7), delta = h.int(id + '_d', 1, 3), step = h.pick([2, 5, 10, 20]);
    var counts = h.shuffle([start - delta, start, start + delta]);
    return number(h, id, '三天的回收瓶数如图，纵轴每格表示 ' + step + ' 个。平均每天回收多少个瓶子？', start * step,
      '从柱顶读出每天的数量，再除以天数。',
      '读出三天分别为 ' + counts.map(function (n) { return n * step; }).join('、') + ' 个，合计 ' +
      start * step * 3 + ' 个，除以 3 得 ' + start * step + ' 个。', barGraph(h, ['周一', '周二', '周三'], counts, step, '个'));
  });

  skill('mean_table', '从记录表求平均数', function (h, id) {
    var a = h.int(id, 10, 34), b = h.int(id + '_d', 2, 8);
    var values = [a - b, a + 1, a + b, a - 1];
    var table = '<table class="ratio-table"><thead><tr><th>小组</th><th>甲</th><th>乙</th><th>丙</th><th>丁</th></tr></thead>' +
      '<tbody><tr><th>收集数（张）</th><td>' + values.join('</td><td>') + '</td></tr></tbody></table>';
    return number(h, id, '甲、乙、丙、丁四组的卡片数记录在表中。甲组收集了 ' + values[0] +
      ' 张，丙组收集了 ' + values[2] + ' 张。平均每组收集多少张？', a,
      '把四组收集的张数都加进来，再除以四。',
      '甲丙两组的和是 ' + (2 * a) + '，乙丁两组的和也是 ' + (2 * a) + '，加起来除以 4 是 ' + a + '。',
      table);
  });

  skill('mean_missing', '由平均数和份数找缺失值', function (h, id) {
    var a = h.int(id, 12, 42), b = h.int(id + '_b', 2, 9), c = h.int(id + '_c', 1, 8);
    var first = a + b, second = a - c;
    return number(h, id, '小杰三天平均每天练习 ' + a + ' 分钟，前两天分别练了 ' + first + ' 分钟和 ' +
      second + ' 分钟，第三天练了几分钟？', a - b + c,
      '先用平均数和天数求三天总量，再扣掉已知两天。',
      '三天共 ' + (3 * a) + ' 分钟，前两天共 ' + (first + second) + ' 分钟。相减得 ' + (a - b + c) + ' 分钟。');
  });

  skill('mean_balance', '用移多补少理解平均数', function (h, id) {
    var low = h.int(id, 7, 25), gap = h.int(id + '_d', 1, 8), high = low + 2 * gap;
    return number(h, id, '甲有 ' + high + ' 枚棋子，乙有 ' + low + ' 枚。甲给乙几枚后，两人的棋子一样多？', gap,
      '甲给乙一枚时，甲少一枚，乙多一枚，二者的差少了两枚。',
      '原来相差 ' + (high - low) + ' 枚，每次给一枚可以消掉两枚差，给 ' + gap + ' 枚后两人都有 ' + (low + gap) + ' 枚。');
  });

  unit('zh-v2-ping-jun-shu-yu-tiao-xing-tong-ji-tu', '平均数与条形统计图', '⚖️', '从一组数据或统计图求平均数，也能由平均数找回缺失的数据。', '均分书台', '均衡星池',
    [['🏺', '均分池'], ['⚖️', '平衡台']],
    [
      ['平均数是什么', '把一组量合起来，再平均分给原来的各份，得到的是平均数。用它可以表示这组数的大致水平。'],
      ['移多补少', '从多的一份拿一些补到少的一份，总数保持不变。把各份补到同样多，这个同样多的数就是平均数。'],
      ['从统计图或表求平均', '先读取各栏或各柱的数量，再相加求总量。总量除以项目数，就得到每项的平均量。'],
      ['找缺少的数据', '平均数乘份数能还原总量。扣掉已经知道的量，就得到未填的数据。']
    ], [
      level('求平均数', 'mean_list mean_balance', 'calculating-the-mean',
        '平均数相当于把总数量重新平均分配。有的原始数量低于平均数，也有的高于它。',
        '平均数 = 总数量 ÷ 总份数。', '每天读 11、14、17 页',
        ['三天总共 11 + 14 + 17 = 42 页。', '将 42 页平均分给三天。', '42 ÷ 3 = 14，平均每天 14 页。'], '除的是数据的份数，原来的每天页数可以彼此不同。'),
      level('从图表读平均数', 'mean_chart mean_table', 'calculating-the-mean-from-various-data-displays',
        '求平均数的关系不因数据展示方式而变。读统计图时先用正确的单位读出每项数量。',
        '平均数 = (各项数量相加) ÷ 项数。', '图中三根柱为 3、4、5 格，每格 5 个',
        ['读出三项为 15、20、25 个。', '相加得 60 个。', '有 3 项，平均每项 60 ÷ 3 = 20 个。'], '每格代表 5 个，不能把柱的格数直接当成个数。'),
      level('平均数反推数据', 'mean_missing mean_list', 'find-a-missing-value-given-the-mean',
        '有了平均数和份数，就能找出原来的总数量。剩下一份未知时，用总量扣除其他份。',
        '未知数据 = 平均数 × 份数 − 已知数据总和。', '三天平均 20 分钟，两天已知为 17 和 21 分钟',
        ['三天总计 20 × 3 = 60 分钟。', '已知两天共 17 + 21 = 38 分钟。', '剩下一天是 60 − 38 = 22 分钟。'], '求总量时用全部数据的份数，包括未知的那份。'),
      level('平均数挑战', 'mean_list mean_balance mean_chart mean_table mean_missing', '',
        '平均数与总量可以互相推出。先认准份数，再选择先加后除还是先乘后减。',
        '总量 = 平均数 × 份数。', '四组平均收集 15 张，其中三组共 46 张',
        ['四组总量是 15 × 4 = 60 张。', '减去已知的 46 张，第四组有 14 张。', '检查 (46 + 14) ÷ 4 = 15，符合题意。'], '图里有几项就按题目纳入几项，即使某项数据是零，也占一份。')
    ]);


  global.MathContent.register('g4', {
    id: 'g4', slug: 'zh-grade-4', title: '四年级', order: 4,
    khanRef: '可汗中文版 · 四年级', khanUrl: 'https://zh.khanacademy.org/math/zh-grade-4',
    realm: { ascend: '四年书院', galaxy: '四年星域' },
    units: units, skills: skills
  });
})(window);
