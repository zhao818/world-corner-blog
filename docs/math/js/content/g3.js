/* 数学冒险课程内容：三年级。对应可汗中文版 11 个单元、89 个练习。 */
(function (global) {
  'use strict';

  var units = [];
  var skills = {};

  function skill(name, title, make) {
    var id = 'g3_' + name;
    skills[id] = { title: title, make: function (h) { return make(h, id); } };
  }

  function opts(hint, explanationHtml, visualHtml) {
    return { hint: hint, explanationHtml: explanationHtml, visualHtml: visualHtml || '' };
  }

  function num(h, id, prompt, answer, hint, why, unit, visual) {
    var o = opts(hint, why, visual);
    o.numericValue = Number(answer);
    o.unit = unit || '';
    return h.keypad(id, prompt, answer, o);
  }

  function choice(h, id, prompt, answer, wrong, hint, why, visual) {
    var o = opts(hint, why, visual);
    o.optionLimit = wrong.length + 1;
    return h.choice(id, prompt, answer, wrong, o);
  }

  function steps(h, id, prompt, ordered, wrong, hint, why) {
    var chips = ordered.concat([wrong]).map(function (label, i) {
      return { id: 's' + i, labelHtml: label };
    });
    var q = h.steps(id, prompt, chips, ordered.map(function (_, i) { return 's' + i; }), why);
    q.hint = hint;
    return q;
  }

  function level(title, icon, names, khan, intro, rule, example, a, b, c, tip) {
    return {
      title: title, icon: icon, khan: khan,
      skills: names.split(' ').map(function (name) { return 'g3_' + name; }),
      lesson: { intro: intro, formulaHtml: rule, exampleTitle: example, exampleSteps: [a, b, c], tip: tip }
    };
  }

  function unit(khan, title, icon, subtitle, ascend, galaxy, landmarks, guide, levels) {
    var id = 'g3_u' + (units.length + 1);
    levels.forEach(function (item, i) {
      item.isBoss = i === levels.length - 1;
      item.id = id + (item.isBoss ? '_boss' : '_l' + (i + 1));
    });
    units.push({
      id: id, khan: 'xf2f7ddeeb5caa97a:' + khan, title: title, icon: icon, subtitle: subtitle,
      realm: { ascend: ascend, galaxy: galaxy },
      landmarks: landmarks.map(function (pair) { return { ico: pair[0], text: pair[1] }; }),
      guidebook: guide.map(function (pair) { return { title: pair[0], body: pair[1] }; }),
      levels: levels
    });
  }

  function label(x, y, text) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="#172554" font-size="13">' + text + '</text>';
  }

  function svgCoords(svg) {
    return svg.replace(/\d+\.\d{3,}/g, function (coordinate) {
      return Number(coordinate).toFixed(2);
    });
  }

  function timeline(h, ticks, mark, segments, lengths) {
    var dx = 280 / (ticks.length - 1);
    var span = lengths ? lengths[0] + lengths[1] : 0;
    var positions = ticks.map(function (_, i) {
      return 20 + (lengths && i === 1 ? 280 * lengths[0] / span : i * dx);
    });
    var svg = '<path d="M20 45h280l-6 -4m6 4l-6 4" fill="none" stroke="#334155"/>';
    ticks.forEach(function (tick, i) {
      var x = positions[i];
      var y = lengths && i === 1 && (x < 76 || x > 244) ? 84 : 65;
      svg += '<path d="M' + x + ' 40v' + (y === 84 ? 34 : 10) + '" stroke="#334155"/>' + label(x, y, tick);
      if (i === mark) svg += h.dot(x, 45, '#dc2626', '', 0, 0) + label(x, 30, '？');
    });
    (segments || []).forEach(function (segment, i) {
      svg += label((positions[i] + positions[i + 1]) / 2, 30, segment);
    });
    return h.svgBox(svgCoords(svg), '从左到右的数轴', 320, 97);
  }

  function clock(h, hour, minute) {
    var svg = '<circle cx="120" cy="75" r="61" fill="white" stroke="#64748b"/>';
    for (var n = 1; n <= 12; n++) {
      var rad = n * Math.PI / 6;
      svg += label(120 + 48 * Math.sin(rad), 80 - 48 * Math.cos(rad), n);
    }
    svg += '<path d="M120 75v-30" stroke="#172554" stroke-width="4" stroke-linecap="round" transform="rotate(' +
      ((hour % 12) * 30 + minute * 0.5) + ' 120 75)"/>' +
      '<path d="M120 75v-40" stroke="#0369a1" stroke-width="2.5" stroke-linecap="round" transform="rotate(' +
      (minute * 6) + ' 120 75)"/>' + h.dot(120, 75, '#172554', '');
    return h.svg(svgCoords(svg), '用短针表示时、长针表示分的钟面');
  }

  function time(minutes) {
    var m = minutes % 60;
    return Math.floor(minutes / 60) + '时' + (m ? m + '分' : '整');
  }

  skill('time_unit', '选时间单位', function (h, id) {
    var entry = h.pick([
      ['拍一下手', 1, '秒'], ['眨几下眼', 3, '秒'], ['咳嗽一声', 1, '秒'],
      ['走过教室门口', 2, '秒'], ['说一句短话', 4, '秒'], ['跑完五十米', 10, '秒'],
      ['做一套课间操', 6, '分'], ['刷一次牙', 3, '分'], ['上一节数学课', 40, '分'],
      ['做完一次眼保健操', 5, '分'], ['从学校步行回附近的家', 12, '分'], ['吃完一顿午饭', 20, '分'],
      ['夜里睡一觉', 9, '时'], ['从早上七点到下午五点', 10, '时'],
      ['从上午九点到中午十二点', 3, '时'], ['从午饭后一点到下午四点', 3, '时'],
      ['从上午八点到晚上八点', 12, '时'], ['从下午两点到下午六点', 4, '时']
    ]);
    return choice(h, id, entry[0] + '大约需要 ' + entry[1] + '（ ）。选合适的单位。',
      entry[2], ['秒', '分', '时'].filter(function (u) { return u !== entry[2]; }),
      '想一想，这件事比一分钟长还是短？要用一整小时吗？',
      entry[0] + '大约需要 ' + entry[1] + ' ' + entry[2] + '，把这个数换成别的单位，表示的时间长短就变了。');
  });

  skill('time_convert', '换算时分秒', function (h, id) {
    var pair = h.pick([['时', '分'], ['分', '秒']]);
    var a = h.int(id, 1, 5), b = h.int(id + 'b', 0, 59);
    return num(h, id, a + ' ' + pair[0] + ' ' + b + ' ' + pair[1] + '合多少' + pair[1] + '？',
      a * 60 + b, '先把大单位换成小单位，再加零头。',
      '1 ' + pair[0] + '等于 60 ' + pair[1] + '。共有 ' + a + ' 个 60，再加 ' + b +
      '，得 ' + (a * 60 + b) + ' ' + pair[1] + '。', pair[1]);
  });

  skill('time_seconds_story', '把分钟换成秒', function (h, id) {
    var m = h.int(id, 2, 8), s = h.int(id + 's', 5, 50);
    return num(h, id, '跳绳活动用了 ' + m + ' 分 ' + s + ' 秒。计时器只显示秒，会显示多少秒？',
      m * 60 + s, '活动先用了几个完整的 60 秒？',
      m + ' 分是 ' + (m * 60) + ' 秒，与剩下的 ' + s + ' 秒合起来是 ' + (m * 60 + s) + ' 秒。', '秒');
  });

  skill('time_clock', '看钟面算间隔', function (h, id) {
    var hour = h.int(id, 1, 11), a = h.int(id + 'a', 1, 7) * 5, b = a + h.int(id + 'b', 1, 4) * 5;
    return num(h, id, '铃声在钟面所示的时刻响起，活动到 ' + time(hour * 60 + b) + '结束。经过了几分钟？',
      b - a, '长针每走一个大格是 5 分钟。先读出钟面的分钟数。',
      '钟面表示 ' + time(hour * 60 + a) + '。两个时刻在同一小时内，' + b + ' − ' + a + ' = ' + (b - a) + '（分）。',
      '分', clock(h, hour, a));
  });

  skill('time_mark', '从时间轴读时刻', function (h, id) {
    var hour = h.int(id, 1, 11), mark = h.int(id + 'mark', 1, 5);
    return choice(h, id, '相邻刻度相隔 5 分钟。问号处是几时几分？', time(hour * 60 + mark * 5),
      [time(hour * 60 + (mark - 1) * 5), time(hour * 60 + (mark + 1) * 5)],
      '从左端的整点开始数走过了几个小段。',
      '从 ' + hour + ' 时整起共走了 ' + mark + ' 段，每段 5 分钟，分针又走了 ' + (mark * 5) + ' 分钟。',
      timeline(h, [time(hour * 60), '', '', '', '', '', time(hour * 60 + 30)], mark));
  });

  skill('time_cross', '跨整点算时间', function (h, id) {
    var base = h.int(id, 7, 16) * 60, before = h.int(id + 'a', 5, 28), after = h.int(id + 'b', 5, 29);
    return num(h, id, '从 ' + time(base + 60 - before) + '到 ' + time(base + 60 + after) + '经过几分钟？',
      before + after, '把中间经过的整点当作接力点。',
      '先走 ' + before + ' 分钟到 ' + time(base + 60) + '，再走 ' + after + ' 分钟，两段合计 ' + (before + after) + ' 分钟。', '分');
  });

  skill('time_line_story', '沿时间轴找结束时刻', function (h, id) {
    var base = h.int(id, 7, 15) * 60, a = h.int(id + 'a', 1, 7) * 5, d = h.int(id + 'd', 1, 4) * 5;
    return choice(h, id, '值日从图中最左侧时刻开始，整理图书用 5 分钟，擦黑板还要 ' + d + ' 分钟。问号处是几时几分？',
      time(base + a + 5 + d), [time(base + a + d), time(base + a + 10 + d)],
      '从开始时刻出发，按做事的先后顺序跳两次。',
      time(base + a) + '加 5 分钟到 ' + time(base + a + 5) + '，再加 ' + d + ' 分钟到 ' + time(base + a + 5 + d) + '。',
      timeline(h, [time(base + a), time(base + a + 5), '？'], -1, ['5 分钟', d + ' 分钟'], [5, d]));
  });

  skill('time_start', '倒推开始时刻', function (h, id) {
    var base = h.int(id, 7, 16) * 60, finish = h.int(id + 'f', 25, 55), spent = h.int(id + 'm', 5, 24);
    return choice(h, id, '手工活动在 ' + time(base + finish) + '结束，做了 ' + spent + ' 分钟。什么时候开始？',
      time(base + finish - spent), [time(base + finish + spent), time(base + finish - spent + 1)],
      '知道终点，要往较早的方向倒退。',
      '这段时间还在同一小时内。从结束时的 ' + finish + ' 分减去 ' + spent + ' 分，得到 ' + time(base + finish - spent) + '。');
  });

  unit('zh-v2-shi-fen-miao', '时、分、秒', '⏰', '读钟面、换时间单位，沿时间轴解决作息问题。', '晨钟山谷', '时刻星港',
    [['🔔', '报时钟楼'], ['🚉', '分秒站台']], [
      ['估一估', '秒适合很短的动作，分适合一段活动。活动持续很久时常用时。'],
      ['六十进一', '1 时 = 60 分，1 分 = 60 秒。带零头的时间先换大单位，再把小单位的数加进去。'],
      ['看两根针', '短针读时，长针读分。分针走到 6 时已经过半小时，时针也走到两个数字中间。'],
      ['整点接力', '经过整点时可以先算到整点，再算整点以后。求开始时刻时，从结束时刻向前倒推。']
    ], [
      level('时间有多长', '⏱️', 'time_unit time_convert time_seconds_story', ['unit-sense', 'measurement-units', 'measuring-time-word-problems'],
        '眨眼、跑步和睡觉持续的时间不同。换算前先想清楚要用哪个单位表示。', '1 时 = 60 分，1 分 = 60 秒', '把 3 分 12 秒换成秒',
        '每过 1 分就过了 60 秒。', '3 分是 3 × 60 = 180 秒。', '180 + 12 = 192，所以一共 192 秒。', '时间单位的进率是 60。'),
      level('钟面和时间轴', '🕰️', 'time_clock time_mark time_line_story', ['time-differences', 'telling-time-on-the-number-line', 'telling-time-word-problems-with-the-number-line'],
        '钟面表示一个时刻。时间轴上从一个刻度走到另一个刻度，走过的是一段时间。', '同一小时内，经过的分钟数 = 结束的分钟数 − 开始的分钟数', '从 8 时 15 分到 8 时 35 分',
        '从 8 时整数 3 个 5 分钟，到 8 时 15 分。', '继续数 4 个 5 分钟，到 8 时 35 分。', '4 × 5 = 20，也就是 35 − 15 = 20 分钟。', '数相邻刻度之间的小段，起点本身没有走过时间。'),
      level('整点前后', '🚏', 'time_cross time_start', ['telling-time-word-problems', 'telling-time-word-problems-', 'time-differences--over-the-hour-'],
        '跨过整点时，分钟数会从 59 回到 0。把经过的时间在整点处分开，会更容易计算。', '跨整点的时长 = 到整点的时长 + 整点后的时长', '8 时 40 分到 9 时 15 分',
        '从 8 时 40 分到 9 时整还有 60 − 40 = 20 分钟。', '从 9 时整到 9 时 15 分又过 15 分钟。', '20 + 15 = 35（分）。', '有整点隔开时，先分段再加。'),
      level('校钟挑战', '🏆', 'time_unit time_convert time_clock time_cross time_line_story time_start', [],
        '时刻像站点，时长像两站之间的路。把题目给的时刻和时长标清楚，就知道要往哪边走。', '结束时刻向前倒退一段时长，可以找到开始时刻', '9 时 10 分结束，活动做了 25 分钟',
        '先倒退 10 分钟，来到 9 时整。', '还要倒退 25 − 10 = 15 分钟。', '9 时整前 15 分钟是 8 时 45 分。', '倒推后，可以从开始时刻顺算到结束时刻检查。')
    ]);

  skill('add_bridge', '凑整十口算', function (h, id) {
    var a = h.int(id, 21, 49), b = h.int(id + 'b', 21, 49), gap = 10 - a % 10;
    return num(h, id, a + ' + ' + b + ' 等于多少？', a + b,
      '从第二个加数里拆出一部分，先把第一个加数凑到下一个整十。',
      '先拆出 ' + gap + '，得到 ' + a + ' + ' + gap + ' = ' + (a + gap) + '。还剩 ' + (b - gap) +
      '，所以和是 ' + (a + b) + '。');
  });

  skill('add_strategy', '选择凑整十的拆法', function (h, id) {
    var a = h.int(id, 2, 4) * 10 + h.int(id + 'ones', 6, 9), b = h.int(id + 'b', 21, 49);
    var gap = 10 - a % 10;
    function split(n) { return n + ' 和 ' + (b - n); }
    return choice(h, id, '口算 ' + a + ' + ' + b + '。要先把 ' + a + ' 凑成下一个整十，把 ' + b + ' 拆成哪两个数？',
      split(gap), [split(gap + 1), split(gap + 3), split(a % 10)],
      '观察个位，还差几就满十？',
      a + ' + ' + gap + ' = ' + (a + gap) + '。从 ' + b + ' 拿走 ' + gap + ' 后还剩 ' + (b - gap) + '。');
  });

  function jumpQuestion(h, id, large) {
    var a = h.int(id, large ? 210 : 21, large ? 620 : 49);
    var b = h.int(id + 'b', large ? 11 : 1, large ? 30 : 4) * 10;
    var gap = h.int(id + 'gap', 1, 9);
    var subtract = h.pick([true, false]);
    var start = subtract ? a - gap : a, end = start + b + gap;
    return num(h, id, subtract ? '沿图从右向左走。起点减去两段长度，结果是多少？' :
      '沿图从左向右走。起点加上两段长度，结果是多少？', subtract ? start : end,
      subtract ? '先退整十，再退零头。' : '先走整十，再走零头。',
      subtract ? end + ' − ' + b + ' = ' + (end - b) + '，再减 ' + gap + ' 得 ' + start + '。' :
        start + ' + ' + b + ' = ' + (start + b) + '，再加 ' + gap + ' 得 ' + end + '。', '',
      timeline(h, subtract ? ['？', end - b, end] : [start, start + b, '？'], -1,
        subtract ? [gap, b] : [b, gap], subtract ? [gap, b] : [b, gap]));
  }

  skill('add_line', '百以内数轴加减', function (h, id) { return jumpQuestion(h, id, false); });
  skill('add_large_line', '数轴上的三位数加减', function (h, id) { return jumpQuestion(h, id, true); });

  skill('add_place', '按数位不进位相加', function (h, id) {
    var a = h.int(id, 1, 4), b = h.int(id + 'b', 1, 4), c = h.int(id + 'c', 1, 4), d = h.int(id + 'd', 1, 4);
    return num(h, id, (a * 100 + b * 10) + ' + ' + (c * 100 + d * 10) + ' 等于多少？',
      (a + c) * 100 + (b + d) * 10, '百和百相加，十和十相加。',
      a + ' 个百加 ' + c + ' 个百是 ' + (a + c) + ' 个百。十位合计 ' + (b + d) + ' 个十，个位是 0。');
  });

  skill('add_blocks', '把十个十换成一百', function (h, id) {
    var a = h.int(id, 1, 4), b = h.int(id + 'b', 5, 9), c = h.int(id + 'c', 1, 4), d = h.int(id + 'd', 5, 9);
    return num(h, id, '积木盒里有 ' + a + ' 块百格板和 ' + b + ' 根十格条，再放入 ' + c +
      ' 块百格板和 ' + d + ' 根十格条。一共多少格？', (a + c) * 100 + (b + d) * 10,
      '每十根十格条可以合成一块百格板。',
      b + ' + ' + d + ' = ' + (b + d) + '（根），换成一块百格板还剩 ' + (b + d - 10) +
      ' 根。现在有 ' + (a + c + 1) + ' 块百格板，再加剩下的十格条。', '格');
  });

  skill('add_carry', '排列进位加法步骤', function (h, id) {
    var a = h.int(id, 11, 44) * 10 + 8, b = h.int(id + 'b', 12, 45) * 10 + 7;
    return steps(h, id, '笔算 ' + a + ' + ' + b + '，依次选出正确步骤。',
      ['把相同数位对齐', '个位 8 + 7 = 15，写 5 并向十位进 1', '算十位时加上进来的 1，再算百位'],
      '把进来的 1 写在个位上', '从个位算起，个位满十就给十位增加一个十。',
      '15 个一换成 1 个十和 5 个一。十位相加时把这 1 个十也算进去，最后得到 ' + (a + b) + '。');
  });

  skill('add_written', '笔算有零的三位数加法', function (h, id) {
    var hundreds = h.int(id, 1, 4), tens = h.int(id + 'tens', 1, 9);
    var a = hundreds * 100 + 7, b = h.int(id + 'hundreds', 1, 4) * 100 + tens * 10 + 8;
    return num(h, id, '用竖式算 ' + a + ' + ' + b + '。', a + b,
      '个位先算。原来是 0 的十位，也要记得加上进位。',
      '个位 7 + 8 = 15，写 5 并进 1。十位算 0 + ' + tens + ' + 1 = ' + (tens + 1) + '，' +
      (tens === 9 ? '写 0，向百位再进 1，' : '写 ' + (tens + 1) + '，') +
      '百位相加后得 ' + (a + b) + '。');
  });

  skill('sub_place', '按数位不退位相减', function (h, id) {
    var a = h.int(id, 5, 9), b = h.int(id + 'b', 5, 9), c = h.int(id + 'c', 1, 4), d = h.int(id + 'd', 1, 4);
    return num(h, id, (a * 100 + b * 10) + ' − ' + (c * 100 + d * 10) + ' 等于多少？',
      (a - c) * 100 + (b - d) * 10, '相同数位上的数各算各的。',
      '百位 ' + a + ' − ' + c + ' = ' + (a - c) + '，十位 ' + b + ' − ' + d + ' = ' + (b - d) + '，个位仍是 0。');
  });

  skill('sub_blocks', '把一百拆成十个十', function (h, id) {
    var a = h.int(id, 3, 8), b = h.int(id + 'b', 1, 4), c = h.int(id + 'c', 5, 9);
    return num(h, id, '有 ' + a + ' 块百格板和 ' + b + ' 根十格条。可以把百格板拆成十格条。拿走 ' +
      c + ' 根十格条后还剩多少格？', a * 100 + (b - c) * 10,
      '手边的十格条不够，从一块百格板上拆出十根。',
      '拆过后剩 ' + (a - 1) + ' 块百格板，有 ' + (b + 10) + ' 根十格条。拿走 ' + c + ' 根后还剩 ' + (b + 10 - c) + ' 根。', '格');
  });

  skill('sub_borrow', '排列连续退位步骤', function (h, id) {
    var a = h.int(id, 2, 9) * 100, b = h.int(id + 'b', 21, 99);
    return steps(h, id, '笔算 ' + a + ' − ' + b + '，对齐数位后，依次做什么？',
      ['从个位算起，发现个位的 0 不够减', '十位也是 0，先向百位借 1，把 1 百换作 10 个十',
        '从十位拿 1 个十给个位，十位剩 9 个十，再完成各位的减法'],
      '直接把十位的 0 减成 9，百位不动', '十位没有十可以借给个位，先看看百位。',
      '借出的 1 百会从百位扣掉。换出的 10 个十中又拆了 1 个十给个位，得到 9 个十和 10 个一，算得 ' + (a - b) + '。');
  });

  skill('sub_written', '笔算从整百连续退位', function (h, id) {
    var hundreds = h.int(id, 2, 9), tens = h.int(id + 'tens', 1, 9), ones = h.int(id + 'ones', 1, 9);
    var a = hundreds * 100, b = tens * 10 + ones;
    return num(h, id, '用竖式算 ' + a + ' − ' + b + '。', a - b,
      '个位和十位都是 0，先把一个百换成十，再换出个位需要的十个一。',
      '百位借出 1 后剩 ' + (hundreds - 1) + ' 个百。十位的 10 个十又借出 1 个给个位，剩 9 个十。' +
      '个位 10 − ' + ones + ' = ' + (10 - ones) + '，十位 9 − ' + tens + ' = ' + (9 - tens) +
      '，合起来是 ' + (a - b) + '。');
  });

  skill('missing_add', '找缺少的加数', function (h, id) {
    var a = h.int(id, 11, 49) * 10, b = h.int(id + 'b', 5, 10) * 100;
    return num(h, id, '□ + ' + a + ' = ' + b + '，方框里填什么？', b - a,
      '把已知的一部分从总数里拿走。',
      '和是 ' + b + '，已知一个加数是 ' + a + '。另一个加数是 ' + b + ' − ' + a + ' = ' + (b - a) + '。');
  });

  skill('verify_sub', '用加法验算减法', function (h, id) {
    var a = h.int(id, 501, 980), b = h.int(id + 'b', 101, 220), c = a - b;
    return choice(h, id, a + ' − ' + b + ' = ' + c + '。哪条加法算式可以验算？',
      c + ' + ' + b + ' = ' + a, [a + ' + ' + b + ' = ' + c, c + ' + ' + a + ' = ' + b],
      '差加回拿走的部分，应当回到原来的总数。',
      '原来是 ' + a + '，减去 ' + b + ' 剩 ' + c + '。验算时把 ' + c + ' 和 ' + b + ' 合起来，应得到 ' + a + '。');
  });

  skill('add_round', '凑整百再补偿', function (h, id) {
    var a = h.int(id, 2, 5) * 100, gap = h.int(id + 'gap', 1, 9), b = h.int(id + 'b', 111, 388);
    return num(h, id, (a - gap) + ' + ' + b + ' 等于多少？试把第一个数先看成整百。', a - gap + b,
      '先多加了几，最后就减回几。',
      (a - gap) + ' 比 ' + a + ' 少 ' + gap + '。先算 ' + a + ' + ' + b + ' = ' + (a + b) +
      '，再减 ' + gap + '，得 ' + (a + b - gap) + '。');
  });

  skill('add_make_thousand', '拆分加数凑整千', function (h, id) {
    var a = h.int(id, 971, 999), b = h.int(id + 'b', 35, 99), gap = 1000 - a;
    return num(h, id, a + ' + ' + b + ' 等于多少？', a + b, '第一个加数离 1000 还差几？',
      '从 ' + b + ' 中取 ' + gap + '，与 ' + a + ' 合成 1000。再加剩下的 ' + (b - gap) + '，得 ' + (a + b) + '。');
  });

  unit('zh-v2-wan-yi-nei-jia-jian-fa', '万以内的加法和减法', '🧮', '练习凑整口算、进退位笔算和加减法验算。', '进退云台', '数位星岛',
    [['🪜', '进位阶梯'], ['🧱', '积木工坊']], [
      ['拆数凑整', '先找接近的整十、整百或整千。可以拆另一个加数凑整，也可以先多算再减回。'],
      ['竖式加法', '把相同数位对齐，从个位加起。哪一位满十，就向它左边的一位进 1。'],
      ['竖式减法', '哪一位不够减，就从前一位借 1 当 10。借出的那一位要少 1。'],
      ['加减互查', '减法可以用差加减数验算。加法可以用和减一个加数，或交换两个加数验算。']
    ], [
      level('口算走整十', '🔢', 'add_bridge add_strategy add_line', ['making-100', 'making-100-level-2', 'select-strategies-for-adding-within-100', 'add-sub-within-100-w-num-line'],
        '把其中一个数凑成整十，剩下的数就容易加。数轴上也可以把大步拆成几小步。', '一个加数可以拆成两部分，和不变。', '用凑十法算 38 + 27',
        '38 再加 2 就到 40。', '把 27 拆成 2 和 25。', '38 + 2 + 25 = 40 + 25 = 65。', '从另一个加数拿走多少，要从它里面扣掉多少。'),
      level('加法与进位', '⬆️', 'add_place add_blocks add_carry add_written', ['add-within-1000--level-1', 'add-within-1000--level-2', 'addition_4'],
        '竖式里对齐后，同一列的单位一样。从个位起算，才能及时把满十的部分送进上一位。', '10 个一 = 1 个十，10 个十 = 1 个百', '笔算 268 + 157',
        '个位 8 + 7 = 15，写 5，向十位进 1。', '十位 6 + 5 + 1 = 12，写 2，向百位进 1。', '百位 2 + 1 + 1 = 4，所以和是 425。', '进位的 1 要加进左边一位。'),
      level('减法与退位', '⬇️', 'sub_place sub_blocks sub_borrow sub_written', ['subtract-within-1000--level-1', 'subtract-within-1000--level-2', 'subtraction_4'],
        '同一列表示同一种单位。不够减时，向左借来的一个大单位可以换成十个当前单位。', '退 1 当 10，借出的数位少 1。', '笔算 500 − 36',
        '个位不够减，十位是 0，于是从百位借 1，把百位变成 4，十位得到 10 个十。', '借 1 个十给个位，十位剩 9。个位 10 − 6 = 4。', '十位 9 − 3 = 6，百位写 4，所以差是 464。', '遇到连续的 0，要找到能借的数位，再一位一位换下来。'),
      level('填空和验算', '🔍', 'missing_add verify_sub', ['find-the-missing-number--addition-and-subtraction-within-1000-'],
        '加法把两部分合起来，减法从总数去掉一部分。借助这种关系，可以补空也可以验算。', '另一个加数 = 和 − 已知加数。差 + 减数 = 被减数。', '求 □ + 350 = 600',
        '600 是和，350 是已知的一部分。', '600 − 350 = 250，方框应填 250。', '交换加数算 350 + 250 = 600，也可算 600 − 250 = 350。', '验算减法时，让差加减数，看能否回到被减数。'),
      level('凑整百和整千', '🎯', 'add_round add_make_thousand add_large_line', ['break-apart-three-dig-add', 'making-100-and-1000', 'adding-and-subtracting-within-1000-using-a-number-line'],
        '遇到接近整百或整千的数，可以先走到整点再算零头。数轴也能把几百几十分成几步。', '先多加几，最后就减回几。', '巧算 298 + 156',
        '把 298 暂看成 300，多算了 2。', '300 + 156 = 456。', '456 − 2 = 454。', '补偿时要分清先多算了还是少算了。'),
      level('数位工坊挑战', '🏆', 'add_strategy add_carry sub_borrow verify_sub add_round add_large_line', [],
        '有容易凑整的数可以先口算，否则可以用竖式稳妥算。再用加减互逆检查结果。', '差 + 减数 = 被减数', '验算 700 − 285 = 415',
        '把差 415 和减数 285 相加。', '个位 5 + 5 = 10，十位 1 + 8 + 1 = 10，两位都进 1。', '百位 4 + 2 + 1 = 7，和为 700，验算通过。', '验算选一种和原来不同的算法，更容易发现漏进位。')
    ]);

  skill('length_estimate', '估计长度单位', function (h, id) {
    var entry = h.pick([
      ['银行卡的厚度', 1, '毫米'], ['一块橡皮的厚度', 8, '毫米'], ['笔芯的直径', 1, '毫米'],
      ['一颗纽扣的厚度', 3, '毫米'], ['一枚硬币的厚度', 2, '毫米'],
      ['一支新铅笔的长度', 18, '厘米'], ['作业本短边的长度', 16, '厘米'], ['手掌的宽度', 7, '厘米'],
      ['餐具叉子的长度', 15, '厘米'], ['一块方桌布的边长', 9, '分米'], ['课桌面的长度', 6, '分米'],
      ['自行车车轮的直径', 6, '分米'], ['教室的长度', 8, '米'], ['一层楼的高度', 3, '米'],
      ['篮球场的长度', 28, '米'], ['小学跑道一圈的长度', 200, '米'],
      ['两个相邻城镇之间的公路长度', 15, '千米'], ['城市地铁一条线路的全长', 32, '千米'], ['市区到机场的公路长度', 26, '千米']
    ]);
    var unitsBySize = ['毫米', '厘米', '分米', '米', '千米'];
    var pos = unitsBySize.indexOf(entry[2]);
    var first = Math.min(Math.max(pos - 1, 0), 2);
    return choice(h, id, entry[0] + '大约是 ' + entry[1] + '（ ）。', entry[2],
      unitsBySize.slice(first, first + 3).filter(function (u) { return u !== entry[2]; }),
      '想一想这件东西有多大，用直尺、米尺或路程标志作比较。',
      entry[0] + '大约是 ' + entry[1] + ' ' + entry[2] + '。同一个数字配上不同单位，表示的长度也会不同。');
  });

  skill('length_reference', '用熟悉的长度估一估', function (h, id) {
    var n = h.int(id, 4, 24), r = h.pick([['厘米', '毫米'], ['分米', '厘米'], ['米', '分米']]);
    return choice(h, id, '一段彩绳和 ' + n + ' 把 1 ' + r[0] + ' 长的小尺首尾相接后的长度相近。彩绳约长多少？',
      n * 10 + r[1], [n + r[1], (n * 100) + r[1]], '先看一把尺有多少个小单位。',
      '一把尺长 10 ' + r[1] + '，' + n + ' 把尺合起来约长 ' + (n * 10) + ' ' + r[1] + '。');
  });

  skill('length_small', '厘米分米换算', function (h, id) {
    var n = h.int(id, 2, 41), r = h.pick([['厘米', '毫米'], ['分米', '厘米'], ['米', '分米']]);
    return num(h, id, n + ' ' + r[0] + '等于多少' + r[1] + '？', n * 10,
      '先说出每 1 个大单位等于几个小单位。',
      '每 1 ' + r[0] + '等于 10 ' + r[1] + '。' + n + ' 个 10 合起来是 ' + (n * 10) + '。', r[1]);
  });

  skill('length_metre', '米换成厘米或毫米', function (h, id) {
    var n = h.int(id, 2, 28), r = h.pick([['厘米', 100], ['毫米', 1000]]);
    return num(h, id, n + ' 米等于多少' + r[0] + '？', n * r[1],
      '先把 1 米换成 100 厘米，再看要不要继续换成毫米。',
      '1 米 = 100 厘米 = 1000 毫米。每米有 ' + r[1] + ' ' + r[0] + '，所以算 ' + n + ' × ' + r[1] + ' = ' + (n * r[1]) + '。', r[0]);
  });

  skill('length_route', '千米与米合成路程', function (h, id) {
    var a = h.int(id, 1, 9), b = h.int(id + 'b', 1, 9) * 100;
    return num(h, id, '从学校到图书馆要走 ' + a + ' 千米 ' + b + ' 米，一共多少米？', a * 1000 + b,
      '先把整千米的部分换成米，再加剩下的路程。',
      a + ' 千米是 ' + (a * 1000) + ' 米，加上 ' + b + ' 米，得到 ' + (a * 1000 + b) + ' 米。', '米');
  });

  skill('length_compare', '统一单位比长短', function (h, id) {
    var a = h.int(id, 2, 26), b = a * 10 + h.pick([-2, 0, 3]);
    var answer = a * 10 > b ? '＞' : a * 10 < b ? '＜' : '＝';
    return choice(h, id, a + ' 分米（ ）' + b + ' 厘米。', answer,
      ['＞', '＜', '＝'].filter(function (s) { return s !== answer; }),
      '都用厘米表示后，再比较数字。',
      a + ' 分米等于 ' + a * 10 + ' 厘米。把 ' + a * 10 + ' 和 ' + b + ' 相比，填 ' + answer + '。');
  });

  unit('zh-v2-ce-liang', '测量', '📏', '用毫米、分米、米和千米估计、换算和比较长度。', '尺量石径', '量程星站',
    [['📐', '直尺驿站'], ['🛣️', '千米路牌']], [
      ['看实物选单位', '硬币厚度可用毫米，铅笔长度可用厘米。很远的路程通常用千米。'],
      ['十进换算', '1 厘米 = 10 毫米，1 分米 = 10 厘米。1 米 = 10 分米。'],
      ['跳过一个单位', '1 米有 10 个分米，每分米有 10 厘米，所以 1 米 = 100 厘米。再把厘米换成毫米，得 1000 毫米。'],
      ['路程和比较', '1 千米 = 1000 米。比较长度时，可以把两个量换成同一种单位。']
    ], [
      level('给长度选单位', '✏️', 'length_estimate length_reference', ['estimating-length--millimeters--centimeters--meters--kilometers-'],
        '测量时我们可以选合适的尺。估测时可以用熟悉物品的长度当参照。', '1 厘米 = 10 毫米', '给硬币的厚度选单位',
        '硬币的厚度比直尺上的 1 厘米短得多。', '1 厘米中分了 10 个 1 毫米。', '厚度读成约 2 毫米比较合适。', '估测要同时考虑数值和单位。'),
      level('直尺上的换算', '📏', 'length_small length_metre', ['converting-larger-units-to-smaller-units--millimeters--centimeters--meters--and-kilometers-'],
        '同一长度，用小单位量时要数更多份。把大单位换成小单位，要看每个大单位里有几个小单位。', '1 米 = 10 分米 = 100 厘米 = 1000 毫米', '2 米有多少厘米',
        '1 米有 10 分米。', '每分米有 10 厘米，所以 1 米有 100 厘米。', '2 个 100 是 200，所以 2 米 = 200 厘米。', '跳过一个单位时，两个进率要相乘。'),
      level('比较与路程', '🛤️', 'length_route length_compare', [],
        '长路程可以用千米，也能用米。单位不同时，把它们换成同一个单位就能比。', '1 千米 = 1000 米', '比较 2 千米 300 米和 2400 米',
        '2 千米 = 2000 米。', '2000 + 300 = 2300（米）。', '2300 ＜ 2400，所以 2 千米 300 米更短。', '别只看千米前的数字。'),
      level('测量巡游挑战', '🏆', 'length_estimate length_small length_metre length_route length_compare', [],
        '先判断长度的大致范围，再用关系式换算。若题目问比较，最后要回到题中的两个量。', '同单位的长度，数值大的更长。', '比较 3 米和 29 分米',
        '每米有 10 分米。', '3 米 = 30 分米。', '30 ＞ 29，所以 3 米更长。', '换算前先读清每个数量后面写的单位。')
    ]);

  function barDiagram(h, n, top, bottom) {
    var svg = label(31, 44, '一份') + label(31, 84, '比较量') + label(77, 25, top);
    for (var i = 0; i < n; i++) {
      svg += '<rect x="' + (60 + 34 * i) + '" y="67" width="34" height="27" fill="#bae6fd" stroke="#0369a1"/>';
    }
    svg += '<rect x="60" y="31" width="34" height="24" fill="#dbeafe" stroke="#0369a1"/>' +
      label(60 + n * 17, 113, bottom);
    return h.svgBox(svg, '上面是一份，下面是几份同样长的线段', 310, 122);
  }

  skill('times_groups', '数出有几份', function (h, id) {
    var a = h.int(id, 2, 25), n = h.int(id + 'n', 2, 6);
    return num(h, id, '图上较长的线段由几份组成？' + a * n + ' 是 ' + a + ' 的几倍？', n,
      '上面的线段作为一份，看看下面有几份一样长的。',
      '用 ' + (a * n) + ' ÷ ' + a + ' = ' + n + ' 数出份数，所以是 ' + n + ' 倍。', '倍',
      barDiagram(h, n, a, a * n));
  });

  skill('times_quantity', '用乘法求几倍', function (h, id) {
    var a = h.int(id, 3, 25), n = h.int(id + 'n', 2, 6);
    return num(h, id, '美术组用了 ' + a + ' 张蓝纸，红纸张数是蓝纸的 ' + n + ' 倍。用了几张红纸？',
      a * n, '把蓝纸的张数看作一份，红纸有几份？',
      '1 份是 ' + a + ' 张，红纸相当于 ' + n + ' 份，算 ' + a + ' × ' + n + ' = ' + (a * n) + '（张）。',
      '张', barDiagram(h, n, a + ' 张', '？'));
  });

  skill('times_compare', '用除法求倍数', function (h, id) {
    var a = h.int(id, 4, 24), n = h.int(id + 'n', 2, 8);
    return num(h, id, '科技角有 ' + a + ' 个风车和 ' + (a * n) + ' 个纸飞机。纸飞机的个数是风车的几倍？', n,
      '问的是纸飞机里有几个与风车数量同样多的组。',
      '以 ' + a + ' 个为一组，' + (a * n) + ' ÷ ' + a + ' = ' + n + '，正好分成 ' + n + ' 组。', '倍');
  });

  skill('times_base', '求一份有多少', function (h, id) {
    var a = h.int(id, 3, 24), n = h.int(id + 'n', 2, 6);
    return num(h, id, '学校买了 ' + (a * n) + ' 个排球，是足球个数的 ' + n + ' 倍。买了几个足球？',
      a, '已知较多的是几份的总量，要把它平均分。',
      '排球相当于 ' + n + ' 份，平均分成 ' + n + ' 份，' + (a * n) + ' ÷ ' + n + ' = ' + a + '（个）。',
      '个', barDiagram(h, n, '？', (a * n) + ' 个'));
  });

  skill('times_equation', '根据倍数选算式', function (h, id) {
    var a = h.int(id, 9, 30), n = h.int(id + 'n', 2, 7);
    return choice(h, id, '小军收集了 ' + a + ' 枚书签，小丽的书签数是他的 ' + n + ' 倍。哪条算式求小丽的书签数？',
      a + ' × ' + n, [a + ' + ' + n, a + ' − ' + n, a + ' ÷ ' + n],
      '几倍就表示几个相同的一份合起来。',
      '小军有 ' + a + ' 枚，小丽有 ' + n + ' 个这样的数量，所以用 ' + a + ' × ' + n + '。');
  });

  unit('zh-v2-bei-de-ren-shi', '倍的认识', '🎗️', '用线段图看清一份、几份和总量。', '同份竹林', '倍数星原',
    [['🎋', '分组竹园'], ['🪢', '线段绳桥']], [
      ['把一个量看作一份', '比较谁是谁的几倍，先找被比较的标准。说甲是乙的几倍，就把乙看成一份。'],
      ['求几倍是多少', '知道一份的数量和份数，可以用乘法求总量。线段图上把同样长的一份接起来。'],
      ['求是几倍', '知道两个数量，用被比较的总量除以每份的量。商表示倍数。'],
      ['倒推一份', '知道总量和倍数，就把总量平均分成这么多份。每份的数量就是作标准的量。']
    ], [
      level('把数量看成几份', '🎋', 'times_groups times_compare', ['comparing-with-multiplication'],
        '用一条线段代表一份。另一个数量相当于几条这样长的线段，就是一份的几倍。', '倍数 = 总量 ÷ 每份数量', '12 是 3 的几倍',
        '把 3 看成一份。', '12 ÷ 3 = 4，12 里有 4 份。', '所以 12 是 3 的 4 倍。', '倍数描述份数，答题时说“几倍”。'),
      level('求一个数的几倍', '🎨', 'times_quantity times_equation', ['multiplicative-comparison-word-problems'],
        '求一个数的几倍，就是把同样多的几份合起来。先找一份，再看有几份。', '总量 = 每份数量 × 份数', '6 张黄纸，红纸是它的 3 倍',
        '把 6 张看成一份。', '画 3 段一样长的线，每段表示 6 张。', '6 × 3 = 18，所以红纸 18 张。', '红纸多出的张数与红纸总数是两个问题。'),
      level('倒推一份', '🪢', 'times_base times_compare', [],
        '除法既能用来求份数，也能用来求每份数量。看线段图上哪个量需要求。', '每份数量 = 总量 ÷ 份数', '24 朵红花，是白花的 4 倍',
        '把白花画成一段，红花画成这样的 4 段。', '红花的 4 段合起来是 24 朵。', '24 ÷ 4 = 6，白花有 6 朵。', '求每份有多少时，除数是份数。'),
      level('线段图挑战', '🏆', 'times_groups times_quantity times_compare times_base times_equation', [],
        '用两行线段标出一份和比较量，再把已知数字写到对应位置。找到问号后选择乘法或除法。', '一份 × 份数 = 总量', '大纸杯有 36 个，是小纸杯的 3 倍',
        '把小纸杯的个数看成 1 份。', '36 对应 3 份，小纸杯对应 1 份。', '36 ÷ 3 = 12，小纸杯有 12 个。', '“甲是乙的几倍”中，乙才是作为一份的量。')
    ]);

  skill('mul_tens', '整十整百数相乘', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    var place = h.pick([['十', 10], ['百', 100]]);
    return num(h, id, (a * place[1]) + ' × ' + b + ' 等于多少？', a * b * place[1],
      '先求几个' + place[0] + '乘几后有多少个' + place[0] + '。',
      (a * place[1]) + ' 是 ' + a + ' 个' + place[0] + '，乘 ' + b + ' 后是 ' + (a * b) +
      ' 个' + place[0] + '，得 ' + (a * b * place[1]) + '。');
  });

  skill('mul_tens_story', '用整十乘法算总数', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    return num(h, id, '每扎有 ' + (a * 10) + ' 根吸管，' + b + ' 扎共有多少根？', a * b * 10,
      '每扎的根数相同，算几扎一共有多少。',
      '每扎有 ' + a + ' 个十，' + b + ' 扎有 ' + (a * b) + ' 个十，共 ' + (a * b * 10) + ' 根。', '根');
  });

  skill('mul_power', '乘十百千', function (h, id) {
    var a = h.int(id, 1, 9), p = h.pick([['十', 10], ['百', 100], ['千', 1000]]);
    return num(h, id, a + ' × ' + p[1] + ' 等于多少？', a * p[1],
      '把算式读成几个相同的大单位相加。',
      '这个积表示 ' + a + ' 个' + p[0] + '，所以写成 ' + (a * p[1]) + '。');
  });

  skill('mul_thousands', '乘整千数', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    return num(h, id, a + ' × ' + (b * 1000) + ' 等于多少？', a * b * 1000,
      '把第二个乘数读成几个千。',
      a + ' × ' + b + ' 个千 = ' + (a * b) + ' 个千，写成数是 ' + (a * b * 1000) + '。');
  });

  skill('mul_split', '拆成整十和个位再乘', function (h, id) {
    var a = h.int(id, 2, 8) * 10, b = h.int(id + 'b', 2, 9), c = h.int(id + 'c', 2, 8);
    return num(h, id, '把 ' + (a + b) + ' 拆成整十和个位，算 ' + (a + b) + ' × ' + c + '。', (a + b) * c,
      '两个部分都要乘，然后把两份积合起来。',
      '先算 ' + a + ' × ' + c + ' = ' + a * c + '，再算 ' + b + ' × ' + c + ' = ' + b * c +
      '。两部分合起来是 ' + ((a + b) * c) + '。');
  });

  skill('mul_no_carry', '笔算不进位乘法', function (h, id) {
    var a = h.int(id, 1, 3) * 100 + h.int(id + 'b', 0, 3) * 10 + h.int(id + 'c', 0, 3);
    var m = h.int(id + 'm', 2, 3);
    return num(h, id, a + ' × ' + m + ' 等于多少？', a * m,
      '从个位开始，每一位都要乘一次，没有满十就写在原数位。',
      '个位乘得 ' + (a % 10 * m) + ' 个一，十位乘得 ' + (Math.floor(a / 10) % 10 * m) + ' 个十，百位乘得 ' +
      (Math.floor(a / 100) * m) + ' 个百，合起来是 ' + a * m + '。');
  });

  skill('mul_carry_steps', '排列乘法进位步骤', function (h, id) {
    var a = h.int(id, 11, 89) * 10 + 7, b = h.int(id + 'b', 4, 9), first = 7 * b;
    return steps(h, id, '笔算 ' + a + ' × ' + b + '，选出正确步骤并排列。',
      ['用 ' + b + ' 乘个位 7，得 ' + first, '积的个位写 ' + first % 10 + '，向十位进 ' + Math.floor(first / 10),
        '算十位乘积并加上进位，再继续算百位'],
      '把个位乘得的两位数全部写在个位', '从个位乘起，满几个十就向前一位进几。',
      first + ' 个一要拆成 ' + Math.floor(first / 10) + ' 个十和 ' + first % 10 +
      ' 个一。进位加在十位乘积上，继续算完得 ' + (a * b) + '。');
  });

  skill('mul_zero', '笔算有零的乘法', function (h, id) {
    var kind = h.pick(['middle', 'end']), a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9), m = h.int(id + 'm', 3, 9);
    var n = kind === 'middle' ? 100 * a + b : 100 * a + 10 * b;
    return num(h, id, n + ' × ' + m + ' 等于多少？', n * m,
      kind === 'middle' ? '十位是 0，还要检查个位乘完有没有进位。' : '先用几个十来表示第一个乘数。',
      kind === 'middle' ? n + ' 分成 ' + 100 * a + ' 和 ' + b + '，两部分分别乘 ' + m +
      '，积是 ' + 100 * a * m + ' 和 ' + b * m + '，相加得 ' + n * m + '。' :
      n + ' 是 ' + n / 10 + ' 个十，乘后有 ' + n / 10 * m + ' 个十，所以得 ' + n * m + '。');
  });

  unit('zh-v2-duo-wei-shu-cheng-yi-wei-shu', '多位数乘一位数', '✖️', '先按数位口算，再用竖式处理进位和零。', '叠乘石堡', '乘积星环',
    [['🎒', '整十仓库'], ['🏗️', '竖式塔台']], [
      ['整十整百口算', '把乘数看成几个十或几个百。乘后仍用原来的单位数一数。'],
      ['按数位拆数', '可以把两位数拆成整十和个位。每部分都乘同一个数，再加两部分的积。'],
      ['竖式乘法', '从个位乘起。当前位满几个十，就向左边进几。'],
      ['零也占数位', '某一位是 0，也要查看从右边进了几。末尾有 0 时可以先把原数看成几个十。']
    ], [
      level('整十整百口算', '🎒', 'mul_tens mul_tens_story mul_power', ['multiplication_1', 'multiply-by-tens-word-problems', 'multiply-1-digit-number-by-10--100-1000'],
        '乘法就是把相同数量的几份合起来。成捆数时，先数共有几捆。', '几个十 × 几 = 多少个十', '4 袋铅笔，每袋 30 支',
        '每袋 30 支，也就是 3 个十。', '4 袋就是 3 × 4 = 12 个十。', '12 个十是 120，所以共有 120 支。', '算出的捆数要换回题目问的单位。'),
      level('把乘数按位拆开', '🧰', 'mul_thousands mul_split', ['multiply-1-digit-number-by-multiple-of-10-100-1000', 'multiplication-with-place-value-understanding'],
        '整百、整千可以先数一共有几个百、几个千。普通两位数可以把几十和几分开乘。', '（几十 + 几）× 一位数 = 两部分的乘积相加', '口算 24 × 3',
        '24 = 20 + 4。', '20 × 3 = 60，4 × 3 = 12。', '60 + 12 = 72。', '拆开的两部分都要乘 3。'),
      level('乘法竖式进位', '🏗️', 'mul_no_carry mul_carry_steps mul_zero', ['multiplication_1.5', 'multiplication_2'],
        '竖式从个位起逐位乘。当前位上的积太大时，把够十的部分送到左边一位。', '满几十向前一位进几', '笔算 207 × 4',
        '个位 7 × 4 = 28，写 8，向十位进 2。', '十位 0 × 4 + 2 = 2，写 2。', '百位 2 × 4 = 8，得 828。', '十位原来是 0 时，仍要把进位加进去。'),
      level('乘积工坊挑战', '🏆', 'mul_tens_story mul_power mul_split mul_carry_steps mul_zero', [],
        '整十数可以按捆算，普通多位数可以按位拆。用两种方法核对，还可以发现漏进位。', '拆开的乘积相加，等于原来的积。', '核对 140 × 5 = 700',
        '把 140 看成 14 个十。', '14 × 5 = 70，所以有 70 个十。', '70 个十是 700，也可以用 100 × 5 + 40 × 5 检查。', '末尾的 0 表示数位，抄写积时要检查。')
    ]);

  function cells(h, cols, rows, shaded, labelText) {
    var size = Math.min(18, 110 / rows, 200 / cols);
    var left = (240 - cols * size) / 2, top = (124 - rows * size) / 2;
    var svg = '';
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        svg += '<rect x="' + (left + x * size) + '" y="' + (top + y * size) + '" width="' + size + '" height="' +
          size + '" fill="' + (shaded(x, y) ? '#7dd3fc' : '#fff') + '" stroke="#64748b" stroke-width="0.8"/>';
      }
    }
    return h.svg(svgCoords(svg) + label(120, 140, labelText), labelText);
  }

  function shapePanel(h, figures, description) {
    var svg = '';
    figures.forEach(function (points, i) {
      svg += '<g transform="translate(' + (i * 80) + ' 0)"><polygon points="' + points +
        '" fill="#bae6fd" stroke="#075985" stroke-width="2"/>' + label(40, 92, '图 ' + (i + 1)) + '</g>';
    });
    return h.svgBox(svg, description, figures.length * 80, 106);
  }

  skill('quad_identify', '找出四边形', function (h, id) {
    var a = h.int(id, 22, 53), b = h.int(id + 'b', 22, 52);
    var drawings = h.shuffle([
      { yes: true, points: '12,65 65,65 ' + a + ',18 15,' + b },
      { yes: false, points: '12,65 66,65 ' + a + ',18' },
      { yes: false, points: '10,67 68,67 66,39 ' + a + ',18 12,40' }
    ]);
    var names = ['图 1', '图 2', '图 3'];
    var answer = names[drawings.map(function (f) { return f.yes; }).indexOf(true)];
    return choice(h, id, '哪个图形是四边形？', answer, names.filter(function (n) { return n !== answer; }),
      '沿着图形的边走一圈，数一数有几条直边。',
      answer + '闭合，有四条直边和四个角。其余两个分别有三条、五条直边。',
      shapePanel(h, drawings.map(function (f) { return f.points; }), '三个封闭的直边图形'));
  });

  skill('quad_rectangles', '选出所有长方形', function (h, id) {
    var a = h.int(id, 42, 70), b = h.int(id + 'b', 32, 49), c = h.int(id + 'c', 11, 29);
    var figures = h.shuffle([
      { yes: true, width: a, height: 22, points: '10,20 ' + (10 + a) + ',20 ' + (10 + a) + ',42 10,42' },
      { yes: true, width: 23, height: b, points: '10,20 33,20 33,' + (20 + b) + ' 10,' + (20 + b) },
      { yes: false, points: c + ',20 62,20 52,60 ' + (c - 10) + ',60' },
      { yes: false, points: c + ',20 55,20 70,62 9,62' }
    ]);
    var correct = [], wrong = [], svg = '';
    figures.forEach(function (f, i) {
      var name = '图 ' + (i + 1);
      (f.yes ? correct : wrong).push(name);
      var angles = f.yes ? '<path d="M10 26h6v-6m' + (f.width - 12) + ' 0v6h6m0 ' + (f.height - 12) +
        'h-6v6m' + (12 - f.width) + ' 0v-6h-6" fill="none" stroke="#075985"/>' : '';
      svg += '<g transform="translate(' + i * 82 + ' 0)"><polygon points="' + f.points +
        '" fill="#bae6fd" stroke="#075985" stroke-width="1.5"/>' + angles + label(41, 92, name) + '</g>';
    });
    return h.multi(id, '选出图中所有长方形。', correct, wrong,
      opts('看看哪些四边形的四个角都是直角。',
        correct.join('、') + '的四个角都是直角。另两幅分别是斜的平行四边形和梯形。',
        h.svgBox(svg, '四个四边形，部分角有直角标记', 334, 106)));
  });

  skill('quad_square', '从长方形中辨认正方形', function (h, id) {
    var side = h.int(id, 4, 22), short = h.int(id + 'short', 2, side - 1);
    return choice(h, id, '甲、乙都是长方形。甲相邻两条边都长 ' + side + ' 厘米。乙相邻两条边分别长 ' +
      side + ' 厘米和 ' + short + ' 厘米。哪个图形还是正方形？', '甲', ['乙', '甲和乙', '两个都不是'],
      '长方形的对边已经一样长。看看相邻两条边是不是也一样长。',
      '甲的相邻两条边一样长，加上对边相等，四边都长 ' + side + ' 厘米，所以甲是正方形。乙的相邻两边不一样长。');
  });

  skill('perim_grid', '沿格线数周长', function (h, id) {
    var a = h.int(id, 3, 12), b = h.int(id + 'b', 2, 8);
    return num(h, id, '每个小方格的边长是 1 厘米。沿蓝色长方形外边走一圈，周长是多少？', 2 * (a + b),
      '只数外圈边上的小线段，里面的格线不用数。',
      '上、下边各有 ' + a + ' 段，左、右边各有 ' + b + ' 段。' + a + ' + ' + b + ' + ' + a + ' + ' + b +
      ' = ' + 2 * (a + b) + '（厘米）。', '厘米', cells(h, a, b, function () { return true; }, '每小段长 1 厘米'));
  });

  skill('perim_sides', '已知三边求周长', function (h, id) {
    var a = h.int(id, 9, 28), b = h.int(id + 'b', 9, 27), c = h.int(id + 'c', 5, 12);
    return num(h, id, '一个三角形纸片三边分别长 ' + a + '、' + b + '、' + (Math.abs(a - b) + c) + ' 厘米。周长是多少？',
      a + b + Math.abs(a - b) + c, '把封闭图形的一圈边分开看。',
      '沿边绕一圈恰好走过三条边各一次。把 ' + a + '、' + b + ' 和 ' + (Math.abs(a - b) + c) +
      ' 相加，得 ' + (a + b + Math.abs(a - b) + c) + ' 厘米。', '厘米');
  });

  skill('perim_missing', '从周长倒推宽', function (h, id) {
    var a = h.int(id, 10, 28), b = h.int(id + 'b', 3, 9);
    return num(h, id, '长方形周长是 ' + 2 * (a + b) + ' 厘米，长 ' + a + ' 厘米，宽是多少？', b,
      '周长的一半正好是一条长加一条宽。',
      '先算 ' + 2 * (a + b) + ' ÷ 2 = ' + (a + b) + '（厘米），再减去 ' + a + ' 厘米，宽是 ' + b + ' 厘米。', '厘米');
  });

  function rectangle(h, a, b, bottom, side, showRuler) {
    var scale = Math.min(150 / a, 82 / b), w = a * scale, ht = b * scale;
    var x = 45, y = 122 - ht;
    var svg = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + ht +
      '" fill="#bae6fd" stroke="#075985"/><path d="M45 ' + (y + 6) + 'h6v-6" fill="none" stroke="#075985"/>';
    if (showRuler) {
      for (var i = 0; i <= a; i++) {
        svg += '<path d="M' + (x + i * scale) + ' 124v5" stroke="#475569"/>';
      }
      for (var j = 0; j <= b; j++) {
        svg += '<path d="M38 ' + (122 - j * scale) + 'h5" stroke="#475569"/>';
      }
    }
    return h.svgBox(svgCoords(svg + label(x + w / 2, 148, bottom) + label(23, y + ht / 2, side)),
      showRuler ? '带有厘米刻度的长方形' : '标出边长的长方形', 240, 157);
  }

  skill('perim_measure', '量边后求周长', function (h, id) {
    var a = h.int(id, 5, 12), b = h.int(id + 'b', 3, 8);
    return num(h, id, '图中相邻尺刻度相隔 1 厘米。分别量出长和宽，再求周长。', 2 * (a + b),
      '数尺上的小段求长和宽，对边与它们各一样长。',
      '下面的刻度隔了 ' + a + ' 段，左边隔了 ' + b + ' 段，所以周长是（' + a + ' + ' + b + '）× 2 = ' +
      2 * (a + b) + ' 厘米。', '厘米', rectangle(h, a, b, '厘米尺', '', true));
  });

  skill('area_units', '数方格求面积', function (h, id) {
    var a = h.int(id, 3, 11), b = h.int(id + 'b', 2, 8);
    return num(h, id, '每个小方格都是 1 平方厘米。蓝色部分的面积是多少？', a * b,
      '可以逐行数，看看每一行有几格、共有几行。',
      '每行有 ' + a + ' 格，共有 ' + b + ' 行，所以 ' + a + ' × ' + b + ' = ' + a * b +
      '，面积是 ' + a * b + ' 平方厘米。', '平方厘米', cells(h, a, b, function () { return true; }, '每格 1 平方厘米'));
  });

  skill('area_half', '合并半格算面积', function (h, id) {
    var a = h.int(id, 3, 12), b = h.int(id + 'b', 2, 6);
    var s = 18, x0 = (240 - a * s) / 2, y0 = 10;
    var svg = '<path d="M' + x0 + ' ' + y0 + 'h' + a * s + 'v' + b * s + 'h-' + a * s + 'z" fill="#7dd3fc" stroke="#64748b"/>';
    for (var i = 1; i < a; i++) svg += '<path d="M' + (x0 + i * s) + ' ' + y0 + 'v' + b * s + '" stroke="#64748b"/>';
    for (var j = 1; j < b; j++) svg += '<path d="M' + x0 + ' ' + (y0 + j * s) + 'h' + a * s + '" stroke="#64748b"/>';
    svg += '<path d="M' + x0 + ' ' + (y0 + b * s) + 'v18l18 -18z M' + (x0 + (a - 1) * s) + ' ' +
      (y0 + b * s) + 'l18 18v-18z" fill="#7dd3fc" stroke="#64748b"/>';
    return num(h, id, '图中每个整方格是 1 平方厘米。算上两个半格，蓝色部分面积是多少？', a * b + 1,
      '两个同样大的半格可以拼成一个整格。',
      '整格有 ' + a + ' × ' + b + ' = ' + a * b + ' 个，两个半格合成 1 格，共 ' + (a * b + 1) +
      ' 平方厘米。', '平方厘米', h.svg(svg, '由整方格和两个半方格组成的蓝色图形'));
  });

  skill('area_draw', '给定面积选画法', function (h, id) {
    var a = h.int(id, 3, 12), b = h.int(id + 'b', 2, 9);
    function layout(rows, cols) { return rows + ' 行，每行 ' + cols + ' 格'; }
    return choice(h, id, '在方格纸上画一个面积为 ' + a * b + ' 平方厘米、每行有 ' + a +
      ' 格的长方形。每格 1 平方厘米。哪种画法符合要求？', layout(b, a),
      [layout(b + 1, a), layout(b, a + 1), layout(b - 1, a)], '总格数除以每行的格数，就是行数。',
      '一共要 ' + a * b + ' 格，每行放 ' + a + ' 格，所以要画 ' + a * b + ' ÷ ' + a + ' = ' + b + ' 行。');
  });

  skill('area_meaning', '选面积单位', function (h, id) {
    var entry = h.pick([
      ['一枚小邮票', '平方厘米', 4, 12], ['一块橡皮的底面', '平方厘米', 6, 14],
      ['一张课桌的桌面', '平方分米', 20, 45], ['小地垫的表面', '平方分米', 16, 40],
      ['教室地面', '平方米', 45, 75], ['一间卧室的地面', '平方米', 10, 22]
    ]);
    var a = h.int(id, entry[2], entry[3]);
    return choice(h, id, entry[0] + '大约有 ' + a + '（ ），应填哪个单位？', entry[1],
      ['厘米', '平方厘米', '平方米', '平方分米'].filter(function (u) { return u !== entry[1]; }),
      '这里要量的是平面的大小。想象用哪一种小正方形铺满它。',
      '用边长为 1 ' + entry[1].slice(2) + ' 的正方形作单位，约需 ' + a + ' 个，所以用' + entry[1] + '。');
  });

  skill('area_rectangle', '用长宽求面积', function (h, id) {
    var a = h.int(id, 8, 22), b = h.int(id + 'b', 3, 8);
    return num(h, id, '长方形纸片长 ' + a + ' 厘米、宽 ' + b + ' 厘米，面积是多少？', a * b,
      '每行能排几个 1 平方厘米的小正方形？一共有几行？',
      '沿长边每排放 ' + a + ' 个 1 平方厘米的小正方形，一共能排 ' + b + ' 排，面积 ' +
      a + ' × ' + b + ' = ' + a * b + ' 平方厘米。', '平方厘米', rectangle(h, a, b, a + ' 厘米', b, false));
  });

  skill('area_square', '用边长求正方形面积', function (h, id) {
    var a = h.int(id, 3, 28);
    return num(h, id, '正方形手帕的边长是 ' + a + ' 厘米。它的面积是多少？', a * a,
      '正方形的长和宽都是同一个边长。',
      '每行可排 ' + a + ' 个 1 平方厘米的小正方形，并排 ' + a + ' 行，面积是 ' +
      a + ' × ' + a + ' = ' + a * a + ' 平方厘米。', '平方厘米');
  });

  skill('area_measure', '量边后求面积', function (h, id) {
    var a = h.int(id, 5, 12), b = h.int(id + 'b', 3, 8);
    return num(h, id, '两个尺上相邻刻度都相隔 1 厘米。量出长和宽后求长方形面积。', a * b,
      '先数下方尺的间隔，再数左侧尺的间隔。',
      '两把尺分别量得 ' + a + ' 厘米和 ' + b + ' 厘米。可排 ' + b + ' 行，每行 ' + a +
      ' 格，面积 ' + a * b + ' 平方厘米。', '平方厘米', rectangle(h, a, b, '厘米尺', '', true));
  });

  skill('area_missing', '从面积倒推宽', function (h, id) {
    var a = h.int(id, 10, 24), b = h.int(id + 'b', 3, 9);
    return num(h, id, '长方形的面积是 ' + a * b + ' 平方分米，长是 ' + a + ' 分米，宽是多少？', b,
      '总格数已知，每行的格数也已知，可以求行数。',
      '长乘宽得面积，所以宽 = ' + a * b + ' ÷ ' + a + ' = ' + b + '（分米）。', '分米');
  });

  skill('area_compare', '用乘法比较面积', function (h, id) {
    var a = h.int(id, 6, 20), b = h.int(id + 'b', 3, 8), c = h.int(id + 'c', 5, 18), d = h.int(id + 'd', 3, 8);
    var answer = a * b > c * d ? '甲大' : a * b < c * d ? '乙大' : '同样大';
    return choice(h, id, '两块长方形地垫，甲的长宽是 ' + a + '、' + b + ' 分米，乙是 ' + c + '、' + d + ' 分米。比较面积。',
      answer, ['甲大', '乙大', '同样大'].filter(function (v) { return v !== answer; }),
      '两个长方形都要先算出面积。',
      '甲是 ' + a + ' × ' + b + ' = ' + a * b + ' 平方分米，乙是 ' + c + ' × ' + d + ' = ' + c * d +
      ' 平方分米。比较这两个数，得出' + answer + '。');
  });

  function lShape(h, a, b, c, d, split) {
    var scale = Math.min(143 / (a + b), 86 / (c + d));
    var x = 52, y = 20, u = a * scale, v = b * scale, r = c * scale, s = d * scale;
    var svg = '<path d="M' + x + ' ' + y + 'h' + u + 'v' + r + 'h' + v + 'v' + s + 'h-' +
      (u + v) + 'z" fill="#bae6fd" stroke="#075985"/>';
    var cut = split ? 'v' + s : 'h' + v + 'v-' + r + 'h-' + v;
    svg += '<path d="M' + (x + u) + ' ' + (y + r) + cut + '" fill="none" stroke="#475569" stroke-dasharray="4 3"/>';
    svg += label(x + u / 2, y - 5, a) + label(x + u + v / 2, y + r - 7, b) +
      label(x + u + 15, y + r / 2 + 4, c) + label(x + u + v + 13, y + r + s / 2 + 4, d) + label(120, 137, '边长单位：厘米');
    return h.svg(svgCoords(svg), '标有边长和辅助虚线的折角图形');
  }

  skill('area_split_shape', '分成两个长方形', function (h, id) {
    var a = h.int(id, 4, 12), b = h.int(id + 'b', 3, 8), c = h.int(id + 'c', 3, 7), d = h.int(id + 'd', 3, 8);
    return num(h, id, '沿虚线把蓝色图形分成两个长方形。蓝色面积是多少？', a * (c + d) + b * d,
      '左边长方形的竖边等于右侧两段竖边之和。',
      '左边是 ' + a + ' ×（' + c + ' + ' + d + '）= ' + a * (c + d) + '，右边是 ' + b + ' × ' + d +
      ' = ' + b * d + '。两部分面积相加，得 ' + (a * (c + d) + b * d) + ' 平方厘米。', '平方厘米',
      lShape(h, a, b, c, d, true));
  });

  skill('area_cut_shape', '用大长方形减缺角', function (h, id) {
    var a = h.int(id, 4, 12), b = h.int(id + 'b', 3, 8), c = h.int(id + 'c', 3, 7), d = h.int(id + 'd', 3, 8);
    return num(h, id, '灰色虚线补出了一个大长方形。蓝色部分的面积是多少？', (a + b) * (c + d) - b * c,
      '先算整块补齐后的面积，再减去右上角空缺。',
      '补齐后的长为 ' + (a + b) + ' 厘米，宽为 ' + (c + d) + ' 厘米。大长方形的面积 ' +
      (a + b) * (c + d) + ' 减去缺角的 ' + b * c + '，得到 ' + ((a + b) * (c + d) - b * c) + ' 平方厘米。',
      '平方厘米', lShape(h, a, b, c, d, false));
  });

  skill('area_same_perim', '同周长比面积', function (h, id) {
    var a = h.int(id, 4, 27), b = h.int(id + 'b', 1, 3);
    return choice(h, id, '甲是边长 ' + a + ' 厘米的正方形，乙是长 ' + (a + b) + ' 厘米、宽 ' + (a - b) +
      ' 厘米的长方形。它们的周长相同，哪个面积大？', '甲的面积大', ['乙的面积大', '面积相同'],
      '分别算两张图形的面积。周长相等只说明一圈一样长。',
      '甲的面积是 ' + a + ' × ' + a + ' = ' + a * a + '；乙的面积是 ' + (a + b) + ' × ' + (a - b) +
      ' = ' + (a + b) * (a - b) + '，单位都是平方厘米，所以甲大。');
  });

  skill('perim_story', '求围栏长度', function (h, id) {
    var a = h.int(id, 8, 22), b = h.int(id + 'b', 3, 7), gate = h.int(id + 'gate', 1, 2);
    return num(h, id, '菜地长 ' + a + ' 米、宽 ' + b + ' 米，四周围栏要留出 ' + gate + ' 米宽的门。围栏长多少米？',
      2 * (a + b) - gate, '先算一整圈，再去掉门占的长度。',
      '整圈是（' + a + ' + ' + b + '）× 2 = ' + 2 * (a + b) + ' 米。减去 ' + gate + ' 米，围栏长 ' +
      (2 * (a + b) - gate) + ' 米。', '米');
  });

  skill('area_perim_story', '分清地毯边长和面积', function (h, id) {
    var a = h.int(id, 7, 19), b = h.int(id + 'b', 3, 6);
    function pair(p, s) { return '包边 ' + p + ' 分米，铺面 ' + s + ' 平方分米'; }
    return choice(h, id, '长方形地毯长 ' + a + ' 分米，宽 ' + b + ' 分米。包边需要多长，铺面有多大？',
      pair(2 * (a + b), a * b), [pair(a + b, a * b), pair(2 * (a + b), a * b + a)],
      '包边贴着外圈，铺面盖住里面。',
      '相等的长边和宽边各有两条，包边 ' + 2 * (a + b) + ' 分米。每行 ' + a + ' 格，铺 ' + b +
      ' 行，面积 ' + a * b + ' 平方分米。');
  });

  unit('zh-v2-chang-fang-xing-de-zhou-chang-he-mian-ji', '长方形和正方形的周长和面积', '📐',
    '识别四边形，量外圈、数方格，再把复杂图形拆开算。', '方田古城', '几何星湾',
    [['🧩', '拼图广场'], ['🏡', '篱笆小院']], [
      ['认四边形', '四边形是四条直边围成的封闭图形，有四个角。长方形四个角都是直角，正方形还满足四边一样长。'],
      ['量一圈', '周长是封闭图形一圈的长度。长方形有两条长和两条宽，正方形有四条相等的边。'],
      ['数铺了多少格', '边长 1 厘米的正方形面积是 1 平方厘米。长方形可用每行格数乘行数求面积。'],
      ['拆开或补齐', '组合图形可以分成不重叠的长方形求面积。也可以补成大长方形，再减去补进来的部分。']
    ], [
      level('认识四边形', '🔶', 'quad_identify quad_rectangles quad_square', ['identify-quadrilaterals', 'categorize-quadrilaterals'],
        '四条直边首尾相连能围成四边形。再观察角和对边，可以把它们分成不同的类。', '长方形有四个直角，正方形是四边相等的长方形。', '辨认一个斜放的长方形',
        '沿图形数到四条直边，它是四边形。', '用三角尺查角，四个角都是直角。', '因此它是长方形。如果四边还都相等，它也是正方形。', '把纸转个方向，角的大小和边的长短都不变。'),
      level('绕图形一周', '🚶', 'perim_grid perim_measure perim_sides perim_missing', ['perimeter_1', 'measure-to-find-perimeter', 'perimeter-2', 'find-a-missing-side-length-when-given-perimeter'],
        '用线绕图形一周，线的长度就是周长。长方形的对边相等，量一条长和一条宽就够了。', '长方形周长 =（长 + 宽）× 2', '长 8 厘米、宽 3 厘米的长方形',
        '两条长边合起来是 8 + 8 = 16 厘米。', '两条短边合起来是 3 + 3 = 6 厘米。', '16 + 6 = 22（厘米）。', '若量尺从 0 开始，周长仍要把四条边都算进去。'),
      level('用小方格量面积', '🟦', 'area_meaning area_units area_half area_draw', ['understanding-area', 'area_1', 'measuring-area-with-unit-squares', 'find-area-of-rectangles-by-counting-unit-squares'],
        '面积是图形所占平面的大小。用同样大的小方格铺满，就能用格数表示面积。', '两个同样大的半格合成一个整格。', '11 个整格和 2 个半格',
        '先数出 11 个完整方格。', '把两个半格拼成 1 个整方格。', '每格 1 平方厘米，面积一共 12 平方厘米。', '小方格要同样大，拼接时不能重叠。'),
      level('从数格到面积公式', '📏', 'area_rectangle area_square area_measure', ['finding-area-by-multiplying', 'measure-to-find-area', 'area-of-squares-and-rectangles', 'area_of_squares_and_rectangles'],
        '长方形每一行的小方格数相同。把一行的格数乘行数，就能一次求出总数。', '长方形面积 = 长 × 宽，正方形面积 = 边长 × 边长', '长 7 厘米、宽 4 厘米',
        '沿长边排 7 个边长 1 厘米的小方格。', '沿宽边可以排 4 行。', '7 × 4 = 28，面积是 28 平方厘米。', '两条边先用同一种长度单位，再相乘。'),
      level('找边长比面积', '🧠', 'area_missing area_compare', ['find-a-missing-side-length-when-given-area-of-a-rectangle', 'comparing-areas-by-multiplying'],
        '长和宽相乘得到面积。知道面积和长，可以倒推宽。', '宽 = 面积 ÷ 长', '面积 45 平方分米，长 9 分米',
        '面积 45 平方分米，可以想成 45 个单位方格。', '每行有 9 格，45 ÷ 9 = 5，所以宽为 5 分米。', '把 9 × 5 算一遍，正好回到 45。', '求出来的是边长，单位写分米。'),
      level('折角图形的面积', '🧩', 'area_split_shape area_cut_shape', ['decompose-figures-to-find-area-1', 'decompose-shapes-to-find-area'],
        '折角图形可以沿直线切成两个长方形。也可以画虚线把空缺补出来，再做减法。', '原面积 = 各块面积之和 = 补齐面积 − 空缺面积', '从 9 厘米乘 6 厘米的板上切角',
        '整块面积是 9 × 6 = 54 平方厘米。', '切去的一角是 3 厘米乘 2 厘米，面积为 6 平方厘米。', '剩下 54 − 6 = 48 平方厘米。', '先核对标出的尺寸属于哪一块，再相乘。'),
      level('围起来与铺满', '🏡', 'area_same_perim perim_story area_perim_story', ['comparing-area-and-perimeter', 'perimeter-word-problems', 'area-and-perimeter-of-rectangles-word-problems'],
        '包边或围栏问外面一圈有多长，铺草皮问里面能铺多大。周长相同的图形也可能铺下不同数量的方格。', '周长用长度单位，面积用平方单位。', '比较 5 乘 5 和 7 乘 3 的长方形',
        '两者的长加宽都是 10 厘米，周长都是 20 厘米。', '5 × 5 = 25，7 × 3 = 21。', '第一个图形面积大 4 平方厘米。', '外圈长短和内部大小要分别比较。'),
      level('方田丈量挑战', '🏆', 'quad_rectangles perim_missing area_half area_rectangle area_split_shape area_perim_story', [],
        '先读清楚要量边还是量面，再找所需要的尺寸。数据少一项时，可以根据公式倒推。', '周长的一半是长加宽，面积是长乘宽。', '花坛周长 32 米，长 10 米，求种植面积',
        '32 ÷ 2 = 16，一条长与一条宽共 16 米。', '宽为 16 − 10 = 6 米。', '种植面积为 10 × 6 = 60 平方米。', '先求出宽再求面积，两个答案的单位不同。')
    ]);

  function fractionText(h, n, d) { return h.fmt(n + '/' + d); }

  function fractionAnswer(h, id, prompt, n, d, hint, why, visual) {
    var a = n, b = d;
    while (b) {
      var rest = a % b;
      a = b;
      b = rest;
    }
    if (a > 1) why += ' 分子和分母都除以 ' + a + '，写成最简分数 ' + fractionText(h, n / a, d / a) + '。';
    return h.frac(id, prompt, n / a, d / a, opts(hint, why, visual));
  }

  function strips(h, width, n, shaded, uneven) {
    var svg = '', left = (240 - width) / 2;
    for (var i = 0; i < n; i++) {
      var x0 = left + width * i / n + (uneven && i === 1 ? 7 : 0);
      var x1 = left + width * (i + 1) / n + (uneven && i === 0 ? 7 : 0);
      svg += '<rect x="' + x0 + '" y="26" width="' + (x1 - x0) + '" height="28" fill="' +
        (i < shaded ? '#38bdf8' : '#fff') + '" stroke="#075985"/>';
    }
    return h.svgBox(svgCoords(svg), '一张分成数份的长方形纸条', 240, 80);
  }

  function disc(h, n, shaded) {
    var x = 120, y = 58, r = 43, svg = '';
    for (var i = 0; i < n; i++) {
      var start = 2 * Math.PI * i / n - Math.PI / 2;
      var end = 2 * Math.PI * (i + 1) / n - Math.PI / 2;
      svg += '<path d="M' + x + ' ' + y + 'L' + (x + r * Math.cos(start)) + ' ' + (y + r * Math.sin(start)) +
        'A43 43 0 0 1 ' + (x + r * Math.cos(end)) + ' ' + (y + r * Math.sin(end)) +
        'Z" fill="' + (i < shaded ? '#38bdf8' : '#fff') + '" stroke="#075985"/>';
    }
    return h.svgBox(svgCoords(svg), '一个用半径分成若干份的圆', 240, 116);
  }

  skill('frac_fair', '判断分法是否公平', function (h, id) {
    var a = h.int(id, 2, 7), b = h.int(id + 'b', 10, 29), uneven = h.pick([true, false]);
    return choice(h, id, a + ' 个同学分一张 ' + (a * b) + ' 厘米长、各处一样宽的彩纸，有人照图把纸分给大家。公平吗？',
      uneven ? '不公平' : '公平', [uneven ? '公平' : '不公平'], '每人拿一份，还要看看各份是否一样大。',
      uneven ? '有两份一长一短，宽度都相同，面积就有大有小。平均分要求每份一样大。' :
        '图中有 ' + a + ' 份，每份一样宽，也一样长，所以每个人分到同样大的彩纸。',
      strips(h, 168, a, 0, uneven));
  });

  skill('frac_halves', '分辨二分之一和四分之一', function (h, id) {
    var n = h.pick([2, 4]), a = h.int(id, 8, 25);
    return choice(h, id, '这张圆贴纸的直径是 ' + a + ' 厘米。涂色的一份怎么读？',
      n === 2 ? '二分之一' : '四分之一', [n === 2 ? '四分之一' : '二分之一', '三分之一'],
      '先数整个圆平均分成了几份，再看涂了几份。',
      '圆平均分成 ' + n + ' 份，涂了其中 1 份，所以读作' + (n === 2 ? '二分之一。' : '四分之一。'),
      disc(h, n, 1));
  });

  skill('frac_equal', '从等分图读出一份', function (h, id) {
    var n = h.int(id, 2, 9), round = h.pick([true, false]), a = h.int(id + 'length', 8, 29);
    var form = round ? '圆形' : '长方形';
    return num(h, id, '一张' + form + '饼重 ' + (n * a) + ' 克。按图平均分，每一份重多少克？', a,
      '先数份数，再把整张饼的重量平均分。',
      '图中平均分了 ' + n + ' 份，所以每份是 ' + n * a + ' ÷ ' + n + ' = ' + a + ' 克。', '克',
      round ? disc(h, n, 1) : strips(h, 168, n, 1, false));
  });

  skill('frac_unit_part', '判断是否能表示一份', function (h, id) {
    var n = h.int(id, 3, 8), width = h.int(id + 'width', 135, 205), uneven = h.pick([true, false]);
    return choice(h, id, '图上蓝色纸条能用 ' + fractionText(h, 1, n) + ' 表示它占整张纸条的大小吗？',
      uneven ? '不能' : '能', [uneven ? '能' : '不能'],
      '分数表示的是平均分后取出的份数，检查分割线左右的宽窄。',
      uneven ? '蓝色一份比相邻一份宽，纸条并没有被平均分，所以不能这样表示。' :
        '整张纸条被平均分成 ' + n + ' 份，蓝色正好是其中 1 份，能用 ' + fractionText(h, 1, n) + ' 表示。',
      strips(h, width, n, 1, uneven));
  });

  skill('frac_shaded', '用分数写涂色部分', function (h, id) {
    var d = h.int(id, 3, 12), n = h.int(id + 'n', 1, d - 1);
    return fractionAnswer(h, id, '用最简分数表示蓝色部分占整张纸条的几分之几。', n, d,
      '总份数写在下面，涂色份数写在上面。',
      '整张平均分成 ' + d + ' 份，蓝色有 ' + n + ' 份，所以先写成 ' + fractionText(h, n, d) + '。',
      strips(h, 186, d, n, false));
  });

  skill('frac_compare', '比较同分母分数', function (h, id) {
    var d = h.int(id, 4, 12), a = h.int(id + 'a', 1, d - 1), b = h.int(id + 'b', 1, d - 1);
    var answer = a > b ? '＞' : a < b ? '＜' : '＝';
    return choice(h, id, fractionText(h, a, d) + '（ ）' + fractionText(h, b, d), answer,
      ['＞', '＜', '＝'].filter(function (s) { return s !== answer; }),
      '分母相同，每份大小相同，只比取了几份。',
      '两边每一份的大小都是 ' + fractionText(h, 1, d) + '。左边取 ' + a + ' 份，右边取 ' + b + ' 份，所以填 ' + answer + '。');
  });

  skill('frac_add', '同分母分数相加', function (h, id) {
    var d = h.int(id, 5, 13), a = h.int(id + 'a', 1, d - 2), b = h.int(id + 'b', 1, d - a - 1);
    return fractionAnswer(h, id, fractionText(h, a, d) + ' + ' + fractionText(h, b, d) + ' 等于多少？写成最简分数。',
      a + b, d, '每一份的大小不变，只算共有多少份。',
      '把 ' + a + ' 份和 ' + b + ' 份合起来，得到 ' + (a + b) + ' 份。每份仍是 ' + fractionText(h, 1, d) +
      '，所以和是 ' + fractionText(h, a + b, d) + '。');
  });

  skill('frac_subtract', '同分母分数相减', function (h, id) {
    var d = h.int(id, 5, 13), a = h.int(id + 'a', 2, d - 1), b = h.int(id + 'b', 1, a - 1);
    return fractionAnswer(h, id, fractionText(h, a, d) + ' − ' + fractionText(h, b, d) + ' 等于多少？写成最简分数。',
      a - b, d, '从原来的份数中拿走几份，剩下的小份仍一样大。',
      '每份是 ' + fractionText(h, 1, d) + '。' + a + ' 份去掉 ' + b + ' 份还有 ' + (a - b) +
      ' 份，所以差是 ' + fractionText(h, a - b, d) + '。');
  });

  skill('frac_one', '用分数在数轴上找一', function (h, id) {
    var d = h.int(id, 3, 9), n = h.int(id + 'n', 1, d - 1);
    var ticks = [];
    for (var i = 0; i <= d + 1; i++) ticks.push(i === 0 ? '0' : i === n ? '第 ' + n + ' 格' : '');
    return num(h, id, '从 0 往右数，第 ' + n + ' 格表示 ' + fractionText(h, n, d) + '，数到第几格是 1？', d,
      '每格是这个分数中的一小份。多少份能合成一个整体？',
      '每一格是 ' + fractionText(h, 1, d) + '，' + d + ' 格就是 ' + fractionText(h, d, d) + ' = 1。', '格',
      timeline(h, ticks, -1));
  });

  skill('frac_story', '解分数加减应用题', function (h, id) {
    var d = h.int(id, 5, 12), a = h.int(id + 'a', 2, d - 2), b = h.int(id + 'b', 1, Math.min(a - 1, d - a - 1));
    var add = h.pick([true, false]);
    var prompt = add ? '给同一面墙贴展板，上午贴了整面墙的 ' + fractionText(h, a, d) + '，下午又贴了 ' +
      fractionText(h, b, d) + '。两次合起来贴了整面墙的几分之几？' :
      '一卷彩带还剩原来长度的 ' + fractionText(h, a, d) + '，又剪去原来长度的 ' + fractionText(h, b, d) +
      '。现在还剩原来长度的几分之几？';
    var n = add ? a + b : a - b;
    return fractionAnswer(h, id, prompt + '写成最简分数。', n, d,
      add ? '两次都以同一面墙为整体，把贴好的份数合在一起。' : '剪下的量还是以原来整卷为整体，分母不变。',
      '两次用的单位份都是 ' + fractionText(h, 1, d) + '，所以份数用 ' + a + (add ? ' + ' : ' − ') + b +
      ' = ' + n + ' 计算，结果就是 ' + fractionText(h, n, d) + '。');
  });

  unit('zh-v2-fen-shu-chu-bu-ren-shi-2', '分数的初步认识', '🍕', '从平均分出发，认识分数并做简单的同分母加减。', '均分花园', '分数星盘',
    [['🥧', '圆饼餐桌'], ['🖍️', '涂色画廊']], [
      ['平均分才算', '几份不仅要数得出，还要一样大。可以平均分圆形，也可以平均分长方形。'],
      ['分数怎么读', '分母表示平均分了多少份，分子表示有这样的多少份。五分之二表示平均分成五份，取两份。'],
      ['同分母比较', '同一整体分成相同的份数，每一份一样大。取得的份数越多，分数就越大。'],
      ['份数加和减', '同分母分数加减时，每份大小不变。只把分子相加减，所有小份都取到时等于 1。']
    ], [
      level('公平分圆饼', '🥧', 'frac_fair frac_halves frac_equal frac_unit_part', ['that-s-not-fair-', 'halves-and-fourths', 'equal-parts-of-circles-and-rectangles', 'cutting-shapes-into-equal-parts'],
        '平均分要求每个人分到一样大的份。切出几块后，要检查每一块的大小。', '平均分成几份，其中一份就是几分之一。', '平均分一张圆饼',
        '先从圆心切开，得到两个一样大的半圆。', '再把每个半圆平均切成两份，得到四个一样大的小份。', '一份是原来圆饼的四分之一。', '数出四块之后，还要检查每块是否同样大。'),
      level('读写分数比大小', '🖍️', 'frac_shaded frac_compare', ['recognizing_fractions', 'comparing_fractions_with_the_same_denominator'],
        '分母记录分法，分子记录所取的份数。分法相同，就只需要比较取了几份。', '同分母分数，分子大，分数就大。', '比较五分之二和五分之三',
        '两个分数都把同样大的整体平均分成五份。', '二比三少一份。', '所以五分之二小于五分之三。', '必须先确认分母相同，才能直接比较分子。'),
      level('同分母加减', '➕', 'frac_add frac_subtract frac_one frac_story', ['adding_fractions_with_common_denominators', 'subtracting_fractions_with_common_denominators', 'finding-1-on-the-number-line', 'adding-and-subtracting-fractions-with-like-denominators-word-problems'],
        '分母相同时，小份的大小一样，可以直接合起来或拿走几份。加减后仍按原来的分法表示。', '同分母相加减，先算分子，分母保留。', '五分之四减五分之一',
        '两边每一份都是五分之一。', '从四份拿走一份还剩三份。', '结果是五分之三。', '如果份数恰好和分母一样多，得到的就是 1。'),
      level('分数餐桌挑战', '🏆', 'frac_fair frac_shaded frac_compare frac_subtract frac_one frac_story', [],
        '先找整体，再找平均分成的份数。最后根据题意数份、比较，或者加减份数。', '分子与分母相同的分数等于 1。', '一壶水喝掉了六分之二，还剩几分之几',
        '把一整壶看成六分之六。', '喝掉两份，还剩六分之四。', '分子和分母都除以 2，得三分之二。', '说“几分之几”时，要明确是原来哪个整体的几分之几。')
    ]);

  skill('div_ten', '整十数除以十', function (h, id) {
    var a = h.int(id, 2, 39);
    return num(h, id, (a * 10) + ' ÷ 10 等于多少？', a,
      '问原数里面有几个十。',
      a * 10 + ' 是 ' + a + ' 个十，以 10 为一份刚好有 ' + a + ' 份。');
  });

  skill('div_basic', '用口诀找商', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    return num(h, id, (a * b) + ' ÷ ' + b + ' 等于多少？', a, '想一想，几乘除数能得到被除数？',
      b + ' × ' + a + ' = ' + a * b + '，所以 ' + a * b + ' 里面有 ' + a + ' 个 ' + b + '。');
  });

  skill('div_round', '整十整百整千数除法', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    var place = h.pick([['十', 10], ['百', 100], ['千', 1000]]);
    return num(h, id, (a * b * place[1]) + ' ÷ ' + b + ' 等于多少？', a * place[1],
      '先把被除数读成几个' + place[0] + '，再把这些' + place[0] + '平均分。',
      (a * b * place[1]) + ' 是 ' + (a * b) + ' 个' + place[0] + '，' + (a * b) + ' ÷ ' + b + ' = ' + a +
      '，所以商是 ' + a + ' 个' + place[0] + '，即 ' + (a * place[1]) + '。');
  });

  skill('div_place', '把整百几十看成几个十', function (h, id) {
    var a = h.int(id, 3, 19), b = h.int(id + 'b', 2, 5);
    return num(h, id, (a * b * 10) + ' ÷ ' + b + ' 等于多少？', a * 10,
      '先把几百几十换成几个十，再按十来分。',
      a * b * 10 + ' 共有 ' + a * b + ' 个十。平均分成 ' + b + ' 份，每份 ' + a + ' 个十，也就是 ' + a * 10 + '。');
  });

  skill('div_model', '按十和一分组', function (h, id) {
    var a = h.int(id, 1, 3), b = h.int(id + 'b', 1, 4), d = h.int(id + 'd', 2, 4);
    var top = a * d, ones = b * d, svg = '';
    for (var i = 0; i < top; i++) {
      svg += '<rect x="' + (34 + 14 * i) + '" y="18" width="9" height="39" fill="#7dd3fc" stroke="#0369a1"/>';
    }
    for (var j = 0; j < ones; j++) {
      svg += '<rect x="' + (34 + 14 * (j % 9)) + '" y="' + (79 + 13 * Math.floor(j / 9)) +
        '" width="9" height="9" fill="#fde68a" stroke="#92400e"/>';
    }
    svg += label(20, 42, '十') + label(20, 89, '一');
    return num(h, id, '一根长条代表 10，一张小片代表 1。把图中的数量平均分成 ' + d +
      ' 份，每份是多少？', 10 * a + b, '先分别分长条和小片，再把一份合起来。',
      top + ' 根长条平均分，每份 ' + a + ' 根。' + ones + ' 张小片平均分，每份 ' + b +
      ' 张。每份共 ' + a + ' 个十和 ' + b + ' 个一，是 ' + (10 * a + b) + '。', '',
      h.svgBox(svg, '上面摆十位长条，下面摆个位小片', 240, 111));
  });

  skill('div_remainder', '求除法的余数', function (h, id) {
    var q = h.int(id, 12, 71), d = h.int(id + 'd', 2, 5), rest = h.int(id + 'r', 1, d - 1);
    var n = q * d + rest;
    return num(h, id, n + ' 张卡片每 ' + d + ' 张装一袋，恰好装满 ' + q + ' 袋。余下多少张？', rest,
      '先找装进袋子的张数。',
      q + ' 袋装了 ' + q + ' × ' + d + ' = ' + (q * d) + ' 张。' + n + ' − ' + (q * d) + ' = ' +
      rest + '（张），不足一袋，所以是余数。', '张');
  });

  skill('div_quotient_rest', '求有余数除法的商', function (h, id) {
    var q = h.int(id, 13, 77), d = h.int(id + 'd', 2, 5), rest = h.int(id + 'r', 1, d - 1);
    var n = q * d + rest;
    return num(h, id, n + ' 名学生每 ' + d + ' 人排一列。最多排成几个满列？', q,
      '笔算时从最高位试除，只数排满了的列。',
      n + ' = ' + d + ' × ' + q + ' + ' + rest + '，所以能排成 ' + q +
      ' 个满列，余下 ' + rest + ' 人，人数不足再排一列。', '列');
  });

  skill('div_zero_dividend', '被除数有零的笔算', function (h, id) {
    var a = h.int(id, 2, 9), d = h.pick([2, 3, 4]), b = h.int(id + 'b', 1, 9);
    var n = a * 100 + b + (d - (a * 100 + b) % d) % d;
    if (n % 100 >= 10) n -= d;
    var hundreds = Math.floor(a / d), left = a % d, tens = Math.floor(left * 10 / d);
    var ones = (left * 10 % d) * 10 + n % 100;
    return num(h, id, n + ' ÷ ' + d + ' 等于多少？', n / d,
      '把十位的 0 也落下来，和百位留下的余数组成新的数。',
      '百位先分，商 ' + hundreds + '、余 ' + left + '，商开头的 0 省去。落下十位的 0 后用 ' +
      (left * 10) + ' 除以 ' + d + '，十位商 ' + tens + '。最后用 ' + ones + ' 除以 ' + d +
      '，个位商 ' + ones / d + '，得 ' + n / d + '。');
  });

  skill('div_zero_quotient', '在商中写零占位', function (h, id) {
    var a = h.int(id, 1, 3), d = h.int(id + 'd', 2, 3), b = h.pick([0, 1, 2, 3]);
    var n = (100 * a + b) * d;
    return num(h, id, n + ' ÷ ' + d + ' 等于多少？', 100 * a + b,
      '商的百位写好后，十位不够商 1 时，也要写一个数占位。',
      '在百位商 ' + a + ' 后没有余数。十位是 0，商的十位写 0。个位用 ' + (b * d) + ' ÷ ' +
      d + ' 得 ' + b + '，商是 ' + (100 * a + b) + '。');
  });

  skill('div_steps', '排列商乘减落', function (h, id) {
    var d = h.int(id, 2, 5);
    var top = h.int(id + 'top', d, 9), low = h.int(id + 'low', 0, 9);
    var q = Math.floor(top / d);
    return steps(h, id, '笔算 ' + (10 * top + low) + ' ÷ ' + d + '。排好算完十位、转到个位的步骤。',
      ['用 ' + top + ' 除以 ' + d + '，在十位写商 ' + q, '用十位上的商乘 ' + d + '，得 ' + q * d,
        '从 ' + top + ' 减去 ' + q * d + '，剩 ' + (top - q * d), '落下个位的 ' + low + '，接着除'],
      '直接落下个位，十位的余数不用算', '先求商，再想这一位实际分掉多少。',
      '十位先商 ' + q + '，乘得 ' + q * d + '，扣掉已分的后余 ' + (top - q * d) +
      ' 个十。把个位落下，接着分 ' + ((top - q * d) * 10 + low) + ' 个一。');
  });

  unit('zh-v2-chu-shu-shi-yi-wei-shu-de-chu-fa', '除数是一位数的除法', '➗',
    '用口诀、位值和竖式做除法，处理有余数和商中有零的情况。', '均分石渠', '商数星河',
    [['📦', '分装货屋'], ['💧', '余数水闸']], [
      ['口算分大单位', '整百、整千可以按几个百、几个千来分。比如 600 ÷ 3 得到两个百，就是 200。'],
      ['从最高位试除', '除到哪一位，商就对齐写在哪一位。可用商、乘、减、落记住一轮竖式。'],
      ['当前数位的零', '商已经有前面的数字时，遇到不够商 1 的一位，要商 0 占位。被除数的 0 也要照常落下。'],
      ['余数要小', '分不成一整份的量叫余数。验算可以用商乘除数再加余数，得到被除数。']
    ], [
      level('口诀和整十口算', '🔢', 'div_ten div_basic div_round', ['dividing-by-10', 'division_0.5', 'quotients-that-are-multiples-of-10'],
        '除法可以问一共有几份，也可以问每份有多少。整十、整百、整千数可以先分这些大单位。', '几个百 ÷ 一位数 = 每份有多少个百', '口算 800 ÷ 4',
        '800 是 8 个百。', '8 ÷ 4 = 2，每份得到 2 个百。', '2 个百是 200，所以商为 200。', '最后写出每份的数量，不能漏掉单位对应的数位。'),
      level('把十和一分开', '🧱', 'div_place div_model', ['division-using-place-value-understanding', 'multi-digit-division-with-visual-models'],
        '长条可以代表十，小方片可以代表一。分完十和一后，要把两部分合并。', '可把 240 看成 24 个十。', '用按十分的方法求 240 ÷ 3',
        '240 里共有 24 个十。', '24 个十平均分给 3 份，每份 8 个十。', '8 个十是 80，所以商为 80。', '分得的“8”是十的数量。'),
      level('竖式与余数', '📝', 'div_steps div_remainder div_quotient_rest', ['division_1.5'],
        '竖式每次先商、再乘、再减，还没到末位时继续落下一位。最后剩下不够分一份的数是余数。', '被除数 = 除数 × 商 + 余数，余数小于除数。', '笔算 47 ÷ 4',
        '4 个十除以 4，十位商 1。', '1 × 4 = 4，减完十位余 0，落下 7。', '7 除以 4，个位商 1，余 3，所以商 11、余 3。', '余数若比除数大或一样大，还能再分一次。'),
      level('竖式中零的位置', '0️⃣', 'div_zero_dividend div_zero_quotient', ['zeros-in-the-dividend-no-remainders', 'zeros-in-the-quotient-no-remainders'],
        '落数时，0 也有自己的数位。开头的商确定后，后面每一位都要填上，分不到 1 的位置要填 0。', '前面已经有商，当前位不够商 1 就商 0。', '笔算 408 ÷ 4',
        '百位 4 除以 4，商 1，余 0。', '落下十位的 0，十位写 0。', '落下个位的 8，8 ÷ 4 = 2，商是 102。', '十位商 0 也要写上，102 和 12 表示的数不同。'),
      level('分装工坊挑战', '🏆', 'div_round div_model div_steps div_quotient_rest div_zero_dividend div_zero_quotient', [],
        '先想能不能口算，再按数位做笔算。算完后，用乘法验一遍，有余数还要把余数加回。', '商 × 除数 + 余数 = 被除数', '验算 305 ÷ 3 = 101 余 2',
        '101 × 3 = 303。', '再加 2 得 305，回到被除数。', '余数 2 小于除数 3，所以 101 是正确的商。', '只验乘积与余数的和还不够，还要确认余数比除数小。')
    ]);

  function classTable(a, b, c, d, missing) {
    return '<table class="ratio-table"><caption>三年级各班人数（人）</caption>' +
      '<thead><tr><th scope="col">班级</th><th scope="col">男生</th><th scope="col">女生</th>' +
      '<th scope="col">合计</th></tr></thead><tbody>' +
      '<tr><th scope="row">三一班</th><td>' + a + '</td><td>' + (missing ? '？' : b) + '</td><td>' + (a + b) + '</td></tr>' +
      '<tr><th scope="row">三二班</th><td>' + c + '</td><td>' + d + '</td><td>' + (c + d) + '</td></tr>' +
      '<tr><th scope="row">合计</th><td>' + (a + c) + '</td><td>' + (b + d) + '</td><td>' +
      (a + b + c + d) + '</td></tr></tbody></table>';
  }

  skill('table_find', '按班级和类别找数', function (h, id) {
    var a = h.int(id, 12, 27), b = h.int(id + 'b', 12, 27), c = h.int(id + 'c', 12, 27), d = h.int(id + 'd', 12, 27);
    var item = h.pick([['三一班', '男生', a], ['三一班', '女生', b], ['三二班', '男生', c], ['三二班', '女生', d]]);
    return num(h, id, item[0] + '有多少名' + item[1] + '？', item[2],
      '先找到班级这一行，再找到相应的列。',
      item[0] + '这一行和' + item[1] + '这一列交会处是 ' + item[2] + '，所以有 ' + item[2] + ' 人。',
      '人', classTable(a, b, c, d));
  });

  skill('table_sum', '读出行列合计', function (h, id) {
    var a = h.int(id, 12, 27), b = h.int(id + 'b', 12, 27), c = h.int(id + 'c', 12, 27), d = h.int(id + 'd', 12, 27);
    var item = h.pick([['两个班的女生一共', b, d], ['两个班的男生一共', a, c], ['三一班一共', a, b]]);
    return num(h, id, item[0] + '有多少人？', item[1] + item[2],
      '把题目要求的两格加起来，可以用合计项检查。',
      '读取需要合计的两格是 ' + item[1] + ' 和 ' + item[2] + '，加起来是 ' + (item[1] + item[2]) +
      ' 人，与表内合计相同。', '人', classTable(a, b, c, d));
  });

  skill('table_compare', '从两行取数后比较', function (h, id) {
    var a = h.int(id, 12, 25), b = h.int(id + 'b', 12, 27), c = a + h.int(id + 'c', 1, 8), d = h.int(id + 'd', 12, 27);
    return num(h, id, '三二班的男生比三一班的男生多多少人？', c - a,
      '两次都读男生这一列，先读三二班，再读三一班。',
      '三二班男生 ' + c + ' 人，三一班男生 ' + a + ' 人，多 ' + c + ' − ' + a + ' = ' + (c - a) +
      ' 人。', '人', classTable(a, b, c, d));
  });

  skill('table_fill', '用文字资料补统计表', function (h, id) {
    var a = h.int(id, 12, 24), b = a + h.int(id + 'b', 1, 6), c = h.int(id + 'c', 12, 27), d = h.int(id + 'd', 12, 27);
    return num(h, id, '记录写着“三一班男生 ' + a + ' 人，女生比男生多 ' + (b - a) + ' 人”。表中问号应填几？',
      b, '问号在三一班女生这一格，要把记录里的比较关系变成女生人数。',
      '三一班女生人数比 ' + a + ' 多 ' + (b - a) + '，所以填 ' + a + ' + ' + (b - a) + ' = ' + b +
      '。填入后也满足三一班合计 ' + (a + b) + ' 人。', '人', classTable(a, b, c, d, true));
  });

  skill('table_infer', '用合计补一个缺项', function (h, id) {
    var a = h.int(id, 12, 27), b = h.int(id + 'b', 12, 27), c = h.int(id + 'c', 12, 27), d = h.int(id + 'd', 12, 27);
    return num(h, id, '三一班的女生人数漏写了。利用这一行的男生人数和合计，求女生人数。', b,
      '这一行的合计包括三一班的男生和女生。',
      '三一班一共 ' + (a + b) + ' 人，男生 ' + a + ' 人。' + (a + b) + ' − ' + a + ' = ' + b +
      '，所以填 ' + b + ' 人。', '人', classTable(a, b, c, d, true));
  });

  unit('zh-v2-fu-shi-tong-ji-biao-2', '复式统计表', '📊', '从行和列读取数据，整理班级人数并检查合计。', '数据书阁', '表格星列',
    [['📋', '登记窗口'], ['📚', '统计书架']], [
      ['读表头', '行和列各说明一种分类。比如行看班级，列看男生或女生。'],
      ['找交会处', '找一个具体的数时，同时用它所在的行和列。两个条件都满足才是要找的格。'],
      ['算合计与比较', '一行合计把同班的不同类别加起来，一列合计把同类的不同班加起来。比较多少时先读出同一类别的两格。'],
      ['整理和检查', '读文字记录后，先确定应该放到哪一格。填完后用行、列合计检查。']
    ], [
      level('按行列找数据', '📋', 'table_find table_sum', ['reading-two-way-frequency-tables'],
        '复式统计表把同类信息分到几行几列。每个数所在的行和列共同说明它的意思。', '一格的数据由行名和列名共同确定。', '读出三一班女生人数',
        '先在左侧找到三一班那一行。', '向右找到女生列。', '如果交会处写 18，三一班就有 18 名女生。', '合计列是全班总人数，读一类人数时要看该类别的列。'),
      level('看合计再比较', '🔍', 'table_sum table_compare', [],
        '行合计是这一行各类人数的和。想比两个班的同一类人数，可以在同一列找两个数据。', '多出的人数 = 较多人数 − 较少人数', '三二班男生 23 人，三一班男生 19 人',
        '定位男生列。', '分别从三二班和三一班行读出 23 和 19。', '23 − 19 = 4，所以三二班多 4 人。', '问“多多少”时，不能把两班人数加起来。'),
      level('把资料填进表', '✍️', 'table_fill table_infer', ['two-way-frequency-tables'],
        '把记录填进表格时，先找它描述的班级和类别。用同一行或同一列的合计可以校对。', '缺项 = 合计 − 已知的另一项', '三一班共 39 人，男生 20 人',
        '要填的是三一班女生的格子。', '39 − 20 = 19（人）。', '填上 19 后，20 + 19 回到 39。', '先核对题目给的是一个班的合计，还是两班的合计。'),
      level('班级数据挑战', '🏆', 'table_find table_sum table_compare table_fill table_infer', [],
        '先把问题里的分类词和表头一一对上。读数后再想是要相加、相减，还是直接填入。', '总合计 = 各行合计的和 = 各列合计的和', '两个班分别有 42 人和 38 人',
        '从行合计列读出 42 和 38。', '42 + 38 = 80，两个班共 80 人。', '也可以把男生列合计和女生列合计加起来核对。', '总合计只加一次，不能把它和小合计再加到一起。')
    ]);

  skill('mul_two_tens', '两个整十数相乘', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    return num(h, id, (10 * a) + ' × ' + (10 * b) + ' 等于多少？', 100 * a * b,
      '把两个数拆成几乘 10，先相乘 10 前面的两个数，再乘两个 10。',
      a + ' × ' + b + ' = ' + a * b + '，10 × 10 = 100，所以积是 ' + a * b + ' 个百，也就是 ' + 100 * a * b + '。');
  });

  skill('mul_two_story', '用整十乘整十求总数', function (h, id) {
    var a = h.int(id, 2, 9), b = h.int(id + 'b', 2, 9);
    return num(h, id, '演出场地摆了 ' + (10 * b) + ' 排座椅，每排有 ' + (10 * a) + ' 把。一共摆了多少把？',
      100 * a * b, '每 10 排算一组，先算一组的座椅数。',
      '每 10 排有 ' + 100 * a + ' 把，共 ' + b + ' 组，所以有 ' + 100 * a + ' × ' + b + ' = ' +
      100 * a * b + ' 把。', '把');
  });

  skill('mul_two_parts', '用两个部分积算总积', function (h, id) {
    var a = h.int(id, 12, 58), t = h.int(id + 't', 1, 5) * 10, o = h.int(id + 'o', 1, 9);
    return num(h, id, a + ' × ' + (t + o) + ' 等于多少？', a * (t + o),
      '把第二个乘数拆成几十和几，分别去乘第一个乘数。',
      '先算 ' + a + ' × ' + o + ' = ' + a * o + '，再算 ' + a + ' × ' + t + ' = ' + a * t +
      '。相加得 ' + a * (t + o) + '。');
  });

  skill('mul_two_steps', '排列两位数乘法竖式', function (h, id) {
    var a = h.int(id, 12, 69), t = h.int(id + 't', 1, 7), o = h.int(id + 'o', 1, 9);
    return steps(h, id, '笔算 ' + a + ' × ' + (10 * t + o) + '，对齐乘数后，按先个位后十位排列。',
      ['用个位 ' + o + ' 乘 ' + a + '，第一行从个位写起',
        '用十位 ' + t + ' 乘 ' + a + '，第二行从十位写起', '把两个部分积相加'],
      '把十位乘得的部分积也从个位写起', '第二行乘的是 ' + t + ' 个十。',
      '第一行是 ' + a * o + ' 个一，第二行是 ' + a * t + ' 个十，也就是 ' + a * t * 10 +
      '。两行相加得 ' + a * (10 * t + o) + '。');
  });

  skill('mul_two_place', '识别第二行的数位', function (h, id) {
    var a = h.int(id, 11, 59), t = h.int(id + 't', 1, 7), o = h.int(id + 'o', 1, 9);
    return choice(h, id, '笔算 ' + a + ' × ' + (10 * t + o) + ' 时，十位上的 ' + t + ' 乘 ' + a +
      '，这一行实际表示多少？', a * 10 * t, [a * t, a * (10 * t + o)],
      '十位上的数字表示的是几个十。',
      t + ' 在十位上，乘这一行时算的是 ' + (10 * t) + ' × ' + a + '，所以表示 ' + a * t +
      ' 个十，实际是 ' + a * 10 * t + '。');
  });

  unit('zh-v2-liang-wei-shu-cheng-fa', '两位数乘两位数', '✖️', '用整十口算和分部乘法理解两位数乘法竖式。', '双乘木坊', '双位星舱',
    [['🪑', '排座剧场'], ['⚙️', '乘法齿轮']], [
      ['两个整十数', '可以先用两个十位数字相乘，再乘 100。两个 10 相乘是 100。'],
      ['拆第二个乘数', '把第二个乘数拆成几十和几。分别去乘第一个数，再相加。'],
      ['两个部分积', '个位乘得的数从个位写起，十位乘得的数从十位写起。每行里遇到满十，都要按进位规则算。'],
      ['相加与验算', '把两行按相同数位相加得到总积。可以用拆数口算检查每一行的大小。']
    ], [
      level('两个整十数口算', '🪑', 'mul_two_tens mul_two_story', ['multiplying-tens'],
        '整十数表示几个十。两个整十数相乘，就有两个 10 要一起乘。', '20 × 30 = 2 × 3 × 100', '口算 40 × 50',
        '把 40 看成 4 × 10，把 50 看成 5 × 10。', '4 × 5 = 20，10 × 10 = 100。', '20 个百是 2000，所以积为 2000。', '两次乘十合成一次乘一百。'),
      level('把两位数拆开乘', '🧰', 'mul_two_parts mul_two_place', [],
        '两位数里有几十和几，把它分开后就能分别计算。十位这一部分实际乘的是几十。', '乘几十的积 + 乘几的积 = 总积', '算 24 × 13',
        '13 拆成 10 和 3。', '24 × 10 = 240，24 × 3 = 72。', '240 + 72 = 312。', '乘 13 时的 1 在十位，表示 10。'),
      level('竖式的两行积', '📝', 'mul_two_steps mul_two_parts', ['multiplication_3'],
        '竖式里，第一行处理第二个数的个位，第二行处理它的十位。把含义不同的数位对齐后才能相加。', '个位部分积从个位写，十位部分积从十位写。', '笔算 32 × 24',
        '先乘个位 4，得 128。', '再乘十位上的 2 个十，得到 64 个十，实际是 640。', '128 + 640 = 768。', '第二行末尾的 0 可以写出，也可以让该行从十位开始。'),
      level('双位乘法挑战', '🏆', 'mul_two_tens mul_two_story mul_two_parts mul_two_steps mul_two_place', [],
        '口算整十乘法时数一共有几个百。笔算其他两位数时，分别核对个位和十位的部分积。', '两行的数位对齐后才能正确相加。', '用拆数验算 26 × 35',
        '先算 26 × 5 = 130。', '再算 26 × 30 = 780。', '130 + 780 = 910。用这个结果检查竖式。', '如果第二行的个位对错位置，最后的积会偏小很多。')
    ]);

  function decimal(tenths) { return (tenths / 10).toFixed(1); }

  function hundredGrid(x, fillCount) {
    var svg = '';
    for (var i = 0; i < 100; i++) {
      svg += '<rect x="' + (x + 8 * (i % 10)) + '" y="' + (12 + 8 * Math.floor(i / 10)) +
        '" width="8" height="8" fill="' + (i < fillCount ? '#38bdf8' : '#fff') + '" stroke="#64748b" stroke-width="0.65"/>';
    }
    return svg;
  }

  skill('dec_grid', '从百格图读出小数', function (h, id) {
    var whole = h.int(id, 1, 3), a = h.int(id + 'a', 1, 9), t = whole * 10 + a;
    var svg = '';
    for (var j = 0; j <= whole; j++) svg += hundredGrid(10 + j * 90, j < whole ? 100 : a * 10);
    return num(h, id, '每个大正方形表示 1。把蓝色部分的总大小写成一位小数。', decimal(t),
      '每个全涂满的百格图算 1，剩下每满一行算 0.1。',
      whole + ' 张涂满的图表示 ' + decimal(whole * 10) + '。剩下一张涂了 ' + a * 10 +
      ' 格，也就是 ' + a + ' 个十分之一，一共是 ' + decimal(t) + '。', '',
      h.svgBox(svg, '若干张百格图，部分方格涂成蓝色', 20 + 90 * whole + 80, 104));
  });

  skill('dec_words', '按位读一位小数', function (h, id) {
    var digits = '零一二三四五六七八九';
    var a = h.int(id, 0, 9), b = h.int(id + 'b', 1, 9);
    return choice(h, id, '量得跳绳长 ' + decimal(a * 10 + b) + ' 米。小数部分的数字照着读，这个小数怎么读？',
      digits.charAt(a) + '点' + digits.charAt(b),
      [digits.charAt(a) + '点' + digits.charAt((b + 1) % 10), digits.charAt((a + 1) % 10) + '点' + digits.charAt(b),
        digits.charAt(a) + '点零' + digits.charAt(b)],
      '先读小数点左边，再念“点”，最后读小数点右边的这一位。',
      '小数点前是 ' + a + '，后面只有数字 ' + b + '，所以读作' + digits.charAt(a) + '点' + digits.charAt(b) + '。');
  });

  skill('dec_write', '把读法写成小数', function (h, id) {
    var digits = '零一二三四五六七八九';
    var a = h.int(id, 0, 9), b = h.int(id + 'b', 0, 9);
    return num(h, id, '把“' + digits.charAt(a) + '点' + digits.charAt(b) + '”写成一位小数。',
      decimal(a * 10 + b), '“点”写成小数点，点后面写这一位数字。',
      '整数部分是 ' + a + '，十分位是 ' + b + '，在它们中间写小数点，得到 ' + decimal(a * 10 + b) + '。');
  });

  function tenthsLine(h, base, mark, singleAnchor) {
    var ticks = [];
    for (var i = 0; i <= 10; i++) {
      ticks.push(i === 0 || i === 10 || (i === 5 && !singleAnchor && i !== mark) ? decimal(base + i) : '');
    }
    return timeline(h, ticks, mark);
  }

  skill('dec_line', '读数轴上的一位小数', function (h, id) {
    var base = h.int(id, 0, 8) * 10, a = h.int(id + 'a', 1, 9);
    return num(h, id, '图中两端相差 1，每小段一样长。红点表示哪个一位小数？', decimal(base + a),
      '两端相差 1，一共有 10 小段，所以每段是 0.1。',
      '从 ' + decimal(base) + ' 向右走了 ' + a + ' 小段，也就是 ' + decimal(a) + '。相加得到 ' +
      decimal(base + a) + '。', '', tenthsLine(h, base, a, false));
  });

  skill('dec_line_parts', '从数轴找十分之几', function (h, id) {
    var a = h.int(id, 1, 9), base = h.int(id + 'base', 0, 5) * 10;
    return choice(h, id, '从左端的 ' + decimal(base) + ' 向右走 ' + fractionText(h, a, 10) +
      ' 个单位长度。红点表示走到的位置，把它写成一位小数。', decimal(base + a),
      [decimal(base + a - 1), decimal(base + a + 1)], '十分之几就走几小段，从左端刻度之后开始数。',
      fractionText(h, a, 10) + ' 个单位等于 ' + decimal(a) + ' 个单位，所以走到 ' + decimal(base + a) + '。',
      tenthsLine(h, base, a, true));
  });

  skill('dec_money', '把元角和长度写成小数', function (h, id) {
    var a = h.int(id, 1, 12), b = h.int(id + 'b', 1, 9);
    var kind = h.pick([
      ['元', '角', '角', 1], ['元', '分', '角', 10], ['米', '分米', '分米', 1], ['米', '厘米', '分米', 10]
    ]);
    return num(h, id, a + ' ' + kind[0] + ' ' + b * kind[3] + ' ' + kind[1] + '等于多少' + kind[0] +
      '？用一位小数表示。', decimal(a * 10 + b),
      '先把零头换成' + kind[2] + '。每 1 ' + kind[2] + '是十分之一' + kind[0] + '。',
      b * kind[3] + ' ' + kind[1] + '是 ' + b + ' 个十分之一' + kind[0] + '，与 ' + a + ' 个整' +
      kind[0] + '合起来，得 ' + decimal(a * 10 + b) + ' ' + kind[0] + '。', kind[0]);
  });

  skill('dec_add_tenths', '按十分位相加', function (h, id) {
    var a = h.int(id, 11, 87), b = h.int(id + 'b', 11, 69);
    return num(h, id, decimal(a) + ' + ' + decimal(b) + ' 等于多少？', decimal(a + b),
      '竖式中小数点对齐，十分位的数字就对齐了。',
      decimal(a) + ' 有 ' + a + ' 个十分之一，' + decimal(b) + ' 有 ' + b + ' 个，合起来 ' + (a + b) +
      ' 个十分之一，写成 ' + decimal(a + b) + '。');
  });

  skill('dec_add_bridge', '十分位相加满十', function (h, id) {
    var a = h.int(id, 3, 9), b = h.int(id + 'b', 10 - a, 9), fill = 10 - a;
    return num(h, id, decimal(a) + ' + ' + decimal(b) + ' 等于多少？', decimal(a + b),
      '把第二个加数拆开一小块，先凑成 1.0。',
      decimal(a) + ' 差 ' + decimal(fill) + ' 到 1.0。从 ' + decimal(b) + ' 拆出这部分后，还剩 ' + decimal(b - fill) +
      '。最后是 1.0 + ' + decimal(b - fill) + ' = ' + decimal(a + b) + '。');
  });

  skill('dec_add_integer', '整数和小数相加', function (h, id) {
    var a = h.int(id, 1, 29) * 10, b = h.int(id + 'b', 1, 39);
    return num(h, id, decimal(a) + ' + ' + decimal(b) + ' 等于多少？', decimal(a + b),
      '整元加整元，十分位的数字要放回十分位。',
      decimal(a) + ' 的十分位是 0。对齐两数的小数点再加，十分位写 ' + b % 10 +
      '，整数部分是 ' + (a / 10 + Math.floor(b / 10)) + '，得 ' + decimal(a + b) + '。');
  });

  skill('dec_sub_tenths', '按十分位相减', function (h, id) {
    var a = h.int(id, 25, 98), b = h.int(id + 'b', 11, a - 1);
    return num(h, id, decimal(a) + ' − ' + decimal(b) + ' 等于多少？', decimal(a - b),
      '小数点对齐，或先都换成几个十分之一再减。',
      a + ' 个十分之一去掉 ' + b + ' 个，剩 ' + (a - b) + ' 个十分之一，写成 ' + decimal(a - b) + '。');
  });

  skill('dec_sub_small', '同在零与一之间的减法', function (h, id) {
    var a = h.int(id, 4, 9), b = h.int(id + 'b', 1, a - 1);
    return num(h, id, decimal(a) + ' − ' + decimal(b) + ' 等于多少？', decimal(a - b),
      '想成从几角里拿走几角，剩余再换成元。',
      a + ' 个十分之一减 ' + b + ' 个十分之一，剩 ' + (a - b) + ' 个十分之一，也就是 ' + decimal(a - b) + '。');
  });

  skill('dec_sub_cross', '跨整数口算小数减法', function (h, id) {
    var a = h.int(id, 1, 8), b = h.int(id + 'b', a + 1, 9);
    return num(h, id, decimal(10 + a) + ' − ' + decimal(b) + ' 等于多少？', decimal(10 + a - b),
      '先减去十分位上已有的部分，到 1.0，再接着减。',
      '先减 ' + decimal(a) + ' 得 1.0。还要减 ' + decimal(b - a) + '，差是 ' + decimal(10 + a - b) + '。');
  });

  skill('dec_sub_integer', '小数和整数相减', function (h, id) {
    var a = h.int(id, 12, 89), b = h.int(id + 'b', 1, Math.floor(a / 10)) * 10;
    return num(h, id, '一根绳长 ' + decimal(a) + ' 米，剪去 ' + decimal(b) + ' 米。还剩多少米？', decimal(a - b),
      '剪去的是整米，只需从原来的整米数里减。',
      '原绳有 ' + Math.floor(a / 10) + ' 个整米和 ' + a % 10 + ' 分米。剪去 ' + b / 10 +
      ' 个整米，分米数不变，还剩 ' + decimal(a - b) + ' 米。', '米');
  });

  skill('dec_sub_borrow', '一位小数退位减', function (h, id) {
    var a = h.int(id, 21, 69), b = h.int(id + 'b', 1, a - 1);
    var u = h.int(id + 'u', 0, 8), v = h.int(id + 'v', u + 1, 9);
    a = a * 10 + u;
    b = b * 10 + v;
    return num(h, id, decimal(a) + ' − ' + decimal(b) + ' 等于多少？', decimal(a - b),
      '小数点对齐。十分位不够减，就从个位借 1 变成 10 个十分之一。',
      '十分位用 ' + (u + 10) + ' − ' + v + ' = ' + (u + 10 - v) + '。个位借走 1 后，整数部分相减得 ' +
      Math.floor((a - b) / 10) + '，所以差是 ' + decimal(a - b) + '。');
  });

  unit('zh-v2-xiao-shu-chu-bu-ren-shi', '小数的初步认识', '🪙', '看百格图、读数轴，用元角和米制长度理解一位小数加减。', '零钱集市', '小数星轨',
    [['🏪', '零钱商店'], ['📍', '刻度月台']], [
      ['小单位和小数', '1 元是 10 角，也是 100 分。1 米是 10 分米，也是 100 厘米。'],
      ['用百格图看小数', '一个大方格平均分为 100 小格，一整行 10 格表示 0.1。涂 37 格可以写成 0.37。'],
      ['读小数和数轴', '先读小数点左边，读“点”，再按顺序读小数点右边的每个数字。数轴上相邻两个整数之间分成十等份，每份是 0.1。'],
      ['按相同数位加减', '写竖式时先对齐小数点，使个位对齐个位、十分位对齐十分位。十分位满十进一，不够减就向个位借一。']
    ], [
      level('百格图和小数读写', '🪙', 'dec_grid dec_words dec_write dec_money', ['decimal-intuition-with-grids', 'decimals-in-words'],
        '把一个整体平分成十份，每一份是十分之一。用元作单位时，角数可以写在十分位。', '1 角 = 0.1 元，1 分米 = 0.1 米', '用元表示 2 元 3 角',
        '2 元写在小数点左边。', '3 角是 3 个十分之一元，写在小数点右边第一位。', '写作 2.3 元，读作二点三元。', '读小数时，小数点右边的数字照顺序读。'),
      level('数轴上的十分之一', '📍', 'dec_line dec_line_parts', ['decimals-on-the-number-line-1', 'decimals_on_the_number_line_1'],
        '把数轴上相邻两个整数之间的线段平均分成十段。每往右走一段，数就增加 0.1。', '十分之一 = 0.1', '在 1.0 和 2.0 之间找 1.4',
        '从 1.0 出发，把一整段分成十份。', '1.4 比 1.0 大 0.4，要往右走四小段。', '从 1.0 数到第四个小段的右端，就是 1.4。', '起点没走过一小段，数刻度时要从起点后开始。'),
      level('一位小数相加', '➕', 'dec_add_tenths dec_add_bridge dec_add_integer', ['adding_decimals_0.5', 'adding-decimals-without-the-standard-algorithm-1', 'adding-decimals-without-the-standard-algorithm-2'],
        '十分位的数相加，就是在合并同样大小的十分之一。合出十个十分之一时，可以换成一个一。', '十个 0.1 合成 1.0', '口算 0.8 + 0.6',
        '0.8 再加 0.2 就等于 1.0。', '把 0.6 拆成 0.2 和 0.4。', '1.0 + 0.4 = 1.4。', '竖式加小数时，小数点对齐。'),
      level('一位小数相减', '➖', 'dec_sub_tenths dec_sub_small dec_sub_cross', ['subtracting_decimals_0.5', 'subtracting-decimals-without-the-standard-algorithm-1', 'subtracting-decimals-without-the-standard-algorithm-2'],
        '小数减法可以先数有多少个十分之一，再去掉相同大小的若干份。跨整数时也能分两段退。', '1.0 = 10 个 0.1', '口算 1.5 − 0.8',
        '先减 0.5 到 1.0。', '还要减 0.8 − 0.5 = 0.3。', '1.0 − 0.3 = 0.7。', '分段减时，检查两段合计是否等于原来要减的数。'),
      level('小数减法的退位', '📝', 'dec_sub_integer dec_sub_borrow', ['subtracting-decimals-without-the-standard-algorithm-3', 'subtracting-decimals-without-the-standard-algorithm-4'],
        '写竖式时先对齐两数的小数点。十分位不够减时，可以从个位借 1 个一，换成 10 个十分之一。', '借出的 1 个一，在十分位当作 10。', '笔算 56.8 − 17.9',
        '十分位 8 不够减 9，借 1 后用 18 − 9 = 9。', '个位只剩 5，不够减 7，从十位借 1，15 − 7 = 8。', '十位剩 4，4 − 1 = 3，差是 38.9。', '写完要把差的小数点与上面两数的小数点对齐。'),
      level('零钱集市挑战', '🏆', 'dec_money dec_grid dec_line_parts dec_add_bridge dec_sub_cross dec_sub_borrow', [],
        '可以用元角、米和分米，或十分之一的份数来理解小数。计算时先看能不能凑整，再决定用口算还是竖式。', '同一数位上的数量才可以直接相加减。', '有 5.0 元，买本子花 2.7 元',
        '5.0 元换成 50 角，2.7 元是 27 角。', '50 − 27 = 23（角）。', '23 角就是 2 元 3 角，写成 2.3 元。', '合计和差都要写上题目要求的单位。')
    ]);

  global.MathContent.register('g3', {
    id: 'g3', slug: 'zh-grade-3', title: '三年级', order: 3,
    khanRef: '可汗中文版 · 三年级', khanUrl: 'https://zh.khanacademy.org/math/zh-grade-3',
    realm: { ascend: '数理学宫', galaxy: '数理星河' },
    units: units, skills: skills
  });
})(window);
