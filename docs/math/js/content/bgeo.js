/* 数学冒险课程内容：基础几何，覆盖可汗中文版 basic-geo 的八个单元。 */
(function (global) {
  'use strict';

  var skills = {};
  var units = [];

  function skill(id, title, make) {
    skills['bgeo_' + id] = {
      title: title,
      make: function (h) { return make(h, 'bgeo_' + id); }
    };
  }

  function card(intro, formula, title, steps, tip) {
    return { intro: intro, formulaHtml: formula, exampleTitle: title, exampleSteps: steps, tip: tip };
  }

  function level(title, ids, slugs, lesson) {
    return {
      title: title, icon: '📐',
      skills: ids.split(' ').map(function (id) { return 'bgeo_' + id; }),
      khan: slugs ? slugs.split(' ') : [], lesson: lesson
    };
  }

  function unit(khan, title, icon, subtitle, map, notes, levels) {
    var id = 'bgeo_u' + (units.length + 1);
    levels.forEach(function (item, i) {
      item.isBoss = i === levels.length - 1;
      item.id = id + (item.isBoss ? '_boss' : '_l' + (i + 1));
      if (item.isBoss) item.icon = '🏆';
    });
    units.push({
      id: id, khan: khan, title: title, icon: icon, subtitle: subtitle, levels: levels,
      realm: map.realm,
      landmarks: map.landmarks,
      guidebook: notes.map(function (pair) { return { title: pair[0], body: pair[1] }; })
    });
  }

  function options(hint, why, picture) {
    return { hint: hint, explanationHtml: why, visualHtml: picture || '' };
  }

  function choose(h, id, prompt, answer, wrong, hint, why, picture) {
    var o = options(hint, why, picture);
    o.optionLimit = wrong.length + 1;
    return h.choice(id, prompt, answer, wrong, o);
  }

  function number(h, id, prompt, answer, unitLabel, hint, why, picture) {
    var o = options(hint, why, picture);
    o.numericValue = answer;
    o.unit = unitLabel;
    return h.keypad(id, prompt, answer, o);
  }

  function label(x, y, value) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="#0f172a" font-size="13">' + value + '</text>';
  }

  function path(d, dash) {
    return '<path d="' + d + '" fill="none" stroke="#2563eb" stroke-width="2"' +
      (dash ? ' stroke-dasharray="4 3"' : '') + '/>';
  }

  function box(h, a, b, inside) {
    return h.svg(path('M48 36H192V114H48Z M48 104h10v10') +
      label(120, 27, a) + label(212, 80, b) + (inside ? label(120, 80, inside) : ''), '长方形示意图');
  }

  function tri(h, a, b, c, inside) {
    return h.svg(path('M55 26V119H186Z M55 109h10v10') +
      label(33, 77, a) + label(121, 137, b) + label(135, 59, c) +
      (inside ? label(91, 103, inside) : ''), '直角三角形示意图');
  }

  function turn(h, degrees, a, b, c, spread) {
    function end(angle, r) {
      return Math.round(96 + r * Math.cos(angle * Math.PI / 180)) + ' ' +
        Math.round(118 - r * Math.sin(angle * Math.PI / 180));
    }
    return h.svg(path('M96 118H208 M96 118L' + end(degrees, 87) +
      (spread ? ' M96 118L' + end(spread, 78) : '') +
      (degrees === 90 ? ' M96 106h12v12' : ' M128 118A32 32 0 0 0 ' + end(degrees, 32))) +
      h.dot(96, 118, '#ef4444', b, -13, 18) + label(209, 135, a) +
      label(Math.max(19, Math.round(96 + 103 * Math.cos(degrees * Math.PI / 180))),
        Math.round(118 - 103 * Math.sin(degrees * Math.PI / 180)), c) +
      (spread ? label(Math.round(96 + 57 * Math.cos(spread / 2 * Math.PI / 180)),
        Math.round(118 - 57 * Math.sin(spread / 2 * Math.PI / 180)), spread + '°') +
        label(Math.round(96 + 65 * Math.cos((spread + degrees) * Math.PI / 360)),
          Math.round(118 - 65 * Math.sin((spread + degrees) * Math.PI / 360)), '?') : ''), '角和顶点示意图');
  }

  function names(h) {
    return h.shuffle('ABCDEFGHJKLMNPQRSTUVWXYZ'.split('')).slice(0, 4);
  }

  function pairText(x, y) { return '(' + x + '，' + y + ')'; }

  function point(h, id, prompt, x, y, why, marks, positive) {
    return h.point(id, prompt, [x, y], {
      xMin: positive ? 0 : -5, yMin: positive ? 0 : -5,
      xMax: positive ? 10 : 5, yMax: positive ? 10 : 5,
      marks: marks || [], explanationHtml: why
    });
  }

  function mark(x, y, name) { return { x: x, y: y, label: name }; }

  skill('lines', '识别线段、射线和直线', function (h, id) {
    var n = names(h);
    var k = h.int(id, 0, 2);
    var types = ['线段', '射线', '直线'];
    var descriptions = ['有两个端点', '有一个端点，沿一个方向无限延伸', '向两个方向无限延伸'];
    var picture = h.svg(path('M35 75H205' + (k ? ' M196 68l9 7-9 7' : '') +
      (k === 2 ? ' M44 68l-9 7 9 7' : '')) +
      h.dot(k === 2 ? 73 : 35, 75, '#ef4444', n[0]) +
      h.dot(k ? 160 : 205, 75, '#ef4444', n[1], -5, -12), '两点所在的线');
    if (h.pick([true, false])) {
      return choose(h, id, '图中经过 ' + n[0] + '、' + n[1] + ' 的蓝色图形是什么？',
        types[k], types.filter(function (_, i) { return i !== k; }), '数端点，找箭头。', descriptions[k] + '，所以是' + types[k] + '。', picture);
    }
    return h.match(id, '图中标出 ' + n[0] + '、' + n[1] + '。把三种线与端点特征配对。', [
      ['线段', '两个端点'], ['射线', '一个端点'], ['直线', '没有端点']
    ], options('箭头表示无限延伸。', '向一个方向延伸会留下一个端点，向两个方向延伸就没有端点。', picture));
  });

  skill('endpoints', '射线的端点与方向', function (h, id) {
    var n = names(h);
    var picture = h.svg(path('M32 76H209l-9 -7 M209 76l-9 7') +
      h.dot(32, 76, '#ef4444', n[0]) + h.dot(118, 76, '#ef4444', n[1]) +
      h.dot(169, 76, '#ef4444', n[2]), '从左端点向右延伸的射线');
    var prompt = '箭头表示无限延伸。从 ' + n[0] + ' 出发的这条射线可怎样命名？';
    var a = '射线 ' + n[0] + n[1], b = '射线 ' + n[0] + n[2];
    if (h.pick([true, false])) {
      return h.multi(id, prompt + ' 选出所有正确名称。', [a, b],
        ['射线 ' + n[1] + n[0], '射线 ' + n[2] + n[0]],
        options('端点写在最前面。', '两个名称都以 ' + n[0] + ' 为端点，后面的点都在箭头方向上。', picture));
    }
    return choose(h, id, prompt, a, ['射线 ' + n[1] + n[0], '射线 ' + n[2] + n[0]],
      '端点写在最前面。', '先写端点 ' + n[0] + '，再写箭头方向上的点 ' + n[1] + '。', picture);
  });

  skill('line_relation', '判断平行与垂直', function (h, id) {
    var n = names(h), k = h.int(id, 0, 2);
    var relation = ['平行', '垂直', '相交但不垂直'];
    var why = ['两条直线在同一平面内且不相交。', '两直线相交成直角。', '交点处的角不是直角。'];
    var d = ['M40 105H200', 'M120 30V124 M120 81h10v-10', 'M65 121L176 31'];
    var positions = [[40, 105, 200, 105], [120, 30, 120, 124], [65, 121, 176, 31]][k];
    var picture = h.svg(path('M40 71H200 ' + d[k]) + h.dot(40, 71, '', n[0]) + h.dot(200, 71, '', n[1]) +
      h.dot(positions[0], positions[1], '', n[2]) + h.dot(positions[2], positions[3], '', n[3], 9, 15), '两条直线的局部');
    var prompt = '同一平面内，图中直线 ' + n[0] + n[1] + ' 与 ' + n[2] + n[3] + ' 有什么关系？';
    if (h.pick([true, false])) {
      return choose(h, id, prompt, relation[k], relation.filter(function (_, i) { return i !== k; }),
        '先找交点，再看交角。', why[k], picture);
    }
    return h.multi(id, prompt + ' 选出符合图意的描述。', [
      ['有平行关系', '延长后无交点'],
      ['有垂直关系', '形成直角'],
      ['形成锐角和钝角', '有一个交点']
    ][k], [['有一个交点', '形成直角'], ['有平行关系', '形成锐角和钝角'],
      ['有垂直关系', '延长后无交点']][k], options('找交点和直角标记。', why[k], picture));
  });

  function drawLine(id, title, perpendicular) {
    skill(id, title, function (h, key) {
      var x = h.int(key + '_x', 1, 5), y = h.int(key + '_y', 1, 5);
      var n = h.int(key + '_n', 1, 4);
      var end = perpendicular ? [x, y + n] : [x + n, y];
      var why = perpendicular ? '水平线的垂线是竖直线，横坐标保持不变。' : '水平线的平行线也是水平线，纵坐标保持不变。';
      var prompt = '在方格纸上，已知直线是横轴。从 P' + pairText(x, y) +
        ' 出发，沿' + (perpendicular ? '与横轴垂直的方向向上' : '与横轴平行的方向向右') + '走 ' + n + ' 格。';
      if (h.pick([true, false])) {
        return point(h, key, prompt + ' 请标出终点。', end[0], end[1], why, [mark(x, y, 'P')], true);
      }
      return choose(h, key, prompt + ' 终点在哪里？', pairText(end[0], end[1]),
        perpendicular ? [pairText(x + n, y), pairText(x, y - n)] : [pairText(x, y + n), pairText(x - n, y)],
        '先确定哪一个坐标保持不变。', why + '终点是 ' + pairText(end[0], end[1]) + '。');
    });
  }
  drawLine('parallel_draw', '过一点找平行方向', false);
  drawLine('perp_draw', '过一点找垂直方向', true);



  function ordered(h, id, prompt, list, why, picture) {
    return h.sort(id, prompt, list, options('找出前后步骤的依据。', why, picture));
  }

  skill('angle_name', '角的命名', function (h, id) {
    var n = names(h), angle = h.int(id, 35, 108);
    var p = '图中两条射线组成的角怎样命名？';
    var a = '∠' + n[0] + n[1] + n[2], b = '∠' + n[2] + n[1] + n[0];
    var wrong = ['∠' + n[1] + n[0] + n[2], '∠' + n[0] + n[2] + n[1]];
    var why = '公共端点 ' + n[1] + ' 是顶点，写在三个字母的中间。';
    var pic = turn(h, angle, n[0], n[1], n[2]);
    return h.pick([true, false]) ? choose(h, id, p, a, wrong, '哪个点是公共端点？', why, pic) :
      h.multi(id, p + ' 选出两种写法。', [a, b], wrong, options('顶点必须在中间。', why, pic));
  });

  skill('angle_vertex', '辨认角的顶点和边', function (h, id) {
    var n = names(h), pic = turn(h, h.int(id, 30, 110), n[0], n[1], n[2]);
    var why = n[1] + ' 是两条射线的公共端点，两边都从这里出发。';
    if (h.pick([true, false])) return choose(h, id, '图中 ∠' + n.slice(0, 3).join('') + ' 的顶点是哪个点？',
      n[1], [n[0], n[2]], '观察两条射线从哪里出发。', why, pic);
    return h.multi(id, '选出图中 ∠' + n.slice(0, 3).join('') + ' 的两条边。',
      ['射线 ' + n[1] + n[0], '射线 ' + n[1] + n[2]], ['射线 ' + n[0] + n[1], '射线 ' + n[2] + n[1]],
      options('角的边是从顶点出发的射线。', why, pic));
  });

  function angleKind(a) { return a < 90 ? '锐角' : a === 90 ? '直角' : a < 180 ? '钝角' : '平角'; }

  skill('angle_type', '按度数给角分类', function (h, id) {
    var a = h.pick([15, 25, 30, 40, 45, 60, 75, 80, 90, 100, 110, 120, 135, 145, 150, 180]);
    var types = ['锐角', '直角', '钝角', '平角'], answer = angleKind(a);
    var why = '大于 0° 且小于 90° 是锐角，90° 是直角，90° 到 180° 之间是钝角，180° 是平角。';
    if (h.pick([true, false])) return choose(h, id, a + '° 的角是哪一类？', answer,
      types.filter(function (t) { return t !== answer; }), '与 90° 和 180° 比较。', why);
    return h.match(id, '将 ' + a + '° 所在的一组角与名称配对。', [
      [a + '°', answer], [(a < 90 ? '110°' : '40°'), a < 90 ? '钝角' : '锐角'],
      [a === 90 ? '180°' : '90°', a === 90 ? '平角' : '直角']
    ], options('先定位两个分界度数。', why));
  });

  skill('angle_estimate', '用直角估测角度', function (h, id) {
    var n = names(h), a = h.pick([24, 36, 52, 66, 90, 108, 122, 137, 146]);
    var pic = turn(h, a, n[0], n[1], n[2]);
    var name = '∠' + n.slice(0, 3).join('');
    var why = '以直角为参照，图中的张开程度对应' + angleKind(a) + '，约为 ' + a + '°。';
    if (h.pick([true, false])) return choose(h, id, '图中 ' + name + ' 最接近哪个度数？',
      a + '°', [(a < 90 ? a + 32 : a - 32) + '°', (a <= 90 ? a + 64 : a - 64) + '°'],
      '先比较图中的角与直角。', why, pic);
    var comparison = a < 90 ? '比直角小' : a === 90 ? '与直角一样大' : '比直角大';
    return h.multi(id, '观察图中 ' + name + ' 的张开程度，选出正确的两项。', [angleKind(a), comparison],
      [a < 90 ? '钝角' : '锐角', a > 90 ? '比直角小' : '比直角大'], options('先找直角参照。', why, pic));
  });

  function measurePic(h, a, name) {
    var marks = '', t, x, y;
    for (t = 0; t <= 180; t += 30) {
      x = Math.round(92 * Math.cos(t * Math.PI / 180));
      y = Math.round(92 * Math.sin(t * Math.PI / 180));
      marks += path('M' + (120 + x) + ' ' + (116 - y) + 'l' + Math.round(-x / 13) + ' ' + Math.round(y / 13)) +
        label(120 + Math.round(x * 1.17), 120 - Math.round(y * 1.15), t);
    }
    return h.svg(path('M28 116A92 92 0 0 1 212 116H28 M120 116L' +
      Math.round(120 + 92 * Math.cos(a * Math.PI / 180)) + ' ' +
      Math.round(116 - 92 * Math.sin(a * Math.PI / 180)) + (a === 90 ? ' M120 106h10v10' : '')) +
      marks + h.dot(120, 116, '', name, -4, 20), '从右端零刻度起读的量角器');
  }

  skill('read_angle', '用量角器读角', function (h, id) {
    var a = h.pick([30, 60, 90, 120, 150]), n = names(h)[0];
    var picture = measurePic(h, a, n);
    var prompt = '角的顶点是 ' + n + '，一边朝右指向 0。';
    var why = '从右端 0° 起读，另一边对准 ' + a + '° 刻度。';
    if (h.pick([true, false])) return number(h, id, prompt + ' 这个角是多少度？', a, '°', '从起始边的零刻度读。', why, picture);
    return ordered(h, id, prompt + ' 排列量角器的操作步骤。', [
      '把量角器的中心对准 ' + n, '保持中心对准，把右端 0 刻度对准朝右的边', '两处都对准后，读另一边对应的刻度'
    ], why, picture);
  });

  skill('draw_angle', '确定角的另一边', function (h, id) {
    var a = h.pick([30, 60, 90, 120, 150]), n = names(h)[0], p = measurePic(h, 0, n);
    var why = '从右端零刻度逆时针量 ' + a + '°，连结顶点与这个刻度，继续延长得到射线。';
    if (h.pick([true, false])) return ordered(h, id, '以 ' + n + ' 为顶点，以上方半圆内的 ' + a +
      '° 为目标画角。把操作排好。', ['画出从 ' + n + ' 向右的起始射线', '对准中心及零刻度后，在 ' + a + '° 刻度处点记号',
      '过记号画出从 ' + n + ' 出发的第二条射线'], why, p);
    return choose(h, id, '从 ' + n + ' 点向右的射线逆时针转 ' + a + '°，新射线通过哪个刻度标记？',
      a + '° 处', [(a === 30 ? 60 : 30) + '° 处', (a === 150 ? 120 : 150) + '° 处'],
      '起始射线对准右端的 0。', why, p);
  });

  function fractionTurn(id, title, reverse) {
    skill(id, title, function (h, key) {
      var d = h.pick([4, 6, 8, 9, 10, 12, 15, 18, 20, 24]), k = h.int(key, 1, Math.floor(d / 2));
      var a = 360 / d * k;
      var why = '一周是 360°。等分成 ' + d + ' 份，每份 ' + (360 / d) + '°，取 ' + k + ' 份得 ' + a + '°。';
      var picture = turn(h, a, '', '', '?');
      if (reverse && h.pick([true, false])) {
        return h.frac(key, '转过 ' + a + '°，占完整一周的几分之几？', a, 360,
          options('用转过的度数除以一周的度数。', '一周是 360°，所以所占份额是 ' + h.fmt(a + '/360') + '。'));
      }
      if (h.pick([true, false])) return number(h, key, '把一周等分成 ' + d + ' 份，转过其中 ' + k + ' 份是多少度？',
        a, '°', '先求每份有多少度。', why, picture);
      return ordered(h, key, '把一周等分成 ' + d + ' 份，求其中 ' + k + ' 份的度数。排列步骤。', [
        '取一周的度数 360°', '用 360° 除以 ' + d + ' 得到每份的度数', '用每份的度数乘 ' + k
      ], why, picture);
    });
  }
  fractionTurn('turn_angle', '由周角的份数求度数', false);
  fractionTurn('turn_fraction', '周角与份额互换', true);

  function angleSum(id, title, total) {
    skill(id, title, function (h, key) {
      var a = 5 * h.int(key, 3, total === 90 ? 14 : 20);
      var b = total ? total - a : 5 * h.int(key + '_b', 3, 12);
      var whole = total || a + b;
      var prompt = total ? '一个角是 ' + a + '°，求它的' + (total === 90 ? '余角' : '补角') + '。' :
        '一条射线把 ' + whole + '° 的角分成两部分，其中一部分是 ' + a + '°，求另一部分。';
      var why = (total ? '两角的度数和是 ' : '相邻两部分的和是 ') + whole + '°，所以要用 ' + whole + '° − ' + a + '° = ' + b + '°。';
      var pic = !total ? turn(h, whole, '', '', whole + '°', a) :
        turn(h, total, '', '', total + '°', a);
      if (h.pick([true, false])) return number(h, key, prompt, b, '°', '用两个角的和减去已知角。', why, pic);
      return ordered(h, key, prompt + ' 排列求角的步骤。', [
        '先确定两部分的和是 ' + whole + '°', '由总度数减去已知的 ' + a + '°', '把差 ' + b + '° 作为所求角'
      ], why, pic);
    });
  }
  angleSum('angle_parts', '从整个角中减去已知部分', 0);
  angleSum('complement', '求一个角的余角', 90);
  angleSum('supplement', '求一个角的补角', 180);

  function intersectPic(h, a) {
    var shift = Math.round(36 / Math.tan(a * Math.PI / 180));
    var d = 'M42 70H198 M' + (120 - shift) + ' 106L' + (120 + shift) + ' 34';
    return h.svg(path(d) + label(151, 63, a + '°') + label(86, 83, '?'), '交角示意图');
  }

  skill('vertical', '对顶角相等', function (h, id) {
    var a = h.int(id, 7, 16) * 5, p = intersectPic(h, a);
    var why = '已知角和所求角分别与同一个角互补，从 180° 中减去同一角，所得相等。';
    var prompt = '示意图，不一定按比例。两条直线相交，已知一角为 ' + a + '°。';
    if (h.pick([true, false])) return number(h, id, prompt + ' 它的对顶角是多少度？', a, '°',
      '对顶角的两组边分别反向延伸。', why, p);
    return choose(h, id, prompt + ' 用什么理由可求图中与已知角相对的角？',
      '对顶角相等', ['邻补角相等', '相邻角互余'], '找两角是否共用一条边。', why, p);
  });

  skill('parallel_angles', '平行线的判定与性质', function (h, id) {
    var a = h.int(id, 7, 16) * 5;
    if (h.pick([true, false])) return number(h, id, '两条平行线被同一条直线所截，一组同位角中一个是 ' +
      a + '°，另一个是多少度？', a, '°', '同位角在两个交点处的位置相同。', '两直线平行，所以同位角相等。');
    return h.multi(id, '两直线被第三条直线所截。有一个内角是 ' + a + '°。哪些条件各自足以判定两直线平行？',
      ['它的内错角等于 ' + a + '°', '它的同旁内角等于 ' + (180 - a) + '°'],
      ['它的同旁内角等于 ' + a + '°', '它的对顶角等于 ' + a + '°'],
      options('内错角看是否相等，同旁内角看度数和。', '内错角相等或同旁内角互补均可判定平行。对顶角相等由同一个交点就能确定。'));
  });



  function triangleClass(id, title, both) {
    skill(id, title, function (h, key) {
      var a = h.int(key, 2, 14), k = h.int(key + '_k', 0, 2);
      var angles = [[45 + a, 45 + a, 90 - 2 * a], [30 + a, 60 - a, 90],
        [19 + a, 19 + a, 142 - 2 * a]][k];
      var types = ['锐角三角形', '直角三角形', '钝角三角形'];
      var sides = k === 1 ? '不等边三角形' : '等腰三角形';
      var prompt = '一个三角形的三个内角分别为 ' + h.shuffle(angles).join('°、') + '°。';
      var why = '最大角为 ' + Math.max.apply(null, angles) + '°，所以是' + types[k] + '。' +
        (both ? (k === 1 ? '三个角各不相等，所以三边各不相等。' : '两个角相等，所对的两条边相等。') : '');
    if (both && h.pick([true, false])) return choose(h, key, prompt + ' 哪一项同时正确描述边和角？',
      sides + '、' + types[k], [sides + '、' + types[(k + 1) % 3],
        (k === 1 ? '等腰三角形' : '不等边三角形') + '、' + types[k]],
      '先看最大角，再比较各角。', why);
    if (both) return h.multi(key, prompt + ' 分别按角和边选出正确分类。', [types[k], sides],
        [types[(k + 1) % 3], k === 1 ? '等腰三角形' : '不等边三角形'],
        options('先看最大角，再找有没有两个角相等。', why));
      if (h.pick([true, false])) return choose(h, key, prompt + ' 按角分类，它属于哪一类？',
        types[k], types.filter(function (_, i) { return i !== k; }), '看最大的内角。', why);
      return h.multi(key, prompt + ' 选出所有正确描述。', [types[k], '至少有两个锐角'],
        [types[(k + 1) % 3], types[(k + 2) % 3]], options('查看每个内角是否小于 90°。', why + '另外两个较小的角均小于 90°。'));
    });
  }
  triangleClass('triangle_angles', '按最大角给三角形分类', false);
  triangleClass('triangle_sides', '同时按边与角分类', true);

  skill('quad_type', '按边和角识别四边形', function (h, id) {
    var n = names(h), k = h.int(id, 0, 2);
    var desc = ['四条边相等，四个角都是直角', '四条边相等，有一个钝角', '四个角都是直角，相邻两边长度不同'];
    var labels = ['正方形', '菱形但不是正方形', '长方形但不是正方形'];
    var prompt = '四边形 ' + n.join('') + ' ' + desc[k] + '。';
    var why = ['等边加四个直角确定正方形。', '四边相等是菱形，有钝角就不是正方形。', '四个直角确定长方形，邻边不等就不是正方形。'];
    var pic = k === 1 ? h.svg(path('M76 48H166L192 134H102Z') +
      h.dot(76,48,'',n[0]) + h.dot(166,48,'',n[1]) + h.dot(192,134,'',n[2],10,3) + h.dot(102,134,'',n[3],-18,2), '菱形示意图') :
      h.svg(path(k === 0 ? 'M80 35h80v80H80Z M80 45h10V35 M150 35v10h10 M160 105h-10v10 M90 115v-10H80' :
        'M52 35h136v80H52Z M52 45h10V35 M178 35v10h10 M188 105h-10v10 M62 115v-10H52') +
        h.dot(k === 0 ? 80 : 52,35,'',n[0]) + h.dot(k === 0 ? 160 : 188,35,'',n[1]) +
        h.dot(k === 0 ? 160 : 188,115,'',n[2],8,14) + h.dot(k === 0 ? 80 : 52,115,'',n[3],-12,14), '四边形及直角标记');
    if (h.pick([true, false])) return choose(h, id, prompt + ' 请选择符合条件的一项。', labels[k],
      labels.filter(function (_, i) { return i !== k; }), '把四边是否相等、四角是否为直角分开看。', why[k], pic);
    return h.multi(id, prompt + ' 选出所有一定成立的性质。', ['两组对边分别平行', k === 1 ? '四条边一样长' : '有四个直角'],
      ['仅有一组对边平行', k === 1 ? '有四个直角' : '有两个钝角'],
      options('利用图形的定义，并观察对边。', why[k] + '这类四边形的两组对边分别平行。', pic));
  });

  skill('quad_properties', '四边形的包含关系', function (h, id) {
    var name = names(h).join(''), k = h.int(id, 0, 2);
    var type = ['正方形', '长方形', '菱形'][k];
    var guaranteed = ['四条边都相等', '四个角都是直角', '四条边都相等'][k];
    var possible = ['两条邻边长度不相等', '四条边都相等', '四个角都是直角'][k];
    var why = '由' + type + '的定义可知，' + guaranteed + '；它也有两组分别平行的对边。';
    if (h.pick([true, false])) return choose(h, id, type + ' ' + name + ' 一定具备哪项性质？',
      guaranteed, [possible, '仅有一组对边平行'], '分清定义要求和个别情形。', why);
    return h.multi(id, type + ' ' + name + ' 一定具备哪些性质？', [guaranteed, '两组对边分别平行'],
      [possible, '仅有一组对边平行'], options('想一想哪条性质每次都成立。', why));
  });

  function coordinates(h, id) {
    var x = h.int(id + '_x', 1, 8);
    var y = 1 + ((x + h.int(id + '_y', 0, 6)) % 8);
    return [x, y];
  }

  function coordinatePic(h, x, y, name) {
    var inner = '', i;
    for (i = 1; i <= 8; i++) {
      inner += '<path d="M' + (53 + i * 15) + ' 120V0 M53 ' + (120 - i * 13) +
        'h120" stroke="#cbd5e1"/>' + label(53 + i * 15, 137, i) + (i < 9 ? label(39, 124 - i * 13, i) : '');
    }
    return h.svg(inner + path('M53 13V120H185') + label(42, 136, 0) +
      label(188, 113, 'x') + label(62, 15, 'y') +
      h.dot(53 + x * 15, 120 - y * 13, '', name, 6, -6), '第一象限坐标网格');
  }

  skill('plot', '按坐标描点', function (h, id) {
    var v = coordinates(h, id), x = v[0], y = v[1], n = names(h)[0];
    var p = '点 ' + n + ' 的坐标是 ' + pairText(x, y) + '。';
    var why = '从原点先向右 ' + x + ' 格，再向上 ' + y + ' 格。';
    if (h.pick([true, false])) return point(h, id, p + ' 在网格中标出它。', x, y, why, [], true);
    return ordered(h, id, p + ' 按“先横后纵”的读法排列描点步骤。', [
      '找到原点', '从原点沿横轴向右 ' + x + ' 格', '从刚到的位置向上 ' + y + ' 格并描点'
    ], why);
  });

  skill('read_point', '读取第一象限的坐标', function (h, id) {
    var v = coordinates(h, id), x = v[0], y = v[1], n = names(h)[0];
    var why = '横向与原点相隔 ' + x + ' 格，纵向相隔 ' + y + ' 格，按先横后纵写成 ' + pairText(x, y) + '。';
    var picture = coordinatePic(h, x, y, n);
    if (h.pick([true, false])) return choose(h, id, '读出图中 ' + n + ' 的坐标。', pairText(x, y),
      [pairText(y, x), pairText(x - 1, y), pairText(x, y - 1)], '先向横轴投影，再向纵轴投影。', why, picture);
    return number(h, id, '图中 ' + n + ' 的' + (x % 2 ? '横' : '纵') + '坐标是多少？',
      x % 2 ? x : y, '', '看对应坐标轴上的刻度。', why, picture);
  });

  skill('grid_length', '求横向或纵向线段的长', function (h, id) {
    var start = h.int(id, 1, 4), d = h.int(id + '_d', 2, 5), fixed = h.int(id + '_fixed', 1, 8);
    var vertical = h.pick([true, false]);
    var p = vertical ? pairText(fixed, start) : pairText(start, fixed);
    var q = vertical ? pairText(fixed, start + d) : pairText(start + d, fixed);
    var why = '两点的' + (vertical ? '横' : '纵') + '坐标相同，距离是另一坐标的大数减小数，等于 ' + d + '。';
    if (h.pick([true, false])) return number(h, id, '求 P' + p + ' 到 Q' + q + ' 的距离。', d, '格',
      '先找两点哪个坐标相同。', why);
    return ordered(h, id, '求 P' + p + ' 到 Q' + q + ' 的距离。排列步骤。', [
      '找出相同的坐标', '把不同的两个坐标 ' + start + ' 和 ' + (start + d) + ' 取出', '用大数减小数得到距离'
    ], why);
  });

  skill('grid_route', '在方格地图上确定位置', function (h, id) {
    var x = h.int(id, 1, 4), y = h.int(id + '_y', 1, 4);
    var u = h.int(id + '_u', 1, 4), v = h.int(id + '_v', 1, 4);
    var prompt = '方格地图上，驿站在 ' + pairText(x, y) + '，向东 ' + u + ' 格再向北 ' + v + ' 格是水井。';
    var why = '东对应横坐标增加，北对应纵坐标增加，所以终点为 ' + pairText(x + u, y + v) + '。';
    if (h.pick([true, false])) return point(h, id, prompt + ' 请标出水井。', x + u, y + v, why, [mark(x, y, '驿站')], true);
    return choose(h, id, prompt + ' 水井的坐标是什么？', pairText(x + u, y + v),
      [pairText(x + u, y), pairText(x, y + v), pairText(x + u + 1, y + v)], '横、纵方向分别走了多少？', why);
  });

  skill('grid_retrace', '由终点和路线找起点', function (h, id) {
    var x = h.int(id, 4, 9), y = h.int(id + '_y', 4, 9);
    var a = h.int(id + '_a', 1, 3), b = h.int(id + '_b', 1, 3);
    var prompt = '从营地向东 ' + a + ' 格再向北 ' + b + ' 格到达车站 ' + pairText(x, y) + '。';
    var why = '返回营地要向南 ' + b + ' 格，再向西 ' + a + ' 格，横、纵坐标分别减去相应格数。';
    if (h.pick([true, false])) return point(h, id, prompt + ' 请标出营地。', x - a, y - b, why, [mark(x, y, '车站')], true);
    return choose(h, id, prompt + ' 营地起初在哪个格点？', pairText(x - a, y - b),
      [pairText(x + a, y + b), pairText(x - a, y + b), pairText(x + a, y - b)],
      '从车站开始，按相反方向退回。', why);
  });

  function prism(h, a, b, c, inside) {
    return h.svg(path('M48 61H164V121H48Z M48 61L78 34H194V94L164 121 M164 61L194 34 M48 111h10v10') +
      path('M48 121L78 94H194 M78 34V94', true) +
      label(106, 138, a) + label(193, 116, b) + label(30, 93, c) + (inside ? label(123, 87, inside) : ''), '长方体示意图');
  }

  function rectGrid(h, w, t, partial) {
    var edges = '', i, j;
    for (i = 0; i < w; i++) {
      for (j = 0; j < t; j++) {
        if (!partial || i === 0 || j === t - 1) edges += '<rect x="' + (35 + i * 15) + '" y="' +
          (20 + j * 15) + '" width="15" height="15" fill="#dbeafe" stroke="#2563eb"/>';
      }
    }
    return h.svg(edges + path('M35 20h' + w * 15 + 'v' + t * 15 + 'H35Z M35 30h10V20') +
      label(35 + w * 7.5, 38 + t * 15, '面积 ?'), '铺有边长为一的正方形方格的长方形');
  }

  // 计算练习在直接填空与过程排序间切换，两个题面使用相同的已知量。
  function calculation(id, title, makeData) {
    skill(id, title, function (h, key) {
      var d = makeData(h, key);
      if (h.pick([true, false])) return number(h, key, d.prompt, d.answer, d.unit, d.hint, d.steps.join('。') + '。', d.picture);
      return ordered(h, key, d.prompt + ' 按计算顺序排列步骤。', d.steps, d.steps.join('。') + '。', d.picture);
    });
  }

  function dimensions(h, id) {
    return [h.int(id + '_a', 3, 9), h.int(id + '_b', 2, 7), h.int(id + '_c', 2, 5)];
  }

  function data(prompt, answer, unitLabel, hint, steps, picture) {
    return { prompt: prompt, answer: answer, unit: unitLabel, hint: hint, steps: steps, picture: picture };
  }

  calculation('grid_area', '由单位正方形数面积', function (h, id) {
    var d = dimensions(h, id), a = d[0], b = d[1];
    return data('每格是边长 1 厘米的正方形。图中长方形每行 ' + a + ' 格，有 ' + b + ' 行，面积是多少？',
      a * b, '平方厘米', '每格是一平方厘米，合计所有格。', [
        '确定每一格的面积是 1 平方厘米', '算总格数 ' + a + ' × ' + b + ' = ' + a * b,
        '把总格数换成面积 ' + a * b + ' 平方厘米'
      ], rectGrid(h, a, b, h.pick([true, false])));
  });

  skill('grid_build', '用指定面积拼长方形', function (h, id) {
    var d = dimensions(h, id), a = d[0], b = d[1], s = a * b;
    var prompt = '用 ' + s + ' 块边长 1 厘米的正方形无重叠、无空隙地拼长方形，每行恰好 ' + a + ' 块。';
    var why = '总块数 = 每行块数 × 行数，所以行数是 ' + s + ' ÷ ' + a + ' = ' + b + '。';
    if (h.pick([true, false])) return number(h, id, prompt + ' 应铺几行？', b, '行', '用总块数除以每行块数。', why);
    return ordered(h, id, prompt + ' 排列拼接步骤。', ['先排满一行 ' + a + ' 块',
      '照第一行的长度继续铺设，直至用完 ' + s + ' 块', '数一共铺出了 ' + b + ' 行'], why);
  });

  function rectArea(id, title, inverse) {
    calculation(id, title, function (h, key) {
      var d = dimensions(h, key), a = d[0], b = d[1], s = a * b;
      if (inverse) return data('示意图，不一定按比例。长方形面积为 ' + s + ' 平方厘米，一边长 ' + a + ' 厘米，另一边多长？',
        b, '厘米', '面积除以已知边长。', ['由面积公式列出 ' + a + ' × 未知边长 = ' + s,
          '用 ' + s + ' ÷ ' + a + ' 得 ' + b, '检验 ' + a + ' × ' + b + ' 正好是 ' + s + '，写上长度单位'], box(h, a, '?', s + ' cm²'));
      return data('示意图，不一定按比例。长方形两条相邻边长 ' + a + ' 厘米和 ' + b + ' 厘米，面积是多少？',
        s, '平方厘米', '用相邻的两条边长相乘。', ['沿一条边每行可排 ' + a + ' 个单位方格',
          '另一边决定共有 ' + b + ' 行，所以算 ' + a + ' × ' + b, '得到 ' + s + ' 平方厘米'], box(h, a, b, '?'));
    });
  }
  rectArea('rectangle', '由边长求长方形面积', false);
  rectArea('rect_inverse', '由长方形面积反求边长', true);

  calculation('perimeter', '沿边界求周长', function (h, id) {
    var d = dimensions(h, id), a = d[0], b = d[1], p = 2 * (a + b);
    return data('示意图，不一定按比例。给两条相邻边长 ' + a + ' 米和 ' + b + ' 米的长方形菜地围一圈，需要多长的围栏？',
      p, '米', '只算边界一圈，记得两组对边。', ['认出两组对边分别长 ' + a + ' 米和 ' + b + ' 米',
        '把四边加起来，列式 2 × (' + a + ' + ' + b + ')', '求得围栏长 ' + p + ' 米'], box(h, a, b, '周长 ?'));
  });

  calculation('perimeter_inverse', '由周长反求边长', function (h, id) {
    var d = dimensions(h, id), a = d[0], b = d[1], p = 2 * (a + b);
    return data('示意图，不一定按比例。长方形周长 ' + p + ' 厘米，一条边长 ' + a + ' 厘米，它的邻边长多少？',
      b, '厘米', '周长的一半是一组相邻边的长度和。', ['先求两邻边的长度和 ' + p + ' ÷ 2 = ' + (a + b),
        '减去已知边长 ' + a + '，得到 ' + b, '检验两组对边的和等于 ' + p + '，写上厘米'], box(h, a, '?', '周长 ' + p));
  });

  skill('perimeter_area', '分清面积和周长', function (h, id) {
    var d = dimensions(h, id), a = d[0], b = d[1];
    var p = '长方形院子相邻两边长 ' + a + ' 米和 ' + b + ' 米。';
    var why = '围一圈要算边界长度，即四边相加；铺满要算覆盖范围，即两条邻边相乘。';
    if (h.pick([true, false])) return h.match(id, p + ' 把任务和算式配对。', [
      ['沿边围栏', '2 × (' + a + ' + ' + b + ')'], ['铺满地面', a + ' × ' + b]
    ], options('围栏沿边，地砖覆盖里面。', why));
    return h.multi(id, p + ' 选出两条正确的单位说明。', ['围栏总长度用米', '铺地的总面积用平方米'],
      ['铺地的总面积用米', '围栏总长度用平方米'], options('看测量的是边界还是覆盖范围。', why));
  });



  calculation('step_perimeter', '由平行边补出缺失的边长', function (h, id) {
    var d = dimensions(h, id), a = d[0], b = d[1], c = d[2], p = 2 * (a + b + c);
    var pic = h.svg(path('M40 32H184V72H113V115H40Z M40 42h10V32') +
      label(108, 25, a + ' + ' + c) + label(209, 58, b) + label(148, 65, c) +
      label(126, 98, '?') + label(75, 132, a) + label(21, 81, b + c), '各角为直角或凹角的台阶形');
    return data('示意图，不一定按比例。图中相邻边都沿水平或竖直方向。最左竖边长 ' + (b + c) +
      ' 米，右上竖边长 ' + b + ' 米，整条上边长 ' + (a + c) + ' 米。求周长。',
      p, '米', '两段向下的长度之和等于左边向上的长度。', [
        '缺失竖边长为 ' + (b + c) + ' − ' + b + ' = ' + c + ' 米',
        '横边的总长度是 2 × ' + (a + c) + '，竖边的总长度是 2 × ' + (b + c),
        '把横边与竖边的长度相加，得到 ' + p + ' 米'
      ], pic);
  });

  function slanted(h, shape, base, height, top, area) {
    var d = shape === '三角形' ? 'M46 112L105 32 191 112Z' :
      'M46 112L85 32H' + (shape === '梯形' ? 159 : 230) + 'L191 112Z';
    return h.svg(path(d) + path('M105 32V112', true) + path('M105 103h9v9') +
      label(118, 132, base) + label(121, 81, height) + (top === '' ? '' : label(126, 25, top)) +
      (area === '' ? '' : label(156, 96, area)), shape + '的底和高');
  }

  function baseArea(id, title, shape, inverse) {
    calculation(id, title, function (h, key) {
      var d = dimensions(h, key), a = 2 * d[0], b = d[1];
      var half = shape === '三角形', s = a * b / (half ? 2 : 1);
      var reason = half ? '两个同样的三角形可拼成同底等高的平行四边形' : '沿高割补可拼成长方形';
      var pic = slanted(h, shape, a, inverse ? '?' : b, '', inverse ? 'S=' + s : 'S=?');
      var prefix = '示意图，不一定按比例。' + shape + '的底为 ' + a + ' 厘米，';
      if (inverse) return data(prefix + '面积为 ' + s + ' 平方厘米，求这条底上的高。', b, '厘米',
        half ? '先把面积乘 2，再除以底。' : '把面积除以底。', [
          reason + '，所以底乘高等于' + (half ? '两倍面积' : '原面积'),
          '底乘高等于 ' + (a * b) + '，用 ' + (a * b) + ' ÷ ' + a,
          '得到高 ' + b + ' 厘米'
        ], pic);
      return data(prefix + '对应的高为 ' + b + ' 厘米，面积是多少？', s, '平方厘米',
        '只用所选底以及对应的垂直高度。', [reason, '用底 ' + a + ' 乘高 ' + b + (half ? ' 后除以 2' : ''),
          '面积等于 ' + s + ' 平方厘米'], pic);
    });
  }
  baseArea('para_area', '平行四边形的面积', '平行四边形', false);
  baseArea('para_inverse', '由平行四边形面积求高', '平行四边形', true);
  baseArea('tri_area', '三角形的面积', '三角形', false);
  baseArea('tri_inverse', '由三角形面积求高', '三角形', true);

  skill('altitude', '识别三角形的底与高', function (h, id) {
    var n = names(h), why = '底取 ' + n[0] + n[1] + '，就从对面的顶点 ' + n[2] + ' 向底所在直线作垂线。';
    var pic = h.svg(path('M43 109H193L102 34Z') + path('M102 34V109', true) + path('M102 100h9v9') +
      h.dot(43,109,'',n[0],-8,17) + h.dot(193,109,'',n[1],6,16) +
      h.dot(102,34,'',n[2],0,-10) + h.dot(102,109,'',n[3],0,16), '三角形的一条高');
    var prompt = '图中以 ' + n[0] + n[1] + ' 为底。';
    if (h.pick([true, false])) return choose(h, id, prompt + ' 哪条线段是对应的高？',
      n[2] + n[3], [n[0] + n[2], n[1] + n[2]], '高垂直于底。', why, pic);
    return h.multi(id, prompt + ' 哪两项是这条高应满足的条件？',
      ['从 ' + n[2] + ' 出发', '垂直于直线 ' + n[0] + n[1]], ['从 ' + n[0] + ' 出发', '平行于直线 ' + n[0] + n[1]],
      options('找对面的顶点和小方角。', why, pic));
  });

  calculation('right_area', '直角边与三角形面积', function (h, id) {
    var d = dimensions(h, id), a = 2 * d[0], b = d[1];
    return data('示意图，不一定按比例。一个直角三角形的两直角边长为 ' + a + ' 和 ' + b + ' 厘米，面积是多少？',
      a * b / 2, '平方厘米', '两直角边互相垂直，可以直接作为一组底和高。', [
        '选择长为 ' + a + ' 厘米的直角边作底，另一条垂直边作高',
        '用 ' + a + ' × ' + b + ' 算出同底等高的长方形面积',
        '取其一半，得 ' + a * b / 2 + ' 平方厘米'
      ], tri(h, a, b, '', 'S=?'));
  });

  calculation('trapezoid', '梯形的面积', function (h, id) {
    var d = dimensions(h, id), a = 2 * d[0], b = a + 2 * d[2], t = d[1], s = (a + b) * t / 2;
    return data('示意图，不一定按比例。梯形的上底 ' + a + '、下底 ' + b + '、高 ' + t + '，单位都是厘米。求面积。',
      s, '平方厘米', '上、下底先相加，再乘高，最后除以 2。', [
        '用两个相同梯形拼成平行四边形，拼出的底为 ' + a + ' + ' + b,
        '保持原来的高 ' + t + '，所以拼图面积为 ' + ((a + b) * t),
        '一份梯形占拼图的一半，面积为 ' + s + ' 平方厘米'
      ], slanted(h, '梯形', b, t, a, 'S=?'));
  });

  calculation('compose_area', '用补图法求组合面积', function (h, id) {
    var d = dimensions(h, id), a = d[0] + 4, b = d[1] + 3, u = d[2], v = 2;
    var pic = h.svg(path('M43 30H191V82H130V116H43Z M43 40h10V30') +
      path('M191 82V116H130', true) + label(115, 23, a) + label(25, 78, b) +
      label(157, 77, u) + label(206, 103, v) + label(96, 75, 'S=?'), '右下角挖去一块的长方形');
    return data('示意图，不一定按比例。' + a + ' 厘米乘 ' + b + ' 厘米的长方形，右下角剪去 ' + u +
      ' 厘米乘 ' + v + ' 厘米的小长方形，余下面积是多少？', a * b - u * v, '平方厘米',
      '把缺角补回去再扣掉它。', ['先把缺角补成面积为 ' + a * b + ' 的大长方形',
        '算出补上的缺角面积 ' + u + ' × ' + v + ' = ' + u * v, '从大长方形的面积中减掉缺角面积，得 ' + (a * b - u * v) + ' 平方厘米'], pic);
  });

  skill('area_formulas', '识别平面图形面积公式', function (h, id) {
    var n = names(h), shape = h.pick(['三角形', '平行四边形', '梯形', '菱形', '筝形']);
    var pairs = [
      ['三角形', '底 × 高 ÷ 2'], ['平行四边形', '底 × 高'], ['梯形', '(上底 + 下底) × 高 ÷ 2'],
      [shape === '筝形' ? '筝形' : '菱形', '两条对角线长的积 ÷ 2']
    ];
    var why = '三角形和梯形可用加倍拼图，平行四边形可割补成长方形。菱形和筝形的对角线互相垂直，沿对角线拆成三角形后合计可得对角线积的一半。';
    var correct = pairs.filter(function (pair) { return pair[0] === shape; })[0][1];
    if (h.pick([true, false])) return h.match(id, '把展板 ' + n[0] + ' 上的图形与面积公式配对。' +
      (shape === '筝形' ? ' 筝形有两组相邻的等边。' : ''), pairs, options('用同底等高或垂直对角线分割来想。', why));
    return choose(h, id, '展板 ' + n[0] + ' 上的' + shape + '面积该用哪条公式？' +
      (shape === '筝形' ? ' 筝形有两组相邻的等边。' : ''), correct,
      pairs.filter(function (pair) { return pair[0] !== shape; }).map(function (pair) { return pair[1]; }),
      '想一想怎样分割或拼合。', why);
  });

  function circlePic(h, radius, inside) {
    return h.svg('<circle cx="112" cy="75" r="53" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>' +
      path('M112 75H165') + h.dot(112, 75, '', 'O', -17, -7) +
      label(140, 68, radius) + label(111, 98, inside), '以 O 为圆心的圆和一条半径');
  }

  calculation('diameter', '半径、直径与周长', function (h, id) {
    var r = h.int(id, 2, 12);
    return data('一个圆的半径为 ' + r + ' 厘米，求周长是 π 的多少倍。', 2 * r, '',
      '先用半径求直径，周长是直径的 π 倍。', ['把半径乘 2 得到直径 ' + (2 * r) + ' 厘米',
        '用直径乘 π，得到周长 ' + (2 * r) + 'π 厘米', '从周长式中读出 π 的倍数 ' + (2 * r)], circlePic(h, r, '周长 ?'));
  });

  calculation('circle_area', '圆的面积', function (h, id) {
    var r = h.int(id, 2, 12);
    return data('一个圆的半径是 ' + r + ' 厘米，求面积中 π 的系数。', r * r, '',
      '先平方半径，再乘 π。', ['认出求面积要用半径 ' + r,
        '把半径平方，得 ' + r * r, '乘 π 得面积 ' + r * r + 'π 平方厘米，系数为 ' + r * r], circlePic(h, r, '面积 ?'));
  });

  calculation('circle_inverse', '由圆的周长或面积求半径', function (h, id) {
    var r = h.int(id, 2, 11), area = h.pick([true, false]), k = area ? r * r : 2 * r;
    return data('一个圆的' + (area ? '面积' : '周长') + '为 ' + k + 'π ' + (area ? '平方厘米' : '厘米') + '，半径是多少？',
      r, '厘米', area ? '系数是半径的平方。' : '周长除以 π 得直径。', [
        '先把已知量中 π 的系数取出，得到 ' + k,
        area ? '半径的平方是 ' + k + '，正平方根为 ' + r : '直径是 ' + k + '，除以 2 得 ' + r,
        '检验半径 ' + r + ' 厘米能还原原来的' + (area ? '面积' : '周长')
      ], circlePic(h, '?', (area ? '面积 ' : '周长 ') + k + 'π'));
  });

  calculation('sector', '扇形的面积与弧长', function (h, id) {
    var r = 2 * h.int(id, 2, 9), n = h.pick([2, 4]), area = h.pick([true, false]);
    var total = area ? r * r : 2 * r, k = total / n, angle = 360 / n;
    var arc = n === 2 ? 'M66 94A54 54 0 0 1 174 94H66 M120 94H174' :
      'M120 40A54 54 0 0 1 174 94H120Z M120 84h10v10';
    var pic = h.svg(path(arc) + label(148, 111, r) + label(125, 79, angle + '°') +
      label(173, 38, area ? '面积 ?' : '弧长 ?'), '扇形的圆心角和半径');
    return data('半径为 ' + r + ' 厘米的圆中，一个扇形的圆心角为 ' + angle + '°。求' +
      (area ? '扇形面积' : '扇形的弧长') + '中 π 的系数。', k, '', '先确定扇形占整圆的几分之几。', [
        '用 ' + angle + ' ÷ 360 得到整圆的 1/' + n,
        '整圆的' + (area ? '面积' : '周长') + '是 ' + total + 'π',
        '取整圆对应量的 1/' + n + '，所以 π 的系数等于 ' + k
      ], pic);
  });



  calculation('cubes', '分层清点单位立方体', function (h, id) {
    var d = dimensions(h, id), a = d[0], b = d[1], c = d[2];
    return data('示意图，不一定按比例。用边长 1 厘米的小立方体拼满一个长方体，每层有 ' +
      b + ' 排，每排 ' + a + ' 块，共 ' + c + ' 层，体积是多少？', a * b * c, '立方厘米',
      '算完整的一层，别漏掉里面看不见的方块。', ['一层有 ' + b + ' 排，每排 ' + a + ' 块',
        '先算一层有 ' + a * b + ' 块，再乘层数 ' + c, '每块是 1 立方厘米，所以体积为 ' + a * b * c + ' 立方厘米'],
      prism(h, a, b, c, 'V=?'));
  });

  calculation('cube_layers', '根据方块总数求层数', function (h, id) {
    var d = dimensions(h, id), base = d[0] * d[1], c = d[2];
    return data('用相同的小立方体严密拼成长方体，每一层铺 ' + base + ' 块，共用了 ' + base * c +
      ' 块，一共有几层？', c, '层', '每一层的块数相同。', [
      '认出每 ' + base + ' 块恰好组成一层', '把 ' + base * c + ' 按每组 ' + base + ' 块来分',
      '用除法得 ' + c + ' 层'
    ]);
  });

  calculation('prism_volume', '棱柱和圆柱的体积', function (h, id) {
    var d = dimensions(h, id), s = d[0] * d[1], z = d[2], cylinder = h.pick([true, false]);
    var pic = cylinder ? h.svg('<ellipse cx="120" cy="41" rx="57" ry="17" fill="#dbeafe" stroke="#2563eb"/>' +
      path('M63 41V112A57 17 0 0 0 177 112V41') + path('M63 112A57 17 0 0 1 177 112', true) +
      label(120, 46, s) + label(195, 83, z) + label(120, 91, 'V=?'), '圆柱的底面积与高') :
      prism(h, '', '', z, '底面积 ' + s);
    return data('示意图，不一定按比例。一个' + (cylinder ? '圆柱' : '直棱柱') + '的底面积为 ' + s +
      ' 平方厘米，高 ' + z + ' 厘米，体积是多少？', s * z, '立方厘米',
      '平行于底面的截面面积都和底面积相等。', ['每 1 厘米厚的一层体积是 ' + s + ' 立方厘米',
        '共有相当于 ' + z + ' 个这样的整层，所以乘 ' + z, '得到体积 ' + s * z + ' 立方厘米'], pic);
  });

  calculation('box_volume', '长方体体积与高', function (h, id) {
    var d = dimensions(h, id), a = d[0], b = d[1], c = d[2];
    return data('示意图，不一定按比例。长方体相邻的两条底边长 ' + a + ' 厘米、' + b + ' 厘米，体积是 ' +
      a * b * c + ' 立方厘米。高是多少？', c, '厘米', '体积除以底面积。', [
      '先求出底面积 ' + a + ' × ' + b + ' = ' + a * b,
      '用已知体积 ' + a * b * c + ' 除以底面积 ' + a * b, '得到高 ' + c + ' 厘米'
    ], prism(h, a, b, '?', 'V=' + a * b * c));
  });

  calculation('box_surface', '长方体的表面积', function (h, id) {
    var d = dimensions(h, id), a = d[0], b = d[1], c = d[2], s = 2 * (a * b + a * c + b * c);
    return data('示意图，不一定按比例。封闭的长方体纸箱长、宽、高为 ' + d.join('、') + ' 厘米，外表面积是多少？',
      s, '平方厘米', '上下、前后、左右各有两个面积相同的面。', [
        '把六个面分成三对，对应的边长分别是长和宽、长和高、宽和高',
        '每对先取一个面，面积之和为 ' + (s / 2),
        '把三种面各算两次，表面积为 ' + s + ' 平方厘米'
      ], prism(h, a, b, c, 'S=?'));
  });

  calculation('cone_volume', '圆锥的体积', function (h, id) {
    var d = dimensions(h, id), s = d[0] * d[1], t = 3 * d[2];
    var pic = h.svg(path('M64 109L120 24 176 109 A56 16 0 0 1 64 109') +
      path('M64 109A56 16 0 0 1 176 109 M120 24V109H153', true) + path('M120 101h8v8') +
      label(132, 75, t) + label(120, 133, '底面积 ' + s) + label(170, 67, 'V=?'), '圆锥的底面积与垂直高');
    return data('示意图，不一定按比例。圆锥底面积为 ' + s + ' 平方厘米，高为 ' + t + ' 厘米，体积是多少？',
      s * t / 3, '立方厘米', '用等底等高圆柱的体积除以 3。', [
        '想象一个底面积同为 ' + s + '、高同为 ' + t + ' 的圆柱',
        '它的体积是 ' + s + ' × ' + t + ' = ' + (s * t),
        '圆锥占它的三分之一，体积是 ' + (s * t / 3) + ' 立方厘米'
      ], pic);
  });

  skill('solid_formulas', '柱体与锥体公式配对', function (h, id) {
    var n = names(h)[0], cylinder = h.pick([true, false]);
    var pairs = [
      ['直棱柱的表面积', '2 × 底面积 + 底面周长 × 高'],
      ['圆柱的体积', '底面积 × 高'],
      ['圆锥的体积', '底面积 × 高 ÷ 3'],
      ['圆锥的表面积', 'π × 半径 × (半径 + 母线长)']
    ];
    var why = '柱体的体积是底面积乘高，等底等高的圆锥只占三分之一。直棱柱的侧面展开为总宽等于底面周长的一组长方形；圆锥侧面展开成扇形，面积等于 π 乘半径再乘母线长。';
    if (h.pick([true, false])) return h.match(id, '把展板 ' + n + ' 上的立体图形与公式配对。', pairs,
      options('体积看空间大小，表面积看展开后的面。', why));
    var correct = cylinder ? '2 × 底面积 + 底面周长 × 高' : 'π × 半径 × (半径 + 母线长)';
    return choose(h, id, '展板 ' + n + ' 上，封闭' + (cylinder ? '圆柱' : '圆锥') + '的表面积公式是哪一个？', correct,
      cylinder ? ['底面周长 × 高', '底面积 + 底面周长 × 高'] :
        ['π × 半径 × 母线长', 'π × 半径 × (2 × 半径 + 母线长)'],
      '侧面加上实际存在的底面。', cylinder ? '侧面展开成长方形，再加上两个圆形底面。' : '圆锥有一个圆形底面和一个扇形侧面。' + why);
  });

  function triple(h) {
    var t = h.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15],
      [7, 24, 25], [12, 16, 20], [10, 24, 26]]);
    return h.pick([true, false]) ? t : [t[1], t[0], t[2]];
  }

  function pyth(id, title, leg) {
    calculation(id, title, function (h, key) {
      var t = triple(h), a = t[0], b = t[1], c = t[2];
      if (leg) return data('示意图，不一定按比例。直角三角形的斜边长 ' + c + '，一条直角边长 ' + a + '，求另一条直角边。',
        b, '', '用斜边平方减掉已知直角边的平方。', [
          '最大边 ' + c + ' 所对的是直角，所以它是斜边',
          '列出未知边的平方 ' + c + '² − ' + a + '² = ' + b * b, '取正平方根，得到 ' + b
        ], tri(h, a, '?', c));
      return data('示意图，不一定按比例。直角三角形两条直角边长为 ' + a + ' 和 ' + b + '，斜边有多长？',
        c, '', '两条直角边的平方相加，再取正平方根。', [
          '先认出 ' + a + ' 和 ' + b + ' 是夹着直角的两条边',
          '由勾股定理得斜边的平方为 ' + a + '² + ' + b + '² = ' + c * c,
          '取正平方根，得到斜边长 ' + c
        ], tri(h, a, b, '?'));
    });
  }
  pyth('hypotenuse', '由两直角边求斜边', false);
  pyth('leg', '由斜边和一直角边求另一直角边', true);

  calculation('isosceles', '在等腰三角形中作高', function (h, id) {
    var t = triple(h), a = t[0], b = t[1], c = t[2];
    var pic = h.svg(path('M40 115L120 25 200 115Z') + path('M120 25V115', true) +
      path('M120 105h10v10') + label(56, 70, c) + label(183, 70, c) + label(120, 134, 2 * a) + label(134, 79, '?'),
      '等腰三角形及底边上的高');
    return data('示意图，不一定按比例。等腰三角形的腰长为 ' + c + '，底长为 ' + (2 * a) + '，求底边上的高。',
      b, '', '底边上的高平分底边。', ['底边上的高把底分成两个长为 ' + a + ' 的线段',
        '在任一半的直角三角形中算高的平方 ' + c + '² − ' + a + '² = ' + b * b,
        '取正平方根，得高为 ' + b], pic);
  });

  function pythMeasure(id, title, area) {
    calculation(id, title, function (h, key) {
      var t = triple(h), a = t[0], b = t[1], c = t[2], value = area ? a * b / 2 : a + b + c;
      return data('示意图，不一定按比例。直角三角形斜边长 ' + c + ' 厘米，一条直角边长 ' + a +
        ' 厘米，求' + (area ? '面积' : '周长') + '。', value, area ? '平方厘米' : '厘米',
        '先补出缺少的直角边。', ['由斜边平方减去已知直角边平方，得到未知直角边的平方 ' + b * b,
          '开平方得到未知直角边 ' + b,
          (area ? '用两直角边的积除以 2' : '把三条边相加') + '，结果为 ' + value], tri(h, a, '?', c, area ? 'S=?' : ''));
    });
  }
  pythMeasure('pyth_perimeter', '用勾股定理求周长', false);
  pythMeasure('pyth_area', '用勾股定理求面积', true);

  calculation('ladder', '把梯子问题化成直角三角形', function (h, id) {
    var t = triple(h), a = t[0], b = t[1], c = t[2];
    return data('示意图，不一定按比例。平地和竖直墙面相交成直角。一架 ' + c + ' 米长的梯子架在墙上，梯脚离墙 ' +
      b + ' 米，梯顶离地多少米？', a, '米', '梯子是斜边，地上的距离是一条直角边。', [
        '用墙、地面、梯子组成直角三角形，墙上的高度是未知直角边',
        '用斜边平方减去地面距离的平方，得 ' + c + '² − ' + b + '² = ' + a * a,
        '取正平方根，梯顶高 ' + a + ' 米'
      ], tri(h, '?', b, c));
  });

  calculation('space_diag', '长方体对角线的两次勾股计算', function (h, id) {
    var k = h.int(id, 1, 9), a = k, b = 2 * k, c = 2 * k;
    var pic = h.svg(path('M48 61H164V121H48Z M48 61L78 34H194V94L164 121 M164 61L194 34 M48 111h10v10 M164 112l-7 -3 -8 4') +
      path('M48 121L78 94H194 M78 34V94 M48 121L194 94', true) +
      '<path d="M48 121L194 34" stroke="#dc2626" stroke-width="2"/>' +
      label(102, 137, a) + label(193, 115, b) + label(29, 91, c) + label(131, 69, '?'), '长方体的红色体对角线');
    return data('示意图，不一定按比例。长方体的长为 ' + a + '、宽为 ' + b + '、高为 ' + c +
      '。连接一对不在同一面上的顶点，线段有多长？', 3 * k, '', '先求底面对角线的平方，保留平方值再用一次勾股定理。', [
        '底面对角线的平方是 ' + a + '² + ' + b + '² = ' + (a * a + b * b),
        '底面对角线与高互相垂直，所求线段平方为 ' + (a * a + b * b) + ' + ' + c + '² = ' + 9 * k * k,
        '取正平方根，得到 ' + 3 * k
      ], pic);
  });

  function distance(id, title, askForHypotenuse) {
    calculation(id, title, function (h, key) {
      var t = triple(h), x = h.int(key + '_x', -5, 3), y = h.int(key + '_y', -5, 3);
      var u = x + t[0], v = y + t[1];
      return data('P' + pairText(x, y) + ' 和 Q' + pairText(u, v) +
        (askForHypotenuse ? ' 连线与过 P 的水平线、过 Q 的竖直线围成直角三角形。求斜边长。' : ' 之间的直线距离是多少？'),
        t[2], '', '把两坐标差看成直角三角形的两条直角边。', [
          '横向相差 ' + (u - x) + '，纵向相差 ' + (v - y),
          '两方向互相垂直，距离的平方等于 ' + t[0] + '² + ' + t[1] + '² = ' + t[2] * t[2],
          '取正平方根，得到距离 ' + t[2]
        ], tri(h, t[1], t[0], '?'));
    });
  }
  distance('distance', '由坐标差求两点距离', false);
  distance('distance_triangle', '在坐标平面中构造直角三角形', true);



  function signed(h, id) {
    return h.pick([-1, 1]) * h.int(id, 1, 4);
  }

  function movement(h, id, prompt, x, y, u, v, why, wrong) {
    if (h.pick([true, false])) return point(h, id, prompt + ' 标出像点。', u, v, why, [mark(x, y, 'P')]);
    return choose(h, id, prompt + ' 选择像点的坐标。', pairText(u, v), wrong,
      '分别追踪横坐标和纵坐标怎样变化。', why);
  }

  skill('identify_map', '辨认平移、旋转与轴对称', function (h, id) {
    var n = names(h).slice(0, 3).join(''), k = h.int(id, 0, 2);
    var types = ['平移', '旋转', '轴对称变换'];
    var moves = ['沿同一方向移动相同距离', '绕同一点按同一方向转过相同的角', '关于同一直线取镜像'];
    var prompt = '对三角形 ' + n + '，每个顶点都' + moves[k] + '。';
    var why = moves[k] + '，这是' + types[k] + '的作法。';
    if (h.pick([true, false])) return choose(h, id, prompt + ' 这是什么变换？', types[k],
      types.filter(function (_, i) { return i !== k; }), '看运动有没有固定中心或对称轴。', why);
    return h.match(id, '为三角形 ' + n + ' 的三种作法找到对应名称。', types.map(function (t, i) {
      return [t, moves[i]];
    }), options('区分整体移动、绕点转动与镜像。', '平移统一方向和距离；旋转统一中心和角度；轴对称由一条对称轴确定。'));
  });

  skill('identify_invariant', '识别变换中的不动点', function (h, id) {
    var n = names(h)[0], x = signed(h, id), y = signed(h, id + '_y');
    var p = '在方格中标出点 ' + n + pairText(x, y) + '。';
    var why = '旋转中心自身不动，对称轴上的点与自身重合；非零平移会移动每个点。';
    if (h.pick([true, false])) return h.multi(id, p + ' 哪些变换保持这个点的位置？',
      ['绕 ' + n + ' 转 90°', '关于过 ' + n + ' 的直线作轴对称'],
      ['向右平移一格', '向下平移一格'], options('想象把手指放在转轴或折痕上。', why));
    return choose(h, id, p + ' 哪种变换一定会移动这个点？', '向左平移两格',
      ['绕 ' + n + ' 转 90°', '关于过 ' + n + ' 的直线作轴对称'], '先找固定中心或固定轴。', why);
  });

  skill('translate', '求平移后的坐标', function (h, id) {
    var x = h.int(id, -4, 1), y = h.int(id + '_y', -1, 4);
    var a = h.int(id + '_a', 1, 4), b = h.int(id + '_b', 1, 4);
    return movement(h, id, 'P' + pairText(x, y) + ' 向右 ' + a + ' 格，再向下 ' + b + ' 格。',
      x, y, x + a, y - b, '向右使横坐标加 ' + a + '，向下使纵坐标减 ' + b + '。',
      [pairText(x - a, y - b), pairText(x + a, y + b), pairText(x, y - b)]);
  });

  skill('find_translation', '由对应点确定平移方向和距离', function (h, id) {
    var x = h.int(id, -4, 1), y = h.int(id + '_y', -1, 4);
    var a = h.int(id + '_a', 1, 4), b = h.int(id + '_b', 1, 4);
    var p = 'P' + pairText(x, y) + ' 平移到 Q' + pairText(x + a, y - b) + '。';
    var why = '用像点坐标分别减去原坐标，得到横向 ' + a + '、纵向 −' + b + '。';
    if (h.pick([true, false])) return choose(h, id, p + ' 平移方向和距离是什么？',
      '右 ' + a + ' 格，下 ' + b + ' 格', ['左 ' + a + ' 格，下 ' + b + ' 格', '右 ' + a + ' 格，上 ' + b + ' 格'],
      '用终点坐标减去起点坐标。', why);
    return h.multi(id, p + ' 选出实际发生的两个分方向移动。',
      ['右 ' + a + ' 格', '下 ' + b + ' 格'], ['左 ' + a + ' 格', '上 ' + b + ' 格'],
      options('横纵两个方向分别比较。', why));
  });

  skill('rotate', '求旋转后的坐标', function (h, id) {
    var x = signed(h, id), y = signed(h, id + '_y'), counter = h.pick([true, false]);
    var u = counter ? -y : y, v = counter ? x : -x;
    return movement(h, id, 'P' + pairText(x, y) + ' 绕原点' + (counter ? '逆时针' : '顺时针') + '旋转 90°。',
      x, y, u, v, '横、纵方向互换，再按旋转方向确定符号，得到 ' + pairText(u, v) + '。',
      [pairText(-u, -v), pairText(-x, -y), pairText(x, y)]);
  });

  skill('find_rotation', '由对应点确定旋转', function (h, id) {
    var x = signed(h, id), y = signed(h, id + '_y'), k = h.int(id + '_k', 0, 2);
    var labels = ['逆时针 90°', '顺时针 90°', '旋转 180°'];
    var v = [[-y, x], [y, -x], [-x, -y]][k];
    var why = '从原点出发比较两条射线的方向。逆时针 90° 对应 (−y，x)，顺时针 90° 对应 (y，−x)，半周对应 (−x，−y)。';
    var p = 'P' + pairText(x, y) + ' 绕原点转到 Q' + pairText(v[0], v[1]) + '。';
    if (h.pick([true, false])) return choose(h, id, p + ' 下面哪一种旋转符合？', labels[k],
      labels.filter(function (_, i) { return i !== k; }), '从射线 OP 转向 OQ。', why);
    return number(h, id, p + ' 要转的最小角度是多少？', k === 2 ? 180 : 90, '°',
      '比较这两条射线是反向还是垂直。', why);
  });

  skill('reflect', '求轴对称后的坐标', function (h, id) {
    var x = signed(h, id), y = signed(h, id + '_y'), horizontal = h.pick([true, false]);
    var axis = horizontal ? '横轴' : '纵轴';
    return movement(h, id, '把 P' + pairText(x, y) + ' 关于' + axis + '作轴对称。', x, y,
      horizontal ? x : -x, horizontal ? -y : y,
      '像点在' + axis + '的另一侧，到轴的距离相等，沿轴方向的坐标保持不变。',
      [horizontal ? pairText(-x, y) : pairText(x, -y), pairText(-x, -y), pairText(x, y)]);
  });

  skill('find_reflection', '由对应点确定对称轴', function (h, id) {
    var x = signed(h, id), y = signed(h, id + '_y'), horizontal = h.pick([true, false]);
    var axis = horizontal ? '横轴' : '纵轴';
    var p = 'P' + pairText(x, y) + ' 与 Q' + (horizontal ? pairText(x, -y) : pairText(-x, y)) + ' 互为轴对称点。';
    var why = '对称轴是线段 PQ 的垂直平分线，过线段中点并且与 PQ 垂直，所以是' + axis + '。';
    if (h.pick([true, false])) return choose(h, id, p + ' 对称轴是哪条线？',
      axis, [horizontal ? '纵轴' : '横轴', '直线 PQ'], '找对应点连线的垂直平分线。', why);
    return h.multi(id, p + ' 对称轴具备哪些性质？', ['经过线段 PQ 的中点', '垂直于 PQ'],
      ['平行于 PQ', '经过点 P'], options('折叠时两点要正好重合。', why));
  });

  skill('rigid_measures', '由对应关系求变换后的长度和角度', function (h, id) {
    var d = dimensions(h, id), angle = 5 * d[0] + 20, length = d[1];
    var how = h.pick(['平移', '旋转', '轴对称变换']);
    var p = '一个图形经' + how + '后，AB 对应 A′B′，∠A 对应 ∠A′。AB 长 ' + length + ' 厘米，∠A 为 ' + angle + '°。';
    var why = how + '保持两点间的距离，也保持对应角的度数。';
    if (h.pick([true, false])) return number(h, id, p + ' ∠A′ 是多少度？', angle, '°', '比较对应角。', why);
    return h.multi(id, p + ' 选出正确说法。', ['A′B′ 长 ' + length + ' 厘米', '∠A′ 是 ' + angle + '°'],
      ['A′B′ 长 ' + (length + 1) + ' 厘米', '∠A′ 是 ' + (angle + 10) + '°'], options('对应边和对应角分别比较。', why));
  });

  skill('map_shape', '让整幅图按同一规则变换', function (h, id) {
    var x = h.int(id, 1, 4), y = signed(h, id + '_y'), u = h.int(id + '_u', 1, 4);
    var p = '已知三角形的一个顶点 P' + pairText(x, y) + '，整个三角形先向左 ' + u + ' 格，再关于横轴作轴对称。';
    var why = '对每个顶点先把横坐标减 ' + u + '，再把纵坐标取相反数。';
    return movement(h, id, p + ' 追踪顶点 P。', x, y, x - u, -y, why,
      [pairText(x - u, y), pairText(x, -y), pairText(x + u, -y)]);
  });

  skill('scale_factor', '求位似比', function (h, id) {
    var a = h.int(id, 2, 10), k = h.pick([2, 3, 4]), shrink = h.pick([true, false]);
    var old = shrink ? a * k : a, next = shrink ? a : a * k;
    var p = '位似变换中，原线段长 ' + old + ' 厘米，对应的像线段长 ' + next + ' 厘米。求像与原图的对应长度比值。';
    var why = '按题意用像的长度除以原长度，得到 ' + h.fmt(next + '/' + old) + '。';
    if (h.pick([true, false])) {
      return shrink ? h.frac(id, p, 1, k, options('像长放在分子。', why)) :
        number(h, id, p, k, '', '用像长除以原长度。', why);
    }
    return ordered(h, id, p + ' 排列计算步骤。', ['先确定原长 ' + old + ' 和像长 ' + next,
      '用像长 ' + next + ' 除以原长 ' + old, '把商写成' + (shrink ? ' 1/' + k : '整数 ' + k)], why);
  });

  skill('dilate', '求位似图形的顶点', function (h, id) {
    var x = signed(h, id), y = signed(h, id + '_y'), shrink = h.pick([true, false]);
    var a = x > 0 ? 1 : -1, b = y > 0 ? 1 : -1;
    x = a * (Math.abs(x) % 2 + 1);
    y = b * (Math.abs(y) % 2 + 1);
    var p = '把三角形以原点为中心' + (shrink ? '缩小到原来的一半' : '放大到原来的 2 倍') +
      '，对应点在同一条从原点出发的射线上。顶点 P 的原坐标是 ' + pairText(shrink ? 2 * x : x, shrink ? 2 * y : y) + '。';
    return movement(h, id, p, shrink ? 2 * x : x, shrink ? 2 * y : y, shrink ? x : 2 * x, shrink ? y : 2 * y,
      '从原点出发的两个位移分量都乘以同一个位似比。',
      shrink ? [pairText(x, 2 * y), pairText(2 * x, y), pairText(-x, -y)] :
        [pairText(2 * x, y), pairText(x, 2 * y), pairText(-2 * x, -2 * y)]);
  });

  skill('congruence', '用保距变换判断全等', function (h, id) {
    var n = names(h), how = h.pick(['平移', '旋转', '轴对称变换']);
    var why = '平移、旋转和轴对称均保留每条边长及每个角的度数。原图与像可以重合，所以全等。';
    var p = '三角形 ' + n.slice(0, 3).join('') + ' 只经过一次' + how + '得到像。';
    if (h.pick([true, false])) return choose(h, id, p + ' 原图与像的关系是什么？',
      '一定全等', ['一定不全等', '要经过缩放才能全等'], '比较形状和大小。', why);
    return h.multi(id, p + ' 选出保持不变的量。', ['各边的长度', '各角的度数'],
      ['各边的长度都变为原来的两倍', '各角的度数都增加 10°'],
      options('全等只要求形状和大小相同。', why));
  });

  skill('similarity', '由缩放判断相似与全等', function (h, id) {
    var d = dimensions(h, id), k = h.pick([2, 3, 4]), a = d[0];
    var p = '三角形先平移，再以正位似比 ' + k + ' 作位似变换。原图一条边长 ' + a + ' 厘米。';
    var why = '平移保持长度和角度，位似保持角度但把所有边同倍放大，所以相似且不全等。';
    if (h.pick([true, false])) return h.multi(id, p + ' 选出正确说法。',
      ['两三角形相似', '对应边长 ' + a * k + ' 厘米'], ['两三角形全等', '对应角的度数乘 ' + k],
      options('分别看角度与边长。', why));
    return number(h, id, p + ' 像中对应边的长度是多少？', a * k, '厘米',
      '像与原图的对应边长比就是位似比。', why + '对应边长是 ' + a + ' × ' + k + ' = ' + a * k + ' 厘米。');
  });


  unit('basic-geo-lines', '直线、线段与射线', '📏', '辨认线的端点，认识并画出平行线和垂线。', {
      realm: { ascend: '平行云桥', galaxy: '射线航道' },
      landmarks: [{ ico: '📏', text: '端点碑' }, { ico: '🌉', text: '平行双桥' }]
    }, [
    ['线段有两个端点', '线段 AB 是 A 到 B 的有限部分，交换字母顺序仍是它。线段能用尺子测长。'],
    ['射线有方向', '射线 AB 从 A 出发，经 B 无限延伸。把 B 写在前面会把端点换掉。'],
    ['直线向两端延伸', '两点确定一条直线。画在纸上的只是一部分，两端可用箭头表示无限延伸。'],
    ['平行与垂直', '同一平面内两条不同直线始终不相交，就互相平行。相交成直角的两条直线互相垂直。']
  ], [
    level('辨认点和线', 'lines endpoints', 'recognizing_rays_lines_and_line_segments', card(
      '点用字母命名。用端点的个数和延伸方向，就能区分经过这些点的三种线。',
      '线段有两个端点，射线有一个端点，直线没有端点。',
      '给一条射线起名字',
      ['看到图形从 A 出发，穿过 B 后还向前延伸。', '它只有 A 一个端点，因此是射线。', '写作射线 AB，A 写在前面。'],
      '箭头表示延伸方向，本身不是端点。')),
    level('平行线与垂线', 'line_relation parallel_draw perp_draw', 'recognizing-parallel-and-perpendicular-lines drawing-parallel-and-perpendicular-lines', card(
      '平行线同方向延伸；垂线的交角是 90°。在方格纸上，沿同一横线走或沿同一竖线走，就能保持指定方向。',
      '平行记作 ∥，垂直记作 ⟂。',
      '过网格点找垂线',
      ['已知横轴和点 P(2，3)，要过 P 作横轴的垂线。', '横轴是水平线，跟它成直角的直线必须竖直。', '从 P 竖直向上找 Q(2，4)，画直线 PQ。'],
      '两段画出来没相碰，还要考虑所在直线延长后是否相交。')),
    level('线与方向挑战', 'lines endpoints line_relation parallel_draw perp_draw', '', card(
      '先确定对象有没有端点，再检查延长方向。要画经过指定点的线，可以先按要求找第二个点。',
      '过两点可以画且只能画一条直线。',
      '过一点找到平行线',
      ['横轴是水平线，给定 P(1，2)。', '为保持水平方向，取另一点 Q(4，2)，两点纵坐标相同。', '画过 P、Q 的直线，延长后仍与横轴不相交，因此平行。'],
      '先核对所画的线是否经过题目给的点。'))
  ]);

  unit('basic-geo-angle', '角的认识与度量', '📐', '用度数描述转动，认识角之间的数量关系。', {
      realm: { ascend: '量角天台', galaxy: '转角星站' },
      landmarks: [{ ico: '📐', text: '度数盘' }, { ico: '🔄', text: '互补角门' }]
    }, [
    ['角由两条射线组成', '两条射线的公共端点是顶点。用三个字母表示角时，把顶点写在中间。'],
    ['用一周定义角度', '把一周等分为 360 份，每份是 1°。同样的张开程度，不会因把边画长而改变。'],
    ['对准量角器', '先叠合中心与顶点，再让一边通过选定的零刻度。沿这一套刻度读另一边。'],
    ['角度可以相加', '相邻小角合起来组成大角，度数相加。余角的和是 90°，补角的和是 180°。']
  ], [
    level('认识角与命名', 'angle_name angle_vertex', 'naming-angles angle-basics', card(
      '从同一点出发的两条射线组成一个角。三个字母的记法能同时表达顶点和两条边。',
      '∠AOB 的顶点是 O，边是射线 OA 与 OB。',
      '确认角的顶点和边',
      ['找到射线 OA 和 OC，它们都从 O 出发。', '把 O 放中间，得到 ∠AOC。', '交换两边的字母也可写成 ∠COA。'],
      '同一顶点有几个角时，只写顶点容易混淆。')),
    level('按度数认识角', 'angle_type angle_estimate', 'angle_types recognizing-angles', card(
      '直角正好是四分之一周，可用作估测的参照。比直角小是锐角，比直角大且小于半周是钝角。',
      '锐角在 0° 与 90° 之间；钝角在 90° 与 180° 之间。',
      '比较 72° 和 103°',
      ['用 90° 作分界。', '72° 小于 90° 且大于 0°，是锐角。', '103° 大于 90° 且小于 180°，是钝角。'],
      '角的大小看张开的程度，与画出的边长无关。')),
    level('一周与角度', 'turn_angle turn_fraction', 'angles-in-circles', card(
      '把完整一周分成相同的角，总角度是 360°。取相同份数就得到相同比例的总角度。',
      '转角度数 = 360° × 所占份额。',
      '转过六分之一周',
      ['完整一周是 360°。', '六等分后，每份度数为 360° ÷ 6。', '结果为 60°。'],
      '半周是 180°，不是 90°。')),
    level('量角与画角', 'read_angle draw_angle angle_estimate', 'measuring_angles drawing-angles estimate-angle-measures', card(
      '量角器的刻度表示从零度边转过的角。量角与画角共用同一个起点和同一套刻度。',
      '量角器中心对准顶点，起始边对准 0°。',
      '从朝右的边画 120°',
      ['把量角器中心对准顶点，右端 0° 对准起始边。', '沿上半圆从右向左找到 120° 的刻度并点记号。', '从顶点过记号画射线，并核对它确实形成钝角。'],
      '遇到两圈刻度时，从起始边的那一圈零刻度读。')),
    level('角的和与差', 'angle_parts complement supplement vertical', 'decomposing-angles', card(
      '大角分成不重叠的相邻小角时，度数相加。两直线相交时，一对对顶角各自与同一个邻角互补，所以相等。',
      '余角之和 = 90°，补角之和 = 180°，对顶角相等。',
      '由一个交角求其余三个',
      ['两条直线相交，其中一个角是 65°。', '与它相邻的两个角各为 180° − 65° = 115°。', '对面的角与其中一个 115° 的角互补，因此是 65°。'],
      '相邻角有一条公共边，对顶角没有公共边。')),
    level('角度推理挑战', 'angle_name angle_estimate turn_fraction read_angle complement vertical', '', card(
      '先认清顶点与所求的两条边，再找直角、平角或完整一周等已知量。遇到交线，判断所求角与已知角是相邻还是相对。',
      '局部角 = 整体角 − 已知部分。',
      '从对顶角中找余角',
      ['一个交角为 40°，它的对顶角也是 40°。', '求这个对顶角的余角，要使两个角加起来等于 90°。', '用 90° − 40°，得到 50°。'],
      '题目求余角看 90°，求邻补角看 180°。'))
  ]);

  unit('basic-geometry-shapes', '三角形与四边形', '🔷', '根据边和角给图形分类，并用交角判断平行。', {
      realm: { ascend: '多边仙院', galaxy: '多边矩阵' },
      landmarks: [{ ico: '🔺', text: '三角亭' }, { ico: '🔷', text: '四边院' }]
    }, [
    ['三角形按角分类', '只需看最大的内角。它是锐角、直角或钝角时，三角形相应归类。'],
    ['三角形按边分类', '两条边相等的三角形叫等腰三角形，相等的边所对的角也相等。三条边都相等的是等边三角形。'],
    ['平行线的判定', '两条直线被第三条直线所截，内错角相等能判定两直线平行。已知平行也能反过来推出内错角相等。'],
    ['四边形的分类可以重叠', '长方形要求四个直角，菱形要求四条边相等。正方形同时满足这两组条件。']
  ], [
    level('给三角形分类', 'triangle_angles triangle_sides', 'identifying-triangles-by-angles classify-triangles-by-both-sides-and-angles', card(
      '同一个三角形可以分别按边和角分类。最大角决定角的分类，相等的边也可由相等的对角识别。',
      '三个内角的和是 180°；在同一三角形中，等角对等边。',
      '认识两个角为 40° 的三角形',
      ['第三个角是 180° − 40° − 40° = 100°。', '最大角 100° 是钝角，所以它是钝角三角形。', '两个 40° 所对的边相等，所以它也是等腰三角形。'],
      '等腰三角形也可以有钝角。')),
    level('图形里的平行与垂直', 'line_relation parallel_angles', 'recognizing-parallel-and-perpendicular-lines', card(
      '一条截线与两条直线各相交一次。已知这两条直线平行，可以由一处角度推出另一处同位或内错角的度数。',
      '两直线平行 ⇔ 同位角相等 ⇔ 内错角相等 ⇔ 同旁内角互补。',
      '用内错角判断平行',
      ['截线两侧、两条直线之间有一对角，分别为 65° 和 65°。', '这两角是内错角，度数相等。', '由内错角相等，判定这两条直线平行。'],
      '先按位置找角，再使用平行线性质或判定。')),
    level('根据边角认四边形', 'quad_type line_relation', 'classifying-shapes-by-line-and-angle-types', card(
      '分类时可先看有没有两组平行的对边，再看角和边。直角是长方形的特征，四条边相等是菱形的特征。',
      '平行四边形中，四角是直角得到长方形，四边相等得到菱形。',
      '认出有钝角的等边四边形',
      ['四条边相等，因此是菱形。', '这个四边形有一个 120° 的角，四角并非都是直角。', '所以它是菱形，但不是正方形。'],
      '只知道对边相等，不能直接认定是长方形。')),
    level('四边形的性质', 'quad_properties quad_type', 'properties-of-shapes', card(
      '定义中的每条条件都是这类图形共有的性质。满足条件较多的一类，可以同时属于条件较少的一类。',
      '正方形兼有长方形和菱形的性质。',
      '判断正方形属于哪些图形',
      ['先看四角，它们都是直角，所以属于长方形。', '再看四边，它们都相等，所以也属于菱形。', '它有两组分别平行的对边，因此也属于平行四边形。'],
      '分类时留意题目问“可以”还是“一定”。')),
    level('图形分类挑战', 'triangle_angles triangle_sides line_relation parallel_angles quad_type quad_properties', '', card(
      '先从已知找相等的边、直角和交角。这些证据可以先推出平行，再推出更具体的图形种类。',
      '两组对边分别平行的四边形是平行四边形。',
      '由交角认出长方形',
      ['两组对边分别被截出相等的内错角。', '两组对边分别平行，原图是平行四边形。', '若还已知一个角是 90°，由平行线性质可知其余角也都是 90°，所以是长方形。'],
      '还需四边相等才能进一步判定是正方形。'))
  ]);

  unit('basic-geo-coord-plane', '坐标平面', '🗺️', '在方格纸上读取、标出并比较第一象限的坐标。', {
      realm: { ascend: '双轴云台', galaxy: '坐标方阵' },
      landmarks: [{ ico: '📍', text: '原点碑' }, { ico: '🗺️', text: '首象限' }]
    }, [
    ['原点和两条轴', '坐标平面由垂直的横轴和纵轴确定，交点叫原点。通常横轴向右、纵轴向上是正方向。'],
    ['先横后纵', '有序数对的第一个数是横坐标，第二个数是纵坐标。交换顺序一般会换到另一个点。'],
    ['读点先找刻度', '过点画与两轴平行的线，可把位置投影到两条轴上。读出横轴和纵轴的刻度后按顺序写。'],
    ['同行或同列的距离', '同行的两点只有横坐标相差，同列的两点只有纵坐标相差。对应坐标的大数减小数就是距离。']
  ], [
    level('读坐标与描点', 'plot read_point', 'graphing_points identifying-points', card(
      '点在平面里的位置需要横、纵两个数。两个方向互相垂直，可以分开数格。',
      'P(x，y) 的第一项是横坐标，第二项是纵坐标。',
      '在方格上找到 P(4，2)',
      ['先找到原点。', '向右数 4 格到横轴上的标记。', '再向上数 2 格，标出点 P。'],
      '坐标 (4，2) 与 (2，4) 不同。')),
    level('坐标地图里的距离', 'grid_length grid_route plot grid_retrace', 'distance-between-points-in-first-quadrant-of-coordinate-plane coordinate-plane-word-problems--quadrant-1---basic-', card(
      '用坐标表示地点时，向东只改变横坐标，向北只改变纵坐标。同行或同列的两点可以直接数格求距离。',
      '横向距离 = 两横坐标之差的绝对值；纵向同理。',
      '求同一列两个地点的距离',
      ['驿站在 (2，1)，水井在 (2，6)。', '横坐标同为 2，只需要比较纵坐标。', '水井在驿站正北，距离 6 − 1 = 5 格。'],
      '两个数都变时，不能用一个坐标差当作直线距离。')),
    level('方格地图挑战', 'plot read_point grid_length grid_route grid_retrace', '', card(
      '先画轴、找原点，读清正方向。比较两地时，分别处理横向与纵向，最后检验终点。',
      '终点坐标 = 起点坐标分别加上对应方向的有向变化量。',
      '从位置恢复路线',
      ['邮局在 (1，2)，车站在 (5，4)。', '横坐标增加 4，先向东走 4 格，到 (5，2)。', '纵坐标增加 2，再向北走 2 格，到 (5，4)。'],
      '如果题目问按街道行走的路程，就把走过的各段相加。'))
  ]);


  unit('basic-geo-area-and-perimeter', '平面图形的面积与周长', '📏', '从数格子出发，用割补和分解计算常见平面图形。', {
      realm: { ascend: '方田仙圃', galaxy: '方格量场' },
      landmarks: [{ ico: '🧩', text: '割补台' }, { ico: '📏', text: '绕边径' }]
    }, [
    ['面积和周长用途不同', '面积数的是里面能铺多少单位正方形。周长量的是沿边界走一圈有多长。'],
    ['高必须和选定的底垂直', '平行四边形沿高割补可拼成长方形。两个相同三角形可拼成平行四边形，所以同底等高时三角形面积占一半。'],
    ['组合图形可以拆也可以补', '沿合适的线拆成简单图形可把面积相加。也可以补全后从大图形面积里扣掉补的部分。'],
    ['圆和扇形', '圆周长为 2πr，圆面积为 πr²。扇形转过全周的几分之几，其弧长与面积各占对应整圆量的同样份额。']
  ], [
    level('用单位方格量面积', 'grid_area grid_build', 'understand-area area_1 find-area-of-rectangles-by-counting-unit-squares', card(
      '一个单位正方形覆盖一个面积单位。相同的方格排成一行行，数所有行的格数就得到面积。',
      '每行格数 × 行数 = 总格数。',
      '数一张方格卡片',
      ['卡片铺满单位正方形，每行有 5 格。', '从上到下有 3 行，每行格数相同。', '用 5 × 3 = 15，面积是 15 平方单位。'],
      '数面积要数小正方形，数线段测的是长度。')),
    level('长方形的面积', 'grid_area rectangle rect_inverse', 'area-of-rectangles-with-partial-arrays finding-area-by-multiplying area-of-squares-and-rectangles find-a-missing-side-length-when-given-area-of-a-rectangle', card(
      '长方形铺满方格时，每行格数等于一条边的长度，行数由另一条边决定。已知两个量就能由乘法或除法求第三个量。',
      '长方形的面积 = 长 × 宽。',
      '从面积反推一条边',
      ['已知面积为 24 平方厘米，一条边长 6 厘米。', '列式 6 × 未知边长 = 24。', '用 24 ÷ 6 = 4，所以另一边长 4 厘米。'],
      '已知面积求边长时，最后用长度单位。')),
    level('沿边界求周长', 'perimeter perimeter_inverse perimeter_area step_perimeter', 'area-and-perimeter-scenarios perimeter_1 perimeter-2 find-perimeter-when-a-side-length-is-missing find-a-missing-side-length-when-given-perimeter area-perimeter-word-problems', card(
      '沿图形外边缘走一圈，走过各段的长度之和是周长。长方形的对边分别相等，因此只需两条相邻边就能算出周长。',
      '长方形周长 = 2 × (长 + 宽)。',
      '已知边界长度反求宽',
      ['长方形周长 18 米，长 6 米。', '周长的一半 18 ÷ 2 = 9 米，等于长与宽之和。', '宽为 9 − 6 = 3 米。'],
      '补出台阶形的缺边时，水平位移和竖直位移分别比较。')),
    level('平行四边形的面积', 'para_area para_inverse', 'area_of_parallelograms find-missing-side-when-given-area-of-a-parallelogram', card(
      '沿高切下一块，再平移到另一侧，可以拼成长方形。割补前后面积相等，拼出的长和宽分别等于原图的一组底和高。',
      '平行四边形面积 = 底 × 对应的高。',
      '求底为 8 的平行四边形面积',
      ['底为 8 厘米，对应的垂直高是 3 厘米。', '割补后的长方形长 8 厘米，宽 3 厘米。', '面积是 8 × 3 = 24 平方厘米。'],
      '斜着的边一般不等于高。')),
    level('三角形的底、高和面积', 'altitude right_area tri_area tri_inverse', 'find-base-and-height-on-a-triangle area-of-right-triangles area_of_triangles_1 find-length-when-given-area-of-a-triangle', card(
      '两个同样的三角形可拼成同底等高的平行四边形。求一个三角形的面积，只取拼图面积的一半。',
      '三角形面积 = 底 × 对应的高 ÷ 2。',
      '由面积求三角形的高',
      ['底为 6 厘米，面积为 15 平方厘米。', '同底等高的平行四边形面积是 30 平方厘米。', '用 30 ÷ 6 = 5，得到高 5 厘米。'],
      '直角三角形的两条直角边可以分别作底和高。')),
    level('梯形和组合图形', 'trapezoid compose_area area_formulas', 'areas_of_trapezoids_rhombi_and_kites area-of-quadrilaterals-and-polygons composing-and-decomposing-shapes', card(
      '把两个同样的梯形拼起来，得到底等于两底之和的平行四边形。复杂图形也可以用拆分相加或补全再减来求面积。',
      '梯形面积 = (上底 + 下底) × 高 ÷ 2。',
      '从梯形的两底与高出发',
      ['上底 4 厘米，下底 8 厘米，高 3 厘米。', '拼成的平行四边形面积为 (4 + 8) × 3 = 36 平方厘米。', '原梯形面积是 36 ÷ 2 = 18 平方厘米。'],
      '组合图形面积相加时，重叠部分不能重复算。')),
    level('圆和扇形', 'diameter circle_inverse circle_area sector', 'radius_diameter_and_circumference find-the-radius-or-diameter-of-a-circle-from-the-circumference-or-area area_of_a_circle area-and-circumference-of-parts-of-circles', card(
      '直径穿过圆心，长度是半径的两倍。相同半径下，圆心角越大，扇形所占面积和弧长就按同一比例增加。',
      '圆周长 = 2πr，圆面积 = πr²；扇形占比 = 圆心角 ÷ 360°。',
      '求四分之一圆的面积',
      ['半径为 6 厘米，圆心角为 90°，占全圆四分之一。', '整圆面积为 π × 6² = 36π 平方厘米。', '扇形面积为 36π ÷ 4 = 9π 平方厘米。'],
      '弧长只算曲边；扇形周长还要加上两条半径。')),
    level('面积与周长挑战', 'perimeter_area step_perimeter para_area tri_inverse compose_area sector', '', card(
      '先看题目求覆盖范围还是边界长度，再选乘除或边长求和。复杂图形先分解或补全，然后检验结果的单位。',
      '组合面积 = 各不重叠部分面积之和，也可用补全面积减去缺块面积。',
      '给缺一角的地面铺砖',
      ['原长方形相邻两边为 8 米和 5 米，剪去一角的 2 米乘 3 米长方形。', '铺砖求面积，用 8 × 5 算补全后的面积。', '扣掉 2 × 3 平方米，还要铺 34 平方米。'],
      '补上的部分只用来辅助计算。'))
  ]);

  unit('basic-geo-volume-sa', '体积与表面积', '🧊', '用单位立方体和展开图理解柱体、锥体的体积与表面积。', {
      realm: { ascend: '方块仙塔', galaxy: '立方舱群' },
      landmarks: [{ ico: '🧊', text: '立方塔' }, { ico: '📦', text: '展开台' }]
    }, [
    ['单位立方体', '棱长 1 厘米的小立方体体积是 1 立方厘米。堆放计数时，里面被遮住的方块也要计算。'],
    ['柱体按层计算', '柱体的每个平行截面与底面形状和大小相同。用底面积乘垂直高度就得到体积。'],
    ['从展开图找表面积', '长方体的相对面成对出现。圆柱的侧面展开后是长方形，其长和宽分别等于底面周长和高。'],
    ['圆锥有一个底面', '与圆柱等底等高时，圆锥的体积是圆柱的三分之一。圆锥的侧面展开成扇形，扇形半径是圆锥母线长。']
  ], [
    level('数单位立方体', 'cubes cube_layers', 'volume-with-unit-cubes volume_with_unit_cubes', card(
      '每个单位立方体占一个体积单位。完整长方体各层同样大，可以用乘法清点看不见的块。',
      '总体积 = 每层体积 × 层数。',
      '清点正方体积木',
      ['每层排 2 行，每行有 4 块棱长为 1 厘米的积木。', '一层有 2 × 4 = 8 块。', '叠 3 层共有 24 块，体积为 24 立方厘米。'],
      '只数最外层会漏掉里面的块。')),
    level('底面积乘高', 'prism_volume box_volume', 'volume-as-area-of-base-times-height volume_1', card(
      '长方体及圆柱都可看作许多相同的薄层叠成。底面积表示每层的覆盖范围，垂直高度表示叠起来有多厚。',
      'V = 底面积 × 高；长方体 V = 长 × 宽 × 高。',
      '由体积求水箱的高',
      ['底面长 4 分米，宽 3 分米，体积是 24 立方分米。', '底面积为 4 × 3 = 12 平方分米。', '高为 24 ÷ 12 = 2 分米。'],
      '要用与底面垂直的高。')),
    level('体积和表面积应用', 'box_volume box_surface cone_volume solid_formulas', 'volume_2', card(
      '装水的多少用体积计量，包纸需要的量用表面积计量。求体积要先判断立体形状，求表面积要数清所有外露面。',
      '圆锥 V = 底面积 × 高 ÷ 3；圆柱表面积 = 两底面积 + 侧面积。',
      '比较圆锥与圆柱容器',
      ['圆锥和圆柱的底面积都是 12 平方厘米，高都是 6 厘米。', '圆柱体积为 12 × 6 = 72 立方厘米。', '用等底等高的体积关系，圆锥为 72 ÷ 3 = 24 立方厘米。'],
      '表面积的单位是平方单位，体积的单位是立方单位。')),
    level('立体测量挑战', 'cubes prism_volume box_volume box_surface cone_volume solid_formulas', '', card(
      '先把题目归到求容量、求用料或反求尺寸，再确定用哪些面或哪组底和高。算完用平方或立方单位检查。',
      '长方体表面积 = 2 × (长 × 宽 + 长 × 高 + 宽 × 高)。',
      '求封闭长方体纸盒用纸面积',
      ['纸盒长 5 厘米、宽 3 厘米、高 2 厘米。', '三对面各取一个，面积为 15、10、6 平方厘米。', '各取两次，纸盒表面积为 2 × (15 + 10 + 6) = 62 平方厘米。'],
      '封闭盒子有六个面；没有盖时要扣掉盖的面积。'))
  ]);

  unit('basic-geometry-pythagorean-theorem', '勾股定理', '📐', '在平面图形、坐标和长方体中寻找直角三角形。', {
      realm: { ascend: '勾股天梯', galaxy: '斜边航线' },
      landmarks: [{ ico: '📐', text: '勾股碑' }, { ico: '🧊', text: '对角井' }]
    }, [
    ['直角对面是斜边', '直角三角形里，夹直角的两条边是直角边。第三边是斜边，也是最长边。'],
    ['平方和属于斜边', '两条直角边上的正方形面积之和等于斜边上的正方形面积。已知斜边时，可用平方差求另一条直角边。'],
    ['先作出直角', '等腰三角形底边上的高把底平分，可构成两个直角三角形。长方体的侧棱垂直于底面，也可构造直角三角形。'],
    ['用坐标差作直角边', '水平差与竖直差互相垂直。把点间连线当斜边，便可用勾股定理求距离。']
  ], [
    level('直角三角形的边长', 'hypotenuse leg isosceles', 'pythagorean_theorem_1 use-pythagorean-theorem-to-find-side-lengths-on-isosceles-triangles right-triangle-side-lengths', card(
      '两条直角边所张成的直角决定了平方和关系。常用的拼图证明把四个相同的直角三角形放进同样大的正方形，剩余面积分别体现斜边平方和两条直角边平方之和。',
      'a² + b² = c²，其中 c 是斜边长。',
      '由斜边和直角边求未知边',
      ['直角三角形的斜边长 10，一条直角边长 6。', '未知边的平方为 10² − 6² = 64。', '边长取正平方根，所以未知边长 8。'],
      '求斜边用平方和，求直角边用平方差。')),
    level('用勾股定理解决问题', 'pyth_perimeter pyth_area ladder space_diag', 'use-pythagorean-theorem-to-find-area-and-perimeter use-pythagorean-theorem-to-find-area pythagorean-theorem-word-problems--basic pythagorean-theorem-in-3d', card(
      '把实际问题中的水平、竖直关系找出来，就能使用直角三角形。用勾股定理求出的长度还可用于面积与周长，有些立体题要先找到底面对角线。',
      '长方体体对角线的平方 = 长² + 宽² + 高²。',
      '求长方体的一条体对角线',
      ['长、宽、高分别为 1、2、2，先在底面用勾股定理求出底面对角线平方 1² + 2² = 5。', '底面对角线与对应高组成直角，体对角线平方是 5 + 2² = 9。', '取正平方根，体对角线长 3。'],
      '第二次计算需要底面对角线的平方，中途可以保留平方值。')),
    level('坐标平面里的两点距离', 'distance distance_triangle', 'distance_formula', card(
      '点间连线与水平、竖直辅助线可以组成直角三角形。两条直角边长分别是横坐标之差和纵坐标之差的绝对值。',
      '距离 = √[(横坐标差)² + (纵坐标差)²]。',
      '求 P(1，2) 到 Q(4，6) 的距离',
      ['取辅助点 (4，2)，得到水平直角边长 3、竖直直角边长 4。', 'P 到 Q 是斜边，其平方等于 3² + 4² = 25。', '取正平方根得到距离 5。'],
      '沿格线走 7 格是折线路程，直线距离要用勾股定理。')),
    level('长度推理挑战', 'hypotenuse leg isosceles pyth_area space_diag distance', '', card(
      '先找或画出直角，再把已有长度填到正确的边上。求到未知边后，再按题意计算周长、面积或另一层距离。',
      '斜边² − 已知直角边² = 未知直角边²。',
      '求等腰三角形的面积',
      ['等腰三角形腰长 5，底长 6，作底边上的高，把底平分成两个长为 3 的线段。', '高的平方为 5² − 3² = 16，所以高是 4。', '面积为 6 × 4 ÷ 2 = 12 平方单位。'],
      '分出来的小三角形用半个底，求原面积要用整个底。'))
  ]);


  unit('basic-geo-transformations-congruence', '几何变换、全等与相似', '🔄', '追踪图形的顶点，理解运动与缩放改变了什么。', {
      realm: { ascend: '移形云廊', galaxy: '变换星门' },
      landmarks: [{ ico: '🪞', text: '镜像门' }, { ico: '🔍', text: '缩放台' }]
    }, [
    ['平移的各点走法相同', '图形每一点沿同一方向移动相同距离。方格中横向与纵向的步数可分别追踪。'],
    ['旋转要确定三件事', '旋转由中心、方向、角度决定。每个点到中心的距离不变。'],
    ['轴对称像折纸', '对称轴是对应两点连线的垂直平分线。轴上的点折过去后仍在原处。'],
    ['全等与相似', '平移、旋转和轴对称都保持大小和形状，所得图形与原图全等。等比例放大或缩小保持形状，所得图形与原图相似。']
  ], [
    level('认识几何变换', 'identify_map identify_invariant', 'identify-transformations', card(
      '平移像推动纸片，旋转像绕图钉转动纸片，轴对称像沿折痕翻折。观察每个点以什么方式改变位置，可以区分这些变换。',
      '平移看方向与距离；旋转看中心、方向与角度；轴对称看对称轴。',
      '识别用折痕得到的图形',
      ['一幅三角形图案印在折痕的一侧。', '把纸沿折痕对折，每个顶点映到折痕另一侧的对应点。', '展开得到的两图形关于折痕成轴对称。'],
      '轴对称变换的对象不需要自身就是轴对称图形。')),
    level('方格中的平移', 'translate find_translation', 'translations defining-translations', card(
      '平移向量对每个点都相同。知道一对对应点，就能用坐标相减找出整个图形的移动量。',
      '向右、上增加相应坐标，向左、下减少相应坐标。',
      '从一对顶点找平移',
      ['顶点 P 从 (1，3) 移到 (4，1)。', '横坐标差为 4 − 1 = 3，所以向右 3 格。', '纵坐标差为 1 − 3 = −2，所以向下 2 格。'],
      '每个顶点移动的方向和距离都相同。')),
    level('绕定点旋转', 'rotate find_rotation', 'rotate-points--basic- determine-rotations--basic-', card(
      '旋转后，对应点到中心的距离相同。绕原点转 90° 时，原来的水平和竖直分量会交换方向。',
      '绕原点逆时针 90°：(x，y) → (−y，x)。',
      '逆时针转动一个格点',
      ['点 P 在 (2，1)，从原点出发相当于向右 2 格、向上 1 格。', '逆时针转 90°，原来的向右变成向上，原来的向上变成向左。', '新位置向左 1 格、向上 2 格，即 (−1，2)。'],
      '逆时针 90° 与顺时针 90° 的像点一般不同。')),
    level('坐标轴上的轴对称', 'reflect find_reflection', 'reflections-1 determine-reflections', card(
      '把图形沿对称轴折叠，两个对应点会重合。它们的连线垂直于对称轴，且被对称轴平分。',
      '关于横轴取像：(x，y) → (x，−y)；关于纵轴取像：(x，y) → (−x，y)。',
      '由一对像点找折痕',
      ['P(3，2) 与 Q(3，−2) 是不同的对应点。', '它们的连线竖直，中点是 (3，0)。', '过中点作水平线，就是横轴。'],
      '若点原本就在轴上，折过去后保持原位。')),
    level('变换中的对应关系', 'rigid_measures map_shape congruence', 'find-measures-using-rigid-transformations transformation-preserved-properties mapping-shapes', card(
      '平移、旋转、轴对称都保持两点间的距离，因此同一个三角形变换后各边长与各角度都保留。变换可以接连做，每一步都用前一步的像。',
      '保距变换保持对应边长和对应角度。',
      '在两步变换中找一个顶点',
      ['点 P(3，2) 先左移 1 格，到 (2，2)。', '再关于横轴作轴对称，横坐标不变，纵坐标变号。', '终点是 (2，−2)，同样的两步适用于其他各顶点。'],
      '变换的顺序以题目要求为准。')),
    level('按比例放大与缩小', 'scale_factor dilate', 'defining-dilations-2 dilations', card(
      '以同一点为中心，沿相应射线把到中心的距离乘以同一个正数，就是正位似。原图形的边长因此也乘以这个数。',
      '位似比 = 像的对应长度 ÷ 原图的对应长度。',
      '把图形按二分之一缩小',
      ['原边长 8 厘米，像中对应边长 4 厘米。', '位似比为 4 ÷ 8 = 1/2。', '若以原点为中心，原顶点 (4，2) 的像是 (2，1)。'],
      '位似比用像比原图，方向不可颠倒。')),
    level('用变换看全等与相似', 'congruence similarity rigid_measures', 'exploring-rigid-transformations-and-congruence exploring-angle-preserving-transformations-and-similarity', card(
      '几个保距变换接连做，仍保持所有距离。若再按同一比例缩放，边长同比改变，角度仍保持，因此形状不变。',
      '全等时对应边相等；相似时对应边成比例，对应角相等。',
      '区分全等与相似',
      ['把三角形平移得到甲，再把甲按比例 2 放大得到乙。', '平移保距，因此原三角形与甲全等。', '乙的对应边长是原图的 2 倍，角度不变，所以乙与原图相似但不全等。'],
      '相似比为 1 时，相似图形也全等。')),
    level('几何变换挑战', 'translate rotate reflect map_shape dilate similarity', '', card(
      '先找变换类型与必要条件，再逐点追踪。最后核对整体的对应边与角，判断变换留下的是全等还是相似。',
      '平移、旋转、轴对称保距；正位似把所有对应长度变为原来的同一倍数。',
      '追踪平移加位似的像',
      ['顶点 P(1，2) 随图形先向右平移 1 格，得到 (2，2)。', '以原点为中心放大到 2 倍，两个坐标都乘 2，得到 (4，4)。', '整体由一次平移和一次正位似得到，对应角相等、边长变为 2 倍，与原图相似。'],
      '放大时每个点都要以同一个中心为准。'))
  ]);

  global.MathContent.register('bgeo', {
    id: 'bgeo',
    slug: 'basic-geo',
    title: '基础几何',
    order: 14,
    khanRef: '可汗中文版 · 基础几何',
    khanUrl: 'https://zh.khanacademy.org/math/basic-geo',
    realm: { ascend: '几何学宫', galaxy: '几何星区' },
    units: units,
    skills: skills
  });
})(window);
