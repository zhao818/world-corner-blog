/* 数学冒险课程内容：代数1。依照可汗学院中文版代数1的单元顺序，覆盖全部 221 个练习。 */
(function (global) {
  'use strict';

  var units = [];
  var skills = {};

  function options(hint, explanationHtml, visualHtml) {
    return { hint: hint, explanationHtml: explanationHtml, visualHtml: visualHtml || '' };
  }

  function N(prompt, answer, hint, why, visual) {
    var opts = options(hint, why, visual);
    opts.numericValue = answer;
    return ['keypad', prompt, answer, opts];
  }

  function F(prompt, top, bottom, hint, why) {
    return ['frac', prompt, top, bottom, options(hint, why)];
  }

  function C(prompt, answer, wrong, hint, why, visual) {
    var opts = options(hint, why, visual);
    opts.optionLimit = wrong.length + 1;
    return ['choice', prompt, answer, wrong, opts];
  }

  function M(prompt, pairs, hint, why, visual) {
    return ['match', prompt, pairs, options(hint, why, visual)];
  }

  function A(prompt, correct, wrong, hint, why, visual) {
    return ['multi', prompt, correct, wrong, options(hint, why, visual)];
  }

  function R(prompt, ordered, hint, why) {
    return ['sort', prompt, ordered, options(hint, why)];
  }

  function D(prompt, answer, hint, why) {
    return ['numLine', prompt, answer, null, why, hint];
  }

  function P(prompt, x, y, hint, why, marks) {
    var opts = options(hint, why);
    opts.xMin = opts.yMin = -6;
    opts.xMax = opts.yMax = 6;
    opts.marks = marks || [];
    return ['point', prompt, [x, y], opts];
  }

  function T(prompt, ordered, wrong, hint, why) {
    var chips = ordered.concat(wrong).map(function (label, i) {
      return { id: 'step' + i, labelHtml: label };
    });
    var order = chips.slice(0, ordered.length).map(function (chip) { return chip.id; });
    return ['steps', prompt, chips, order, why, '', hint];
  }

  function bar(prompt, cells, step, label, hint, why) {
    return ['bar', prompt, { totalCells: 12, targetCells: cells, cellStepValue: step,
      unitLabel: label, hint: hint, explanationHtml: why }];
  }

  function term(a, x) {
    if (a === 1) return x;
    if (a === -1) return '−' + x;
    return a + x;
  }

  function pm(n) { return n < 0 ? ' − ' + (-n) : ' + ' + n; }
  function pt(x, y) { return '(' + x + '，' + y + ')'; }
  function pow(x, n) { return x + '<sup>' + n + '</sup>'; }

  function table(headers, rows) {
    return '<table class="ratio-table"><thead><tr><th>' + headers.join('</th><th>') +
      '</th></tr></thead><tbody>' + rows.map(function (row) {
        return '<tr><td>' + row.join('</td><td>') + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  function S(title, generate) { return { title: title, generate: generate }; }

  function L(title, slugs, intro, formula, example, steps, tip, entries) {
    return { title: title, slugs: slugs, entries: entries, lesson: {
      intro: intro, formulaHtml: formula, exampleTitle: example, exampleSteps: steps.split('|'), tip: tip
    } };
  }

  function U(slug, title, icon, subtitle, names, guide, levels) {
    var id = 'alg1_u' + (units.length + 1);
    var pool = [];
    var mapped = levels.map(function (level, i) {
      var boss = !level.slugs;
      var levelId = id + (boss ? '_boss' : '_l' + (i + 1));
      var refs;
      if (boss) {
        refs = level.entries.map(function (index) { return pool[index]; });
      } else {
        refs = level.entries.map(function (entry, j) {
          var key = levelId + '_s' + (j + 1);
          if (typeof entry === 'number') return pool[entry];
          pool.push(key);
          skills[key] = { title: entry.title, make: function (h) {
            var q = entry.generate(h.int(key, 2, 21), h);
            var type = q.shift();
            var hint = type === 'steps' ? q.pop() : '';
            var question = h[type].apply(null, [key].concat(q));
            if (hint) question.hint = hint;
            return question;
          } };
          return key;
        });
      }
      return { id: levelId, title: level.title, icon: boss ? '👑' : icon, skills: refs,
        khan: boss ? [] : level.slugs.split(' '), isBoss: boss, lesson: level.lesson };
    });
    units.push({
      id: id, khan: slug, title: title, icon: icon, subtitle: subtitle,
      realm: { ascend: names[0], galaxy: names[1] },
      landmarks: [{ ico: '⛰️', text: names[2] }, { ico: '🏛️', text: names[3] }],
      guidebook: guide.map(function (item) { return { title: item[0], body: item[1] }; }),
      levels: mapped
    });
  }

  U('introduction-to-algebra', '代数式与变量', '🧮', '用字母表示数量，代入求值并化简代数式。',
    ['字母书院', '变元星云', '代入台', '同类桥'], [
      ['代入求值', '把每个字母替换成给定的数。负数代入乘方时先加括号。'],
      ['数量翻译', '先确认谁是基准量，再用加减乘除表达关系。分清“比它少”和“它比谁少”。'],
      ['输入和输出', '先选定的量可以作为自变量，由它算出的量是因变量。对应的一组取值可以记作一个坐标。'],
      ['同类项', '字母和相应指数相同的项才能合并。合并时只把系数相加。']
    ], [
      L('代入与运算', 'evaluating_expressions_1 evaluating_expressions_2 evaluating-expressions-in-two-variables-2',
        '代数式是对运算的描述。已知变量的值时，先逐个替换，再按运算顺序计算。',
        'a(b + c) = ab + ac', '已知 x = 4、y = 0.5，求 x(y + 2)',
        '代入得 4 × (0.5 + 2)。|先算括号，0.5 + 2 = 2.5。|再乘 4，结果为 10。', '相邻的字母或括号表示相乘。', [
          S('一元式代入', function (n) { return N('当 x = ' + n + ' 时，3x − 2 等于多少？', 3*n-2, '先算三倍，再减 2。', '代入得 3 × ' + n + ' − 2，先得 ' + 3*n + '，再减 2 得 ' + (3*n-2) + '。'); }),
          S('两个变量的乘积', function (n) { return N('已知 a = ' + n + '、b = −3，求 ab + a。', -2*n, 'ab 表示两个数的积，a 还出现了一次。', 'ab = −' + 3*n + '，再加 ' + n + ' 得 ' + (-2*n) + '。'); }),
          S('含分数与小数的代入', function (n) { return N('当 x = ' + 2*n + '、y = 0.5 时，求 xy + y ÷ 1/4。', n+2, '先分别算乘积与商。', 'xy = ' + 2*n + ' 的一半，也就是 ' + n + '。0.5 里有 2 个 1/4，相加得 ' + (n+2) + '。'); })
        ]),
      L('按数量关系列式', 'evaluating-expressions-3 writing-expressions-with-variables-1 writing_expressions_1',
        '应用题的代数式常把固定量和变化量合在一起。确定每一项的实际含义后，可以代入具体数量求值。',
        '总价 = 单价 × 件数 + 固定费', '海报每张 3 元，加收 2 元制版费',
        '印 x 张的印刷费为 3x 元。|加上一次性制版费，总价为 3x + 2 元。|取 x = 4 时，总价为 12 + 2 = 14 元。', '只收一次的费用不能跟着件数相乘。', [
          S('代入总价式', function (n) { return N('制作班徽的总价是 4x + 6 元。订 ' + n + ' 枚需付多少元？', 4*n+6, 'x 代表订制的枚数。', '每枚 4 元，' + n + ' 枚共 ' + 4*n + ' 元，再加 6 元固定费得 ' + (4*n+6) + ' 元。'); }),
          S('用字母写差', function (n) { return C('小林有 x 枚书签，小宁比小林少 ' + n + ' 枚。小宁有多少枚？', 'x − '+n, ['x + '+n,n+' − x'], '从小林的数量出发。', '小林有 x 枚，取走多出的 ' + n + ' 枚即得小宁的数量 x − ' + n + '。'); }),
          S('写含括号的式子', function (n) { return C('科技小组有 ' + n + ' 人，新来 x 人。每人领 3 张卡纸，一共需要多少张？', '3(x + '+n+')', ['3x + '+n,'x + '+3*n], '先求现在共有多少人。', '总人数是 x + ' + n + '，每个人都领 3 张，所以要把总人数乘 3。'); })
        ]),
      L('变量与坐标表', 'dependent-and-independent-variables complete-a-table-from-a-two-variable-equation match-equations-to-coordinates-on-a-line create-two-variable-equations-from-real-world-contexts',
        '一个量可以按规则决定另一个量。把一次输入和输出按顺序写成坐标，就能把数量关系画出来。',
        '输入 x → 按规则计算 y → 得到 (x，y)', '每支笔 2 元，填写购买记录',
        '令 x 表示支数，y 表示总价。|用单价乘支数，得 y = 2x。|买 3 支时 y = 6，表中这一行对应点 (3，6)。', '坐标第一位是横坐标，第二位是纵坐标。', [
          S('区分两种变量', function (n) { return M('每本练习册 ' + n + ' 元，按购买本数计算总价。把两个量分别归类。', [['购买本数','自变量'],['总价','因变量']], '想想先决定哪个量。', '购买本数由顾客选定，总价才由本数乘 ' + n + ' 得到。'); }),
          S('补二元方程表格', function (n) { return N('给定 y = 2x + ' + n + '，补出表中的 y。', n+6, '把箭头指向的一行的 x 代入。', '缺项对应 x = 3，于是 y = 6 + ' + n + ' = ' + (n+6) + '。', table(['x','y'],[[1,n+2],[3,'？']])); }),
          S('把方程解标成点', function (n) { var x=n%5-2, b=Math.floor(n/5)-2; return P('在 y = x' + pm(b) + ' 的直线上标出横坐标为 ' + x + ' 的点。', x,x+b,'由给定的横坐标算纵坐标。','代入 x = ' + x + ' 得 y = ' + (x+b) + '，点为 ' + pt(x,x+b) + '。'); }),
          S('建立二元等量关系', function (n) { return C('班上原有 ' + n + ' 本课外书，每组再捐 2 本。设 x 为捐书组数、y 为书的总数，选出关系式。','y = 2x + '+n,['y = x + '+2*n,'y = '+(n+1)+'x + 2'],'总数包括原有的书和新捐的书。','每组增加 2 本，x 组增加 2x 本，原有 ' + n + ' 本，所以 y = 2x + ' + n + '。'); })
        ]),
      L('展开与合并', 'combining_like_terms_1 combining_like_terms_2 manipulating-linear-expressions-with-rational-coefficients',
        '当几项都表示同一种字母部分的若干倍时，可以把倍数相加。括号挡住的同类项要先用分配律展开。',
        'ax + bx = (a + b)x', '化简 2(x + 3) − 5x',
        '分配得 2x + 6 − 5x。|把 x 项的系数相加，2 − 5 = −3。|常数项保留，得 −3x + 6。', '括号外的乘数要乘到括号内每一项。', [
          S('合并负系数', function (n) { return N('合并 −' + n + 'x + 1 − 2x 后，x 的系数是多少？',-n-2,'常数 1 不参加 x 项的合并。','两个 x 项的系数分别是 −' + n + ' 和 −2，相加为 ' + (-n-2) + '。'); }),
          S('展开后合并', function (n) { return R('按展开、归组、化简的顺序排列 ' + n + ' − 2(x − 3) + x 的三步。',[n+' − 2x + 6 + x','(−2 + 1)x + ('+n+' + 6)','−x + '+(n+6)],'分配 −2 时，括号中的 −3 也要乘。','先得 −2x + 6，再把 x 项合为 −x，常数相加为 ' + (n+6) + '。'); }),
          S('合并有理数系数', function (n) { return N('合并 ' + n + '.5x − 0.5x 后，x 的系数是多少？',n,'把两个系数看作带符号的小数。',n+'.5 − 0.5 = '+n+'；因为两项的字母部分都是 x，所以结果为 '+term(n,'x')+'。'); })
        ]),
      L('等价式与实际含义', 'equivalent-forms-of-expressions-1 interpreting-expressions',
        '恒等的式子在每个允许的变量值下都相等。应用中可通过展开或提取公因数，看清同一金额由哪些部分组成。',
        'a(x + b) = ax + ab', '读懂 4(x + 2) 元',
        'x 表示自用的卡片数，另买 2 张送人。|每张 4 元，展开为 4x + 8。|4x 是自用卡片的钱，8 元是赠送卡片的钱。', '仅有一个代入值相等不能证明两个式子恒等。', [
          S('认出同值代数式', function (n) { return A('选出与 '+n+'(x + 2) 恒等的式子。',[n+'x + '+2*n,n+'x + '+n+' + '+n],[n+'x + 2',n+'x + '+(2*n+1)],'把 '+n+' 分配给 x 和 2。','展开得 '+n+'x + '+2*n+'，常数 '+2*n+' 也能拆成两个 '+n+' 相加。'); }),
          S('解释一次项和常数项', function (n) { return M('社团租音响需付 '+n+' + 3t 元，t 为使用小时数。解释两项。',[[String(n),'固定费用（元）'],['3t','按时长计算的费用（元）']],'考察使用时长改变时哪项会变。','固定费用 '+n+' 元与 t 无关，3t 是每小时 3 元乘使用时长。'); })
        ]),
      L('BOSS 代数式工坊', '', '代数式可以用来建模，也可以用来求值。先做符号变形再代入，有时能显著减少计算量。','3(x + 2) − x = 2x + 6','购物款的化简与核对',
        '买 x + 2 张每张 3 元的贴纸，抵扣 x 元，实付 3(x + 2) − x。|展开得 3x + 6 − x，合并为 2x + 6。|买 5 张时 x = 3，实付 12 元。','区分式中的 x 与总张数 x + 2。',[1,5,7,10,12,13])
    ]);

  U('one-variable-linear-equations', '一元一次方程', '⚖️', '用等式的性质求未知数，判断解的情况并建立方程。',
    ['衡式山门','等式星桥','天平台','移项阁'], [
      ['检验解', '代入后等号两边的值相同，这个数才是解。应用题中还要检验实际限制。'],
      ['等式的性质', '两边加减同一个数或乘除同一个非零数，所得方程同解。常用逆运算使未知数单独留下。'],
      ['整理方程', '有括号先展开，有分母可同乘公分母。最后把未知数项归到一边。'],
      ['解的个数', '化成 ax = b 时，a 非零就只有一个解。a = 0 时看 b 为零还是非零。']
    ], [
      L('检验与一步方程','testing-solutions-of-equations-inequalities one_step_equations one-step-add-sub-equations-2 linear_equations_1 one-step-mult-div-equations-2',
        '解方程是找使等式成立的数。一步方程只需做一次逆运算，再代回检查。',
        'x + a = b ⇒ x = b − a；ax = b ⇒ x = b ÷ a（a ≠ 0）','解 x − 7 = 4',
        '等式两边同时加 7。|左边只剩 x，右边为 11。|把 11 代回，11 − 7 = 4。','两边要做同一种运算。',[
          S('代入验等式与不等式',function(n){return A('取 x = '+n+' 时，哪些关系成立？',['x + 2 = '+(n+2),'2x ≥ '+2*n],['x − 1 = '+n,'x ≤ '+(n-1)],'分别代入并比较两边。','x 加 2 等于 '+(n+2)+'，2x 等于 '+2*n+'，达到下界；x − 1 少 1，x 也大于 '+(n-1)+'。');}),
          S('加减一步方程',function(n){return M('两道一步方程的右端都是 '+n+'。请配对每道方程与它的解。',[['x − 3 = '+n,n+3],['x + 3 = '+n,n-3]],'加法与减法互为逆运算。','第一式两边加 3；第二式两边减 3，分别得到 '+(n+3)+' 与 '+(n-3)+'。');}),
          S('乘除一步方程',function(n){return M('两道方程的右端都是 '+3*n+'，左边分别乘或除以 3。配对各自的解。',[['3x = '+3*n,n],['x ÷ 3 = '+3*n,9*n]],'看 x 被乘了 3 还是被除以 3。','第一式两边除以 3 得 '+n+'；第二式两边乘 3 得 '+9*n+'。');})
        ]),
      L('两步求解与建模','linear_equations_2 linear-equation-world-problems-2',
        '两步方程可以按与代入相反的顺序解除运算。实际题先找总量拆成了哪几部分。',
        'ax + b = c ⇒ ax = c − b ⇒ x = (c − b) ÷ a','购卡含 6 元包装费',
        '3 元一张，共付 21 元，设买 x 张。|列 3x + 6 = 21，两边减 6 得 3x = 15。|除以 3 得 x = 5。','21 元里含包装费，先扣除再除以单价。',[
          S('拼出两步解法',function(n){return T('按顺序选出解 3x − 4 = '+(3*n-4)+' 的步骤。',['两边加 4，得 3x = '+3*n,'两边除以 3，得 x = '+n],['两边再减 4'],'先撤销最外层的减法。','加回 4 得 3x = '+3*n+'，除以 3 得 x = '+n+'。');}),
          S('把总价化成整组费用',function(n){var k=n%10+2,p=2+Math.floor(n/10);return bar('班级买同价卡纸包，每包 '+p+' 元，另付 5 元运费，共付 '+(p*k+5)+' 元。每格代表一包的费用，涂出商品费用。',k,p,'元','先从总款里扣去一次运费。','商品费用是 '+(p*k+5)+' − 5 = '+p*k+' 元，以每格 '+p+' 元计，要涂 '+k+' 格。');})
        ]),
      L('多步方程','linear_equations_3 variables-on-both-sides-rational multistep_equations_with_distribution multi-step-equations-rational',
        '两边都有未知数时，可先减去一边的未知数项。遇到括号或分母，先把式子整理成易合并的形式。',
        'ax + b = cx + d ⇒ (a − c)x = d − b','解 2(x + 1) = x + 8',
        '展开为 2x + 2 = x + 8。|两边减 x，再减 2，得 x = 6。|代回两边均为 14。','去分母时，每一项都要乘公分母。',[
          S('两边有未知数',function(n){return N('解 5x + 2 = 3x + '+(2*n+2)+'，求 x。',n,'先在两边减去 3x。','约去右边的未知数项得 2x + 2 = '+(2*n+2)+'，再减 2 并除以 2 得 '+n+'。');}),
          S('有理数系数方程',function(n){return N('解 1.5x + 2 = 0.5x + '+(n+2)+'。',n,'把两边的 0.5x 同时减掉。','1.5x − 0.5x = x，得到 x + 2 = '+(n+2)+'，再减 2 得 '+n+'。');}),
          S('分配律解方程',function(n){return T('选出解 2(x + '+n+') = x + '+(2*n+5)+' 的步骤。',['展开得 2x + '+2*n+' = x + '+(2*n+5),'两边减 x，得 x + '+2*n+' = '+(2*n+5),'两边减 '+2*n+'，得 x = 5'],['展开得 2x + '+n+' = x + '+(2*n+5)],'用 2 乘括号里的两项。','分配得 2x + '+2*n+'；两边减掉 x 和 '+2*n+' 后，x = 5。');}),
          S('先去分母',function(n){return N('解 (x + '+n+') ÷ 3 = x − '+n+'。',2*n,'先两边乘 3，右边两项都要乘。','得到 x + '+n+' = 3x − '+3*n+'，所以 2x = '+4*n+'，x = '+2*n+'。');})
        ]),
      L('解的个数与参数','solutions-to-linear-equations complete-equations-according-to-solutions',
        '把两边的未知数项和常数分别比较。未知数项消去后，剩下的是恒真或恒假的数字等式。',
        '0x = 0 有无数解；0x = 非零数无解','使 4x + 7 = ax + b 对所有实数成立',
        '两边 x 的系数须相等，所以 a = 4。|两边常数也须相等，所以 b = 7。|代回后左右是同一个式子。','同系数只保证未知数项能消去，还要比常数。',[
          S('按解的个数配对',function(n){return M('这三条方程的左边均为 '+n+'x，配对各自的解的个数。',[[n+'x = '+n+'x','无数解'],[n+'x = '+n+'x + 1','无解'],[n+'x = '+(n+1)+'x','唯一解']],'两边同时减去 '+n+'x。','依次化为 0 = 0、0 = 1 和 x = 0，所以三种情况各不相同。');}),
          S('补齐系数使方程恒成立',function(n){return N('方程 '+n+'x + 8 = ax + 8 有无数个解。a 等于多少？',n,'常数相同，还需要比较 x 的系数。','消去 8 后是 '+n+'x = ax；要让任意 x 都成立，a 必须是 '+n+'。');})
        ]),
      L('连续整数与公式变形','integer_sums solving_for_a_variable',
        '相邻整数可用同一个字母表示。变形公式时，也可以把目标字母当成未知数，其余字母当成已知量。',
        '三个连续整数之和为 (x − 1) + x + (x + 1) = 3x','三个连续整数的和是 36',
        '设中间一个为 x，两边分别为 x − 1 和 x + 1。|相加得到 3x = 36。|x = 12，所以三数为 11、12、13。','变形中除以一个字母前要确认它非零。',[
          S('由和求连续整数',function(n){return N('三个连续整数的和为 '+3*n+'，最小的是多少？',n-1,'用中间的整数表示另外两个。','三数的和等于中间数的 3 倍，中间数为 '+n+'，最小为 '+(n-1)+'。');}),
          S('把指定字母单独留下',function(n){return C('由 y = '+n+'x + b 解出 x。','(y − b) ÷ '+n,['(y + b) ÷ '+n,'y ÷ '+n+' − b'],'先消去常数项 b。','两边减 b 后，y − b = '+n+'x；再把整个 y − b 除以 '+n+'。');})
        ]),
      L('BOSS 等式关', '', '先看方程能否直接逆运算，复杂时先整理。化简后再判断有没有唯一解。','ax = b，a ≠ 0 时 x = b ÷ a','解 3(x − 2) = 2x + 4',
        '展开得 3x − 6 = 2x + 4。|同时减 2x，得 x − 6 = 4。|加 6 得 x = 10，代回两边均为 24。','检验时使用原方程。',[0,2,3,6,8,9])
    ]);

  U('one-variable-linear-inequalities','一元一次不等式','↔️','在数轴上理解边界与方向，求解单个或复合不等式。',
    ['不等长岭','界值星轨','空心亭','交集门'],[
      ['解集','满足关系的数通常有很多个。数轴上的射线或区间能显示整个解集。'],
      ['端点','含等号时端点实心，严格不等号用空心。大于向右，小于向左。'],
      ['负数翻转','两边同加同减不改变方向。同乘同除负数时，大小次序反过来。'],
      ['复合条件','同时满足两个条件要取交集。至少满足一个条件要取并集。']
    ],[
      L('读解集与数轴','testing-solutions-of-inequalities inequalities_on_a_number_line inequalities-in-one-variable-1',
        '解集中的每个数代入都使不等式成立。画图时先找临界值，再判断是否包含临界值和延伸的方向。',
        'x ≥ a：a 处实心，向右','画 x < 2 的解集','临界值是 2。|不等号没有等号，2 处画空心点。|选小于 2 的一侧，向左画射线。','数轴端点的位置与端点是否包含是两件事。',[
          S('检验不等式的解',function(n){return A('哪些数使 2x ≥ '+2*n+' 成立？',[n,n+2],[n-1,n-2],'也要检验使两边相等的数。','两边除以正数 2，得 x ≥ '+n+'，所以 '+n+' 和 '+(n+2)+' 可以。');}),
          S('在数轴上标出端点',function(n){var a=n%13-6;return D('准备画 x + 3 < '+(a+3)+' 的解集，请在数轴上标出空心端点的位置。',a,'先两边同减 3。','得到 x < '+a+'，在 '+a+' 处画空心点，向左延伸。');}),
          S('匹配解集方向',function(n){return M('配对以 '+n+' 为分界值的三种不等式。',[['x > '+n,'空心，向右'],['x ≤ '+n,'实心，向左'],['x < '+n,'空心，向左']],'先看有没有等号，再看大小。','≥、≤ 包括边界。大于取右侧，小于取左侧。');})
        ]),
      L('负系数与多步求解','one_step_inequalities solving-2-step-inequalities interpretting-solving-linear-inequalities linear_inequalities',
        '可以像解方程一样移项与合并，但乘除负数要翻转不等号。得到的边界还可以用一个试验值核对。',
        '−ax > b ⇒ x < −b/a（a > 0）','解 3 − 2x ≥ 7','两边减 3，得 −2x ≥ 4。|两边除以 −2，得 x ≤ −2。|代入 x = −3，左边为 9，满足条件。','只在乘除负数时翻转方向。',[
          S('负数除法翻转方向',function(n){return C('解 −3x < '+3*n+'。','x > −'+n,['x < −'+n,'x > '+n],'除数是 −3。','两边除以 −3 得边界 −'+n+'，方向翻转，所以 x > −'+n+'。');}),
          S('还原两步不等式',function(n){return T('选出解 4 − 2x ≤ '+(4+2*n)+' 的步骤。',['两边减 4：−2x ≤ '+2*n,'两边除以 −2：x ≥ −'+n],['两边除以 −2：x ≤ −'+n],'减 4 时方向不变，除负数时才翻转。','平移后是 −2x ≤ '+2*n+'；除以 −2 并翻转方向，得 x ≥ −'+n+'。');}),
          S('理解预算边界',function(n){return N('文具店打印每份 3 元，另收 2 元排版费。带 '+(3*n+3)+' 元，最多能打印多少份？',n,'份数是整数，总花费不能超过带的钱。','3x + 2 ≤ '+(3*n+3)+'，即 3x ≤ '+(3*n+1)+'；买 '+n+' 份后只剩 1 元，不够再买。');}),
          S('两边含未知数',function(n){return C('解 2(x + 1) > 3x − '+n+'。','x < '+(n+2),['x > '+(n+2),'x < '+n],'先展开，再把 x 项放到同一侧。','展开得 2x + 2 > 3x − '+n+'，两边减 2x 并加 '+n+'，得 '+(n+2)+' > x。');})
        ]),
      L('复合不等式','compound_inequalities','同时满足两个条件要找重叠部分。若条件用“或”连接，任一条件成立就可以。',
        'x ≥ a 且 x < b ⇔ a ≤ x < b','找 x > 1 且 x ≤ 4 的整数解','x > 1 要排除 1。|x ≤ 4 包含 4。|重叠部分的整数是 2、3、4。','“且”要求两个条件都成立。',[
          S('检验交集中的整数',function(n){return A('哪些整数满足 '+n+' < x ≤ '+(n+2)+'？',[n+1,n+2],[n,n+3],'左端不含，右端包含。',''+n+' 在严格下界上被排除，'+(n+3)+' 越过上界；中间两个数满足两个条件。');}),
          S('用或合并两个解集',function(n){return C('将 x ≤ '+n+' 或 x > '+(n+3)+' 改写成一句话。','排除 '+n+' < x ≤ '+(n+3)+' 的数',['只取 '+n+' < x ≤ '+(n+3)+' 的数','取所有实数'],'在两个射线都没有覆盖的地方找缺口。','缺口从 '+n+' 右边开始，到 '+(n+3)+' 为止并包含该点。');})
        ]),
      L('BOSS 数轴关','','解题时把代数变形和数轴解释连起来。实际计数还要检查临界值附近的整数。','a < x ≤ b 的左端空心，右端实心','解 1 < 2x + 1 ≤ 7','三部分都减 1，得 0 < 2x ≤ 6。|同除以 2，得 0 < x ≤ 3。|整数解是 1、2、3。','链式不等式有三部分，都要做同样的变形。',[0,1,3,4,6,7])
    ]);

  U('units-in-modeling','单位与数量建模','📏','统一单位后再计算，用量纲判断算式是否合理。',
    ['度量石谷','单位星港','换算台','里程碑'],[
      ['单位换算','先写两个单位的等值关系。用数值乘换算因子时，也要同时更新单位。'],
      ['复合单位','速度的单位由路程单位除以时间单位得到。分子和分母可分别换算。'],
      ['量纲检查','相加减的量要用同一种单位。相乘或相除后，单位随计算组合或约去。'],
      ['选用尺度','单位应符合量的种类和实际大小。教室长度常用米，校际路程常用千米。']
    ],[
      L('换算与选单位','rate-conversion appropriate-units working-with-units',
        '单位是数量的一部分。把同一速度写成不同单位时，实际快慢保持一致。',
        '1 m/s = 3.6 km/h','把 5 m/s 换为 km/h','1 小时有 3600 秒，走 18000 米。|1000 米为 1 千米，18000 米是 18 千米。|所以速度为 18 km/h。','从秒换成小时，先想一小时里走了多远。',[
          S('换算速度',function(n){return N('把 '+n+' m/s 换算成 m/min，数值是多少？',60*n,'1 分钟有 60 秒。','每秒 '+n+' 米，60 秒走 '+60*n+' 米，所以是 '+60*n+' m/min。');}),
          S('选择合理的单位',function(n){return M('校跑道一圈约 '+(n+10)*10+' 米。请给记录表中的量选合适的单位。',[['一圈的长度','米'],['跑一圈的用时','秒'],['平均速度','米/秒']],'先区分长度与时间，速度是两者的商。','一圈的长度以米记录，用时以秒记录，两者相除得到米/秒。');}),
          S('用单位检验算式',function(n){return C('师生步行 '+n+' 千米，用时 40 分钟。'+n+' ÷ 40 的单位是什么？','千米/分钟',['分钟/千米','千米'],'把算式里的单位保留，检查哪一个在分母。','长度在分子、时间在分母，因此所得数值表示每分钟行走的千米数。');})
        ]),
      L('用速率推算总量','rate_problems_2 units','知道单位时间的变化量，就可以乘时间求总变化。若给出总量，也能除以速率求时间。',
        '总量 = 速率 × 时间','水龙头每分钟流 4 升','用 3 分钟接水，时间单位与速率的分母相同。|每分钟 4 升，一共 4 × 3 升。|接到 12 升水。','先统一时间单位，再做乘除。',[
          S('用速率涂出累计量',function(n){var t=n%10+2,k=3+Math.floor(n/10);return bar('滴灌每分钟用水 '+k+' 升。每格记 1 分钟的用水量，请涂出 '+t+' 分钟的总用水量。',t,k,'升','每经过一分钟记一格。','经过 '+t+' 分钟就累计 '+t+' 份，每份 '+k+' 升，总量为 '+t*k+' 升。');}),
          S('跨单位求用时',function(n){return N('打印机每分钟打印 '+n+' 页，打完 '+2*n+' 页需要多少秒？',120,'先求需要几分钟。',''+2*n+' ÷ '+n+' = 2 分钟，乘 60 换成 120 秒。');})
        ]),
      L('BOSS 度量关','','建模前把已知量连同单位读一遍。结果的单位可用于反查运算是否正确。','(页/分钟) × 分钟 = 页','每分钟打印 6 页，持续 90 秒','90 秒等于 1.5 分钟。|6 页/分钟乘 1.5 分钟，分钟相消。|总数为 9 页。','速率与时间直接相乘前，二者的时间单位要一致。',[0,1,2,3,4])
    ]);

  function graph(h, lines, minX, maxX, minY, maxY, dots) {
    function X(x) { return Number((31 + 182 * (x - minX) / (maxX - minX)).toFixed(2)); }
    function Y(y) { return Number((119 - 94 * (y - minY) / (maxY - minY)).toFixed(2)); }
    var svg = '';
    var colors = ['#2563eb', '#be185d'];
    var i;
    for (i = minX; i <= maxX; i++) {
      svg += '<path d="M' + X(i) + ' 23V120" stroke="#e2e8f0"/>' +
        '<text x="' + X(i) + '" y="136" text-anchor="middle">' + String(i).replace('-', '−') + '</text>';
    }
    for (i = minY; i <= maxY; i++) {
      svg += '<path d="M30 ' + Y(i) + 'H214" stroke="#e2e8f0"/>' +
        '<text x="24" y="' + (Y(i)+3).toFixed(2) + '" text-anchor="end">' + String(i).replace('-', '−') + '</text>';
    }
    svg = '<g font-size="9" fill="#334155">' + svg + '</g>';
    if (minY <= 0 && maxY >= 0) svg += '<path d="M30 ' + Y(0) + 'H217" stroke="#475569"/>';
    if (minX <= 0 && maxX >= 0) svg += '<path d="M' + X(0) + ' 19V123" stroke="#475569"/>';
    svg += '<text x="220" y="124" font-size="11">x</text><text x="27" y="16" font-size="11">y</text>';
    lines.forEach(function (line, j) {
      svg += '<polyline fill="none" stroke="' + colors[j % 2] + '" stroke-width="2.5" points="' +
        line.map(function (p) { return X(p[0]).toFixed(2) + ',' + Y(p[1]).toFixed(2); }).join(' ') + '"/>';
    });
    (dots || []).forEach(function (p) {
      svg += '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="3.5" stroke="#2563eb" stroke-width="2" fill="' +
        (p[2] ? '#2563eb' : '#f8fafc') + '"/>';
    });
    return h.svg(svg, '平面直角坐标系，横轴为 x，纵轴为 y。');
  }

  function line(m, b, x) { return (x ? term(m,'x') : '') + pm(b); }

  U('two-var-linear-equations','二元一次方程与直线','📈','在方程、表格和直线之间转换，计算斜率和截距。',
    ['直线云梯','斜率星廊','截距台','升降桥'],[
      ['二元方程的解','解是一对数，对应坐标平面上的一个点。只确定一个坐标时，可由方程求另一个坐标。'],
      ['截距','纵截距处 x = 0，横截距处 y = 0。截距是数值，而交点是一对坐标。'],
      ['斜率','斜率是纵坐标改变量除以横坐标改变量。两种改变量要按同一个点的顺序相减。'],
      ['直线形式','斜截式直接给出斜率和纵截距。点斜式使用任意一个已知点与斜率。']
    ],[
      L('直线上的解与截距','plugging_in_values graphing-solutions-to-two-variable-linear-equations linear-function-intercepts solving_for_the_x-intercept intercepts-from-table',
        '一条直线上的点都满足相应的二元一次方程。把其中一个坐标设为零，就能求直线在另一条轴上的交点。','横轴上 y = 0；纵轴上 x = 0','求 x + 2y = 6 的两个截距',
        '令 y = 0 得 x = 6，横截距为 6。|令 x = 0 得 y = 3，纵截距为 3。|标出 (6，0) 和 (0，3)，连成直线。','不要把横截距与纵截距的置零条件弄反。',[
          S('代入检验坐标对',function(n){return A('哪些点满足 x + 2y = '+2*n+'？',[pt(0,n),pt(2,n-1)],[pt(n, n),pt(0,n-1)],'代入时第一坐标乘 1，第二坐标乘 2。','前两组给出 0 + '+2*n+' 与 2 + '+(2*n-2)+'；另两组的和分别为 '+3*n+' 和 '+(2*n-2)+'。');}),
          S('在二元方程图上标点',function(n){var x=n%5-2,b=Math.floor(n/5)-2;return P('在 x + y = '+b+' 的图像上标出横坐标为 '+x+' 的点。',x,b-x,'把给定的横坐标移到等号另一边。','y = '+b+' − ('+x+') = '+(b-x)+'，所以标 '+pt(x,b-x)+'。');}),
          S('求横截距',function(n){return N('直线 2x + y = '+2*n+' 的横截距是多少？',n,'横轴上第二个坐标为 0。','令 y = 0，得 2x = '+2*n+'，所以横截距为 '+n+'。');}),
          S('从表中读截距',function(n){return M('表中给出一条直线上的两组坐标。把交点同截距的名称配对。',[['横截距',n],['纵截距',n+1]],'寻找表中另一个坐标为零的行。','x = '+n+' 时 y = 0，得到横截距；x = 0 时 y = '+(n+1)+'，得到纵截距。',table(['x','y'],[[n,0],[0,n+1]]));})
        ]),
      L('图上与两点求斜率','slope-from-a-graph slope-from-two-points horizontal-and-vertical-lines',
        '不同点之间横向移动与纵向移动的比值在同一条非竖直直线上固定。竖直线的横向改变量为零，无法定义斜率。',
        'm = (y₂ − y₁) ÷ (x₂ − x₁)','过 (1，4)、(3，1) 求斜率','向右走 2 格。|纵坐标下降 3，所以纵向改变量为 −3。|斜率为 −3/2。','横线斜率为零，竖线斜率无定义。',[
          S('从图上数升量与进量',function(n,h){var m=n%4-2,b=Math.floor(n/4)-2;return N('读图上的两个蓝点（横坐标分别为 0 与 2），求直线斜率。',m,'先读两处的纵坐标，再将纵向改变量除以 2。','纵坐标由 '+b+' 变成 '+(2*m+b)+'，改变量为 '+2*m+'，除以 2 得 '+m+'。',graph(h,[[[-1,b-m],[2,b+2*m]]],-1,3,-7,8,[[0,b,true],[2,b+2*m,true]]));}),
          S('用坐标求最简分数斜率',function(n){return F('直线经过 '+pt(n,3)+' 和 '+pt(n+2,0)+'，求斜率。',-3,2,'先算同一方向下的两个坐标差。','纵坐标变化 0 − 3 = −3，横坐标变化 2，所以斜率为 −3/2。');}),
          S('横线和竖线配对',function(n){return M('两条直线都过 '+pt(n,n)+'，且各平行于一条坐标轴。配对直线与斜率情况。',[['x = '+n,'斜率无定义'],['y = '+n,'斜率为 0']],'想一想是横坐标固定，还是纵坐标固定。','x 固定使斜率分母为零；y 固定使分子为零。');})
        ]),
      L('斜截式的读写与画点','slope-from-an-equation-in-slope-intercept-form graph-from-slope-intercept-equation slope-intercept-equation-from-graph slope-intercept-equation-from-two-points',
        '斜截式把纵截距和每步的变化量写在一起。读图时先确定与纵轴的交点，再用另一点算斜率。',
        'y = mx + b','写过 (0，−2)、(3，4) 的直线','x = 0 时 y = −2，所以 b = −2。|斜率为 (4 + 2) ÷ 3 = 2。|代入得 y = 2x − 2。','斜率是系数，纵截距是常数项。',[
          S('从斜截式识别斜率',function(n){return N('直线 y = '+n+' − 3x 的斜率是多少？',-3,'把含 x 的项移到式子的开头写。','y = −3x + '+n+' 中，x 的系数 −3 就是斜率。');}),
          S('用斜率和截距打点',function(n){var b=n%5-2,x=Math.floor(n/5)-2;if(x>=0)x++;return P('已给纵轴交点。在 y = x'+pm(b)+' 的图像上标出横坐标为 '+x+' 的另一个点。',x,x+b,'斜率为 1，横向和纵向的有向变化相同。','从 '+pt(0,b)+' 出发，横向改变量为 '+x+'，纵坐标变为 '+(x+b)+'。',[[0,b]]);}),
          S('看图写斜截式',function(n,h){var b=n%5-2,m=n%2+1;return C('读蓝线的斜率和纵截距，选出它的方程。','y = '+line(m,b,true),['y = '+line(m+1,b,true),'y = '+line(m,b+1,true)],'读 x = 0 与 x = 1 的纵坐标。','截距为 '+b+'，向右一格上升 '+m+' 格，所以 y = '+line(m,b,true)+'。',graph(h,[[[-1,b-m],[2,b+2*m]]],-2,3,-5,6));}),
          S('由任意两点写直线',function(n){return C('过 '+pt(1,n+2)+'、'+pt(2,n+4)+' 的直线是哪一条？','y = 2x + '+n,['y = 2x + '+(n+2),'y = x + '+n],'先用坐标差求斜率，再代入一个点。','向右 1，向上 2，m = 2。代入第一点有 '+(n+2)+' = 2 + b，因此 b = '+n+'。');})
        ]),
      L('点斜式与一般式','converting_between_point_slope_and_slope_intercept graph-from-standard-form-equation converting_between_slope_intercept_and_standard_form slope-from-an-equation-in-standard-form writing-the-equation-of-a-line-in-any-form',
        '点斜式保留斜率与已知点。一般式把变量项放在同一边，通过移项和除法也能还原为斜截式。',
        'y − y₀ = m(x − x₀)；Ax + By = C 时 m = −A/B（B ≠ 0）','把 y − 4 = 2(x − 1) 化成一般式',
        '展开得 y − 4 = 2x − 2。|同时加 4，得 y = 2x + 2。|把 x 项移到左边，得 −2x + y = 2。','由一般式化斜截式时，常数项也要除以 y 的系数。',[
          S('点斜式展开',function(n){return C('把 y − '+n+' = 2(x − 3) 改写成 y = mx + b。','y = 2x'+pm(n-6),['y = x'+pm(n-3),'y = −2x'+pm(n+6)],'括号内的 −3 也需乘 2。','展开得到 2x − 6，再把 '+n+' 加到右侧，截距为 '+(n-6)+'。');}),
          S('一般式作图定位',function(n){var x=n%5-2,b=Math.floor(n/5)-2;return P('在 2x + y = '+b+' 上标出横坐标为 '+x+' 的点。',x,b-2*x,'先把 2x 移到右边。','将 2x 从两边减去，得 y = '+b+' − 2x；代入后 y = '+(b-2*x)+'。');}),
          S('一般式与斜截式互换',function(n){return M('两条一般式的等号右端均为 '+2*n+'。请各自配上化简后的斜截式。',[['2x + 2y = '+2*n,'y = −x + '+n],['−4x + 2y = '+2*n,'y = 2x + '+n]],'先移走含 x 的项，再同时除以 2。','第一条的 x 项移到右边后为 −2x，第二条变成 4x；两条的常数都除以 2。');}),
          S('用一般式重建同一直线',function(n){return A('直线 3x + 2y = '+2*n+'。哪些表达式表示同一条直线？',['6x + 4y = '+4*n,'2y = −3x + '+2*n],['3x − 2y = '+2*n,'2y = 3x + '+2*n],'允许两边同乘非零数，移项时要变号。','全式乘 2 或把 3x 移到右边，解集都不变；另外两式改变了斜率。');})
        ]),
      L('BOSS 直线关','','看到直线题先确认给的是方程、点还是图。它们都能提供斜率或截距，再由这两个量联结起来。','一个点和非竖直直线的斜率可确定该直线。','过 (2，5) 且斜率为 3','使用点斜式 y − 5 = 3(x − 2)。|展开得 y = 3x − 1。|令 x = 0，得到纵轴交点 (0，−1)。','横截距还需另令 y = 0。',[1,3,5,8,10,13])
    ]);

  U('algebra-functions','函数及其图像','🗺️','从表格、公式和图像读取函数信息并解释变化。',
    ['映射书阁','函数星图','定义域台','峰谷桥'],[
      ['唯一输出','每个允许的输入恰有一个输出。不同输入可以有相同输出。'],
      ['定义域和值域','定义域收集允许的输入，值域收集能取到的输出。实际问题还可能要求输入为整数或非负数。'],
      ['图像特征','在横轴上方函数值为正，在下方为负。随着 x 向右读，观察函数值的增减。'],
      ['平均变化率','用两端输出的差除以输入的差。它等于连结端点的割线斜率。']
    ],[
      L('函数值与输入输出','functions_1 evaluate-functions-from-their-graph functions_2 functions_matching_inputs_outputs match-inputs-to-outputs-from-a-graph',
        'f(x) 是输入 x 对应的输出。公式给出计算规则，图像中输出就是相同横坐标处的纵坐标。',
        '点 (a，b) 在函数图像上 ⇔ f(a) = b','用表格读 f(2) 与 f(x) = 5','若表中 2 对应 5，则 f(2) = 5。|反过来找 f(x) = 5，要检查输出列所有的 5。|若 3 也对应 5，则 x = 2 或 x = 3。','反查输出时，可能有多个符合条件的输入。',[
          S('由函数式求值',function(n){return N('f(x) = 2x − '+n+'，求 f(3)。',6-n,'把括号里的 3 作为输入。','代入得 f(3) = 2 × 3 − '+n+' = '+(6-n)+'。');}),
          S('在图上读函数值',function(n,h){var k=n%4,a=Math.floor(n/4)-2;return N('沿 x = '+k+' 找到蓝色折线，读出 f('+k+')。',k+a,'从相应的横坐标竖直找到蓝线。','该点横坐标为 '+k+'、纵坐标为 '+(k+a)+'，后一数就是函数值。',graph(h,[[[0,a],[3,a+3],[4,a+2]]],0,5,-2,7));}),
          S('在表中反查输入',function(n){return A('根据表格找出所有满足 f(x) = '+n+' 的输入。',[1,3],[2,4],'同时检查输出列的每一行。','输出为 '+n+' 的是第一行与第三行，对应的输入是 1 和 3。',table(['x','f(x)'],[[1,n],[2,n+1],[3,n],[4,n-1]]));}),
          S('用图像配对输入输出',function(n,h){var a=n%5-2,b=Math.floor(n/5)-1;return M('这条折线在最后一段的终点横坐标为 3；只从图上读取 x = 0、1、2 处的输出。',[['x = 0',a],['x = 1',a+2],['x = 2',a+3]],'在每个指定的 x 处向上或向下找到蓝线。','三处蓝线纵坐标分别是 '+a+'、'+(a+2)+'、'+(a+3)+'。',graph(h,[[[0,a],[1,a+2],[2,a+3],[3,b-2]]],0,4,-4,6));})
        ]),
      L('由方程和情境读函数','functions-from-equations function-notation-in-context',
        '当方程能把每个 x 对应的 y 唯一确定时，可把 y 写成 f(x)。在实际问题中还要说清函数的输入、输出和单位。',
        'y = f(x)','每天制作 3 张班牌，已有 5 张','用 t 表示从今天起制作的天数。|总张数记作 f(t) = 5 + 3t。|f(4) = 17 表示 4 天后共 17 张。','f(4) 是函数值，不是 f 与 4 的乘积。',[
          S('解出函数规则',function(n){return C('由 2y + 4x = '+2*n+'，选择表示 y 的函数式。','y = −2x + '+n,['y = −4x + '+n,'y = 2x + '+n],'把 x 项移到右边，再除以 2。','2y = −4x + '+2*n+'，所有项除以 2，得 y = −2x + '+n+'。');}),
          S('解释实际函数符号',function(n){return M('t 表示开门后的分钟数，v(t) 表示入馆人数。已知 v('+n+') = '+(n+12)+'。配对符号与含义。',[['t = '+n,'开门后经过的分钟数'],['v('+n+') = '+(n+12),'指定时刻的累计入馆人数']],'括号里是输入，等号右侧是输出。','开门 '+n+' 分钟时，已累计入馆 '+(n+12)+' 人。');})
        ]),
      L('定义域与值域','domain_and_range_0.5 domain-of-algebraic-functions interpreting-domain',
        '定义域先受算式限制，再受情境限制。值域要从允许的输入出发，收集所有得到的输出。',
        '分母 ≠ 0；实数范围内平方根的被开方数 ≥ 0','确定 √(x − 2) 的定义域',
        '平方根要有实数值，须 x − 2 ≥ 0。|两边加 2，得 x ≥ 2。|边界 x = 2 时平方根为 0，可以取。','整数件数不能因为公式可代入小数就取小数。',[
          S('分别读定义域和值域',function(n){return M('表中给出从 x = '+n+' 起的三个输入及其输出。给两组数分别配上定义域和值域。',[[n+'、'+(n+1)+'、'+(n+2),'定义域'],['0、1','值域']],'输入在 x 列，输出在 f(x) 列。','定义域有三个输入；输出 0 虽出现两次，值域只记录一次。',table(['x','f(x)'],[[n,0],[n+1,1],[n+2,0]]));}),
          S('分母的限制',function(n){return C('函数 f(x) = 5 ÷ (x − '+n+') 的实数定义域是什么？','x ≠ '+n,['x > '+n,'x ≥ '+n],'分母可以是负数，但不能是零。','x = '+n+' 会使分母为零；其余所有实数均可代入。');}),
          S('从情境判断可用输入',function(n){return A('最多能借 '+n+' 本书，b 是所借本数。哪些 b 在这个借书模型的定义域中？',[0,n],[-1,n+1],'本数是整数，且上下界都要满足。','可以一本也不借，最多借 '+n+' 本，因此非负整数 0 和 '+n+' 允许。');})
        ]),
      L('识别函数与极值','recog-func-2 recognizing_functions recognize-maxima-and-minima recognize-absolute-maxima-and-minima',
        '平面图形若有一条竖线与之交于两个点，就不能作为 y 关于 x 的函数图像。对函数图像，局部峰谷只比较附近，全局最值要比较整个定义域。',
        '竖线检验：同一个 x 至多对应一个 y','折线依次经过 (0，0)、(1，3)、(2，1)、(3，5)','每个横坐标只有一个纵坐标。|x = 1 附近是峰，函数值为 3。|全图最高处在 x = 3，最大值是 5。','局部最高处不一定是全图最高处。',[
          S('数据是否表示函数',function(n){return M('比较两种输入输出关系，重点看输入 '+n+' 的输出能否唯一确定。',[['同一输入 '+n+' 分别输出 1 和 2','不能确定一个函数'],['输入 '+n+' 和 '+(n+1)+' 均输出 2','可以确定一个函数']],'只检查单个输入是否被指定了两个不同输出。','第一种无法唯一确定输出；第二种允许不同输入共享一个输出。');}),
          S('用竖线检验图形',function(n){return C('在 x = '+n+' 处一条竖线与曲线相交于 y = 1 和 y = 2。曲线是 y 关于 x 的函数图像吗？','不是，因为同一输入有两个输出',['是，因为每个输出都不同','是，因为有有限个交点'],'让 x 固定，数这个 x 有几个对应的 y。','该竖线的两个交点具有同一横坐标 '+n+'，却有不同纵坐标，违反唯一输出。');}),
          S('读出局部峰和全局峰',function(n,h){var a=n%5-2,b=Math.floor(n/5)-1;return M('给蓝线的内点局部最大值和全局最大值配对。',[['内点处的局部最大值',a+3],['全局最大值',a+4]],'先找两侧都比它低的内点，再比较全图高度。','x = 1 处出现内点峰值 '+(a+3)+'；全图最高端点的纵坐标为 '+(a+4)+'。',graph(h,[[[0,a+b-2],[1,a+3],[2,a],[3,a+4]]],0,4,-5,7));})
        ]),
      L('正负、单调与变化率','positive_and_negative_parts_of_functions increasing-decreasing-intervals-of-functions interpret-features-func-2 avg-rate-of-change-graphs-tables avg-rate-of-change average-rate-of-change-word-problems',
        '正负看图像在横轴的哪边，增减看向右走时高度如何改变。平均变化率则量化一段区间两端的高差相对横向距离的大小。',
        '平均变化率 = [f(b) − f(a)] ÷ (b − a)','存水量 2 小时从 12 升降到 6 升','变化量为 6 − 12 = −6 升。|时间增加 2 小时。|平均变化率为 −3 升/小时，表示水量平均每小时减少 3 升。','函数值为正时也可能正在下降。',[
          S('区分正值与递减',function(n){return A('在 '+n+' ≤ x ≤ '+(n+2)+' 上，f(x) = '+(n+5)+' − x。哪些说法正确？',['函数值都是正数','函数值一直减小'],['函数值都是负数','函数值一直增大'],'分别比较 f(x) 与 0，以及区间两端的函数值。','函数值由 5 减到 3，全段在 0 上方，斜率 −1 表示下降。');}),
          S('解释图像的折点',function(n,h){var a=n%5-2,drop=Math.floor(n/5)+1;return M('图中的 x 表示时间，y 表示位移。按折线的各段配对。',[['0 到 1','位移增加'],['1 到 2','位移不变'],['2 到 3','位移减小']],'沿横轴从左向右读各段高度。','第一段升高，第二段水平，第三段降低；所以三段分别对应增加、不变和减小。',graph(h,[[[0,a],[1,a+3],[2,a+3],[3,a+3-drop]]],0,4,-4,6));}),
          S('从表求平均变化率',function(n){return N('求表中 x 从 2 变到 5 的平均变化率。',n,'用两行的输出之差除以输入之差。','输出差为 '+(3*n+4)+' − 4 = '+3*n+'，输入差为 3，所以平均变化率为 '+n+'。',table(['x','f(x)'],[[2,4],[5,3*n+4]]));}),
          S('应用中的平均变化率',function(n){return N('保温杯的水温 T(t) = '+(80-n)+' − 2t（摄氏度），t 为分钟，0 ≤ t ≤ 10。求 t = 2 到 t = 7 的平均温度变化率（摄氏度/分钟）。',-2,'先用两个时刻的温度相减，再除以间隔。','T(7) − T(2) = −14 + 4 = −10，时间增加 5 分钟，因此平均变化率为 −2。');})
        ]),
      L('BOSS 函数图册','','先分清问题问的是输入、输出还是变化量。把表、式、图中相同的输入对齐，就能比较不同的信息。','f(b) − f(a) 是输出差；再除以 b − a 得平均变化率。','从 f(2) = 7、f(5) = 1 分析变化','两次输入相差 5 − 2 = 3。|输出变化是 1 − 7 = −6。|平均变化率是 −2，两端值都为正。','只凭两个端点，不能断定中间每一处都在下降。',[0,3,5,7,10,14])
    ]);

  U('linear-word-problems','一次函数应用','🚲','从实际数据提取初始量和变化率，比较不同方案。',
    ['行程驿岭','模型星站','起步亭','方案台'],[
      ['辨认两种量','横轴或表首列通常记录输入。输出列的数量有自己的单位。'],
      ['初始量','x = 0 的函数值是初始量。若表格没有这一行，可用变化率推回去。'],
      ['比较特征','两种方案的起步量和变化率要分开比较。先把单位统一再计算。'],
      ['写式与作图','先确定 y = kx + b，再找两个点。实际情境决定取连续线段还是若干离散点。']
    ],[
      L('读表格与图像','interpreting-tables interpreting-linear-graphs interpreting-features-of-linear-functions',
        '图表中的一行或一个点记录同一时刻的两种量。斜率和纵截距分别描述变化速度和初始量。',
        'y = kx + b，b = y(0)','记录借阅箱中的书量','0 天有 8 本，2 天有 14 本。|每过一天平均增加 (14 − 8) ÷ 2 = 3 本。|若按固定速度增加，第 4 天有 20 本。','负的变化率表示减少，书的本数仍不能取负。',[
          S('按表读单位变化量',function(n){return N('按固定速度积累废纸。表中 t 的单位是天，m 的单位是千克。每天增加多少千克？',n,'两行相隔 2 天。','质量增加 '+2*n+' 千克，除以 2 天，每天增加 '+n+' 千克。',table(['t','m'],[[0,5],[2,2*n+5]]));}),
          S('从实际图像读初值',function(n,h){var a=n%5,b=Math.floor(n/5)-1;return M('蓝线记录水量（升）随时间（分钟）的变化。把开始时和第 2 分钟与图上的水量配对。',[['开始时',a],['第 2 分钟',a+2]],'开始时取 x = 0，另一个时刻取 x = 2。','两处纵坐标是 '+a+' 和 '+(a+2)+'，单位是升。',graph(h,[[[0,a],[3,a+3],[4,a+3+b]]],0,5,0,9));}),
          S('说明斜率与截距',function(n){return M('共享单车优惠券余额为 '+n+' − 2t 元，t 表示已兑换的次数，在余额足够时使用。解释式中的量。',[[String(n),'初始余额（元）'],['−2','每次兑换的余额变化（元）']],'先取 t = 0，再考虑 t 每增加 1。','初始余额是 '+n+' 元；每增加一次兑换，余额减少 2 元。');})
        ]),
      L('比较方案','comparing-features-of-functions-0-5 comparing-features-of-functions-1',
        '比较两个方案可先分别求初始量、单位变化量。若要比较某一输入的输出，则两种方案都要代入同一个输入。',
        'y₁ − y₂ = (k₁ − k₂)x + (b₁ − b₂)','比较两种打印方案','甲为 2x + 5 元，乙为 3x + 2 元。|甲起步价高 3 元，每份便宜 1 元。|打印 4 份时，甲付 13 元，乙付 14 元。','起步价高的方案，在用量大时也可能更便宜。',[
          S('跨表和式比特征',function(n){return M('甲费用为 2x + '+(n+3)+' 元，乙的费用见表。哪个方案具有各项特征？',[['固定费用较高','甲'],['每份增加较多','乙']],'用 x = 0 一行看乙的固定费用，用差值看单价。','甲起步 '+(n+3)+' 元，每份 2 元；乙起步 '+n+' 元，每份 3 元。',table(['x','费用'],[[0,n],[2,n+6]]));}),
          S('比较同一用量的花费',function(n){return C('甲费用为 2x + '+n+' 元，乙费用为 3x 元。做 '+(n+2)+' 份，哪个更便宜？','甲便宜 2 元',['乙便宜 2 元','两者一样贵'],'用同一个份数代入两个费用式。','乙减甲等于 x − '+n+'，代入 x = '+(n+2)+' 得 2，所以甲少付 2 元。');})
        ]),
      L('建立模型并作图','graphing-linear-functions-word-problems constructing-linear-functions-word-problems constructing-and-interpreting-linear-functions',
        '先明确输入与输出，再把单位变化量和初始量放进函数式。计数只能在相应的整数输入处打点。',
        '输出 = 初始量 + 每单位变化量 × 输入','书角每天增加 2 本书','开始有 6 本，令 x 为经过的整天数。|y = 6 + 2x。|第 1 天末 y = 8，作点 (1，8)。','用 0 天表示开始，不要从第 1 天开始计算初值。',[
          S('标出实际模型的点',function(n){var b=n%3,x=Math.floor(n/3)%4+1;return P('队员本来有 '+b+' 张贴纸，每完成一项任务得 1 张。标出完成 '+x+' 项任务时的点（横轴为任务数）。',x,b+x,'把原有张数和任务奖励加起来。','完成 '+x+' 项就增加 '+x+' 张，总数 '+(b+x)+' 张，标为 '+pt(x,b+x)+'。');}),
          S('逆推一次函数的初值',function(n){return C('读书活动每周固定新增 3 人。第 2 周末登记 '+(n+6)+' 人。若 x 是自启动起经过的整周数，写出人数 y。','y = 3x + '+n,['y = 3x + '+(n+6),'y = 2x + '+n],'从第 2 周的记录扣去两周增量。','回到第 0 周须减 6 人，初始为 '+n+' 人。每周增 3 人，故 y = 3x + '+n+'。');}),
          S('从模型反求时间',function(n){return N('阅读打卡还剩 '+(n+6)+' 页，每天读 2 页。若完成 3 天，剩多少页？',n,'剩余页数随天数减少。','3 天共读 6 页，用起始的 '+(n+6)+' 页减去 6 页，剩 '+n+' 页。');})
        ]),
      L('BOSS 方案关','','先建立相同单位下的模型，再比较同一用量。交点的横坐标表示两方案输出相等的输入。','比较 y₁ 与 y₂ 可计算 y₁ − y₂。','比较 4 + 2x 与 3x','相等时 4 + 2x = 3x。|解得 x = 4，两方案此时都是 12 元。|若 x = 5，则两方案为 14 元、15 元。','方案对应的使用范围也要一起比较。',[0,1,3,4,5,6])
    ]);

  U('sequences','等差与等比数列','🔢','发现递推规律，在递推式和通项公式之间转换。',
    ['数列云阶','通项星链','公差台','公比亭'],[
      ['等差','相邻两项的后项减前项得到相同的数，这个数叫公差。公差为负时各项递减。'],
      ['等比','相邻两项的后项除以前项得到同一个非零常数，这个数叫公比。负公比会使符号交替。'],
      ['递推','初始项和从前项到后项的规则缺一不可。按顺序代入才能得到后续各项。'],
      ['通项','通项公式可以直接算第 n 项。由第 1 项到第 n 项经过 n − 1 次更新。']
    ],[
      L('等差的公差和通项','arithmetic_sequences_1 arithmetic_sequences_2 recursive-formulas-for-arithmetic-sequences explicit-formulas-for-arithmetic-sequences explicit-and-recursive-formulas-of-arithmetic-sequences',
        '等差数列每前进一项都加相同的公差。通项把多次加公差改写成一次乘法。','aₙ = a₁ + (n − 1)d','求 7、4、1、… 的第 5 项','公差是 4 − 7 = −3。|从第 1 项到第 5 项要加 4 次公差。|a₅ = 7 + 4 × (−3) = −5。','公差用后项减前项，方向不能颠倒。',[
          S('找公差并续写',function(n){return N('等差数列依次为 '+n+'、'+(n-3)+'、'+(n-6)+'、…，第四项是多少？',n-9,'连续两项的差相同。','公差为 −3，第四项为 '+(n-6)+' − 3 = '+(n-9)+'。');}),
          S('排好给定项下标',function(n){return R('数列首项为 '+n+'，公差为 −2。按 a₁ 到 a₄ 排列。',[n,n-2,n-4,n-6],'从首项开始，每次在前一项上减 2。','第 1 项是 '+n+'，随后三项每次减 2，得到 '+(n-2)+'、'+(n-4)+'、'+(n-6)+'。');}),
          S('由递推选通项',function(n){return C('a₁ = '+n+'，aₖ₊₁ = aₖ + 4。哪个是 aₖ 的通项？',n+' + 4(k − 1)',[n+' + 4k',n+' + k − 1'],'取 k = 1 和 k = 2 检查。','起点是 '+n+'，从第 1 项前进 k − 1 次，每次加 4。');}),
          S('由通项找递推条件',function(n){return M('对 aₖ = '+n+' − 3(k − 1)，将递推所需的两个量与数值配对。',[['首项',n],['公差',-3]],'先取 k = 1，再算相邻两项之差。','k = 1 时括号为零，首项为 '+n+'；k 增 1 时，通项减少 3。');})
        ]),
      L('等比的公比和通项','geometric_sequences_1 extend-geometric-sequences-negatives-fractions geometric_sequences_2 recursive-formulas-for-geometric-sequences sequences-as-functions explicit-and-recursive-formulas-of-geometric-sequences',
        '等比数列每次都乘同一个数。若公比在 0 与 1 之间，正项逐步缩小，负公比则让相邻项符号相反。',
        'aₙ = a₁q<sup>n − 1</sup>','求 8、−4、2、… 的第 4 项','公比为 −4 ÷ 8 = −1/2。|每项乘公比得到下一项。|2 × (−1/2) = −1，所以第四项为 −1。','公比用除法求，不用后项减前项。',[
          S('从相邻项求公比',function(n){return F('正项等比数列前两项为 '+2*n+'、'+n+'，求公比。',1,2,'用第二项除以第一项。','公比为 '+n+'/'+2*n+'，分子分母同除以 '+n+'，得最简分数 1/2。');}),
          S('续写负分数公比的数列',function(n){return N('等比数列前两项为 '+8*n+'、−'+4*n+'，求第四项。',-n,'先求公比，再重复乘两次。','公比为 −1/2。第三项为 '+2*n+'，第四项为 −'+n+'。');}),
          S('把等比数列看成函数',function(n){return M('令 f(k) 为首项 '+n+'、公比 2 的等比数列的第 k 项。匹配输入与输出。',[['k = 1',n],['k = 2',2*n],['k = 3',4*n]],'第 k 项只乘 k − 1 次公比。','首项为 '+n+'，乘一次 2 得 '+2*n+'，乘两次 2 得 '+4*n+'。');}),
          S('从递推式选通项',function(n){return C('b₁ = '+n+'，bₖ₊₁ = 3bₖ，选择 bₖ。',n+' × 3^(k − 1)',[n+' × 3^k',n+' + 3(k − 1)'],'第一项没有乘过公比。','从 b₁ 到 bₖ 乘了 k − 1 次 3，因此 bₖ = '+n+' × 3^(k − 1)。');})
        ]),
      L('递推与通项互检','recursive_explicit evaluating-sequences-in-recursive-form',
        '递推规则按编号逐项计算，通项可以跳到指定编号。检验两种写法是否一致，要核对初始项和递推规则。',
        'a₁ 与 aₖ₊₁ 对 aₖ 的规则共同决定整个数列。','计算 a₁ = 2、aₖ₊₁ = 2aₖ + 1 的前三项','a₁ 已给为 2。|a₂ = 2 × 2 + 1 = 5。|a₃ = 2 × 5 + 1 = 11。','既有乘法又有加法的递推一般不能直接套等比通项公式。',[
          S('按递推式逐项算',function(n){return N('a₁ = '+n+'，aₖ₊₁ = 2aₖ − 1，求 a₃。',4*n-3,'先算 a₂，再用 a₂ 算 a₃。','a₂ = '+(2*n-1)+'，a₃ = 2 × '+(2*n-1)+' − 1 = '+(4*n-3)+'。');}),
          S('辨认对应的递推公式',function(n){return C('若 aₖ = '+n+' + 2(k − 1)，选出完整递推。','a₁ = '+n+'，aₖ₊₁ = aₖ + 2',['a₁ = '+(n+2)+'，aₖ₊₁ = aₖ + 2','a₁ = '+n+'，aₖ₊₁ = 2aₖ'],'初值和更新规则需要分别检验。','取 k = 1 得 '+n+'，下标每增加 1，通项增加 2。');})
        ]),
      L('BOSS 通项关','','先判断相邻项是差固定还是比固定。求远处项可以用通项，求近处项也可直接递推。','等差：加 (n − 1)d；等比：乘 q<sup>n − 1</sup>。','比较首项 2、公差或公比均为 3 的两种数列','等差数列每次加 3，前三项是 2、5、8。|等比数列每次乘 3，前三项是 2、6、18。|两者都有两次更新，但运算不同。','从首项算到第三项，只更新两次。',[0,2,3,5,6,8])
    ]);

  U('systems-of-linear-equations','二元一次方程组','🔀','理解公共解，用代入、加减和图像求解方程组。',
    ['联立双峰','交会星门','消元阁','交点台'],[
      ['公共解','一个坐标对必须同时满足两条方程。直线图像的公共点恰对应方程组的解。'],
      ['代入消元','把一个未知数写成另一个未知数的式子，代入其余方程。最后回代补齐两个量。'],
      ['加减消元','先把同一未知数的系数变成相同或相反的数。两式相减或相加即可消去它。'],
      ['直线位置','相交时一个解，平行且不重合时无解。两条直线重合时有无数个解。']
    ],[
      L('检验解与读交点','verifying-solutions-to-systems-of-equations graphing_systems_of_equations',
        '方程组要求所有等式同时成立。画出两条直线后，只有交点的坐标同时属于两条直线。',
        '公共解 ⇔ 两条对应直线的公共点','检验 (2，3) 是否解 x + y = 5、y − x = 1','代入第一式，2 + 3 = 5。|代入第二式，3 − 2 = 1。|两式均成立，因此它是公共解。','只满足第一条等式还不够。',[
          S('多选公共解的判断',function(n){return A('方程组为 x + y = '+(n+4)+'、y = x − '+(n-2)+'。仅检验候选点 '+pt(n+1,3)+'，哪些结论正确？',['满足第一条','不满足第二条'],['是公共解','不满足第一条'],'把候选的两个坐标分别代入两条等式。','坐标和为 '+(n+4)+'；第二式右边为 3，也等于纵坐标。');}),
          S('读两直线的交点',function(n,h){var x=n%5-2,y=Math.floor(n/5)-2;return C('图中两直线的交点是方程组的解。读出坐标。',pt(x,y),[pt(x+1,y),pt(x,y+1)],'从相交位置同时读横纵坐标。','蓝线和粉线在横坐标 '+x+'、纵坐标 '+y+' 处相交，两条等式在那里同时成立。',graph(h,[[[x-2,y-2],[x+2,y+2]],[[x-2,y+2],[x+2,y-2]]],-5,5,-5,5));})
        ]),
      L('消元方法与式子结构','systems_of_equations_with_elimination_0.5 systems_of_equations_with_elimination understanding-solution-methods-to-systems-of-equations systems_of_equations_with_substitution structure-in-expressions-1',
        '消元把两种未知量的关系改成只含一个未知量的方程。若两式都出现同一个组合，也可把该组合看成整体。',
        'a + b = c、a − b = d ⇒ 2a = c + d','解 x + y = 9、x − y = 3','两式相加，y 项抵消，得 2x = 12。|除以 2 得 x = 6。|代入第一式，y = 3。','两式相加消元后，仍需回代原方程求另一未知数。',[
          S('同系数相减消元',function(n){return T('拼出解 x + y = '+(n+5)+'、2x + y = '+(2*n+5)+' 的步骤。',['第二式减第一式，得 x = '+n,'代回第一式，得 y = 5'],['两式相加后 y 项抵消'],'两条式子的 y 系数相同。','相减去掉 y，右边相减得 '+n+'，代回则有 y = '+(n+5)+' − '+n+' = 5。');}),
          S('乘倍数再消元',function(n){return N('解 x + y = '+(n+2)+'、3x + 2y = '+(3*n+4)+'，求 x。',n,'把第一式的两边乘 2。','第一式乘 2 得 2x + 2y = '+(2*n+4)+'，第二式减去它，得 x = '+n+'。');}),
          S('用代入法求指定坐标',function(n){return N('方程组 y = 2x + 1、x + y = '+(3*n+1)+' 中，y 是多少？',2*n+1,'把 2x + 1 代入和式，再回代。','x + (2x + 1) = '+(3*n+1)+'，解出 x = '+n+'，于是 y = '+(2*n+1)+'。');}),
          S('把组合视为整体',function(n){return C('已知 2x + y = '+n+'。不用单独求 x、y，3(2x + y) − 2 等于多少？',3*n-2,[3*n+2,n-2],'把整个括号替换为已知数。','括号的值就是 '+n+'，乘 3 再减 2 得 '+(3*n-2)+'。');})
        ]),
      L('解的个数与特殊方程组','graphical-solutions-to-systems constructing-consistent-and-inconsistent-system systems_of_equations',
        '公共解的数目由两条直线的位置决定。整理后若两条线有相同斜率，需要进一步比较截距。',
        '同斜率、不同截距 ⇒ 无解；同斜率、同截距 ⇒ 无数解','比较 x + y = 4 与 2x + 2y = 10','第二式两边除以 2，得 x + y = 5。|两式要求同一和等于不同的数，不能同时成立。|两条线平行，方程组无解。','一个方程是另一个的非零倍数时，两条线重合。',[
          S('匹配直线位置与解',function(n){return M('第一条线是 y = 2x + '+n+'，逐一与下列第二条线联立。',[['y = 2x + '+(n+1),'无解'],['2y = 4x + '+2*n,'无数解'],['y = x + '+n,'一个解']],'先把每条第二式都整理为 y = mx + b。','依次得到平行、重合、不同斜率相交三种关系。');}),
          S('补出一个无解方程组',function(n){return C('第一式为 x + y = '+n+'。加入哪一个第二式会使方程组无解？','2x + 2y = '+(2*n+2),['2x + 2y = '+2*n,'2x + y = '+2*n],'让未知数的系数成同一比例，但常数不成该比例。','正确的第二式除以 2 后要求 x + y = '+(n+1)+'，与第一式矛盾。');})
        ]),
      L('年龄与数量应用','age_word_problems understanding-systems-of-equations-word-problems systems-of-equations-word-problems-capstone',
        '选择两个独立的未知量，再从题意找两条独立的等量关系。求得公共解后，按题意检查量的单位和取值范围。',
        '总数方程与总价方程组成一个方程组。','买两种文具共 8 件，花 19 元','设 2 元和 3 元文具分别为 x、y 件。|列 x + y = 8、2x + 3y = 19。|第二式减第一式的 2 倍得 y = 3，随后 x = 5。','两个方程里 x 和 y 的含义必须一致。',[
          S('由同一时刻的年龄和差求解',function(n){return N('姐姐比弟弟大 4 岁，两人今年年龄和为 '+(2*n+4)+' 岁。弟弟今年几岁？',n,'若弟弟 x 岁，姐姐就是 x + 4 岁。','年龄和给出 x + (x + 4) = '+(2*n+4)+'，所以 x = '+n+'。');}),
          S('总量与总价配对',function(n){return M('买 2 元笔和 3 元本子共 '+(n+3)+' 件，花 '+(2*n+9)+' 元。设笔 x 支、本子 y 本，配对两条方程。',[['x + y = '+(n+3),'件数关系'],['2x + 3y = '+(2*n+9),'总价关系']],'含单价的那一条计算的是钱。','只加 x 和 y 得件数；分别乘对应单价后再相加得总价。');}),
          S('用消元算票数',function(n){return N('游园会成人票 4 元，学生票 2 元。共售 '+(n+4)+' 张，收入 '+(4*n+8)+' 元。成人票多少张？',n,'用“每张都按学生票”的收入做对照。','若全是学生票，收入 '+2*(n+4)+' 元。实收多 '+2*n+' 元，每张成人票比学生票多 2 元，得 '+n+' 张。');})
        ]),
      L('BOSS 双线关','','先找最省力的消元入口，两个未知数都求出后再检验。若某步同时消掉两个未知数，要检查剩下的等式成立与否。','公共解须满足原组中的每一式。','解 y = x + 2 与 2x + y = 11','把 x + 2 代入第二式。|3x + 2 = 11 得 x = 3。|y = 5，代回两式均成立。','消元只直接得到一个量，答案仍需写成一对坐标。',[0,1,2,4,6,9])
    ]);

  function halfPlane(h, a, above, closed) {
    var boundary = [[-3,a-3],[3,a+3]];
    var edge = above ? 8 : -6;
    var polygons = [boundary[0], boundary[1], [3,edge], [-3,edge]];
    var fill = '<polygon fill="#bfdbfe" points="' + polygons.map(function(p) {
      return (31 + 182*(p[0]+3)/6).toFixed(2) + ',' + (119 - 94*(p[1]+6)/14).toFixed(2);
    }).join(' ') + '"/>';
    var visual = graph(h,[boundary],-3,3,-6,8);
    visual = visual.replace('<g font-size',fill + '<g font-size');
    return closed ? visual : visual.replace('<polyline','<polyline stroke-dasharray="5 4"');
  }

  U('two-variable-linear-inequalities','二元一次不等式','🌓','用半平面和交集表示二元一次不等式组的解。',
    ['半平云疆','约束星界','虚实门','阴影台'],[
      ['边界直线','把不等号暂写成等号就得到边界。含等号画实线，严格不等号画虚线。'],
      ['选侧','整理成 y 与一个式子的比较后，可判断上方还是下方。也可代入一个不在边界上的点检验。'],
      ['求交集','不等式组要同时成立。将多个半平面叠加，只保留共同部分。'],
      ['实际限制','件数、人数通常是非负整数。把这些限制与预算、容量等限制合在一起。']
    ],[
      L('检验坐标与公共解','checking-solutions-to-two-var-inequalities graphically-check-solutions-to-inequalities checking-solutions-to-systems-of-inequalities',
        '代数上检查坐标是否使不等式成立，图上则检查它是否在阴影中。若是方程组式的多个条件，要对同一个点逐条核实。',
        '解集 = 同时满足全部限制的点','检验 (2，3) 是否满足 x ≥ 1、x + y < 5','横坐标 2 满足 x ≥ 1。|代入第二式得 2 + 3 = 5。|严格小于号排除了等于 5 的点，所以它不是公共解。','有一条不满足就要排除。',[
          S('代入检验二元不等式',function(n){return A('哪些点满足 x + y ≥ '+n+'？',[pt(n,0),pt(n,1)],[pt(n-1,0),pt(n-1,-1)],'相加后等于下界的点也符合。','这四类点的坐标和分别为 '+n+'、'+(n+1)+'、'+(n-1)+'、'+(n-2)+'，只有前两类达到下界。');}),
          S('读图判断点的归属',function(n,h){var a=n%4,x=Math.floor(n/4)%5-2,b=n%2===0;return C('蓝色区域是解集。检查横坐标为 '+x+' 的三个点，哪个在蓝色区域内？',pt(x,x+a+1),[pt(x,x+a),pt(x,x+a-1)],'折到指定横坐标，留意虚线边界。','虚线高度为 '+(x+a)+'，蓝色在上方且不含虚线，只有纵坐标 '+(x+a+1)+' 的点符合。',halfPlane(h,a,true,false));}),
          S('同时检验两条约束',function(n){return M('对不等式组 x ≥ '+n+'、y > 0，把三个点与检验结果配对。',[[pt(n,1),'两条都满足'],[pt(n,0),'只满足第一条'],[pt(n-1,1),'只满足第二条']],'分别检查横坐标与纵坐标。','下界 x = '+n+' 可取，边界 y = 0 不可取，x = '+(n-1)+' 低于横坐标下界。');})
        ]),
      L('画边界与确定区域','graphing_inequalities_2 graphs_of_inequalities graphing_systems_of_inequalities_2',
        '边界由等式确定，而不等号决定实虚与取哪侧。画组的解集时，先画各个边界，再取所有阴影的重合处。',
        'y > mx + b 的解集在虚线 y = mx + b 上方。','画 y ≤ x + 2 与 y ≥ 0 的公共部分','画两条实线 y = x + 2 和 y = 0。|取斜线下方及横轴上方。|两块重合处连同相应边界即是解集。','每条边界的实虚由该条不等式决定。',[
          S('定位不等式边界上的点',function(n){var x=n%5-2,b=Math.floor(n/5)-2;return P('画 y > x'+pm(b)+' 前，在它的虚线边界上标出横坐标为 '+x+' 的点。',x,x+b,'先用等式 y = x'+pm(b)+' 求纵坐标。','代入 x 得 y = '+(x+b)+'。这个点用来定边界，虚线上的点不包含在解集中。');}),
          S('把半平面配上不等式',function(n){return M('以 y = x + '+n+' 为边界，配对条件与图形描述。',[['y ≤ x + '+n,'实线及其下方'],['y < x + '+n,'虚线下方'],['y > x + '+n,'虚线上方']],'先决定虚实，再从 y 的大小选侧。','小于对应同横坐标处的下方，大于对应上方，有等号才包含边界。');}),
          S('识别公共阴影',function(n){return A('下列描述中，哪些在 y ≥ '+n+'、x + y ≤ '+(n+4)+' 的公共区域内？',['横坐标为 1、纵坐标为 '+n+' 的点','横坐标为 2、纵坐标为 '+(n+2)+' 的点'],['横坐标为 0、纵坐标为 '+(n-1)+' 的点','横坐标为 5、纵坐标为 '+n+' 的点'],'应位于水平线之上与斜线之下的重叠处，含边界。','前两个点的高度不低于 '+n+'，坐标和不超过 '+(n+4)+'；后两个分别越过水平边界和斜线边界。');})
        ]),
      L('预算、容量与方案比较','modeling-constraints modeling-systems-of-linear-inequalities compare-expressions-with-unknown-variables-word-problems',
        '一个实际方案常同时受多条约束。分别把每条约束翻译成不等式，并把变量的非负性与整数性一起记录。',
        '总价 ≤ 预算；总数 ≥ 最低需求','用 20 元购买 2 元和 3 元的两类卡纸','设两类分别买 x、y 张。|预算写为 2x + 3y ≤ 20。|若至少买 6 张，再加入 x + y ≥ 6，且 x、y 为非负整数。','“至少”给下界，“至多”给上界。',[
          S('识别预算与容量不等式',function(n){return M('买 x 个 2 元徽章和 y 个 3 元挂件，预算 '+3*n+' 元，至少买 '+n+' 件。匹配限制。',[['2x + 3y ≤ '+3*n,'总价限制'],['x + y ≥ '+n,'件数限制']],'首先区分原句里的单位是元还是件。','总价不超过 '+3*n+' 元，件数不能少于 '+n+'，两个条件要同时满足。');}),
          S('比较含未知量的花费',function(n){return C('甲供应商报价 2x + '+n+' 元，乙报价 3x 元。甲严格更便宜的条件是？','x > '+n,['x < '+n,'x ≥ '+n],'把“更便宜”写成左边严格小于右边。','2x + '+n+' < 3x，两边减 2x，得 '+n+' < x。');})
        ]),
      L('BOSS 约束关','','把实际限制转成半平面后，可用候选点代入复核。实线边界上的点也需要符合其余限制。','公共可行域是各个解集的交集。','核对 2x + 3y ≤ 12、x + y ≥ 4 中的 (3，1)','总价为 2 × 3 + 3 × 1 = 9。|件数是 3 + 1 = 4。|两个值分别满足上界和下界，方案可行。','满足总量目标的方案仍可能超支。',[0,1,2,3,5,7])
    ]);

  U('absolute-value-equations-functions','绝对值与分段函数','🪜','理解绝对值图像的变换，按区间选取规则。',
    ['折线仙阶','分段星梯','尖点台','分界阁'],[
      ['距离','|x − h| 是数轴上 x 到 h 的距离。离 h 相同距离的两个输入给出相同距离。'],
      ['顶点','y = a|x − h| + k 的顶点是 (h，k)。a 为正时开口向上，为负时开口向下。'],
      ['伸缩','顶点两侧横向走一格时，函数值与 k 的距离改变 |a|。|a| 越大，折线越陡。'],
      ['分段','每个输入先按区间找到自己的规则。严格不等号对应空心端点，含等号对应实心端点。']
    ],[
      L('平移伸缩与打点','shift-absolute-value-graphs stretch-and-shrink-absolute-value-graphs graphs-of-absolute-value-functions',
        '绝对值折线以到对称轴的距离为基础。水平移动改变绝对值为零的位置，竖直移动改变顶点的纵坐标。',
        'y = a|x − h| + k 的顶点为 (h，k)。','画 y = 2|x − 1| − 3','令 x − 1 = 0，得顶点 (1，−3)。|横坐标离 1 一格时，y = 2 − 3 = −1。|标出 (0，−1) 和 (2，−1)，连成两条射线。','括号里减 h 对应中心在 x = h。',[
          S('绝对值图像平移',function(n){var x=n%5-2,y=Math.floor(n/5)-2;return P('在 y = |x'+pm(-x)+'|'+pm(y)+' 的图像上标出顶点。',x,y,'让绝对值符号内的式子等于零。','x = '+x+' 时绝对值为 0，函数值为 '+y+'，顶点为 '+pt(x,y)+'。');}),
          S('根据纵向伸缩求点高',function(n){return N('函数 f(x) = '+n+'|x − 2| − 3，求 f(4)。',2*n-3,'先求 4 到 2 的距离。','距离为 2，乘 '+n+' 得 '+2*n+'，再减 3 得 '+(2*n-3)+'。');}),
          S('匹配变换与特征',function(n){return M('以 y = |x| 为基准，比较参数 '+n+' 放在不同位置时的图像变化。',[['y = |x| + '+n,'向上平移'],['y = |x − '+n+'|','向右平移'],['y = '+n+'|x|','纵向拉伸']],'一个改输出常数，一个改输入中心，一个改变输出倍数。','加 '+n+' 平移高度；减 '+n+' 改变零距离的位置；乘 '+n+' 使离顶点同样远的地方变得更高。');})
        ]),
      L('分段式与阶梯图','evaluating-piecewise-functions evaluate-step-functions-from-their-graph piecewise-graphs-linear',
        '一个分段函数允许不同区间使用不同规则。边界上的输入要交给含等号的那一段计算。',
        '先用 x 判段，再代入这一段的式子。','停车计费示例：0 < t ≤ 1 收 5 元，1 < t ≤ 2 收 8 元','1 小时符合第一段的闭端点。|收费 5 元。|1.5 小时落在第二段，因此收费 8 元。','看图时，空心端点只说明接近该位置。',[
          S('把临界输入代到正确分支',function(n){return N('当 x < '+n+' 时 f(x) = 2x；当 x ≥ '+n+' 时 f(x) = x + 1。求 f('+n+')。',n+1,'检查第二段的等号。',''+n+' 不小于 '+n+'，使用第二段，得 '+n+' + 1 = '+(n+1)+'。');}),
          S('从阶梯图读实心端点',function(n,h){var b=n%4,a=Math.floor(n/4);return N('读蓝色阶梯图，在台阶分界 x = '+b+' 处函数值是多少？',a+2,'同一横坐标处找实心圆点。','实心点的纵坐标是 '+(a+2)+'；下方空心点不计入。',graph(h,[[[b-2,a],[b,a]],[[b,a+2],[b+2,a+2]]],-2,6,0,8,[[b,a,false],[b,a+2,true],[b-2,a,true],[b+2,a+2,true]]));}),
          S('标出分段直线在边界的点',function(n){var x=n%5-2,b=Math.floor(n/5)-2;return P('x < '+x+' 时 y = 4；x ≥ '+x+' 时 y = x'+pm(b)+'。请标出分界横坐标处图像上真正包含的点。',x,x+b,'比较两个不等号谁含等号。','分界值 '+x+' 属于后一段，代入得 y = '+(x+b)+'；实心点为 '+pt(x,x+b)+'。');})
        ]),
      L('BOSS 分支关','','绝对值图可按距离计算，分段图要按适用范围选式。两种图都可以用边界和特征点检查。','|x − h| 在 x = h 处为 0。','由分段规则写 y = |x − 2|','当 x ≥ 2 时，x − 2 非负，保留 x − 2。|当 x < 2 时，取相反数 2 − x。|x = 2 代入第一段得 0，顶点为 (2，0)。','分段条件写的是输入的范围。',[0,1,2,3,4,5])
    ]);

  U('rational-exponents-and-radicals','有理指数与根式','🌱','掌握指数运算，计算方根并化简根式。',
    ['幂根药谷','指数星核','方根台','根式林'],[
      ['整数指数','同底数幂相乘指数相加，幂的乘方指数相乘。负整数指数表示相应正指数幂的倒数。'],
      ['平方根和立方根','正数的平方根有两个，算术平方根取非负值。实数的立方根只有一个，与原数同号。'],
      ['分数指数','正底数时，分数指数的分母表示开几次方，分子表示再乘几次幂。负分数指数还需取倒数。'],
      ['根式化简','把完全平方因数提到根号外。相加时先化简，再合并被开方数相同的根式。']
    ],[
      L('整数指数与幂运算','exponent_rules powers-of-powers-int-exp properties-of-integer-exponents',
        '整数指数运算来自对相同因子的计数。用商的指数法则延伸到零指数和负指数时，底数必须非零。',
        'a<sup>m</sup>a<sup>n</sup> = a<sup>m+n</sup>；(a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup>','化简 (a²)³ ÷ a⁴（a ≠ 0）','幂的乘方先把指数相乘，得 a⁶。|同底数幂相除，指数 6 − 4 = 2。|所以结果为 a²。','负指数与负底数是两回事。',[
          S('同底数指数相加减',function(n){return M('设 a ≠ 0。a^'+n+' 乘或除以 a³ 后，分别配上结果中的指数。',[['a^'+n+' × a³',n+3],['a^'+n+' ÷ a³',n-3]],'同底数乘法数总因子，除法约去公用因子。','乘积指数为 '+n+' + 3，商的指数为 '+n+' − 3。');}),
          S('幂的乘方指数',function(n){return N('将 (a^'+n+')³ 写成 a 的一个幂，其指数是多少？',3*n,'有三个相同的 a 的幂相乘。','三个指数 '+n+' 相加等于 '+3*n+'。');}),
          S('负指数化倒数',function(n){return F('求 '+n+' 的 −2 次幂，答案写成最简分数。',1,n*n,'先把指数变正，再取倒数。',''+n+' 的平方为 '+n*n+'，负二次幂为其倒数 1/'+n*n+'。');})
        ]),
      L('计算平方根和立方根','square_roots cube_roots roots-of-decimals-and-fractions radicals',
        '算术平方根逆转非负数的平方，立方根逆转整个实数范围内的立方。根号的类型决定答案应怎样检查。',
        '√(a²) = |a|；∛(a³) = a','比较 √9 和 ∛(−8)','3² = 9 且 3 非负，所以 √9 = 3。|只有 −2 的立方是 −8。|因此 ∛(−8) = −2。','求一个数的两个平方根与直接计算 √ 的值不同。',[
          S('平方根与算术平方根',function(n){return A('选出关于 '+n*n+' 的正确说法。',['算术平方根为 '+n,'−'+n+' 是它的一个平方根'],['算术平方根为 −'+n,'只有一个平方根'],'平方根检验平方；算术平方根再要求非负。',''+n+' 与 −'+n+' 的平方均为 '+n*n+'，只有正的 '+n+' 是算术平方根。');}),
          S('计算负数的立方根',function(n){var k=n%11+2;return DOrN(k,'求 ∛(−'+k*k*k+')。','先找立方等于 '+k*k*k+' 的正数，再确定负号。',''+k+'³ = '+k*k*k+'，把底数取负后立方也取负，所以立方根为 −'+k+'。');}),
          S('分数与小数的方根',function(n){var a=n;return M('计算 √('+a*a+'/10000) 和 ∛(−0.008)，配上对应根（小数根写成小数）。',[['√('+a*a+'/10000)',a/100],['∛(−0.008)',-0.2]],'平方根可给分子和分母各开平方；立方根先检查符号。','前式为 '+a+'/100，写成 '+a/100+'；因为 (−0.2)³ = −0.008，后式为 −0.2。');})
        ]),
      L('分数指数及其运算','understanding-fractional-exponents exponents_3 manipulating-fractional-exponents exponents_4 rational-exp-prop-challenge simplify-radicals-and-exponentials',
        '正底数的分数指数可以用根式解释。先算容易的方根，再算分子指定的幂，常能避免大数。',
        'a<sup>m/n</sup> = (ⁿ√a)<sup>m</sup>（a > 0）','计算 27 的 2/3 次幂','分母 3 指示开立方根。|∛27 = 3。|分子 2 指示平方，答案为 9。','指数为负时在正指数结果的基础上取倒数。',[
          S('分数指数转根式',function(n){return M('把 '+n+' 的分数指数幂与根式配对。',[[n+'^(1/2)','√'+n],[n+'^(1/3)','∛'+n],[n+'^(2/3)','(∛'+n+')²']],'分母决定开方次数，分子决定乘方次数。','分母为 2 或 3，分别开平方根或立方根；分子为 2 时再平方。');}),
          S('计算正分数指数',function(n){return N('计算 '+n*n+'^(3/2)。',n*n*n,'先开平方，再求立方。','因为 √'+n*n+' = '+n+'，结果为 '+n+' 的立方，即 '+n*n*n+'。');}),
          S('计算负分数指数',function(n){return F('计算 '+n*n+'^(−1/2)。',1,n,'先求正的 1/2 次幂，再取倒数。','正的 1/2 次幂是 '+n+'，取倒数得 1/'+n+'。');}),
          S('分数指数相乘与化简',function(n){return A('底数 a > 0。哪些式子等于 a^('+n+'/2)？',['(√a)^'+n,'a^(1/2) × a^('+ (n-1) +'/2)'],['a^'+(2*n),'a^(1/2) + a^('+(n-1)+'/2)'],'区分幂的乘方、幂相乘与普通加法。','前两个式子的合成指数都是 '+n+'/2。a = 1 可排除和式，a = 4 可排除指数为 '+2*n+' 的式子。');})
        ]),
      L('根式的化简与四则','simplifying_radicals multiplying_radicals adding_and_subtracting_radicals',
        '乘法可以把非负被开方数合在同一个根号内。加减则先化简，再对同类二次根式合并系数。',
        '√(a²b) = |a|√b（b ≥ 0）；c√b + d√b = (c+d)√b','化简 √12 + √27','12 = 4 × 3，故 √12 = 2√3。|27 = 9 × 3，故 √27 = 3√3。|系数相加得到 5√3。','√a + √b 不能直接写成 √(a + b)。',[
          S('提取完全平方因数',function(n){return C('化简 √'+(3*n*n)+'。',n+'√3',[3*n+'√3',n+'√6'],'把被开方数拆成完全平方数乘 3。',''+3*n*n+' = '+n*n+' × 3，开出因数 '+n+'，根号内剩 3。');}),
          S('根式相乘',function(n){return N('化简 √3 × √'+3*n*n+'，求值。',3*n,'把两个非负被开方数相乘。','根号下的积为 '+9*n*n+' = ('+3*n+')²，算术平方根为 '+3*n+'。');}),
          S('根式加减',function(n){return C('化简 √'+2*n*n+' + 3√2。',(n+3)+'√2',[(n+3)+'√4',n+'√2 + 3'],'先把第一个根式化成若干个 √2。','√'+2*n*n+' = '+n+'√2，加 3√2 后为 '+(n+3)+'√2。');})
        ]),
      L('BOSS 幂根关','','先判断当前式子适合用指数法则还是根式化简。指数法则要注意底数是否满足适用条件。','对正数 a，a<sup>−1/2</sup> = 1/√a。','化简 16 的 −3/4 次幂','16 的四次方根为 2。|2 的三次幂为 8。|指数为负，所以结果是 1/8。','先开方常能显著减小计算量。',[0,2,3,5,7,12])
    ]);

  function DOrN(k, prompt, hint, why) {
    return k <= 6 ? D(prompt + '请把结果标到数轴上。',-k,hint,why) : N(prompt,-k,hint,why);
  }

  U('introduction-to-exponential-functions','指数增长与衰减','🌿','区分固定差与固定倍数，建立并比较指数模型。',
    ['倍增青岭','衰增星轨','增长泉','倍数阁'],[
      ['差与比','一次函数在等长区间增加相同的量，指数函数在等长区间乘相同的因子。比较数据时要先检查输入间隔。'],
      ['指数模型','y = abˣ 中 a 是初始量，b 是每增加一个单位所乘的因子。a 为正且 b 大于 1 时增长。'],
      ['百分率','增长 p 对应因子 1 + p，减少 p 对应 1 − p。反复变化时，每一次都用更新后的基数。'],
      ['读图定式','由 x = 0 处读初始量。再求 x 增加 1 时的输出比，确定底数。']
    ],[
      L('固定差与固定倍数','exponential-vs-linear-growth-warmup exponential-vs-linear-growth understanding-linear-and-exponential-models',
        '同一张表可能看出增长，但增长方式要用相邻记录检验。输入等距时，固定差来自一次函数，固定比来自指数函数。',
        '一次型 y = a + kx；指数型 y = ab<sup>x</sup>','比较 3、6、9 与 3、6、12','两组的输入都是 0、1、2。|第一组每次加 3。|第二组每次乘 2，因此是指数型。','只看到前两个输出相同，不能断定两种模型相同。',[
          S('从等距表区分模型',function(n){return M('两组数据在 t = 0 时均为 '+n+'。观察 t = 1、2 的变化，各配一种模型。',[[n+'、'+(n+2)+'、'+(n+4),'一次模型'],[n+'、'+2*n+'、'+4*n,'指数模型']],'一列差固定，另一列比固定。','第一列相邻差为 2；第二列相邻比为 2，两种规律不同。');}),
          S('从描述选指数模型',function(n){return C('实验种子图案起初有 '+n+' 个格子，每轮变为上一轮的 3 倍。t 轮后的格子数是多少？',n+' × 3^t',[n+' + 3t',3*n+' × t'],'每轮乘的是更新后的总量。','开始有 '+n+' 格，每轮乘 3，t 轮共有 t 个乘数 3。');})
        ]),
      L('增长与衰减的应用','exponential-expressions-word-problems exponential-expressions-word-problems-algebraic interpret-exponential-expressions-word-problems',
        '每隔固定时间按同一比例变化时，指数记录经历的周期数。增长率或衰减率要先换成每期所乘的因子。',
        '每期保留 80% ⇒ 乘 0.8','装置每轮保留 80% 的水','初始 25 升，第一轮后为 25 × 0.8 = 20 升。|第二轮又乘 0.8，得 16 升。|两轮可一起写作 25 × 0.8²。','每期减少 20%，不是每期都减初始量的 20%。',[
          S('计算逐轮衰减',function(n){return N('纸片实验开始有 '+4*n+' 片，每轮保留一半，两轮后有几片？',n,'每一轮都用上一轮的余量。','第一轮剩 '+2*n+' 片，第二轮将它再减半，剩 '+n+' 片。');}),
          S('解释初值和增长因子',function(n){return M('某作品浏览量模型为 '+n+' × 1.2^t，t 为观察期数。解释两个数字。',[[String(n),'第 0 期浏览量'],['1.2','每期变为上期的倍数']],'把 t = 0 和 t 增加 1 分开考虑。','零次幂为 1，初值为 '+n+'。指数加 1 就多乘一次 1.2，相当于增加 20%。');}),
          S('写带周期单位的指数式',function(n){return C('一张纸第一轮开始前有 '+n+' 个格子，每过 2 分钟格数加倍。t 分钟后按整周期计数，t 是 2 的非负整数倍，公式是什么？',n+' × 2^(t/2)',[n+' × 2^t',n+' × 2^(2t)'],'算出 t 分钟里有几个 2 分钟。','周期数为 t/2，累乘该次数的 2，所以指数是 t/2。');})
        ]),
      L('指数图像与定式','graphing-exponential-growth-intro comparing-growth-rates-of-exponentials-and-polynomials exponential-growth-vs-decay graphs-of-basic-exponential-functions construct-basic-exponential-functions-from-table-or-graph',
        '指数图像经过 (0，a)，相邻整数横坐标的输出之比为 b。比较指数与多项式在某处的大小，应对同一个输入计算。',
        'b = f(1) ÷ f(0)（f(0) ≠ 0）','从 f(0) = 3、f(1) = 6 确定模型','初始量是 3。|相邻输出比为 6 ÷ 3 = 2。|得 f(x) = 3 × 2ˣ，预测 f(2) = 12。','比较有限的几处值，不能推出所有输入下的大小。',[
          S('标出指数增长的整数点',function(n){var x=n%3,a=Math.floor(n/3)%2+1,b=n%4+2;while(a*Math.pow(b,x)>6)x--;return P('在 y = '+a+' × '+b+'^x 上标出横坐标为 '+x+' 的点。',x,a*Math.pow(b,x),'先计算 '+b+' 的 '+x+' 次幂。','指数部分为 '+Math.pow(b,x)+'，乘初始量 '+a+' 后得到纵坐标 '+a*Math.pow(b,x)+'。');}),
          S('按有限输入比较两模型',function(n){return N('甲在第 x 次记录的量为 '+n+' × 2^x，乙为 '+n+'x²。x = 5 时甲比乙多多少？',7*n,'两边用相同的 x = 5。','甲为 '+32*n+'，乙为 '+25*n+'，两者相差 '+7*n+'。');}),
          S('识别增长和衰减',function(n){return M('把三个初值都为 '+n+' 的指数模型按特征配对。',[[n+' × 2^x','随 x 增加而增长'],[n+' × (1/2)^x','随 x 增加而衰减'],[n+' × 1^x','保持不变']],'根据每过一个单位所乘的数判断。','因子 2 大于 1，因子 1/2 介于 0 和 1 之间，因子 1 保持原数。');}),
          S('从表重建指数式',function(n){return C('根据相邻横坐标的记录选择指数模型。','y = '+n+' × 3^x',['y = '+n+' × (1/3)^x','y = '+n+' × 2^x'],'先读 x = 0，再求后值与前值的比。','表给出初始量 '+n+'，第一步由 '+n+' 变为 '+3*n+'，倍数为 3。',table(['x','y'],[[0,n],[1,3*n],[2,9*n]]));})
        ]),
      L('BOSS 指数关','','先确定每期按差增加还是按倍变化。指数模型从初始量出发，按期数累乘因子。','每两期总因子为 b²。','比较每期减 20% 与每期减 20 片','均从 100 片开始，第一期都剩 80 片。|第二期按比例剩 80 × 0.8 = 64 片。|第二期按固定差剩 80 − 20 = 60 片。','每期减相同百分数时，减少的实际数量会变化。',[0,2,4,5,6,8])
    ]);

  U('introduction-to-polynomial-expressions','多项式及其运算','🧱','认识多项式的项与次数，做加减、乘法和乘法公式。',
    ['多项石城','乘式星塔','次数塔','展开台'],[
      ['项与次数','把多项式看作若干单项式的和。单项式的次数是字母指数的和，多项式次数取非零项中的最大值。'],
      ['加减','只把同类项的系数相加。被减的多项式去括号时每项都变号。'],
      ['乘法','单项式乘多项式，要乘到其中每一项。两个多项式相乘，先做两两乘积，再合并。'],
      ['常用公式','平方差消去交叉项。完全平方保留两倍的交叉乘积。']
    ],[
      L('识别项与多项式加减','polynomials-intro adding_and_subtracting_polynomials subtract-polynomials add---subtract-polynomials-challenge',
        '多项式的每一项都带自己的符号。加减时可按字母部分归组，先处理减号再合并同类项。',
        '(ax² + bx) − (cx² + dx) = (a − c)x² + (b − d)x','化简 (3x² − x) − (x² + 4x)','去掉第二个括号，得 3x² − x − x² − 4x。|平方项合成 2x²。|一次项合成 −5x，结果为 2x² − 5x。','多项式的次数与项数是不同的量。',[
          S('项、次数与系数',function(n){n+=5;return M('分析多项式 '+n+'x³ − 2x + 5，配对三个量。',[['次数',3],['最高次项系数',n],['常数项',5]],'最高次项指数为 3，常数项不带 x。','三次项系数为 '+n+'，常数项为 5；最高指数 3 是多项式的次数。'.replace('最高指数 3','最高指数 3'));}),
          S('一元多项式加法',function(n){return N('合并 ('+n+'x² + 3x) + (2x² − x)，结果的 x² 系数是多少？',n+2,'只有 x² 项能和 x² 项合并。','前后两个 x² 系数分别为 '+n+' 和 2，相加得 '+(n+2)+'。');}),
          S('多项式去括号步骤',function(n){return R('按去括号、归组、合并的顺序，化简 ('+n+'x² + x) − (x² − 2x)。',[n+'x² + x − x² + 2x','('+n+' − 1)x² + (1 + 2)x',term(n-1,'x²')+' + 3x'],'被减括号内的 −2x 也要变号。','去括号后是减去 x²、加上 2x；合并后平方项系数为 '+(n-1)+'，一次项系数为 3。');})
        ]),
      L('两变量多项式加减','adding-and-subtracting-polynomials-2 add---subtract-polynomials--two-variables-challenge add---subtract-polynomials--find-the-error',
        '含两个字母也按同类项合并。两个字母的指数都要分别相同，才可以把对应的系数相加。',
        'axy + bxy = (a + b)xy','化简 (x² + 3xy) − (x² − 2xy)','先去括号，得 x² + 3xy − x² + 2xy。|x² 项互相抵消。|xy 项系数相加得 5，所以结果为 5xy。','x² 与 xy 的总次数相同，仍不能合并。',[
          S('识别二元同类项',function(n){return A('哪些项与 '+n+'x²y 同类？',['−2x²y','3yx²'],['3xy²','3x²'],'比较每个字母的指数，字母书写顺序可以交换。','前两项的 x 指数都为 2，y 指数都为 1。另两项至少有一个字母指数不同。');}),
          S('找出减法中的错误',function(n){return C('有人把 '+n+'xy − (xy − y²) 化为 '+(n-1)+'xy − y²。应怎样改？',term(n-1,'xy')+' + y²',[n+'xy + y²',term(n+1,'xy')+' − y²'],'括号外的减号进入括号时作用于每一项。','减去 xy，再减去 −y²，得到 '+term(n-1,'xy')+' + y²。');})
        ]),
      L('单项式的乘法','finding-the-product-of-two-monomials multiply-monomials-challenge multiply-monomials-by-polynomials-intuition finding-the-product-of-a-monomial-and-a-polynomial multiply-monomials-by-polynomials-challenge',
        '同底数幂相乘时指数相加，系数按有理数乘法计算。单项式乘多项式就是把这种计算对括号内每一项做一遍。',
        'axᵐ · bxⁿ = abxᵐ⁺ⁿ','计算 −2x(3x² − y + 4)','第一项为 −6x³。|第二项为 +2xy。|第三项为 −8x，合起来为 −6x³ + 2xy − 8x。','指数相加只针对同一个字母。',[
          S('两个单项式相乘',function(n){return C('求 (−'+n+'x²y)(2xy²)。','−'+2*n+'x³y³',['−'+2*n+'x²y²',2*n+'x³y³'],'先算带符号的系数积，再分别加指数。','系数为 −'+2*n+'；x、y 指数分别为 2 + 1 和 1 + 2。');}),
          S('逐项做单项式分配',function(n){return M('展开 '+n+'x(2x² − y + 3)，给括号里的三项配上乘积。',[['2x²',2*n+'x³'],['−y','−'+n+'xy'],['3',3*n+'x']],'括号外的 '+n+'x 要和三项分别相乘。','第一项产生 x³，第二项产生 xy 且带负号，第三项只留下一个 x。');}),
          S('检查完整分配',function(n){return A('选出与 −2x(x − '+n+') 恒等的式子。',['−2x² + '+2*n+'x','2x('+n+' − x)'],['−2x² − '+2*n+'x','−2x² + '+2*n],'展开时 −2x 和负常数相乘得到正的一次项。','展开应得 −2x² + '+2*n+'x；把括号中的每项取相反数，也可以把外面的 −2x 变成 2x。');})
        ]),
      L('用面积理解两两相乘','multiply-binomials-area-model multiply-binomials-sp multiplying_expressions_0.5 multiply-binomials-coefficient multiplying_polynomials',
        '两个多项式相乘，可以把一边的每项与另一边的每项配对。长方形分格能帮助检查每个乘积是否都已列出。',
        '(a + b)(c + d) = ac + ad + bc + bd','展开 (2x + 1)(x + 4)','四个乘积为 2x²、8x、x、4。|两块一次项合出 9x。|结果是 2x² + 9x + 4。','二项式相乘要得到四项后再合并。',[
          S('面积格逐格求积',function(n){return M('面积模型的边依次分为 x 与 '+n+'、x 与 2。给三类小块配面积。',[['x 乘 x','x²'],['x 乘 '+n,n+'x'],[n+' 乘 2',2*n]],'每小块面积等于对应边长的积。','两段 x 的积为 x²；以 '+n+' 与 x 为边的面积是 '+n+'x；剩下的指定常数格面积是 '+2*n+'。');}),
          S('求二项式乘积的一次项',function(n){return N('展开 (2x + '+n+')(x − 3) 后，x 的系数是多少？',n-6,'只有两个交叉乘积产生一次项。','2x × (−3) 与 '+n+' × x 贡献 −6 与 '+n+'，相加为 '+(n-6)+'。');}),
          S('三项式和二项式相乘',function(n){return N('展开 (x² + '+n+'x + 1)(x + 2)，结果的 x² 系数是多少？',n+2,'找总指数恰好为 2 的所有乘积。','来自 x² × 2 与 '+n+'x × x，因此系数为 2 + '+n+' = '+(n+2)+'。');})
        ]),
      L('平方差与完全平方','multiplying_expressions_1 finding-special-products',
        '对称的二项式相乘时，交叉项可能抵消或相加。认出这个结构能减少展开步骤。',
        '(a + b)(a − b) = a² − b²；(a + b)² = a² + 2ab + b²','比较 (x + 3)(x − 3) 与 (x + 3)²','第一式的两项 ±3x 抵消，得 x² − 9。|第二式的两个 3x 相加为 6x。|因此平方结果是 x² + 6x + 9。','平方公式不能只把两项各自平方。',[
          S('快速展开平方差',function(n){return C('展开 (x + '+n+')(x − '+n+')。','x² − '+n*n,['x² + '+n*n,'x² − '+2*n*n],'相反的交叉项会抵消。','保留下来的是 x² 和 '+n+' × (−'+n+') = −'+n*n+'。');}),
          S('完全平方配对',function(n){return M('两个完全平方的第二项分别为 '+n+' 和 −'+n+'。请配对展开后的式子。',[['(x + '+n+')²','x² + '+2*n+'x + '+n*n],['(x − '+n+')²','x² − '+2*n+'x + '+n*n]],'常数平方相同，中间项的符号随括号变化。','两式常数均为 '+n*n+'，交叉项分别是两次 '+n+'x 和两次 −'+n+'x。');})
        ]),
      L('BOSS 多项式关','','遇到加减先归组，遇到乘法先检查是否有公式。展开后统一按次数整理，便于查漏项。','(a − b)² = a² − 2ab + b²。','化简 (x − 2)² − (x + 2)(x − 2)','平方得 x² − 4x + 4。|平方差得 x² − 4。|相减时后式变成 −x² + 4，结果为 −4x + 8。','减去一个多项式时，里面的负常数也要变号。',[0,2,4,6,9,12])
    ]);


  function factor(a, v) { return '(' + v + pm(a) + ')'; }
  function mono(a, v) { return a ? ' ' + (a < 0 ? '− ' : '+ ') + term(Math.abs(a), v) : ''; }
  function facExpand(a, b, v) { return v + '²' + mono(a+b,v) + (a*b ? pm(a*b) : ''); }
  function rootPair(a,b) { return a === b ? String(a) : Math.min(a,b) + '，' + Math.max(a,b); }

  U('polynomial-factorization','多项式因式分解','🧩','从提公因式到用公式分解二次多项式。',['因式云关','乘因星港','公因石台','平方方阵'],[
    ['公因式','先找各项系数的最大公因数，再比较每个字母的指数。共同出现的字母取最小指数。'],
    ['和与积','分解首项系数为 1 的二次三项式时，两常数的和是一次项系数，积是常数项。用展开核对。'],
    ['分组','把中间项拆成两项，分别提公因式。如果两组剩下同一个括号，再把它提出来。'],
    ['特殊结构','平方差是两个平方相减；完全平方还需要符合两倍交叉乘积。先识别再套公式。']
  ],[
    L('整除与单项式','factors-and-divisibility factoring-monomials greatest-common-factor-of-monomials',
      '如果除后没有余数，除数就是被除数的因数。单项式也可以拆因式，不过要同时看系数与字母。','aᵐ · aⁿ = aᵐ⁺ⁿ','找 12x⁴ 与 18x² 的最大公因式',
      '先从 12 和 18 找最大公因数 6。|两项都含 x²，较小指数是 2。|整体的最大公因式是 6x²。','最大公因式的字母指数不能大于任一原项。',[
      S('识别整除',function(n){return C('下列哪个数是 '+6*n+' 的因数？',String(n),[''+(6*n+1),''+(6*n-1)],'看能否写成 6 乘一个整数。',''+6*n+' = 6 × '+n+'，所以因数是 '+n+'；'+6*n+' 的两个相邻整数都不能整除它。');}),
      S('分解单项式',function(n){return N('把 '+2*n+'x⁴ 写成 '+n+'x × ax³，系数 a 是多少？',2,'同底数幂相乘时指数相加。','x × x³ 正好是 x⁴，系数只需用 '+2*n+' ÷ '+n+'，得 2。');}),
      S('最大公因式',function(n){return C(''+6*n+'x⁴y 与 '+9*n+'x²y³ 的最大公因式是？',3*n+'x²y',[3*n+'x⁴y',6*n+'x²y',3*n+'x²y³'],'系数找最大公因数，字母各取共同的最低指数。','系数最大公因数是 '+3*n+'，x 和 y 的共同最低指数分别为 2 和 1。');})
    ]),
    L('提取与识别结构','factoring-polynomials expressions_with_unknown_variables',
      '逆用分配律可以把和改写成积。已知一个整体的值时，有时不用逐个求出字母。','ax + ay = a(x + y)','已知 x + y = 7，求 5x + 5y',
      '两项都有因子 5。|提出 5 得 5(x + y)。|代入整体 7，得 35。','每项都要除以括号外提出来的因式。',[
      S('提取多项式公因式',function(n){return C('在整数系数范围内彻底分解 '+n+'x² + '+(3*n)+'x。',n+'x(x + 3)',[n+'x(x + '+3*n+')',n+'(x² + 3)','x('+n+'x + 3)'],'比较两项，找共同的数字部分和字母部分。','同时提出 '+n+'x；两项分别剩 x 和 3，所以是 '+n+'x(x + 3)。');}),
      S('整体代入',function(n){return N('已知 x + y = '+n+'，求 4x + 4y。',4*n,'把两个含字母的项先写成一个因式乘法。','4x + 4y = 4(x + y)，所以只需用 4 × '+n+' = '+4*n+'。');})
    ]),
    L('首一二次式分解','factor-quadratics-sp factoring_polynomials_1',
      '展开两个首项为 x 的括号时，交叉项给出两常数的和，最后一项给出两常数的积。分解就是反向找这两个数。','x² + (a + b)x + ab = (x + a)(x + b)','分解 x² + 7x + 12',
      '列出 12 的正因数配对。|3 与 4 的和是 7。|得到 (x + 3)(x + 4)，再展开复查。','积为正而和为负时，两个常数都为负。',[
      S('从和积确定常数',function(n){return M('分解 '+facExpand(n,-2,'x')+'。因子为 (x + a)(x + b)，约定 a > b；给两常数配值。',[['a',n],['b',-2]],'积为负故一正一负；两数和等于一次项系数。',''+n+' 与 −2 的和是 '+(n-2)+'，积是 '+(-2*n)+'，且前者较大。');}),
      S('检查一对括号',function(n){return C('分解 '+facExpand(-n,-2,'x')+'。',factor(-n,'x')+factor(-2,'x'),[factor(n,'x')+factor(2,'x'),factor(-n,'x')+factor(2,'x'),factor(n,'x')+factor(-2,'x')],'常数项为正，而一次项系数为负，两括号内的常数应同号。','常数取 −'+n+' 和 −2，它们相加为 '+(-n-2)+'，相乘为 '+2*n+'。');})
    ]),
    L('分组与复杂二次式','factoring_polynomials_by_grouping_1 factoring_polynomials_2 factoring_polynomials_with_two_variables',
      '首项系数不为 1 时，先找和为一次项系数、积为首项系数与常数项之积的两个数。拆中间项后，两组通常出现同一个括号。','ac = mn，b = m + n','分解 2x² + 7x + 3',
      '取 m = 6、n = 1。|拆成 (2x² + 6x) + (x + 3)。|提出 (x + 3)，结果为 (2x + 1)(x + 3)。','拆出的两项相加必须还原中间项。',[
      S('按顺序分组分解',function(n){return T('分解 2x² + '+(2*n+1)+'x + '+n+'，按指定的分组法排步骤。',['拆成 2x² + '+2*n+'x + x + '+n,'改写成 2x(x + '+n+') + (x + '+n+')','提出共同括号，得 (2x + 1)(x + '+n+')'],['把中间项直接除以 2 后继续'],'先找乘积为 '+2*n+'、和为 '+(2*n+1)+' 的两个数。','将中间项拆成 '+2*n+'x 与 x，两组剩余因式都为 (x + '+n+')，可再提出。');}),
      S('辨认首项非一分解',function(n){return C('分解 3x² + '+(3*n+2)+'x + '+2*n+'。','(3x + 2)(x + '+n+')',['(3x + '+2*n+')(x + 1)','(3x − 2)(x − '+n+')'],'可用常数因式配对，再检查交叉乘积。','选中两因式展开后，中间项来自 '+3*n+'x 与 2x，加起来正好。');}),
      S('含两个字母的二次式',function(n){return C('分解 x² + '+(n+1)+'xy + '+n+'y²。','(x + y)(x + '+n+'y)',['(x − y)(x − '+n+'y)','(x + y)(x − '+n+'y)'],'把 y 当作公用字母；检查 xy 的两项如何叠加。','常数部分 y 与 '+n+'y 的积为 '+n+'y²，交叉项合为 '+(n+1)+'xy。');})
    ]),
    L('平方差与完全平方','factoring_difference_of_squares_1 factoring_difference_of_squares_2 intro-to-factoring-perfect-squares factoring-perfect-squares factoring_difference_of_squares_3',
      '平方差的两个因式互为共轭，完全平方则是同一个因式乘两次。遇到幂次数较高时，先把可整体看作平方的式子圈出来。','A² − B² = (A − B)(A + B)；(A ± B)² = A² ± 2AB + B²','分解 4x² − 25 和 x² − 10x + 25',
      '第一式的平方底数是 2x 与 5。|写成 (2x − 5)(2x + 5)。|第二式的中间项是 −2 × x × 5，故为 (x − 5)²。','同号的平方和不能直接套平方差。',[
      S('识别平方差',function(n){return C('把 x² − '+n*n+' 分解。',factor(-n,'x')+factor(n,'x'),[factor(-n,'x')+'²',factor(n,'x')+'²'],'把常数写成一个整数的平方。','令 A = x，B = '+n+'；两括号中的交叉项互相抵消。');}),
      S('识别完全平方项',function(n){return M('两式的常数项绝对值均为 '+n*n+'。比较哪一个为完全平方，哪一个为平方差。',[[facExpand(-n,-n,'x'),'完全平方'],['x² − '+n*n,'平方差']],'有中间项的那个要检查是否为两倍交叉项。','第一式为 (x − '+n+')²；第二式是 x² 与 '+n+'² 相减。');}),
      S('拆开高次结构',function(n){return C('分解 x⁴ − '+n*n+' 为两个含 x² 的因式。','(x² − '+n+')(x² + '+n+')',['(x² − '+n+')²','(x² + '+n+')²'],'把 x⁴ 看成 (x²)²。','以 x² 和 '+n+' 作为两个平方底数，用平方差公式即可。');})
    ]),
    L('BOSS 因式分解','','先查每项是否共享公因式，再看剩余多项式是否符合平方差、完全平方或和积结构。每一步可用展开检验。','先提公因式，再看式子结构。','分解 3x³ − 27x','先提取 3x。|括号里为 x² − 9。|用平方差得 3x(x − 3)(x + 3)。','只完成第一步不一定是彻底分解。',[2,3,4,5,7,10])
  ]);


  U('quadratics','一元二次方程与抛物线','🎯','通过因式、顶点和判别式把解方程与读图联系起来。',['抛物峰谷','二次轨环','零点双门','顶点石标'],[
    ['横轴交点','抛物线在横轴上的纵坐标为 0。横轴交点的横坐标，就是对应二次方程的实数解。'],
    ['顶点与对称轴','顶点式 y = a(x − h)² + k 的对称轴为 x = h，顶点为 (h，k)。a 的符号决定开口方向。'],
    ['配方与判别','把二次项的系数化为 1，再凑出平方。用 Δ = b² − 4ac 的正、零、负判断实数根个数。'],
    ['应用与变换','横向平移作用于输入，竖向平移直接作用于输出。应用题还要根据实际意义筛去不合适的根。']
  ],[
    L('抛物线的基本特征','parabolas-intro',
      '抛物线关于穿过顶点的竖线对称。在这条线上方或下方的最低或最高位置就是顶点。','y = x² 的顶点为 (0，0)','比较 y = (x − 2)² 上的两点',
      '取 x = 1，得 y = 1。|取 x = 3，也得 y = 1。|它们对称地分居 x = 2 两侧。','对称轴是 x 等于常数的竖直线。',[
      S('从简单式辨对称轴',function(n){return N('抛物线 y = (x − '+n+')² 关于 x = ? 对称。',n,'平方项为零处离其他对称点一样远。','x = '+n+' 左右距离相同的两点，平方项相同。');}),
      S('识别开口和最高点',function(n){return C('y = '+n+' − x² 在顶点取得什么？','最大值 '+n,['最小值 '+n,'最大值 0'],'x² 非负，减去它只会让结果不增。','当 x = 0 时，减掉的量最小为 0，函数值最大为 '+n+'。');})
    ]),
    L('零乘积与图像','zero-product-property graphing-quadratics-in-factored-form-warmup graph-quadratic-functions-in-factored-form quadratic-word-problems-factored-form',
      '两个实数的积为零，至少一个因子为零。读分解式时，分别令每一个括号为零即可找出横轴交点。','(x − r)(x − s) = 0 ⇔ x = r 或 x = s','求 y = (x − 1)(x − 5) 的零点',
      '令 y = 0。|先令 x − 1 = 0，再令 x − 5 = 0。|两根 1 和 5 对应横轴上的两个交点。','因子等于零，不是把括号里的数照抄。',[
      S('零乘积给两个根',function(n){return C('求 (x − '+n+')(x + 1) = 0 的全部实数解。',rootPair(n,-1),[rootPair(-n,1),rootPair(n,1),rootPair(-n,-1)],'分别把两个括号设为零。','第一个括号给 '+n+'，第二个括号给 −1，任意一个为零都能使乘积为零。');}),
      S('在横轴上标分解式零点',function(n){var r=n%5+1,s=-(Math.floor(n/5)+1);return P('y = (x − '+r+')(x + '+(-s)+') 的正零点对应哪个坐标？',r,0,'横轴上所有点的纵坐标为 0；先判断哪个因子的根为正。','令第一括号为 0 得 x = '+r+'；另一个根为 '+s+'，所以应标出 '+pt(r,0)+'。');}),
      S('由零点求对称轴',function(n){return N('y = (x − '+n+')(x − '+(n+4)+') 的对称轴 x = ?。',n+2,'两个横轴交点在对称轴两侧等距。','它们的中点横坐标为 ('+n+' + '+(n+4)+') ÷ 2 = '+(n+2)+'。');}),
      S('用正根判断第二次落地',function(n){return N('小球高度为 h = t('+n+' − t)，t 为秒。除出发时刻外，几秒时落地？',n,'落地时高度为零，排除 t = 0。','由 t('+n+' − t) = 0，得到 t = 0 或 t = '+n+'；要求的是后者。');})
    ]),
    L('隔离平方再开根','solve-quadratics-by-taking-square-roots-intro solving_quadratics_by_taking_the_square_root understanding-the-equation-solving-process quadratics-by-taking-square-roots-with-steps',
      '平方为正数时，正数和它的相反数都可能是平方前的数。遇到平移过的平方项，先把它单独留在一边再开根。','u² = c > 0 ⇔ u = ±√c','解 (x − 1)² + 3 = 19',
      '两边减 3，得到 (x − 1)² = 16。|开根得 x − 1 = 4 或 −4。|两边加 1，得到 x = 5 或 −3。','√16 表示非负平方根 4，解方程时仍须考虑负根。',[
      S('正负平方根',function(n){return C('解 x² = '+n*n+'，选出完整解集。',rootPair(n,-n),[String(n),String(-n),String(n*n)],'哪个负数与正数平方后得到同样的结果？','正、负 '+n+' 的平方都是 '+n*n+'，所以不能只留一根。');}),
      S('拼出开根法步骤',function(n){return T('解 (x + 1)² + 2 = '+(n*n+2)+'，按开根法排列。',['两边减 2，得 (x + 1)² = '+n*n,'取两种符号，得 x + 1 = ±'+n,'两边减 1，得 x = '+rootPair(n-1,-n-1)],['两边直接减去平方指数'],'先把平方项单独留在等式的一边。','右边减去 2 后是 '+n*n+'；取两种符号，再将每个结果向左移 1。');}),
      S('开根法无实数解',function(n){return C('在实数范围解 (x − 2)² = −'+n+'。','无实数解',['有两个实数解','有一个实数解'],'实数乘以它自己不会得到负数。','左边平方不小于 0，右边 −'+n+' 小于 0。');})
    ]),
    L('顶点式和应用','graphing-quadratics-in-vertex-form-warmup graphing_parabolas_1 quadratic-word-problems-vertex-form',
      '顶点式的平方项非负，因此函数在平方项等于零的位置取得极值。系数绝对值越大，同样的横向距离对应更大的高度变化。','y = a(x − h)² + k，顶点 (h，k)','读 y = −2(x − 3)² + 5',
      '令括号为 0 得 x = 3。|此时 y = 5。|平方项有负系数，故 5 是最大值。','括号内是 x − h，所以顶点横坐标为 h，不是 −h。',[
      S('打点标出顶点',function(n){var x=n%5-2,y=Math.floor(n/5)-2;return P('请标出 y = 2'+factor(-x,'x')+'²'+pm(y)+' 的顶点。',x,y,'找到平方项为零的位置。','平方项为零时 x = '+x+'，y = '+y+'；其余位置的 y 都更大。');}),
      S('由对称性找另一点',function(n){return N('抛物线 y = (x − '+n+')² + 2 上有一点横坐标为 '+(n+3)+'。它的对称点横坐标是多少？',n-3,'对称轴到这两个点的水平距离相等。','已知点在 x = '+n+' 右边 3 格，对称点在左边 3 格，横坐标为 '+(n-3)+'。');}),
      S('由顶点式读最高高度',function(n){return N('小球高度为 h = '+(n+5)+' − 2(t − 3)² 米。最高点离地多少米？',n+5,'高度最高时被减去的平方项应当最小。','t = 3 时，被减去的量是 0，所以最高高度是 '+(n+5)+' 米。');})
    ]),
    L('因式法解方程','solving_quadratics_by_factoring solving_quadratics_by_factoring_2 solving-quadratics-by-using-structure',
      '先移项，使等式一边为零，再决定可以提取公因式还是使用二次三项式分解。直接同除以含 x 的因子可能丢根。','AB = 0 时 A = 0 或 B = 0','解 x² = 4x',
      '把右边移到左边，得 x² − 4x = 0。|提出 x，得 x(x − 4) = 0。|分别令两因子为零，得 x = 0 或 4。','不要直接在等式两边除以 x。',[
      S('提取 x 保留零根',function(n){return C('解 x² = '+n+'x，选完整解集。',rootPair(n,0),[String(n),rootPair(-n,0),String(-n)],'先移项再提公因式，不能约去可能为零的 x。','x² − '+n+'x = x(x − '+n+')；两个因子分别给出 0 与 '+n+'。');}),
      S('从标准式识别两根',function(n){return N('求 '+facExpand(n,-1,'x')+' = 0 的较小实数根。',-n,'把三项式拆成两个一次因式。','括号常数应为 '+n+' 和 −1，因子分别给出 −'+n+'、1，较小的是 −'+n+'。');}),
      S('用平方差找正根',function(n){return N('已知 4x² − '+4*n*n+' = 0。求正实数根。',n,'平方差底数是 2x 与一个偶数。','提 4 得 x² − '+n*n+' = 0，对应 ±'+n+'；取正根 '+n+'。');})
    ]),
    L('配方与解方程','completing_the_square_in_quadratic_expressions completing_the_square_1 completing_the_square_2',
      '一次项的系数是平方公式中常数的两倍。配方时先把这个系数除以 2，再平方，并保证等式两边加上同一个数。','x² + 2hx + h² = (x + h)²','用配方法解 x² + 6x = 7',
      '取 6 的一半 3，再平方得 9。|两边各加 9，得到 (x + 3)² = 16。|开根并减 3，得到 1 和 −7。','应加的是一半的平方，不是系数的平方再除以 2。',[
      S('补完全平方',function(n){return N('x² + '+2*n+'x 加多少可以成为完全平方？',n*n,'先找中间项系数的一半。','一半为 '+n+'；按平方公式，需要补 '+n+'² = '+n*n+'。');}),
      S('把常数一并配入',function(n){return N('将 x² − '+2*n+'x + 1 写为 (x − '+n+')² + k，求 k。',1-n*n,'展开右边，比较常数项而不是一次项。','展开右边后常数为 '+n*n+' + k；原式常数是 1，因此 k = '+(1-n*n)+'。');}),
      S('配方法排列步骤',function(n){return T('用配方法解 x² + '+2*n+'x = '+(2*n+1)+'。',['两边加 '+n*n,'写成 (x + '+n+')² = '+((n+1)*(n+1)),'取 x + '+n+' = ±'+(n+1)+'，再减 '+n],['只给左边加 '+n*n],'补进左边多少，也要补进右边多少。','右边加 '+n*n+' 后正好是 ('+n+' + 1)²，开根后求得 1 和 '+(-2*n-1)+'。');})
    ]),
    L('公式和判别式','quadratic_equation determine-the-number-of-solutions-of-a-quadratic-equation',
      '求根公式来自配方法。根号内的判别式决定了能否取实数平方根，以及两个符号给出的根是否相同。','Δ = b² − 4ac，x = (−b ± √Δ)/(2a)','解 2x² − 5x + 2 = 0',
      'a = 2，b = −5，c = 2。|Δ = 25 − 16 = 9。|x = (5 ± 3)/4，所以两根为 2 和 1/2。','分母 2a 应除整个分子；b 的负号不要带错。',[
      S('求根公式中的判别式',function(n){return N('对 x² − '+(n+2)+'x + '+2*n+' = 0，求 b² − 4ac。',(n-2)*(n-2),'二次项、一次项和常数项分别给出 a、b、c。','Δ = ('+(n+2)+')² − 4 × 1 × '+2*n+' = '+(n-2)*(n-2)+'。');}),
      S('由判别式数根',function(n){var b=n%3,c=b===0?n*n:b===1?n*n+1:n*n-1,delta=4*(n*n-c);return C('x² + '+2*n+'x + '+c+' = 0 有几个不同的实数根？',String(delta>0?2:delta<0?0:1),['0','1','2'].filter(function(x){return x!==String(delta>0?2:delta<0?0:1); }),'只看 b² − 4ac 为正、零还是负。','判别式为 '+delta+'，为正有两个根，为零有一个不同的根，为负无实数根。');}),
      S('用公式算出分数根',function(n){var k=2*n+1;return F('用求根公式解 '+k+'x² − '+(k+1)+'x + 1 = 0，较小的根是多少？',1,k,'根号内可整理成 (a − 1)²。','Δ = ('+k+' + 1)² − 4 × '+k+' = ('+k+' − 1)²；较小的分子为 2，除以 '+2*k+' 后约分为 1/'+k+'。');})
    ]),
    L('一般式二次函数','graphing_parabolas_0.5 key-features-quadratics',
      '标准形式 y = ax² + bx + c 能直接读出开口和纵截距，顶点横坐标可用配方得到。实际极值有时还要检查定义域。','x顶 = −b/(2a)，纵截距为 c','读 y = x² − 6x + 4 的顶点',
      '顶点横坐标为 6 ÷ 2 = 3。|代入 x = 3，y = 9 − 18 + 4 = −5。|所以顶点是 (3，−5)。','纵截距与顶点一般不是同一处。',[
      S('在标准式中算对称轴',function(n){return N('y = 2x² − '+4*n+'x + 5 的对称轴 x = ?。',n,'把一次项系数代入 −b/(2a)。','x = −(−'+4*n+') ÷ 4 = '+n+'。');}),
      S('标准式应用极值',function(n){return N('高度 h(t) = −t² + 6t + '+n+'，何时达到最高？',3,'系数为负，最高点在顶点处。','t = −6/(2 × (−1)) = 3；其左右等距时高度相同。');})
    ]),
    L('三种形式读图','identifying-and-using-quadratic-forms warmup-features-of-quadratic-functions rewriting-expressions-to-reveal-information graphing_parabolas_2 compare-properties-quadratic-functions',
      '分解式擅长读根，顶点式直接给极值，而标准式便于读与纵轴的交点。比较两个函数要比较同一种特征。','零点看因式；极值看顶点；纵截距取 x = 0。','比较 y = (x − 2)² − 3 与 y = x² − 4x + 2 的最低点',
      '第一条从顶点式读出最小值 −3。|第二条配成 (x − 2)² − 2。|第二条最小值为 −2，所以第一条最低点更低。','横轴截距、纵轴截距和顶点描述的是不同的位置。',[
      S('匹配形式与特征',function(n){return M('下列三个式子都含常数 '+n+'。用式子的结构判断最容易直接读出的特征。',[['(x − '+n+')(x + 1)','两个零点'],['(x − '+n+')² + 2','顶点坐标'],['x² + 2x + '+n,'纵轴截距']],'先看括号里是乘积、平方，还是已经展开。','乘积可逐因子设为零；平方为零处是顶点；展开式在 x = 0 时只剩常数。');}),
      S('化为顶点式并读最小值',function(n){return N('y = x² + '+2*n+'x + 3 的最小值是多少？',3-n*n,'把前两项组成 (x + 某数)²，再补偿常数差。','化为 (x + '+n+')² + '+(3-n*n)+'，平方项最小为 0。');}),
      S('找曲线上的整点',function(n){var x=n%5-2,k=Math.floor(n/5)-2;return P('在 y = '+factor(-x,'x')+'²'+pm(k)+' 上，标出顶点右边 1 格处的点。',x+1,k+1,'顶点右边一格时，括号里的差是 1。','横坐标为 '+(x+1)+'，平方项为 1，因此纵坐标为 '+(k+1)+'。');}),
      S('对比两个顶点高低',function(n){return C('比较 y = (x − 2)²'+pm(-n)+' 与 y = x² − 4x'+pm(5-n)+' 的最小值，何者更小？','第一个函数',['第二个函数','一样小'],'把第二式配成 (x − 2)² 加一个常数。','第一个最小值为 '+(-n)+'；第二个的最小值为 '+(1-n)+'，它大 1。');})
    ]),
    L('抛物线平移与伸缩','shift-parabolas stretch-and-shrink-parabolas',
      '把 x 替换为 x − h 相当于把图像向右移动 h；给整个式子加 k 是向上移动 k。输出乘负数则会同时关于横轴翻折。','g(x) = a f(x − h) + k','由 y = x² 得 y = −2(x − 3)² + 1',
      '把输入改成 x − 3，相当于向右平移 3。|输出乘 −2，做竖向放大和翻折。|最后加 1，整体上移 1。','横移看括号，竖移看括号外的常数。',[
      S('认出平移方向',function(n){return C('从 y = x² 变为 y = (x − '+n+')² + 2，应当怎样平移？','向右 '+n+'，向上 2',['向左 '+n+'，向上 2','向右 '+n+'，向下 2'],'找新函数中平方项等于零时的 x 和 y。','新顶点为 ('+n+'，2)，旧顶点为 (0，0)，因此横向加 '+n+'，纵向加 2。');}),
      S('判断翻折和伸缩',function(n){return C('与 y = x² 比，y = −'+n+'x² 做了什么？','竖向拉伸到 '+n+' 倍并关于横轴翻折',['仅竖向拉伸到 '+n+' 倍','关于纵轴翻折，大小不变'],'系数的绝对值管大小，负号管纵坐标符号。','每个 x 的纵坐标乘以 −'+n+'，离横轴的距离变成 '+n+' 倍，正负对调。');})
    ]),
    L('BOSS 二次方程','','先判断题目是在找零点、顶点还是函数值，再选最短的方法。得到根以后代回或借助图像核验。','先定所求，再选形式。','求 y = x² − 6x + 8 的零点与最小值',
      '分解得 (x − 2)(x − 4)，两零点为 2、4。|对称轴 x = 3，来自两个零点的中点。|把 3 代入，最小值是 −1。','零点不是最小值，纵截距也不是顶点。',[2,7,10,13,17,20])
  ]);

  U('rational-and-irrational-numbers','有理数与无理数','🔍','判断数的类别，并分析加法、乘法后类别会不会变化。',['数域辨真','数系光廊','根式小径','反例钟楼'],[
    ['分数定义','可写成两个整数相除且分母不为零的实数是有理数。整数都可写成分母为 1 的分数。'],
    ['小数与根式','有限小数及循环小数可写成分数。正整数若不是完全平方数，其平方根是无理数。'],
    ['和与积','有理数加无理数仍是无理数。非零有理数乘无理数也一样；乘零是例外。'],
    ['反例','两个无理数的和、积不一定是无理数。例如 √2 + (−√2) = 0，而 √2 × √2 = 2。']
  ],[
    L('分数小数与根式','recognizing-rational-and-irrational-numbers',
      '区分实数的类别，关键不在写法，而在它能否改写成分数。看见根号，先判断能否化简为整数或分数。','有理数 = p/q，其中 p、q 为整数且 q ≠ 0。','给 0.25、√49、√3 分类',
      '0.25 = 1/4，是有理数。|√49 = 7，也是有理数。|3 不是完全平方数，√3 是无理数。','带根号不代表必然无理。',[
      S('夹在相邻平方之间',function(n){return C('√'+(n*n+1)+' 是有理数还是无理数？','无理数',['有理数'],'先看根号内是否为完全平方数。',''+n*n+' < '+(n*n+1)+' < '+(n+1)*(n+1)+'，因此它不是完全平方数，开方结果为无理数。');}),
      S('认出两类实数',function(n){return A('选出下列有理数。',['√'+n*n,n+'/7'],['√'+(n*n+1),'π'],'整数、分数和能开出整数的根式都是有理数。','√'+n*n+' = '+n+'，另一个分母为 7 的数也是有理数；余下两个无法写成整数之比。');}),
      S('有限小数的分母',function(n){return N('把 '+(n/100).toFixed(2)+' 改写成分母为 100 的分数。分子是多少？',n,'小数点后第二位是百分位。先想这是多少个 0.01。','该数等于 '+n+' 个百分之一，因此可以先写成 '+n+'/100。');})
    ]),
    L('和积的类别与反例','recognizing-rational-and-irrational-expressions',
      '有理数和无理数相加，若结果是有理数，减去原有理数就会错误得到无理数是有理数。乘法要先排除乘数为 0 的例外。','无理数 × 非零有理数仍为无理数。','判断 3 + √2、3√2、0√2',
      '3 + √2 若是有理数，减去 3 后会与 √2 无理矛盾。|3√2 若是有理数，除以 3 也会矛盾。|0√2 = 0，是有理数。','非零限制只用于乘法规则。',[
      S('非零倍数保持无理',function(n){return C('下面哪个表达式的值是无理数？',n+'√2',[n+'√2 − '+n+'√2','√2 × √2','0 × √2'],'非零有理数乘无理数不会变成有理数。',''+n+' 不为零，若乘积为有理数，再除以 '+n+' 就推出 √2 为有理数，矛盾。');}),
      S('和积分类配对',function(n){return M('把含 √'+(n*n+1)+' 的三个式子与各自的数值或类别配对。',[['0 × √'+(n*n+1),'0'],['√'+(n*n+1)+' × √'+(n*n+1),String(n*n+1)],[n+' + √'+(n*n+1),'无理数']],'观察乘零、根式自乘、有理数加无理数的区别。','第一项是 0；第二项恢复被开方数；第三项若为有理数，减去 '+n+' 就与该平方根无理矛盾。');})
    ]),
    L('BOSS 实数分类','','先化简确实可以化简的根式。涉及无理数的运算，检查是否抵消或乘零，再用有理数的封闭性判断。','先化简，再判断类别。','比较 √5 + 2 和 √5 × √5',
      '√5 不是有理数。|加上 2 不可能把它变成有理数。|自乘却得到 5，是有理数。','两个无理数相乘的结果未必是无理数。',[0,1,2,3,4])
  ]);


  global.MathContent.register('alg1', {
    id: 'alg1', slug: 'algebra', title: '代数1', order: 12,
    khanRef: '可汗中文版 · 代数1', khanUrl: 'https://zh.khanacademy.org/math/algebra',
    realm: { ascend: '代数天阙', galaxy: '代数星河' }, units: units, skills: skills
  });
})(window);
