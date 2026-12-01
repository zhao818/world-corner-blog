/* Math Quest curriculum data. Content is original and organized by Khan Academy topic sequence. */
(function (global) {
  'use strict';

  var skill = {
    ratio: 'ratio_basics', simplify: 'ratio_simplify', table: 'ratio_table', rate: 'unit_rate',
    percentVisual: 'percent_visual', percentConvert: 'percent_convert', percentOf: 'percent_of',
    percentChange: 'percent_change', proportion: 'direct_proportion',
    negativeLine: 'negative_position', opposite: 'opposite_absolute', compare: 'negative_compare',
    add: 'negative_add', subtract: 'negative_subtract', multiply: 'negative_multiply',
    variable: 'variable_evaluate', likeTerms: 'combine_like_terms', oneStep: 'equation_one_step',
    twoStep: 'equation_two_step', parentheses: 'parentheses_inequality'
  };

  function lesson(intro, formulaHtml, exampleTitle, exampleSteps, tip) {
    return { intro: intro, formulaHtml: formulaHtml, exampleTitle: exampleTitle, exampleSteps: exampleSteps, tip: tip };
  }

  function level(unitId, index, id, title, icon, skills, isBoss, les) {
    return {
      id: id, unitId: unitId, index: index, title: title, icon: icon, isBoss: !!isBoss,
      skills: skills, questionCount: isBoss ? 6 : 4, lesson: les
    };
  }

  var units = [
    {
      id: 'u1_ratios', order: 1, theme: 'green', badgeId: 'badge_u1',
      title: '第 1 单元：比、比例与百分数',
      subtitle: '从比较两组数量，到解决折扣、税率和正比例问题。',
      khanRef: 'Khan 6th Grade · Unit 1-3', khanUrl: 'https://www.khanacademy.org/math/cc-sixth-grade-math',
      guidebook: [
        { title: '比：按顺序比较两种数量', body: 'a:b 表示 a 与 b 的比较，顺序很重要；化简比时，两项同时除以相同的公因数。' },
        { title: '单位率：每 1 单位对应多少', body: '把比较关系化成“每 1 个”的数量，例如每件单价或每小时速度。' },
        { title: '百分数：以 100 为基准', body: '百分数可以写成分母为 100 的分数，也可以写成小数。求一个数的百分之几，用乘法。' },
        { title: '正比例：比值保持不变', body: '若 y/x 固定，则 x 与 y 成正比例；比例表中的对应值可以按同一个倍数缩放。' }
      ],
      levels: [
        level('u1_ratios', 1, 'u1_l1', '认识“比”', '⚖️', [skill.ratio], false, lesson('比用来比较两种数量。写比时，先看清题目中的数量顺序。', '<span class="m-var">a</span> : <span class="m-var">b</span> = 前项 : 后项', '水果篮里的比', ['有 6 个苹果、3 个梨。', '苹果与梨的比是 6:3。', '比值相同，但 6:3 还可以继续化简。'], '先确认“谁比谁”，交换顺序会得到不同的比。')),
        level('u1_ratios', 2, 'u1_l2', '等值比与化简比', '🔍', [skill.simplify], false, lesson('比的前项和后项同时乘或除同一个非零数，比值不变。', '<span class="m-frac"><span class="m-num">a</span><span class="m-den">b</span></span> = <span class="m-frac"><span class="m-num">ka</span><span class="m-den">kb</span></span>', '化简 12:18', ['12 和 18 的最大公因数是 6。', '前后项同时除以 6。', '12:18 = 2:3。'], '化简比要让两个整数没有大于 1 的公因数。')),
        level('u1_ratios', 3, 'u1_l3', '比例表格推理', '📊', [skill.table], false, lesson('比例表中，每一行的两个量保持同一个比值。', '若 <span class="m-var">y</span>/<span class="m-var">x</span> 不变，则两量成比例。', '果汁配比表', ['2 杯浓缩汁配 5 杯水。', '4 杯浓缩汁是原来的 2 倍。', '水也要乘 2，得到 10 杯。'], '表格的一列乘几，另一列也要乘几。')),
        level('u1_ratios', 4, 'u1_l4', '单位率（单价与速度）', '🚲', [skill.rate], false, lesson('单位率表示每一个单位对应的数量。', '单位率 = 总量 ÷ 单位数', '计算每本单价', ['4 本练习册共 28 元。', '每本价格 = 28 ÷ 4。', '所以每本 7 元。'], '留意单位：元/本、千米/时等。')),
        level('u1_ratios', 5, 'u1_l5', '百分数的直观意义', '🟩', [skill.percentVisual], false, lesson('百分数表示把整体平均分成 100 份后所占的份数。', '25% = 每 100 份中的 25 份', '给方格涂色', ['一个整体平均分成 10 格。', '每格代表整体的 10%。', '涂 4 格就是 40%。'], '先看每格代表百分之几，再数格子。')),
        level('u1_ratios', 6, 'u1_l6', '分数小数百分数互化', '🔁', [skill.percentConvert], false, lesson('分数除以分母可化成小数；小数乘 100% 可写成百分数。', '1/4 = 0.25 = 25%', '把 3/5 化成百分数', ['3 ÷ 5 = 0.6。', '0.6 × 100% = 60%。', '所以 3/5 = 60%。'], '化百分数时，小数点向右移动两位并加上 %。')),
        level('u1_ratios', 7, 'u1_l7', '求一个数的百分之几', '🧮', [skill.percentOf], false, lesson('求一个数的百分之几，把百分数化成小数后相乘。', '部分 = 整体 × 百分率', '求 80 的 25%', ['25% = 0.25。', '80 × 0.25 = 20。', '所以 80 的 25% 是 20。'], '“的”常常提示乘法。')),
        level('u1_ratios', 8, 'u1_l8', '折扣涨价与税率', '🏷️', [skill.percentChange], false, lesson('折扣、涨价和税费都可以用“原量 × 百分率”计算变化量。', '折后价 = 原价 × (1 − 折扣率)', '100 元商品打八折', ['八折表示付原价的 80%。', '100 × 0.8 = 80。', '折后价是 80 元。'], '打八折是付 80%，不是减去 80 元。')),
        level('u1_ratios', 9, 'u1_l9', '正比例关系', '📈', [skill.proportion], false, lesson('两量成正比例时，它们的比值固定；一量扩大几倍，另一量也扩大几倍。', '<span class="m-var">y</span> = <span class="m-var">k</span><span class="m-var">x</span>', '路程与时间', ['速度固定为每小时 6 千米。', '走 2 小时：6 × 2 = 12 千米。', '走 5 小时：6 × 5 = 30 千米。'], '检验两个量的比值是否保持不变。')),
        level('u1_ratios', 10, 'u1_l10', '单元 BOSS：比与百分数综合试炼', '🏆', [skill.table, skill.percentOf, skill.percentChange, skill.proportion], true, lesson('综合运用比、单位率和百分数解决实际问题。', '先找对应关系，再选择乘法或除法。', '配方与优惠', ['先按配比放大各项数量。', '再计算总价的折扣或税额。', '检查答案的单位和数量级。'], 'BOSS 题可以拆成小步骤，逐项检查。'))
      ]
    },
    {
      id: 'u2_negatives', order: 2, theme: 'blue', badgeId: 'badge_u2',
      title: '第 2 单元：负数与有理数', subtitle: '用数轴理解方向、大小，以及负数的四则运算。',
      khanRef: 'Khan 6th–7th Grade · Negative Numbers', khanUrl: 'https://www.khanacademy.org/math/cc-seventh-grade-math',
      guidebook: [
        { title: '数轴：方向和距离', body: '0 右边是正数，左边是负数；离 0 的距离叫绝对值。' },
        { title: '比较负数', body: '数轴上越靠右的数越大，所以 -2 大于 -5。' },
        { title: '负数加减', body: '加负数向左走，减负数等于加它的相反数。' },
        { title: '负数乘除', body: '同号得正、异号得负；先算绝对值，再确定符号。' }
      ],
      levels: [
        level('u2_negatives', 1, 'u2_l1', '认识负数与数轴定位', '🌡️', [skill.negativeLine], false, lesson('负数表示比 0 小的量，可以表示温度、海拔或方向。', '左边 <span class="m-var">←</span> 负数 · 0 · 正数 <span class="m-var">→</span>', '定位 -3', ['从 0 出发。', '向左移动 3 格。', '到达 -3。'], '数轴越向右，数值越大。')),
        level('u2_negatives', 2, 'u2_l2', '相反数与绝对值', '🪞', [skill.opposite], false, lesson('相反数到 0 的距离相等、方向相反；绝对值表示到 0 的距离。', '|−<span class="m-var">a</span>| = |<span class="m-var">a</span>|', '看 -4 的相反数和绝对值', ['-4 的相反数是 4。', '-4 到 0 的距离是 4。', '所以 |-4| = 4。'], '绝对值不会是负数。')),
        level('u2_negatives', 3, 'u2_l3', '负数大小与温差', '❄️', [skill.compare], false, lesson('比较负数可以在数轴上判断：越靠右越大。', '−2 > −5', '比较 -2°C 和 -5°C', ['在数轴上标出 -5 和 -2。', '-2 位于 -5 的右侧。', '因此 -2 > -5。'], '负号后数字的绝对值越大，数反而越小。')),
        level('u2_negatives', 4, 'u2_l4', '负数加减法', '➕', [skill.add, skill.subtract], false, lesson('把加法看成数轴移动：加正数向右，加负数向左。', '<span class="m-var">a</span> − (−<span class="m-var">b</span>) = <span class="m-var">a</span> + <span class="m-var">b</span>', '计算 -2 + 5', ['从 -2 开始。', '向右移动 5 格。', '到达 3。'], '减去一个负数，等于加上它的相反数。')),
        level('u2_negatives', 5, 'u2_l5', '负数乘除法', '✖️', [skill.multiply], false, lesson('负数乘除先算绝对值，再按符号规律确定正负。', '同号得正；异号得负', '计算 (-3) × 4', ['绝对值：3 × 4 = 12。', '一正一负，结果为负。', '所以答案是 -12。'], '乘法和除法使用相同的符号规律。')),
        level('u2_negatives', 6, 'u2_l6', '单元 BOSS：负数综合试炼', '🏆', [skill.add, skill.multiply, skill.negativeLine], true, lesson('综合使用数轴、加减法和符号规律。', '先处理括号，再按运算顺序计算。', '温度变化与运算', ['把温度变化写成有符号的数。', '在数轴上移动或分步运算。', '最后检查正负号是否符合情境。'], '用数轴复核加减结果，符号规律复核乘除结果。'))
      ]
    },
    {
      id: 'u3_equations', order: 3, theme: 'purple', badgeId: 'badge_u3',
      title: '第 3 单元：代数表达式与一元一次方程', subtitle: '把文字变成表达式，用平衡思维解方程。',
      khanRef: 'Khan 7th–8th Grade · Equations', khanUrl: 'https://www.khanacademy.org/math/pre-algebra/xb4832e56:equations-expressions-inequalities',
      guidebook: [
        { title: '字母表示数', body: '用字母代表未知或可变的数；代入具体数值即可求表达式的值。' },
        { title: '合并同类项', body: '只有字母部分相同的项才能合并；分配律帮助去括号。' },
        { title: '方程像天平', body: '等号两边同时做相同运算，等式仍然成立。' },
        { title: '不等式', body: '两边同乘或同除负数时，不等号方向需要反转。' }
      ],
      levels: [
        level('u3_equations', 1, 'u3_l1', '用字母表示数与求值', '🔤', [skill.variable], false, lesson('字母可以表示未知数。把已知数代入表达式，再按运算顺序求值。', '若 <span class="m-var">x</span> = 4，则 3<span class="m-var">x</span> + 2 = 14', '代入 x = 5', ['表达式为 2x + 3。', '代入 x = 5：2 × 5 + 3。', '结果是 13。'], '代入负数时，建议给数值加括号。')),
        level('u3_equations', 2, 'u3_l2', '合并同类项与分配律', '🧩', [skill.likeTerms], false, lesson('同类项的字母部分相同，只需合并系数。分配律把括号外的因数乘到每一项。', 'a<span class="m-var">x</span> + b<span class="m-var">x</span> = (a+b)<span class="m-var">x</span>', '化简 3x + 2x - 4', ['3x 和 2x 是同类项。', '合并后是 5x - 4。'], '常数项只能和常数项合并。')),
        level('u3_equations', 3, 'u3_l3', '一步方程：天平平衡', '⚖️', [skill.oneStep], false, lesson('解方程时，等号两边同时做相同运算，保持平衡。', '<span class="m-var">x</span> + 7 = 12  →  <span class="m-var">x</span> = 5', '解 x - 4 = 9', ['等号两边都加 4。', '得到 x = 13。', '代回：13 - 4 = 9。'], '用逆运算隔离未知数。')),
        level('u3_equations', 4, 'u3_l4', '两步方程：移项求解', '🪜', [skill.twoStep], false, lesson('先用逆运算去掉加减项，再去掉未知数前的乘数。', '3<span class="m-var">x</span> + 2 = 14  →  3<span class="m-var">x</span> = 12  →  <span class="m-var">x</span> = 4', '解 2x + 5 = 17', ['两边减 5：2x = 12。', '两边除以 2：x = 6。', '代回原式检查。'], '按相反的运算顺序撤销运算。')),
        level('u3_equations', 5, 'u3_l5', '含括号方程与不等式', '📐', [skill.parentheses], false, lesson('先使用分配律去括号；不等式两边乘除负数时要反向。', '−2<span class="m-var">x</span> < 6  →  <span class="m-var">x</span> > −3', '解 2(x + 3) = 14', ['分配律：2x + 6 = 14。', '两边减 6：2x = 8。', '两边除以 2：x = 4。'], '负数乘除不等式两边时，记得翻转符号。')),
        level('u3_equations', 6, 'u3_l6', '单元 BOSS：代数启蒙终极试炼', '🏆', [skill.variable, skill.likeTerms, skill.oneStep, skill.twoStep], true, lesson('把表达式化简、代入和方程求解组合起来。', '去括号 → 合并同类项 → 逆运算求解 → 代回检查', '综合方程', ['先整理两边的表达式。', '用相同运算保持等式平衡。', '求得未知数后代回原式验证。'], '步骤拼块要按逻辑顺序放置，最后检查等式。'))
      ]
    }
  ];

  var stages = [
    { id: 'stage_middle', order: 1, title: '初中数学基础', enTitle: 'Middle School Math · Pre-algebra', grades: '6–8 年级 / Pre-algebra', status: 'live', khanUrl: 'https://www.khanacademy.org/math/pre-algebra', desc: '从比、比例和百分数出发，逐步学习负数、有理数、代数表达式与方程。', topics: [{ name: '比、比例与百分数', playable: true }, { name: '负数与有理数', playable: true }, { name: '代数表达式与方程', playable: true }, { name: '几何与统计', playable: false }] },
    { id: 'stage_algebra1', order: 2, title: '代数 I', enTitle: 'Algebra 1', grades: '高中起步 / Algebra 1', status: 'soon', khanUrl: 'https://www.khanacademy.org/math/algebra', desc: '从线性方程和函数开始，扩展到二次关系、多项式与建模。', topics: [{ name: '线性方程与不等式', playable: false }, { name: '函数与方程组', playable: false }, { name: '指数与多项式', playable: false }, { name: '二次方程', playable: false }] },
    { id: 'stage_geometry', order: 3, title: '高中几何', enTitle: 'High School Geometry', grades: '高中 / Geometry', status: 'soon', khanUrl: 'https://www.khanacademy.org/math/geometry', desc: '学习几何证明、全等与相似、圆、坐标几何和立体图形。', topics: [{ name: '几何基础与证明', playable: false }, { name: '全等与相似', playable: false }, { name: '圆与解析几何', playable: false }, { name: '立体几何', playable: false }] },
    { id: 'stage_algebra2', order: 4, title: '代数 II', enTitle: 'Algebra 2', grades: '高中进阶 / Algebra 2', status: 'soon', khanUrl: 'https://www.khanacademy.org/math/algebra2', desc: '深入研究多项式、复数、指数对数、函数变换和三角关系。', topics: [{ name: '多项式与复数', playable: false }, { name: '指数与对数', playable: false }, { name: '函数变换', playable: false }, { name: '有理函数与三角', playable: false }] },
    { id: 'stage_trig_precalc', order: 5, title: '三角函数与预备微积分', enTitle: 'Trigonometry & Precalculus', grades: '高中拓展 / Precalculus', status: 'soon', khanUrl: 'https://www.khanacademy.org/math/precalculus', desc: '衔接高等数学，学习三角函数、向量、复数、极限与函数分析。', topics: [{ name: '三角函数与恒等式', playable: false }, { name: '向量与矩阵', playable: false }, { name: '复数与参数曲线', playable: false }, { name: '极限与连续', playable: false }] }
  ];

  var badges = [
    { id: 'first_step', icon: '👣', name: '迈出第一步', desc: '完成你的第一关。' },
    { id: 'first_perfect', icon: '💯', name: '完美首秀', desc: '首次零失误通关。' },
    { id: 'streak_3', icon: '🔥', name: '三日连学', desc: '连续学习 3 天。' },
    { id: 'mistake_hunter', icon: '🎯', name: '错题猎手', desc: '通过复习掌握一道错题。' },
    { id: 'badge_u1', icon: '📊', name: '比例开拓者', desc: '完成比、比例与百分数单元。' },
    { id: 'badge_u2', icon: '🌡️', name: '负数探险家', desc: '完成负数与有理数单元。' },
    { id: 'badge_u3', icon: '🧩', name: '代数启蒙者', desc: '完成代数表达式与方程单元。' }
  ];

  var quests = [
    { id: 'quest_levels', title: '完成 2 关新课', target: 2, metric: 'levelsToday' },
    { id: 'quest_xp', title: '获得 40 XP', target: 40, metric: 'xpToday' },
    { id: 'quest_review', title: '完成 1 次错题复习', target: 1, metric: 'reviewsToday' }
  ];

  function getAllLevels() {
    var all = [];
    units.forEach(function (u) { u.levels.forEach(function (l) { all.push(l); }); });
    return all;
  }
  function getLevelById(id) {
    var all = getAllLevels();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function getUnitById(id) {
    for (var i = 0; i < units.length; i++) if (units[i].id === id) return units[i];
    return null;
  }
  function getUnitByLevelId(levelId) {
    var l = getLevelById(levelId);
    return l ? getUnitById(l.unitId) : null;
  }
  function getBadgeById(id) {
    for (var i = 0; i < badges.length; i++) if (badges[i].id === id) return badges[i];
    return null;
  }

  global.MathCurriculum = {
    STAGES: stages, UNITS: units, BADGES: badges, DAILY_QUESTS: quests,
    getAllLevels: getAllLevels, getLevelById: getLevelById, getUnitById: getUnitById,
    getUnitByLevelId: getUnitByLevelId, getBadgeById: getBadgeById
  };
})(window);
