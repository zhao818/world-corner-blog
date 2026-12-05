/* 数学冒险课程内容：算术。按可汗学院中文版算术目录复习数位、四则运算、负数、分数和小数。 */
(function (global) {
  'use strict';

  var units = [];
  var skills = {};

  function options(hint, why, visual) {
    return { hint: hint, explanationHtml: why, visualHtml: visual || '' };
  }

  function num(prompt, answer, hint, why, visual) {
    var opts = options(hint, why, visual);
    opts.numericValue = Number(answer);
    return ['keypad', prompt, answer, opts];
  }

  function pick(prompt, answer, wrong, hint, why, visual) {
    var opts = options(hint, why, visual);
    opts.optionLimit = wrong.length + 1;
    return ['choice', prompt, answer, wrong, opts];
  }

  function gcd(a, b) {
    while (b) {
      var remainder = a % b;
      a = b;
      b = remainder;
    }
    return Math.abs(a);
  }

  function frac(prompt, a, b, hint, why, visual) {
    var g = gcd(a, b);
    var sign = b < 0 ? -1 : 1;
    return ['frac', prompt, a / g * sign, Math.abs(b) / g, options(hint, why, visual)];
  }

  function fraction(a, b) {
    return '<span class="m-frac"><span class="m-num">' + a +
      '</span><span class="m-den">' + b + '</span></span>';
  }

  function compare(prompt, a, b, hint, why) {
    var answer = a === b ? '＝' : a > b ? '＞' : '＜';
    return pick(prompt, answer, ['＜', '＝', '＞'].filter(function (s) {
      return s !== answer;
    }), hint, why + '所以应填 ' + answer + '。');
  }

  function axis(h, divisions, point, labels, description) {
    var inner = '<path d="M24 54h198l-7 -5m7 5l-7 5" fill="none" stroke="#334155"/>';
    function position(i) { return Math.round(24 + 180 * i / divisions); }
    for (var i = 0; i <= divisions; i++) {
      var x = position(i);
      inner += '<path d="M' + x + ' 49v10" stroke="#334155"/>';
      if (labels[i] != null) {
        inner += '<text x="' + x + '" y="78" text-anchor="middle" font-size="11" fill="#334155">' +
          h.esc(labels[i]) + '</text>';
      }
    }
    if (point != null) inner += h.dot(position(point), 54, '#be123c', '?', -3, -12);
    return h.svgBox(inner, description, 240, 92);
  }

  function grid(h, cols, rows, shaded, description, groups) {
    var inner = '';
    groups = groups || 1;
    var size = Math.min(16, Math.floor(192 / (cols * groups + groups - 1)));
    for (var group = 0; group < groups; group++) {
      for (var i = 0; i < cols * rows; i++) {
        var x = 18 + size * (group * (cols + 1) + i % cols);
        var y = 12 + size * Math.floor(i / cols);
        var fill = group * cols * rows + i < shaded ? '#60a5fa' : '#fff';
        inner += '<rect x="' + x + '" y="' + y + '" width="' + size + '" height="' + size +
          '" fill="' + fill + '" stroke="#334155"/>';
      }
    }
    return h.svgBox(inner, description, 240, 24 + size * rows);
  }

  function card(intro, formula, title, steps, tip) {
    return { intro: intro, formulaHtml: formula, exampleTitle: title, exampleSteps: steps.split('|'), tip: tip };
  }

  function level(title, lesson, entries) {
    return { title: title, lesson: lesson, entries: entries };
  }

  function unit(slug, title, icon, subtitle, names, guides, levels, boss) {
    var id = 'arith_u' + (units.length + 1);
    var mapped = levels.map(function (item, i) {
      var levelId = id + '_l' + (i + 1);
      var refs = item.entries.map(function (entry, j) {
        var key = levelId + '_s' + (j + 1);
        skills[key] = {
          title: entry[1],
          make: function (h) {
            var args = entry[2](h.int(key, 0, 119), h);
            var type = args.shift();
            return h[type].apply(null, [key].concat(args));
          }
        };
        return key;
      });
      return { id: levelId, title: item.title, icon: icon, skills: refs,
        khan: item.entries.map(function (entry) { return entry[0]; }).filter(Boolean),
        lesson: item.lesson };
    });
    mapped.push({ id: id + '_boss', title: 'BOSS ' + title, icon: '👑', isBoss: true, khan: [],
      skills: boss.entries.map(function (ref) { return mapped[ref[0] - 1].skills[ref[1] - 1]; }),
      lesson: boss.lesson });
    units.push({
      id: id, khan: slug, title: title, icon: icon, subtitle: subtitle,
      realm: { ascend: names[0], galaxy: names[1] },
      landmarks: [{ ico: '🏛️', text: names[2] }, { ico: '🗼', text: names[3] }],
      guidebook: guides.map(function (guide) { return { title: guide[0], body: guide[1] }; }),
      levels: mapped
    });
  }

  function expanded(n) {
    return String(n).split('').map(function (digit, i, digits) {
      return Number(digit) * Math.pow(10, digits.length - i - 1);
    }).filter(Boolean).join(' + ');
  }

  function chinese(n) {
    var digits = '零一二三四五六七八九';
    var places = ['', '十', '百', '千'];
    var result = '';
    var zero = false;
    for (var i = 3; i >= 0; i--) {
      var d = Math.floor(n / Math.pow(10, i)) % 10;
      if (d === 0) {
        zero = result !== '';
      } else {
        if (zero) result += '零';
        if (d !== 1 || i !== 1 || result) result += digits.charAt(d);
        result += places[i];
        zero = false;
      }
    }
    return result || '零';
  }

  function roman(n) {
    var values = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
    var symbols = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
    var result = '';
    values.forEach(function (value, i) {
      while (n >= value) {
        result += symbols[i];
        n -= value;
      }
    });
    return result;
  }

  function rounding(n, step) {
    var lower = Math.floor(n / step) * step;
    return lower + (n - lower >= step / 2 ? step : 0);
  }

  unit('xb3517320:arith-place-value', '数位', '🔢', '用十进制位值解释整数的读写、比较和舍入。',
    ['十进书岭', '位值星环', '百位台', '舍入桥'], [
      ['数位与计数单位', '从个位向左，每相邻一位的计数单位扩大到原来的 10 倍。同样的数字写在不同位置，表示的数量随之改变。'],
      ['交换计数单位', '10 个低一级的单位能换成 1 个高一级的单位。进位与退位都利用这个交换，数的大小始终相等。'],
      ['比较与舍入', '整数比较先看位数，再从最高位向右找第一处不同。舍入则比较原数到相邻两个整十、整百或整千数的距离。'],
      ['不同记数方式', '展开式写出每位的实际数量，中文数词读出单位并对中间空位补读零。罗马数字用符号组合表示数量，没有十进制中的占位零。']
    ], [
      level('数数与整十', card('连续计数每次加一，满十就换成一个十。数到 99 时，再加一个一会连续换两次单位。',
        '10 个一 = 1 个十，10 个十 = 1 个百。', '从 99 数到 102',
        '99 加 1，10 个一变成 1 个十。|这时一共有 10 个十，换成 1 个百，得到 100。|再加 1 两次，依次得到 101、102。', '101 中的 0 占住十位。'), [
        ['numbers-to-120', '找相邻的整数', function (n) {
          return num(n + '、□、' + (n + 2) + ' 是三个连续整数。求 □。', n + 1,
            '从前一个数往后数一步。', '每次加 1，从 ' + n + ' 得到 ' + (n + 1) + '，再得到 ' + (n + 2) + '。');
        }],
        ['groups-of-tens', '把整十数看成十的组数', function (n) {
          var k = 1 + n % 12;
          var object = ['铅笔', '木棒', '吸管'][Math.floor(n / 12) % 3];
          return num(k * 10 + ' 根' + object + '每 10 根扎一捆，能扎几捆？', k,
            '每捆对应一个十。', k * 10 + ' ÷ 10 = ' + k + '，所以有 ' + k + ' 个十。');
        }]
      ]),
      level('组成两位数', card('十位数字告诉我们有几个十，个位数字告诉我们剩几个一。把两处所表示的数量相加就能还原原数。',
        '两位数 = 十位数字 × 10 + 个位数字。', '拆开 74',
        '7 在十位，表示 70。|4 在个位，表示 4。|70 + 4 = 74，合起来仍是原数。', '十位上的 7 表示 70。'), [
        ['tens-and-ones', '从十和一组成整数', function (n) {
          var a = 1 + n % 9, b = Math.floor(n / 10) % 10;
          return num(a + ' 个十和 ' + b + ' 个一组成什么数？', 10 * a + b,
            '先把十的组数乘 10。', a + ' 个十是 ' + 10 * a + '，加上 ' + b + ' 得 ' + (10 * a + b) + '。');
        }],
        ['understanding-2-digit-numbers', '识别两位数的单位组成', function (n) {
          var a = 1 + n % 9, b = Math.floor(n / 10) % 10;
          return pick('哪一项写出了 ' + (10 * a + b) + ' 中每位的数量？', a + ' 个十和 ' + b + ' 个一',
            [a + ' 个一和 ' + b + ' 个百', (a + 1) + ' 个十和 ' + b + ' 个一'],
            '个位放在最右侧。', '把数拆成 ' + 10 * a + ' + ' + b + '，分别读出十和一的个数。');
        }]
      ]),
      level('比较两位数', card('一个十比最多九个一还多，所以十位不同就能直接决定大小。十位一样时，两数只差在个位。',
        '位数相同，从左向右比较。', '比较 69 和 72',
        '两个数都是两位数。|先比较十位，6 小于 7。|所以 69 ＜ 72。', '最高位已经分出大小时，后面的数字不会改变结果。'), [
        ['comparing_whole_numbers', '比较十位不同的两位数', function (n) {
          var a = 10 + n % 70, b = a + 10 + n % 3;
          return n % 2 ? compare(b + ' □ ' + a, b, a, '先看十位。', b + ' 的十位更大。') :
            compare(a + ' □ ' + b, a, b, '先看十位。', a + ' 的十位更小。');
        }],
        ['comparing-two-digit-numbers-1', '十位相同时比较个位', function (n) {
          var base = 10 * (1 + n % 9), a = n % 10, b = (a + 3) % 10;
          return compare((base + a) + ' □ ' + (base + b), base + a, base + b,
            '划去相同的十位，再比较。', '两边都有 ' + base / 10 + ' 个十，剩下比较 ' + a + ' 和 ' + b + '。');
        }]
      ]),
      level('百十个与比较', card('百位是第三个数位。组成三位数时，百、十、一分别按各自计数单位合起来。',
        '三位数 = 百位数字 × 100 + 十位数字 × 10 + 个位数字。', '读写四百零九',
        '四个百表示 400。|没有整十，十位用 0 占位。|加上九个一，写成 409。', '四百零九和四百九十的占位不同。'), [
        ['hundreds--tens--and-ones', '从三种计数单位组成数', function (n) {
          var a = 1 + n % 9, b = Math.floor(n / 9) % 10, c = (3 * n) % 10;
          return num(a + ' 个百、' + b + ' 个十、' + c + ' 个一合成多少？', a * 100 + b * 10 + c,
            '三种单位分别换算成数值再相加。', a * 100 + ' + ' + b * 10 + ' + ' + c + ' 就是合成的数。');
        }],
        ['writing-numbers-to-1000', '根据中文数词写三位数', function (n) {
          var a = 203 + 3 * n;
          return pick('「' + chinese(a) + '」写作哪个数？', a, [a + 10, a + 100],
            '按百、十、一个个确定数字。', '把数词中的单位都换算成数量，得到 ' + expanded(a) + ' = ' + a + '。');
        }],
        ['comparing-numbers-within-1000', '判断三个三位数的顺序', function (n) {
          var a = 101 + 5 * n;
          return ['sort', '把 ' + (a + 30) + '、' + a + '、' + (a + 2) + ' 从小到大排列。',
            [a, a + 2, a + 30], options('先找最高位上最早出现的差异。',
              '从 ' + a + ' 加 2 得到第二项，再加 28 得到第三项。')];
        }]
      ]),
      level('舍入到十或百', card('取近似值时，先找原数夹在哪两个相邻整十或整百数之间。到两端距离相等时按约定取较大的数。',
        '原数 ＜ 中点取左端，原数 ≥ 中点取右端。', '把 346 舍入到十位',
        '346 在 340 和 350 之间。|它超过中点 345。|因此取 350。', '舍入到百位时看十位，舍入到十位时看个位。'), [
        ['rounding-to-the-nearest-ten-or-hundred', '根据指定数位舍入', function (n) {
          var a = 221 + 5 * n, s = n % 2 ? 10 : 100;
          return num('把 ' + a + ' 四舍五入到' + (s === 10 ? '十' : '百') + '位。', rounding(a, s),
            '找出两边相邻的 ' + s + ' 的倍数。', '比较到两边的距离，按中点取右的规则得到 ' + rounding(a, s) + '。');
        }],
        ['rounding-to-the-nearest-10-or-100-on-the-number-line', '在数轴上取近似值', function (n, h) {
          var a = 10 * (1 + n), p = 1 + n % 9;
          return num('把图中标记的整数四舍五入到十位。', rounding(a + p, 10),
            '数标记到两端各有几格。', '点距左端 ' + p + ' 格，距右端 ' + (10 - p) + ' 格，按规则取 ' + rounding(a + p, 10) + '。',
            axis(h, 10, p, { 0: a, 10: a + 10 }, '数轴两端为相邻十的倍数，每格为一。'));
        }],
        ['rounding-challenge', '反推舍入前的边界', function (n, h) {
          var a = 100 * (1 + n);
          return num('图示 ' + (a - 100) + ' 到 ' + a + '。四舍五入到百位得到 ' + a + ' 的最小整数是多少？', a - 50,
            '找出两端正中间的刻度，判断这个点取哪端。', '中点在左端加 50 的位置，相等时取右端，所以最小是 ' + (a - 50) + '。',
            axis(h, 10, null, { 0: a - 100, 10: a }, '两端为相邻的整百数，中间等分为十格。'));
        }]
      ]),
      level('读数位模型', card('数位表把百、十、一分列，方块模型把这些单位画成不同大小的组。两种记录都要按单位转换后再加。',
        '一片百方块 = 10 条十方块 = 100 个小方块。', '读 2 片、3 条、4 个',
        '2 片百方块是 200。|3 条十方块是 30，4 个小方块是 4。|合起来是 234。', '一片、一条和一个代表的数量各不相同。'), [
        ['place-value-blocks-within-1000', '用方块读出三位数', function (n, h) {
          var a = 1 + n % 3, b = 1 + Math.floor(n / 3) % 5, c = 1 + Math.floor(n / 15) % 5;
          return num('每个方片代表 100，每条代表 10，每个小块代表 1。图中共有多少个一？',
            100 * a + 10 * b + c, '分三类数，再换成个数。', a + ' × 100 + ' + b + ' × 10 + ' + c + ' 得到总数。',
            blocks(h, a, b, c));
        }],
        ['place-value-tables-within-1000', '按数位表合成整数', function (n) {
          var a = 1 + n % 9, c = Math.floor(n / 9) % 10, b = n % 10;
          return num('读数位表。<table class="ratio-table"><tr><th>百位</th><th>十位</th><th>个位</th></tr><tr><td>' +
            a + '</td><td>' + b + '</td><td>' + c + '</td></tr></table>', 100 * a + 10 * b + c,
            '每列数字乘该列的计数单位。', a * 100 + ' + ' + b * 10 + ' + ' + c + ' 是表中的数。');
        }],
        ['place_value', '求某位所表示的值', function (n) {
          var a = 1 + n % 9, value = n % 2 ? 1000 : 100, b = 17 + n % 75;
          return num((a * value + b) + ' 的' + (value === 100 ? '百' : '千') + '位数字表示多少？', a * value,
            '先辨认单位，再数有几个这样的单位。', '该位数字是 ' + a + '，乘这一位的单位 ' + value + ' 得 ' + a * value + '。');
        }],
        ['place-value-blocks', '由方块辨认十位数字', function (n, h) {
          var a = 1 + n % 3, b = 1 + Math.floor(n / 3) % 6, c = Math.floor(n / 18) % 6;
          return num('图中方片代表百，长条代表十，小块代表一。这个数的十位数字是多少？', b,
            '十位只记录长条的条数。', '长条有 ' + b + ' 条，每条是一个十，所以十位写 ' + b + '。',
            blocks(h, a, b, c));
        }]
      ]),
      level('数字卡片排数', card('最高位摆一张卡片，影响比后面任何一个数位都大。逐位选最大可以得到最大数，选最小时先保证首位有效。',
        '最大数按数字降序排列，最小多位数的首位取最小非零数字。', '用 0、2、8 组成最小三位数',
        '百位不能是 0，取 2。|剩下 0 和 8，十位先放 0。|个位放 8，得到 208。', '用给定卡片时，每张只能用一次。'), [
        ['create-the-largest-number', '排出最大三位数', function (n) {
          var a = 1 + n % 4, b = 5 + n % 4, c = Math.floor(n / 4) % 10;
          var sorted = [a, b, c].sort(function (x, y) { return y - x; });
          return num('每张卡片用一次。用 ' + [a, b, c].join('、') + ' 组成最大的三位数。', Number(sorted.join('')),
            '百位先放最大的卡片。', '按降序放卡片 ' + sorted.join('、') + '，每位都尽量大。');
        }],
        ['creating-largest-or-smallest-number', '含零卡片排最小数', function (n) {
          var a = 1 + n % 5, b = 6 + Math.floor(n / 5) % 4;
          return num('用 ' + b + '、0、' + a + ' 各一次，组成最小的三位数。', 100 * a + b,
            '百位选最小的非零数字。', '百位放 ' + a + '，十位放 0，个位放剩下的 ' + b + '。');
        }]
      ]),
      level('乘除十与位值', card('乘 10 将每一位的计数单位换到高一级。整十数除以 10 则把每一位换回低一级。',
        '1 个百 × 10 = 1 个千，1 个百 ÷ 10 = 1 个十。', '用位值求 240 ÷ 10',
        '把 240 看成 2 个百和 4 个十。|除以 10 后变成 2 个十和 4 个一。|合成 24。', '向右换位的说法适用于这里的整十数，个位原有非零数字时结果可能是小数。'), [
        ['multiplying-by-10', '把整数扩大十倍', function (n) {
          var a = 23 + 7 * n;
          return num(a + ' × 10 = □。', 10 * a, '每一位的计数单位都变成原来的十倍。',
            '每个数字向高位移一位，个位补 0，得到 ' + 10 * a + '。');
        }],
        ['dividing-whole-numbers-by-10', '整十数除以十', function (n) {
          var a = 14 + 3 * n;
          return num(10 * a + ' ÷ 10 = □。', a, '想有多少组 10。', '把 ' + 10 * a + ' 的每个数位换到低一级，合成 ' + a + '。');
        }],
        ['multiplying-and-dividing-by-10', '辨认十倍关系', function (n) {
          var a = 45 + 11 * n;
          return pick('从 ' + a * 10 + ' 变为 ' + a + '，应做什么运算？', '除以 10', ['乘 10', '减 10'],
            '想前后两数的倍数关系。', a + ' × 10 = ' + a * 10 + '，逆向运算要除以 10。');
        }],
        ['understanding-place-value-1', '追踪某个数字的位值', function (n) {
          var a = 1 + n % 9, b = Math.floor(n / 9) % 10;
          return num((10 * a + b) + ' 乘 10 后，原十位上的 ' + a + ' 表示多少？', 100 * a,
            '原十位上的数字换到哪一位？', '乘 10 后它移到百位，表示 ' + a + ' 个百。');
        }]
      ]),
      level('展开式与数字', card('标准写法将数字放在相应数位。展开式把这种隐含的位值写成几个数的连加。',
        '5072 = 5000 + 70 + 2。', '把 3000 + 20 + 9 写成一个数',
        '千位写 3。|没有百，百位写 0，十位写 2。|个位写 9，得到 3029。', '展开式可以省去零项，标准形式需要保留中间的 0。'), [
        ['write-numbers-between-standard-and-expanded-form', '从展开式恢复标准形式', function (n) {
          var a = 4001 + n * 7;
          return pick('把 ' + expanded(a) + ' 写成标准形式。', a, [a + 100, a + 1000],
            '没有对应加数的数位写 0。', '把展开式的各项加起来，得到 ' + a + '。');
        }],
        ['numbers-in-expanded-form', '选择整数的展开式', function (n) {
          var a = 2906 + n * 13;
          return pick(a + ' 的展开式是哪一项？', expanded(a), [expanded(a + 20), expanded(a - 100)],
            '逐位写下每个数字真正表示的值。', a + ' 逐位拆开得到 ' + expanded(a) + '。');
        }]
      ]),
      level('整数的中文写法', card('中文数词把数字和它的计数单位连起来。夹在非零数位之间的一串零只读一个零，末尾的零不读。',
        '6050 读作六千零五十。', '读 7008',
        '7 在千位，读七千。|百位和十位都没有，合读一个零。|个位读八，连起来是七千零八。', '“零”提醒中间跳过了数位，仍须靠后面的单位判断位置。'), [
        ['write-numbers-between-standard-and-written-form', '选出数字的中文读法', function (n) {
          var a = 1001 + 5 * n;
          return pick('怎样读 ' + a + '？', chinese(a), [chinese(a + 1000), chinese(a + 10)],
            '看看千位与个位之间有没有空位。', '按位展开为 ' + expanded(a) + '，按单位连读为「' + chinese(a) + '」。');
        }],
        ['write-numbers-between-written-and-expanded-form', '按中文数词选展开式', function (n) {
          var a = 2002 + 4 * n;
          return pick('「' + chinese(a) + '」对应哪个展开式？', expanded(a), [expanded(a + 100), expanded(a + 10)],
            '遇到百、十等单位，把前面的数字乘以该单位。', '按词中的单位分组，实际数量相加写成 ' + expanded(a) + '。');
        }],
        ['numbers-in-written-form', '从数词辨别中间的零', function (n) {
          var a = 1000 * (1 + n % 9) + 1 + Math.floor(n / 9) % 9;
          return pick('「' + chinese(a) + '」对应哪个数？', a, [a + 10, a + 100],
            '读出千和一之后，用零补齐空位。', '这里没有百和十，因此中间两位都写 0，得 ' + a + '。');
        }]
      ]),
      level('重组与多位比较', card('把数重组成另一种计数单位后，总量不变。比较两个整数时，也可以先把它们写成相同的单位体系。',
        '10 个十可以换成 1 个百。', '比较 23 个十和 2 个百 4 个十',
        '23 个十可重组为 2 个百和 3 个十。|两边都有 2 个百。|3 个十 ＜ 4 个十，所以左边较小。', '比较数位时要先确认两个数字处在同一位。'), [
        ['regrouping-whole-numbers', '将多个十重组为百和十', function (n) {
          var a = 11 + n;
          return num(a + ' 个十尽量换成整百，剩下几个十？', a % 10,
            '每凑满 10 个十就换成 1 个百。', '换了 ' + Math.floor(a / 10) + ' 个百，剩 ' + a % 10 + ' 个十。');
        }],
        ['comparing-multi-digit-numbers', '从最高位比较大数', function (n) {
          var a = 30480 + 13 * n, b = a + (n % 2 ? 20 : -20);
          return compare(a + ' □ ' + b, a, b, '从万位开始逐位对照。', '相同的高位抵消，从第一处不同的数位可以决定大小。');
        }],
        ['comparing-multi-digit-numbers-pv-challenge', '先换单位再比较', function (n) {
          var a = 110 + n, b = 100 * a + (n % 2 ? 10 : -10);
          return compare(a + ' 个百 □ ' + b, 100 * a, b, '把百的组数换算成整数。', a + ' 个百等于 ' + 100 * a + '。');
        }],
        ['compare-multi-digit-numbers-word-problems', '比较两份实际计数', function (n) {
          var a = 67200 + 51 * n, b = a + (n % 2 ? 99 : -99);
          return pick('甲馆有 ' + a + ' 册，乙馆有 ' + b + ' 册。哪个馆藏书更多？', a > b ? '甲馆' : '乙馆',
            [a > b ? '乙馆' : '甲馆', '一样多'], '用相同数位对齐两个藏书量。', Math.max(a, b) + ' ＞ ' + Math.min(a, b) + '，较大的记录对应藏书更多的馆。');
        }]
      ]),
      level('整数近似值', card('近似数保留到哪一位，应由估计的精度决定。保留到千位时，相邻候选数相差 1000。',
        '两个相邻整千数的中点距两端各 500。', '把 18 650 舍入到千位',
        '相邻整千数是 18 000 和 19 000。|18 650 超过中点 18 500。|所以近似值是 19 000。', '先确认题目指定舍入的数位。'), [
        ['rounding_whole_numbers', '将整数舍入到千位', function (n) {
          var a = 7200 + 173 * n;
          return num('把 ' + a + ' 四舍五入到千位。', rounding(a, 1000),
            '看看最后三位合起来是否达到 500。', '最后三位是 ' + a % 1000 + '，按中点规则取 ' + rounding(a, 1000) + '。');
        }],
        ['rounding-whole-numbers-2', '求同一近似值的上界', function (n) {
          var a = 1000 * (10 + n);
          return num('四舍五入到千位得到 ' + a + ' 的最大整数是多少？', a + 499,
            '找出上方那个会进到下一个千位的中点。', (a + 500) + ' 已进到下一个千位，所以最大可取 ' + (a + 499) + '。');
        }],
        ['round-whole-numbers-word-problems', '把观众数量估到万位', function (n) {
          var a = 64000 + 739 * n;
          return num('演出季共售票 ' + a + ' 张。按四舍五入估到万位，约有多少张？', rounding(a, 10000),
            '比较两个相邻整万数，找它们的中点。', '千位数字是 ' + Math.floor(a / 1000) % 10 + '，据此舍入到 ' + rounding(a, 10000) + ' 张。');
        }]
      ]),
      level('读写罗马数字', card('罗马数字以 I、V、X、L、C、D、M 表示 1、5、10、50、100、500、1000。按从大到小相加的规则组合，还用 IV、IX、XL、XC、CD、CM 表示固定的减法组合。',
        'M + CM + XL + IV 对应 1000 + 900 + 40 + 4。', '读 MCMXLIV',
        'M 是 1000，CM 是 900。|XL 是 40，IV 是 4。|把四部分相加，得到 1944。', '只有规定的减法组合可用，例如 49 写 XLIX。'), [
        ['convert-roman-numerals', '把罗马数字译成整数', function (n) {
          var a = 44 + 33 * n;
          var parts = expanded(a).split(' + ').map(function (value) {
            return roman(Number(value)) + ' 表示 ' + value;
          });
          return num('罗马数字 ' + roman(a) + ' 表示多少？', a,
            '先把能组成固定减法的相邻符号合成一组。',
            '从左到右分组，' + parts.join('，') + '。各组相加得到 ' + expanded(a) + ' = ' + a + '。');
        }],
        [null, '把整数写成罗马数字', function (n) {
          var a = 39 + 31 * n;
          return pick(a + ' 用罗马数字怎么写？', roman(a), [roman(a + 1), roman(a + 10)],
            '将数按位拆开，对 4 和 9 的位值用规定的减法组合。', '分别写出 ' + expanded(a) + ' 的符号，再依位值顺序合成 ' + roman(a) + '。');
        }]
      ])
    ], level('数位总复习', card('看清所问的是数字、位值还是近似值。分解和重组用来检查计算，舍入用来说明估计精度。',
      '一个整数等于各位所表示的数量之和。', '用 3、0、6 排数再舍入',
      '最大的三位数是 630。|最小的三位数是 306。|舍入到百位，依次是 600 和 300。', '排最小数时先处理首位的 0。'),
    [[2, 1], [5, 2], [7, 2], [9, 2], [10, 1], [12, 1]]));

  function blocks(h, hundreds, tens, ones) {
    var inner = '';
    var i;
    for (i = 0; i < hundreds; i++) {
      inner += '<rect x="' + (12 + 28 * i) + '" y="18" width="24" height="24" fill="#93c5fd" stroke="#1e3a8a"/>';
    }
    for (i = 0; i < tens; i++) {
      inner += '<rect x="' + (105 + 8 * i) + '" y="18" width="5" height="24" fill="#fbbf24" stroke="#854d0e"/>';
    }
    for (i = 0; i < ones; i++) {
      inner += '<rect x="' + (168 + 7 * i) + '" y="30" width="5" height="5" fill="#86efac" stroke="#166534"/>';
    }
    return h.svgBox(inner, '位值方块示意。' + hundreds + ' 个方片、' + tens + ' 条长条和 ' + ones + ' 个小方块。', 240, 60);
  }

  function jump(h, start, end) {
    var labels = { 0: Math.min(start, end), 10: Math.max(start, end) };
    var inner = '<path d="M24 48Q114 4 204 48" fill="none" stroke="#2563eb" stroke-width="2"/>';
    inner += start < end ? '<path d="M193 45l11 3l-3 -10" fill="none" stroke="#2563eb"/>' :
      '<path d="M35 45l-11 3l3 -10" fill="none" stroke="#2563eb"/>';
    return axis(h, 10, null, labels, '数轴箭头从 ' + start + ' 指向 ' + end + '。')
      .replace('</svg>', inner + '</svg>');
  }

  unit('addition-subtraction', '加法和减法', '➕', '用组成关系、位值和数轴串起整数加减法。',
    ['进退书台', '加减星桥', '凑整岸', '进位塔'], [
      ['部分与整体', '已知两部分就用加法求整体。已知整体和一部分，用减法求其余部分。'],
      ['进位和退位', '相同数位才能直接相加减。够十就把十个低位单位换成一个高位单位，不够减则反向兑换。'],
      ['凑整与补偿', '把一个加数拆开，先用一部分凑到整十、整百，再加余下部分。也可以先加一个较大的整数，再减去多加的量。'],
      ['数轴与未知量', '加正数往右走，减正数往左走。缺少起点、终点或变化量时，可用相反方向验证结果。']
    ], [
      level('十以内的分合', card('加法把两部分合成整体，减法由整体去掉一部分。相同的一组量可写成不同的等式。',
        '部分 + 部分 = 整体，整体 − 部分 = 另一部分。', '用 3、2、5 写等式',
        '把 3 和 2 合起来得 5。|从 5 取走 2 剩 3。|从 5 取走 3 剩 2。', '减法中整体在前。'), [
        ['addition_1', '五以内合并', function (n) {
          var a = 1 + n % 4, b = 1 + Math.floor(n / 4) % (5 - a);
          var item = ['枚纽扣', '颗珠子', '颗糖', '片纸叶'][Math.floor(n / 20) % 4];
          return num('桌上有 ' + a + item + '，又放上 ' + b + item + '。共有几个？', a + b,
            '从原有数量接着数。', '把两堆合起来算 ' + a + ' + ' + b + ' = ' + (a + b) + '。');
        }],
        ['subtraction_1', '五以内取走', function (n) {
          var a = 2 + n % 4, b = 1 + Math.floor(n / 4) % a;
          var item = ['块积木', '个瓶盖', '枚棋子', '个纸团'][Math.floor(n / 20) % 4];
          return num('原来有 ' + a + item + '，取走 ' + b + ' 个，还剩几个？', a - b,
            '从原来的总数向后数。', '取走 ' + b + ' 个，相当于从 ' + a + ' 减去 ' + b + '，剩 ' + (a - b) + '。');
        }],
        ['put-together', '求十以内的整体', function (n) {
          var a = 2 + n % 7, b = 1 + Math.floor(n / 7) % (10 - a);
          return num('盒中有 ' + a + ' 颗红珠和 ' + b + ' 颗蓝珠。一共有几颗珠？', a + b,
            '红珠和蓝珠是整体的两部分。', '合并两部分，算 ' + a + ' + ' + b + ' = ' + (a + b) + ' 颗。');
        }],
        ['take-apart', '求十以内的缺少部分', function (n) {
          var a = 4 + n % 7, b = 1 + Math.floor(n / 7) % (a - 1);
          return num(a + ' 枚棋子中有 ' + b + ' 枚白棋，其余是黑棋。黑棋有几枚？', a - b,
            '从所有棋子中去掉白棋。', '用整体 ' + a + ' 减已知部分 ' + b + '，得 ' + (a - b) + '。');
        }]
      ]),
      level('逆运算与凑十', card('凑十是在求一个缺少的部分。因为加法与减法互逆，知道一部分就能从 10 中减去它。',
        '若 a + b = 10，则 b = 10 − a。', '7 还差几个到 10',
        '把 10 看作整体。|已知其中一部分是 7。|10 − 7 = 3，核对 7 + 3 = 10。', '缺少部分与整体的单位应相同。'), [
        ['relate-addition-and-subtraction', '由加法推导减法', function (n) {
          var a = 2 + n % 8, b = 1 + Math.floor(n / 8) % 9;
          return num('已知 ' + a + ' + ' + b + ' = ' + (a + b) + '，求 ' + (a + b) + ' − ' + a + '。', b,
            '从和里减去一个加数。', '整体减掉 ' + a + ' 这一部分，余下另一个加数 ' + b + '。');
        }],
        ['making-ten', '十格框补满', function (n, h) {
          var a = 1 + n % 9, item = ['贴纸', '棋子', '筹码'][Math.floor(n / 9) % 3];
          return num('框里蓝格已放上' + item + '，每个空格再放一个。还要放几个才能凑满 10 个？', 10 - a,
            '数出已经占用的格子，再看剩余空格。', '有 ' + a + ' 格已占用，剩 10 − ' + a + ' = ' + (10 - a) + ' 格。',
            grid(h, 5, 2, a, '十格框已有 ' + a + ' 格填色。'));
        }],
        ['making-ten-2', '选出和为十的一对数', function (n) {
          var a = 1 + n % 8, b = 1 + Math.floor(n / 8) % 8;
          return pick('若 ' + a + ' + □ = 10，' + b + ' + △ = 10，哪组数按顺序填入 □、△？',
            (10 - a) + '、' + (10 - b),
            [(9 - a) + '、' + (10 - b), (10 - a) + '、' + (11 - b)],
            '分别用 10 减去每个已知加数。',
            '两组分别还差 10 − ' + a + ' = ' + (10 - a) + ' 和 10 − ' + b + ' = ' + (10 - b) + '。');
        }]
      ]),
      level('看图加与减', card('十格框把数量组织成十和余下的一。看图相加可以把格子移到前一个框，看图减法可以先去掉框外的部分。',
        '进位时，10 个一合成 1 个十。', '用十格框算 8 + 5',
        '第一个框空 2 格。|把 5 个中的 2 个移过去，凑满 10。|第二个框还剩 3 个，共 13 个。', '移动填色格只改变位置，总格数保持不变。'), [
        ['add-within-20-visually', '数两框的填色格', function (n, h) {
          var a = 11 + n % 10, item = ['实心格', '蓝格', '填色格'][Math.floor(n / 10) % 3];
          return num('两框合起来有几个' + item + '？', a, '先数满框，再数不满的框。',
            '左框 10 格，右框 ' + (a - 10) + ' 格，共 ' + a + ' 格。', grid(h, 5, 2, a, '两个相邻十格框。', 2));
        }],
        ['repeated-addition', '把方阵读成连加', function (n, h) {
          var a = 2 + n % 5, b = 2 + Math.floor(n / 5) % 4;
          return num('图中每行 ' + a + ' 格。把各行格数相加，共多少格？', a * b,
            '先数图中有几行。', '图有 ' + b + ' 行，每行 ' + a + ' 格，算 ' +
            Array(b + 1).join(a + ' + ').slice(0, -3) + ' = ' + a * b + '。', grid(h, a, b, a * b, '每行格数相同的方阵。'));
        }],
        ['subtract-within-20-visually', '看十格框先减零头', function (n, h) {
          var a = 11 + n % 9, b = 1 + Math.floor(n / 9) % 9;
          return num('从图中已有的蓝格里去掉 ' + b + ' 格，还剩几格？', a - b,
            '先从右边框去掉，必要时接着从左框去掉。', '图中共有 10 + ' + (a - 10) + ' = ' + a + ' 格，减去 ' + b + ' 得 ' + (a - b) + '。',
            grid(h, 5, 2, a, '一个填满的十格框和一个部分填色的十格框。', 2));
        }]
      ]),
      level('二十以内进退位', card('跨 10 时，可以把加数或减数拆成两部分。第一部分让计算刚好落在 10，第二部分再决定超出或不足的数量。',
        '13 − 6 = 13 − 3 − 3。', '算 9 + 7',
        '9 到 10 还差 1。|把 7 拆成 1 和 6，先加 1。|再加 6，得到 16。', '拆出第一部分后，要保留另一部分。'), [
        ['addition_2', '二十以内进位加', function (n) {
          var a = 3 + n % 7, b = 11 - a + Math.floor(n / 7) % (a - 1);
          return num(a + ' + ' + b + ' = □。', a + b, '先算第一个加数离 10 差多少。',
            '从 ' + b + ' 中拆出 ' + (10 - a) + ' 凑成 10，再加 ' + (a + b - 10) + '，得 ' + (a + b) + '。');
        }],
        ['subtraction_2', '二十以内退位减', function (n) {
          var a = 11 + n % 8, b = a - 9 + Math.floor(n / 8) % (19 - a);
          return num(a + ' − ' + b + ' = □。', a - b, '先减去超过 10 的部分。',
            '先减 ' + (a - 10) + ' 到 10，再减 ' + (b - a + 10) + '，剩 ' + (a - b) + '。');
        }],
        ['missing-number-within-20--add-and-subtract-', '补加数或减数', function (n) {
          var a = 11 + n % 10, b = 2 + Math.floor(n / 10) % 9;
          var prompt = n % 2 ? '□ + ' + b + ' = ' + a : a + ' − □ = ' + b;
          return num(prompt, a - b, '找出整体和已知部分。', '整体 ' + a + ' 减已知部分 ' + b + ' 等于未知部分 ' + (a - b) + '。');
        }]
      ]),
      level('读懂二十内应用题', card('应用题可先标记起始量、变化量和结果。求什么量决定做加法还是减法。',
        '初始量 + 增加量 = 最后量。', '倒推原有的数量',
        '又添 5 支后有 17 支，17 是最后量。|从 17 去掉后来添的 5 支。|17 − 5 = 12，原来有 12 支。', '遇到“又添”时也可能要倒推初始量。'), [
        ['addition-and-subtraction-word-problems-within-20--level-1', '求增加后的总数', function (n) {
          var a = 4 + n % 9, b = 1 + Math.floor(n / 9) % 8;
          return num('原有 ' + a + ' 盆花，搬入 ' + b + ' 盆。现有几盆？', a + b,
            '把原有的和搬入的合并。', '现有量 = ' + a + ' + ' + b + ' = ' + (a + b) + ' 盆。');
        }],
        ['addition-and-subtraction-word-problems-within-20--level-2', '倒推初始数量', function (n) {
          var a = 11 + n % 10, b = 1 + Math.floor(n / 10) % 9;
          return num('进来 ' + b + ' 人后，展室有 ' + a + ' 人。原先有几人？', a - b,
            '从最后的人数逆向退回。', '去掉后来进来的 ' + b + ' 人，剩 ' + a + ' − ' + b + ' = ' + (a - b) + ' 人。');
        }],
        ['addition-and-subtraction-word-problems-within-20--level-3', '比较两组的数量差', function (n) {
          var a = 12 + n % 9, b = 3 + Math.floor(n / 9) % 8;
          return num('甲组拼了 ' + a + ' 块拼图，乙组拼了 ' + b + ' 块。甲比乙多几块？', a - b,
            '一块对一块地配对，看甲剩多少。', '甲先配出 ' + b + ' 块，余下 ' + a + ' − ' + b + ' = ' + (a - b) + ' 块。');
        }],
        ['addition-and-subtraction-word-problems-within-20--level-4', '由差寻找较大的量', function (n) {
          var a = 5 + n % 8, b = 2 + Math.floor(n / 8) % 7;
          return num('小林比小周少 ' + b + ' 张卡，小林有 ' + a + ' 张。小周有几张？', a + b,
            '先确定谁的卡片更多。', '给小林的 ' + a + ' 张加上差额 ' + b + ' 张，就得到小周的 ' + (a + b) + ' 张。');
        }]
      ]),
      level('拆开两位数加法', card('求几个两位数的和，可以把十和一分别归类。遇到个位合起来超过 9，需要把满十的部分换到十位。',
        '(十 + 一) + (十 + 一) = 合计的十 + 合计的一。', '算 27 + 35',
        '整十部分是 20 + 30 = 50。|个位是 7 + 5 = 12。|50 + 12 = 62。', '个位和可以超过 9，合计后要重组。'), [
        ['add-within-100--level-2', '合计四个两位数', function (n) {
          var a = 10 + n % 12, b = 10 + Math.floor(n / 12), c = 30 - a;
          return num(a + ' + ' + b + ' + ' + c + ' + 18 = □。', 48 + b,
            '先找可以凑成整十的两个数。', a + ' + ' + c + ' = 30，' + b + ' + 18 = ' + (b + 18) + '，两部分合成 ' + (48 + b) + '。');
        }],
        ['breaking-apart-two-digit-addition-problems', '选按位拆分的式子', function (n) {
          var a = 23 + n % 15, b = 24 + Math.floor(n / 15);
          var t = a - a % 10 + b - b % 10, u = a % 10 + b % 10;
          return pick('按十位与个位拆开后，' + a + ' + ' + b + ' 应算成哪一项？', t + ' + ' + u,
            [(t + 10) + ' + ' + u, t + ' + ' + (u + 1)], '分别求两数整十部分的和与个位的和。',
            '整十部分相加得 ' + t + '，个位部分相加得 ' + u + '，把这两个结果合起来。');
        }],
        ['regroup-two-digit-plus-one-digit', '两位数加一位数进位', function (n) {
          var a = 24 + n % 54, b = 10 - a % 10;
          if (b === 10) { a += 1; b = 9; }
          return num(a + ' + ' + b + ' = □。', a + b, '看看个位恰好能不能凑满 10。',
            '个位 ' + a % 10 + ' 加 ' + b + ' 得 10，再和原来的 ' + (a - a % 10) + ' 合成 ' + (a + b) + '。');
        }]
      ]),
      level('两位数退位与数轴', card('个位不够减时，把一个十换成十个一。数轴上则可先退到整十，再继续退剩下的距离。',
        '42 − 7 = 42 − 2 − 5。', '用退位算 52 − 8',
        '52 = 4 个十 + 12 个一。|12 个一去掉 8 个一剩 4 个一。|还有 4 个十，合起来是 44。', '换出一个十后，十的个数少 1。'), [
        ['subtraction_3', '用位值方块减两位数', function (n, h) {
          var a = 30 + n % 20, b = 11 + Math.floor(n / 20);
          return num('图表示起始数量。从中拿走 ' + b + ' 个一，剩多少个一？', a - b,
            '每条是 10，每块是 1，必要时把长条换成小块。', '先算出图中的 ' + a + '，去掉 ' + b + '，得 ' + (a - b) + '。',
            blocks(h, 0, Math.floor(a / 10), a % 10));
        }],
        ['subtract-within-100-level-2', '读取向左跳的步长', function (n, h) {
          var start = 52 + n % 43, end = start - 11 - n % 17;
          return num('从右端走到左端，共向左跳了多少个单位？', start - end,
            '两端的差就是跳过的距离。', '从 ' + start + ' 减到 ' + end + '，少了 ' + (start - end) + '。',
            jump(h, start, end));
        }],
        ['regroup-two-dig-minus-one-dig', '两位数减一位数退位', function (n) {
          var a = 10 * (2 + n % 7) + Math.floor(n / 7) % 7, b = a % 10 + 2;
          return num(a + ' − ' + b + ' = □。', a - b, '从十位换出 1 个十给个位。',
            '把 ' + a + ' 写成 ' + (a - a % 10 - 10) + ' + ' + (a % 10 + 10) + '，后者减 ' + b + ' 得 8，最后合成 ' + (a - b) + '。');
        }]
      ]),
      level('凑整与补偿', card('加数接近整十或整百时，可以先按较整齐的数算。用了补偿法之后，要把多算的一点扣回去。',
        'a + (100 − k) = a + 100 − k。', '算 38 + 49',
        '49 比 50 少 1。|先算 38 + 50 = 88。|扣掉多加的 1，得到 87。', '若先少加了，最后应把少加的补回来。'), [
        ['making-100', '补到一百', function (n) {
          var a = 36 + n % 54;
          return num(a + ' 再加多少等于 100？', 100 - a, '先补到下一个整十，再补到整百。',
            '缺的数是 100 − ' + a + ' = ' + (100 - a) + '，加回去正好是 100。');
        }],
        ['making-100-level-2', '拆出凑成一百的部分', function (n) {
          var a = 77 + n % 20, b = 100 - a + 2 + Math.floor(n / 20);
          return num(a + ' + ' + b + ' 先凑 100。第二个加数还剩多少？', a + b - 100,
            '先求第一个加数离 100 的差。', '用去 ' + (100 - a) + '，所以还剩 ' + b + ' − ' + (100 - a) + ' = ' + (a + b - 100) + '。');
        }],
        ['select-strategies-for-adding-within-100', '辨认补偿算式', function (n) {
          var a = 20 + n % 30, b = 1 + Math.floor(n / 30);
          return pick('先加 40 再补偿，怎样计算 ' + a + ' + ' + (40 - b) + '？',
            a + ' + 40 − ' + b, [a + ' + 40 + ' + b, a + ' − 40 + ' + b],
            '先算一算直接加 40 会多加多少。', '原加数比 40 少 ' + b + '，所以加 40 后应减 ' + b + '。');
        }],
        ['add-sub-within-100-w-num-line', '用数轴辨认加法', function (n, h) {
          var a = 22 + n % 38, b = 10 + n % 21;
          return num('在数轴上，从左端走到右端，相当于加了多少？', b,
            '从右端的读数减去左端读数。', (a + b) + ' − ' + a + ' = ' + b + '，向右跳对应正的增加量。',
            jump(h, a, a + b));
        }]
      ]),
      level('位值加法与移动', card('相同单位的量可以直接合计。方块图按十和一摆数量，数轴则把每次增加或减少记录为位移。',
        '末值 = 起点 + 向右的步长 − 向左的步长。', '从 34 向右 20 再向左 7',
        '34 向右 20 到 54。|54 向左 7 到 47。|结果比起点多 13。', '判断箭头方向时看箭头尖端。'), [
        ['addition_3', '位值方块加两位数', function (n, h) {
          var a = 20 + n % 30, b = 12 + Math.floor(n / 30) % 9;
          return num('图中长条是十，小块是一。再加 ' + b + ' 个一，总共有多少个一？', a + b,
            '先把图中的十和一换算为总数。', '图中有 ' + a + ' 个一，合计 ' + a + ' + ' + b + ' = ' + (a + b) + '。',
            blocks(h, 0, Math.floor(a / 10), a % 10));
        }],
        ['adding-and-subtracting-on-the-number-line-word-problems', '按数轴读出下降量', function (n, h) {
          var a = 45 + n % 45, b = 10 + Math.floor(n / 5) % 20;
          return num('图表示水位下降前后的刻度，数字单位为厘米。水位下降了多少厘米？', b,
            '先确定下降前是在刻度较大的那端。', '水位从 ' + a + ' 降到 ' + (a - b) + '，差 ' + b + ' 厘米。',
            jump(h, a, a - b));
        }]
      ]),
      level('百以内应用题', card('求总量时先划清有哪些部分。多步题沿着事情发生的顺序记录每次变化，或把方向相同的变化合起来。',
        '连续减少：原量 − 第一次减少量 − 第二次减少量。', '书架借走两批书',
        '原有 82 本，借走 26 本后还有 56 本。|再借走 18 本，算 56 − 18。|结果是 38 本。', '如果问一共借走多少，应计算两批借出的和。'), [
        ['addition-and-subtraction-word-problems-within-100--level-1', '由两部分求总量', function (n) {
          var a = 23 + n % 30, b = 12 + Math.floor(n / 6) % 25;
          return num('上午收了 ' + a + ' 份问卷，下午收了 ' + b + ' 份。全天共收几份？', a + b,
            '上午和下午各是一部分。', '求全天总量要把两部分相加，得 ' + (a + b) + ' 份。');
        }],
        ['addition-and-subtraction-word-problems-within-100--level-2', '求尚缺数量', function (n) {
          var a = 64 + n % 36, b = 29 + Math.floor(n / 6) % 18;
          return num('活动要 ' + a + ' 张坐垫，已摆好 ' + b + ' 张。还缺几张？', a - b,
            '用所需总量扣掉已摆好的部分。', '差额是 ' + a + ' − ' + b + ' = ' + (a - b) + ' 张。');
        }],
        ['addition-and-subtraction-word-problems-within-100--level-3', '两次增加', function (n) {
          var a = 20 + n % 26, b = 11 + Math.floor(n / 7) % 23;
          return num('工坊有 ' + a + ' 个纸袋，先做 ' + b + ' 个，又做 9 个。现在有几个？', a + b + 9,
            '两次制作都让数量增加。', '先有 ' + (a + b) + ' 个，再加 9，得 ' + (a + b + 9) + ' 个。');
        }],
        ['addition-and-subtraction-word-problems-within-100--level-4', '两次减少', function (n) {
          var a = 72 + n % 28, b = 13 + Math.floor(n / 6) % 24;
          return num('有 ' + a + ' 张门票，先领走 ' + b + ' 张，再领走 17 张。剩几张？', a - b - 17,
            '每批领走都从当前余量中减。', '领走第一批后剩 ' + (a - b) + ' 张，再减 17，剩 ' + (a - b - 17) + ' 张。');
        }]
      ]),
      level('千以内按位相加', card('竖式把百、十、一分列，只在同单位之间相加。低位满十时，把一个高一级单位计入下一列。',
        '十位凑满 10 个十，应向百位进 1。', '算 364 + 258',
        '个位 4 + 8 = 12，写 2，向十位进 1。|十位 6 + 5 + 1 = 12，写 2，向百位进 1。|百位 3 + 2 + 1 = 6，得 622。', '计算高位时检查有没有低位进来的 1。'), [
        ['add-within-1000--level-1', '不进位加整十整百', function (n) {
          var a = 100 * (1 + n % 4) + 10 * (n % 4);
          var b = 110 + 10 * (Math.floor(n / 4) % 5);
          return num(a + ' + ' + b + ' = □。', a + b, '百和十分头计算，两列都够直接相加。',
            '百位合计 ' + (Math.floor(a / 100) + 1) + ' 个百，十位合计 ' + ((a % 100 + b % 100) / 10) + ' 个十，组成 ' + (a + b) + '。');
        }],
        ['add-within-1000--level-2', '用方块重组并相加', function (n, h) {
          var a = 100 * (1 + n % 3) + 30 + n % 10, b = 170 + Math.floor(n / 3) % 10;
          return num('百片、十条、个位小块组成图中的数。把 ' + b + ' 加到这个数上。', a + b,
            '同种方块合并，满十就换单位。', '先读得 ' + a + '。相加时至少有 3 + 7 个十，换出 1 个百后，合计为 ' + (a + b) + '。',
            blocks(h, Math.floor(a / 100), 3, a % 10));
        }]
      ]),
      level('千以内按位相减', card('相同数位相减时，单位一样才有可比性。遇到低位不够用，可把一份高位单位换成十份低位单位。',
        '1 个百 = 10 个十，1 个十 = 10 个一。', '算 431 − 162',
        '个位向十位换一个十，11 − 2 = 9。|十位只剩 2，向百位换一个百，12 − 6 = 6。|百位剩 3，3 − 1 = 2，结果 269。', '连续退位时，后续要用已经改变的数位。'), [
        ['subtract-within-1000--level-1', '不退位减整十整百', function (n) {
          var a = 100 * (4 + n % 6) + 10 * (5 + Math.floor(n / 6) % 5);
          var b = 110 + 10 * (n % 5);
          return num(a + ' − ' + b + ' = □。', a - b,
            '先看十位与百位，各自都够减。', '百位减 1 个百，十位减 ' + b % 100 / 10 + ' 个十，重写为 ' + (a - b) + '。');
        }],
        ['subtract-within-1000--level-2', '用位值方块理解退百', function (n, h) {
          var a = 200 + 100 * (n % 2) + 10 * (1 + n % 4) + Math.floor(n / 4) % 10;
          var b = 150 + n % 10;
          return num('读图中位值方块表示的数，再减 ' + b + '。', a - b,
            '十条不够时拆一片百方块，个位不够时再拆一条。', '图示数是 ' + a + '，换单位保持总量，再按位减 ' + b + '，得到 ' + (a - b) + '。',
            blocks(h, Math.floor(a / 100), Math.floor(a % 100 / 10), a % 10));
        }]
      ]),
      level('千以内巧算', card('拆数、凑整和数轴描述的是同一套数的分合。选择方便的中途点，能把一个复杂算式变成几步简单心算。',
        'a + b = (a + k) + (b − k)。', '算 397 + 286',
        '从 286 中取 3 给 397，使它达到 400。|第二个加数还剩 283。|400 + 283 = 683。', '若把一部分转给另一个加数，原来那边要扣掉同一部分。'), [
        ['break-apart-three-dig-add', '拆开三位数再加', function (n) {
          var a = 243 + n, b = 210 + n % 9;
          return num(a + ' + ' + b + ' = □。', a + b, '分次加第二个数的百、十和一。',
            a + ' 先加 200 得 ' + (a + 200) + '，再加 10 和 ' + b % 10 + '，结果 ' + (a + b) + '。');
        }],
        ['making-100-and-1000', '凑百或凑千', function (n) {
          var target = n % 2 ? 1000 : 100, gap = 1 + n % 39;
          return num('从 ' + (target - gap) + ' 到 ' + target + ' 还差多少？', gap,
            '把原数补到题目指定的整百或整千。', '比较目标与起点，' + target + ' − ' + (target - gap) + ' = ' + gap + '。');
        }],
        ['adding-and-subtracting-within-1000-using-a-number-line', '在大数数轴上看位移', function (n, h) {
          var a = 306 + 3 * n, b = 100 + 10 * (n % 8);
          return num('图中箭头的起点向左移动了多少个单位？', b,
            '用较大的刻度减较小的刻度。', '箭头自 ' + a + ' 向左到 ' + (a - b) + '，经过 ' + b + ' 个单位。',
            jump(h, a, a - b));
        }],
        ['select-strategies-for-adding-within-1000', '识别三位数的凑整策略', function (n) {
          var a = 151 + n, b = 1 + n % 8;
          return pick('先加 500，再怎样调整才能算出 ' + a + ' + ' + (500 - b) + '？', '减 ' + b,
            ['加 ' + b, '少加一个整十'], '实际加数比 500 小多少？',
            (500 - b) + ' 比 500 少 ' + b + '，先加 500 就多算了 ' + b + '，应把它减掉。');
        }]
      ]),
      level('加减填空', card('先辨认未知量在等式里的角色。若未知的是一部分，用整体减去已知部分即可求出。',
        '□ + b = c 时，□ = c − b。', '补全 □ + 350 = 600',
        '600 是整体，350 是已知部分。|用 600 − 350 得 250。|把 250 代回，250 + 350 = 600。', '减法的未知数也可能在被减数的位置。'), [
        ['find-the-missing-number-add-sub-within-100', '补足百以内的未知量', function (n) {
          var a = 29 + n % 55, b = 13 + Math.floor(n / 7) % 15;
          return num('□ + ' + a + ' = ' + (a + b) + '。', b, '从和中减去已知加数。',
            (a + b) + ' − ' + a + ' = ' + b + '，相加能验算。');
        }],
        ['find-the-missing-number--addition-and-subtraction-within-1000-', '在加减式中倒求未知量', function (n) {
          var a = 210 + 3 * n, b = 114 + n;
          if (n % 2) return num('□ − ' + b + ' = ' + a + '。', a + b,
            '把拿走的量放回剩下的量中。', '差和减数相加，' + a + ' + ' + b + ' = ' + (a + b) + '。');
          return num('□ + ' + b + ' = ' + (a + b) + '。', a,
            '用合计减去已知部分。', (a + b) + ' − ' + b + ' = ' + a + '；和减一个加数，得到另一个。');
        }]
      ])
    ], level('加减总复习', card('先确定整体与部分，再按数值特点选择按位、凑整或数轴。算完用逆运算检查未知量的位置。',
      '被减数 = 差 + 减数。', '库房还剩多少',
      '原有 483 盒，先搬出 198 盒。|先减 200 再补 2，剩 285 盒。|再搬出 35 盒，剩 250 盒。', '先多减的量应加回来。'),
    [[4, 1], [5, 4], [7, 3], [9, 1], [12, 2], [14, 2]]));

  function timesTable(slug, k, hint, reasoning) {
    return [slug, k + ' 的乘法口诀', function (n) {
      var a = 1 + n % 9;
      var item = ['枚棋子', '颗珠子', '张卡片', '块积木'][Math.floor(n / 9) % 4];
      return num('每组 ' + k + item + '，' + a + ' 组一共多少？', k * a, hint,
        reasoning(a) + ' 因此 ' + k + ' × ' + a + ' = ' + k * a + '。');
    }];
  }

  function divideTable(slug, k, hint, reasoning) {
    return [slug, '除以 ' + k, function (n) {
      var a = 1 + n % 10;
      var item = ['枚棋子', '块积木', '张卡片', '颗珠子'][Math.floor(n / 10) % 4];
      return num(k * a + item + '，每组放 ' + k + ' 个，分成多少组？', a, hint,
        reasoning(a) + ' 因为 ' + k + ' × ' + a + ' = ' + k * a + '，所以商是 ' + a + '。');
    }];
  }

  function remainderChoice(a, b, hint, story) {
    var q = Math.floor(a / b), r = a % b;
    function label(quotient, rest) { return '商 ' + quotient + '，余数 ' + rest; }
    return pick((story || a + ' ÷ ' + b + '。') + ' 选择正确的商和余数。',
      label(q, r), [label(q - 1, r + b), label(q, r - 1)], hint,
      b + ' × ' + q + ' = ' + b * q + '，从 ' + a + ' 减去这个最大整倍数得到 ' + r +
      '。余数小于 ' + b + '。');
  }

  unit('multiply-divide', '乘法和除法', '✖️', '从等量分组到位值拆分，理解乘法、整除和余数怎样互相检验。',
    ['乘除书城', '倍数星港', '方阵坪', '余数关'], [
      ['等量分组', '乘法把相同大小的组累加起来。方阵既可以按行数，也可以按列数，因此行数和列数交换后总量相同。'],
      ['分配律和位值', '乘一个和等于把两部分分别乘，再合在一起。位值拆分、面积模型和乘法竖式是这条规律的不同记录。'],
      ['乘除互逆', '已知总量与每组量，可求组数。已知总量与组数，可求每组量，两种除法都能用乘法验算。'],
      ['余数和占位', '带余数时，被除数等于除数乘商再加余数。竖式中间某位分不到一个对应单位，商的该位用 0 占位。']
    ], [
      level('乘法表示等量分组', card('当每组数量相等，可以用乘法代替反复相加。方阵的一行或数轴的一跳都可以代表一组。',
        '总数 = 组数 × 每组量。', '四行，每行六个',
        '每行是一个 6。|四行表示 6 + 6 + 6 + 6。|写成 4 × 6 = 24。', '只有每组一样多才直接用这条乘法式。'), [
        ['meaning-of-multiplication', '由相同的小组列乘法', function (n) {
          var a = 2 + n % 8, b = 2 + Math.floor(n / 8) % 8;
          return pick(a + ' 袋螺丝，每袋 ' + b + ' 个。哪道算式能求总数？', a + ' × ' + b,
            [a + ' + ' + b, a + ' × ' + (b + 1)], '先分出组数与每组数量。',
            '有 ' + a + ' 个相同的 ' + b + '，可写成 ' + a + ' × ' + b + '。');
        }],
        ['multiplying-with-arrays', '按方阵行列求总数', function (n, h) {
          var a = 2 + n % 7, b = 2 + Math.floor(n / 7) % 6;
          return num('方阵中有几格？', a * b, '数出行数，再数每行的格数。',
            '有 ' + b + ' 行，每行 ' + a + ' 格，' + b + ' × ' + a + ' = ' + a * b + ' 格。', grid(h, a, b, a * b, '格子排成等行等列的方阵。'));
        }],
        ['number_line', '把相同跳步写成乘法', function (n, h) {
          var a = 2 + n % 7, b = 2 + Math.floor(n / 7) % 8;
          return num('从 0 开始，每大格一跳，等长向右跳到最后一个刻度。终点是多少？', a * b,
            '由第一格刻度找出每跳的长，再数共跳几次。',
            '从 0 到第一格是 ' + b + '，共 ' + a + ' 跳，所以终点是 ' + b + ' × ' + a + ' = ' + a * b + '。',
            axis(h, a, null, { 0: 0, 1: b }, '从零起的等距数轴，第一格标有 ' + b + '。'));
        }]
      ]),
      level('零一二三的乘法', card('乘 0 表示每份为零或共有零份。乘 1 保留原量，乘 2 表示把同一个量加两次。',
        'a × 0 = 0，a × 1 = a，a × 2 = a + a。', '用加法想 3 × 8',
        '每份 8，取三份。|先合两份得到 16。|再加一份 8，得到 24。', '乘 0 和加 0 的结果通常不同。'), [
        ['multiplying-by-0-or-1', '乘零与乘一', function (n) {
          var a = 2 + n % 9, b = n % 2;
          var item = ['张贴纸', '个杯子', '块积木', '颗珠子'][Math.floor(n / 9) % 4];
          return num(a + ' 盒，每盒 ' + b + item + '。共多少个？', a * b,
            b ? '每盒只放一个，数盒子就行。' : '每盒都是空盒。',
            b ? '把 ' + a + ' 个 1 加起来，得到 ' + a + '。' : '无论拿几盒，0 个反复相加仍是 0。');
        }],
        timesTable('multiplying-by-2', 2, '把组数翻一倍。', function (a) { return a + ' + ' + a + ' 是两份等量。'; }),
        timesTable('multiplying-by-3', 3, '把每组的三件看成两件和一件。', function (a) {
          return '所有组先各取两件得 ' + 2 * a + '，再各取一件加 ' + a + '。';
        })
      ]),
      level('四五六的乘法', card('熟悉的口诀可以帮助推导暂时想不起的口诀。把 6 拆成 5 和 1，就能从乘 5 的结果接着算。',
        '6 × a = 5 × a + a。', '用乘 5 推 6 × 7',
        '7 组各取 5 个，共 35 个。|每组还差 1 个，一共差 7 个。|补上 7 得 42。', '每组多 1 个时，总数增加的是组数。'), [
        timesTable('multiplying-by-4', 4, '连续翻倍两次。', function (a) {
          return '先把 ' + a + ' 翻倍成 ' + 2 * a + '，再翻倍。';
        }),
        timesTable('multiplying-by-5', 5, '每组先按 10 个算，再取一半。', function (a) {
          return a + ' 个十是 ' + 10 * a + '，每组只取半数，所以总量也减半。';
        }),
        timesTable('multiplying-by-6', 6, '先求每组 5 个的总量，再给每组各添一个。', function (a) {
          return '前五份在各组共 ' + 5 * a + '，余下的一份在各组共 ' + a + '。';
        })
      ]),
      level('七八九与口诀', card('接近十的乘法可以先按十倍算，再减多算的部分。对已经记住的积，也可以交换因数来调用熟悉的口诀。',
        '9 × a = 10 × a − a。', '算 9 × 8',
        '先按 10 × 8 得 80。|有 8 组，每组多算了 1。|80 − 8 = 72。', '减的是各组一共多算的量。'), [
        timesTable('multiplying-by-7', 7, '把每个 7 拆为 5 和 2。', function (a) {
          return '两块分别有 ' + 5 * a + ' 和 ' + 2 * a + '，相加得到总数。';
        }),
        timesTable('multiplying-by-8', 8, '先求每组 4 个，再把总数翻倍。', function (a) {
          return '每组 4 个合计 ' + 4 * a + '，再加一份同样的量。';
        }),
        timesTable('multiplying-by-9', 9, '先把每组看成 10 个。', function (a) {
          return '按十计算是 ' + 10 * a + '，每组扣 1 个，要扣 ' + a + ' 个。';
        }),
        ['multiplication_0.5', '由任意两个一位因数求积', function (n) {
          var a = 2 + n % 8, b = 2 + Math.floor(n / 8) % 8;
          return num(a + ' × ' + b + ' = □。', a * b,
            '可以把第二个因数拆成前一份和最后一份。', a + ' × ' + (b - 1) + ' = ' + a * (b - 1) + '，再加一个 ' + a + ' 得 ' + a * b + '。');
        }]
      ]),
      level('乘法三条运算律', card('交换律调换因数，结合律移动连乘的括号。分配律把一个和的两部分各自乘同一个数。',
        'a × (b + c) = a × b + a × c。', '巧算 25 × 16',
        '把 16 写成 4 × 4。|先结合 25 × 4 得 100。|100 × 4 = 400。', '用分配律时，括号里的每一项都要乘。'), [
        ['commutative-property-of-multiplication', '交换两个因数', function (n) {
          var a = 11 + n % 31, b = 3 + Math.floor(n / 10) % 8;
          return pick('只用交换律改写 ' + a + ' × ' + b + '。', b + ' × ' + a,
            [b + ' × ' + (a + 1), b + ' + ' + a], '只交换前后的位置。',
            '把按行计数改成按列计数，总格数相同，所以 ' + a + ' × ' + b + ' = ' + b + ' × ' + a + '。');
        }],
        ['associative-property-of-multiplication-', '改变三个因数的结合方式', function (n) {
          var a = 12 + n, b = 2 + n % 5;
          return pick('只用结合律改写 (' + a + ' × ' + b + ') × 5。', a + ' × (' + b + ' × 5)',
            [a + ' × (' + b + ' + 5)', '(' + a + ' × 5) × ' + b],
            '保留三个因数原来的先后顺序，只移动括号。', '先乘后两个数与先乘前两个数所得全积相同。第三项型的调序需要用到交换律。');
        }],
        ['distributive-property-of-multiplication-', '把乘法分配到两个加数', function (n) {
          var a = 5 + n % 11, b = 10 + Math.floor(n / 11), c = 3;
          return pick('用分配律展开 ' + a + ' × (' + b + ' + ' + c + ')。', a + ' × ' + b + ' + ' + a + ' × ' + c,
            [a + ' × ' + b + ' + ' + c, a + ' + ' + b + ' × ' + c], '括号里的两个部分都要取相同的倍数。',
            '把每组拆成 ' + b + ' 与 ' + c + '，两部分各重复 ' + a + ' 次再相加。');
        }]
      ]),
      level('整十整百数相乘', card('整十数可以视为若干个十。两个整十数相乘时，十乘十得到百；乘整百或整千数时，也可以先算有多少个对应单位。',
        '(a × 10) × (b × 10) = a × b × 100。', '算 30 × 50',
        '30 是 3 个十，50 是 5 个十。|数字部分相乘 3 × 5 = 15，单位变为百。|15 个百是 1500。', '计算时可以先写单位，再看需要几个零。'), [
        ['multiplication_1', '一位数乘整十数', function (n) {
          var a = 2 + n % 8, b = 2 + Math.floor(n / 8) % 8;
          return num(a + ' × ' + 10 * b + ' = □。', 10 * a * b, '把第二个因数看成若干个十。',
            a + ' × ' + b + ' = ' + a * b + '，积是 ' + a * b + ' 个十，即 ' + 10 * a * b + '。');
        }],
        ['multiply-by-tens-word-problems', '用整十数乘法求件数', function (n) {
          var a = 3 + n % 7, b = 2 + Math.floor(n / 7) % 8;
          return num(a + ' 箱纸，每箱 ' + 10 * b + ' 包，一共有多少包？', 10 * a * b,
            '先算一共有几组十包。', '每箱 ' + b + ' 个十包，总共 ' + a * b + ' 个十包，即 ' + 10 * a * b + ' 包。');
        }],
        ['multiplying-tens', '两个整十数的乘积', function (n) {
          var a = 2 + n % 8, b = 2 + Math.floor(n / 8) % 8;
          return num(10 * a + ' × ' + 10 * b + ' = □。', 100 * a * b, '先求几十个百。',
            '十乘十是百，' + a + ' × ' + b + ' = ' + a * b + '，所以有 ' + a * b + ' 个百。');
        }],
        ['multiply-1-digit-number-by-multiple-of-10-100-1000', '乘十百千的整数倍', function (n) {
          var a = 2 + n % 8, b = 2 + Math.floor(n / 8) % 8, p = [10, 100, 1000][n % 3];
          return num(a + ' × ' + b * p + ' = □。', a * b * p, '把较大的因数读成若干个指定单位。',
            b * p + ' 是 ' + b + ' 个 ' + p + '，' + a + ' 倍就是 ' + a * b + ' 个 ' + p + '。');
        }]
      ]),
      level('位值与面积模型', card('乘 10、100、1000 会改变每位的计数单位。把长方形的两边按位值切开后，每对计数单位相乘形成一个部分积。',
        '(a + b)(c + d) = ac + ad + bc + bd。', '用面积模型算 23 × 14',
        '把两边拆成 20 + 3、10 + 4。|四份面积为 200、80、30、12。|相加得到 322。', '两边都拆开，就有四个部分积。'), [
        ['multiply-1-digit-number-by-10--100-1000', '直接乘十百千', function (n) {
          var a = 1 + n % 9, p = [10, 100, 1000][Math.floor(n / 9) % 3];
          return num(a + ' × ' + p + ' = □。', a * p, '因数决定个位移到哪一位。',
            a + ' 现在表示 ' + a + ' 个 ' + p + '，写成 ' + a * p + '。');
        }],
        ['multiplication-with-place-value-understanding', '拆两位数乘一位数', function (n) {
          var a = 21 + n % 67, b = 2 + Math.floor(n / 11) % 8, t = a - a % 10;
          return num(a + ' × ' + b + ' = □。', a * b, '分开乘整十部分和剩下的个位。',
            t + ' × ' + b + ' = ' + t * b + '，' + a % 10 + ' × ' + b + ' = ' + a % 10 * b + '，合计 ' + a * b + '。');
        }],
        ['multiplying-2-digit-numbers-with-area-models', '用面积模型找部分积', function (n, h) {
          var a = 20 + 10 * (n % 4), b = 10 + 10 * (Math.floor(n / 4) % 4);
          var c = 1 + Math.floor(n / 16) % 7, d = 2 + n % 7;
          var svg = '<path d="M40 28h145v78H40zM146 28v78M40 85h145" fill="none" stroke="#334155"/>' +
            '<g font-size="13" text-anchor="middle" fill="#334155"><text x="93" y="22">' + a +
            '</text><text x="165" y="22">' + c + '</text><text x="24" y="60">' + b +
            '</text><text x="24" y="101">' + d + '</text><text x="164" y="71">?</text></g>';
          return num('示意图不一定按比例。将 ' + (a + c) + ' × ' + (b + d) + ' 拆成四块，右上角的小长方形面积是多少？',
            b * c, '右上角用上边右段的长和左边上段的高。',
            '这一块的两边是 ' + c + ' 与 ' + b + '，所以部分积是 ' + c + ' × ' + b + ' = ' + b * c + '。',
            h.svgBox(svg, '面积模型，横边分为 ' + a + ' 与 ' + c + '，纵边分为 ' + b + ' 与 ' + d + '。', 220, 126));
        }],
        ['multiplication_1.5', '无进位的多位数乘法', function (n) {
          var a = 100 * (1 + n % 4) + 10 * (Math.floor(n / 4) % 5) + Math.floor(n / 20) % 5;
          return num(a + ' × 2 = □。', a * 2, '百、十、一个数各翻一倍，都小于十。',
            '把 ' + expanded(a) + ' 中的各项各乘 2，相加得 ' + a * 2 + '。');
        }]
      ]),
      level('乘法竖式的部分积', card('一位数乘多位数，从个位算起以便传递进位。两位数中的第二个因数有个位和十位，要做两次乘法再求和。',
        'a × 32 = a × 2 + a × 30。', '算 147 × 23',
        '先乘 3，得 441。|再乘 20，得 2940。|将两个部分积相加，得到 3381。', '第二行乘的是整十数，低一位写 0 或留出占位。'), [
        ['multiplication_2', '一位数乘多位数并进位', function (n) {
          var a = 10 * (13 + n % 41) + 7, b = 3 + Math.floor(n / 7) % 6;
          return num(a + ' × ' + b + ' = □。', a * b, '个位乘出的整十部分传给十位。',
            '个位先算 7 × ' + b + ' = ' + 7 * b + '，写个位 ' + 7 * b % 10 + '，把 ' + Math.floor(7 * b / 10) + ' 个十进到十位，合得 ' + a * b + '。');
        }],
        ['multiplication_3', '两个两位数相乘', function (n) {
          var a = 21 + n % 69, b = 12 + Math.floor(n / 5) % 26, t = b - b % 10;
          return num(a + ' × ' + b + ' = □。', a * b, '把第二个因数按个位和十位拆开。',
            '分别算出 ' + a + ' × ' + t + ' = ' + a * t + ' 和 ' + a + ' × ' + b % 10 + ' = ' + a * (b % 10) + '，再加。');
        }],
        ['multiplication_4', '三位数乘两位数', function (n) {
          var a = 140 + 3 * n, b = 21 + n % 18;
          return num(a + ' × ' + b + ' = □。', a * b, '第二行部分积要按十位对齐。',
            a + ' 乘整十部分得 ' + a * (b - b % 10) + '，乘个位部分得 ' + a * (b % 10) + '，合计 ' + a * b + '。');
        }]
      ]),
      level('乘除互逆与平均分', card('乘法用组数和每组量求总量。反过来，除法用总量与一个因数求另一个因数。',
        'a × b = c 时，c ÷ a = b（a 不为 0）。', '48 枝花插到 6 个花瓶',
        '48 是总量，6 是组数。|要找每组量，就想 6 乘多少等于 48。|6 × 8 = 48，因此每瓶 8 枝。', '先决定题目问的是组数还是每组量。'), [
        ['relate-division-to-multiplication', '用乘法验算除法', function (n) {
          var a = 2 + n % 8, b = 2 + Math.floor(n / 8) % 8;
          return num('已知 ' + a + ' × ' + b + ' = ' + a * b + '，求 ' + a * b + ' ÷ ' + b + '。', a,
            '寻找另外一个因数。', '总量除以其中一个因数 ' + b + '，便得另一个因数 ' + a + '。');
        }],
        ['relate-division-to-multiplication-word-problems', '用装箱问题反推组数', function (n) {
          var a = 4 + n % 9, b = 3 + Math.floor(n / 9) % 7;
          return num(a * b + ' 瓶饮料，每箱 ' + b + ' 瓶，恰好装几箱？', a,
            '想每箱瓶数乘箱数等于多少。', b + ' × ' + a + ' = ' + a * b + '，所以总瓶数除以每箱瓶数等于 ' + a + ' 箱。');
        }],
        ['meaning-of-division', '平均分求每份', function (n) {
          var a = 3 + n % 7, b = 2 + Math.floor(n / 7) % 9;
          return num(a * b + ' 枚徽章平均分给 ' + a + ' 人，每人得几枚？', b,
            '每轮给每个人一枚，看看可以分几轮。', '一轮用掉 ' + a + ' 枚，共分 ' + b + ' 轮，因为 ' + a + ' × ' + b + ' = ' + a * b + '。');
        }],
        ['dividing-with-visuals', '按图分成等长的行', function (n, h) {
          var a = 2 + n % 8, b = 2 + Math.floor(n / 8) % 7;
          return num('图中共有 ' + a * b + ' 格，横向均分成 ' + b + ' 行。每行几格？', a,
            '用总格数除以行数。', '每行同样多，所以 ' + a * b + ' ÷ ' + b + ' = ' + a + '。',
            grid(h, a, b, a * b, '均分成 ' + b + ' 行的方阵。'));
        }]
      ]),
      level('除以一二三四', card('除以某个数，就是找共有几个这样大的组，或把总量平均分成指定的份数。口诀给出整除时的商。',
        '÷ 1 保留原数，÷ 2 得总数的一半。', '算 28 ÷ 4',
        '找 4 的倍数直到 28。|4 × 7 = 28。|因此商 7。', '除数告诉我们查哪一组口诀。'), [
        ['dividing-by-1', '除以一保留原量', function (n) {
          var a = 13 + n;
          return num(a + ' ÷ 1 = □。', a, '把原量分成一份。',
            '只有一份时，全部 ' + a + ' 都在这一份中。');
        }],
        divideTable('dividing-by-2', 2, '两个一组，也可以求总数的一半。', function (a) { return '把总数拆为两个相等的 ' + a + '。'; }),
        divideTable('dividing-by-3', 3, '想哪个数的三倍是总量。', function (a) { return a + ' 连加三次能凑出总量。'; }),
        divideTable('dividing-by-4', 4, '可以把总数连续减半两次。', function (a) { return '第一半是 ' + 2 * a + '，再取一半是 ' + a + '。'; })
      ]),
      level('除以五六七八', card('找商时，可以先用已经熟悉的整组倍数定位。确认找到的倍数等于被除数，就能用乘法写出检验。',
        '被除数 = 除数 × 商（整除时）。', '算 56 ÷ 7',
        '先想到 7 × 7 = 49。|再加一组 7 得 56。|一共有 8 组，商 8。', '每次多加一个除数，商只增加 1。'), [
        divideTable('dividing-by-5', 5, '每两组可以合成一组十。', function (a) { return 5 * a + ' 的两倍是 ' + 10 * a + '，所以共有 ' + a + ' 组五。'; }),
        divideTable('dividing-by-6', 6, '先把每组 6 个在心里拆成两组 3。', function (a) { return '共能拆成 ' + 2 * a + ' 组 3，每两组并回一组 6。'; }),
        divideTable('dividing-by-7', 7, '用七的连加检查到第几组。', function (a) { return 7 * (a - 1) + ' 是前 ' + (a - 1) + ' 组，再加一个 7 正好。'; }),
        divideTable('dividing-by-8', 8, '把总数连续对半分三次。', function (a) { return '三次对半分的结果依次是 ' + 4 * a + '、' + 2 * a + '、' + a + '。'; })
      ]),
      level('除以九十与口诀', card('除以 9 看有多少组 9，除以 10 看有多少个十。整除时商和除数相乘正好还原总量。',
        '10 × a − a = 9 × a。', '用十倍检验 63 ÷ 9',
        '7 个十是 70。|每组去掉 1，把 70 减去 7 得 63。|所以 63 是 7 个 9，商 7。', '用近似的十倍估计后，要用实际除数检验。'), [
        divideTable('dividing-by-9', 9, '把每组 9 看成每组 10 少一个。', function (a) { return 10 * a + ' 减 ' + a + ' 得 ' + 9 * a + '。'; }),
        divideTable('dividing-by-10', 10, '数被除数中有几个十。', function (a) { return 10 * a + ' 里有 ' + a + ' 个十。'; }),
        ['division_0.5', '应用基本除法口诀', function (n) {
          var a = 2 + n % 8, b = 2 + Math.floor(n / 8) % 8;
          return num(a * b + ' ÷ ' + a + ' = □。', b,
            '从已知的除数出发找积相同的口诀。', a + ' 的 ' + b + ' 倍是 ' + a * b + '，能分成 ' + b + ' 组。');
        }]
      ]),
      level('除法模型与零占位', card('总量可以按数位拆成便于平分的几块，面积图上的几块共用同一条高。合并各块所得的商时，没有分到单位的那一位用 0 占位。',
        '(a + b) ÷ d = a ÷ d + b ÷ d。', '拆分 816 ÷ 4',
        '拆为 800 + 16，对应两块等高、宽度待求的面积。|两块分别除以 4，得到 200 和 4。|合成 204，中间的十位用 0 占位。', '两块都要除以同一个除数。'), [
        ['division-using-place-value-understanding', '用整十与个位拆除', function (n) {
          var d = 2 + n % 7, a = 10 * (1 + Math.floor(n / 7) % 8), b = 1 + n % 9;
          return num(d * (a + b) + ' ÷ ' + d + ' = □。', a + b, '找出便于整除的一块整十数。',
            '把被除数拆成 ' + d * a + ' + ' + d * b + '，两块分别给商贡献 ' + a + ' 和 ' + b + '。');
        }],
        ['multi-digit-division-with-visual-models', '由两份面积求整条边', function (n, h) {
          var d = 2 + n % 7, a = 10 * (1 + Math.floor(n / 7) % 7), b = 1 + n % 9;
          var inner = '<path d="M38 26h160v54H38zM146 26v54" fill="none" stroke="#334155"/>' +
            '<g font-size="13" text-anchor="middle" fill="#334155"><text x="22" y="56">' + d +
            '</text><text x="90" y="55">' + d * a + '</text><text x="172" y="55">' + d * b +
            '</text><text x="115" y="99">?</text></g>';
          return num('示意图不一定按比例。图中两块的面积分别是 ' + d * a + ' 和 ' + d * b +
            '，高都是 ' + d + '。整个长方形的宽是多少？', a + b,
            '两块面积分别除以共同的高，再加。',
            '左宽为 ' + d * a + ' ÷ ' + d + ' = ' + a + '，右宽为 ' + b + '，所以总宽 ' + (a + b) + '。',
            h.svgBox(inner, '相邻两个矩形，等高，宽度待求。', 224, 112));
        }],
        ['zeros-in-the-dividend-no-remainders', '被除数含零的整除', function (n) {
          var a = 1000 + 100 * n;
          return num(a + ' ÷ 4 = □。', a / 4, '把被除数看成若干个百，先除一个百再乘组数。',
            '每个百除以 4 得 25，' + a / 100 + ' 个百分完，每份是 ' + a / 100 + ' × 25 = ' + a / 4 + '。');
        }],
        ['zeros-in-the-quotient-no-remainders', '商的十位写零', function (n) {
          var q = 100 * (2 + n % 3) + 1 + Math.floor(n / 3) % 9, d = 2 + n % 4;
          return num(d * q + ' ÷ ' + d + ' = □。', q, '分完最高位后，看十位能不能分到一个十。',
            '百位分得 ' + Math.floor(q / 100) + ' 个百，十位分不到 1 个十，个位分得 ' + q % 10 + '，合成 ' + q + '。');
        }]
      ]),
      level('余数与试商', card('先找到不超过被除数的最大整倍数。原数减去这个倍数就是余数，若余数还够再分一组，应提高商。',
        '被除数 = 除数 × 商 + 余数，0 ≤ 余数 ＜ 除数。', '算 73 ÷ 8',
        '8 × 9 = 72，8 × 10 = 80 太大。|73 − 72 = 1。|商 9，余 1。', '等式成立后还要核对余数小于除数。'), [
        ['division_1.5', '多位数除以二至五', function (n) {
          var d = 2 + n % 4, q = 113 + n;
          if (n % 3 === 0) return remainderChoice(d * q + 1, d, '先试商，再比较积和被除数。');
          return num(d * q + ' ÷ ' + d + ' = □。', q, '从高位分，未分完的量换到下一位。',
            '整除结果 ' + q + ' 能用 ' + q + ' × ' + d + ' = ' + d * q + ' 检验，余数为零。');
        }],
        ['division-with-remainders-1', '两位数除一位数的余数', function (n) {
          var d = 3 + n % 6, q = 4 + Math.floor(n / 6) % 7, r = 1 + n % (d - 1);
          return num((d * q + r) + ' ÷ ' + d + ' 的余数是多少？', r, '先找最接近且不超过被除数的倍数。',
            d + ' × ' + q + ' = ' + d * q + '，再加一组就超了，剩余 ' + r + '。');
        }],
        ['division_2', '多位数除以六至九', function (n) {
          var d = 6 + n % 4, q = 21 + n, r = 1 + n % (d - 1);
          return remainderChoice(d * q + r, d, '看整倍数用光了多少，再算剩余。');
        }],
        ['division_4', '较大数的商与余数', function (n) {
          var d = 14 + n % 37, q = 108 + 2 * n, r = 1 + n % (d - 1);
          return remainderChoice(d * q + r, d, '先估商的位数，再用除数乘商检验。');
        }]
      ]),
      level('多位数除法的检验', card('被除数和除数同除以 10 时，商保持不变，余数也缩小为原来的十分之一。一般试商可用接近的整十数估计，再用原除数检验。',
        '700 ÷ 30 与 70 ÷ 3 的整数商相同，前一题余数是后一题的十倍。', '算 960 ÷ 40',
        '把两数同时除以 10，得 96 ÷ 4。|用乘法得 4 × 24 = 96。|原题商 24，40 × 24 = 960。', '缩小两数后，若有余数，汇报原题时要还原其单位。'), [
        ['dividing-by-taking-out-factors-of-10', '提取十的公因数', function (n) {
          var d = 2 + n % 7, q = 11 + n, r = 1 + n % (d - 1);
          return num(10 * (d * q + r) + ' ÷ ' + 10 * d + ' 的余数是多少？', 10 * r,
            '把两个数都除以 10 求出小算式的余数，再换回原单位。',
            (d * q + r) + ' ÷ ' + d + ' 余 ' + r + '，原来每份单位是十，所以原余数 ' + 10 * r + '。');
        }],
        ['basic-multi-digit-division', '由试商确定多位数除法的商', function (n) {
          var d = 7 + n % 9, q = 28 + n, r = 1 + n % (d - 1);
          return num((d * q + r) + ' ÷ ' + d + ' 的整数商是多少？', q,
            '找到乘除数后不超而且最接近被除数的整数。',
            d + ' × ' + q + ' = ' + d * q + '；再多 ' + d + ' 就超过被除数，所以商 ' + q + '。');
        }],
        ['division_3', '除数为两位数的试商', function (n) {
          var d = 12 + n % 24, q = 14 + n, r = 1 + n % (d - 1);
          return remainderChoice(d * q + r, d, '可以把除数当作接近的整十数试商，再用原除数调整。');
        }]
      ]),
      level('乘除法应用', card('先标出问题所问的量和单位。多步题可能先求总数再分组，也可能先找每组数量，再算所有组。',
        '求总量用组数乘每组量，求每组量用总量除以组数。', '先装盒再平均分',
        '8 箱每箱 24 支笔，共 192 支。|平均分到 6 个组，算 192 ÷ 6。|每组得到 32 支。', '除不尽时要依据情境决定剩余如何处理。'), [
        ['arithmetic_word_problems', '按每组量求完整组数', function (n) {
          var a = 12 + n, b = 4 + n % 9;
          return num(a * b + ' 张照片，每页正好放 ' + b + ' 张，能放满几页？', a,
            '每页大小已知，总量也已知。', '整页数 = 总张数 ÷ 每页张数，' + a * b + ' ÷ ' + b + ' = ' + a + ' 页。');
        }],
        ['multi-step-word-problems-with-whole-numbers', '先求总量再均分', function (n) {
          var a = 13 + n, b = 4 + n % 8;
          return num(b + ' 箱乒乓球，每箱 ' + (3 * a) + ' 个，全部平均分给 3 个班。每班得多少个？', a * b,
            '先把所有箱的球合起来，再分成 3 份。', '共有 ' + (3 * a) + ' × ' + b + ' = ' + 3 * a * b + ' 个，均分成 3 份得每班 ' + a * b + ' 个。');
        }]
      ])
    ], level('乘除总复习', card('先用分组关系判断乘或除，再用位值拆分降低计算难度。若还有余数，乘回去后再加余数应得到总数。',
      '用除数 × 商 + 余数检验除法。', '把 275 支笔按 24 支一盒装',
      '24 × 10 = 240，先装 10 盒，还剩 35 支。|再装 1 盒，剩 11 支，不够再装满。|24 × 11 + 11 = 275，能装满 11 盒。', '若要求装下全部，余下的也需要一个盒子。'),
    [[1, 2], [5, 3], [8, 3], [13, 4], [15, 3], [16, 2]]));

  function paren(n) { return n < 0 ? '(−' + Math.abs(n) + ')' : String(n); }

  unit('negative-numbers', '负数', '🧭', '在数轴上连接方向、距离、相反数和带符号运算。',
    ['正负书谷', '双向星轨', '原点碑', '距零台'], [
      ['方向与基准', '零表示一个约定的基准。正数和负数可以表示相反方向，例如海平面以上和以下。'],
      ['相反数与绝对值', '相反数在原点的两侧与原点等距，零的相反数仍是零。绝对值表示到原点的距离，所以不会为负。'],
      ['加减的统一', '加一个负数对应向左移动，减去一个数等于加上它的相反数。异号的两个数相加，先用绝对值抵消，再确定余量的方向。'],
      ['乘除符号', '两个非零数相乘或相除时，同号得正，异号得负。化简繁分数可以先换成乘倒数，再约分。']
    ], [
      level('负数与数轴', card('负号表明量位于基准的反方向。水平数轴上，0 右边是正数，左边是负数。',
        '−a 在 0 左边 a 个单位（a ＞ 0）。', '表示海平面下 12 米',
        '将海平面高度定为 0。|以下规定为负方向。|距离是 12 米，所以记作 −12 米。', '负数的符号由题中选定的基准和正方向决定。'), [
        ['negative_number_word_problems', '把实际量写成带符号的数', function (n) {
          var a = 2 + n % 38;
          return num('规定海平面以上为正。潜水员在海平面以下 ' + a + ' 米，用带符号的数表示其高度。', -a,
            '向下与规定的正方向相反。', '海平面是 0，向下 ' + a + ' 米记为 −' + a + ' 米。');
        }],
        ['number_line_2', '在数轴上定位整数', function (n) {
          var a = n % 13 - 6;
          var prompt = a < 0 ? '从 0 向左数 ' + Math.abs(a) + ' 格，标出终点。' :
            a > 0 ? '从 0 向右数 ' + a + ' 格，标出终点。' : '标出数轴的原点。';
          if (Math.floor(n / 13) % 2) prompt = '请在数轴上标出整数 ' + a + '。';
          return ['numLine', prompt, a, null, '从 0 出发按所给方向数单位，位置是 ' + a + '。',
            a < 0 ? '左边的刻度用负数表示。' : '0 是起点，右边是正数。'];
        }]
      ]),
      level('关于原点对称', card('相反数到原点的距离相等，位置关于原点对称。用符号表示，就是把 a 变为 −a。',
        'a + (−a) = 0，−(−a) = a。', '找 −7 的相反数',
        '−7 在 0 左侧，离 0 有 7 个单位。|0 右侧同样远的位置是 7。|所以 −7 的相反数为 7。', '零在原点，取相反数仍在原点。'), [
        ['number-opposites', '求一个整数的相反数', function (n) {
          var a = 1 + n % 37;
          if (n % 2) a = -a;
          return num(a + ' 的相反数是多少？', -a,
            '想与它相加为零的数。', '保持到 0 的距离，换到另一侧，得到 ' + (-a) + '。');
        }],
        ['opposites-on-the-number-line', '在数轴上由对称找坐标', function (n, h) {
          var a = 1 + n % 6;
          var labels = { 6: 0 };
          var side = Math.floor(n / 6) % 2 ? -1 : 1;
          labels[6 + side * a] = String(side * a).replace('-', '−');
          var prompt = Math.floor(n / 12) % 2 ? '求图中问号表示的相反数坐标。' :
            '图中的已知点关于 0 的对称点标为问号。它表示几？';
          return num(prompt, -side * a,
            '左右两点离中间的 0 一样远。',
            '已知点是 ' + side * a + '，把距零的方向反过来，得到 ' + (-side * a) + '。',
            axis(h, 12, 6 - side * a, labels, '以零为中点的数轴，每格一单位。'));
        }]
      ]),
      level('绝对值与距离', card('绝对值是某数和 0 的距离。求数轴上两点的距离，可先把原点平移到其中一点，再求另一点的绝对值。',
        '两点 a、b 的距离为 |a − b|。', '求 −4 到 5 的距离',
        '从 −4 到 0 走 4 个单位。|再到 5 走 5 个单位。|一共 9 个单位，等于 −4 − 5 的绝对值。', '坐标可以为负，距离只能为零或正。'), [
        ['absolute_value', '读绝对值符号', function (n) {
          var a = 1 + n % 42, b = n % 2 ? -a : a;
          return num('求 |' + b + '|。', a, '想这个点离数轴的 0 有几格。',
            b + ' 到 0 的距离为 ' + a + '，所以绝对值为 ' + a + '。');
        }],
        ['comparing_absolute_values', '比较两个点到原点的距离', function (n) {
          var a = 3 + n % 40, b = a + n % 5 - 2;
          return compare('|−' + a + '| □ |' + b + '|', a, b, '先把两边都改成到原点的距离。',
            '两处距离分别是 ' + a + ' 和 ' + b + '。');
        }],
        ['absolute-value-to-find-distance', '求数轴两坐标之间的距离', function (n) {
          var a = 2 + n % 25, b = 1 + Math.floor(n / 5) % 20;
          return num('数轴上 −' + a + ' 与 ' + b + ' 相距多少个单位？', a + b,
            '两点分居零点两侧。', '先走 ' + a + ' 个单位到 0，再走 ' + b + ' 个单位到右边的点，共 ' + (a + b) + '。');
        }]
      ]),
      level('负数加法与抵消', card('加正数向右走，加负数向左走。两个方向相反的步长可以先抵消，剩余步长来自绝对值较大的那一项。',
        '异号相加，先求绝对值的差，再取较远一侧的符号。', '算 −12 + 7',
        '向左 12，再向右 7。|其中 7 步互相抵消。|还剩向左 5 步，结果 −5。', '绝对值相等的两个异号数相加为零。'), [
        ['signs-of-sums', '判断异号数的和的符号', function (n) {
          var a = 7 + n % 45, b = a + n % 5 - 2;
          var answer = b === a ? '零' : b > a ? '正' : '负';
          return pick('−' + a + ' + ' + b + ' 的结果是正、负还是零？', answer, ['正', '负', '零'].filter(function (s) { return s !== answer; }),
            '比较向左和向右的步长。', '左走 ' + a + '，右走 ' + b + '，抵消之后的结果是 ' + answer + '。');
        }],
        ['adding_negative_numbers', '求含负数的和', function (n) {
          var a = 5 + n % 47, b = 2 + Math.floor(n / 5) % 20;
          return num('−' + a + ' + ' + paren(-b) + ' = □。', -a - b,
            '两次移动都朝数轴左边。', '向左移动两次共走 ' + (a + b) + '，结果为 −' + (a + b) + '。');
        }]
      ]),
      level('减去一个数', card('减去某个变化量，相当于实行相反的变化。减去一个负数，就是加上它的正数相反数。',
        'a − b = a + (−b)。', '算 −6 − (−9)',
        '把减法改写为加 9。|两段异向距离抵消 6。|剩下向右 3 个单位，得到 3。', '减号后的负号一起看，先确定要加的相反数。'), [
        ['understand-subtraction-as-adding-the-opposite', '改写为加上相反数', function (n) {
          var a = 3 + n % 40, b = 2 + Math.floor(n / 4) % 20;
          return pick('把 ' + a + ' − ' + paren(-b) + ' 改写为加法。', a + ' + ' + b,
            [a + ' + ' + paren(-b), paren(-a) + ' + ' + b], '转换时只取被减去的那个数的相反数。',
            '−' + b + ' 的相反数是 ' + b + '，保留起点 ' + a + '，改成加 ' + b + '。');
        }],
        ['adding_and_subtracting_negative_numbers', '计算减去负数', function (n) {
          var a = -5 - n % 66, b = 4 + Math.floor(n / 5) % 24;
          return num(a + ' − ' + paren(-b) + ' = □。', a + b, '从起点改为向右走。',
            '等价于 ' + a + ' + ' + b + '，从 ' + a + ' 向右走 ' + b + ' 到 ' + (a + b) + '。');
        }]
      ]),
      level('整数加减与填空', card('混合加减可以把各项统一为带符号的加数。填空时，先看未知数在哪一步出现，再反向求回去。',
        '若 x + b = c，则 x = c − b。', '解 □ + (−9) = −4',
        '加 −9 表示向左 9。|从终点 −4 向右走 9 回到起点。|起点是 5，把它代回可验算。', '逆推必须从最后一步开始。'), [
        ['integer-addition-and-subtraction-2', '按顺序计算带符号的和差', function (n) {
          var a = 13 + n % 43, b = 5 + Math.floor(n / 5) % 17, c = 2 + n % 9;
          return num('−' + a + ' + ' + b + ' − ' + paren(-c) + ' = □。', b + c - a,
            '先把最后的减负数改成加正数。', '中途为 ' + (b - a) + '，再向右走 ' + c + '，得 ' + (b + c - a) + '。');
        }],
        ['integer-addition-and-subtraction', '倒求带符号的未知起点', function (n) {
          var a = 2 + n % 43, b = 10 + Math.floor(n / 4) % 27;
          return num('□ + ' + paren(-a) + ' = −' + b + '。', a - b,
            '反过来从终点向右走。', '撤销加 −' + a + '，所以 □ = −' + b + ' + ' + a + ' = ' + (a - b) + '。');
        }]
      ]),
      level('负数乘除和繁分数', card('乘除先确定绝对值，再检查两个非零数的符号。繁分数的大分数线表示除法，可把下方分数取倒数再乘。',
        '同号得正，异号得负。', '算 (−3/4) ÷ (−5/2)',
        '两个数同为负，商为正。|用绝对值算 3/4 × 2/5。|约分得到 3/10。', '取倒数时只倒转除数，保留它的符号。'), [
        ['signs-of-expressions', '判断乘除表达式的符号', function (n) {
          var a = 6 + n % 39, b = 2 + n % 8, positive = n % 2 === 0;
          var op = n % 3 === 0 ? ' × ' : ' ÷ ';
          return pick('−' + a + op + paren(positive ? -b : b) + ' 的结果是什么符号？', positive ? '正' : '负',
            [positive ? '负' : '正'], '两个非零数在运算前分别是什么符号？',
            positive ? '两个因数或被除数与除数同号，结果为正。' : '参加运算的两个数异号，结果为负。');
        }],
        ['multiplying_and_dividing_negative_numbers', '计算负数乘法或除法', function (n) {
          var a = 3 + n % 22, b = 2 + Math.floor(n / 7) % 13;
          if (n % 2) return num('−' + a * b + ' ÷ ' + paren(-b) + ' = □。', a,
            '先算绝对值的商，再看符号。', a * b + ' ÷ ' + b + ' = ' + a + '，同号取正。');
          return num('−' + a + ' × ' + b + ' = □。', -a * b, '先乘绝对值，再用异号的规则。',
            a + ' × ' + b + ' = ' + a * b + '，异号给出结果 −' + a * b + '。');
        }],
        ['complex-fractions', '用倒数化简繁分数', function (n) {
          var a = 1 + n % 6, b = 7 + Math.floor(n / 6) % 7, c = 3 + n % 6;
          return frac('化简 (' + fraction(-a, b) + ') ÷ (' + fraction(-c, 2) + ')。', 2 * a, b * c,
            '把除以负分数换成乘这个负分数的倒数。',
            '两个负号相消，按 ' + fraction(a, b) + ' × ' + fraction(2, c) + ' 求积，再将分子和分母同除以它们的最大公因数。');
        }]
      ])
    ], level('负数总复习', card('把正负号放回数轴的方向来理解。对于加减先处理相反数，对于乘除先处理符号再算绝对值。',
      '坐标的差可带符号，距离取差的绝对值。', '计算并解释 −8 − (−13)',
      '减 −13 等于加 13。|向左 8 和向右 13 抵消后，结果为 5。|两点 −8 和 −13 的距离是差的绝对值，也是 5。', '交换相减次序可能改变差的符号，距离保持相同。'),
    [[1, 2], [2, 1], [3, 3], [4, 1], [6, 2], [7, 3]]));

  function fractionSum(n, subtract) {
    var a = 2 + n % 8, b = a + 1, c = 1 + Math.floor(n / 8) % (a - 1);
    var d = subtract ? c : 1 + Math.floor(n / 5) % (b - 1);
    var op = subtract ? ' − ' : ' + ';
    var top = c * b + (subtract ? -1 : 1) * d * a;
    return frac('计算 ' + fraction(c, a) + op + fraction(d, b) + '，用最简分数作答。', top, a * b,
      subtract ? '通分以后，从左边分子里减去右边分子。' : '先把两个分数的单位变成一样大。',
      '公分母可取 ' + a * b + '，两项分别变为 ' + fraction(c * b, a * b) + ' 和 ' +
      fraction(d * a, a * b) + '。分子计算 ' + c * b + op + d * a + '，分母保留，然后约分。');
  }

  var fractionLevels = [
    level('等分与单位分数', card('分数的每一份必须一样大。一整个被分成几等份，每一份的分数就是以份数为分母、1 为分子的单位分数。',
      '把一个整体平均分成 b 份，每份是 1/b。', '把纸带等分成 5 段',
      '先确认 5 段等长。|一段占整条的 1/5。|三段占整条的 3/5。', '只数有几块，不能证明它们是等分。'), [
      ['that-s-not-fair-', '判断能否分成等份', function (n) {
        var a = 4 + n % 11, b = 2 + Math.floor(n / 11) % 8;
        return pick('一条 ' + a * b + ' 厘米长的纸带，哪种剪法把整条纸带等分成 ' + a + ' 段？',
          '每段 ' + b + ' 厘米', ['前一段 ' + (b + 1) + ' 厘米，后一段 ' + (b - 1) + ' 厘米，其余各 ' + b + ' 厘米',
            '每段 ' + (b - 1) + ' 厘米'], '等分要求每段一样长，还要用完整条。',
          '把总长 ' + a * b + ' 除以段数 ' + a + '，每段必须长 ' + b + ' 厘米。');
      }],
      ['cutting-shapes-into-equal-parts', '从等格图辨认单位分数', function (n, h) {
        var a = 2 + n % 8, b = 1 + Math.floor(n / 8) % 6;
        return frac('把图中全部格子当作一个整体，蓝色的一格占几分之几？', 1, a * b,
          '分母是整体中等大格子的总数。', '共有 ' + b + ' 行、每行 ' + a + ' 格，蓝色占其中的 1 格。',
          grid(h, a, b, 1, '一个由等大格子组成的长方形，有一格蓝色。'));
      }]
    ]),
    level('分子分母与多个整体', card('分母确定每份的大小，分子数这样的份数。若份数超过一整个所需的份数，分数就大于 1。',
      'a/b 表示 a 个 1/b，a ＞ b 时 a/b ＞ 1。', '读 9/5',
      '每个整体平均分成 5 份。|9 个五分之一里，5 个组成 1。|还剩 4 个五分之一，所以 9/5 大于 1。', '有多个同样大的整体时，每个整体都按同一种方式等分。'), [
      ['recognizing_fractions_0.5', '写出图中所涂部分的分数', function (n, h) {
        var b = 3 + n % 10, a = 1 + Math.floor(n / 10) % (b - 1);
        return frac('蓝色部分占整条的几分之几？用最简分数作答。', a, b,
          '先数全部等格，再数蓝格。', '把整条等分为 ' + b + ' 格，取其中 ' + a + ' 格，写作 ' + fraction(a, b) + '，若有公因数再约分。',
          grid(h, b, 1, a, '一条等分为 ' + b + ' 格的纸带。'));
      }],
      ['fractions-greater-than-one', '在两个单位中读假分数', function (n, h) {
        var b = 3 + n % 10, a = b + 1 + Math.floor(n / 10) % (b - 1);
        return frac('每条纸带各表示 1。两条纸带上的蓝色部分合起来是多少？用最简分数作答。', a, b,
          '只用一条纸带的格数作分母。', '每格是 ' + fraction(1, b) + '，共有 ' + a + ' 格蓝色，合成 ' + fraction(a, b) + ' 后约分。',
          grid(h, b, 1, a, '两条相同的纸带，每条有 ' + b + ' 个等格。', 2));
      }],
      ['recognizing_fractions', '辨认分母所表示的份数', function (n) {
        var b = 5 + n % 16, a = 1 + Math.floor(n / 16) % 4;
        return num(fraction(a, b) + ' 的分母表示每个整体被平均分成多少份？', b,
          '看分数线下方的数。', '下方的 ' + b + ' 决定等分份数，所以上方的 ' + a + ' 表示其中取出的份数。');
      }]
    ]),
    level('数轴上的分数', card('数轴从 0 到 1 表示一个单位。将它等分后，可以把分数读成从 0 向右累加的等长小步。',
      '每步 1/b，走 a 步到 a/b。', '在数轴上读 3/5',
      '数出 0 到 1 有 5 个等长间隔。|每一格是 1/5。|从 0 数第三格，坐标是 3/5。', '数间隔时，从 0 刻度开始，不能把 0 当第一格。'), [
      ['fractions_on_the_number_line_1', '读等分后的目标刻度', function (n, h) {
        var b = 4 + n % 9, a = 1 + Math.floor(n / 9) % (b - 1), labels = { 0: 0 };
        labels[b] = 1;
        return frac('问号表示哪个数？答案写成最简分数。', a, b,
          '用 0 到 1 的格数确定分母。', '0 到 1 有 ' + b + ' 格，问号在第 ' + a + ' 格，所以原读数为 ' + fraction(a, b) + '，再约分。',
          axis(h, b, a, labels, '从 0 到 1 的等分数轴。'));
      }],
      ['fractions_on_the_number_line_2', '读数轴上的单位分数', function (n, h) {
        var b = 2 + n % 12, labels = { 0: 0 };
        var prompt = Math.floor(n / 12) % 2 ? '写出图中问号所指的一小格的长度。' :
          '问号是从 0 向右第一个刻度，表示哪一个单位分数？';
        labels[b] = 1;
        return frac(prompt, 1, b,
          '找出一个单位被分成多少格。', '0 到 1 共等分成 ' + b + ' 格，一格就是 ' + fraction(1, b) + '。',
          axis(h, b, 1, labels, '从零到一，每格长度相同。'));
      }]
    ]),
    level('在数轴上还原一', card('知道一个单位分数的步长，就知道几个相同步长能合成 1。假分数的分子如果是分母的整数倍，可以直接写成整数。',
      'b 个 1/b = 1，kb/b = k。', '把 15/5 写作整数',
      '每个整体有 5 个五分之一。|15 个五分之一能分成 3 组。|所以 15/5 = 3。', '单位长度必须由分母和一个小格的长度一起判断。'), [
      ['finding-1-on-the-number-line', '由单位分数找一的位置', function (n, h) {
        var b = 3 + n % 9, offset = Math.floor(n / 9) % 3;
        return num('从 0 起向右数，第 1 格的坐标是 ' + fraction(1, b) + '。数到第几格正好是 1？', b,
          '要凑齐多少个相同的单位分数，才能组成 1？',
          '每格是 ' + fraction(1, b) + '，需要 ' + b + ' 格，因 ' + fraction(b, b) + ' 等于 1。',
          axis(h, b + offset + 1, null, { 0: 0, 1: '1/' + b }, '右侧第一小格标注单位分数。'));
      }],
      ['writing-fractions-as-whole-numbers', '把整除的分数改写成整数', function (n) {
        var b = 2 + n % 10, a = 2 + Math.floor(n / 10);
        return num(fraction(a * b, b) + ' 等于哪个整数？', a,
          '每 ' + b + ' 个相同的小份能拼成 1。', '共有 ' + a * b + ' 个小份，每 ' + b + ' 个为一组，所以有 ' + a + ' 个整体。');
      }]
    ]),
    level('比较与排序分数', card('同分母的分数可以直接比较份数，同分子的正分数可比较每份的大小。两者都不同时，可以通分后再比。',
      '正分母下，比较 a/b 与 c/d，可比较 ad 与 bc。', '比较 2/3 和 3/5',
      '15 是两个分母的公倍数。|2/3 = 10/15，3/5 = 9/15。|10 大于 9，所以 2/3 较大。', '同分子时，分母越大，每份越小。'), [
      ['comparing_fractions_1', '同分子或同分母比较', function (n) {
        var a = 2 + n % 8, b = a + 1 + Math.floor(n / 8) % 6, c = n % 2 ? b + 1 : b;
        var d = n % 2 ? a : a - 1;
        return compare(fraction(a, b) + ' □ ' + fraction(d, c), a * c, d * b,
          n % 2 ? '同分子时比较每一份的大小。' : '同分母时只比取了几份。',
          n % 2 ? b + ' 等份的每一份比 ' + c + ' 等份的每一份大。' : '两边单位分数相同，左边多取了一份。');
      }],
      ['comparing_fractions_2', '异分母分数通分比较', function (n) {
        var a = 2 + n % 8, b = a + 3, d = b + n % 2 + 1;
        var c = 1 + Math.floor(n / 8) % (d - 1);
        return compare(fraction(a, b) + ' □ ' + fraction(c, d), a * d, b * c,
          '换成同一个分母后，比较新的分子。',
          '取分母 ' + b * d + '，左边分子 ' + a * d + '，右边分子 ' + b * c + '。');
      }],
      ['ordering_fractions', '通分后排列三个分数', function (n) {
        var a = 3 + n % 13, b = 1 + Math.floor(n / 13) % 5;
        var d = a + b;
        var list = [(a - 1) + '/' + d, (2 * a - 1) + '/' + (2 * d), a + '/' + d];
        return ['sort', '从小到大排列 ' + [list[2], list[0], list[1]].join('、') + '。',
          list, options('把较小的分母扩大两倍，化成同一种单位分数。',
            '公分母是 ' + 2 * d + '，通分后按分子 ' + (2 * a - 2) + '、' + (2 * a - 1) + '、' + 2 * a + ' 的顺序排。')];
      }]
    ]),
    level('等值分数和公分母', card('将每个小份再等分，整体取到的范围保持不变。通分就是选共同的更小单位，好让两个分数能够直接比较或相加减。',
      'a/b = ka/kb（k 为正整数）。', '给 1/6 与 3/8 通分',
      '找 6 和 8 的公倍数，可取 24。|1/6 的分子和分母同乘 4，得 4/24。|3/8 同乘 3，得 9/24。', '分母变为几倍，分子也要随之变为几倍。'), [
      ['equivalent-fraction-models', '在同一数轴上找等值分数', function (n, h) {
        var b = 3 + n % 5, a = 1 + Math.floor(n / 5) % (b - 1), k = n % 2 ? 2 : 3;
        var labels = { 0: 0 };
        labels[b * k] = 1;
        return num('把 ' + fraction(a, b) + ' 放到图中等分后的刻度上。若新的分母是 ' + b * k + '，分子填多少？', a * k,
          '原来的一格现在包含多少小格？', '一格细分为 ' + k + ' 个小格，原来的 ' + a + ' 格就是 ' + a * k + ' 个小格。',
          axis(h, b * k, a * k, labels, '问号在等值位置，整段是从 0 到 1。'));
      }],
      ['common-denominators', '找两个分母的最小公倍数', function (n) {
        var a = 3 + n % 9, b = 2 + Math.floor(n / 9) % 10, lcm = a * b / gcd(a, b);
        return num(fraction(1, a) + ' 和 ' + fraction(1, b) + ' 通分，可用的最小公分母是多少？', lcm,
          '找同时是两分母倍数的最小正整数。',
          '最大公因数是 ' + gcd(a, b) + '，所以最小公倍数为 ' + a + ' × ' + b + ' ÷ ' + gcd(a, b) + ' = ' + lcm + '。');
      }]
    ]),
    level('分解与同分母加减', card('同分母的分数有相同的计数单位，可以合并或移走若干份。分解则把已知的份数拆给两个加数。',
      'a/d ± b/d = (a ± b)/d。', '计算 5/8 − 1/8',
      '两项都用八分之一作单位。|5 份去掉 1 份，余 4 份。|4/8 化成最简分数 1/2。', '分母说明每份多大，数字变化发生在分子。'), [
      ['decomposing-fractions', '将分数拆成两个同分母分数', function (n) {
        var b = 6 + n % 12, a = 3 + Math.floor(n / 12) % (b - 3);
        return num(fraction(a, b) + ' = ' + fraction(1, b) + ' + ' + fraction('□', b) + '。求 □。', a - 1,
          '两项合起来需要原来的份数。', '原来有 ' + a + ' 份，其中一项取 1 份，另一项应该取 ' + (a - 1) + ' 份。');
      }],
      ['adding_fractions_with_common_denominators', '合并同样大小的份', function (n) {
        var d = 5 + n % 13, a = 2 + Math.floor(n / 13) % 7, b = 1 + n % 5;
        return frac('计算 ' + fraction(a, d) + ' + ' + fraction(b, d) + '，用最简分数作答。', a + b, d,
          '只合并分子所数的份数。', '同样大小的份合成 ' + (a + b) + ' 个 ' + fraction(1, d) + '，所以先写 ' + fraction(a + b, d) + '，再约分。');
      }],
      ['subtracting_fractions_with_common_denominators', '从同分母分数中移走几份', function (n) {
        var d = 8 + n % 11, a = 4 + Math.floor(n / 11) % 4, b = 1 + n % 3;
        return frac('计算 ' + fraction(a, d) + ' − ' + fraction(b, d) + '，用最简分数作答。', a - b, d,
          '每一份的大小保持原样。', '拿走 ' + b + ' 个 ' + fraction(1, d) + ' 后还剩 ' + (a - b) + ' 份，写成 ' + fraction(a - b, d) + ' 并约分。');
      }]
    ]),
    level('带分数和假分数', card('带分数把数量分成整数部分和不足 1 的部分。化成假分数时，把整数部分也换成同样的单位分数。',
      'k 又 a/b = (kb + a)/b。', '把 2 又 3/5 写成假分数',
      '两个整体各是 5/5。|合成 10/5，再加上 3/5。|得到 13/5。', '整数部分要先乘分母，再加原分子。'), [
      ['converting_mixed_numbers_and_improper_fractions', '将整数部分拆成分数单位', function (n) {
        var k = 2 + n % 9, a = 1 + Math.floor(n / 9) % 4, b = 5 + n % 7;
        return frac('把 ' + k + ' 又 ' + fraction(a, b) + ' 写成最简假分数。', k * b + a, b,
          '每个整体含有 b 个 b 分之一。',
          k + ' 个整体含 ' + k * b + ' 份，加上 ' + a + ' 份得到 ' + fraction(k * b + a, b) + '，再约分。');
      }],
      ['comparing_improper_fractions_and_mixed_numbers', '把带分数和假分数化成同一形式', function (n) {
        var k = 2 + n % 9, b = 4 + Math.floor(n / 9) % 9, a = 2 + n % (b - 2), c = k * b + a + n % 3 - 1;
        return compare(fraction(c, b) + ' □ ' + k + ' 又 ' + fraction(a, b), c, k * b + a,
          '先把右侧整个换成假分数。', '右侧换成 ' + fraction(k * b + a, b) + '，于是可比较同分母的两个分子。');
      }]
    ])
  ];

  fractionLevels = fractionLevels.concat([
    level('同分母带分数加减', card('单位相同的分数部分可以直接运算。若分数部分不够减，把一个整数单位换成与它同分母的分数。',
      '1 = d/d，允许在整数和分数之间重组。', '算 3 又 1/6 − 1 又 5/6',
      '从 3 中拆出 1，原被减数变成 2 + 7/6。|整数部分算 2 − 1，分数部分算 7/6 − 5/6。|得到 1 又 2/6，也就是 4/3。', '借来的一个整体要从整数部分扣掉。'), [
      ['adding_subtracting_mixed_numbers_0.5', '同分母带分数不重组相加', function (n) {
        var a = 1 + n % 7, d = 7 + Math.floor(n / 7) % 9, b = 1 + n % 3, c = 2;
        return frac('计算 ' + a + ' 又 ' + fraction(b, d) + ' + 2 又 ' + fraction(c, d) + '，用最简假分数作答。',
          (a + 2) * d + b + c, d, '整数跟整数相加，同分母份数跟份数相加。',
          '整数和是 ' + (a + 2) + '，分数和是 ' + fraction(b + c, d) + '，最后将整数也换成同种份后约分。');
      }],
      ['adding-and-subtracting-mixed-numbers-with-like-denominators-2', '同分母带分数退一', function (n) {
        var a = 3 + n % 9, d = 5 + Math.floor(n / 9) % 9, b = 1 + n % 2, c = d - 1;
        return frac('计算 ' + a + ' 又 ' + fraction(b, d) + ' − 1 又 ' + fraction(c, d) + '，用最简分数作答。',
          (a - 1) * d + b - c, d, '分数部分不够减，先换出一个整体。',
          '从 ' + a + ' 个整体借 1 个，分数部分变成 ' + fraction(b + d, d) + '。减去 ' + fraction(c, d) +
          ' 后剩 ' + fraction(b + d - c, d) + '，整数部分还有 ' + (a - 2) + '，合起来约分。');
      }]
    ]),
    level('异分母分数加减', card('分母不同时，两个分数的每一份大小不同。先找到共同的分母，才能把分子作为同一种份数运算。',
      'a/b ± c/d = (ad ± bc)/(bd)。', '算 3/4 + 1/6',
      '选共同分母 12。|3/4 = 9/12，1/6 = 2/12。|把 9 份和 2 份合起来，得 11/12。', '通分时分子也变，运算完成才约分。'), [
      ['adding_fractions', '异分母分数通分相加', function (n) { return fractionSum(n, false); }],
      ['subtracting_fractions', '异分母分数通分相减', function (n) { return fractionSum(n, true); }],
      ['adding-and-subtracting-fractions-with-unlike-denominators', '三项异分母分数加减', function (n) {
        var d = 4 + n % 9, a = 1 + Math.floor(n / 9) % d;
        return frac('计算 ' + fraction(a, d) + ' + ' + fraction(1, 2 * d) + ' − ' + fraction(1, 4 * d) + '。',
          4 * a + 1, 4 * d, '第三项的分母恰好是前两项分母的倍数。',
          '统一成 ' + 4 * d + ' 分之一，分子成了 ' + 4 * a + '、2 和 1，算 ' + 4 * a + ' + 2 − 1，再约分。');
      }]
    ]),
    level('异分母带分数运算', card('带分数可以把整数和分数分别处理，也可先化为假分数再通分。分开处理时，分数的和达到 1 或被减数的分数部分太小时要重组。',
      '整项先化假分数，可统一按分数加减。', '算 4 又 1/3 − 2 又 3/4',
      '通分得 4 又 4/12 减 2 又 9/12。|被减数重组成 3 + 16/12。|得 1 又 7/12，即 19/12。', '退 1 应换成与公分母一致的单位。'), [
      ['adding_subtracting_mixed_numbers_1', '异分母带分数不重组相加', function (n) {
        var a = 2 + n % 8, b = 4 + Math.floor(n / 8) % 9, d = b + 1;
        return frac('计算 ' + a + ' 又 ' + fraction(1, b) + ' + 1 又 ' + fraction(1, d) + '，用最简假分数作答。',
          (a + 1) * b * d + b + d, b * d, '整数部分先相加，小分数的单位用公分母统一。',
          '正整数部分合成 ' + (a + 1) + '。两个小分数通分后得 ' + fraction(b + d, b * d) +
          '，不足 1，合成假分数后约分。');
      }],
      ['adding-and-subtracting-mixed-numbers-with-unlike-denominators-2', '异分母带分数退一', function (n) {
        var a = 3 + n % 9, b = 4 + Math.floor(n / 9) % 9, d = b + 1;
        return frac('计算 ' + a + ' 又 ' + fraction(1, d) + ' − 1 又 ' + fraction(2, b) + '，用最简分数作答。',
          (a - 1) * b * d + b - 2 * d, b * d, '通分后比较分子，决定是否从整数退一。',
          '通分后分子分别是 ' + b + ' 和 ' + 2 * d + '，前者较小。从整数部分转来 ' + b * d +
          ' 份再减，整数部分最终为 ' + (a - 2) + '，合起来约分。');
      }]
    ]),
    level('分数乘整数', card('整数乘法表示取固定量的若干份。每份本身是一个分数时，重复相加只增加分子记录的份数。',
      'k × (a/b) = ka/b。', '算 4 × 3/7',
      '一份有 3 个七分之一。|四份有 12 个七分之一。|所以结果是 12/7。', '求总量时，每个小份仍然是七分之一。'), [
      ['multiplying_fractions_by_integers', '把几份相同的分数合并', function (n) {
        var a = 2 + n % 7, b = 7 + Math.floor(n / 7) % 9, k = 2 + n % 8;
        return frac('计算 ' + k + ' × ' + fraction(a, b) + '，用最简分数作答。', k * a, b,
          '数一下合计有多少个相同的单位分数。',
          '共 ' + k + ' 份，每份是 ' + a + ' 个 ' + fraction(1, b) + '，合成 ' + fraction(k * a, b) + ' 后约分。');
      }],
      ['multiplying-fractions-and-whole-numbers-intuition', '在纸带模型上累加分数', function (n, h) {
        var b = 4 + n % 8, a = 1 + Math.floor(n / 8) % 3;
        return frac('每条纸带表示 1，三条取同样多。图中画出了其中一条，三条合计取多少？', 3 * a, b,
          '先用图读出每条取了多少，再乘 3。',
          '每条取 ' + fraction(a, b) + '，三条合起来是 ' + fraction(3 * a, b) + '，可再约分。',
          grid(h, b, 1, a, '一条纸带的取用量模型，每条纸带的取用量均相同。'));
      }],
      ['understanding-multiplying-fractions-and-whole-numbers', '识别等值的乘法表达式', function (n) {
        var a = 2 + n % 7, b = 9 + Math.floor(n / 7) % 9, k = 2 + n % 5;
        return pick('取 ' + k + ' 次 ' + fraction(a, b) + '，等于取几次 ' + fraction(1, b) + '？',
          k * a + ' 次', [(k * a + 1) + ' 次', (k * a - 1) + ' 次'],
          '每次取用含有几个单位分数？', '每次含 ' + a + ' 个这样的单位，取 ' + k + ' 次就有 ' + k * a + ' 个。');
      }]
    ]),
    level('缩放与重叠面积', card('取一个正数的真分数倍，相当于只取其中一部分。面积模型把“取一部分的另一部分”画作两次取色的重叠区。',
      '正数 x 乘 0 和 1 之间的数，结果介于 0 和 x 之间。', '取 2/3 的 1/4',
      '把整张纸分 3 列，先取 2 列。|每列再分 4 份，只取其中一行。|重叠是总计 12 格中的 2 格，即 1/6。', '比较缩放大小时，先确认被缩放的数为正。'), [
      ['fraction-multiplication-as-scaling', '判断乘分数后的大小变化', function (n) {
        var a = 8 + n % 24, b = 3 + Math.floor(n / 8) % 9, c = b + n % 3 - 1;
        return compare(a + ' × ' + fraction(c, b) + ' □ ' + a, a * c, a * b,
          '看第二个因数和 1 的关系。',
          '原数为正，乘数是 ' + fraction(c, b) + '，它 ' + (c === b ? '恰好等于 1' : c > b ? '大于 1，表示超过一整份' : '小于 1，只取其中一部分') + '。');
      }],
      ['understanding-multiplying-fractions-by-fractions', '用格子解释两次取分数', function (n, h) {
        var w = 3 + n % 7, r = 2 + Math.floor(n / 7) % 7, a = 1 + n % (w - 1);
        return frac('先取 ' + w + ' 列中的前 ' + a + ' 列，再只取 ' + r + ' 行中的第一行。' +
          '图中蓝色重叠区域占整张图的几分之几？', a, w * r,
          '每小格占整张图的几分之一？',
          '有 ' + w * r + ' 个等大小格，重叠处有 ' + a + ' 格，所以为 ' + fraction(a, w * r) + '，再约分。',
          grid(h, w, r, a, '横纵两次等分形成方格，蓝色为两次选择的重叠区域。'));
      }]
    ]),
    level('分数积与面积', card('分数相乘时，分母相乘确定整个被分成多少小份，分子相乘确定取了几个小份。带分数可先换成假分数。',
      '(a/b) × (c/d) = ac/bd。', '求 3/4 米乘 2/5 米的面积',
      '边长分别用四分之一米和五分之一米表示。|面积为 3 × 2 个二十分之一平方米。|6/20 平方米化简为 3/10 平方米。', '面积单位应写平方单位。'), [
      ['multiplying_fractions_0.5', '分子和分母分别相乘', function (n) {
        var a = 2 + n % 7, b = 3 + Math.floor(n / 7) % 9, c = a + 1, d = b + 2;
        return frac('计算 ' + fraction(a, c) + ' × ' + fraction(b, d) + '，用最简分数作答。', a * b, c * d,
          '可以交叉约分，也可以先乘积再统一约分。',
          '分子相乘为 ' + a * b + '，分母相乘为 ' + c * d + '，再同除以最大公因数 ' + gcd(a * b, c * d) + '。');
      }],
      ['area-of-rectangles-with-fractional-side-lengths', '用分数边长求面积', function (n) {
        var a = 1 + n % 8, b = 2 + Math.floor(n / 8) % 9;
        return frac('长方形边长分别是 ' + fraction(a, a + 2) + ' 米和 ' + fraction(b, b + 1) + ' 米。面积是多少平方米？',
          a * b, (a + 2) * (b + 1), '计算长乘宽，把答案写成最简分数。',
          '长与宽相乘，得到 ' + fraction(a * b, (a + 2) * (b + 1)) + ' 平方米，再约分。');
      }],
      ['multiplying_mixed_numbers_1', '带分数化假分数后相乘', function (n) {
        var a = 2 + n % 9, b = 3 + Math.floor(n / 9) % 7;
        return frac('计算 ' + a + ' 又 ' + fraction(1, b) + ' × 1 又 ' + fraction(2, 3) + '，用最简假分数作答。',
          (a * b + 1) * 5, b * 3, '把两个整数部分都换成各自的分数单位。',
          '先化成 ' + fraction(a * b + 1, b) + ' 与 ' + fraction(5, 3) + '，再按分子、分母分别相乘并约分。');
      }]
    ]),
    level('分数应用与平均分', card('“某个量的几分之几”用分数乘法表示。“把总量平均分给若干份”用除法表示，商也能直接写成分数。',
      '取 A 的 b/c 得 A × b/c；a ÷ b = a/b（b 不为 0）。', '四人平分三升水',
      '每升先分为 4 份，每份 1/4 升。|每人从三升中各拿一份。|每人拿到 3/4 升。', '平均分时，总量是分子，份数是分母。'), [
      ['multiplying-fractions-by-fractions-word-problems', '求已知分数的一部分', function (n) {
        var a = 2 + n % 8, b = 1 + Math.floor(n / 8) % 8;
        return frac('瓶里有 ' + fraction(a, a + 1) + ' 升水，喝掉其中的 ' + fraction(b, b + 2) + '。喝掉多少升？',
          a * b, (a + 1) * (b + 2), '第二个分数是占瓶中现有水量的比例。',
          '把现有体积乘喝掉的比例，得到 ' + fraction(a * b, (a + 1) * (b + 2)) + ' 升，再约分。');
      }],
      ['understanding-fractions-as-division', '把整数除法写成分数', function (n) {
        var a = 1 + n % 10, b = a + 1 + Math.floor(n / 10) % 9;
        return frac(a + ' ÷ ' + b + ' 的商用最简分数怎么写？', a, b,
          '除法的被除数写在分数线上面。',
          '把 ' + a + ' 个整单位分为 ' + b + ' 份，每份就是 ' + fraction(a, b) + '，再约分。');
      }],
      ['understanding-fractions-as-division--word-problems', '平均分配得到分数', function (n) {
        var a = 2 + n % 12, b = a + 2 + Math.floor(n / 12);
        return frac(a + ' 米绳平均剪成 ' + b + ' 段，每段多少米？用最简分数作答。', a, b,
          '每段长度等于总长除以总段数。',
          '写作 ' + a + ' ÷ ' + b + ' = ' + fraction(a, b) + ' 米，分子分母可同除以公因数。');
      }]
    ]),
    level('把一个单位分数再分', card('单位分数再平均分，说明是在原等分基础上细分。原分母乘细分份数，就是整单位最终的小份数。',
      '(1/b) ÷ k = 1/(bk)。', '把 1/3 平均分成四份',
      '原来一个整体分成 3 份。|每份再分成 4 小份，整个就有 12 小份。|其中一小份是 1/12。', '每小份相对原整体会更小，所以分母变大。'), [
      ['dividing-fractions-by-whole-numbers-introduction', '用细分网格解释分数除法', function (n, h) {
        var b = 3 + n % 8, k = 2 + Math.floor(n / 8) % 6;
        return frac('整图是 1。涂色行是 ' + fraction(1, b) + '，将这行均分成 ' + k + ' 小格。一小格占整个图的几分之几？',
          1, b * k, '同时数出图的行数和每行小格数。',
          '整图被划成 ' + b + ' 行，每行 ' + k + ' 小格，整个共有 ' + b * k + ' 个等大小格。',
          grid(h, k, b, k, '整图被分成等大的小格，其中整整一行填色。'));
      }],
      ['dividing_fractions_0.5', '单位分数除以整数', function (n) {
        var b = 3 + n % 13, k = 2 + Math.floor(n / 13) % 8;
        return frac('计算 ' + fraction(1, b) + ' ÷ ' + k + '。', 1, b * k,
          '把原来的一份继续等分。',
          '整单位先分为 ' + b + ' 份，再把每份分为 ' + k + ' 小份，一个小份就是 ' + fraction(1, b * k) + '。');
      }]
    ]),
    level('除以分数与带分数', card('分数除法可以问一个量中包含多少份给定的小份。先统一单位也能看出，除以一个分数相当于乘它的倒数。',
      '(a/b) ÷ (c/d) = (a/b) × (d/c)，c 不为 0。', '算 3/4 ÷ 1/6',
      '同分母写成 9/12 ÷ 2/12。|两项都用十二分之一作单位，可比较成 9 ÷ 2。|结果 9/2，也等于 3/4 × 6。', '取倒数的是除数，被除数保持原值。'), [
      ['dividing_fractions_1.5', '除以分数等于乘其倒数', function (n) {
        var a = 2 + n % 9, b = 2 + Math.floor(n / 9) % 10;
        return frac('计算 ' + fraction(a, a + 1) + ' ÷ ' + fraction(b, b + 2) + '，用最简分数作答。',
          a * (b + 2), (a + 1) * b, '将第二个分数上下互换，再改变运算符号。',
          '乘以倒数 ' + fraction(b + 2, b) + ' 后得到 ' + fraction(a * (b + 2), (a + 1) * b) + '，最后约分。');
      }],
      ['divide-mixed-numbers', '带分数各化为假分数再相除', function (n) {
        var a = 2 + n % 9, b = 3 + Math.floor(n / 9) % 9;
        return frac('计算 ' + a + ' 又 ' + fraction(1, b) + ' ÷ 1 又 ' + fraction(1, 2) + '，用最简分数作答。',
          (a * b + 1) * 2, b * 3, '先把两个数分别写成一个分数。',
          '被除数为 ' + fraction(a * b + 1, b) + '，除数为 ' + fraction(3, 2) +
          '。保留前者，乘除数的倒数 ' + fraction(2, 3) + ' 后约分。');
      }],
      ['dividing-fractions-by-fractions-word-problems', '在配方中求分数倍数', function (n) {
        var a = 2 + n % 8, b = 2 + Math.floor(n / 8) % 9;
        return frac('一整份配方需 ' + fraction(1, b) + ' 千克面粉。手头 ' + fraction(a, a + 2) +
          ' 千克面粉能做配方的多少倍？倍数可以是分数。', a * b, a + 2,
          '用手头的量除以一整份配方的用量。',
          '除以 ' + fraction(1, b) + ' 就是乘 ' + b + '，得 ' + fraction(a * b, a + 2) + ' 倍，再约分。');
      }]
    ])
  ]);

  unit('arith-review-fractions', '分数', '🍰', '从单位分数出发，用等分、通分和倒数理解分数四则运算。',
    ['等分书峰', '分数星湾', '单位舟', '通分岛'], [
      ['看清单位一', '分母表示一个整体等分成的份数。分子数的是取得的小份，分子超过分母时，得到的量超过 1。'],
      ['等值与约分', '把每份继续细分不会改变总量，所以分子、分母可以同乘相同的正整数。反向合并小份就是约分，同除以最大公因数便得到最简分数。'],
      ['加减先对齐单位', '比较或加减分数前，可用公分母把每份变得一样大。带分数可把整数换成同样大小的分数份。'],
      ['乘除的意义', '乘分数表示按比例取一部分或多于一整份。除以分数问能量出多少个这样的份，计算时可乘除数的倒数。']
    ], fractionLevels, level('分数总复习', card('先找清整体和一个小份的大小。计算前判断是求和差、按比例取量，还是求能分多少份，最后约分或用逆运算检验。',
      '相同单位的份数才能直接加减；除以非零分数等于乘其倒数。', '量出 3/4 升中有几个 1/8 升',
      '把 3/4 升通分成 6/8 升。|每份 1/8 升，能量出 6 份。|也可用 3/4 × 8 = 6 验算。', '除法中要区分每份的量和能分出的份数。'),
    [[2, 2], [5, 2], [9, 2], [10, 3], [14, 2], [17, 3]]));

  function tenths(n) { return (n / 10).toFixed(1); }
  function hundredths(n) { return (n / 100).toFixed(2); }

  function decimalLine(h, start, mark, step, format) {
    var labels = { 0: format(start), 10: format(start + 10 * step) };
    return axis(h, 10, mark, labels, '从 ' + labels[0] + ' 到 ' + labels[10] + ' 平均分成十格。');
  }

  unit('arith-review-decimals', '小数', '📏', '在方格与数轴上看位值，用整数单位推导小数加减。',
    ['小数书原', '十格星盘', '百格场', '小数桥'], [
      ['小数的计数单位', '十分位是把 1 分成 10 份，百分位是把 1 分成 100 份。小数点右边的数字逐个读。'],
      ['数轴上的刻度', '先看两个已知刻度的差，再除以中间的间隔数。每一小格的长度由这张图决定。'],
      ['小数与分数', '有限小数可写成分母为 10、100 等的分数。用小数位数确定分母后，还可以约成最简分数。'],
      ['对齐按单位计算', '相同单位才能直接相加减，必要时可在小数末尾补零。跨过一个整单位时，可用凑整或交换十进制单位。']
    ], [
      level('小数读写与百格图', card('小数点把整数部分与不足一个整体的部分分开。百格图中每一整板表示 1，单格表示 0.01。',
        '1 格 = 1/100 = 0.01，10 格 = 0.10。', '读 1.36 的百格图',
        '第一板涂满，对应 1。|第二板涂 36 格，对应 0.36。|合起来是 1.36，读作一点三六。', '小数点右侧的零也要按所在位置读出。'), [
        ['decimals-in-words', '按中文小数读法选择数字', function (n) {
          var whole = 1 + n % 9, a = 1 + Math.floor(n / 9) % 9, b = (a + n % 5 + 1) % 10;
          var digits = '零一二三四五六七八九', total = 100 * whole + 10 * a + b;
          return pick('「' + chinese(whole) + '点' + digits.charAt(a) + digits.charAt(b) + '」写成哪个小数？',
            hundredths(total), [hundredths(100 * whole + 10 * b + a), hundredths(total + 100)],
            '小数点后每听到一个数字，就写入下一位。',
            '整数部分为 ' + whole + '，小数点后先写 ' + a + ' 再写 ' + b + '，得到 ' + hundredths(total) + '。');
        }],
        ['decimal-intuition-with-grids', '读出超过一的百格图', function (n, h) {
          var a = 101 + n % 99;
          return num('每块百格板表示 1，写出蓝色面积对应的小数。', hundredths(a),
            '先数整板，再数单格，每个单格是百分之一。',
            '第一板是 1，第二板有 ' + (a - 100) + ' 格，是 ' + hundredths(a - 100) + '，总和为 ' + hundredths(a) + '。',
            grid(h, 10, 10, a, '两块百格板，第一板全蓝。', 2));
        }]
      ]),
      level('数轴上的十分位', card('两个相邻整数相差 1。把这个间隔均分成十格，每一格就代表 0.1。',
        '起点 + 格数 × 0.1 = 刻度值。', '从 3 向右数七小格',
        '一个单位分十份。|七小格是 0.7。|从 3 出发加 0.7 到 3.7。', '如果起点不是 0，别漏加起点。'), [
        ['decimals-on-the-number-line-1', '在整数区间读一位小数', function (n, h) {
          var whole = 1 + n % 8, k = 1 + Math.floor(n / 8) % 9;
          return num('从左边的整数起数，问号对应哪个一位小数？', tenths(10 * whole + k),
            '两端相差 1，先判断每格走多少。',
            '从 ' + whole + ' 向右 ' + k + ' 格，增加 ' + tenths(k) + '，所以是 ' + tenths(10 * whole + k) + '。',
            decimalLine(h, 10 * whole, k, 1, tenths));
        }],
        ['decimals_on_the_number_line_1', '辨认十分之几的相对位置', function (n, h) {
          var whole = n % 4, k = 1 + Math.floor(n / 4) % 9;
          return num('图中问号比左端刻度大多少？用一位小数表示。', tenths(k),
            '问的是相对左端的增加量。', '每格为 0.1，问号向右 ' + k + ' 格，坐标差是 ' + tenths(k) + '。',
            decimalLine(h, 10 * whole, k, 1, tenths));
        }]
      ]),
      level('数轴上的百分位', card('相邻十分位相差 0.1，均分为十格后每格相差 0.01。读点时先判断所在的十分位区间。',
        '0.10 ÷ 10 = 0.01。', '读 0.4 后第 3 个小格',
        '把 0.4 写成 0.40。|往右增加三个 0.01，合计 0.03。|读数为 0.43。', '看清标注刻度再判断步长。'), [
        ['decimals-on-the-number-line--hundredths-0-1', '读 0 到 0.1 的百分位刻度', function (n, h) {
          var k = 1 + n % 9, item = ['标记点', '问号处', '红点'][Math.floor(n / 9) % 3];
          return num('这段数轴从 0 到 0.10。' + item + '对应的小数是多少？', hundredths(k),
            '先求 0.10 的十分之一。',
            '每格是 0.01，从 0 数 ' + k + ' 格就是 ' + hundredths(k) + '。',
            decimalLine(h, 0, k, 1, hundredths));
        }],
        ['decimals_on_the_number_line_2', '从非零十分位起读百分位', function (n, h) {
          var a = 10 * (1 + n % 9), k = 1 + Math.floor(n / 9) % 9;
          return num('读出问号所在刻度，用两位小数作答。', hundredths(a + k),
            '起点含有整十个百分之一，还要加上图中跨过的小格数。',
            hundredths(a) + ' 加 ' + k + ' 个 0.01 得 ' + hundredths(a + k) + '。',
            decimalLine(h, a, k, 1, hundredths));
        }]
      ]),
      level('小数与分数互化', card('一位小数记录多少个十分之一，两位小数记录多少个百分之一。相同的坐标可用小数或最简分数表示。',
        '0.26 = 26/100 = 13/50。', '把 0.45 化为最简分数',
        '0.45 是 45 个百分之一。|写成 45/100。|分子分母同除以 5，得到 9/20。', '根据小数位数决定初始分母，再约分。'), [
        ['converting_fractions_to_decimals_0.5', '把十进分数写成小数', function (n) {
          var onePlace = n % 3 === 0, a = onePlace ? 1 + Math.floor(n / 3) % 17 : 1 + n % 99;
          var b = onePlace ? 10 : 100, value = onePlace ? tenths(a) : hundredths(a);
          return num('把 ' + fraction(a, b) + ' 写成小数。', value,
            '分母告诉你要用十分位还是百分位。', '共有 ' + a + ' 个 ' + fraction(1, b) + '，按位写出就是 ' + value + '。');
        }],
        ['fraction-decimal-intuition', '给同一数轴刻度换一种写法', function (n, h) {
          var a = 10 * (1 + n % 8), k = 1 + Math.floor(n / 8) % 9;
          return frac('问号的位置可用小数或分数表示。写出它的最简分数。', a + k, 100,
            '先按百分位数出从 0 到该点有几个百分之一。',
            '由左端 ' + hundredths(a) + ' 再走 ' + k + ' 个百分之一，得到 ' +
            hundredths(a + k) + '，也就是 ' + fraction(a + k, 100) + '，最后约分。',
            decimalLine(h, a, k, 1, hundredths));
        }],
        ['converting_decimals_to_fractions_1', '把有限小数约成最简分数', function (n) {
          var a = 2 + n % 97;
          return frac('把 ' + hundredths(a) + ' 写成最简分数。', a, 100,
            '先写成以 100 为分母的分数。',
            '原数表示 ' + a + ' 个百分之一。' + fraction(a, 100) + ' 的分子与分母同除以 ' + gcd(a, 100) + '。');
        }]
      ]),
      level('十分位心算加法', card('把一位小数当作一定数量的十分之一，能保留整数加法的方法。若十分之一凑满十个，就兑换一个整体。',
        '0.7 + 0.5 = (7 + 5)/10。', '算 2.8 + 0.6',
        '整数部分有 2 个一。|8 个十分之一加 6 个十分之一，合成 1 个一和 4 个十分之一。|总计 3.4。', '十分位满十进到个位。'), [
        ['adding-decimals-without-the-standard-algorithm-1', '两个一位小数凑整', function (n) {
          var a = 3 + n % 7, b = 2 + Math.floor(n / 7) % 8;
          return num(tenths(a) + ' + ' + tenths(b) + ' = □。', tenths(a + b),
            '把一位小数换成若干个十分之一。',
            a + ' 个十分之一和 ' + b + ' 个十分之一相加，得到 ' + (a + b) + ' 个十分之一，即 ' + tenths(a + b) + '。');
        }],
        ['adding-decimals-without-the-standard-algorithm-2', '一位小数加整数', function (n) {
          var a = 11 + n % 85, b = 2 + Math.floor(n / 8);
          return num(tenths(a) + ' + ' + b + ' = □。', tenths(a + 10 * b),
            '加整数相当于只增加整单位。',
            '整数部分从 ' + Math.floor(a / 10) + ' 增加到 ' + (Math.floor(a / 10) + b) +
            '，十分位仍是 ' + a % 10 + '，所以得到 ' + tenths(a + 10 * b) + '。');
        }],
        ['adding-decimals-without-the-standard-algorithm-3', '带整数部分的一位小数相加', function (n) {
          var a = 13 + n % 71, b = 14 + Math.floor(n / 5) % 21;
          return num(tenths(a) + ' + ' + tenths(b) + ' = □。', tenths(a + b),
            '可以先合整数，再把两个十分位加起来。',
            '整数部分合计 ' + (Math.floor(a / 10) + Math.floor(b / 10)) + '，再加 ' + (a % 10 + b % 10) +
            ' 个十分之一，得到 ' + tenths(a + b) + '。');
        }]
      ]),
      level('百分位心算加法', card('两位小数包含若干个百分之一。把数换成整数个百分之一来算，可以避免把十分位和百分位混在一起。',
        '0.58 + 0.16 = (58 + 16)/100 = 0.74。', '算 1.38 + 0.9',
        '将 0.9 写成 0.90。|138 个百分之一加 90 个百分之一得 228 个百分之一。|转回小数 2.28。', '补零补在小数末尾，数值才保持相同。'), [
        ['adding-decimals-without-the-standard-algorithm-6', '求和小于一的百分位加法', function (n) {
          var a = 11 + n % 52, b = 3 + Math.floor(n / 5) % 32;
          return num(hundredths(a) + ' + ' + hundredths(b) + ' = □。', hundredths(a + b),
            '两项都可改成百分之一的个数。',
            a + ' + ' + b + ' = ' + (a + b) + '，还不足 100 个百分之一，写回 ' + hundredths(a + b) + '。');
        }],
        ['adding-decimals-without-the-standard-algorithm-4', '两位小数加整数', function (n) {
          var a = 130 + 3 * n, b = 3 + n % 9;
          return num(hundredths(a) + ' + ' + b + ' = □。', hundredths(a + 100 * b),
            '把整数换成相同的百分之一单位。',
            b + ' 等于 ' + 100 * b + ' 个百分之一，加上原有的 ' + a + ' 个，合成 ' + hundredths(a + 100 * b) + '。');
        }],
        ['adding-decimals-without-the-standard-algorithm-5', '跨整单位的两位小数加法', function (n) {
          var a = 57 + n % 41, b = 101 - a + Math.floor(n / 6) % 23;
          return num(hundredths(a) + ' + ' + hundredths(b) + ' = □。', hundredths(a + b),
            '拆出一部分先把第一个数凑到 1。',
            '先从第二个数取 ' + hundredths(100 - a) + '，与第一个数相加得到 1，再加剩余的 ' +
            hundredths(a + b - 100) + '，得 ' + hundredths(a + b) + '。');
        }]
      ]),
      level('小数加减应用', card('先把同一单位的量对齐，再决定每一步是增加还是减少。用以分或厘米为单位的整数计算，也是处理有限小数的方法。',
        '终量 = 初始量 + 增加量 − 减少量。', '计算购买后的余额',
        '原有 15.50 元，花 6.75 元。|换成分，算 1550 − 675 = 875 分。|换回元得 8.75 元。', '药量、长度、金额等题都要先检查单位是否相同。'), [
        ['adding_and_subtracting_decimals_word_problems', '用两步小数运算求余额', function (n) {
          var a = 860 + 4 * n, b = 150 + n % 81, c = 309 + n % 94;
          return num('账户有 ' + hundredths(a) + ' 元，收到 ' + hundredths(b) + ' 元后花去 ' + hundredths(c) +
            ' 元。还剩多少元？', hundredths(a + b - c),
            '全换成分，先加收入再减支出。',
            a + ' + ' + b + ' − ' + c + ' = ' + (a + b - c) + ' 分，换回元得到 ' + hundredths(a + b - c) + ' 元。');
        }],
        [null, '用小数差求不足的长度', function (n) {
          var a = 170 + 3 * n, b = 10 + n % 87;
          return num('展板需要 ' + hundredths(a) + ' 米的边条，已经装了 ' + hundredths(a - b) + ' 米。还差多少米？',
            hundredths(b), '一米等于一百厘米，先用厘米求差。',
            a + ' 厘米减 ' + (a - b) + ' 厘米，差 ' + b + ' 厘米，也就是 ' + hundredths(b) + ' 米。');
        }]
      ])
    ], level('小数总复习', card('先辨别十分位、百分位和整数位。数轴用步长判断位值，加减时把各项统一到同一单位。',
      '1.20 = 120/100，其整数部分和小数部分可按位拆开。', '求 1.20 + 0.35 − 0.7',
      '统一为百分之一的个数：120、35、70。|120 + 35 − 70 = 85。|写回小数 0.85，也可化成 17/20。', '对齐的是小数点，低位可在末尾补零。'),
    [[1, 2], [2, 1], [3, 2], [4, 3], [6, 3], [7, 1]]));

  global.MathContent.register('arith', {
    id: 'arith', slug: 'arithmetic-home', title: '算术', order: 9.5,
    khanRef: '可汗中文版 · 算术（所有内容）',
    khanUrl: 'https://zh.khanacademy.org/math/arithmetic-home',
    realm: { ascend: '算术书山', galaxy: '算术星域' }, units: units, skills: skills
  });
})(window);
