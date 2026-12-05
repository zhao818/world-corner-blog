/* 数学冒险课程内容：幼儿园。按可汗学院中文版 3 个单元组织，覆盖 30 个练习。 */
(function (global) {
  'use strict';

  var skills = {};
  var units = [];
  var colors = ['#bf2438', '#1765bf', '#137858', '#7432ae', '#a34b00'];
  var fruit = [['🍎', '苹果', '个'], ['🍐', '梨', '个'], ['🍓', '草莓', '颗'], ['🍊', '橘子', '个']];
  var animals = [['🐦', '小鸟', '只'], ['🦋', '蝴蝶', '只'], ['🐝', '蜜蜂', '只']];

  function skill(name, title, make) {
    var id = 'gk_' + name;
    skills[id] = { title: title, make: function (h) { return make(h, id); } };
  }

  function options(hint, explanationHtml, visualHtml) {
    return { hint: hint, explanationHtml: explanationHtml, visualHtml: visualHtml };
  }

  function choice(h, id, prompt, answer, wrong, opts) {
    opts.optionLimit = wrong.length + 1;
    return h.choice(id, prompt, answer, wrong, opts);
  }

  function nearby(answer, max) {
    if (answer === 0) return [1, 2];
    if (answer === max) return [max - 1, max - 2];
    return [answer - 1, answer + 1];
  }

  function label(value, x, y, size, color) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size +
      '" font-weight="700" fill="' + (color || '#24334a') + '">' + value + '</text>';
  }

  function tokens(count, icon) {
    return new Array(count + 1).join(icon);
  }

  // 圆点和物品每排最多五个，也可加上格框。
  function objects(count, icon, color, x, y, step, cells, skipped) {
    var result = '';
    for (var i = 0; i < Math.max(count, cells || 0); i++) {
      var cx = x + (i % 5) * step;
      var cy = y + Math.floor(i / 5) * step;
      if (i < cells) {
        result += '<rect x="' + (cx - step / 2) + '" y="' + (cy - step / 2) + '" width="' + step +
          '" height="' + step + '" fill="white" stroke="#8293a9"/>';
      }
      if (i >= count) continue;
      if (icon === '●') {
        result += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (step / 4) + '" fill="' + color + '"/>';
      } else {
        result += label(icon, cx, cy + step / 4, step * 0.72, color);
      }
      if (i >= count - (skipped || 0)) {
        result += '<path d="M' + (cx - step / 3) + ' ' + (cy + step / 3) + 'l' + (2 * step / 3) + ' ' +
          (-2 * step / 3) + '" stroke="#a61d35" stroke-width="3" stroke-linecap="round"/>';
      }
    }
    return result;
  }

  function rows(h, groups, description) {
    var step = groups.length > 2 ? 15 : 21;
    var rowHeight = groups.length > 2 ? 44 : 61;
    var picture = groups.map(function (g, i) {
      var y = 23 + i * rowHeight;
      return label(g[0], 49, y + (g[1] > 5 ? 17 : 5), 15) +
        objects(g[1], g[2], g[3], 91, y, step, g[4], g[5]);
    }).join('');
    return h.svg(picture, description);
  }

  function numberStrip(h, entries, color, description) {
    var picture = entries.map(function (value, i) {
      var x = 63 + i * 57;
      return '<rect x="' + (x - 23) + '" y="51" width="46" height="48" rx="9" fill="white" stroke="' +
        color + '" stroke-width="3"/>' + label(value, x, 83, 24, color);
    }).join('');
    return h.svg(picture, description);
  }

  function paint(h, id, prompt, total, count, unitLabel, opts) {
    opts.totalCells = total;
    opts.targetCells = count;
    opts.cellStepValue = 1;
    opts.unitLabel = unitLabel;
    return h.bar(id, prompt, opts);
  }

  function card(intro, formulaHtml, exampleTitle, exampleSteps, tip) {
    return { intro: intro, formulaHtml: formulaHtml, exampleTitle: exampleTitle, exampleSteps: exampleSteps, tip: tip };
  }

  function level(title, icon, names, khan, lesson) {
    return {
      title: title, icon: icon, skills: names.split(' ').map(function (name) { return 'gk_' + name; }),
      khan: khan ? khan.split(' ') : [], lesson: lesson, isBoss: !khan
    };
  }

  function unit(n, khan, title, icon, subtitle, ascend, galaxy, landmarks, guide, levels) {
    var id = 'gk_u' + n;
    levels.forEach(function (item, i) {
      item.id = id + (item.isBoss ? '_boss' : '_l' + (i + 1));
    });
    return {
      id: id, khan: khan, title: title, icon: icon, subtitle: subtitle,
      realm: { ascend: ascend, galaxy: galaxy },
      landmarks: landmarks.map(function (item) { return { ico: item[0], text: item[1] }; }),
      guidebook: guide.map(function (item) { return { title: item[0], body: item[1] }; }),
      levels: levels
    };
  }

  // 单元一：数数与数位
  skill('count_out', '按数涂格', function (h, id) {
    var n = h.int(id, 1, 20);
    var item = h.pick(fruit);
    var color = h.pick(colors);
    var picture = objects(0, item[0], color, 70, 49, 22, 10);
    if (n > 10) picture += objects(0, item[0], color, 70, 108, 22, 10);
    picture += label(item[0], 120, 25, 22, color);
    return paint(h, id, '涂出' + n + '格。', n > 10 ? 20 : 10, n, '格',
      options('涂一格，数一个。数到题目给的数就停。',
        n > 10 ? '先涂满 10 格，再涂 ' + (n - 10) + ' 格，一共 ' + n + ' 格。' :
          '从第一格数到第 ' + n + ' 格，一共涂 ' + n + ' 格。',
        h.svg(picture, '图上有' + (n > 10 ? '两张空的十格阵。' : '一张空的十格阵。'))));
  });

  skill('count_objects', '按顺序数点', function (h, id) {
    var n = h.int(id, 1, 20);
    var picture = objects(n, '●', h.pick(colors), 64, 34, 28);
    return choice(h, id, '有几个点？', n, nearby(n, 20),
      options('从上往下数，每排从左数到右。',
        (n > 5 ? '每满一排有 5 个点。数完一排，接着数下一排。' : '沿着这一排，一个点数一次。') +
          '最后数到 ' + n + '。', h.svg(picture, '按行排开的圆点。')));
  });

  skill('neighbor', '多一少一', function (h, id) {
    var n = h.int(id, 2, 19);
    var change = h.pick([1, -1]);
    var picture = objects(n, '●', h.pick(colors), 64, 34, 28);
    return choice(h, id, '比' + n + (change === 1 ? '多1是几？' : '少1是几？'), n + change, [n, n - change],
      options(change === 1 ? '想象再摆一个点。' : '想象拿走一个点。',
        '先数到 ' + n + '。' + (change === 1 ? '再往后数一个数' : '往前退一个数') + '，就是 ' + (n + change) + '。',
        h.svg(picture, '原来有 ' + n + ' 个圆点。')));
  });

  skill('count_on', '从一个数接着数', function (h, id) {
    var n = h.int(id, 11, 89);
    return choice(h, id, '接着数到几？', n + 2, [n + 1, n + 3],
      options('从第一格读起，每次多 1。',
        '从 ' + n + ' 数到 ' + (n + 1) + '，再多 1 就到 ' + (n + 2) + '。',
        numberStrip(h, [n, n + 1, '？'], h.pick(colors), [n, n + 1, '问号'].join('、'))));
  });

  skill('to_hundred', '数到整十', function (h, id) {
    var end = 10 * h.int(id, 2, 10) - h.pick([0, 1]);
    return choice(h, id, '接着数到几？', end, end === 100 ? [98, 99] : [end - 1, end + 1],
      options('从第二格往后数一个数。',
        end % 10 === 0 ? (end - 1) + ' 再加 1 就到整十，是 ' + end + '。' :
          '从 ' + (end - 1) + ' 再往后数 1 个数，是 ' + end + '。',
        numberStrip(h, [end - 2, end - 1, '？'], h.pick(colors), [end - 2, end - 1, '问号'].join('、'))));
  });

  skill('count_tens', '十个十个数', function (h, id) {
    var n = 10 * h.int(id, 1, 8);
    return choice(h, id, '接着数到几？', n + 20, [n + 10, n + 11],
      options('两格之间多了几个十？',
        '每往后一格，就多一个十。' + (n + 10) + ' 再加 10 是 ' + (n + 20) + '。',
        numberStrip(h, [n, n + 10, '？'], h.pick(colors), [n, n + 10, '问号'].join('、'))));
  });

  function scene(h, first, second, n, m, layout) {
    // 同一场景只用两种物品，每件占一个位置。
    var items = h.shuffle(new Array(n + 1).join('a').concat(new Array(m + 1).join('b')).split(''));
    var picture = items.map(function (value, i) {
      var item = value === 'a' ? first : second;
      var col = i % 5;
      var row = Math.floor(i / 5);
      return label(item[0], 48 + col * 33 + (layout && row % 2 ? 12 : 0), 31 + row * 31, 23);
    }).join('');
    return h.svg(picture, first[1] + '和' + second[1] + '排在一起。');
  }

  skill('scene_fruit', '果园里数水果', function (h, id) {
    var pair = h.shuffle(fruit).slice(0, 2);
    var n = h.int(id, 2, 9);
    var m = h.int(id + '_other', 2, 5);
    return choice(h, id, '有几' + pair[0][2] + pair[0][1] + '？', n, nearby(n, 20),
      options('认准' + pair[0][0] + '，看到另一种水果就跳过。',
        '从第一排数到最后一排。只数' + pair[0][1] + '，刚好数到 ' + n + '。',
        scene(h, pair[0], pair[1], n, m, false)));
  });

  skill('scene_animals', '草地上数小动物', function (h, id) {
    var pair = h.shuffle(animals).slice(0, 2);
    var n = h.int(id, 4, 11);
    var m = h.int(id + '_other', 3, 7);
    return choice(h, id, '有几只' + pair[0][1] + '？', n, nearby(n, 20),
      options('逐排找' + pair[0][0] + '，找到一只就数一声。',
        pair[1][1] + '跳过。每只' + pair[0][1] + '只数一次，一共 ' + n + ' 只。',
        scene(h, pair[0], pair[1], n, m, true)));
  });

  skill('scene_stars', '灯会上数星星', function (h, id) {
    var stars = ['⭐', '星星'];
    var lanterns = ['🏮', '灯笼'];
    var n = h.int(id, 8, 16);
    var m = h.int(id + '_other', 2, 4);
    return choice(h, id, '有几颗星星？', n, nearby(n, 20),
      options('沿着每一排找星星。换行时接着数。',
        '每颗星星数一次，遇到灯笼就跳过。最后数到 ' + n + '，所以有 ' + n + ' 颗星星。',
        scene(h, stars, lanterns, n, m, true)));
  });

  skill('more_dots', '比较两组圆点', function (h, id) {
    var a = h.int(id, 1, 8);
    var b = a + h.int(id + '_gap', 1, Math.min(3, 10 - a));
    var ns = h.shuffle([a, b]);
    return choice(h, id, '哪排点更多？', ns[0] === b ? '上面多' : '下面多', [ns[0] === b ? '下面多' : '上面多', '一样多'],
      options('先数上面，再数下面。两组各数一次。',
        '上面有 ' + ns[0] + ' 个点，下面有 ' + ns[1] + ' 个点。' + b + ' 比 ' + a + ' 大。',
        rows(h, [['上面', ns[0], '●', colors[0]], ['下面', ns[1], '●', colors[1]]], '上下两组圆点。')));
  });

  skill('larger', '找较大的数字', function (h, id) {
    var a = h.int(id, 1, 7);
    var b = a + h.int(id + '_gap', 1, Math.min(4, 10 - a));
    var pair = h.shuffle([a, b]);
    var color = h.pick(colors);
    return choice(h, id, pair[0] + '和' + pair[1] + '哪个数更大？', b, [a],
      options('从 1 开始往后数，哪个数更晚数到？',
        '先数到 ' + a + '，接着数才到 ' + b + '。后来数到的 ' + b + ' 更大。',
        rows(h, [['上面', pair[0], '●', color], ['下面', pair[1], '●', color]], '按题目顺序画了两组圆点。')));
  });

  skill('sort_groups', '把点数从少到多排', function (h, id) {
    var counts = [h.int(id, 1, 3), h.int(id + '_middle', 4, 6), h.int(id + '_last', 7, 10)];
    var names = h.shuffle(['红', '蓝', '绿']);
    var countsByName = names.reduce(function (result, name, i) {
      result[name] = counts[i];
      return result;
    }, {});
    var groups = h.shuffle([
      ['红', countsByName['红'], '●', colors[0]],
      ['蓝', countsByName['蓝'], '●', colors[1]],
      ['绿', countsByName['绿'], '●', colors[2]]
    ]);
    return h.sort(id, '圆点从少到多排。', names.map(function (name) { return name + '点'; }),
      options('数数每组有几个点，先点最少的一组。',
        counts.map(function (n, i) { return names[i] + '点有 ' + n + ' 个'; }).join('，') +
          '。所以先点' + names[0] + '，再点' + names[1] + '，最后点' + names[2] + '。',
        rows(h, groups, '红、蓝、绿三组圆点。')));
  });

  function teenPicture(h, n, color) {
    return h.svg(objects(10, '●', color, 64, 24, 28, 10) +
      objects(n - 10, '●', color, 64, 90, 28, 10), '上面是一满格阵，下面是另一组圆点。');
  }

  skill('teen', '十个和几个一', function (h, id) {
    var n = h.int(id, 11, 20);
    return choice(h, id, '一共有几个点？', n, nearby(n, 20),
      options('先把满格阵看成一个十，再数下面。',
        n === 20 ? '上面满 10 个，下面也满 10 个。两个十是 20。' :
          '上面是一个十，下面有 ' + (n - 10) + ' 个一。10 + ' + (n - 10) + ' = ' + n + '。',
        teenPicture(h, n, h.pick(colors))));
  });

  skill('match_counts', '把一组十和几个一配到数字', function (h, id) {
    var a = h.int(id, 1, 5);
    var b = h.int(id + '_more', 6, 10);
    var ns = h.shuffle([a, b]);
    var color = h.pick(colors);
    var pairs = ns.map(function (n) { return ['10 + ' + tokens(n, '●'), 10 + n]; });
    var picture = ns.map(function (n, i) {
      var y = 31 + i * 67;
      return objects(10, '●', color, 40, y, 16, 10) + label('+', 120, y + 16, 20) +
        objects(n, '●', color, 135, y, 16);
    }).join('');
    return h.match(id, '图和数字连一连。', pairs,
      options('每组先找到满格阵，再数另一边的点。',
        '一组是 10 + ' + a + ' = ' + (10 + a) + '，另一组是 10 + ' + b + ' = ' + (10 + b) + '。',
        h.svg(picture, '两组点，每组都有一副满格阵。')));
  });

  units.push(unit(1, 'cc-kindergarten-counting', '数数与数位', '🍎',
    '数果子，排圆点，再找一找满满的一组十。', '果铃仙径', '星莓果岛', [['🍐', '梨果桥'], ['🔔', '叮咚树']], [
      ['一件数一次', '从左往右点着数。换一排时接着数。'],
      ['接着往后数', '先读出最后一个数。往后数一个，数就多 1。'],
      ['比较多少', '把两组都数一数。哪个数大，哪组就多。'],
      ['一个十和几个一', '两排各摆 5 个，满满一组就是 10。再数格阵外面还有几个一。']
    ], [
      level('一排一排数', '🔴', 'count_out count_objects neighbor', 'counting-out-1-20-objects counting-objects one-more--one-less',
        card('指一个，数一声。添一个就往后数，拿走一个就往前退。', '多 1 往后数，少 1 往前退。', '圆点多一个',
          ['看一看，●●●●。', '摆上 1 个点，变成 ●●●●●。', '接着 4 数到 5，所以 4 + 1 = 5。'], '从一头开始数，每个点只数一次。')),
      level('接着往后数', '🚂', 'count_on to_hundred count_tens', 'count-from-any-number count-to-100 counting-tens',
        card('看前两格，就知道每次往后跳多少。可以一格多 1，也可以一格多 10。', '一个一个数：+1。十个十个数：+10。', '37、38、□',
          ['先读 37。', '往后一个是 38。', '再往后一个是 39。'], '十个十个数时，每次都多一整个十。')),
      level('图里找一找', '🐦', 'scene_fruit scene_animals scene_stars', 'counting-in-scenes how-many-objects-1 how-many-objects-2',
        card('图里有两种东西。先听清要数哪一种，再用手沿每一排点数。', '只数题目要找的那种。', '数图里的苹果',
          ['看一看，🍎🍐🍎🍎🍐。', '遇到🍐就跳过。', '按顺序点到 3 个🍎。'], '换到下一排时，接着刚才的数字数。')),
      level('比比谁更多', '🐿', 'more_dots larger sort_groups', 'compare-groups-through-10 comparing-numbers-through-10 sort-groups-by-count',
        card('每组都数一遍，就能比多少。从少到多排时，把数量最小的一组放在最前。', '3 比 5 小，5 比 3 大。', '给三组点排队',
          ['三组点分别有 5 个、2 个和 4 个。', '2 最小，放最前。', '接着放 4 个的，最后放 5 个的。'], '比较的是点的个数，留空多也要把点数完。')),
      level('十格装满了', '🧺', 'teen match_counts', 'teen-numbers-1',
        card('五个摆一排，两排摆满就是一个十。把满格阵当成一组，再数多出的点。', '1 个十 + 7 个一 = 17。', '满格阵旁边有 7 个点',
          ['满格阵有两排，每排 5 个。', '5 + 5 = 10，这是一个十。', '再加 7 个，10 + 7 = 17。'], '两张格阵都满时，就是两个十，也就是 20。')),
      level('果园大闯关', '👑', 'count_out neighbor count_tens scene_animals sort_groups teen', '',
        card('看到一堆东西，先找要数的那种。看到满格阵，可以先数一个十。', '总数 = 满格阵里的点 + 格阵外的点。', '十个点和四个点',
          ['先看满满的一组十。', '再数另外 4 个点。', '合起来是 14 个点。'], '数物品时一次数一个，读整十数列时一次加 10。'))
    ]));

  // 单元二：10 以内的加减法
  skill('add_five', '飞来几只', function (h, id) {
    var item = h.pick(animals);
    var a = h.int(id, 1, 4);
    var b = h.int(id + '_added', 1, 5 - a);
    var total = a + b;
    return choice(h, id, '现在有几只' + item[1] + '？', total, [a, total === 5 ? (a === 4 ? 3 : 4) : total + 1],
      options('先数原来的，再接着数飞来的。',
        '原来有 ' + a + ' 只，又飞来 ' + b + ' 只。合起来是 ' + a + ' + ' + b + ' = ' + total + ' 只。',
        rows(h, [['原来', a, item[0]], ['飞来', b, item[0]]], '一组原来的小动物，一组刚飞来的小动物。')));
  });

  skill('subtract_five', '飞走几只', function (h, id) {
    var item = h.pick(animals);
    var total = h.int(id, 2, 5);
    var gone = h.int(id + '_gone', 1, total);
    var left = total - gone;
    return choice(h, id, '还剩几只' + item[1] + '？', left, [total, left + 1 === total ? left - 1 : left + 1],
      options('划掉的飞走了，数没划掉的。',
        '原来有 ' + total + ' 只，划掉 ' + gone + ' 只。' + total + ' − ' + gone + ' = ' + left + '，剩 ' + left + ' 只。',
        rows(h, [['原来', total, item[0], null, 5, gone]], '划掉的小动物已经飞走。')));
  });

  skill('make_five', '还差几个凑五', function (h, id) {
    var n = h.int(id, 1, 4);
    var item = h.pick(fruit);
    var needed = 5 - n;
    return choice(h, id, '凑满5个还差几个？', needed, nearby(needed, 5),
      options('数空格，每个空格还能放一个。',
        '这一排能放 5 个。已经放了 ' + n + ' 个，空着 ' + needed + ' 格。' + n + ' + ' + needed + ' = 5。',
        rows(h, [[item[1], n, item[0], null, 5]], '一排五格，部分格子有水果。')));
  });

  skill('split_five', '给五找两种分法', function (h, id) {
    var color = h.pick(colors);
    var start = h.int(id, 0, 2);
    var second = (start + 1) % 3;
    var correct = [start + ' + ' + (5 - start), second + ' + ' + (5 - second)];
    var wrong = [start + ' + ' + (4 - start), second + ' + ' + (6 - second)];
    var picture = rows(h, [['合起来', 5, '●', color, 5]], '一排五个圆点。');
    return h.multi(id, '哪些能凑成5？', correct, wrong,
      options('每个选项有两组数。把两组点合起来数。',
        '拿 ' + start + ' 个配 ' + (5 - start) + ' 个，或拿 ' + second + ' 个配 ' + (5 - second) +
          ' 个，都能摆满 5 格。另外两种只摆 4 个或要摆 6 个。', picture));
  });

  skill('fill_ten', '涂出还差的格子', function (h, id) {
    var n = h.int(id, 1, 9);
    var needed = 10 - n;
    var color = h.pick(colors);
    return paint(h, id, '凑满10还差几格？', 10, needed, '格',
      options('看上面格阵还空着几格，就在下面涂几格。',
        '上面的满格阵能放 10 个点，已经有 ' + n + ' 个点，还差 ' + needed + ' 个。下面涂 ' + needed + ' 格。',
        rows(h, [['已有', n, '●', color, 10]], '上面的十格阵有一些空格。')));
  });

  skill('match_ten', '配成十', function (h, id) {
    var a = h.int(id, 1, 4);
    var b = h.int(id + '_b', 5, 9);
    var ns = h.shuffle([a, b]);
    var color = h.pick(colors);
    var pairs = ns.map(function (n) { return [tokens(n, '●'), 10 - n]; });
    var picture = rows(h, [['上组', ns[0], '●', color, 10], ['下组', ns[1], '●', color, 10]], '两组点，各有一张十格阵。');
    return h.match(id, '连到能凑成10的数。', pairs,
      options('先看一组点，再数那组十格阵有几个空格。',
        '上组差 ' + (10 - ns[0]) + '，因为 ' + ns[0] + ' + ' + (10 - ns[0]) + ' = 10。下组差 ' +
          (10 - ns[1]) + '，因为 ' + ns[1] + ' + ' + (10 - ns[1]) + ' = 10。', picture));
  });

  skill('join', '两篮水果合起来', function (h, id) {
    var item = h.pick(fruit);
    var a = h.int(id, 1, 6);
    var b = h.int(id + '_b', 1, 10 - a);
    var total = a + b;
    var wrong = total === 10 ? [9, Math.min(8, Math.max(a, b))] : [Math.max(a, b), total + 1];
    return choice(h, id, '合起来有几个？', total, wrong,
      options('把两篮想成放到一起，两篮都要数。',
        '先数上篮的 ' + a + ' 个，再接着数下篮的 ' + b + ' 个。' + a + ' + ' + b + ' = ' + total + '。',
        rows(h, [['上篮', a, item[0]], ['下篮', b, item[0]]], '上下各一篮同样的水果。')));
  });

  skill('take_apart', '从一组里拿走一部分', function (h, id) {
    var item = h.pick(fruit);
    var total = h.int(id, 3, 10);
    var removed = h.int(id + '_part', 1, total - 1);
    var left = total - removed;
    return choice(h, id, '没划掉的有几个？', left, nearby(left, 10),
      options('从头点着数，遇到有斜线的就跳过。',
        '一共有 ' + total + ' 个，划掉的是拿走的 ' + removed + ' 个。' + total + ' − ' + removed + ' = ' + left + '。',
        rows(h, [['全盘', total, item[0], null, 10, removed]], '一盘水果，其中有一些被划掉。')));
  });

  skill('add_story', '小动物飞来', function (h, id) {
    var item = h.pick(animals);
    var a = h.int(id, 2, 8);
    var b = h.int(id + '_added', 1, 10 - a);
    var total = a + b;
    return choice(h, id, '又飞来后共有几只？', total, [total - 1, total === 10 ? total - 2 : total + 1],
      options('看到「又飞来」，就把两组放在一起数。',
        '图上先有 ' + a + ' 只' + item[1] + '，又来了 ' + b + ' 只。' + a + ' + ' + b + ' = ' + total + '。',
        rows(h, [['原来', a, item[0]], ['又飞来', b, item[0]]], '一群小动物又飞来加入原来的一群。')));
  });

  skill('subtract_story', '小动物飞走', function (h, id) {
    var item = h.pick(animals);
    var a = h.int(id, 3, 10);
    var b = h.int(id + '_gone', 1, a);
    var left = a - b;
    return choice(h, id, '飞走后还剩几只？', left, nearby(left, 10),
      options('从原来的一群里，去掉飞走的那几只。',
        '原来有 ' + a + ' 只，飞走的是这 ' + a + ' 只中的 ' + b + ' 只。' + a + ' − ' + b + ' = ' + left + '。',
        rows(h, [['原来', a, item[0]], ['飞走了', b, item[0]]], '上面是原来的一群，下面是从这群中飞走的。')));
  });

  units.push(unit(2, 'cc-kindergarten-add-subtract', '10以内的加减法', '🐦',
    '看小动物飞来飞去，用点和格子练习加减。', '雀羽仙庭', '蜂蜜星港', [['🦋', '蝶翼桥'], ['🍯', '蜜罐屋']], [
      ['飞来就添上', '先数原来的。再接着数飞来的。'],
      ['飞走就减掉', '在原来的一群里划掉飞走的。再数留下的。'],
      ['凑满一排', '一排五格。数一数空格，就知道还差几个到 5。'],
      ['凑满两排', '两排各五格。两排都满了，就是 10。']
    ], [
      level('飞来又飞走', '🐦', 'add_five subtract_five', 'addition_1 subtraction_1',
        card('飞来了，就添几只。飞走了，就拿掉几只。', '添上用 +，拿走用 −。', '五只鸟飞走两只',
          ['数一数，树上原来有 5 只鸟。', '划掉飞走的 2 只。', '数没划掉的，5 − 2 = 3。'], '问还剩几只时，飞走的要跳过。')),
      level('凑满五格', '⭐', 'make_five split_five', 'making-five making-totals-in-different-ways-within-10',
        card('看一看，一排正好有五个格。换一种分法，也能把这一排填满。', '1 + 4 = 5，2 + 3 = 5。', '把五个点分开摆',
          ['五个点摆一排。', '先分开 1 个，另一边有 4 个。', '再换成一边 2 个，另一边 3 个。两次合起来都是 5。'], '只挪位置时，点的总数一样多。')),
      level('凑满十格', '🍊', 'fill_ten match_ten', 'making-ten making-ten-2',
        card('十格阵有上下两排。每个空格再放一个，放满就凑成 10。', '已有的个数 + 空格数 = 10。', '给七个点凑十',
          ['先摆满第一排，放了 5 个。', '第二排放了 2 个，还空 3 格。', '再放 3 个就满了，7 + 3 = 10。'], '问还差几个，就数空着的格子。')),
      level('分开再合上', '🧺', 'join take_apart', 'put-together take-apart',
        card('两小篮可以合成一大盘。一大盘也可以分成两份。', '一份 + 另一份 = 全部。', '一盘八个苹果',
          ['盘里先有 8 个苹果。', '拿走 3 个，数一数还有 5 个。', '放回拿走的，5 + 3 又是 8。'], '拿走以后，数还留在盘里的。')),
      level('看图算一算', '🐝', 'add_story subtract_story', 'addition-word-problems-within-10 subtraction-word-problems-within-10',
        card('先找图里原来有多少。再看小动物是飞来，还是飞走。', '现在的只数 = 原来的只数 + 飞来的只数。', '蝴蝶飞到花边',
          ['花边原来有 4 只蝴蝶。', '又飞来 3 只，把两组放在一起。', '从 4 接着数 5、6、7，所以共有 7 只。'], '遇到飞走的故事，就从原来的数量减掉。')),
      level('蜂蜜大闯关', '👑', 'subtract_five split_five fill_ten join add_story subtract_story', '',
        card('合起来要把两份都数上。问还差多少，就看看还空多少格。', '原来的 + 补上的 = 凑好的总数。', '蜜罐架上凑十',
          ['架上有 6 个蜜罐。', '数一数空位，还能添 4 个。', '添满以后，6 + 4 = 10。'], '「还有几个」和「还差几个」要看清楚。'))
    ]));

  // 单元三：测量与图形
  skill('more_objects', '两盘比多少', function (h, id) {
    var pair = h.shuffle(fruit).slice(0, 2);
    var a = h.int(id, 1, 8);
    var b = a + h.int(id + '_gap', 1, 10 - a);
    var counts = h.shuffle([a, b]);
    var names = [pair[0][1] + '多', pair[1][1] + '多'];
    var winner = counts[0] === b ? 0 : 1;
    return choice(h, id, '哪种水果更多？', names[winner], [names[1 - winner], '一样多'],
      options('每组先数一数，再比两个数。',
        pair[0][1] + '有 ' + counts[0] + ' 个，' + pair[1][1] + '有 ' + counts[1] + ' 个。' +
          b + ' 比 ' + a + ' 大，所以' + names[winner] + '。',
        rows(h, [[pair[0][1], counts[0], pair[0][0]], [pair[1][1], counts[1], pair[1][0]]], '两种水果分开排。')));
  });

  function rods(h, names, lengths) {
    var spacing = lengths.length === 2 ? 53 : 43;
    var picture = '<path d="M79 14V136" stroke="#52607a" stroke-width="2" stroke-dasharray="4 4"/>';
    names.forEach(function (name, i) {
      var y = 29 + spacing * i;
      var color = colors[['红棒', '蓝棒', '绿棒'].indexOf(name)];
      picture += label(name, 44, y + 5, 15) + '<path d="M79 ' + y + 'h' + lengths[i] +
        '" stroke="' + color + '" stroke-width="12"/>';
    });
    return h.svg(picture, '几根小棒的左端对齐。');
  }

  skill('longer', '哪根小棒更长', function (h, id) {
    var names = h.shuffle(['红棒', '蓝棒', '绿棒']).slice(0, 2);
    var a = 5 * h.int(id, 6, 17);
    var b = a + 5 * h.int(id + '_extra', 4, 11);
    var lengths = h.shuffle([a, b]);
    var winner = lengths[0] === b ? 0 : 1;
    return choice(h, id, '哪根小棒更长？', names[winner] + '长', [names[1 - winner] + '长', '一样长'],
      options('看左边：两根棒从同一条线开始。',
        '起点都在虚线上。' + names[winner] + '的右端伸得更远，所以它更长。', rods(h, names, lengths)));
  });

  skill('sort_rods', '小棒从短到长排', function (h, id) {
    var names = h.shuffle(['红棒', '蓝棒', '绿棒']);
    var lengths = [5 * h.int(id, 5, 10), 5 * h.int(id + '_mid', 13, 18), 5 * h.int(id + '_long', 21, 28)];
    var indexes = h.shuffle([0, 1, 2]);
    var visual = rods(h, indexes.map(function (i) { return names[i]; }), indexes.map(function (i) { return lengths[i]; }));
    return h.sort(id, '小棒从短到长排。', names,
      options('左端已经对齐。看哪根棒最先到头。',
        names[0] + '最先到头，它最短。再排' + names[1] + '。' + names[2] + '伸得最远，最后排。', visual));
  });

  var shapes = [
    { name: '圆形', element: '<circle r="29"/>', clue: '边弯弯绕一圈，没有角' },
    { name: '三角形', element: '<path d="M0 -32L-34 27H34Z"/>', clue: '顺着边走一圈，能数到三条直边' },
    { name: '正方形', element: '<rect x="-27" y="-27" width="54" height="54"/>', clue: '有四个方角，四条边一样长' },
    { name: '长方形', element: '<rect x="-36" y="-22" width="72" height="44"/>', clue: '有四个方角，两条长边一样长，两条短边一样长' },
    { name: '六边形', element: '<path d="M-15 -27H15L32 0L15 27H-15L-32 0Z"/>', clue: '沿边数一圈，有六条直边' },
    { name: '星形', element: '<path d="M0 -34L9 -11L33 -10L14 5L21 29L0 15L-21 29L-14 5L-33 -10L-9 -11Z"/>',
      clue: '有五个尖尖的角向外伸，像星星' }
  ];

  function drawShape(shape, x, y, scale, angle, color) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')" fill="' +
      color + '" stroke="#253a52" stroke-width="4" stroke-linejoin="round">' + shape.element + '</g>';
  }

  function shapeQuestion(h, id, indexes) {
    var index = h.pick(indexes);
    var shape = shapes[index];
    var wrong = h.shuffle(shapes.filter(function (other, i) {
      return i !== index && !(index === 2 && i === 3) && !(index === 3 && i === 2);
    })).slice(0, 2).map(function (other) { return other.name; });
    var visual = drawShape(shape, 120, 75, h.pick([1, 1.3, 1.5]), h.pick([0, 20, 45, 90]), h.pick(colors));
    return choice(h, id, '这是什么图形？', shape.name, wrong,
      options(index === 5 ? '看看有没有向外伸的尖尖。' : '沿外边看一圈，留意边和角。',
        '看外边，' + shape.clue + '，所以是' + shape.name + '。', h.svg(visual, '一个彩色图形。')));
  }

  skill('shapes_basic', '认圆形三角形和正方形', function (h, id) {
    return shapeQuestion(h, id, [0, 1, 2]);
  });

  skill('shapes_more', '认长方形六边形和星形', function (h, id) {
    return shapeQuestion(h, id, [3, 4, 5]);
  });

  function cart(x, y, direction, color) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + direction + ' 1)" fill="' + color +
      '" stroke="#253a52" stroke-width="3" stroke-linejoin="round">' +
      '<path d="M-29 8V-8H-18L-9 -20H9L18 -8H29V8Z"/><circle cx="-17" cy="11" r="5"/>' +
      '<circle cx="17" cy="11" r="5"/><path d="M21 -5H29" stroke="#fff2a0"/></g>';
  }

  skill('position', '看清上下前后', function (h, id) {
    var axis = h.pick(['vertical', 'vertical', 'vertical', 'depth', 'depth', 'depth', 'side']);
    var first = h.pick([true, false]);
    var shift = h.int(id, -10, 10);
    var a;
    var b;
    var prompt;
    var picture;
    var hint;
    var why;
    if (axis === 'depth') {
      var direction = h.pick([1, -1]);
      var frontX = 120 + direction * 50 + shift;
      var backX = 120 - direction * 50 + shift;
      var redX = first ? frontX : backX;
      var blueX = first ? backX : frontX;
      a = '前面';
      b = '后面';
      prompt = '红车在蓝车哪边？';
      picture = cart(redX, 91, direction, colors[0]) + cart(blueX, 91, direction, colors[1]) +
        '<path d="M' + (120 - 26 * direction) + ' 41h' + (52 * direction) + 'l' + (-10 * direction) +
        ' -8m' + (10 * direction) + ' 8l' + (-10 * direction) + ' 8" fill="none" stroke="#253a52" stroke-width="4"/>';
      hint = '箭头和车灯都朝车前方。顺着箭头看哪辆在前。';
      why = first ? '顺着箭头走，先经过蓝车，再到红车。' : '顺着箭头走，先经过红车，再到蓝车。';
    } else {
      var bird = h.pick(animals);
      var base = h.pick([['🌷', '花朵'], ['🌻', '向日葵'], ['🏠', '小屋']]);
      var offset = first ? -1 : 1;
      var horizontal = axis === 'side';
      a = horizontal ? '左边' : '上面';
      b = horizontal ? '右边' : '下面';
      prompt = bird[1] + '在' + base[1] + '哪边？';
      if (horizontal) {
        picture = label(bird[0], 120 + offset * 55, 85 + shift, 38) + label(base[0], 120 - offset * 55, 85 + shift, 38);
        hint = '先找到另一件东西，再看小动物在它哪一边。';
        why = first ? '从左往右看，先看到' + bird[1] + '。' : '从左往右看，先看到' + base[1] + '。';
      } else {
        picture = label(bird[0], 120 + shift, 85 + offset * 39, 38) + label(base[0], 120 + shift, 85 - offset * 39, 38);
        hint = '先找到另一件东西，再看看小动物的位置比它高还是低。';
        why = bird[1] + (first ? '的位置更高。' : '的位置更低。');
      }
    }
    var answer = first ? a : b;
    return choice(h, id, prompt, answer, [first ? b : a],
      options(hint, why + '所以选' + answer + '。', h.svg(picture, '看图比较两个物体的位置。')));
  });

  skill('same_shape', '比较图形的形状', function (h, id) {
    var first = h.int(id, 0, shapes.length - 1);
    var same = h.pick([true, false]);
    var second = same ? first : (first + h.int(id + '_different', 1, shapes.length - 1)) % shapes.length;
    var a = shapes[first];
    var b = shapes[second];
    var picture = drawShape(a, 65, 75, 1, h.pick([0, 25, 65]), h.pick(colors)) +
      drawShape(b, 175, 75, h.pick([0.75, 1.15]), h.pick([0, 35, 75]), h.pick(colors));
    return choice(h, id, '形状一样吗？', same ? '一样' : '不一样', [same ? '不一样' : '一样'],
      options('沿着外边看一圈。转个方向也能比较。',
        same ? '两个都是' + a.name + '。换颜色、转方向或变大小，形状还是一样。' :
          '左边是' + a.name + '，右边是' + b.name + '。它们的外形不同。', h.svg(picture, '左右两个彩色图形。')));
  });

  skill('find_shapes', '选出形状相同的两张图', function (h, id) {
    var first = h.int(id, 0, shapes.length - 1);
    var odd = h.int(id + '_odd', 0, 2);
    var other = (first + h.int(id + '_other', 1, shapes.length - 1)) % shapes.length;
    var labels = ['左边', '中间', '右边'];
    var correct = labels.filter(function (_, i) { return i !== odd; });
    var picture = labels.map(function (_, i) {
      return drawShape(shapes[i === odd ? other : first], 48 + i * 72, 71, 0.7, h.pick([0, 35, 75]), colors[i]) +
        label(labels[i], 48 + i * 72, 125, 14);
    }).join('');
    return h.multi(id, '哪两个形状一样？', correct, [labels[odd]],
      options('逐个看边和角，找出外形一样的两张。',
        correct.join('和') + '都是' + shapes[first].name + '。' + labels[odd] + '是' + shapes[other].name + '。',
        h.svg(picture, '左、中、右各有一个图形。')));
  });

  skill('compose', '用两块三角形拼图', function (h, id) {
    var kind = h.int(id, 0, 2);
    var width = kind === 1 ? h.pick([56, 65, 70]) : h.pick([39, 45, 51]);
    var height = kind === 1 ? 29 : width;
    var names = ['正方形', '长方形', '三角形'];
    var wrong = kind === 2 ? ['正方形', '长方形'] : ['三角形', '六边形'];
    var left;
    var right;
    var leftEdge;
    var rightEdge;
    if (kind === 2) {
      left = 'M109 ' + (75 - height / 2) + 'v' + height + 'h-' + width + 'Z';
      right = 'M131 ' + (75 - height / 2) + 'v' + height + 'h' + width + 'Z';
      leftEdge = 'M109 ' + (75 - height / 2) + 'v' + height;
      rightEdge = 'M131 ' + (75 - height / 2) + 'v' + height;
    } else {
      var y = 75 - height / 2;
      left = 'M109 ' + y + 'h-' + width + 'v' + height + 'Z';
      right = 'M' + (131 + width) + ' ' + y + 'v' + height + 'h-' + width + 'Z';
      leftEdge = 'M109 ' + y + 'l-' + width + ' ' + height;
      rightEdge = 'M' + (131 + width) + ' ' + y + 'l-' + width + ' ' + height;
    }
    var picture = '<g stroke="#253a52" stroke-width="3" stroke-linejoin="round"><path d="' + left +
      '" fill="' + h.pick(colors) + '"/><path d="' + right + '" fill="#f9be55"/></g>' +
      '<path d="' + leftEdge + rightEdge + '" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/>';
    var explanation = [
      '把两条虚线边贴起来，外边四条边一样长，四个角都是方角。',
      '把两条虚线边贴起来，外边有两个长边、两个短边和四个方角。',
      '把两条虚线边贴起来，下面两段接成一条边。沿外边走一圈，有三条边。'
    ];
    return choice(h, id, '虚线边贴起来像什么？', names[kind], wrong,
      options('把两条白色虚线想成贴在一起，再看外边。',
        explanation[kind] + '拼成了' + names[kind] + '。', h.svg(picture, '两块分开的三角形，各有一条白色虚线边。')));
  });

  units.push(unit(3, 'cc-kindergarten-geometry', '测量与图形', '🪁',
    '摆齐小棒比长短，找图形，再把三角形拼起来。', '纸鸢仙堡', '彩砖月城', [['🎠', '旋马台'], ['🏰', '积木堡']], [
      ['比长短', '先把一头摆齐。另一头伸得远的小棒更长。'],
      ['认图形', '看看边是直的还是弯的。再沿边走一圈找角。'],
      ['说位置', '先找到用来比的东西。再说在它的上面、下面、前面或后面。'],
      ['拼图形', '把两条指定的边贴紧。看看拼出来的外边是什么样。']
    ], [
      level('比多少和长短', '📏', 'more_objects longer sort_rods', 'which-has-more- compare-length',
        card('比多少要数个数。比长短时，可以把两根棒的一头摆齐。', '同一头对齐 → 另一头伸得远的更长。', '比红棒和蓝棒',
          ['把红棒和蓝棒的左端摆齐。', '顺着两根棒看到右端。', '红棒伸得远，红棒更长。'], '比长短前，先看看两根棒的起点。')),
      level('给图形叫名字', '🟦', 'shapes_basic shapes_more', 'naming-shapes naming-shapes-2',
        card('有的图形边弯弯，有的边直直。沿外边走一圈，就能看到边和角。', '有三条直边围起来 → 三角形。', '找三角形',
          ['从一个尖角出发。', '沿着外边走回起点。', '一共走了三条直边，这就是三角形。'], '图形转一转，边和角还在。')),
      level('找位置比形状', '🌷', 'position same_shape find_shapes', 'relative-position compare-shapes',
        card('说位置前，先找用来比的物体。比形状时，可以沿两个图形的外边看。', '说位置：先选参照物，再说方向。', '蝴蝶和花朵',
          ['先找到花朵。', '再找到蝴蝶，蝴蝶比花朵高。', '所以蝴蝶在花朵上面。'], '说前面、后面时，先看看物体朝哪儿。')),
      level('拼一拼看外边', '🧩', 'compose same_shape', 'compose-shapes',
        card('两块小图形沿边贴紧，就能拼成一个大图形。认拼好的图形时，沿着最外面看。', '拼好后，沿外边数直边和角。', '拼一个大三角形',
          ['拿出两块一样的直角三角形。', '把它们的短直角边贴紧，让长直角边在底下排成一条直线。', '沿外边数，有三条直边，拼成了大三角形。'], '贴在里面的边不算外边。')),
      level('纸鸢大闯关', '👑', 'more_objects sort_rods shapes_more position find_shapes compose', '',
        card('比长短先摆齐。认图形时，沿最外面看一圈。', '认形状：看外边和角。', '找两张相同形状的卡片',
          ['看一看，两张卡片上各有一个三角形。', '把斜着的卡片转一转，三个角都对齐了。', '两张卡片上的图形一样。'], '颜色一样时，也要看看图形的边和角。'))
    ]));

  global.MathContent.register('gk', {
    id: 'gk',
    slug: 'cc-kindergarten-math',
    title: '幼儿园',
    order: 0,
    khanRef: '可汗中文版 · 幼儿园',
    khanUrl: 'https://zh.khanacademy.org/math/cc-kindergarten-math',
    realm: { ascend: '童谣仙乡', galaxy: '萤灯星谷' },
    units: units,
    skills: skills
  });
})(window);
