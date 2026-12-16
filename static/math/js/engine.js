/* Parameterized, dependency-free question engine for Math Quest. */
(function (global) {
  'use strict';

  var calls = Object.create(null);
  var lastPick = Object.create(null);
  var lastQuestionSignature = Object.create(null);
  var patternCalls = Object.create(null);
  var lastPattern = Object.create(null);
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

  // A slash is a fraction only between recognized operands. Do not turn units,
  // dates, URL paths, or the pieces of decimal values into algebra.
  var fractionLetter = '[abcdiknpqrtuvwxyzA-ZπΔθαβγ]';
  var fractionIndex = '[₀₁₂₃₄₅₆₇₈₉ₙᵤᵥ₊₋]*';
  var fractionPower = '(?:[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+|\\^[−-]?\\d+)?';
  var fracVariable = fractionLetter + fractionIndex + fractionPower;
  var fracTerm = '(?:\\d+(?:' + fracVariable + '){0,2}|(?:' + fracVariable + '){1,3})';
  var fracOp = '[ \\t]*[+−±×·-][ \\t]*';
  var fracLeaf = '(?:√[ \\t]*)?' + fracTerm;
  var fracInner = '\\([ \\t]*[+−-]?[ \\t]*' + fracLeaf + '(?:' + fracOp + fracLeaf + ')*[ \\t]*\\)' + fractionPower;
  var fracFactor = '(?:' + fracLeaf + ')?(?:' + fracInner + '){1,3}|' + fracLeaf;
  var fracGroup = '\\([ \\t]*[+−-]?[ \\t]*(?:' + fracFactor + ')(?:' + fracOp + '(?:' + fracFactor + '))*[ \\t]*\\)' + fractionPower;
  var fractionOperand = '(?:' + fracGroup + '|' + fracInner + '|' + fracTerm + ')';
  var visibleFractionRegex = '(?:https?://|www\\.)\\S+|(^|[^\\da-zA-ZπΔθαβγ₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹./_^])([−-]?)(' +
    fractionOperand + ')[ \\t]*/[ \\t]*(' + fractionOperand + ')(?![\\da-zA-ZπΔθαβγ₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹./_])';

  function displayPowers(source) {
    return source.replace(/(?:https?:\/\/|www\.)\S+|([a-zA-ZπΔθαβγ0-9)])\^([−-]?\d+)(?![\d.])/g,
      function (all, base, exponent) {
        if (!base) return all;
        return base + exponent.replace(/[0-9−-]/g, function (ch) { return /[−-]/.test(ch) ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]; });
      });
  }

  function renderFractionText(source, doc) {
    var original = source;
    source = displayPowers(source);
    var pattern = new RegExp(visibleFractionRegex, 'g');
    var part = doc.createDocumentFragment();
    var at = 0;
    var match;
    while ((match = pattern.exec(source))) {
      if (match[2] == null) continue;
      var sign = match[2];
      var numerator = match[3];
      var denominator = match[4];
      if (/^(?:sin|cos|tan|cot|sec|csc|log|ln|exp|min|max)$/i.test(numerator) ||
          /^(?:sin|cos|tan|cot|sec|csc|log|ln|exp|min|max)$/i.test(denominator)) continue;
      // A bare form like 3/4x is ambiguous; the author must use (3/4)x or 3/(4x).
      if (/^\d+$/.test(numerator) && /^\d+[a-zA-Zπ]/.test(denominator)) continue;
      part.appendChild(doc.createTextNode(source.slice(at, match.index) + match[1]));
      var wrap = doc.createElement('span');
      wrap.className = 'lesson-fraction';
      wrap.setAttribute('role', 'math');
      wrap.setAttribute('aria-label', (sign ? '负' : '') + denominator + '分之' + numerator);
      wrap.innerHTML = (sign ? '−' : '') + '<span class="m-frac"><span class="m-num">' +
        escapeHtml(numerator) + '</span><span class="m-den">' + escapeHtml(denominator) + '</span></span>';
      part.appendChild(wrap);
      at = pattern.lastIndex;
    }
    if (!at && source === original) return null;
    part.appendChild(doc.createTextNode(source.slice(at)));
    return part;
  }

  // Only change displayed math. Do not replace entire buttons or their listeners.
  function typesetFractions(root) {
    var doc = root.ownerDocument;
    var excluded = '.m-frac, .lesson-fraction, a, svg, math, code, pre, script, style, textarea';
    var parents = [];
    root.querySelectorAll('.m-var').forEach(function (variable) {
      var parent = variable.parentElement;
      if (!parent.closest(excluded) && /[\/^]/.test(parent.textContent) && parents.indexOf(parent) === -1) parents.push(parent);
    });
    parents.forEach(function (parent) {
      var run = [];
      function flush() {
        if (run.length > 1) {
          var combined = run.map(function (child) { return child.textContent; }).join('');
          var rendered = /[\/^]/.test(combined) && renderFractionText(combined, doc);
          if (rendered) {
            parent.insertBefore(rendered, run[0]);
            run.forEach(function (child) { child.remove(); });
          }
        }
        run = [];
      }
      Array.from(parent.childNodes).forEach(function (child) {
        if (child.nodeType === 3 || (child.nodeType === 1 && child.matches('span.m-var') && /^[xyz]$/.test(child.textContent))) run.push(child);
        else flush();
      });
      flush();
    });
    var walker = doc.createTreeWalker(root, 4);
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) {
      if (/[\/^]/.test(node.nodeValue) && !node.parentElement.closest(excluded)) nodes.push(node);
    }
    nodes.forEach(function (textNode) {
      var rendered = renderFractionText(textNode.nodeValue, doc);
      if (rendered) textNode.replaceWith(rendered);
    });
    root.querySelectorAll('.m-frac').forEach(function (frac) {
      if (frac.closest('.lesson-fraction, svg, math, code, pre')) return;
      var num = frac.querySelector('.m-num');
      var den = frac.querySelector('.m-den');
      if (!num || !den) return;
      var n = num.textContent.trim();
      var d = den.textContent.trim();
      if (!/^[−-]?\d+$/.test(n) || !/^\d+$/.test(d)) return;
      var wrap = doc.createElement('span');
      var sign = /^[−-]/.test(n);
      wrap.className = 'lesson-fraction';
      wrap.setAttribute('role', 'math');
      wrap.setAttribute('aria-label', (sign ? '负' : '') + d + '分之' + n.replace(/^[−-]/, ''));
      frac.replaceWith(wrap);
      if (sign) {
        wrap.appendChild(doc.createTextNode('−'));
        num.textContent = n.slice(1);
      }
      wrap.appendChild(frac);
    });
    // Legacy teaching text writes 2 又 3/5; display the two parts as one mixed number.
    root.querySelectorAll('.lesson-fraction').forEach(function (fraction) {
      if (fraction.parentElement.closest('.mixedNumber, a, code, pre, svg')) return;
      if (fraction.firstChild && fraction.firstChild.nodeType === 3) return;
      var before = fraction.previousSibling;
      if (!before || before.nodeType !== 3) return;
      var match = /(^|[^0-9.])([−-]?\d+)[ \t]*又[ \t]*$/.exec(before.nodeValue);
      if (!match) return;
      var numerator = fraction.querySelector('.m-num').textContent.trim();
      var denominator = fraction.querySelector('.m-den').textContent.trim();
      if (!/^\d+$/.test(numerator) || !/^\d+$/.test(denominator) || +numerator <= 0 || +numerator >= +denominator) return;
      before.nodeValue = before.nodeValue.slice(0, match.index) + match[1];
      var mixed = doc.createElement('span');
      mixed.className = 'mixedNumber';
      mixed.textContent = match[2].replace('-', '−') + ' ';
      fraction.replaceWith(mixed);
      mixed.appendChild(fraction);
    });
  }

  // A space separates the whole part from the fraction during entry.
  function mixedParts(value) {
    return /^(-?)(\d+) (\d*)(?:\/(\d*))?$/.exec(value);
  }

  function mixedAsFraction(value) {
    var m = mixedParts(value);
    if (!m || !m[3] || !m[4] || +m[3] <= 0 || +m[3] >= +m[4]) return null;
    var d = +m[4], n = +m[2] * d + +m[3];
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) return null;
    var a = n, b = d;
    while (b) { var remainder = a % b; a = b; b = remainder; }
    return m[1] + (n / a) + '/' + (d / a);
  }

  // Current course packs predate answerFormat. Only infer explicit instructions,
  // never the required input form from the representation of the solution.
  function answerFormat(q) {
    if (!q) return 'any';
    if (q.requireExactRatio) return 'ratio';
    if (q.answerFormat) return q.answerFormat;
    var text = String(q.promptHtml || '').replace(/<[^>]*>/g, '');
    if (q.unit === '%' || /百分号前/.test(text)) return 'percent';
    if (/最简(?:假?分数|结果)|化简繁分数/.test(text)) return 'reduced';
    if (/用分数表示|表示什么分数/.test(text)) return 'fraction';
    if (/一位小数|四舍五入到十分位/.test(text)) return 'decimal1';
    if (/两位小数|二位小数|四舍五入到百分位/.test(text)) return 'decimal2';
    if (/化成小数|写成(?:哪个)?小数|对应的小数|表示哪个小数/.test(text)) return 'decimal';
    return 'any';
  }

  function cleanAnswer(value) {
    return String(value == null ? '' : value).trim().replace(/−/g, '-').replace(/：/g, ':').replace(/％/g, '%');
  }

  // Compare exact rationals, including finite decimals, without floating point rounding.
  function rational(value) {
    var s = mixedAsFraction(value) || value;
    if (s.length > 64 || !/^-?(?:\d+|\d*\.\d+)(?:\/\d+)?$/.test(s)) return null;
    var parts = s.split('/');
    var decimals = (parts[0].split('.')[1] || '').length;
    var d = BigInt(parts[1] || '1') * BigInt('1' + '0'.repeat(decimals));
    return d ? { n: BigInt(parts[0].replace('.', '')), d: d } : null;
  }

  function equivalent(left, right) {
    var a = rational(left), b = rational(right);
    return !!(a && b && a.n * b.d === b.n * a.d);
  }

  function answerForTransport(value, question) {
    if (typeof value !== 'string') return value;
    // Online races currently ask for integer results. Send exact integers even
    // when players enter 6/2. Preserve non-integral fractions on the wire.
    if (question && question.type === 'keypad') {
      var r = rational(value);
      if (r) return r.n % r.d ? r.n + '/' + r.d : String(r.n / r.d);
    }
    return mixedAsFraction(value) || value;
  }

  function gcd(a, b) {
    while (b) { var remainder = a % b; a = b; b = remainder; }
    return a;
  }

  function keypadIssue(value, q) {
    var format = answerFormat(q);
    if (!value || value === '-') return '请补全数字';
    if (format === 'ratio') {
      if (!/^\d+:\d+$/.test(value)) return '请按 a:b 输入整数比';
      var pair = value.split(':');
      if (!+pair[1]) return '比的后项不能为 0';
      return gcd(+pair[0], +pair[1]) === 1 ? '' : '请把比化到最简';
    }
    // checkAnswer strips a trailing % on both sides for every non-ratio format;
    // mirror that here so e.g. "50%" is not rejected as invalid input first.
    value = value.replace(/%$/, '');
    if (value.includes(':')) return '请用分数线或小数作答';
    if (/\/0+$/.test(value)) return '分母不能为 0';
    if (/\/$/.test(value)) return '请补上分母';
    if (value.includes(' ') && !mixedAsFraction(value)) return '请补全带分数，分子应大于 0 且小于分母';
    if (!rational(value)) return '请补全数字或检查符号';
    if (format === 'fraction' || format === 'reduced') {
      if (/^-?\d+$/.test(value)) return '';
      if (!/^-?\d+\/\d+$/.test(value)) return '请用分数线输入整数分子和分母';
      var parts = value.split('/');
      if (format === 'reduced' && gcd(Math.abs(+parts[0]), +parts[1]) !== 1) return '分子和分母还能约分，请化到最简';
    }
    if (format.startsWith('decimal')) {
      if (format === 'decimal' && /^-?\d+$/.test(value)) return '';
      if (!/^-?\d*\.\d+$/.test(value)) return '请写成小数';
      var places = Number(format.slice(7));
      if (places && value.split('.')[1].length !== places) return '请写到小数点后 ' + places + ' 位';
    }
    return '';
  }

  function keyAllowed(format, key) {
    if (key === ':') return format === 'ratio';
    if (key === '%') return format === 'percent';
    if (key === 'MIXED') return format === 'any';
    if (key === '/') return format !== 'ratio' && !format.startsWith('decimal');
    if (key === '.') return format === 'any' || format === 'percent' || format.startsWith('decimal');
    return key !== '-' || format !== 'ratio';
  }

  function configureKeypad(element, attribute, q) {
    var format = answerFormat(q);
    element.querySelectorAll('[' + attribute + ']').forEach(function (button) {
      button.disabled = !keyAllowed(format, button.getAttribute(attribute));
    });
  }

  function nextKeypadValue(value, key, limit, q) {
    if (key === 'BACK') return value.slice(0, -1);
    if (key === 'CLEAR') return '';
    if (q && !keyAllowed(answerFormat(q), key)) return value;
    if (key === '-') {
      if (value.includes(':')) return value;
      if (value.charAt(0) === '-') return value.slice(1);
      return value.length < limit ? '-' + value : value;
    }
    if (value.length >= limit || value.endsWith('%')) return value;
    if (/^\d$/.test(key)) return value + key;
    if (key === 'MIXED') return /^-?\d+$/.test(value) ? value + ' ' : value;
    if (key === '/') return /^-?(?:\d+|\d+ \d+)$/.test(value) ? value + '/' : value;
    if (key === ':') return /^\d+$/.test(value) ? value + ':' : value;
    if (key === '.') return /^-?\d*$/.test(value) ? value + '.' : value;
    if (key === '%' && /^-?(?:\d+|\d*\.\d+)$/.test(value)) return value + '%';
    return value;
  }

  function keypadValueReady(value, q) {
    return !keypadIssue(value, q);
  }

  function renderKeypadValue(element, value) {
    var mixed = mixedParts(value);
    var fraction = /^(-?)(\d+(?:\.\d+)?)\/(\d*(?:\.\d*)?)$/.exec(value);
    if (!mixed && !fraction) { element.textContent = value; return; }
    var sign = mixed ? mixed[1] : fraction[1];
    var num = mixed ? mixed[3] : fraction[2];
    var den = mixed ? mixed[4] : fraction[3];
    var label = (sign ? '负' : '') + (mixed ? mixed[2] + '又' : '') +
      (den ? den + '分之' + num : (num ? '分子 ' + num + '，未填写分母' : '请填写分子'));
    element.innerHTML = '<span class="lesson-fraction typedFraction' +
      (mixed ? ' mixedNumber' : '') + '" role="math" aria-label="' + label + '">' +
      (sign ? '−' : '') + (mixed ? '<span class="typedWhole">' + mixed[2] + '</span>' : '') +
      '<span class="m-frac"><span class="m-num' + (num ? '' : ' typedDenomEmpty') + '">' +
      (num || '□') + '</span><span class="m-den' + (den ? '' : ' typedDenomEmpty') + '">' +
      (den || '□') + '</span></span></span>';
  }

  function mathPlainText(html) {
    var text = String(html || '');
    if (typeof document === 'undefined' || text.indexOf('<') === -1) return text.replace(/<[^>]+>/g, '');
    var template = document.createElement('template');
    template.innerHTML = text;
    template.content.querySelectorAll('sup, sub').forEach(function (modifier) {
      var value = modifier.textContent.trim();
      var isSup = modifier.tagName.toLowerCase() === 'sup';
      if (isSup && /^[−-]?\d+$/.test(value)) {
        modifier.replaceWith(displayPowers('x^' + value).slice(1));
      } else if (!isSup && /^\d+$/.test(value)) {
        modifier.replaceWith(value.replace(/\d/g, function (ch) { return '₀₁₂₃₄₅₆₇₈₉'[Number(ch)]; }));
      } else {
        modifier.replaceWith((isSup ? '^' : '_') + '(' + value + ')');
      }
    });
    Array.from(template.content.querySelectorAll('.m-frac')).reverse().forEach(function (frac) {
      var num = frac.querySelector('.m-num');
      var den = frac.querySelector('.m-den');
      if (num && den) {
        function operand(element) {
          var value = element.textContent.trim();
          return value.indexOf('/') !== -1 && !/^\(.*\)$/.test(value) ? '(' + value + ')' : value;
        }
        frac.replaceWith(operand(num) + '/' + operand(den));
      }
    });
    return template.content.textContent;
  }

  function nextInt(skillId, min, max) {
    calls[skillId] = (calls[skillId] || 0) + 1;
    var range = max - min + 1;
    var value;
    if (range <= 1) {
      value = min;
    } else if (lastPick[skillId] == null || lastPick[skillId] < min || lastPick[skillId] > max) {
      value = min + Math.floor(Math.random() * range);
    } else {
      // Uniform over every value except the previous pick: no retry loop,
      // and no deterministic +1 fallback a player could learn to predict.
      var offset = 1 + Math.floor(Math.random() * (range - 1));
      value = min + ((lastPick[skillId] - min + offset) % range);
    }
    lastPick[skillId] = value;
    return value;
  }

  function nextPattern(skillId, count) {
    patternCalls[skillId] = (patternCalls[skillId] || 0) + 1;
    if (count <= 1) return 0;
    var pick;
    if (lastPattern[skillId] == null || lastPattern[skillId] >= count) {
      pick = Math.floor(Math.random() * count);
    } else {
      // Uniform over every pattern except the previous one (no pure rotation).
      pick = (lastPattern[skillId] + 1 + Math.floor(Math.random() * (count - 1))) % count;
    }
    lastPattern[skillId] = pick;
    return pick;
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
    var optionLimit = Math.max(2, Math.min(4, Number(opts.optionLimit) || 4));
    var vals = [String(answer)];
    distractors.forEach(function (v) {
      v = String(v);
      if (vals.indexOf(v) === -1 && vals.length < optionLimit) vals.push(v);
    });
    var numMatch = /^(-?\d+)(.*)$/.exec(String(answer));
    var guard = 0;
    while (vals.length < optionLimit && guard < 200) {
      guard += 1;
      var fallback;
      if (numMatch) {
        // Random signed offset, so padded options are not always answer+1, +2, ...
        var magnitude = 1 + Math.floor(Math.random() * 9);
        var delta = Math.random() < 0.5 ? -magnitude : magnitude;
        fallback = String(Number(numMatch[1]) + delta) + numMatch[2];
      } else {
        fallback = '选项 ' + 'ABCDEFGH'.charAt(Math.floor(Math.random() * 8));
      }
      if (vals.indexOf(fallback) === -1) vals.push(fallback);
    }
    // Pathological guard exit: still fill deterministically rather than ship short.
    var bump = 1;
    while (vals.length < optionLimit) {
      var lastResort = numMatch ? String(Number(numMatch[1]) + bump) + numMatch[2] : ('选项 ' + bump);
      bump += 1;
      if (vals.indexOf(lastResort) === -1) vals.push(lastResort);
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
      promptHtml: prompt, visualHtml: opts.visualHtml || '', hint: opts.hint || '按运算顺序计算，并检查单位。',
      answer: String(answer), placeholder: opts.placeholder || '输入答案',
      explanationHtml: opts.explanationHtml || ('答案是 <strong>' + formatMath(answer) + '</strong>。')
    };
    if (opts.unit) q.unit = opts.unit;
    if (opts.accepted) q.accepted = opts.accepted.map(String);
    if (typeof opts.numericValue === 'number') q.numericValue = opts.numericValue;
    if (opts.requireExactRatio) q.requireExactRatio = true;
    q.answerFormat = opts.answerFormat || answerFormat(q);
    if (/^decimal[12]$/.test(q.answerFormat)) {
      var places = Number(q.answerFormat.slice(7));
      var fixed = Number(q.answer).toFixed(places);
      if (Number(fixed) === Number(q.answer)) q.answer = fixed;
    }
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

  function mathSvg(content, label) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" role="img" aria-label="' + escapeHtml(label) + '" class="math-visual">' +
      '<rect x="1" y="1" width="238" height="148" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>' + content + '</svg>';
  }

  function triangleLabel(value, x, y) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="14" fill="#0f172a">' + escapeHtml(value) + '</text>';
  }

  function rightTriangleSvg(left, bottom, hyp) {
    return mathSvg('<path d="M42 122 L42 25 L196 122 Z" fill="#ccfbf1" stroke="#0f766e" stroke-width="3"/>' +
      '<path d="M42 108 L56 108 L56 122" fill="none" stroke="#0f766e" stroke-width="2.5"/>' +
      triangleLabel(left, 28, 76) + triangleLabel(bottom, 119, 141) +
      triangleLabel(hyp, 130, 64), '直角三角形，问号标出待求的边');
  }

  function triangleAnglesSvg(a, b) {
    return mathSvg('<path d="M37 116 L85 31 L202 116 Z" fill="#ccfbf1" stroke="#0f766e" stroke-width="3"/>' +
      triangleLabel(a + '°', 58, 107) + triangleLabel(b + '°', 174, 107) +
      triangleLabel('?', 87, 23), '三角形内角示意图，问号标出待求的角，图形不按比例');
  }

  function makeAngleSum() {
    var a = nextInt('angle_sum_a', 25, 88);
    var b = nextInt('angle_sum_b', 25, 88);
    if (a + b >= 165) b = 164 - a;
    var answer = 180 - a - b;
    var visual = triangleAnglesSvg(a, b);
    var prompt = '三角形的两个内角分别是 <strong>' + a + '°</strong> 和 <strong>' + b + '°</strong>。求第三个内角。';
    if (nextPattern('angle_sum_mode', 2) === 0) {
      return keypadQuestion('angle_sum', prompt, answer, {
        unit: '°', numericValue: answer, visualHtml: visual,
        hint: '三角形内角和是 180°，用 180° 减去已知的两个角。',
        explanationHtml: '180° − ' + a + '° − ' + b + '° = <strong>' + answer + '°</strong>。'
      });
    }
    return choiceQuestion('angle_sum', prompt, answer + '°', [(answer + 10) + '°', (180 - a) + '°', (180 - b) + '°'], {
      visualHtml: visual, hint: '三个内角相加必须等于 180°。',
      explanationHtml: '第三个角为 180° − ' + a + '° − ' + b + '° = <strong>' + answer + '°</strong>。'
    });
  }

  function makeAreaPerimeter() {
    var kind = nextPattern('area_perimeter_kind', 3);
    var base = nextInt('area_perimeter_base', 4, 14);
    var height = nextInt('area_perimeter_height', 2, 10);
    var area;
    var title;
    var visual;
    if (kind === 0) {
      if (base % 2) base += 1;
      area = base * height / 2;
      title = '三角形';
      visual = mathSvg('<path d="M45 122 L195 122 L143 30 Z" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/><path d="M143 30 L143 122" stroke="#64748b" stroke-dasharray="5 4"/><path d="M143 110 L155 110 L155 122" fill="none" stroke="#64748b" stroke-width="2"/><text x="100" y="143" font-size="14" fill="#0f172a">底 ' + base + '</text><text x="148" y="82" font-size="14" fill="#0f172a">高 ' + height + '</text>', '标注底和高的三角形');
    } else if (kind === 1) {
      area = base * height;
      title = '平行四边形';
      visual = mathSvg('<path d="M76 30 L205 30 L164 122 L35 122 Z" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/><path d="M76 30 L76 122" stroke="#64748b" stroke-dasharray="5 4"/><path d="M76 110 L88 110 L88 122" fill="none" stroke="#64748b" stroke-width="2"/><text x="94" y="143" font-size="14" fill="#0f172a">底 ' + base + '</text><text x="82" y="82" font-size="14" fill="#0f172a">高 ' + height + '</text>', '标注底和高的平行四边形');
    } else {
      var top = Math.max(2, base - nextInt('area_perimeter_top_delta', 2, 6));
      if (top % 2 !== base % 2) top += 1;
      area = (base + top) * height / 2;
      title = '梯形';
      visual = mathSvg('<path d="M75 30 L165 30 L205 122 L35 122 Z" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/><path d="M75 30 L75 122" stroke="#64748b" stroke-dasharray="5 4"/><path d="M75 110 L87 110 L87 122" fill="none" stroke="#64748b" stroke-width="2"/><text x="108" y="22" font-size="13" fill="#0f172a">上底 ' + top + '</text><text x="99" y="143" font-size="13" fill="#0f172a">下底 ' + base + '</text><text x="81" y="82" font-size="14" fill="#0f172a">高 ' + height + '</text>', '标注上底下底和高的梯形');
    }
    var prompt = '求图中' + title + '的面积。';
    if (nextPattern('area_perimeter_mode', 2) === 0) {
      var formula = kind === 0 ? base + ' × ' + height + ' ÷ 2' : (kind === 1 ? base + ' × ' + height : '(' + base + ' + ' + top + ') × ' + height + ' ÷ 2');
      return keypadQuestion('area_perimeter', prompt, area, {
        unit: '平方单位', numericValue: area, visualHtml: visual,
        hint: kind === 0 ? '三角形面积 = 底 × 高 ÷ 2。' : (kind === 1 ? '平行四边形面积 = 底 × 高。' : '梯形面积 = (上底 + 下底) × 高 ÷ 2。'),
        explanationHtml: formula + ' = <strong>' + area + ' 平方单位</strong>。'
      });
    }
    return choiceQuestion('area_perimeter', prompt, String(area), [String(area + height), String(Math.max(1, area - base)), String(area * 2)], {
      visualHtml: visual, hint: kind === 0 ? '三角形面积要用底乘高再除以 2。' : (kind === 1 ? '平行四边形面积 = 底 × 高。' : '梯形面积用两底之和乘高再除以 2。'),
      explanationHtml: '按' + title + '的面积公式计算，面积是 <strong>' + area + ' 平方单位</strong>。'
    });
  }

  function makeCircleMeasure() {
    var radius = nextInt('circle_measure_radius', 2, 9);
    var circumference = nextPattern('circle_measure_kind', 2) === 0;
    var coefficient = circumference ? 2 * radius : radius * radius;
    var answer = coefficient + 'π';
    var visual = mathSvg('<circle cx="118" cy="76" r="52" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/><circle cx="118" cy="76" r="3" fill="#0f172a"/><path d="M118 76 L170 76" stroke="#0f172a" stroke-width="2"/><text x="137" y="68" font-size="15" fill="#0f172a">r = ' + radius + '</text>', '标注半径的圆');
    var prompt = '圆的半径是 <strong>' + radius + '</strong>。求圆的' + (circumference ? '周长' : '面积') + '，用 π 表示。';
    var wrongs = [Math.max(1, coefficient - 2) + 'π', (coefficient + 2) + 'π', (circumference ? radius * radius : 2 * radius) + 'π'];
    return choiceQuestion('circle_measure', prompt, answer, wrongs, {
      visualHtml: visual, hint: circumference ? '圆周长公式是 2πr。' : '圆面积公式是 πr²。',
      explanationHtml: circumference ? '2π × ' + radius + ' = <strong>' + answer + '</strong>。' : 'π × ' + radius + '² = <strong>' + answer + '</strong>。'
    });
  }

  var pythagoreanTriples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]];

  function makePythagoreanHyp() {
    var triple = pythagoreanTriples[nextInt('pythagorean_hyp_triple', 0, pythagoreanTriples.length - 1)];
    var a = triple[0], b = triple[1], c = triple[2];
    var visual = rightTriangleSvg(a, b, '?');
    var prompt = '直角三角形的两条直角边分别是 <strong>' + a + '</strong> 和 <strong>' + b + '</strong>。求斜边 c。';
    if (nextPattern('pythagorean_hyp_mode', 2) === 0) {
      return keypadQuestion('pythagorean_hyp', prompt, c, {
        numericValue: c, visualHtml: visual, hint: '使用 a² + b² = c²，先平方再相加，最后开平方。',
        explanationHtml: a + '² + ' + b + '² = ' + (a * a) + ' + ' + (b * b) + ' = ' + (c * c) + '，所以斜边是 <strong>' + c + '</strong>。'
      });
    }
    var chips = [
      { id: 'square', labelHtml: formatMath(a + '² + ' + b + '² = c²') },
      { id: 'substitute', labelHtml: formatMath((a * a) + ' + ' + (b * b) + ' = c²') },
      { id: 'sum', labelHtml: formatMath((c * c) + ' = c²') },
      { id: 'root', labelHtml: formatMath('c = ' + c) },
      { id: 'wrong_subtract', labelHtml: formatMath((b * b) + ' - ' + (a * a) + ' = c²') }
    ];
    return stepQuestion('pythagorean_hyp', prompt, chips, ['square', 'substitute', 'sum', 'root'],
      a + '² + ' + b + '² = ' + (a * a) + ' + ' + (b * b) + ' = ' + (c * c) + '，因此 c = <strong>' + c + '</strong>。', visual);
  }

  function makePythagoreanLeg() {
    var triple = pythagoreanTriples[nextInt('pythagorean_leg_triple', 0, pythagoreanTriples.length - 1)];
    if (nextPattern('pythagorean_leg_mode', 2) === 0) {
      var knownIndex = nextInt('pythagorean_leg_known', 0, 1);
      var known = triple[knownIndex], answer = triple[1 - knownIndex], hyp = triple[2];
      var visual = rightTriangleSvg(known, '?', hyp);
      return keypadQuestion('pythagorean_leg', '直角三角形的斜边是 <strong>' + hyp + '</strong>，一条直角边是 <strong>' + known + '</strong>。求另一条直角边。', answer, {
        numericValue: answer, visualHtml: visual, hint: '用较长边平方减去已知直角边平方，再对结果开平方。',
        explanationHtml: hyp + '² − ' + known + '² = ' + (hyp * hyp - known * known) + '，另一条直角边是 <strong>' + answer + '</strong>。'
      });
    }
    var valid = nextInt('pythagorean_leg_valid', 0, 1) === 0;
    var a = triple[0], b = triple[1], c = triple[2] + (valid ? 0 : 1);
    var works = a * a + b * b === c * c;
    var visualCheck = mathSvg('<path d="M48 120 L48 32 L188 120 Z" fill="#fef3c7" stroke="#b45309" stroke-width="3"/><path d="M58 113 Q71 108 77 120" fill="none" stroke="#b45309" stroke-width="2.5"/><text x="24" y="78" font-size="14" fill="#0f172a">' + a + '</text><text x="104" y="140" font-size="14" fill="#0f172a">' + b + '</text><text x="138" y="68" font-size="14" fill="#0f172a">' + c + '</text><text x="82" y="20" font-size="13" fill="#0f172a">直角？</text>', '标注三边并待判断角度的三角形');
    return choiceQuestion('pythagorean_leg', '三边长为 <strong>' + a + '</strong>、<strong>' + b + '</strong>、<strong>' + c + '</strong> 的三角形是直角三角形吗？', works ? '能' : '不能', ['能', '不能'], {
      optionLimit: 2, visualHtml: visualCheck, hint: '把最长边当作 c，检查较短两边平方和是否等于 c²。',
      explanationHtml: a + '² + ' + b + '² = ' + (a * a + b * b) + '，而 ' + c + '² = ' + (c * c) + '，所以<strong>' + (works ? '能' : '不能') + '</strong>构成直角三角形。'
    });
  }

  function coordinateSvg(x, y) {
    var parts = [];
    for (var i = 0; i <= 8; i++) {
      var p = 30 + i * 22.5;
      parts.push('<path d="M' + p + ' 30 V210 M30 ' + p + ' H210" stroke="#dbe4ee" stroke-width="1"/>');
    }
    parts.push('<path d="M30 120 H210 M120 210 V30" stroke="#334155" stroke-width="2"/><path d="M210 120 l-7 -4 v8 z M120 30 l-4 7 h8 z" fill="#334155"/>');
    var cx = 120 + x * 22.5, cy = 120 - y * 22.5;
    parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#ef4444" stroke="#fff" stroke-width="2"/>');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-label="平面直角坐标系中的红点" class="math-visual"><rect x="1" y="1" width="238" height="238" rx="12" fill="#fff" stroke="#cbd5e1"/>' + parts.join('') + '</svg>';
  }

  function makeCoordQuadrant() {
    var x = nextInt('coord_quadrant_x', -4, 4);
    var y = nextInt('coord_quadrant_y', -4, 4);
    if (x === 0) x = 2;
    if (y === 0) y = -3;
    var quadrants = { '1,1': '第一象限', '-1,1': '第二象限', '-1,-1': '第三象限', '1,-1': '第四象限' };
    var quadrant = quadrants[(x > 0 ? 1 : -1) + ',' + (y > 0 ? 1 : -1)];
    var askQuadrant = nextPattern('coord_quadrant_mode', 2) === 0;
    var answer = askQuadrant ? quadrant : '(' + x + ', ' + y + ')';
    var choices = askQuadrant ? ['第一象限', '第二象限', '第三象限', '第四象限'].filter(function (v) { return v !== answer; }) : [
      '(' + (-x) + ', ' + y + ')', '(' + x + ', ' + (-y) + ')', '(' + y + ', ' + x + ')'
    ];
    return choiceQuestion('coord_quadrant', askQuadrant ? '红点位于第几象限？' : '读出坐标系中红点的坐标。', answer, choices, {
      visualHtml: coordinateSvg(x, y), hint: askQuadrant ? '看横坐标和纵坐标的正负号。' : '先读横坐标 x，再读纵坐标 y。',
      explanationHtml: askQuadrant ? '横坐标为 ' + x + '，纵坐标为 ' + y + '，所以在<strong>' + quadrant + '</strong>。' : '先读 x = ' + x + '，再读 y = ' + y + '，坐标为 <strong>(' + x + ', ' + y + ')</strong>。'
    });
  }

  function lineGraphSvg(k, b) {
    var parts = [];
    function px(x) { return 120 + x * 22; }
    function py(y) { return 75 - y * 13; }
    for (var i = -4; i <= 4; i++) {
      parts.push('<path d="M' + px(i) + ' 23 V127 M32 ' + py(i) + ' H208" stroke="#e2e8f0" stroke-width="1"/>');
    }
    parts.push('<path d="M32 75 H208 M120 127 V23" stroke="#334155" stroke-width="2"/>');
    var pts = [];
    for (var x = -4; x <= 4; x += 0.1) {
      var y = k * x + b;
      if (y >= -4 && y <= 4) pts.push(px(x).toFixed(1) + ',' + py(y).toFixed(1));
    }
    parts.push('<polyline points="' + pts.join(' ') + '" fill="none" stroke="#2563eb" stroke-width="3"/>');
    return mathSvg(parts.join(''), '一次函数直线坐标图');
  }

  function makeSlopeIntercept() {
    var ks = [-3, -2, -1, 1, 2, 3];
    var k = ks[nextInt('slope_intercept_k', 0, ks.length - 1)];
    var b = nextInt('slope_intercept_b', -3, 3);
    var visual = lineGraphSvg(k, b);
    var kText = k + 'x';
    var bText = b < 0 ? ' − ' + Math.abs(b) : (b > 0 ? ' + ' + b : '');
    var equation = 'y = ' + kText + bText;
    var mode = nextPattern('slope_intercept_mode', 3);
    if (mode === 0) {
      return keypadQuestion('slope_intercept', '直线 ' + formatMath(equation) + ' 的斜率 k 是多少？', k, {
        numericValue: k, visualHtml: visual, hint: '比较 y = kx + b，x 的系数就是斜率。',
        explanationHtml: '在 ' + formatMath(equation) + ' 中，x 的系数是 <strong>' + k + '</strong>。'
      });
    }
    if (mode === 1) {
      return choiceQuestion('slope_intercept', '直线 ' + formatMath(equation) + ' 与 y 轴的截距 b 是多少？', String(b), [String(b + 1), String(b - 1), String(-b - 2)], {
        visualHtml: visual, hint: '看直线与 y 轴相交处的纵坐标，也就是常数项。',
        explanationHtml: '直线与 y 轴相交于纵坐标 <strong>' + b + '</strong>，所以 b = ' + b + '。'
      });
    }
    var y1 = b, y2 = k + b;
    return keypadQuestion('slope_intercept', '直线上两点为 (0, ' + y1 + ') 和 (1, ' + y2 + ')。求这条直线的斜率。', k, {
      numericValue: k, visualHtml: visual, hint: '斜率 = 纵坐标变化量 ÷ 横坐标变化量。',
      explanationHtml: '(' + String(y2).replace('-', '−') + ' − ' + (y1 < 0 ? '(−' + Math.abs(y1) + ')' : y1) +
        ') ÷ (1 − 0) = <strong>' + String(k).replace('-', '−') + '</strong>。'
    });
  }

  function functionSvg(x, result) {
    return mathSvg('<rect x="28" y="46" width="66" height="52" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><rect x="146" y="46" width="66" height="52" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/><path d="M96 72 H141 M134 65 L141 72 L134 79" stroke="#475569" stroke-width="2" fill="none"/><text x="48" y="40" font-size="13" fill="#0f172a">输入 x</text><text x="164" y="40" font-size="13" fill="#0f172a">输出 f(x)</text><text x="53" y="78" font-size="18" fill="#0f172a">' + x + '</text><text x="166" y="78" font-size="18" fill="#0f172a">?</text><text x="73" y="125" font-size="13" fill="#475569">代入函数规则</text>', '函数输入输出示意图');
  }

  function makeFunctionEval() {
    var quadratic = nextPattern('function_eval_kind', 2) === 1;
    var x = nextInt('function_eval_x', -3, 4);
    var a = nextInt('function_eval_a', -3, 3);
    if (a === 0) a = 2;
    var b = nextInt('function_eval_b', -5, 5);
    var c = nextInt('function_eval_c', -5, 5);
    var result = quadratic ? x * x + c : a * x + b;
    var fn = quadratic ? 'f(x) = x² ' + (c < 0 ? '− ' + Math.abs(c) : '+ ' + c) : 'f(x) = ' + a + 'x ' + (b < 0 ? '− ' + Math.abs(b) : '+ ' + b);
    var prompt = '已知 ' + formatMath(fn) + '，求 <strong>f(' + x + ')</strong>。';
    var wrongSigned = quadratic ? x * x - c : a * Math.abs(x) + b;
    var wrongOrder = quadratic ? (x + c) * (x + c) : a * (x + b);
    return keypadQuestion('function_eval', prompt, result, {
      numericValue: result, visualHtml: functionSvg(x, result), hint: '把括号里的输入值代入每个 x，再按运算顺序计算。',
      explanationHtml: '代入 x = ' + x + ' 后，函数值为 <strong>' + result + '</strong>。',
      diagnose: function (raw) {
        var value = parseNumeric(raw);
        if (!isFinite(value)) return '';
        if (x < 0 && !quadratic && value === wrongSigned) return '代入负数时漏掉了负号。把整个 x 用括号代入后再计算。';
        if (value === wrongOrder) return '检查代入后是否按运算顺序先算乘方或乘法。';
        return '';
      }
    });
  }

  function systemSvg(x, y) {
    var cx = 120 + x * 4;
    var cy = 78 - y * 3;
    return mathSvg('<path d="M' + (cx - 68) + ' ' + (cy + 34) + ' L' + (cx + 68) + ' ' + (cy - 34) + ' M' + (cx - 68) + ' ' + (cy - 34) + ' L' + (cx + 68) + ' ' + (cy + 34) + '" stroke="#2563eb" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#ef4444"/><text x="38" y="137" font-size="12" fill="#0f172a">交点就是同时满足两个方程的解</text>', '方程组两条直线交点示意图');
  }

  function makeLinearSystem() {
    var x = nextInt('linear_system_x', 2, 8);
    var y = nextInt('linear_system_y', 1, 7);
    if (x === y) y = y === 7 ? 6 : y + 1;
    var sum = x + y, difference = x - y;
    var mode = nextPattern('linear_system_mode', 2);
    var visual = systemSvg(x, y);
    if (mode === 0) {
      var askX = nextPattern('linear_system_target', 2) === 0;
      var target = askX ? x : y;
      return keypadQuestion('linear_system', '解方程组：<strong>x + y = ' + sum + '</strong>，<strong>x − y = ' + difference + '</strong>。求 ' + (askX ? 'x' : 'y') + '。', target, {
        numericValue: target, visualHtml: visual, hint: '将两个方程相加或相减，先消去一个未知数。',
        explanationHtml: '消元可得 x = ' + x + '、y = ' + y + '，所以 <strong>' + (askX ? 'x' : 'y') + ' = ' + target + '</strong>。'
      });
    }
    var chips = [
      { id: 'add', labelHtml: formatMath('相加：2x = ' + (2 * x)) },
      { id: 'solve_x', labelHtml: formatMath('解得 x = ' + x) },
      { id: 'substitute', labelHtml: formatMath('代入 x + y = ' + sum + '，得到 y = ' + y) },
      { id: 'solve_y', labelHtml: formatMath('解得 y = ' + y) },
      { id: 'wrong_add', labelHtml: formatMath('相加：2y = ' + (2 * y)) },
      { id: 'wrong_substitute', labelHtml: formatMath('代入 x − y = ' + sum) }
    ];
    return stepQuestion('linear_system', '拼出方程组 x + y = ' + sum + '、x − y = ' + difference + ' 的消元与代入步骤。', chips,
      ['add', 'solve_x', 'substitute', 'solve_y'], '两式相加得 2x = ' + (2 * x) + '，解得 x = ' + x + '；代入 x + y = ' + sum + '，得 y = ' + y + '。', visual);
  }

  function quadraticFactors(a, b) {
    function term(n) { return n === 0 ? 'x' : 'x ' + (n < 0 ? '− ' + Math.abs(n) : '+ ' + n); }
    return '(' + term(a) + ')(' + term(b) + ')';
  }

  function makeQuadraticFactor() {
    var p = nextInt('quadratic_factor_p', -5, 5);
    var q = nextInt('quadratic_factor_q', -5, 5);
    if (p === 0) p = 2;
    if (q === 0 || q === p) q = (p === 5 ? -4 : p + 1);
    if (q === 0 || q === p) q = -3;
    var coefficient = p + q, constant = p * q;
    var poly = 'x² ' + (coefficient === 0 ? '' : (coefficient < 0 ? '− ' + Math.abs(coefficient) : '+ ' + coefficient) + 'x ') +
      (constant < 0 ? '− ' + Math.abs(constant) : '+ ' + constant);
    var factor = quadraticFactors(p, q);
    var root1 = -p, root2 = -q;
    if (nextPattern('quadratic_factor_mode', 2) === 0) {
      var wrongA = coefficient === 0 ? quadraticFactors(p, -q + Math.sign(p)) : quadraticFactors(-p, -q);
      var wrongB = quadraticFactors(p, -q);
      var wrongC = quadraticFactors(-p, q);
      return choiceQuestion('quadratic_factor', '将 <strong>' + formatMath(poly) + '</strong> 因式分解。', factor, [wrongA, wrongB, wrongC], {
        hint: '找两个数，它们的和是 x 的系数，积是常数项。',
        explanationHtml: (p < 0 ? '(−' + Math.abs(p) + ')' : p) + ' + ' + (q < 0 ? '(−' + Math.abs(q) + ')' : q) + ' = ' + coefficient +
          '，且 ' + (p < 0 ? '(−' + Math.abs(p) + ')' : p) + ' × ' + (q < 0 ? '(−' + Math.abs(q) + ')' : q) + ' = ' + constant + '，所以为 <strong>' + formatMath(factor) + '</strong>。'
      });
    }
    var largerRoot = Math.max(root1, root2);
    return keypadQuestion('quadratic_factor', '解方程 <strong>' + formatMath(poly) + ' = 0</strong>，求较大的根。', largerRoot, {
      numericValue: largerRoot, hint: '先因式分解，再令每个一次因式分别等于 0。',
      explanationHtml: formatMath(poly) + ' = ' + formatMath(factor) + ' = 0，所以两根是 ' + root1 + ' 和 ' + root2 + '；较大根为 <strong>' + largerRoot + '</strong>。'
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
    parentheses_inequality: makeParentheses,
    angle_sum: makeAngleSum,
    area_perimeter: makeAreaPerimeter,
    circle_measure: makeCircleMeasure,
    pythagorean_hyp: makePythagoreanHyp,
    pythagorean_leg: makePythagoreanLeg,
    coord_quadrant: makeCoordQuadrant,
    slope_intercept: makeSlopeIntercept,
    function_eval: makeFunctionEval,
    linear_system: makeLinearSystem,
    quadratic_factor: makeQuadraticFactor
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
    var entered = String(raw == null ? '' : raw).trim().replace(/−/g, '-');
    var mixed = mixedAsFraction(entered);
    if (!mixed && mixedParts(entered)) return NaN;
    var str = (mixed || entered).replace(/\s+/g, '').replace(/,/g, '');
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

  function numericEntry(value) {
    return (typeof value === 'number' || typeof value === 'string') &&
      String(value).trim() !== '' && Number.isFinite(Number(value));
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
      if (typeof raw !== 'string' && typeof raw !== 'number') return { correct: false, invalid: true, feedbackHtml: '请填写数字' };
      var input = cleanAnswer(raw);
      var issue = keypadIssue(input, question);
      if (issue) return { correct: false, invalid: true, feedbackHtml: issue };
      if (answerFormat(question) === 'ratio') {
        correct = input.split(':').map(Number).join(':') === cleanAnswer(question.answer);
      } else {
        input = input.replace(/%$/, '');
        correct = [question.answer].concat(question.accepted || []).some(function (candidate) {
          return equivalent(input, cleanAnswer(candidate).replace(/%$/, ''));
        });
      }
      if (correct) return { correct: true, feedbackHtml: question.explanationHtml || '' };
      if (typeof question.diagnose === 'function') {
        var diagnosis = question.diagnose(String(raw == null ? '' : raw));
        if (diagnosis) return { correct: false, feedbackHtml: escapeHtml(diagnosis) };
      }
      return { correct: false, feedbackHtml: question.explanationHtml || '再检查一次计算过程。' };
    }
    if (question.type === 'visual_bar') {
      correct = numericEntry(raw) && Number(raw) === Number(question.targetCells);
      return { correct: correct, feedbackHtml: question.explanationHtml || (correct ? '涂色数量正确。' : '数一数每一格代表多少。') };
    }
    if (question.type === 'number_line') {
      correct = numericEntry(raw) && Number(raw) === Number(question.answer);
      return { correct: correct, feedbackHtml: question.explanationHtml || '再从起点沿数轴数一数。' };
    }
    if (question.type === 'step_blocks') {
      if (Array.isArray(raw) && Array.isArray(question.answerOrder) && raw.length === question.answerOrder.length) {
        correct = raw.every(function (id, idx) { return String(id) === String(question.answerOrder[idx]); });
      }
      return { correct: correct, feedbackHtml: question.explanationHtml || (question.itemPrefix ? '再想想：哪个应该排在最前面？' : '检查是否先保持等式平衡，再隔离未知数。') };
    }
    if (question.type === 'multi_select') {
      // 答案是与 question.answer 相同的集合（不计顺序）
      var want = (question.answer || []).map(String).sort();
      var got = (Array.isArray(raw) ? raw : []).map(String).sort();
      correct = want.length > 0 && want.length === got.length && want.every(function (v, i) { return v === got[i]; });
      return { correct: correct, feedbackHtml: question.explanationHtml || (correct ? '全部选对了。' : '多选或少选了，再逐项判断。') };
    }
    if (question.type === 'match') {
      correct = false;
      if (raw && typeof raw === 'object') {
        var keys = Object.keys(question.answer || {});
        correct = keys.length > 0 && Object.keys(raw).length === keys.length && keys.every(function (k) { return String(raw[k]) === String(question.answer[k]); });
      }
      return { correct: correct, feedbackHtml: question.explanationHtml || (correct ? '全部配对正确。' : '点击已配对的左侧项可以重新选择。') };
    }
    if (question.type === 'point') {
      var pt = question.answer || {};
      correct = !!raw && numericEntry(raw.x) && numericEntry(raw.y) && Number(raw.x) === Number(pt.x) && Number(raw.y) === Number(pt.y);
      return { correct: correct, feedbackHtml: question.explanationHtml || (correct ? '位置正确。' : '先看横坐标，再看纵坐标。') };
    }
    return { correct: false, feedbackHtml: '暂不支持这种题型。' };
  }

  // 课程内容文件（js/content/*.js）通过这里登记自己的出题技能。
  // 生成器签名是 make(h)，而出题时是 generators[id]() 无参调用，所以在这里包一层注入辅助函数。
  function registerGenerators(map) {
    if (!map) return 0;
    var n = 0;
    Object.keys(map).forEach(function (id) {
      var fn = typeof map[id] === 'function' ? map[id] : (map[id] && typeof map[id].make === 'function' ? map[id].make : null);
      if (!fn) return;
      generators[id] = (function (maker) {
        return function () {
          if (!global.MathQuestHelpers) throw new Error('MathQuestHelpers is not loaded');
          return maker(global.MathQuestHelpers);
        };
      })(fn);
      n += 1;
    });
    return n;
  }

  global.MathEngine = {
    formatMath: formatMath,
    typesetFractions: typesetFractions,
    renderKeypadValue: renderKeypadValue,
    nextKeypadValue: nextKeypadValue,
    keypadValueReady: keypadValueReady,
    keypadIssue: keypadIssue,
    configureKeypad: configureKeypad,
    answerForTransport: answerForTransport,
    mathPlainText: mathPlainText,
    parseNumeric: parseNumeric,
    generateSkillQuestion: generateSkillQuestion,
    generateLevelQuestions: generateLevelQuestions,
    checkAnswer: checkAnswer,
    registerGenerators: registerGenerators,
    hasSkill: function (id) { return typeof generators[id] === 'function'; },
    util: {
      escapeHtml: escapeHtml, uniqueId: uniqueId, shuffle: shuffle, mathSvg: mathSvg,
      nextInt: nextInt, nextPattern: nextPattern,
      choiceQuestion: choiceQuestion, keypadQuestion: keypadQuestion,
      numberLineQuestion: numberLineQuestion, stepQuestion: stepQuestion
    }
  };
})(window);
