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
      khanRef: '可汗中文版 · 六年级（比与百分数）', khanUrl: 'https://zh.khanacademy.org/math/cc-sixth-grade-math',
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
      khanRef: '可汗中文版 · 七年级第 1 单元（有理数）', khanUrl: 'https://zh.khanacademy.org/math/cc-seventh-grade-math',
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
      khanRef: '可汗中文版 · 七年级 / 初级代数（整式与方程）', khanUrl: 'https://zh.khanacademy.org/math/pre-algebra',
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
    },
    {
      id: 'u4_geometry', order: 4, theme: 'teal', badgeId: 'badge_u4',
      title: '第 4 单元：几何基础与勾股定理',
      subtitle: '从三角形内角和与面积，一路掌握勾股定理的核心直觉。',
      khanRef: '可汗中文版 · 八年级第 1 单元（三角形与勾股）', khanUrl: 'https://zh.khanacademy.org/math/cc-eighth-grade-math',
      guidebook: [
        { title: '三角形内角和', body: '任意三角形的三个内角相加都是 180°；已知两个角，可以用 180° 减去它们求第三个角。' },
        { title: '面积与周长', body: '周长是图形边长的总和；三角形面积等于底乘高再除以 2，平行四边形面积等于底乘高。' },
        { title: '圆周率 π', body: '圆周长 C = 2πr，圆面积 A = πr²；答案可保留为含 π 的形式。' },
        { title: '勾股定理', body: '直角三角形两条直角边为 a、b，斜边为 c，则 a²+b²=c²。' }
      ],
      levels: [
        level('u4_geometry', 1, 'u4_l1', '角度与三角形内角和', '📐', ['angle_sum'], false, lesson('三角形三个内角的和恒为 180°。已知两个角，就能求出第三个角。', 'A + B + C = 180°', '求三角形第三个角', ['已知两个角是 55° 和 65°。', '先把已知角相加：55° + 65° = 120°。', '第三个角是 180° − 120° = 60°。'], '三角形内角和固定为 180°。')),
        level('u4_geometry', 2, 'u4_l2', '图形周长与面积', '🧱', ['area_perimeter'], false, lesson('周长是边长总和；面积用底和垂直高度计算。', '三角形面积 = 底 × 高 ÷ 2', '计算三角形面积', ['底为 8，高为 5。', '底乘高：8 × 5 = 40。', '三角形面积是 40 ÷ 2 = 20。'], '平行四边形面积不需要除以 2。')),
        level('u4_geometry', 3, 'u4_l3', '圆的周长与面积', '⭕', ['circle_measure'], false, lesson('圆周长和圆面积都可以用 π 表示，先看清题目问的是哪一个。', '圆周长 = 2πr；圆面积 = πr²', '半径为 3 的圆', ['周长公式是 2πr。', '代入 r = 3：2 × π × 3。', '周长为 6π。'], '面积公式中的半径要平方。')),
        level('u4_geometry', 4, 'u4_l4', '勾股定理：求斜边', '🔺', ['pythagorean_hyp'], false, lesson('直角三角形的两条直角边平方和，等于斜边的平方。', 'a² + b² = c²', '直角边为 3 和 4', ['代入勾股定理：3² + 4² = c²。', '计算平方和：9 + 16 = 25。', '所以斜边 c = 5。'], '斜边是直角的对边，也是最长边。')),
        level('u4_geometry', 5, 'u4_l5', '勾股定理：求直角边与判定', '🧭', ['pythagorean_leg'], false, lesson('已知斜边和一条直角边，可用平方差求另一条直角边；最长边平方等于另两边平方和时是直角三角形。', 'a² + b² = c²', '斜边为 13，一条直角边为 5', ['设另一条直角边为 x。', 'x² + 5² = 13²，所以 x² = 144。', '因此 x = 12。'], '斜边必须是三条边中的最长边。')),
        level('u4_geometry', 6, 'u4_l6', '单元 BOSS：几何与勾股综合试炼', '🏆', ['angle_sum', 'area_perimeter', 'circle_measure', 'pythagorean_hyp', 'pythagorean_leg'], true, lesson('综合运用角度、面积、圆和勾股定理。', '按题目选择对应公式，再代入已知量。', '几何综合挑战', ['先标出已知角、长度和图形类型。', '选择公式并代入数值。', '检查单位、平方和斜边位置。'], '把图形信息写出来，再逐步计算。'))
      ]
    },
    {
      id: 'u5_algebra1', order: 5, theme: 'blue', badgeId: 'badge_u5',
      title: '第 5 单元：函数入门与代数 I',
      subtitle: '迈入高中数学：玩转平面坐标系、斜率截距、函数、方程组与二次分解。',
      khanRef: '可汗中文版 · 代数基础 / 代数1（函数与方程组）', khanUrl: 'https://zh.khanacademy.org/math/algebra',
      guidebook: [
        { title: '平面直角坐标系', body: '点用有序数对 (x, y) 表示；先沿 x 轴，再沿 y 轴定位，坐标符号决定所在象限。' },
        { title: '一次函数', body: 'y = kx + b 中，k 是斜率，b 是 y 轴截距；斜率表示 x 每变化 1 时 y 的变化量。' },
        { title: '函数映射', body: '函数 f(x) 把输入 x 映射为唯一输出；求 f(x) 时把输入代入表达式。' },
        { title: '方程组与因式分解', body: '方程组的解要同时满足每个方程；x²+bx+c 可尝试写成 (x+p)(x+q)。' }
      ],
      levels: [
        level('u5_algebra1', 1, 'u5_l1', '平面坐标系与象限', '📍', ['coord_quadrant'], false, lesson('平面上的点用 (x, y) 表示。x 决定左右，y 决定上下。', '先横坐标 x，再纵坐标 y', '定位点 (−2, 3)', ['从原点出发，沿 x 轴向左 2 格。', '再向上移动 3 格。', '横坐标为负、纵坐标为正，点在第二象限。'], '坐标顺序不能交换。')),
        level('u5_algebra1', 2, 'u5_l2', '斜率与截距（y = kx + b）', '📈', ['slope_intercept'], false, lesson('在 y = kx + b 中，k 表示斜率，b 表示直线与 y 轴交点的纵坐标。', 'y = kx + b', '识别 y = 2x − 3', ['比较 y = 2x − 3 与 y = kx + b。', 'x 的系数是 2，所以斜率 k = 2。', '常数项是 −3，所以 y 轴截距 b = −3。'], '斜率看 x 的系数，截距看常数项。')),
        level('u5_algebra1', 3, 'u5_l3', '函数概念与 f(x) 求值', '⚙️', ['function_eval'], false, lesson('函数把输入 x 映射到唯一的输出 f(x)。求值时把输入代入表达式。', 'f(x) = 2x + 1', '求 f(3)', ['把 x 替换为 3。', '计算 2 × 3 + 1。', '所以 f(3) = 7。'], 'f(3) 表示输入 3 后的函数值。')),
        level('u5_algebra1', 4, 'u5_l4', '二元一次方程组求解', '🔗', ['linear_system'], false, lesson('方程组的解是同时满足两个方程的一组数。可以用消元或代入法求解。', 'x + y = S；x − y = D', '解 x + y = 11，x − y = 3', ['两个方程相加，消去 y。', '得到 2x = 14，所以 x = 7。', '代回第一个方程，得到 y = 4。'], '消元时，对等式两边做相同运算。')),
        level('u5_algebra1', 5, 'u5_l5', '二次方程初探与因式分解', '✨', ['quadratic_factor'], false, lesson('二次三项式 x²+bx+c 有时可以分解为两个一次因式的乘积。', 'x² + (p+q)x + pq = (x+p)(x+q)', '分解 x² + 5x + 6', ['找两个数，它们的和是 5。', '这两个数的积是 6：2 和 3。', '所以 x² + 5x + 6 = (x+2)(x+3)。'], '检查两数的和与积是否分别对应系数和常数项。')),
        level('u5_algebra1', 6, 'u5_l6', '单元 BOSS：代数 I 终极试炼', '🏆', ['coord_quadrant', 'slope_intercept', 'function_eval', 'linear_system', 'quadratic_factor'], true, lesson('综合运用坐标、一次函数、函数求值、方程组和因式分解。', '识别结构 → 选择方法 → 代入验证', '代数 I 综合挑战', ['先判断题目属于坐标、函数还是方程组。', '选取对应规则并逐步求解。', '把结果代回原题验证。'], '逐题读清所求的量，再选择合适的方法。'))
      ]
    }
  ];

  // 严格核对手机可汗学院中文版 App「数学」官方目录顺序：
  // 六年级 → 七年级 → 八年级 → 初级代数 → 代数基础 → 代数1 → 代数2 → 基础几何 → 高中几何 → 三角函数
  var stages = [
    { id: 'stage_early', order: -1, title: '幼儿园至二年级', enTitle: 'Kindergarten · Grades 1–2', grades: '可汗中文版 · 数感起步', status: 'live', khanUrl: 'https://zh.khanacademy.org/math/cc-kindergarten-math', desc: '幼儿园、一年级和二年级共 19 个单元。从数数、比较大小学到加减法、位值和基本图形。', topics: [{ name: '数数和比较', playable: true }, { name: '加减法与位值', playable: true }, { name: '时间、钱币和图形', playable: true }] },
    { id: 'stage_primary', order: 0, title: '三年级至五年级', enTitle: 'Grades 3–5', grades: '可汗中文版 · 小学进阶', status: 'live', khanUrl: 'https://zh.khanacademy.org/math/zh-grade-3', desc: '三至五年级共 33 个单元，逐步练习乘除法、分数与小数、几何和统计。', topics: [{ name: '乘除法与运算', playable: true }, { name: '分数与小数', playable: true }, { name: '几何与统计', playable: true }] },
    { id: 'stage_g6', order: 1, title: '六年级（小学衔接初中）', enTitle: 'Grade 6', grades: '可汗中文版 · 六年级', status: 'live', khanUrl: 'https://zh.khanacademy.org/math/zh-grade-6', desc: '9 个单元全部上线：分数乘法、分数除法、比、圆、百分数、扇形统计图、圆柱与圆锥、比例、整理和复习。另有「初中核心」精编单元「比、比例与百分数」。', topics: [{ name: '分数乘除法', playable: true }, { name: '比与比例', playable: true }, { name: '圆与扇形统计图', playable: true }] },
    { id: 'stage_g7', order: 2, title: '七年级（有理数与方程）', enTitle: 'Grade 7', grades: '可汗中文版 · 七年级', status: 'live', khanUrl: 'https://zh.khanacademy.org/math/zh-grade-7', desc: '10 个单元全部上线：有理数、整式的加减、一元一次方程、几何图形初步、相交线与平行线、实数、平面直角坐标系、二元一次方程组、不等式与不等式组、数据的收集整理与描述。', topics: [{ name: '有理数与数轴', playable: true }, { name: '整式与一元一次方程', playable: true }, { name: '方程组与不等式', playable: true }] },
    { id: 'stage_g8', order: 3, title: '八年级（三角形与勾股定理）', enTitle: 'Grade 8', grades: '可汗中文版 · 八年级', status: 'live', khanUrl: 'https://zh.khanacademy.org/math/zh-grade-8', desc: '10 个单元全部上线：三角形、全等三角形、轴对称、整式的乘法与因式分解、分式、二次根式、勾股定理、平行四边形、一次函数、数据的分析。', topics: [{ name: '三角形与全等', playable: true }, { name: '因式分解与分式', playable: true }, { name: '勾股定理与一次函数', playable: true }] },
    { id: 'stage_arith', order: 3.5, title: '算术专题', enTitle: 'Arithmetic', grades: '可汗中文版 · 专项复习', status: 'live', khanUrl: 'https://zh.khanacademy.org/math/arithmetic-home', desc: '6 个单元，集中练习加减、乘除、负数、分数和小数。', topics: [{ name: '加减与乘除', playable: true }, { name: '负数', playable: true }, { name: '分数与小数', playable: true }] },
    { id: 'stage_prealg_basics', order: 4, title: '初级代数 → 代数基础 → 代数1', enTitle: 'Pre-algebra · Algebra Basics · Algebra 1', grades: '可汗中文版 · 代数主线', status: 'live', khanUrl: 'https://zh.khanacademy.org/math/pre-algebra', desc: '三门课程全部上线：初级代数 15 个单元、代数基础 8 个单元、代数1 17 个单元（含因式分解、二次方程、无理数）。', topics: [{ name: '因数倍数与比率', playable: true }, { name: '方程、不等式与函数', playable: true }, { name: '因式分解与二次方程', playable: true }] },
    { id: 'stage_alg2', order: 5, title: '代数2', enTitle: 'Algebra 2', grades: '可汗中文版 · 高中代数进阶', status: 'live', khanUrl: 'https://zh.khanacademy.org/math/algebra2', desc: '13 个单元全部上线：函数、复数、多项式、根与系数、有理函数关系、指数增长与衰变、指数与对数、三角函数、高等方程与函数、级数、建模、圆锥曲线。', topics: [{ name: '多项式与复数', playable: true }, { name: '指数与对数函数', playable: true }, { name: '有理函数与变换', playable: true }] },
    { id: 'stage_geom', order: 6, title: '基础几何 → 高中几何', enTitle: 'Basic Geometry · High School Geometry', grades: '可汗中文版 · 几何专精', status: 'live', khanUrl: 'https://zh.khanacademy.org/math/geometry', desc: '基础几何 8 个单元 + 高中几何 9 个单元全部上线：几何变换、全等与相似证明、解析几何、圆锥曲线、圆与立体几何。', topics: [{ name: '几何变换与全等', playable: true }, { name: '相似三角形证明', playable: true }, { name: '圆与解析几何', playable: true }] },
    { id: 'stage_trig', order: 7, title: '三角函数', enTitle: 'Trigonometry', grades: '可汗中文版 · 三角专题', status: 'live', khanUrl: 'https://zh.khanacademy.org/math/trigonometry', desc: '4 个单元全部上线：直角三角形与三角比、单位圆与弧度制、正弦函数图像与建模、正弦定理与余弦定理、反三角函数、三角方程与恒等式。', topics: [{ name: '直角三角形三角比', playable: true }, { name: '单位圆与弧度制', playable: true }, { name: '三角恒等式与图像', playable: true }] }
  ];

  var badges = [
    { id: 'first_step', icon: '👣', name: '迈出第一步', desc: '完成你的第一关。' },
    { id: 'first_perfect', icon: '💯', name: '完美首秀', desc: '首次零失误通关。' },
    { id: 'streak_3', icon: '🔥', name: '三日连学', desc: '连续学习 3 天。' },
    { id: 'mistake_hunter', icon: '🎯', name: '错题猎手', desc: '通过复习掌握一道错题。' },
    { id: 'badge_u1', icon: '📊', name: '比例开拓者', desc: '完成比、比例与百分数单元。' },
    { id: 'badge_u2', icon: '🌡️', name: '负数探险家', desc: '完成负数与有理数单元。' },
    { id: 'badge_u3', icon: '🧩', name: '代数启蒙者', desc: '完成代数表达式与方程单元。' },
    { id: 'badge_u4', icon: '🔺', name: '勾股建筑师', desc: '完成几何基础与勾股定理单元。' },
    { id: 'badge_u5', icon: '📈', name: '函数领航员', desc: '完成函数入门与代数 I 单元。' }
  ];

  var quests = [
    { id: 'quest_levels', title: '完成 2 关新课', target: 2, metric: 'levelsToday' },
    { id: 'quest_xp', title: '获得 40 点经验', target: 40, metric: 'xpToday' },
    { id: 'quest_review', title: '完成 1 次错题复习', target: 1, metric: 'reviewsToday' }
  ];

  // ====== 课程扩展：content-index.js 只保留课程/单元骨架，关卡明细在 js/content-levels/<course>.js ======
  // 上面 5 个单元保留原有 ID（老存档不变），作为「初中核心」课程；新课程按可汗目录顺序排在后面。
  var index = global.MathContentIndex || { courses: [] };
  var THEMES = ['green', 'blue', 'purple', 'teal'];
  var SKILL_COURSE = Object.create(null);
  var COURSES = [{
    id: 'core', slug: '', title: '初中核心 · 六至八年级', order: 9, builtin: true,
    khanRef: '可汗中文版 · 六至八年级精编', khanUrl: 'https://zh.khanacademy.org/math',
    units: units.map(function (u) { return u.id; })
  }];
  units.forEach(function (u) { u.courseId = 'core'; u.levels.forEach(function (l) { l.skills.forEach(function (s) { SKILL_COURSE[s] = 'core'; }); }); });
  // 课程 id 按长度降序，供技能前缀推导 fallback（如 alg1_/alg2_、g1_/g10_）
  var COURSE_ID_PREFIXES = [];
  (index.courses || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); }).forEach(function (c, ci) {
    COURSES.push({
      id: c.id, slug: c.slug || '', title: c.title, order: c.order || 0, realm: c.realm || null, optional: c.optional === true,
      khanRef: c.khanRef || '', khanUrl: c.khanUrl || '', levelCount: c.levelCount,
      units: c.units.map(function (u) { return u.id; })
    });
    COURSE_ID_PREFIXES.push(c.id);
    c.units.forEach(function (iu, ui) {
      var legacyLevels = Array.isArray(iu.levels) ? iu.levels : [];
      var unit = {
        id: iu.id, courseId: c.id, order: (ci + 2) * 100 + ui, theme: iu.theme || THEMES[(ci + ui) % THEMES.length],
        badgeId: iu.id + '_badge', title: iu.title, subtitle: iu.subtitle || '', realm: iu.realm || null,
        icon: iu.icon || '', landmarks: iu.landmarks || null, badgeName: iu.badgeName || '',
        khanRef: c.optional ? '原创选修' : (c.khanRef || '可汗中文版') + (iu.khanTitle ? ' · ' + iu.khanTitle : ''),
        khanUrl: (c.khanUrl || '') + (iu.khan ? '/' + iu.khan : ''),
        levelCount: Number(iu.levelCount) || legacyLevels.length,
        levelTitles: Array.isArray(iu.levelTitles) ? iu.levelTitles.slice() : legacyLevels.map(function (l) { return l.title; }),
        levels: []
      };
      units.push(unit);
      badges.push({ id: unit.badgeId, icon: iu.icon || '🏅', name: iu.badgeName || (iu.title + '通关'),
        desc: '完成「' + iu.title + '」单元的 BOSS 试炼。' });
    });
  });
  COURSE_ID_PREFIXES.sort(function (a, b) { return b.length - a.length; });

  var levelIndex = Object.create(null);
  var unitIndex = Object.create(null);
  var badgeIndex = Object.create(null);
  var courseIndex = Object.create(null);
  var allLevels = [];
  var levelState = Object.create(null);
  levelState.core = true;
  units.forEach(function (u) { unitIndex[u.id] = u; });
  badges.forEach(function (b) { badgeIndex[b.id] = b; });
  COURSES.forEach(function (c) { courseIndex[c.id] = c; });

  function rebuildLevelIndex() {
    levelIndex = Object.create(null);
    allLevels = [];
    units.forEach(function (u) {
      (u.levels || []).forEach(function (l) { levelIndex[l.id] = l; allLevels.push(l); });
    });
  }
  rebuildLevelIndex();

  function levelCountOf(u) {
    if (Array.isArray(u.levels) && u.levels.length) return u.levels.length;
    var n = Number(u.levelCount);
    if (n > 0) return n;
    return Array.isArray(u.levelTitles) ? u.levelTitles.length : 0;
  }
  // 未加载关卡索引时按单元确定性规则推导（content-tool check 会校验每条真实关卡都符合该规则）
  function levelIdAt(u, i) {
    if (Array.isArray(u.levels) && u.levels[i]) return u.levels[i].id;
    var total = levelCountOf(u), n = i + 1;
    return u.id + (n === total ? '_boss' : '_l' + n);
  }
  function levelTitleAt(u, i) {
    if (Array.isArray(u.levels) && u.levels[i]) return u.levels[i].title;
    return (u.levelTitles && u.levelTitles[i]) || u.title || '';
  }
  function levelIsBossAt(u, i) {
    if (Array.isArray(u.levels) && u.levels[i]) return !!u.levels[i].isBoss;
    return i === levelCountOf(u) - 1;
  }

  function registerLevels(courseId, map) {
    var course = courseIndex[courseId];
    if (!course || levelState[courseId] || !map || typeof map !== 'object') return false;
    course.units.forEach(function (unitId) {
      var u = unitIndex[unitId];
      if (!u) return;
      var list = map[unitId];
      if (!Array.isArray(list)) return;
      u.levels = list.map(function (il, i) {
        var l = {
          id: il.id, unitId: u.id, index: il.index || i + 1, title: il.title, icon: il.icon || (il.isBoss ? '🏆' : '📘'),
          isBoss: !!il.isBoss, skills: Array.isArray(il.skills) ? il.skills.slice() : [],
          questionCount: il.questionCount || (il.isBoss ? 6 : 4), lesson: il.lesson || null
        };
        if (il.playable === false) l.playable = false;
        l.skills.forEach(function (s) { SKILL_COURSE[s] = courseId; });
        return l;
      });
    });
    levelState[courseId] = true;
    rebuildLevelIndex();
    return true;
  }
  global.MathContentLevels = { register: registerLevels };

  function getAllLevels() {
    return allLevels;
  }
  function getLevelById(id) {
    return levelIndex[id] || null;
  }
  function getUnitById(id) {
    return unitIndex[id] || null;
  }
  function getUnitByLevelId(levelId) {
    var l = getLevelById(levelId);
    if (l) return getUnitById(l.unitId);
    if (typeof levelId !== 'string') return null;
    var best = null;
    for (var i = 0; i < units.length; i++) {
      var u = units[i];
      if (levelId.indexOf(u.id + '_') !== 0) continue;
      var suffix = levelId.slice(u.id.length + 1);
      if (!/^(?:l[1-9]\d*|boss)$/.test(suffix)) continue;
      var total = levelCountOf(u);
      if (!total) continue;
      if (suffix !== 'boss') {
        var n = Number(suffix.slice(1));
        if (n < 1 || n >= total) continue;
        if (!levelTitlesLooksValid(u, n - 1)) continue;
      }
      if (!best || u.id.length > best.id.length) best = u;
    }
    return best;
  }
  function levelTitlesLooksValid(u, i) {
    if (Array.isArray(u.levels) && u.levels.length) return i < u.levels.length;
    return i < levelCountOf(u);
  }
  function getBadgeById(id) {
    return badgeIndex[id] || null;
  }
  function getCourse(id) {
    return courseIndex[id] || null;
  }
  function getCourseOfUnit(unitId) {
    var u = getUnitById(unitId);
    return u ? getCourse(u.courseId) : null;
  }
  function getCourseOfLevel(levelId) {
    var l = getLevelById(levelId);
    if (l) return getCourseOfUnit(l.unitId);
    var u = getUnitByLevelId(levelId);
    return u ? getCourse(u.courseId) : null;
  }
  function getCourseIdOfSkill(skillId) {
    if (!skillId) return null;
    if (SKILL_COURSE[skillId]) return SKILL_COURSE[skillId];
    if (skillId.indexOf('adv_') === 0 && courseIndex.advanced) return 'advanced';
    for (var i = 0; i < COURSE_ID_PREFIXES.length; i++) {
      if (skillId.indexOf(COURSE_ID_PREFIXES[i] + '_') === 0) return COURSE_ID_PREFIXES[i];
    }
    return null;
  }
  function isLevelsReady(courseId) {
    if (courseId === 'core') return true;
    return levelState[courseId] === true;
  }
  function ensureLevels(courseId, cb) {
    cb = typeof cb === 'function' ? cb : function () {};
    if (courseId === 'core') { cb(null); return; }
    if (!courseIndex[courseId]) { cb(new Error('unknown course ' + courseId)); return; }
    if (levelState[courseId] === true) { cb(null); return; }
    if (global.MathContent && typeof global.MathContent.loadLevels === 'function') {
      global.MathContent.loadLevels(courseId, function (err) { cb(err || null); });
    } else {
      cb(new Error('levels loader unavailable'));
    }
  }
  function ensureCourse(courseId, cb) {
    cb = typeof cb === 'function' ? cb : function () {};
    if (courseId === 'core') { cb(null); return; }
    if (!courseIndex[courseId]) { cb(new Error('unknown course ' + courseId)); return; }
    if (global.MathContent) global.MathContent.load(courseId, function (err) { cb(err || null); });
    else cb(new Error('course loader unavailable'));
  }
  function getNextPlayableLevel(completed) {
    completed = completed || {};
    function nonOptional(u) {
      var c = getCourse(u.courseId);
      return !(c && c.optional);
    }
    var furthest = -1, pos = 0, i, j;
    for (i = 0; i < units.length; i++) {
      var u = units[i];
      if (!nonOptional(u)) continue;
      var count = levelCountOf(u);
      for (j = 0; j < count; j++, pos++) {
        if (completed[levelIdAt(u, j)]) furthest = pos;
      }
    }
    var total = pos;
    if (!total) return null;
    function firstUncompleted(from, to) {
      var p = 0;
      for (var a = 0; a < units.length; a++) {
        var unit = units[a];
        if (!nonOptional(unit)) continue;
        var n = levelCountOf(unit);
        var segEnd = p + n;
        if (segEnd > from && p < to) {
          var startJ = Math.max(0, from - p);
          var endJ = Math.min(n, to - p);
          for (var b = startJ; b < endJ; b++) {
            if (!completed[levelIdAt(unit, b)]) return p + b;
          }
        }
        p = segEnd;
        if (p >= to) break;
      }
      return -1;
    }
    var target = firstUncompleted(furthest + 1, total);
    if (target === -1) target = firstUncompleted(0, total);
    if (target === -1) target = total - 1;
    var cursor = 0;
    for (i = 0; i < units.length; i++) {
      var unit = units[i];
      if (!nonOptional(unit)) continue;
      var n2 = levelCountOf(unit);
      if (target < cursor + n2) {
        var k = target - cursor;
        var id = levelIdAt(unit, k);
        return levelIndex[id] || {
          id: id, title: levelTitleAt(unit, k), unitId: unit.id,
          index: k + 1, isBoss: levelIsBossAt(unit, k)
        };
      }
      cursor += n2;
    }
    return null;
  }

  global.MathCurriculum = {
    STAGES: stages, UNITS: units, COURSES: COURSES, BADGES: badges, DAILY_QUESTS: quests,
    getAllLevels: getAllLevels, getLevelById: getLevelById, getUnitById: getUnitById,
    getUnitByLevelId: getUnitByLevelId, getBadgeById: getBadgeById,
    getCourse: getCourse, getCourseOfUnit: getCourseOfUnit, getCourseOfLevel: getCourseOfLevel,
    getCourseIdOfSkill: getCourseIdOfSkill,
    // 初中核心课程已随页面加载；其它课程的讲解/技能在 js/content/<id>.js，关卡索引在 js/content-levels/<id>.js，用到时再加载
    isCourseReady: function (courseId) {
      if (courseId === 'core') return true;
      return !!(global.MathContent && global.MathContent.isLoaded(courseId));
    },
    ensureCourse: ensureCourse,
    isLevelsReady: isLevelsReady, ensureLevels: ensureLevels, registerLevels: registerLevels,
    getNextPlayableLevel: getNextPlayableLevel,
    getUnitLevelCount: levelCountOf, getUnitLevelId: levelIdAt, getUnitLevelTitle: levelTitleAt
  };
})(window);
