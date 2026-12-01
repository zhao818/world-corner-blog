/* Parameterized, dependency-free question engine for Math Quest. */
(function (global) {
  'use strict';

  var calls = Object.create(null);
  var lastPick = Object.create(null);
  var lastQuestionSignature = Object.create(null);
  var serial = 0;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatMath(value) {
    var html = escapeHtml(value);
    html = html.replace(/(-?\d+)\s*\/\s*(\d+)/g, '<span class="m-frac"><span class="m-num">$1</span><span class="m-den">$2</span></span>');
    html = html.replace(/(^|[^A-Za-z0-9])([xyz])(?=$|[^A-Za-z0-9])/g, '$1<span class="m-var">$2</span>');
    return html;
  }

  function nextInt(skillId, min, max) {
    var n = calls[skillId] || 0;
    calls[skillId] = n + 1;
    var range = max - min + 1;
    var value = min + ((n * 7 + Math.floor(Math.random() * range) + 3) % range);
    if (range > 1 && lastPick[skillId] === value) value = min + ((value - min + 1) % range);
    lastPick[skillId] = value;
    return value;
  }

  function uniqueId(prefix) {
    serial += 1;
    return prefix + '_' + Date.now().toString(36) + '_' + serial.toString(36);
  }

  function shuffle(list) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function choiceQuestion(skillId, prompt, answer, distractors, opts) {
    opts = opts || {};
    var vals = [String(answer)];
    distractors.forEach(function (v) {
      v = String(v);
      if (vals.indexOf(v) === -1 && vals.length < 4) vals.push(v);
    });
    var bump = 1;
    while (vals.length < 4) {
      var fallback = String(answer) + (bump++);
      if (vals.indexOf(fallback) === -1) vals.push(fallback);
    }
    var options = shuffle(vals).map(function (v) {
      var label = opts.labels && opts.labels[v] != null ? opts.labels[v] : v;
      return { value: v, labelHtml: opts.labelFormatter ? opts.labelFormatter(label) : formatMath(label) };
    });
    var wrongHints = {};
    if (opts.wrongHints) wrongHints = opts.wrongHints;
    return {
      id: uniqueId(skillId), skillId: skillId, type: 'choice', typeLabel: '选择题',
      promptHtml: prompt, visualHtml: opts.visualHtml || '', hint: opts.hint || '先想清楚题目中的数量关系，再计算。',
      options: options, answer: String(answer), twoCol: true,
      explanationHtml: opts.explanationHtml || ('正确答案是 <strong>' + formatMath(answer) + '</strong>。'),
      wrongHints: wrongHints
    };
  }

  function keypadQuestion(skillId, prompt, answer, opts) {
    opts = opts || {};
    var q = {
      id: uniqueId(skillId), skillId: skillId, type: 'keypad', typeLabel: '填空计算',
      promptHtml: prompt, hint: opts.hint || '按运算顺序计算，并检查单位。',
      answer: String(answer), placeholder: opts.placeholder || '输入答案',
      explanationHtml: opts.explanationHtml || ('答案是 <strong>' + formatMath(answer) + '</strong>。')
    };
    if (opts.unit) q.unit = opts.unit;
    if (opts.accepted) q.accepted = opts.accepted.map(String);
    if (typeof opts.numericValue === 'number') q.numericValue = opts.numericValue;
    if (opts.requireExactRatio) q.requireExactRatio = true;
    if (opts.diagnose) q.diagnose = opts.diagnose;
    return q;
  }

  function numberLineQuestion(skillId, prompt, answer, startVal, explanation, hint) {
    var q = {
      id: uniqueId(skillId), skillId: skillId, type: 'number_line', typeLabel: '数轴定位',
      promptHtml: prompt, min: -6, max: 6, hint: hint || '从数轴上的 0 或标出的起点开始数格。',
      answer: answer, explanationHtml: explanation || ('数轴上正确的位置是 <strong>' + answer + '</strong>。')
    };
    if (typeof startVal === 'number') q.startVal = startVal;
    else q.startVal = null;
    return q;
  }

  function stepQuestion(skillId, prompt, chips, answerOrder, explanation, visualHtml) {
    return {
      id: uniqueId(skillId), skillId: skillId, type: 'step_blocks', typeLabel: '步骤拼块',
      promptHtml: prompt, visualHtml: visualHtml || '', hint: '每一步都要对等式两边做相同运算；先选能隔离未知数的步骤。',
      chips: shuffle(chips), answerOrder: answerOrder,
      explanationHtml: explanation
    };
  }

  function ratioGrid(a, b, factor) {
    var fruits = [];
    for (var i = 0; i < a; i++) fruits.push('<span aria-label="苹果">🍎</span>');
    for (var j = 0; j < b; j++) fruits.push('<span aria-label="梨">🍐</span>');
    return '<div class="icon-ratio-grid">' + fruits.join('') + '</div>' +
      (factor ? '<table class="ratio-table"><thead><tr><th>浓缩汁（杯）</th><th>水（杯）</th></tr></thead><tbody><tr><td>' + a + '</td><td>' + b + '</td></tr><tr><td>' + (a * factor) + '</td><td class="unknown">?</td></tr></tbody></table>' : '');
  }

  function makeRatioBasics() {
    var apples = nextInt('ratio_basics', 2, 8);
    var pears = nextInt('ratio_basics', 2, 7);
    var answer = apples + ':' + pears;
    var wrong1 = pears + ':' + apples;
    var wrong2 = (apples + 1) + ':' + pears;
    var wrong3 = apples + ':' + (pears + 1);
    return choiceQuestion('ratio_basics', '篮子里有 <strong>' + apples + '</strong> 个苹果和 <strong>' + pears + '</strong> 个梨。苹果与梨的比是多少？', answer,
      [wrong1, wrong2, wrong3], { visualHtml: ratioGrid(apples, pears), hint: '按“苹果在前、梨在后”的顺序写两个数量。', explanationHtml: '苹果与梨的比按题目顺序写为 <strong>' + apples + ':' + pears + '</strong>。' });
  }

  function makeRatioSimplify() {
    var pairs = [[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6], [3, 7], [4, 7], [5, 8]];
    var pair = pairs[nextInt('ratio_simplify_pair', 0, pairs.length - 1)];
    var k = nextInt('ratio_simplify_k', 2, 6);
    var a = pair[0] * k;
    var b = pair[1] * k;
    var simplified = pair[0] + ':' + pair[1];
    return keypadQuestion('ratio_simplify', '把比 <strong>' + a + ':' + b + '</strong> 化成最简整数比。', simplified, {
      requireExactRatio: true, placeholder: '例如 2:3', hint: '前项和后项同时除以最大公因数 ' + k + '。',
      explanationHtml: a + ':' + b + ' 的两项同时除以 ' + k + '，最简比是 <strong>' + simplified + '</strong>。',
      diagnose: function (raw) {
        var s = String(raw || '').replace(/：/g, ':').trim();
        if (s.indexOf(':') === -1) return '比要用“前项:后项”的格式输入，例如 ' + simplified + '。';
        if (s === pair[1] + ':' + pair[0]) return '前后顺序写反了，应该是 ' + simplified + '。';
        return '检查两项是否已同时除以最大公因数 ' + k + '，化到不能再约分。';
      }
    });
  }

  function makeRatioTable() {
    var a = nextInt('ratio_table', 2, 5);
    var b = a + nextInt('ratio_table', 2, 4);
    var factor = nextInt('ratio_table_factor', 2, 4);
    var answer = String(b * factor);
    return choiceQuestion('ratio_table', '浓缩汁与水按表格配比。若浓缩汁增加到原来的 <strong>' + factor + '</strong> 倍，需要多少杯水？', answer,
      [String(b + factor), String(b * (factor + 1)), String(a * factor)], {
        visualHtml: ratioGrid(a, b, factor), hint: '比例表两行要保持相同的倍数。',
        explanationHtml: '水也乘以 ' + factor + '：' + b + ' × ' + factor + ' = <strong>' + answer + ' 杯</strong>。'
      });
  }

  function makeUnitRate() {
    var each = nextInt('unit_rate_each', 4, 9);
    var count = nextInt('unit_rate_count', 3, 6);
    var total = each * count;
    return keypadQuestion('unit_rate', '小店里 <strong>' + count + '</strong> 个同款文具共 <strong>' + total + '</strong> 元。每个多少元？', each, {
      unit: '元', numericValue: each, hint: '单位率 = 总价 ÷ 数量。',
      explanationHtml: total + ' ÷ ' + count + ' = <strong>' + each + ' 元/个</strong>。'
    });
  }

  function makePercentVisual() {
    var cells = nextInt('percent_visual', 2, 8);
    var pct = cells * 10;
    return {
      id: uniqueId('percent_visual'), skillId: 'percent_visual', type: 'visual_bar', typeLabel: '互动涂色',
      promptHtml: '请把长条涂成 <strong>' + pct + '%</strong>。', totalCells: 10, cellStepValue: 10,
      unitLabel: '%', targetCells: cells, hint: '10 格平均代表 100%，所以每格代表 10%。',
      explanationHtml: '每格是 10%；涂 ' + cells + ' 格就是 <strong>' + pct + '%</strong>。'
    };
  }

  function makePercentConvert() {
    var tenths = nextInt('percent_convert', 1, 9);
    var hundredths = nextInt('percent_convert_hundredths', 1, 9);
    var pct = tenths * 10 + hundredths;
    var decimal = (pct / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    var ans = pct + '%';
    return choiceQuestion('percent_convert', '把小数 <strong>' + decimal + '</strong> 化成百分数。', ans,
      [(pct / 10) + '%', (pct * 10) + '%', (100 - pct) + '%'], {
        hint: '小数点向右移两位，再写百分号。',
        explanationHtml: decimal + ' × 100% = <strong>' + ans + '</strong>。'
      });
  }

  function makePercentOf() {
    var wholes = [20, 40, 50, 60, 80, 100, 120, 160, 200];
    var rates = [10, 15, 20, 25, 30, 40, 50, 60, 75, 80];
    var whole = wholes[nextInt('percent_of_whole', 0, wholes.length - 1)];
    var p = rates[nextInt('percent_of_rate', 0, rates.length - 1)];
    var answer = Number((whole * p / 100).toFixed(2));
    return keypadQuestion('percent_of', '求 <strong>' + whole + '</strong> 的 <strong>' + p + '%</strong>。', answer, {
      numericValue: answer, hint: '把 ' + p + '% 化成小数 ' + (p / 100) + '，再乘 ' + whole + '。',
      explanationHtml: whole + ' × ' + p + '% = ' + whole + ' × ' + (p / 100) + ' = <strong>' + answer + '</strong>。'
    });
  }

  function makePercentChange() {
    var prices = [40, 60, 80, 100, 120, 140, 160, 200];
    var discounts = [10, 20, 25, 30, 40, 50];
    var price = prices[nextInt('percent_change_price', 0, prices.length - 1)];
    var discount = discounts[nextInt('percent_change_discount', 0, discounts.length - 1)];
    var payRate = 100 - discount;
    var zhe = (payRate % 10 === 0) ? (payRate / 10) : (payRate / 10).toFixed(1);
    var answer = Number((price * payRate / 100).toFixed(2));
    var offAmount = Number((price * discount / 100).toFixed(2));
    return choiceQuestion('percent_change', '一件商品原价 <strong>' + price + ' 元</strong>，打 <strong>' + zhe + ' 折</strong>（优惠 ' + discount + '%），折后售价是多少元？', String(answer),
      [String(offAmount), String(price - discount), String(price + offAmount)], {
        hint: '打 ' + zhe + ' 折表示按原价的 ' + payRate + '% 付款。',
        explanationHtml: price + ' × ' + payRate + '% = <strong>' + answer + ' 元</strong>（优惠了 ' + offAmount + ' 元）。'
      });
  }

  function makeProportion() {
    var rate = nextInt('direct_proportion_rate', 3, 8);
    var x = nextInt('direct_proportion_x', 2, 5);
    var target = x + nextInt('direct_proportion_delta', 2, 5);
    var answer = rate * target;
    var visual = '<table class="ratio-table"><thead><tr><th>小时</th><th>路程（千米）</th></tr></thead><tbody><tr><td>1</td><td>' + rate + '</td></tr><tr><td>' + x + '</td><td>' + (rate * x) + '</td></tr><tr><td>' + target + '</td><td class="unknown">?</td></tr></tbody></table>';
    return choiceQuestion('direct_proportion', '骑行速度保持不变。按表格，骑行 <strong>' + target + '</strong> 小时可行驶多少千米？', String(answer),
      [String(rate + target), String(rate * x + target), String(rate * (target - 1))], {
        visualHtml: visual, hint: '先读出每小时行驶多少千米，再乘小时数。',
        explanationHtml: '每小时 ' + rate + ' 千米，' + target + ' 小时行驶 ' + rate + ' × ' + target + ' = <strong>' + answer + ' 千米</strong>。'
      });
  }

  function makeNegativePosition() {
    var answer = nextInt('negative_position', -5, 5);
    return numberLineQuestion('negative_position', '在数轴上点击 <strong>' + answer + '</strong> 的位置。', answer, null,
      '从 0 向' + (answer < 0 ? '左' : '右') + '移动 ' + Math.abs(answer) + ' 格，到达 <strong>' + answer + '</strong>。', '0 左边是负数，右边是正数。');
  }

  function makeOpposite() {
    var magnitude = nextInt('opposite_absolute', 1, 6);
    var value = nextInt('opposite_absolute_sign', 0, 1) ? magnitude : -magnitude;
    var answer = String(-value);
    return choiceQuestion('opposite_absolute', '数 <strong>' + value + '</strong> 的相反数是多少？', answer,
      [String(value), String(Math.abs(value)), String(-Math.abs(value) - 1)], {
        hint: '相反数与原数到 0 的距离相同，方向相反。',
        explanationHtml: value + ' 的相反数是 <strong>' + answer + '</strong>。'
      });
  }

  function makeNegativeCompare() {
    var a = -nextInt('negative_compare_a', 1, 6);
    var b = -nextInt('negative_compare_b', 1, 6);
    if (a === b) b = (b === -6) ? -5 : b - 1;
    var answer = String(Math.max(a, b));
    return choiceQuestion('negative_compare', '比较 <strong>' + a + '</strong> 和 <strong>' + b + '</strong>，哪个数更大？', answer,
      [String(Math.min(a, b)), String(-a), String(-b)], {
        hint: '数轴上越靠右的数越大。',
        explanationHtml: a + ' 与 ' + b + ' 相比，<strong>' + answer + '</strong> 在数轴上更靠右。'
      });
  }

  function makeNegativeAdd() {
    var start = nextInt('negative_add_start', -5, 3);
    var change = nextInt('negative_add_change', -3, 3);
    if (change === 0) change = 2;
    if (start + change < -6 || start + change > 6) change = -change;
    var answer = start + change;
    return numberLineQuestion('negative_add', '从起点 <strong>' + start + '</strong> 出发，计算 <strong>' + start + (change > 0 ? ' + ' : ' − ') + Math.abs(change) + '</strong>。点击终点。', answer, start,
      '从 ' + start + ' 开始，' + (change > 0 ? '向右' : '向左') + '移动 ' + Math.abs(change) + ' 格，结果是 <strong>' + answer + '</strong>。', '沿数轴移动：加正数向右，加负数向左。');
  }

  function makeNegativeSubtract() {
    var a = nextInt('negative_subtract_a', -5, 5);
    var b = nextInt('negative_subtract_b', -5, 5);
    if (b === 0) b = -2;
    var answer = a - b;
    return keypadQuestion('negative_subtract', '计算 <strong>' + a + ' − (' + b + ')</strong>。', answer, {
      numericValue: answer, hint: '减去一个数，等于加上它的相反数。',
      explanationHtml: a + ' − (' + b + ') = ' + a + ' + (' + (-b) + ') = <strong>' + answer + '</strong>。'
    });
  }

  function makeNegativeMultiply() {
    var a = nextInt('negative_multiply_a', 2, 6);
    var b = nextInt('negative_multiply_b', 2, 6);
    var sign = nextInt('negative_multiply_sign', 0, 1) ? -1 : 1;
    var left = -a;
    var right = sign * b;
    var answer = left * right;
    return choiceQuestion('negative_multiply', '计算 <strong>(' + left + ') × (' + right + ')</strong>。', String(answer),
      [String(-answer), String(a + b), String(a * b + 1)], {
        hint: '先算绝对值 ' + a + ' × ' + b + '，再判断两个因数的符号。',
        explanationHtml: '绝对值乘积是 ' + (a * b) + '；' + (left * right < 0 ? '异号得负' : '同号得正') + '，答案 <strong>' + answer + '</strong>。'
      });
  }

  function makeVariable() {
    var x = nextInt('variable_evaluate_x', 2, 8);
    var a = nextInt('variable_evaluate_a', 2, 5);
    var b = nextInt('variable_evaluate_b', 1, 9);
    var answer = a * x + b;
    return keypadQuestion('variable_evaluate', '当 <strong>x = ' + x + '</strong> 时，求 <strong>' + a + 'x + ' + b + '</strong> 的值。', answer, {
      numericValue: answer, hint: '把 x 替换成 ' + x + '，先乘后加。',
      explanationHtml: a + ' × ' + x + ' + ' + b + ' = <strong>' + answer + '</strong>。'
    });
  }

  function makeLikeTerms() {
    var a = nextInt('combine_like_terms_a', 3, 8);
    var b = nextInt('combine_like_terms_b', 2, 6);
    if (a === b) a += 1;
    var c = nextInt('combine_like_terms_c', 1, 8);
    var answer = (a + b) + 'x - ' + c;
    var wrong1 = (a + b) + 'x + ' + c;
    var wrong2 = (a + b + c) + 'x';
    var wrong3 = Math.abs(a - b) + 'x - ' + c;
    return choiceQuestion('combine_like_terms', '化简 <strong>' + a + 'x + ' + b + 'x − ' + c + '</strong>。', answer,
      [wrong1, wrong2, wrong3], { hint: '只合并 x 项的系数，常数项保留。', explanationHtml: a + 'x + ' + b + 'x = ' + (a + b) + 'x，因此结果是 <strong>' + formatMath(answer) + '</strong>。' });
  }

  function makeOneStep() {
    var amount = nextInt('equation_one_step_amount', 2, 9);
    var x = nextInt('equation_one_step_x', 2, 8);
    var add = nextInt('equation_one_step_operation', 0, 1) === 0;
    var rhs = add ? x + amount : x - amount;
    var op = add ? '+' : '−';
    var inverse = add ? '两边都减 ' + amount : '两边都加 ' + amount;
    var distract = add ? '只在等号右边减 ' + amount : '只在等号左边加 ' + amount;
    var distract2 = '两边都乘 ' + amount;
    var chips = [
      { id: 'balance', labelHtml: '等号两边都做相同运算，保持平衡' },
      { id: 'inverse', labelHtml: inverse },
      { id: 'solve', labelHtml: '得到 x = ' + x },
      { id: 'bad_side', labelHtml: distract },
      { id: 'bad_mult', labelHtml: distract2 }
    ];
    return stepQuestion('equation_one_step', '拼出解方程 <strong>x ' + op + ' ' + amount + ' = ' + rhs + '</strong> 的正确步骤。', chips,
      ['balance', 'inverse', 'solve'], '先保持等式平衡，再用逆运算隔离 x，得到 <strong>x = ' + x + '</strong>。');
  }

  function makeTwoStep() {
    var a = nextInt('equation_two_step_a', 2, 6);
    var x = nextInt('equation_two_step_x', 2, 8);
    var b = nextInt('equation_two_step_b', 2, 9);
    var c = a * x + b;
    var useBlocks = nextInt('equation_two_step_mode', 0, 1) === 0;
    if (useBlocks) {
      var chips = [
        { id: 'sub', labelHtml: '两边先减 ' + b + '，得到 ' + formatMath(a + 'x = ' + (c - b)) },
        { id: 'div', labelHtml: '两边再除以 ' + a + '，得到 ' + formatMath('x = ' + x) },
        { id: 'bad_add', labelHtml: '两边先加 ' + b + '，得到 ' + formatMath(a + 'x = ' + (c + b)) },
        { id: 'bad_div_first', labelHtml: '先只把 ' + c + ' 除以 ' + a }
      ];
      return stepQuestion('equation_two_step', '拼出解方程 <strong>' + formatMath(a + 'x + ' + b + ' = ' + c) + '</strong> 的正确两步顺序。', chips,
        ['sub', 'div'], formatMath(a + 'x + ' + b + ' = ' + c) + ' → 先减 ' + b + ' 得 ' + formatMath(a + 'x = ' + (c - b)) + ' → 再除以 ' + a + ' 得 <strong>' + formatMath('x = ' + x) + '</strong>。');
    }
    return keypadQuestion('equation_two_step', '解方程 <strong>' + formatMath(a + 'x + ' + b + ' = ' + c) + '</strong>，求 <span class="m-var">x</span>。', x, {
      numericValue: x, hint: '先两边减 ' + b + '，再两边除以 ' + a + '。',
      explanationHtml: formatMath(a + 'x + ' + b + ' = ' + c) + ' → ' + formatMath(a + 'x = ' + (c - b)) + ' → <strong>' + formatMath('x = ' + x) + '</strong>。'
    });
  }

  function makeParentheses() {
    var k = nextInt('parentheses_inequality_k', 2, 5);
    var q = nextInt('parentheses_inequality_q', 2, 6);
    var bound = k * q;
    var answer = 'x > -' + q;
    var distract1 = 'x < -' + q;
    var distract2 = 'x > ' + q;
    var distract3 = 'x < ' + q;
    return choiceQuestion('parentheses_inequality', '解不等式 <strong>−' + k + '<span class="m-var">x</span> &lt; ' + bound + '</strong>。', answer,
      [distract1, distract2, distract3], {
        hint: '两边同除以负数 −' + k + ' 时，不等号方向必须反转！',
        explanationHtml: '两边同除以 −' + k + '，不等号由 &lt; 翻转为 &gt;，得到 <strong>' + formatMath(answer) + '</strong>。',
        wrongHints: (function () {
          var m = {};
          m[distract1] = '除以负数 −' + k + ' 时，忘记把不等号 &lt; 翻转为 &gt; 啦！';
          m[distract2] = '正数除以负数结果是负数，右边应该是 −' + q + '。';
          m[distract3] = '既忘了负号，又忘了翻转不等号方向。';
          return m;
        })()
      });
  }

  var generators = {
    ratio_basics: makeRatioBasics,
    ratio_simplify: makeRatioSimplify,
    ratio_table: makeRatioTable,
    unit_rate: makeUnitRate,
    percent_visual: makePercentVisual,
    percent_convert: makePercentConvert,
    percent_of: makePercentOf,
    percent_change: makePercentChange,
    direct_proportion: makeProportion,
    negative_position: makeNegativePosition,
    opposite_absolute: makeOpposite,
    negative_compare: makeNegativeCompare,
    negative_add: makeNegativeAdd,
    negative_subtract: makeNegativeSubtract,
    negative_multiply: makeNegativeMultiply,
    variable_evaluate: makeVariable,
    combine_like_terms: makeLikeTerms,
    equation_one_step: makeOneStep,
    equation_two_step: makeTwoStep,
    parentheses_inequality: makeParentheses
  };

  function generateSkillQuestion(skillId) {
    if (!generators[skillId]) throw new Error('Unknown Math Quest skillId: ' + skillId);
    var q;
    var signature;
    var attempts = 0;
    do {
      q = generators[skillId]();
      signature = String(q.promptHtml || '') + '|' + String(q.visualHtml || '') + '|' + String(q.answer == null ? q.targetCells : q.answer);
      attempts += 1;
    } while (signature === lastQuestionSignature[skillId] && attempts < 100);
    lastQuestionSignature[skillId] = signature;
    return q;
  }

  function generateLevelQuestions(level) {
    if (!level || !Array.isArray(level.skills) || level.skills.length === 0) return [];
    var count = Number(level.questionCount) || 4;
    var questions = [];
    for (var i = 0; i < count; i++) questions.push(generateSkillQuestion(level.skills[i % level.skills.length]));
    return questions;
  }

  function parseNumeric(raw) {
    var str = String(raw == null ? '' : raw).trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '');
    if (!str) return NaN;
    var ratio = str.match(/^(-?\d+(?:\.\d+)?):(-?\d+(?:\.\d+)?)$/);
    if (ratio) {
      var den = Number(ratio[2]);
      return den === 0 ? NaN : Number(ratio[1]) / den;
    }
    var frac = str.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    if (frac) {
      var d = Number(frac[2]);
      return d === 0 ? NaN : Number(frac[1]) / d;
    }
    if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(str)) return NaN;
    return Number(str);
  }

  function checkAnswer(question, userAnswer) {
    if (!question) return { correct: false, feedbackHtml: '题目数据暂不可用，请重新进入本关。' };
    var correct = false;
    var raw = userAnswer;
    if (question.type === 'choice') {
      correct = String(raw == null ? '' : raw) === String(question.answer);
      if (correct) return { correct: true, feedbackHtml: question.explanationHtml || '' };
      var wrong = question.wrongHints && question.wrongHints[String(raw)];
      return { correct: false, feedbackHtml: wrong ? escapeHtml(wrong) : (question.explanationHtml || '再看一眼数量关系和运算符号。') };
    }
    if (question.type === 'keypad') {
      var input = String(raw == null ? '' : raw).trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/：/g, ':');
      if (question.unit === '%' && input.endsWith('%')) input = input.slice(0, -1);
      var accepted = question.accepted || [];
      correct = input === String(question.answer).trim();
      if (!correct && !question.requireExactRatio) {
        for (var i = 0; i < accepted.length; i++) if (input === String(accepted[i]).trim()) correct = true;
        if (!correct && typeof question.numericValue === 'number') {
          var parsed = parseNumeric(input);
          correct = isFinite(parsed) && Math.abs(parsed - question.numericValue) <= 1e-4;
        }
      }
      if (correct) return { correct: true, feedbackHtml: question.explanationHtml || '' };
      if (typeof question.diagnose === 'function') {
        var diagnosis = question.diagnose(String(raw == null ? '' : raw));
        if (diagnosis) return { correct: false, feedbackHtml: escapeHtml(diagnosis) };
      }
      return { correct: false, feedbackHtml: question.explanationHtml || '再检查一次计算过程。' };
    }
    if (question.type === 'visual_bar') {
      correct = Number(raw) === Number(question.targetCells);
      return { correct: correct, feedbackHtml: question.explanationHtml || (correct ? '涂色数量正确。' : '数一数每一格代表多少。') };
    }
    if (question.type === 'number_line') {
      correct = Number(raw) === Number(question.answer) && raw !== null && raw !== '';
      return { correct: correct, feedbackHtml: question.explanationHtml || '再从起点沿数轴数一数。' };
    }
    if (question.type === 'step_blocks') {
      if (Array.isArray(raw) && Array.isArray(question.answerOrder) && raw.length === question.answerOrder.length) {
        correct = raw.every(function (id, idx) { return String(id) === String(question.answerOrder[idx]); });
      }
      return { correct: correct, feedbackHtml: question.explanationHtml || '检查是否先保持等式平衡，再隔离未知数。' };
    }
    return { correct: false, feedbackHtml: '暂不支持这种题型。' };
  }

  global.MathEngine = {
    formatMath: formatMath,
    generateSkillQuestion: generateSkillQuestion,
    generateLevelQuestions: generateLevelQuestions,
    checkAnswer: checkAnswer
  };
})(window);
