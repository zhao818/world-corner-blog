/* 数学冒险课程内容：代数2。覆盖可汗中文版 13 个单元的全部 133 个练习。 */
(function (global) {
  'use strict';

  var skills = {};
  var units = [];

  function skill(id, title, make) {
    var key = 'alg2_' + id;
    skills[key] = {
      title: title,
      make: function (h) {
        return make(h, key);
      }
    };
  }

  var hints = {
    compose_value: '先算括号最内层的函数值，再把所得数字代进外层函数。',
    compose_graph: '先在 g 的表中查内层输出，再带着这个数到蓝线的横轴找位置。',
    compose_rule: '把外层式中的每个输入都换成内层的完整式子，先加括号再化简。',
    net_model: '把收入和成本都代入同一个数量，再按收入减成本列式。',
    compose_model: '先按发生的顺序写出第一段费用规则，第二段的输入是它算出的金额。',
    shift_rule: '把原图上的点与平移后的点配对，先确定横坐标在括号里怎样补偿。',
    shift_point: '水平平移只改变横坐标，把左右移动写成带方向的位移。',
    stretch_x: '让变换后的括号输入等于原来该点的横坐标，解这个小方程。',
    reflect: '把变换作用在整个输出上，分清负号和伸缩系数在括号外。',
    inverse_lookup: '把原函数的一对输入与输出对调，找谁在原表里产生了指定输出。',
    inverse_range: '反函数的值域就是原函数允许的输入范围，先从原定义域取端点。',
    inverse_linear: '先把 f(x) 写成 y，交换 x、y，再把新的 y 单独留下。',
    inverse_slope: '反函数把输入和输出交换；先用题给的输入差除以原函数的斜率。',
    verify_inverse: '先取一个复合顺序代入，检查化简后是否只剩原来的输入。',
    undo_value: '从内层求出中间值，再用外层计算，看是否回到出发的数。',
    restrict_domain: '找抛物线的对称轴，只保留轴的一侧，避免同一个输出对应两个输入。',
    inverse_domain_bound: '先找原函数在限制范围内的最小输出；输出范围会变成反函数的输入范围。',
    imaginary_root: '把负数写成正数乘 −1，再用 i 表示 √(−1)。',
    imaginary_powers: '把指数除以 4，余数决定还要乘几次 i。',
    imaginary_part: '把复数写成 a + bi，虚部是 i 前的系数，不带 i。',
    complex_kind: '分别判断实部和虚部是否为零，再按它们的组合分类。',
    complex_point: '从原点出发，横向移动实部的格数，再按虚部符号决定上下。',
    conjugate: '共轭只翻转虚部的符号，把原复数对应的点沿实轴作镜像。',
    complex_add: '实数项和带 i 的项各自合并；如果是减法，先分配减号。',
    complex_vector: '把第二个复数当作位移，实部调左右，虚部调上下。',
    multiply_i: '把 i 分配给两项，碰到 i² 就改写成 −1。',
    complex_product: '每个括号的两项分别相乘，把 i² 化为 −1 后再归类。',
    complex_division: '把分子分母同乘分母的共轭式，使分母变成实数。',
    complex_modulus: '把复数看成平面上的点，用横、纵坐标与原点构成直角三角形。',
    poly_add: '先按 x 的幂次对齐两式，同次项只相加系数。',
    poly_subtract: '先改变被减式中每一项的符号，再检查字母和指数是否完全相同。',
    poly_multiply: '用第一个括号的每一项依次乘遍第二个括号，然后合并同次项。',
    square: '完全平方不仅要平方两端，还要写出两项乘积的两倍。',
    divide_monomial: '让分子的每一项分别除以分母，系数相除、同底数指数相减。',
    divide_linear: '先用被除式首项除以除式首项，得到商的第一项。',
    division_remainder: '利用被除式等于除式乘商再加余式，先计算乘积再作差。',
    remainder: '先令一次除式等于零，找出应代入多项式的数。',
    factor_theorem: '先求候选因式的零点，再看原多项式在该点的值是否为零。',
    binomial_coefficient: '用目标项的指数确定要从多少个括号选第二项，再算组合数和系数。',
    binomial_term: '先根据指定项确定选第二项的次数，再配齐两项的幂和组合数。',
    common_factor: '找系数的最大公因数，并取每个公有字母的最小次数。',
    factor_monic: '寻找两个数：相加是一次项系数，相乘是常数项。',
    factor_group: '先分组提取公因式，观察两组能不能凑出同一个括号。',
    difference_squares: '把两项各写成一个平方，再构造一加一减两个括号。',
    factor_square: '除了首末两项是平方，还要检查中间项是否为两底数积的两倍。',
    nested_factor: '先取出每项共有的因子，再观察剩下的两项是否是平方之差。',
    identity: '展开等式两边并按幂次整理；恒等式要求对应系数都相等。',
    identity_parameter: '找出含待定参数的那一项，把两边同次项的系数设为相等。',
    complex_factors: '把正的常数平方改写成减去一个纯虚数的平方，然后用平方差。',
    complex_identity: '设一对因式只有虚部符号相反，展开后比较一次项和常数项。',
    complex_quadratic: '先判断判别式的符号；根号内为负时把 i 提出来。',
    vieta: '先找二次项系数和一次项系数，两根和等于后者除以前者再取相反数。',
    zero: '只需把题目指定的那个因式设为零，不用先展开整个多项式。',
    rational_root: '先列常数项的因数作分子、首项系数的因数作分母，并考虑正负两种。',
    multiplicity: '找出对应这个零点的因式，看它出现了多少次；不同因式不要相加。',
    poly_sign: '把零点标在数轴上，每个区间挑一个测试值，逐个判断因式符号。',
    end_behavior: '比较最高项的次数奇偶和系数正负，先判断右端再判断左端。',
    leading_term: '按指数从大到小看，忽略系数大小，找到最先不为零的一项。',
    symmetry_graph: '在零点两侧选取互为相反数的横坐标，比较图像的高度。',
    symmetry_table: '找表格中互为相反数的输入，奇函数要求输出也互为相反数。',
    parity_poly: '用 −x 代换 x，偶次项不变，奇次项变号，再和原式比较。',
    odd_coefficient: '偶函数用 −x 替换 x 后应保持原式，据此约束奇次项的系数。',
    cross_zero: '先找与横轴相遇的点，再检查曲线在该点左右是否分居横轴两侧。',
    radical_solve: '先检查根号另一边非负，再把两边平方以去掉根号。',
    radical_transpose: '先把根号外的项移到另一边，让根式单独留在一侧。',
    radical_extraneous: '别把平方后得到的数直接当作解，带回平方前检查两边的值与符号。',
    radical_candidate: '逐一排除让被开方数为负，或让根号对面的式子为负的候选值。',
    sqrt_graph: '找根式曲线的起点，把它垂直投影到横轴读边界。',
    cuberoot_graph: '定位图上标出的转折中心，按题意向横轴或纵轴投影读数。',
    cancel_monomial: '把分子、分母写成乘积后约去共同因子，同时保留原分母的限制。',
    cancel_binomial: '先把能分解的多项式写成因式乘积，只能约去完整的相同因式。',
    cancel_twice: '约分前记下原分母所有零点，再逐个约去公因式。',
    fraction_product: '把两个分式看成一个长分式，先找能在总分子和总分母交叉约去的因子。',
    fraction_division: '第二个分式先倒过来改成乘法，同时留意原除数不能为零。',
    fraction_factor_product: '先把多项式都拆成因式，比对分子和分母再决定能约哪些。',
    fraction_same_den: '分母保持原样；用括号括住第二个分子，再把减号分配到每一项。',
    fraction_lcm: '先分解各分母，公分母要含每个不同因式的最大出现次数。',
    fraction_unlike_den: '先确定两个分母的公倍式，每个分式的分子要乘上自己缺少的因式。',
    fraction_factor_sum: '先找两个分母的公共因式，构造公分母时不要把它重复算进去。',
    nested_fraction: '把整个上部当作被除数、整个下部当作除数，再改写为乘倒数或同乘公分母。',
    nested_value: '先找消掉大分数线上下的小分母的公倍数，整行同乘再计算。',
    rational_equation: '记下分母不能为零的值，再给等号两边同乘分母。',
    rational_two_den: '先列出两个分母各自的禁值，再找能同时清掉它们的乘数。',
    rational_quadratic: '用公分母消分母后才解二次方程，最后从根中删去使原分母为零的值。',
    rational_excluded: '把所有原分母分别设为零，这些值即使满足化简后的式子也不允许。',
    variation: '比较关系是否保持 y/x 不变或 xy 不变，分别对应正比例和反比例。',
    direct_variation: '由已知的一对数据先求固定的比值，再乘上新的输入。',
    horizontal_same: '先核对分子分母的最高次数相同，再比较两个首项系数。',
    horizontal_degrees: '把分子和分母同除以分母的最高次幂，看趋向无穷时各项还剩什么。',
    hole_value: '先约去造成空点的公因式，再把被排除的横坐标代进简化式求高度。',
    vertical_asymptote: '找约分后仍留在分母里的因式，把它设为零。',
    rational_graph: '先定位图上的空心圆，把它垂直投影到横轴；实心点表示另一种取值状态。',
    rational_branches: '以两条渐近线交点为参照，先判断偏移后的两个坐标之积的符号。',
    power_product: '先确认两项的底数相同，再用乘方的规则处理指数。',
    power_rewrite: '把题中底数写成较简单底数的幂，注意内外指数相乘。',
    power_equation: '两边写成同一个不为 1 的正底数的幂，接着只比较指数。',
    power_equation_advanced: '找出两边底数共有的幂底，把原式改写到同一个底下。',
    growth_rate: '先看每过一期乘多少，再从这个倍率中扣掉原来的一份。',
    growth_interval: '分母告诉你时间增长多少才让整个指数增加 1。',
    exponential_model: '初始量放在幂前；每期减少的百分数先换成每期保留的比例。',
    growth_predict: '先用时间除以变化间隔求期数，再把倍率连乘相应的次数。',
    growth_rescale: '先用新单位表示一段旧时间，再代换指数，不要改初值。',
    decay_units: '先计算长时间里包含几个短间隔，再找保留倍率的对应次幂。',
    table_growth_kind: '如果输入等距，先看输出差是否固定；不是的话再检查相邻输出的比。',
    table_growth_next: '先从已有两期算每期乘数，再用它处理表中最后一项。',
    log_value: '把对数读成一道指数题：这个底数的几次幂才等于真数？',
    negative_log: '把小于 1 的真数写成一个幂的倒数，再想指数要怎么变。',
    log_inverse_exp: '对数的值是指数，底数不变；转换时分清真数在指数方程的哪一边。',
    log_product: '先检查真数为正，再用“乘积对应对数相加，商对应对数相减”。',
    log_power: '先用对数的幂次规则把指数移到对数前，再看能否化简 ln。',
    change_base: '将真数和原底数分别取自然对数，分清谁放在分母上。',
    change_base_value: '把真数与底数都写成同一个底的幂，再用指数的比计算。',
    solve_exp_log: '先把含未知数的指数幂隔离在一边，再对两边取同一种对数。',
    solve_ln: '两边选同一底取对数，把含未知数的指数从幂上移到对数前。',
    solve_log_equation: '先写真数必须为正的条件，然后把对数等式改为指数等式。',
    log_model: '先用目标量除以初始量，再取对数以分离代表时间的指数。',
    log_model_decay: '先确认目标量是起始量的几分之几，再按每个半衰期的保留比例数期数。',
    exp_graph: '从横坐标零出发，沿纵轴找曲线的交点并读它的高度。',
    exp_asymptote: '观察曲线在越来越平的一端靠近哪一条水平线，不必寻找交点。',
    log_graph: '先在横轴定位给出的输入，再沿竖直方向找到曲线并读纵轴。',
    log_domain: '令对数括号里的真数严格大于零；边界来自相应的等号。',
    degree_to_rad: '用半转的等价关系 180° = π 弧度，换算时消去角度单位。',
    rad_to_degree: '把每 π 弧度换为 180°，分清题目给的是 π 的多少倍。',
    special_sin: '先减去整圈直到落在一圈内，再用所在象限判断正弦的符号。',
    special_cos: '先确定角所在象限，再找它和横轴之间的参考角来读余弦的绝对值。',
    trig_identity: '从 sin²θ + cos²θ = 1 求出未知量的平方，开方后看象限选符号。',
    circle_identity: '先把已知坐标代入 x² + y² = 1，再结合象限确定另一坐标正负。',
    wave_mid_graph: '先在图上标出峰和谷的高度，中线应离这两个高度一样远。',
    wave_amp_graph: '沿纵轴量波峰到波谷的高度差，振幅不是这段全高。',
    wave_mid_formula: '分辨正弦括号外的加减项，它只把整个波形上下搬动。',
    wave_amp_formula: '找正弦前面的乘数；翻转方向不改变波动离中线的最大距离。',
    wave_period_graph: '在横轴读两个相邻同类峰点的间隔，再按横轴单位换算。',
    wave_period_formula: '先看括号中 x 的系数；它决定自变量走多少才让相位转满一圈。',
    sine_plot: '从标准正弦的中线向上出发，比较四分之一周期处的位置。',
    cosine_plot: '标准余弦从波峰出发，先标几个四分之一周期的位置找最低处。',
    wave_model: '先用峰谷辨认中线和振幅，再用一整周期确定横向系数。',
    wave_first_peak: '找第一个使正弦因子达到最大值的相位，再解对应的时间。',
    intersection_graph: '定位两条曲线重合的点，题目要横坐标就向横轴竖直投影。',
    intersection_equation: '交点的两种函数值相等，先把两个解析式直接设为相等。',
    model_extreme: '先检查二次项为负，再用对称轴找到抛物线顶点对应的时刻。',
    model_end: '先看温差模型的倍率是否小于 1，再判断时间很长时乘积如何变化。',
    periodic_revisit: '找到一个完整周期；同样的状态会在已知时刻上加整周期出现。',
    periodic_context: '区分峰谷高度和重复间隔，周期用自变量的单位表达。',
    compare_model: '在图、表或解析式中都取同一个输入，把对应输出列在一起比较。',
    compare_shape: '对等距输入比较一阶差、二阶差与相邻比，看哪一种规律保持不变。',
    arithmetic_next: '先用相邻两项确定每次加多少，再从最后一项接下去。',
    arithmetic_explicit: '从第 1 项走到第 n 项共跨 n − 1 步，先写每步固定的差。',
    arithmetic_recursive: '递推要有首项和从前一项走到后一项的规则，别只写公差。',
    arithmetic_nth: '先数从首项到目标项之间的间隔数，再把公差累加相应次数。',
    sigma_bounds: '从下标开始逐个代入，算到上标对应的那一项也要包含。',
    sigma_count: '上下限都纳入计数，想想两者相等时应该有几项。',
    arithmetic_sum: '把首项与末项配对求平均值，再乘上总项数。',
    arithmetic_sum_missing: '把已知总和除以项数得平均值，再利用首末两项的和是平均值的两倍。',
    geometric_next: '优先用除法找相邻两项的固定比，注意负公比会改变下一项的符号。',
    geometric_nth: '从首项到第 n 项要乘 n − 1 次公比，先确定需要的指数。',
    geometric_explicit: '把“每次乘一次公比”改写成幂，首项在第一个位置的指数应为零。',
    geometric_recursive: '先由通项代入 n = 1 找首项，再用相邻项的比写递推。',
    geometric_sum: '把原和式乘一次公比后与原式错位相减，观察哪些中间项会抵消。',
    geometric_limit: '把常数与幂项分开；即使幂项的正负交替，也可先比较底数的绝对值与 1。',
    geometric_story: '辨认每期贡献的首项和公比，若问累计量，应把这些期数的量相加。',
    geometric_story_decay: '分别写出各期的保留量，问累计用有限和，不能只取最后一期。',
    linear_story: '先定未知量表示什么，再区分固定部分与按份数变化的部分。',
    inequality_story: '把能用或能装的上限写成不等式，最后取满足限制的最大整数。',
    formula_solve: '把含目标变量的项留在一边，其余部分移走，再消乘数或分母。',
    formula_area: '先把梯形面积式中乘在两底和外面的高度与二分之一处理掉。',
    polynomial_model: '把长、宽、高各自写成同一变量的式子，三者相乘才是体积。',
    circle_graph_radius: '在图上找圆心，再沿同一条水平或竖直网格线量到圆周。',
    circle_given_point: '先在图上找到圆心，最左和最右点都在经过圆心的同一条水平线上。',
    circle_standard_radius: '把式子认成两个坐标偏移量的平方和，右边是半径的平方。',
    circle_standard_center: '分别找让 x、y 两个平方项等于零的输入，注意括号中的符号。',
    circle_write_equation: '先用圆心和圆上一点的两坐标差求距离的平方，不必先开方。',
    circle_membership: '对每个点，用方程检查它到圆心的距离平方是否恰好等于半径平方。',
    circle_complete: '先把 x 项与 y 项分开，各在括号内加一次项系数一半的平方。',
    circle_expanded_point: '把 x 和 y 分组配方找圆心，再沿水平方向向右走一个半径。',
    parabola_directrix: '找焦点到准线的中点作为顶点，比较焦点相对顶点的方向和距离。',
    parabola_focus: '和抛物线标准式比对，先由 4p 得到顶点到焦点的有向距离。',
    ellipse_axis: '比较两个平方项的分母，较大者是半长轴的平方。',
    hyperbola_open: '先看哪个平方项为正来判开口，再用两项系数的比例找渐近线斜率。'
  };

  function options(h, steps, visual, hint) {
    return {
      hint: hint,
      explanationHtml: steps.map(h.fmt).join('<br>'),
      visualHtml: visual || ''
    };
  }

  // 题目数据依次为题干、答案、推导、干扰项、插图，以及可选的读图方法题。
  function exercise(id, title, calculate, algebra) {
    skill(id, title, function (h, key) {
      var a = h.int(key, 2, 19);
      var b = h.int(key + '_b', 2, 5);
      var task = calculate(a, b, h);
      var prompt = h.fmt(task[0]);
      var steps = task[2].split('｜');
      var opts = options(h, steps, task[4], hints[id]);
      if (h.pick([true, true, false])) {
        if (algebra) {
          opts.optionLimit = task[3].length + 1;
          return h.choice(key, prompt, task[1], task[3], opts);
        }
        if (Array.isArray(task[1])) {
          return h.frac(key, prompt, task[1][0], task[1][1], opts);
        }
        opts.numericValue = task[1];
        return h.keypad(key, prompt, task[1], opts);
      }
      if (task[5]) {
        var reading = task[5];
        opts.optionLimit = reading.length - 1;
        return h.choice(key, h.fmt(reading[0]), reading[1], reading.slice(2), opts);
      }
      return h.sort(key, prompt + ' 按这个解法的顺序排列步骤。', steps, opts);
    });
  }

  function numeric(id, title, calculate) {
    exercise(id, title, calculate, false);
  }

  function algebra(id, title, calculate) {
    exercise(id, title, calculate, true);
  }

  function sign(n) {
    return n < 0 ? ' − ' + (-n) : ' + ' + n;
  }

  function term(n, variable) {
    return n === 0 ? '' : (n === 1 ? '' : n === -1 ? '−' : n) + variable;
  }

  function linear(n, c, variable) {
    return term(n, variable || 'x') + (c ? sign(c) : '');
  }

  function factor(root, variable) {
    return '(' + (variable || 'x') + (root ? sign(-root) : '') + ')';
  }

  function quadratic(a, b, c, variable) {
    var x = variable || 'x';
    return term(a, x + '²') + (b ? (b < 0 ? ' − ' : ' + ') + term(Math.abs(b), x) : '') + (c ? sign(c) : '');
  }

  function coord(x, y) {
    return '(' + x + ', ' + y + ')';
  }

  function complex(real, imag) {
    if (!real) return term(imag, 'i') || '0';
    if (!imag) return String(real);
    return real + (imag < 0 ? ' − ' : ' + ') + term(Math.abs(imag), 'i');
  }

  function log(base, value) {
    var sub = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
    return 'log' + String(base).split('').map(function (digit) { return sub[digit]; }).join('') + '(' + value + ')';
  }

  // 坐标网格与曲线共享坐标映射。圆的两个坐标方向使用相同的单位长度。
  function graph(h, xMin, xMax, yMin, yMax, curves, label, marks, equalScale) {
    var left = equalScale ? 74 : 34;
    var right = equalScale ? 179 : 218;
    var top = 14;
    var bottom = 119;
    var x = function (u) { return left + (right - left) * (u - xMin) / (xMax - xMin); };
    var y = function (v) { return bottom - (bottom - top) * (v - yMin) / (yMax - yMin); };
    var tickX = Math.max(1, Math.ceil((xMax - xMin) / 8));
    var tickY = Math.max(1, Math.ceil((yMax - yMin) / 6));
    var grid = '';
    var i;
    for (i = xMin; i <= xMax; i += tickX) {
      grid += '<path d="M' + x(i).toFixed(2) + ' 14V119"/><text stroke="none" x="' + x(i).toFixed(2) + '" y="134">' + i + '</text>';
    }
    for (i = yMin; i <= yMax; i += tickY) {
      grid += '<path d="M' + left + ' ' + y(i).toFixed(2) + 'H' + right + '"/><text stroke="none" x="' +
        (left - 15) + '" y="' + (y(i) + 3).toFixed(2) + '">' + i + '</text>';
    }
    var axes = (xMin <= 0 && xMax >= 0 ? 'M' + x(0).toFixed(2) + ' 14V119 ' : '') +
      (yMin <= 0 && yMax >= 0 ? 'M' + left + ' ' + y(0).toFixed(2) + 'H' + right : '');
    var paths = curves.map(function (curve, j) {
      var d = '';
      var open = false;
      var t;
      for (t = 0; t <= 160; t += 1) {
        var u = xMin + (xMax - xMin) * t / 160;
        var v = curve(u);
        if (typeof v !== 'number' || !isFinite(v) || v < yMin || v > yMax) {
          open = false;
          continue;
        }
        d += (open ? 'L' : 'M') + x(u).toFixed(2) + ' ' + y(v).toFixed(2);
        open = true;
      }
      var color = equalScale ? '#2563eb' : ['#2563eb', '#b45309'][j];
      return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2"/>';
    }).join('');
    var dots = (marks || []).map(function (m) {
      if (m[3]) {
        return '<circle cx="' + x(m[0]).toFixed(2) + '" cy="' + y(m[1]).toFixed(2) +
          '" r="3.5" fill="#f8fafc" stroke="#2563eb" stroke-width="1.5"/>';
      }
      return '<circle cx="' + x(m[0]).toFixed(2) + '" cy="' + y(m[1]).toFixed(2) +
        '" r="3.5" fill="#b45309" stroke="#fff"/><text x="' + (x(m[0]) + 6).toFixed(2) +
        '" y="' + (y(m[1]) - 6).toFixed(2) + '" font-size="12" fill="#0f172a">' + h.esc(m[2]) + '</text>';
    }).join('');
    return h.svg('<g stroke="#e2e8f0" fill="#334155" font-size="10" text-anchor="middle">' +
      grid + '</g><path d="' + axes +
      '" fill="none" stroke="#64748b"/>' + paths + dots +
      '<g fill="#334155" font-size="10"><text x="' + (right + 6) + '" y="134">x</text><text x="' +
      (left - 19) + '" y="9">y</text></g>', label);
  }

  function level(title, icon, slugs, ids, intro, formula, example, steps, tip) {
    return {
      title: title, icon: icon, khan: slugs ? slugs.split(' ') : [],
      skills: ids.split(' ').map(function (id) { return 'alg2_' + id; }),
      lesson: { intro: intro, formulaHtml: formula, exampleTitle: example, exampleSteps: steps.split('｜'), tip: tip }
    };
  }

  function boss(ids, intro, formula, example, steps, tip) {
    var result = level('单元综合挑战', '🏆', '', ids, intro, formula, example, steps, tip);
    result.isBoss = true;
    return result;
  }

  function unit(khan, title, icon, subtitle, map, guide, levels) {
    var id = 'alg2_u' + (units.length + 1);
    levels.forEach(function (item, i) {
      item.id = id + (item.isBoss ? '_boss' : '_l' + (i + 1));
    });
    units.push({
      id: id, khan: khan, title: title, icon: icon, subtitle: subtitle,
      realm: map.realm,
      landmarks: map.landmarks,
      guidebook: guide.map(function (entry) { return { title: entry[0], body: entry[1] }; }),
      levels: levels
    });
  }


  numeric('compose_value', '按顺序求复合函数值', function (a, b) {
    return ['设 f(x) = ' + linear(b, 1) + '，g(x) = x − ' + a + '。求 f(g(' + (a + 2) + '))。', 2 * b + 1,
      '先求内层：g(' + (a + 2) + ') = 2。｜把 2 当作 f 的输入，得到 f(2)。｜代入外层：' + b + '×2 + 1 = ' + (2 * b + 1) + '。'];
  });

  numeric('compose_graph', '结合图像和表格求复合值', function (a, b, h) {
    var k = a - 10;
    var input = b - 3;
    var y = input + k;
    var table = '函数 g 在 x = ' + [a - 1, a, a + 1].join('、') + ' 时的值依次是 ' + [input - 1, input, input + 1].join('、') + '。图中蓝线是 f 的图像。';
    return [table + '求 f(g(' + a + '))。', y,
      '由给出的对应值找到内层输出 ' + input + '。｜在图中找到横坐标 ' + input + '，沿竖直方向找蓝线上的点。｜该点纵坐标是 ' + y + '，即外层输出。', null,
      graph(h, -3, 3, k - 3, k + 3, [function (x) { return x + k; }], '蓝色直线，横轴和纵轴均标有刻度。'),
      [table + '怎样读取 f(g(' + a + '))？', '先由 g 求出内层值，作为横坐标去读图', '先由 g 求出内层值，作为纵坐标去读图', '先从图上求 f，再把结果交给 g']];
  });

  algebra('compose_rule', '写出复合函数解析式', function (a, b) {
    return ['设 f(x) = x²，g(x) = x + ' + a + '。写出 g(f(x))。', 'x² + ' + a,
      'g(f(x)) 的内层是 f。｜外层 g 的规则是把输入加 ' + a + '。｜以 x² 为输入，得到 x² + ' + a + '。',
      [factor(-a) + '²', 'x² − ' + a]];
  });

  numeric('net_model', '由函数作差得到利润', function (a, b) {
    return ['售出 x 件时收入为 ' + (a + b) + 'x 元，成本为 ' + a + 'x + ' + b + ' 元。售出 6 件的利润是多少元？', 5 * b,
      '用收入减去全部成本。｜展开括号并合并，得利润 ' + b + 'x − ' + b + '。｜取 x = 6，利润为 ' + 5 * b + ' 元。'];
  });

  algebra('compose_model', '把费用规则复合起来', function (a, b) {
    return ['每箱装 ' + b + ' 瓶，运费含固定的 ' + a + ' 元和每瓶 2 元。x 箱的运费公式是哪一个？', 'y = ' + linear(2 * b, a),
      '先把箱数换成瓶数：共 ' + b + 'x 瓶。｜按每瓶 2 元算出计件部分 ' + 2 * b + 'x 元。｜加固定运费 ' + a + ' 元，得到 y = ' + linear(2 * b, a) + '。',
      ['y = ' + linear(b, a), 'y = ' + linear(2 * b, 2 * a)]];
  });

  algebra('shift_rule', '由平移方向写解析式', function (a, b) {
    return ['把 f 的图像向右平移 ' + a + ' 个单位，再向上平移 ' + b + ' 个单位。所得函数的一般式是？',
      'y = f(x − ' + a + ') + ' + b, '原横坐标 u 变为 x = u + ' + a + '。｜所以新横坐标 x 对应的原输入是 x − ' + a + '。｜原函数值再加 ' + b + '，得到 y = f(x − ' + a + ') + ' + b + '。',
      ['y = f(x + ' + a + ') + ' + b, 'y = f(x − ' + a + ') − ' + b]];
  });

  numeric('shift_point', '平移后的横坐标', function (a, b) {
    return ['f 的图像经过 (' + a + ', 1)。在 y = f(x + ' + b + ') − 3 的图像上，对应点横坐标是多少？', a - b,
      '原来的输入是 ' + a + '。｜新式必须满足 x + ' + b + ' = ' + a + '。｜两边减 ' + b + '，得到对应横坐标 ' + (a - b) + '。'];
  });

  numeric('stretch_x', '横向压缩后的横坐标', function (a, b) {
    return ['f 的图像经过 ' + coord(a * b, 3) + '。求 y = f(' + b + 'x) 的图像上对应点的横坐标。', a,
      '同一函数值仍来自原输入 ' + a * b + '。｜令新式中的 ' + b + 'x = ' + a * b + '。｜除以 ' + b + '，得到 x = ' + a + '。'];
  });

  algebra('reflect', '纵向伸缩与对称', function (a, b) {
    return ['将 y = f(x) 的纵坐标同时乘 ' + a + '，再关于 x 轴对称。新函数是哪一个？', 'y = −' + a + 'f(x)',
      '纵向伸缩只改变输出，先变成 ' + a + 'f(x)。｜关于 x 轴对称使纵坐标取相反数。｜所以新函数为 y = −' + a + 'f(x)。',
      ['y = ' + a + 'f(−x)', 'y = −f(' + a + 'x)']];
  });

  numeric('inverse_lookup', '由对应关系求反函数值', function (a, b) {
    return ['可逆函数 f 满足 f(' + a + ') = ' + (a + b) + '。求 f⁻¹(' + (a + b) + ')。', a,
      '原函数把 ' + a + ' 映到 ' + (a + b) + '。｜反函数以原来的输出为输入。｜因此 f⁻¹(' + (a + b) + ') = ' + a + '。'];
  });

  numeric('inverse_range', '反函数值域的端点', function (a, b) {
    return ['函数 f(x) = x + ' + b + ' 的定义域为 [0, ' + a + ']。反函数的值域上端点是多少？', a,
      'f 随 x 严格递增，因而可逆。｜反函数把 f 的输出还原成 f 的输入，值域就是 f 的定义域。｜原定义域的右端点 ' + a + ' 就是所求上端点。'];
  });

  algebra('inverse_linear', '求一次函数的反函数', function (a, b) {
    return ['写出 f(x) = ' + linear(b, a) + ' 的反函数。', 'f⁻¹(x) = ' + factor(a) + ' ÷ ' + b,
      '令 y = ' + linear(b, a) + '。｜两边减 ' + a + ' 再除以 ' + b + '，得到 x = (y − ' + a + ') ÷ ' + b + '。｜把 y 改记为反函数的自变量，得到 f⁻¹(x) = ' + factor(a) + ' ÷ ' + b + '。',
      ['f⁻¹(x) = ' + factor(-a) + ' ÷ ' + b, 'f⁻¹(x) = ' + linear(b, -a)]];
  });

  numeric('inverse_slope', '用两个函数值求反函数变化量', function (a, b) {
    return ['设 f(x) = ' + linear(b, a) + '。当反函数的输入从 ' + a + ' 增至 ' + (a + 3 * b) + ' 时，输出增加多少？', 3,
      '反函数的输入是 f 的输出，增加了 ' + 3 * b + '。｜f 的输出增量等于输入增量的 ' + b + ' 倍。｜因此 f⁻¹ 的输出增加 ' + 3 * b + ' ÷ ' + b + ' = 3。'];
  });

  algebra('verify_inverse', '用复合恒等式验证反函数', function (a, b) {
    return ['f(x) = x + ' + a + '，g(x) = x − ' + a + '，定义域均为实数。哪组等式能直接验证它们互为反函数？',
      'f(g(x)) = x 且 g(f(x)) = x', '先代入 g(x)，f(g(x)) = (x − ' + a + ') + ' + a + ' = x。｜再换顺序，g(f(x)) = (x + ' + a + ') − ' + a + ' = x。｜两个方向都还原原输入，所以互为反函数。',
      ['f(g(x)) = f(x) 且 g(f(x)) = g(x)', 'f(g(x)) = g(x) 且 g(f(x)) = f(x)']];
  });

  numeric('undo_value', '检查复合能否还原输入', function (a, b) {
    return ['f(x) = ' + b + 'x，g(x) = x ÷ ' + b + ' + 1。求 g(f(' + a + '))，据此判断 g 是否为 f 的反函数。', a + 1,
      '先求 f(' + a + ') = ' + a * b + '。｜将结果代入 g，先除以 ' + b + '，再加 1。｜得到 ' + (a + 1) + '，无法还原原输入，因此 g 不是 f 的反函数。'];
  });

  algebra('restrict_domain', '限制二次函数的定义域', function (a, b) {
    return ['f(x) = ' + factor(a) + '²。要使 f 在包含右半支全部点的区间上可逆，选哪个定义域？',
      '[' + a + ', +∞)', '顶点的横坐标为 ' + a + '。｜右半支上函数严格递增，且包含顶点。｜取 [' + a + ', +∞)，每个函数值只对应一个输入。',
      ['(' + (a - 1) + ', +∞)', '(−∞, ' + a + ']']];
  });

  numeric('inverse_domain_bound', '求反函数定义域下端点', function (a, b) {
    return ['f(x) = ' + factor(a) + '² + ' + b + '，定义域 x ≥ ' + a + '。求反函数定义域的下端点。', b,
      '原函数在规定定义域内严格递增，可以取反函数。｜平方项最小为 0，在 x = ' + a + ' 时取到。｜原值域是 [' + b + ', +∞)，因此反函数定义域从 ' + b + ' 开始。'];
  });

  unit('manipulating-functions', '函数与反函数', '🔁', '沿着输入与输出分析复合、图像变换和反函数。', {
    realm: { ascend: '合映仙桥', galaxy: '逆映星门' },
    landmarks: [{ ico: '🔗', text: '复合桥' }, { ico: '🪞', text: '反函数镜' }]
  }, [
    ['定义域与值域', '定义域列出允许的输入，值域列出这些输入实际产生的输出。限制定义域后，应重新判断值域。'],
    ['函数复合', '复合把前一个函数的输出交给后一个函数，按从内到外的顺序计算。内层输出必须落在外层的定义域内。'],
    ['图像变换', '式外的加减和乘法直接改变纵坐标。式内的变换要先令新输入产生同一个原自变量，再解出新的横坐标。'],
    ['反函数', '只有不同输入产生不同输出，才能由输出唯一还原输入。取反之后，定义域和值域互换，图像关于直线 y = x 对称。']
  ], [
    level('复合函数', '🔗', 'evaluate-composite-functions-from-formulas evaluate-composite-functions-from-graphs-and-tables compose-functions',
      'compose_value compose_graph compose_rule', '复合函数把两个运算前后接起来。读图、查表和代入解析式都遵循同一条规则：内层先产出外层的输入。',
      '(f ∘ g)(x) = f(g(x))，其中 x ∈ D(g) 且 g(x) ∈ D(f)。', '设 g(x) = x − 1，f(x) = x²，求 (f ∘ g)(4)',
      '在内层计算 g(4) = 3。｜3 是外层 f 的合法输入。｜将 3 代入 f，得 f(g(4)) = 9。', 'f ∘ g 和 g ∘ f 的求值顺序不同。'),
    level('函数运算与建模', '📦', 'combining-functions-with-arithmetic-operations modeling-with-composite-functions', 'net_model compose_model',
      '同一个输入对应的两个结果可以相加、相减。若后一步的输入是前一步算出的结果，就用复合；单位能帮助辨认先后关系。',
      '利润 P(x) = R(x) − C(x)；计件费 F(N(x)) 先由数量函数 N 换算件数。', '每盒 4 件，每件处理费 3 元，每单另收 5 元',
      '设有 x 盒，则 N(x) = 4x 件。｜按件收费函数为 F(n) = 3n + 5。｜代入 F(N(x)) = 12x + 5，得到整单费用。', '固定费用按订单收取一次。'),
    level('图像平移', '↗️', 'shift-functions', 'shift_rule shift_point',
      '平移后图像的形状和大小都保持原样。若原横坐标 u 右移到 x = u + p，写新函数时就要在原式中换回 u = x − p。',
      '原图 (u, v) → (u + p, v + q)；新图 y = f(x − p) + q。', '把 y = x² 的图像右移 3，再下移 2',
      '原顶点 (0, 0) 移到 (3, −2)。｜新点的 x 对应原输入 x − 3。｜将平方结果减 2，得到 y = (x − 3)² − 2。', '式内常数的符号与平移方向相反。'),
    level('图像伸缩与对称', '🪞', 'shifting_and_reflecting_functions', 'stretch_x reflect',
      '纵向伸缩是在读出 f 的值之后乘倍数。横向伸缩改变自变量，要反解同一原输入对应的新横坐标；倍数为负还会产生对称变换。',
      'y = A f(Bx) 中，原点 (u, v) 对应 (u/B, Av)，A、B 均非零。', '已知 f 图像经过 (6, 4)，求 y = −3f(2x) 的对应点',
      '令 2x = 6，得到新的横坐标 3。｜原输出 4 乘 −3，得到纵坐标 −12。｜对应点为 (3, −12)，体现了横向压缩、纵向伸长和关于 x 轴对称。', '式内系数为 2 时，横坐标变为原来的一半。'),
    level('认识反函数', '↩️', 'understanding-inverse-functions', 'inverse_lookup inverse_range',
      '反函数交换输入与输出。原配对若有两个不同输入得到同一输出，反向读取就会产生两个答案。',
      'f(a) = b ⇔ f⁻¹(b) = a（前提是 f 可逆）。', '可逆函数 f 满足 f(2) = 7、f(5) = 9，求 f⁻¹(9)',
      '在原函数的输出中寻找 9。｜9 对应的输入是 5，且可逆性保证它唯一。｜交换两者的角色，得 f⁻¹(9) = 5。', '上标 −1 表示反函数，分式 1/f(x) 表示函数值的倒数。'),
    level('求一次函数的反函数', '✏️', 'algebraically-finding-inverses', 'inverse_linear inverse_slope',
      '非零斜率保证每个输出都能还原唯一的输入。求反函数是解出原输入，再给反函数的自变量重新命名。',
      'f(x) = ax + b，a ≠ 0 ⇒ f⁻¹(x) = (x − b)/a。', '求 f(x) = 3x + 6 的反函数',
      '写出 y = 3x + 6。｜先减 6，再除以 3，得到 x = (y − 6)/3。｜把反函数的输入写成 x，得 f⁻¹(x) = (x − 6)/3。', '还原时，原来最后做的加法要最先撤销。'),
    level('验证反函数', '✅', 'inverses_of_functions', 'verify_inverse undo_value',
      '两个函数互为反函数时，接连应用可以回到起点。要检查两种复合顺序，并分别在原函数和反函数的定义域内成立。',
      'f⁻¹(f(x)) = x；f(f⁻¹(y)) = y。', '验证 f(x) = 2x − 6 和 g(x) = x/2 + 3',
      'g(f(x)) = (2x − 6)/2 + 3 = x。｜f(g(x)) = 2(x/2 + 3) − 6 = x。｜两式在实数域都成立，所以 f 与 g 互为反函数。', '用一个点能否定反函数关系，验证则需要对整个定义域成立。'),
    level('可逆性与定义域', '🚧', 'inverse-domain-range restrict-the-domains-of-functions', 'restrict_domain inverse_domain_bound',
      '水平线若与图像有多个交点，同一个值就有多个原像。可以选取一段严格单调的分支，让水平线至多相交一次。',
      '可逆时 D(f⁻¹) = 值域(f)，值域(f⁻¹) = D(f)。', '取 f(x) = x² + 2，x ≥ 0，求反函数及其定义域',
      '非负半轴上 f 严格递增，最小值是 2。｜写 y = x² + 2，取满足 x ≥ 0 的根 x = √(y − 2)。｜得到 f⁻¹(x) = √(x − 2)，定义域 [2, +∞)。', '开平方的正负取舍由原定义域决定。'),
    boss('compose_graph compose_model shift_rule stretch_x inverse_linear inverse_domain_bound',
      '先区分题目问输入、输出还是图像位置。遇到复合从内到外；遇到反求输入时逐步撤销运算，并用定义域或值域筛选。',
      '输入 → 内层输出 → 外层输出；反函数沿反方向还原。', 'g(x) = (x − 3)² + 4，x ≥ 3，求 g⁻¹(13)',
      '先减去外层加上的 4，得 (x − 3)² = 9。｜由 x ≥ 3 得 x − 3 ≥ 0，取 x − 3 = 3。｜得到 x = 6，并验证 g(6) = 13。', '求反时若出现两个候选输入，先回到原定义域。')
  ]);

  algebra('imaginary_root', '负数的平方根', function (a) {
    return ['哪个复数平方等于 −' + a * a + '，且虚部为正？', a + 'i',
      '虚数单位满足 i² = −1。｜把 −' + a * a + ' 写为 ' + a * a + 'i²。｜两个平方根互为相反数，虚部为正的是 ' + a + 'i。', ['−' + a + 'i', String(a)]];
  });

  algebra('imaginary_powers', '用周期化简 i 的幂', function (a, b) {
    var powers = ['1', 'i', '−1', '−i'];
    var r = b - 2;
    var n = 4 * a + r;
    return ['化简 i 的 ' + n + ' 次幂。', powers[r],
      '因 i² = −1，所以 i⁴ = 1。｜将指数 ' + n + ' 写成 4×' + a + ' + ' + r + '。｜整组四次幂都等于 1，只剩余数对应的值 ' + powers[r] + '。',
      powers.filter(function (_, i) { return i !== r; })];
  });

  numeric('imaginary_part', '辨认复数的虚部', function (a, b) {
    return ['复数 z = ' + complex(b, -a) + ' 的虚部是多少？', -a,
      '先写成 a + bi 的标准形式。｜实部对应常数项，虚部对应 i 的实数系数。｜此处 i 的系数为 −' + a + '，所以虚部为 −' + a + '。'];
  });

  algebra('complex_kind', '按实部和虚部给复数分类', function (a, b) {
    var values = [String(a), complex(0, -a), complex(a, -b)];
    var kinds = ['实数', '纯虚数', '非实、非纯虚的复数'];
    var i = (a + b) % 3;
    return ['对 z = ' + values[i] + '，选出最贴切的分类。', kinds[i],
      '把 z 看作实部与虚部组成的数。｜它的实部为 ' + (i === 1 ? 0 : a) + '，虚部为 ' + [0, -a, -b][i] + '。｜据此应归入' + kinds[i] + '。',
      kinds.filter(function (_, j) { return i !== j; })];
  });

  function complexPoint(id, title, question) {
    skill(id, title, function (h, key) {
      var x = h.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
      var y = h.int(key, -5, 5);
      var task = question(x, y, h, key);
      var opts = options(h, task[2]);
      opts.hint = hints[id];
      if (h.pick([true, false])) return h.point(key, task[0] + ' 在复平面上标出对应点（横轴为实轴，纵轴为虚轴）。', task[1], opts);
      var abscissa = task[1][0];
      var ordinate = task[1][1];
      return h.multi(key, task[0] + ' 选择对应点的两个正确坐标读数。', [
        '横坐标为 ' + abscissa, '纵坐标为 ' + ordinate
      ], [
        '横坐标为 ' + (-abscissa), '纵坐标为 ' + (ordinate ? -ordinate : 1)
      ], opts);
    });
  }

  complexPoint('complex_point', '在复平面上表示复数', function (x, y) {
    return ['设 z = ' + complex(x, y) + '。', [x, y], ['实部为 ' + x + '，虚部为 ' + y + '。', '把实部放在横坐标、虚部放在纵坐标，得到点 ' + coord(x, y) + '。']];
  });

  complexPoint('conjugate', '共轭复数在复平面上的位置', function (x, y) {
    return ['设 z = ' + complex(x, y) + '，考虑它的共轭复数。', [x, -y], ['共轭保留实部 ' + x + '，虚部从 ' + y + ' 变成 ' + (-y) + '。', '对应点是 ' + coord(x, -y) + '，与原复数对应的点关于实轴对称。']];
  });

  algebra('complex_add', '分开计算复数的加减', function (a, b) {
    return ['求 (' + complex(a, b) + ') − (' + complex(b, -2) + ')。', complex(a - b, b + 2),
      '减去整个复数，先逐项变号。｜实部计算 ' + a + ' − ' + b + '，虚部计算 ' + b + ' + 2。｜写成标准形式 ' + complex(a - b, b + 2) + '。',
      [complex(a - b, b - 2), complex(a + b, b - 2)]];
  });

  complexPoint('complex_vector', '用复平面上的位移表示相加', function (x, y, h, key) {
    var d = h.int(key + '_shift', 1, 12);
    return ['在复平面上，从 z = ' + complex(x - d, y + 1) + ' 出发，加上 ' + complex(d, -1) + '。', [x, y],
      ['第二个复数表示向右 ' + d + ' 格、向下 1 格。', '实部与虚部分别相加，终点为 ' + coord(x, y) + '。']];
  });

  algebra('multiply_i', '乘以虚数单位', function (a, b) {
    return ['化简 (' + complex(a, b) + ')i。', complex(-b, a),
      '分配乘法得 ' + a + 'i + ' + b + 'i²。｜用 i² = −1 把后一项化成实数 −' + b + '。｜按实部在前的顺序写为 ' + complex(-b, a) + '。',
      [complex(b, a), complex(-b, -a)]];
  });

  algebra('complex_product', '展开两个复数的积', function (a, b) {
    return ['计算 (' + complex(a, b) + ')(' + complex(2, 1) + ')。', complex(2 * a - b, a + 2 * b),
      '把两个括号逐项相乘，含 i² 的项为 ' + b + 'i²。｜以 −1 代替 i²，实部变成 ' + (2 * a - b) + '。｜合并含 i 的项，得到 ' + complex(2 * a - b, a + 2 * b) + '。',
      [complex(2 * a + b, a + 2 * b), complex(2 * a - b, a - 2 * b)]];
  });

  algebra('complex_division', '用共轭复数作除法', function (a, b) {
    return ['化简 (' + complex(a - b, a + b) + ') ÷ (1 + i)。', complex(a, b),
      '分子分母同乘 1 − i。｜分母变为 1 − i² = 2，分子合并成 ' + complex(2 * a, 2 * b) + '。｜每一项除以 2，得到 ' + complex(a, b) + '。',
      [complex(-b, a), complex(a, -b)]];
  });

  numeric('complex_modulus', '求复数的模', function (a) {
    return ['求复数 ' + complex(3 * a, -4 * a) + ' 的模。', 5 * a,
      '模是对应点到原点的距离。｜两条直角边长度为 ' + 3 * a + ' 和 ' + 4 * a + '，比例为 3∶4。｜由勾股定理，斜边为 5×' + a + ' = ' + 5 * a + '。'];
  });

  unit('introduction-to-complex-numbers-algebra-2', '复数与复平面', '🧭', '在实数的基础上引入虚数单位，理解复数运算的代数和几何意义。', {
    realm: { ascend: '虚实云台', galaxy: '复数星盘' },
    landmarks: [{ ico: '🌀', text: '虚数轮' }, { ico: '🧭', text: '复平面台' }]
  }, [
    ['虚数单位', '定义 i² = −1 使负数也有复数平方根。i 的整数幂每隔四次重复。'],
    ['复数的实部与虚部', '标准形式 a + bi 中，a、b 都是实数。b 是虚部；当 a = 0 且 b ≠ 0 时，这个数是纯虚数。'],
    ['复平面与模', '用点 (a, b) 表示复数 a + bi，其模是该点到原点的距离。共轭复数的对应点为 (a, −b)，两点关于实轴对称。'],
    ['复数运算', '加减法分别作用于实部和虚部，乘法展开后用 i² = −1 化简。除法可利用共轭把分母化为非零实数。']
  ], [
    level('虚数单位与幂', '⚡', 'simplify-square-roots-of-negative-numbers imaginary_unit_powers', 'imaginary_root imaginary_powers',
      '实数平方都非负，所以引入满足 i² = −1 的虚数单位。连乘四次得到 1，因此高次幂只需看除以 4 的余数。',
      'i² = −1，i³ = −i，i⁴ = 1。正数 a 对应的 −a 的两个平方根为 ±i√a。', '化简 i²³，并求 −25 的两个平方根',
      '将 23 写成 4×5 + 3，所以 i²³ = (i⁴)⁵i³。｜代入 i⁴ = 1、i³ = −i，得 i²³ = −i。｜(5i)² = −25，(−5i)² 也等于 −25，两个平方根为 ±5i。', '求所有平方根时要保留正负两个解。'),
    level('复数的表示与分类', '🔍', 'real-and-imaginary-parts-of-complex-numbers the-imaginary-unit-and-complex-numbers', 'imaginary_part complex_kind',
      '把含 i 的项合并，就能把复数写成两个实数系数。观察哪个系数为零，可以判断这个复数在数系中的类别。',
      'z = a + bi，Re z = a，Im z = b；b = 0 时是实数。', '判断 z = 3i − 2i 的类别',
      '合并含 i 项得到 z = i。｜写成 0 + 1i，得到实部 0、虚部 1。｜实部为零且虚部不为零，因此 z 是纯虚数。', '虚部是 i 的系数，0 归入实数。'),
    level('复平面与共轭', '📍', 'the_complex_plane', 'complex_point conjugate complex_modulus',
      '复数需要两个实数记录，因此用平面坐标表示。横坐标记录实部，纵坐标记录虚部；共轭只将纵坐标反号，点到原点的距离保持不变。',
      'a + bi ↔ (a, b)，共轭为 a − bi，|a + bi| = √(a² + b²)。', '表示 3 − 4i、它的共轭及其模',
      '原复数对应点 (3, −4)。｜关于实轴对称得到 (3, 4)，对应 3 + 4i。｜用勾股定理得模 √(9 + 16) = 5。', '模是非负的距离，虚部带正负号。'),
    level('复数的加减', '➕', 'adding_and_subtracting_complex_numbers complex_plane_operations', 'complex_add complex_vector',
      '实部和虚部记录两个独立方向的分量。沿两个方向分别相加等价于向量相加，减法可转化为加上反方向的位移。',
      '(a + bi) ± (c + di) = (a ± c) + (b ± d)i。', '计算 (2 − i) − (−1 + 3i)',
      '把第二个复数取相反数，得到 1 − 3i。｜实部分量相加得 2 + 1 = 3。｜虚部分量相加得 −1 − 3 = −4，故结果为 3 − 4i。', '减号要作用于第二个括号里的两项。'),
    level('复数的乘除', '✖️', 'multiply-complex-numbers-by-real-or-imaginary-numbers multiplying_complex_numbers', 'multiply_i complex_product complex_division',
      '复数乘法保留分配律，虚部相乘时会用到 i² = −1。复数与其共轭的积是模的平方，因此非零复数可以用共轭消去分母中的虚部。',
      '(a + bi)(c + di) = (ac − bd) + (ad + bc)i；(c + di)(c − di) = c² + d²。', '化简 (3 + i) ÷ (1 + i)',
      '分子分母同乘 1 − i。｜分母得 2，分子展开为 4 − 2i。｜两项分别除以 2，结果为 2 − i。', '同乘前先确认原分母非零。'),
    boss('imaginary_powers imaginary_part conjugate complex_vector complex_product complex_division',
      '先把复数整理为实部加虚部乘 i。和差按分量处理，乘除先展开或同乘共轭，最后可用复平面验证符号和距离。',
      '先归并 i 的幂，再读 a、b 或计算 √(a² + b²)。', '求 (2 + i)(2 − i)，并解释结果',
      '这两个因子互为共轭。｜展开后中间两项抵消，留下 4 − i² = 5。｜结果是点 (2, 1) 到原点距离的平方。', '共轭、相反数和倒数是三种不同的运算。')
  ]);


  algebra('poly_add', '合并一元多项式同类项', function (a, b) {
    return ['化简 (x² + ' + a + 'x) + (2x² − ' + b + ')。', quadratic(3, a, -b),
      '先去掉括号，括号前是加号，各项符号保留。｜x² 与 2x² 合为 3x²。｜一次项与常数项各自保留，得到 ' + quadratic(3, a, -b) + '。',
      [quadratic(2, a + 1, -b), quadratic(3, a, b)]];
  });

  algebra('poly_subtract', '合并二元多项式同类项', function (a, b) {
    return ['化简 (' + a + 'xy + ' + b + 'y²) − (xy − 2y²)。', term(a - 1, 'xy') + ' + ' + (b + 2) + 'y²',
      '减式整体变号，得到 −xy + 2y²。｜xy 的系数差为 ' + (a - 1) + '。｜y² 的系数和为 ' + (b + 2) + '，两类项不能再合并。',
      [term(a - 1, 'xy') + ' + ' + b + 'y²', a + 'xy + ' + (b + 2) + 'y²']];
  });

  algebra('poly_multiply', '二项式乘多项式', function (a, b) {
    return ['展开 ' + factor(-a) + '(x² + ' + b + ')。', 'x³ + ' + a + 'x² + ' + b + 'x + ' + a * b,
      '用 x 乘第二个括号，得到 x³ + ' + b + 'x。｜用 ' + a + ' 乘第二个括号，得到 ' + a + 'x² + ' + a * b + '。｜合并两部分，按降幂排列。',
      ['x³ + ' + a + 'x² + ' + a * b, 'x³ + ' + b + 'x + ' + a * b]];
  });

  algebra('square', '展开完全平方', function (a, b) {
    return ['展开 (' + b + 'x − ' + a + ')²。', quadratic(b * b, -2 * a * b, a * a),
      '两个括号都有 ' + b + 'x 和 −' + a + '。｜平方项分别是 ' + b * b + 'x² 与 ' + a * a + '。｜两项交叉积均为 −' + a * b + 'x，合成 −' + 2 * a * b + 'x。',
      [quadratic(b * b, -a * b, a * a), quadratic(b * b, 2 * a * b, a * a)]];
  });

  algebra('divide_monomial', '多项式除以单项式', function (a, b) {
    return ['用 ' + quadratic(b, a, 3) + ' 除以 x，求多项式商。', linear(b, a),
      '首项 ' + b + 'x² 除以 x 得 ' + b + 'x。｜再把 ' + a + 'x 除以 x，得到 ' + a + '。｜常数 3 的次数小于除式次数，留作余式，商为 ' + linear(b, a) + '。',
      [linear(b, a + 3), linear(1, a)]];
  });

  algebra('divide_linear', '除以一次式求商', function (a, b) {
    return ['用 ' + quadratic(1, b - a, -a * b) + ' 除以 ' + factor(a) + '，求商。', linear(1, b),
      '首项 x² 除以 x 得到商的首项 x。｜减去 x' + factor(a) + '，剩下 ' + b + factor(a) + '。｜再除以 ' + factor(a) + ' 得到商的常数项 ' + b + '，无余式。',
      [linear(1, -b), linear(2, b)]];
  });

  numeric('division_remainder', '由除法恒等式求余式', function (a, b) {
    return ['已知除式为 ' + factor(a) + '、商为 x + 1，被除式为 ' + quadratic(1, 1 - a, b) + '。求余式。', a + b,
      '用除式乘商，展开得到 ' + quadratic(1, 1 - a, -a) + '。｜用被除式减去这个乘积，二次项和一次项都抵消。｜只剩常数 ' + b + ' − (' + (-a) + ') = ' + (a + b) + '。'];
  });

  numeric('remainder', '用余式定理直接计算', function (a, b) {
    return ['求 P(x) = ' + quadratic(1, -a, b + a) + ' 除以 ' + factor(a) + ' 的余式。', b + a,
      '线性除法写成 P(x) = ' + factor(a) + 'Q(x) + r。｜取 x = ' + a + '，乘积为 0，故 r = P(' + a + ')。｜代入后二次项与一次项抵消，只剩 ' + (b + a) + '。'];
  });

  algebra('factor_theorem', '用函数值检验因式', function (a, b) {
    return ['已知 P(' + a + ') = 0 且 P(' + (a + b) + ') = 1。对 P 可直接推出哪条结论？', factor(a) + ' 是 P 的因式',
      '除以 ' + factor(a) + ' 的余式是 P(' + a + ')。｜已知这个值为 0，所以 P 可以被它整除。｜因此 ' + factor(a) + ' 是 P 的因式。',
      [factor(a) + ' 不是 P 的因式', factor(a + b) + ' 是 P 的因式']];
  });

  unit('arithmetic-with-polynomials', '多项式四则运算', '🧮', '从同类项与分配律出发，学习多项式除法和余式定理。', {
    realm: { ascend: '叠式仙峰', galaxy: '叠式星阵' },
    landmarks: [{ ico: '🧮', text: '同类项台' }, { ico: '📜', text: '余式碑' }]
  }, [
    ['按同类项归并', '同类项的各个字母及其指数完全相同。合并时只对系数做加减，减去整个多项式要逐项变号。'],
    ['乘法展开', '一个因式中的每一项都要与另一个因式中的每一项相乘。最后收集同类项，完全平方里的交叉项出现两次。'],
    ['多项式带余除法', '每轮用当前最高次项除以除式的最高次项，再减去所得乘积。余式为零或次数小于除式时停止。'],
    ['余式与整除', '除以 x − a 的余式是 P(a)，因为取 x = a 可以让商式乘积消失。P(a) = 0 时除尽，因此 x − a 是因式。']
  ], [
    level('多项式加减', '➕', 'adding_and_subtracting_polynomials adding-and-subtracting-polynomials-2', 'poly_add poly_subtract',
      '字母及指数相同的项代表同一个单项式的不同倍数，可以合并系数。二元多项式中，即使总次数相同也要逐个比对字母的指数。',
      'au + bu = (a + b)u；u 可为 xy、x²y 等单项式。', '化简 (3xy + 2y²) − (xy − 4y²)',
      '去括号：3xy + 2y² − xy + 4y²。｜把两个 xy 项归成一组，合为 2xy。｜把两个 y² 项合为 6y²，结果是 2xy + 6y²。', 'xy 与 y² 同为二次项，但不能合并。'),
    level('多项式乘法', '✖️', 'multiplying_polynomials finding-special-products', 'poly_multiply square',
      '分配律允许一个因式的每一项分别乘另一个因式。两个完全相同的二项式相乘时，两次交叉乘积相等，合并后产生二倍积。',
      '(a ± b)² = a² ± 2ab + b²。', '展开 (2x − 3)²',
      '写成两个 (2x − 3) 相乘。｜两端的平方项是 4x² 和 9，两次交叉积都是 −6x。｜合并得到 4x² − 12x + 9。', '平方覆盖整个二项式，要保留交叉项。'),
    level('多项式带余除法', '➗', 'divide-polynomials-by-monomials divide-polynomials-by-binomials dividing-polynomials-with-remainders',
      'divide_monomial divide_linear division_remainder', '每次选择商的一项，使乘回的最高次项恰好能消去当前的最高次项。这个过程逐步降低剩余项的次数，所以会在余式次数较低时停下。',
      'P = DQ + R，R = 0 或 deg R &lt; deg D。', '用 x² + x + 3 除以 x + 2',
      '先商 x，减去 x(x + 2)，剩 −x + 3。｜再商 −1，减去 −(x + 2)，剩 5。｜商为 x − 1，余式为 5；乘回并加余式可复原被除式。', '减乘积时要连同括号中所有项一起减。'),
    level('余式与因式定理', '🧩', 'remainder-theorem-of-polynomials', 'remainder factor_theorem',
      '除以 x − a 的余式次数小于 1，只可能是常数或零。代入 a 会消去含除式的乘积，因此函数值就等于余式。',
      'P(x) = (x − a)Q(x) + P(a)；P(a) = 0 ⇔ x − a 是 P 的因式。', '检验 x − 2 是否为 x³ − 3x − 2 的因式',
      '令 P(x) = x³ − 3x − 2，取 a = 2。｜计算 P(2) = 8 − 6 − 2 = 0。｜余式为零，故 x − 2 是因式。', '若除式写成 x + 2，应代入 −2。'),
    boss('poly_subtract square divide_monomial division_remainder remainder factor_theorem',
      '先判断目标是展开、求商还是求余式。求商用最高次项逐轮消去；只求一次除式的余式时，直接代入除式的零点。',
      '除式 × 商 + 余式 = 被除式。', '求 x² + 4x + 5 除以 x + 1 的商和余式',
      '代 x = −1，得余式 1 − 4 + 5 = 2。｜被除式减去 2 可分解为 (x + 1)(x + 3)。｜故商是 x + 3；乘回去加 2 验证。', '余式 2 表明 x + 1 不能整除原多项式。')
  ]);

  numeric('binomial_coefficient', '二项展开式的指定项系数', function (a, b) {
    return ['求 (x + ' + a + ')³ 展开后 x² 项的系数。', 3 * a,
      '要得到 x²，三个因式中需选两个 x 和一个常数 ' + a + '。｜任选一个因式取常数，共有 3 种选法。｜每一项的系数都是 ' + a + '，相加为 ' + 3 * a + '。'];
  });

  algebra('binomial_term', '用二项式定理求指定项', function (a, b) {
    return ['(x − ' + a + ')⁴ 展开后含 x³ 的项是哪一个？', '−' + 4 * a + 'x³',
      '四个括号中必须有三个取 x。｜剩余的一个取 −' + a + '，有 4 种位置可选。｜合计取值为 4×(−' + a + ')x³ = −' + 4 * a + 'x³。',
      [4 * a + 'x³', '−' + a + 'x³']];
  });

  algebra('common_factor', '提取多项式公因式', function (a, b) {
    return ['将 ' + a * b + 'x² + ' + a + 'x 分解，提出公因式 ' + a + 'x。', a + 'x(' + linear(b, 1) + ')',
      '两项都含因数 ' + a + ' 和字母 x。｜两项分别除以 ' + a + 'x，得到 ' + b + 'x 和 1。｜提出公因式，得到 ' + a + 'x(' + linear(b, 1) + ')。',
      [a + 'x(' + linear(b, a) + ')', a + 'x(' + linear(b, -1) + ')']];
  });

  algebra('factor_monic', '十字相乘分解二次三项式', function (a, b) {
    return ['在整数范围内分解 ' + quadratic(1, a + b, a * b) + '。', factor(-a) + factor(-b),
      '首项 x² 可由两个 x 相乘得到。｜常数 ' + a * b + ' 分作 ' + a + ' 和 ' + b + '，两数和恰是一次项系数 ' + (a + b) + '。｜因此分解为 ' + factor(-a) + factor(-b) + '。',
      [factor(a) + factor(b), factor(a) + factor(-b)]];
  });

  algebra('factor_group', '二元二次式的分组分解', function (a, b) {
    return ['分解 ' + b + 'x² + ' + (a * b + 1) + 'xy + ' + a + 'y²。', '(' + b + 'x + y)(x + ' + a + 'y)',
      '把中间项拆成 ' + a * b + 'xy 与 xy。｜前两项提 ' + b + 'x，后两项提 y，都留下 x + ' + a + 'y。｜提共同的括号，得到 (' + b + 'x + y)(x + ' + a + 'y)。',
      ['(' + b + 'x − y)(x − ' + a + 'y)', '(' + b + 'x + y)(x − ' + a + 'y)']];
  });

  algebra('difference_squares', '运用平方差公式', function (a, b) {
    return ['分解 ' + b * b + 'x² − ' + a * a + '。', '(' + linear(b, -a) + ')(' + linear(b, a) + ')',
      '第一项是 (' + b + 'x)²，第二项是 ' + a + '²。｜平方差可分解为两底数的差乘两底数的和。｜代入得到 (' + linear(b, -a) + ')(' + linear(b, a) + ')。',
      ['(' + linear(b, -a) + ')²', '(' + linear(b, a) + ')²']];
  });

  algebra('factor_square', '识别完全平方结构', function (a, b) {
    return ['用完全平方公式分解 ' + quadratic(b * b, -2 * a * b, a * a) + '。', '(' + linear(b, -a) + ')²',
      '两端平方项的底可取 ' + b + 'x 与 ' + a + '。｜中间项恰为两底数乘积的负二倍。｜因此原式为 (' + linear(b, -a) + ')²。',
      ['(' + linear(b, a) + ')²', '(' + linear(b, -a) + ')(' + linear(b, a) + ')']];
  });

  algebra('nested_factor', '先提公因式再用平方差', function (a, b) {
    return ['先提公因式再用公式分解 ' + b + 'x³ − ' + b * a * a + 'x。', b + 'x' + factor(a) + factor(-a),
      '两项先同时提出 ' + b + 'x。｜括号内剩下 x² − ' + a * a + '，这是 x 平方与 ' + a + ' 平方的差。｜分解后得到 ' + b + 'x' + factor(a) + factor(-a) + '。',
      [b + 'x' + factor(a) + '²', b + 'x' + factor(-a) + '²']];
  });

  algebra('identity', '用展开辨认恒等式', function (a, b) {
    return ['对所有实数 x，(x + ' + a + ')² − (x − ' + a + ')² 化简成什么？', 4 * a + 'x',
      '平方差的和因式为两括号之和，即 2x。｜差因式为两括号之差，即 ' + 2 * a + '。｜相乘得到 ' + 4 * a + 'x，各步对所有实数成立。',
      [2 * a + 'x', 4 * a + 'x²']];
  });

  numeric('identity_parameter', '用系数对照证明恒等', function (a, b) {
    return ['若 (x + ' + a + ')(x − ' + b + ') ≡ x² + mx − ' + a * b + '，求 m。', a - b,
      '展开左边，一次项是 ' + a + 'x − ' + b + 'x。｜两边对任意 x 相等，同次幂的系数必须相等。｜对照 x 项得 m = ' + (a - b) + '。'];
  });

  algebra('complex_factors', '在复数范围分解平方和', function (a, b) {
    return ['在复数范围内分解 x² + ' + a * a + '。', '(x − ' + a + 'i)(x + ' + a + 'i)',
      '由于 i² = −1，有 (' + a + 'i)² = −' + a * a + '。｜改写为 x² − (' + a + 'i)²。｜应用平方差公式，得到 (x − ' + a + 'i)(x + ' + a + 'i)。',
      [factor(a) + factor(-a), '(x + ' + a + 'i)²']];
  });

  algebra('complex_identity', '把二次式写成共轭因式之积', function (a, b) {
    return ['分解 ' + factor(a) + '² + ' + b * b + '，每个因式须为一次式。', '(' + linear(1, -a) + ' − ' + b + 'i)(' + linear(1, -a) + ' + ' + b + 'i)',
      '视 x − ' + a + ' 为整体 U。｜将 U² + ' + b * b + ' 写成 U² − (' + b + 'i)²。｜分解为 U − ' + b + 'i 与 U + ' + b + 'i 的乘积，再换回 x。',
      ['(' + linear(1, a) + ' − ' + b + 'i)(' + linear(1, a) + ' + ' + b + 'i)', '(' + linear(1, -a) + ' − ' + b + 'i)²']];
  });

  algebra('complex_quadratic', '解有一对复根的二次方程', function (a, b) {
    return ['求方程 ' + quadratic(1, -2 * a, a * a + b * b) + ' = 0 的两个复数解。', 'x = ' + a + ' ± ' + b + 'i',
      '计算判别式：Δ = −' + 4 * b * b + '，小于 0。｜在求根公式中，用 ±' + 2 * b + 'i 表示判别式的两个平方根。｜把 ' + 2 * a + ' ± ' + 2 * b + 'i 除以 2，得 x = ' + a + ' ± ' + b + 'i。',
      ['x = −' + a + ' ± ' + b + 'i', 'x = ' + a + ' ± ' + b]];
  });

  numeric('vieta', '用韦达定理求两根之和', function (a, b) {
    return ['求 ' + quadratic(1, -a, -b) + ' = 0 两根之和。', a,
      '二次项系数为 1，设两根为 r、s，则左边可写成 (x − r)(x − s)。｜展开的一次项系数为 −(r + s)。｜它等于 −' + a + '，所以 r + s = ' + a + '。'];
  });

  numeric('zero', '从因式求指定零点', function (a, b) {
    return ['求 P(x) = x' + factor(a) + factor(-b) + ' 的正零点。', a,
      '令三个因式分别为 0。｜得到候选零点 0、' + a + '、−' + b + '。｜只有 ' + a + ' 为正，故正零点唯一。'];
  });

  algebra('rational_root', '筛选有理根的候选值', function (a, b) {
    var c = 5 * a + 1;
    return ['按有理根定理，' + b + 'x³ + x − ' + c + ' 的有理根可以先试哪一个？只判断候选资格。', c + '/' + b,
      '整数系数多项式的既约有理根 p/q 满足 p 整除常数项、q 整除首项系数。｜' + c + '/' + b + ' 的分子和分母分别来自这两个系数，约分后仍满足整除条件。｜通过筛选只表示可以试代，是否为根还要计算函数值。',
      ['1/' + (2 * b), (c + 1) + '/1']];
  });

  numeric('multiplicity', '从因式指数判断零点重数', function (a, b) {
    return ['P(x) = ' + factor(a) + '^' + b + factor(-1) + '。零点 ' + a + ' 的重数是多少？', b,
      '令 x = ' + a + '，只有因式 ' + factor(a) + ' 为 0。｜另一因式不为 0，因此不增加这个零点的重数。｜指数 ' + b + ' 就是该零点的重数。'];
  });

  algebra('poly_sign', '按零点划分正负区间', function (a, b) {
    return ['P(x) = ' + factor(a) + factor(-b) + ' 在哪个区间内恒为负？', '(−' + b + ', ' + a + ')',
      '两因式在 −' + b + ' 与 ' + a + ' 处为零。｜在两零点之间，x − ' + a + ' 为负，x + ' + b + ' 为正。｜一正一负相乘为负，所以所求区间为 (−' + b + ', ' + a + ')。',
      ['(−∞, −' + b + ')', '(' + a + ', +∞)']];
  });

  algebra('end_behavior', '用首项判断两端走向', function (a, b) {
    var degree = b + 1;
    var leftUp = degree % 2 === 1;
    return ['判断 y = −' + a + 'x^' + degree + ' + 2x − 1 的两端走向。', (leftUp ? '左端向上' : '左端向下') + '，右端向下',
      '远离原点时，最高次项 −' + a + 'x^' + degree + ' 主导。｜x 趋向正无穷时，最高次项趋向负无穷。｜指数是' + (leftUp ? '奇数，负半轴上 x 的幂为负，左端向上' : '偶数，两侧 x 的幂均为正，左端向下') + '。',
      [(leftUp ? '左端向下' : '左端向上') + '，右端向下', (leftUp ? '左端向上' : '左端向下') + '，右端向上']];
  });

  numeric('leading_term', '找出决定两端走向的次数', function (a, b) {
    var n = a % 8 + b + 1;
    return ['在 P(x) = ' + a + 'x² − x^' + n + ' + 3 中，主导两端走向的项的次数是多少？', n,
      '各项次数分别为 2、' + n + ' 和 0。｜当 |x| 越来越大，最高次幂比低次幂增长快。｜主导项是 −x^' + n + '，次数为 ' + n + '。'];
  });

  algebra('symmetry_graph', '由图像识别偶函数', function (a, b, h) {
    var c = a - 10;
    return ['图中蓝线是定义在实数集上的函数图像，纵轴标度从 ' + (c - 1) + ' 到 ' + (c + 7) + '。图示规律对整个图像成立。它具有何种对称性？', '关于 y 轴对称',
      '取横坐标互为相反数的两个点，例如 −1 和 1。｜蓝线在 y 轴两侧互为镜像，这两点纵坐标相同。｜整个图像关于 y 轴对称，所以函数是偶函数。',
      ['关于原点中心对称', '关于 x 轴对称'],
      graph(h, -3, 3, c - 1, c + 7, [function (x) { return x * x + c; }], '蓝色曲线，坐标轴标有刻度。')];
  });

  numeric('symmetry_table', '由奇函数性质补全表格', function (a, b) {
    return ['奇函数 f 的表格中 f(' + a + ') = ' + (a + b) + '。求 f(−' + a + ')。', -a - b,
      '输入 ' + a + ' 与 −' + a + ' 互为相反数。｜奇函数满足 f(−x) = −f(x)。｜因此表中缺项是 −' + (a + b) + '。'];
  });

  algebra('parity_poly', '由幂的奇偶判断函数奇偶', function (a, b) {
    return ['判断 f(x) = ' + a + 'x³ − ' + b + 'x 的奇偶性。', '奇函数',
      '定义域为实数集，关于原点对称。｜将 x 换成 −x，两项都反号，故 f(−x) = −f(x)。｜因此 f 为奇函数。',
      ['偶函数', '既非奇函数也非偶函数']];
  });

  numeric('odd_coefficient', '用偶函数条件求待定系数', function (a, b) {
    return ['已知 f(x) = ' + a + 'x² + (m − ' + b + ')x + 1 是定义在实数集上的偶函数，求 m。', b,
      '二次项和常数项在 x 换成 −x 时都不变。｜一次项在替换后反号；要对所有 x 保持 f(−x) = f(x)，其系数须为 0。｜解 m − ' + b + ' = 0，得到 m = ' + b + '。'];
  });


  numeric('cross_zero', '从图像读出穿过横轴的零点', function (a, b, h) {
    var k = a - 9;
    return ['图示区间从 x = ' + (k - 3) + ' 到 x = ' + (k + 3) + '。蓝色多项式曲线穿过横轴处的零点是多少？', k + 1,
      '找图像和 x 轴相遇的点。｜左边的相遇点两侧都在轴下，只接触；右边的相遇点两侧异号。｜读右边相遇点的横坐标为 ' + (k + 1) + '。',
      null, graph(h, k - 3, k + 3, -8, 8, [function (x) {
        return (x - k + 1) * (x - k + 1) * (x - k - 1);
      }], '多项式曲线遇到横轴两次，穿过横轴的位置用问号标出。', [[k + 1, 0, '?']]),
      ['在横坐标从 ' + (k - 3) + ' 到 ' + (k + 3) + ' 的图中，怎样区分穿过横轴与仅接触横轴？',
        '穿过时两侧的函数值异号', '穿过时两侧的函数值同为正', '穿过时两侧的函数值同为负']];
  });

  unit('polynomial-functions', '多项式函数与因式分解', '🌿', '用展开与因式分解连接代数式、零点和多项式函数图像。', {
    realm: { ascend: '寻根灵谷', galaxy: '零点星轨' },
    landmarks: [{ ico: '🧩', text: '因式门' }, { ico: '📉', text: '零点渡' }]
  }, [
    ['展开和分解', '展开按分配律逐项相乘，二项式定理记录相同乘积出现的次数。因式分解反向寻找乘积，先看公因式，再看公式或分组结构。'],
    ['二次方程的复根', '判别式为负时，实数范围中无根；在复数中可用 i 写出平方根。实系数二次方程的非实根成共轭对，根与系数仍满足韦达定理。'],
    ['零点与重数', '若 (x − r) 在因式分解中出现 m 次，r 是 m 重零点。其余因式在 r 附近符号不变，所以奇重根处穿过横轴，偶重根处接触后回到同侧。'],
    ['图像的整体特征', '两端走向由最高次项决定，横轴交点由零点决定。奇偶性给出关于原点或 y 轴的对称关系。']
  ], [
    level('二项式定理', '🎲', 'binomial-theorem', 'binomial_coefficient binomial_term',
      '展开 n 个二项式相乘时，每个括号只能选一项。出现 k 个第二项的乘积有 C(n,k) 种选法，所以同类项合并时会出现组合数。',
      '(u + v)<sup>n</sup> = Σ<sub>k=0</sub><sup>n</sup> C(n,k)u<sup>n−k</sup>v<sup>k</sup>。', '求 (x + 2)⁴ 中 x² 项',
      '要得到 x²，必须在两个括号中取 x，另两个取 2。｜四个位置选两个给常数，有 C(4,2) = 6 种。｜每种给出 4x²，合并得 24x²。', '组合数是同一种乘积出现的次数，不能省掉常数本身的幂。'),
    level('二次式因式分解', '🧩', 'factoring_polynomials_1 factoring_polynomials_by_grouping_1 factoring_polynomials_2 factoring_polynomials_with_two_variables',
      'common_factor factor_monic factor_group', '先提公因式可以降低结构的复杂度。十字相乘是在反推展开时的一次项；找到合适的两项后，也可先拆中间项再分组。',
      '(px + qy)(rx + sy) = prx² + (ps + qr)xy + qsy²。', '分解 2x² + 7xy + 3y²',
      '将 7xy 拆为 6xy + xy，使前后两组能提出相同括号。｜前两项提出 2x，后两项提出 y，得到 2x(x + 3y) + y(x + 3y)。｜再提 x + 3y，得 (2x + y)(x + 3y)。', '列十字后要核对两项交叉乘积之和。'),
    level('公式法分解因式', '📐', 'factoring_difference_of_squares_1 factoring_difference_of_squares_2 factoring-perfect-squares factoring_difference_of_squares_3',
      'difference_squares factor_square nested_factor', '公式法是把已知的乘法公式倒过来用。可以把一个括号视为整体，或先提取公因式，再检查剩下的平方结构。',
      'U² − V² = (U − V)(U + V)；U² ± 2UV + V² = (U ± V)²。', '分解 3x³ − 12x',
      '两项同含 3x，先提出，得 3x(x² − 4)。｜括号中 4 = 2²，符合平方差结构。｜所以原式为 3x(x − 2)(x + 2)。', '只有平方差可以直接用和差积公式。'),
    level('多项式恒等式', '🔎', 'polynomial-identities', 'identity identity_parameter',
      '恒等式在所有允许的输入下都成立。可把两边分别展开并比较同次项系数，也可用公式把一边直接变成另一边。',
      'A(x) ≡ B(x) 当且仅当对应幂次的系数都相等。', '证明 (x + 3)² − (x − 3)² ≡ 12x',
      '把两括号分别视作 U 与 V，原式为 U² − V²。｜U + V = 2x，U − V = 6。｜相乘为 12x，推导对所有实数 x 成立。', '验证几个特殊值只能找反例，恒等需要一般推导。'),
    level('复数范围的因式分解', '🌌', 'equivalent-forms-of-expressions-with-complex-numbers', 'complex_factors complex_identity',
      '在复数中，负实数等于一个纯虚数的平方。于是实数范围中无法拆开的平方和，可以重写成平方差并得到一对共轭因式。',
      'U² + b² = U² − (bi)² = (U − bi)(U + bi)。', '在复数范围内分解 (x − 2)² + 9',
      '把 x − 2 视作 U，常数项 9 写成 −(3i)²。｜按平方差公式得 (U − 3i)(U + 3i)。｜换回 U，得到 (x − 2 − 3i)(x − 2 + 3i)。', '回乘时交叉项应抵消，常数部分为正。'),
    level('二次方程的复数解', '🌀', 'quadratic-formula-with-complex-solutions', 'complex_quadratic vieta',
      '二次方程配方后可能要求一个平方等于负数。复数允许这样的平方，负判别式给出共轭的一对根；展开两个一次因式还能读出根的和与积。',
      'x = (−b ± √Δ)/(2a)，Δ = b² − 4ac；两根之和 −b/a、积 c/a。', '解 x² − 6x + 13 = 0',
      '求判别式 Δ = 36 − 52 = −16。｜把判别式的平方根写为 ±4i，代入得 x = (6 ± 4i)/2。｜两根为 3 ± 2i，和为 6，积为 13，符合韦达定理。', '分母 2a 要除以分子整体。'),
    level('多项式的零点', '🎯', 'find-the-zeros-of-polynomials', 'zero rational_root',
      '乘积为零当且仅当至少一个因式为零。还没有因式分解时，可以用有理根定理缩小候选范围，再以余式定理逐一验证。',
      '若最简分数 p/q 为整数系数多项式的根，则 p 整除常数项，q 整除首项系数。', '检验 1/2 是否为 2x³ + x² − 2x + 1 的零点',
      '1 整除常数项 1，2 整除首项系数 2，因此 1/2 是候选值。｜代入得到 1/4 + 1/4 − 1 + 1 = 1/2。｜函数值非零，因此它不是真正的零点。', '有理根检验给的是必要条件，筛选后还要代入。'),
    level('零点重数与图像', '📈', 'using-zeros-to-graph-polynomials positive-and-negative-intervals-of-polynomials',
      'multiplicity poly_sign cross_zero', '零点把实数轴分成若干区间，连续的多项式函数在各区间内不会变号。跨过一个零点时，只有含这个根的因式变号；这样的因式有奇数个才会使乘积变号。',
      'P(x) = (x − r)<sup>m</sup>Q(x)，Q(r) ≠ 0；奇重穿过，偶重接触。', '判断 P(x) = (x + 1)²(x − 2) 在两个零点附近的图像',
      '零点 −1 的重数为 2，零点 2 的重数为 1。｜在 x &lt; 2 且 x ≠ −1 时，平方项为正，x − 2 为负，乘积为负。｜在 x &gt; 2 时乘积为正，所以 −1 处接触横轴，2 处从下方穿过横轴。', '求正负区间时不把零点算进去。'),
    level('多项式的两端走向', '🛤️', 'determine-the-end-behavior-of-polynomials', 'end_behavior leading_term',
      '当自变量的绝对值越来越大，低次项与最高次项的比值趋向零。因而判断两端向上还是向下，只须看最高次项的系数和次数奇偶。',
      '若首项为 ax<sup>n</sup>，则 <span class="m-frac"><span class="m-num">P(x)</span><span class="m-den">ax<sup>n</sup></span></span> → 1（|x| → ∞）。', '判断 y = −2x⁵ + 4x² + 1 的两端走向',
      '最高次项是 −2x⁵。｜右端 x 为很大的正数，−2x⁵ 趋向负无穷。｜左端 x 为绝对值很大的负数，−2x⁵ 趋向正无穷。', '两端走向不能由常数项或最高的系数决定。'),
    level('从图表识别奇偶性', '🪞', 'even_and_odd_functions', 'symmetry_graph symmetry_table',
      '比较横坐标互为相反数的点。偶函数的纵坐标相同，形成关于 y 轴的镜像；奇函数的纵坐标也互为相反数，形成关于原点的中心对称。',
      '偶函数：f(−x) = f(x)；奇函数：f(−x) = −f(x)；定义域须关于 0 对称。', '已知偶函数 f 的图像经过 (3, −2)，补出对称点',
      '关于 y 轴对称时，横坐标 3 变为 −3。｜纵坐标仍为 −2。｜所以对称点为 (−3, −2)，表中也可补出 f(−3) = −2。', '只有局部图像或少数表格数据时，须有对称规律延伸到整个定义域的依据。'),
    level('从解析式判断奇偶性', '✏️', 'determine-if-a-polynomial-is-even-or-odd', 'parity_poly odd_coefficient',
      '把 x 换成 −x，偶次幂不变，奇次幂变号。先合并同类项，再检查整个式子的变化，避免被可以抵消的项误导。',
      '只含非零偶次项（含常数项）的多项式为偶函数，只含非零奇次项的为奇函数；零函数两者兼具。', '判断 f(x) = 3x⁴ − 5x² + 2',
      '定义域为全体实数，关于零对称。｜将 x 换成 −x，四次、二次和常数项保持不变。｜所以 f(−x) = f(x)，是偶函数。', '判断的是整个函数，单独一个偶次项不能说明函数为偶。'),
    boss('factor_group nested_factor complex_quadratic rational_root cross_zero end_behavior',
      '多项式先找结构：展开用分配律或二项式定理，分解先提公因式。看图像时先用零点分区，再看重数和首项；二次方程可用判别式与韦达定理交叉核对。',
      '因式 → 零点 → 重数与符号；首项 → 两端走向。', '分析 P(x) = x³ − 4x 的零点和符号',
      '提出 x，剩下 x² − 4；再分解为 x(x − 2)(x + 2)。｜三个零点 −2、0、2 都是一重，经过每个零点都变号。｜首项为正的三次项，右端为正；向左依次得到正、负、正、负四段符号。', '符号区间以零点分隔，图像两端并不代表全段正负。')
  ]);

  numeric('radical_solve', '解一边为常数的根式方程', function (a, b) {
    return ['解 √(x + ' + a + ') = ' + b + '。求 x。', b * b - a,
      '右边为正，两边平方得 x + ' + a + ' = ' + b * b + '。｜移项，得到 x = ' + (b * b - a) + '。｜代回后根号内为 ' + b * b + '，主平方根为 ' + b + '，候选值成立。'];
  });

  numeric('radical_transpose', '先移项再解根式方程', function (a, b) {
    return ['解 2√(x − ' + a + ') + 3 = ' + (2 * b + 3) + '。求 x。', a + b * b,
      '两边先减 3，再除以 2，得 √(x − ' + a + ') = ' + b + '。｜两边平方，解 x − ' + a + ' = ' + b * b + '。｜得 x = ' + (a + b * b) + '；代回根号有意义，等式成立。'];
  });

  algebra('radical_extraneous', '判断平方所得增根', function (a, b) {
    return ['解 √(x − ' + a + ') = −' + b + ' 时，两边平方得到 x = ' + (a + b * b) + '。原方程的情况如何？', '无实数解，候选值是增根',
      '实数范围中，平方根函数的输出非负。｜原式右边恒为 −' + b + '，小于 0。｜候选值使左边为 ' + b + '，因此不能满足原方程。',
      ['有唯一实数解，候选值成立', '有两个实数解，候选值是较大解']];
  });

  numeric('radical_candidate', '从平方后的候选值中筛出真解', function (a, b) {
    var c = b * (b - 1);
    return ['解 √(' + linear(1, c - a) + ') = x − ' + a + '。平方会得到两个候选值，求原方程的解。', a + b,
      '令 u = x − ' + a + '，左边就是 √(u + ' + c + ')，右边为 u，因此 u ≥ 0。｜平方得到 u² − u − ' + c + ' = 0，分解为 ' +
      factor(b, 'u') + factor(1 - b, 'u') + ' = 0。｜取非负解 u = ' + b + '，换回 x 得 ' + (a + b) + '，代回原式成立。'];
  });

  numeric('sqrt_graph', '从平方根图像读定义域端点', function (a, b, h) {
    var k = a - 10;
    return ['观察横轴标度从 ' + (k - 2) + ' 到 ' + (k + 6) + ' 的平方根函数图像。定义域的左端点是多少？', k,
      '平方根曲线从一个端点开始向右延伸。｜在网格上把端点竖直投到横坐标刻度。｜横坐标为 ' + k + '，因此定义域为 [' + k + ', +∞)。', null,
      graph(h, k - 2, k + 6, b - 1, b + 3, [function (x) { return x < k ? null : b + Math.sqrt(x - k); }],
        '平方根函数图像，左侧有一个端点，坐标轴有刻度。', [[k, b, '?']]),
      ['观察横轴标度从 ' + (k - 2) + ' 到 ' + (k + 6) + ' 的平方根曲线。从问号所在点怎样读出定义域左端点？',
        '取该点的横坐标', '取该点的纵坐标', '取该点到原点的距离']];
  });

  numeric('cuberoot_graph', '读出立方根图像的关键点', function (a, b, h) {
    var k = a - 10;
    var c = b - 3;
    return ['图中是从 y = ∛x 平移得到的曲线，横轴标度从 ' + (k - 4) + ' 到 ' + (k + 4) + '。标问号的点位于原点的对应位置，其纵坐标是多少？', c,
      '平移后原点仍对应曲线转弯最陡的位置，图中已标出。｜把该点水平投到纵坐标刻度。｜读出纵坐标 ' + c + '，也就是竖直平移量。', null,
      graph(h, k - 4, k + 4, c - 2, c + 2, [function (x) {
        return c + (x < k ? -1 : 1) * Math.pow(Math.abs(x - k), 1 / 3);
      }], '立方根函数图像，问号点与原函数的原点对应。', [[k, c, '?']]),
      ['图中立方根曲线的横轴标度从 ' + (k - 4) + ' 到 ' + (k + 4) + '。问号点是原点平移所得。怎样读取竖直平移量？',
        '读该点的纵坐标', '读该点的横坐标', '读该点到原点的距离']];
  });

  unit('radical-equations-and-functions', '根式方程与根式函数', '🌱', '用根号的定义域和符号限制解方程、读图像。', {
    realm: { ascend: '开方灵泉', galaxy: '根式星湾' },
    landmarks: [{ ico: '🌱', text: '开方井' }, { ico: '🚧', text: '验根关' }]
  }, [
    ['非负平方根', '√u 在实数范围要求 u ≥ 0，并且 √u ≥ 0。由此可先判断方程另一边必须满足什么符号条件。'],
    ['平方与验根', '平方会把互为相反数的值变成同一个数，因此可能引入增根。解出候选值后，要代回原方程。'],
    ['平方根图像', 'y = √(x − a) + b 从 (a, b) 出发向右上方伸展。端点来自根号内等于零。'],
    ['立方根图像', '任意实数都有实立方根，立方根函数在实数域上递增。平移改变对称中心的位置，定义域仍是全体实数。']
  ], [
    level('解平方根方程', '✏️', 'solve-square-root-equations-basic solve-square-root-equations-advanced', 'radical_solve radical_transpose',
      '先孤立根式，便能看清右边是否非负。平方消去根号之后得到代数方程，解出的每个候选值仍要核对原式。',
      '√A = B ⇔ A = B² 且 B ≥ 0（实数范围）。', '解 2√(x − 1) + 4 = 10',
      '先减去 4，再除以 2，得 √(x − 1) = 3。｜平方得到 x − 1 = 9，所以 x = 10。｜代回原式得 2×3 + 4 = 10，解成立。', '平方应当在根式单独位于等号一边之后进行。'),
    level('平方产生的增根', '🚦', 'extraneous-solutions-to-radical-equations', 'radical_extraneous radical_candidate',
      '平方只能保留绝对值相等的信息。候选值若让两边互为相反数，就会满足平方后的式子，却不满足原方程。',
      '√A = B 需要同时满足 A ≥ 0、B ≥ 0 与 A = B²。', '解 √(x + 6) = x',
      '原式要求 x ≥ 0。｜两边平方得 x² − x − 6 = 0，分解得 x = 3 或 x = −2。｜−2 不满足 x ≥ 0；代入 3 得 √9 = 3，因此只有 x = 3。', '验根应代回原方程，平方后的方程会接受增根。'),
    level('平方根与立方根图像', '📈', 'graphs-of-radical-functions', 'sqrt_graph cuberoot_graph',
      '平方根和立方根的差别来自平方与立方的值域。平方根只有非负输入，所以图像带端点；立方根接收所有实数，因此可以从两端延伸。',
      'y = √(x − a) + b：x ≥ a，y ≥ b；y = ∛(x − a) + b：定义域和值域都是实数集。', '找 y = √(x + 2) − 1 的起点',
      '根号内最小允许值为 0，令 x + 2 = 0。｜解得 x = −2，并代回得到 y = −1。｜曲线从 (−2, −1) 向右上方展开。', '区分横坐标端点和纵坐标最小值。'),
    boss('radical_solve radical_transpose radical_extraneous sqrt_graph cuberoot_graph',
      '遇到根式先写出允许范围，再决定平方或直接读图。求交点可以把图像关系变为方程，但要用原方程或图像筛掉增根。',
      '先限域与判符号，再解候选值，最后代回。', '求 y = √(x − 1) 和 y = x − 3 的交点',
      '交点要求 x ≥ 3，才能使两个纵坐标都非负。｜平方得到 x² − 7x + 10 = 0，候选 x = 2 或 5。｜保留 x = 5，验得 y = 2，故交点为 (5, 2)。', '方程解出的 x 是交点横坐标，还要代入求纵坐标。')
  ]);


  algebra('cancel_monomial', '约去单项公因式', function (a, b) {
    return ['在 x ≠ 0 时，约分 (' + a * b + 'x³) ÷ (' + a + 'x)。', b + 'x²',
      '分子、分母都含非零因子 ' + a + 'x。｜分子除以公因子，次数由 3 降到 2，系数为 ' + b + '。｜分母除以公因子后为 1，故结果为 ' + b + 'x²。',
      [b + 'x³', a * b + 'x²']];
  });

  algebra('cancel_binomial', '分解后约去多项式公因式', function (a, b) {
    return ['约分 (x² − ' + a * a + ') ÷ (' + linear(1, -a) + ')，其中 x ≠ ' + a + '。', linear(1, a),
      '分子是平方差，拆成 ' + factor(a) + factor(-a) + '。｜' + factor(a) + ' 在原定义域内不为 0，可以约去。｜结果为 ' + linear(1, a) + '，仍须满足 x ≠ ' + a + '。',
      [linear(1, -a), 'x² + ' + a * a]];
  });

  algebra('cancel_twice', '多重约分后保留定义域', function (a, b) {
    return ['化简 (x' + factor(a) + ') ÷ (x²' + factor(a) + ')，哪一项同时给出正确的式子和原限制？', '1/x，x ≠ 0 且 x ≠ ' + a,
      '原分母 x²(x − ' + a + ') 的零点是 0 和 ' + a + '。｜约去同因子 x(x − ' + a + ')，分母还剩一个 x。｜写出 1/x，并保留两个原禁值。',
      ['1/x，x ≠ 0', '1/x²，x ≠ 0 且 x ≠ ' + a]];
  });

  algebra('fraction_product', '分式乘法与交叉约分', function (a, b) {
    return ['在 x ≠ 0、x ≠ ' + a + ' 时，化简 (' + b + 'x ÷ ' + factor(a) + ') × (' + factor(a) + ' ÷ x²)。', b + '/x',
      '分式相乘时分子相乘、分母相乘。｜上下都有 x 与 x − ' + a + '，都不为 0，可分别约去。｜分子剩 ' + b + '，分母剩 x，结果为 ' + b + '/x。',
      [b + '/x²', b + 'x']];
  });

  algebra('fraction_division', '除以分式改乘倒数', function (a, b) {
    return ['设 x ≠ 0 且 x ≠ ' + a + '，化简 (x² ÷ ' + factor(a) + ') ÷ (x ÷ ' + factor(a) + ')。', 'x',
      '除数的分子 x 与分母 x − ' + a + ' 都不为 0。｜将除法改成乘以倒数，分子变为 x²(x − ' + a + ')。｜分母为 x(x − ' + a + ')，约分后得到 x。',
      ['1/x', 'x²']];
  });

  algebra('fraction_factor_product', '先分解再进行分式乘除', function (a, b) {
    return ['在 x ≠ ' + a + ' 且 x ≠ −' + a + ' 时，化简 ((x² − ' + a * a + ') ÷ ' + factor(a) + ') × (' + b + ' ÷ ' + factor(-a) + '²)。', b + ' ÷ ' + factor(-a),
      '把平方差拆成 ' + factor(a) + factor(-a) + '。｜约去第一个分母的 x − ' + a + '，并与第二个分母约去一个 x + ' + a + '。｜剩下 ' + b + ' ÷ ' + factor(-a) + '。',
      [b + ' ÷ ' + factor(a), b + ' ÷ ' + factor(-a) + '²']];
  });

  algebra('fraction_same_den', '同分母分式相减', function (a, b) {
    return ['在 x ≠ ' + a + ' 时，化简 ((' + b + 'x + 1) ÷ ' + factor(a) + ') − ((x + 1) ÷ ' + factor(a) + ')。', '(' + term(b - 1, 'x') + ') ÷ ' + factor(a),
      '两个分式的分母相同，保留分母。｜分子作差，两个常数 1 抵消。｜合并同类项得 ' + term(b - 1, 'x') + '，再除以 ' + factor(a) + '。',
      ['(' + term(b + 1, 'x') + ') ÷ ' + factor(a), '(' + linear(b - 1, 2) + ') ÷ ' + factor(a)]];
  });

  algebra('fraction_lcm', '找最简公分母', function (a, b) {
    return ['分母为 x' + factor(a) + '² 与 x²' + factor(a) + '。求首项系数为 1 的最简公分母。', 'x²' + factor(a) + '²',
      '两个分母都含一次因式 x 和 x − ' + a + '。｜每个因式取它在两个分母中出现的最高次数，都是 2。｜最简公分母是 x²' + factor(a) + '²。',
      ['x' + factor(a) + '²', 'x³' + factor(a) + '³']];
  });

  algebra('fraction_unlike_den', '异分母分式通分相加', function (a, b) {
    return ['在 x ≠ 0 且 x ≠ ' + a + ' 时，化简 1/x + ' + b + ' ÷ ' + factor(a) + '。', '(' + linear(b + 1, -a) + ') ÷ (x' + factor(a) + ')',
      '最简公分母为 x' + factor(a) + '。｜第一个分子乘 x − ' + a + '，第二个分子乘 x。｜相加得到 ' + linear(b + 1, -a) + '，再除以公分母。',
      ['(' + linear(b + 1, a) + ') ÷ (x' + factor(a) + ')', (b + 1) + ' ÷ (x' + factor(a) + ')']];
  });

  algebra('fraction_factor_sum', '分母分解后再通分', function (a, b) {
    var denominator = '(x² − ' + a * a + ')';
    return ['化简 1 ÷ ' + denominator + ' − ' + b + ' ÷ ' + factor(a) + '，其中 x ≠ ±' + a + '。', '(' + linear(-b, 1 - b * a) + ') ÷ ' + denominator,
      '把 x² − ' + a * a + ' 分解为 ' + factor(a) + factor(-a) + '。｜第二个分式通分时分子乘 ' + factor(-a) + '。｜相减得 1 − ' + b + factor(-a) + ' = ' + linear(-b, 1 - b * a) + '，再除以公分母。',
      ['(' + linear(b, 1 + b * a) + ') ÷ ' + denominator, '(' + linear(-b, 1 + b * a) + ') ÷ ' + denominator]];
  });

  algebra('nested_fraction', '化简繁分式', function (a, b) {
    return ['在 x ≠ 0 时，将 (1 + ' + a + '/x) ÷ (' + b + '/x) 化为分母为常数的式子。', factor(-a) + ' ÷ ' + b,
      '把大分式的分子和分母都乘 x。｜大分子变为 x + ' + a + '，大分母变为 ' + b + '。｜所得式子为 ' + factor(-a) + ' ÷ ' + b + '，保留 x ≠ 0。',
      [factor(a) + ' ÷ ' + b, factor(-a) + ' ÷ (' + b + 'x)']];
  });

  numeric('nested_value', '用同乘法求繁分式的值', function (a, b) {
    return ['直接求 (' + a + '/'+ b + ' + 1) ÷ (1/' + b + ') 的值。', a + b,
      '大分子和大分母都乘 ' + b + '，商不变。｜大分子变为 ' + a + ' + ' + b + '，大分母变为 1。｜相除得 ' + (a + b) + '。'];
  });

  numeric('rational_equation', '清除分母求解', function (a, b) {
    return ['解 ' + 3 * b + ' ÷ ' + factor(a) + ' = ' + b + '。求 x。', a + 3,
      '原分母要求 x ≠ ' + a + '。｜两边同乘 x − ' + a + '，再同除以 ' + b + '，得到 x − ' + a + ' = 3。｜解得 x = ' + (a + 3) + '，满足分母限制，代回成立。'];
  });

  numeric('rational_two_den', '用公分母解分式方程', function (a, b) {
    return ['解 1/x + 1/' + a + ' = ' + (b + 1) + '/' + a + '。求 x（可用分数）。', [a, b],
      '原方程要求 x ≠ 0。｜两边同乘 ' + a + 'x，得 ' + a + ' + x = ' + (b + 1) + 'x。｜解得 x = ' + a + '/' + b + '，非零，代回成立。'];
  });

  numeric('rational_quadratic', '清除分母后解二次方程', function (a, b) {
    return ['解 ' + b * b + ' ÷ ' + factor(a) + ' = ' + linear(1, -a) + '，求较大的解。', a + b,
      '先排除使分母为零的 x = ' + a + '。｜两边乘以 x − ' + a + '，得到 ' + factor(a) + '² = ' + b * b + '。｜两个解是 ' +
      (a - b) + ' 和 ' + (a + b) + '，均满足原限制，较大的是 ' + (a + b) + '。'];
  });

  algebra('rational_excluded', '排除分式方程的禁值', function (a, b) {
    return ['解方程 (' + linear(1, b - a) + ') ÷ ' + factor(a) + ' = ' + b + ' ÷ ' + factor(a) + '。', '无解',
      '原方程首先要求 x ≠ ' + a + '。｜乘以公分母后只剩 x + (' + (b - a) + ') = ' + b + '，得唯一候选值 x = ' + a + '。｜候选值使原分母为零，因此方程无解。',
      ['x = ' + a, 'x = −' + a]];
  });

  algebra('variation', '识别正比例与反比例', function (a, b) {
    return ['某工作总量固定为 ' + a * b + '，恒定效率 x 与完工时间 y 均为正数。选择正确关系。', 'y = ' + a * b + '/x，y 与 x 成反比例',
      '工作总量等于效率乘时间。｜总量固定，意味着 xy = ' + a * b + ' 为常数。｜两边除以 x，得到反比例关系 y = ' + a * b + '/x。',
      ['y = ' + a * b + 'x，y 与 x 成正比例', 'y = ' + a * b + ' − x，y 与 x 成一次关系']];
  });

  numeric('direct_variation', '按正比例求对应量', function (a, b) {
    return ['y 与 x 成正比例，当 x = ' + a + ' 时 y = ' + a * b + '。求 x = 1 时的 y。', b,
      '设 y = kx，由已知值求比例系数。｜k = ' + a * b + ' ÷ ' + a + ' = ' + b + '。｜在 x = 1 时 y = ' + b + '。'];
  });

  numeric('horizontal_same', '同次数时读水平渐近线', function (a, b) {
    return ['有理函数 y = (' + quadratic(b, a, 1) + ') ÷ (x² + 1) 的水平渐近线纵坐标是多少？', b,
      '分子分母同除以 x²。｜当 x 趋向正或负无穷时，所有含 1/x 或 1/x² 的项趋向 0。｜所得极限为 ' + b + ' ÷ 1 = ' + b + '，所以水平渐近线为 y = ' + b + '。'];
  });

  algebra('horizontal_degrees', '分子次数小于分母次数', function (a, b) {
    return ['判断 y = (' + linear(a, b) + ') ÷ (x² + 1) 的水平渐近线。', 'y = 0',
      '分母次数为 2，分子次数为 1。｜分子分母同除以 x²，分子各项趋于 0，分母趋于 1。｜所以水平渐近线为 y = 0。',
      ['y = ' + a, 'y = −' + b]];
  });

  numeric('hole_value', '从约分结果求洞的纵坐标', function (a, b) {
    return ['y = (' + factor(a) + '(' + linear(1, b) + ')) ÷ ' + factor(a) + ' 的图像有一个洞。求洞的纵坐标。', a + b,
      '原分母在 x = ' + a + ' 为零，图像缺少该横坐标处的点。｜在其余输入上可以约去公因式，得 y = ' + linear(1, b) + '。｜用化简式求缺点的位置：纵坐标为 ' + a + ' + ' + b + ' = ' + (a + b) + '。'];
  });

  numeric('vertical_asymptote', '求竖直渐近线的横坐标', function (a, b) {
    return ['y = (x' + factor(-b) + ') ÷ (' + factor(a) + factor(-b) + ') 的竖直渐近线横坐标是多少？', a,
      '分母为零的候选值是 ' + a + ' 和 −' + b + '。｜约去 x + ' + b + '，−' + b + ' 处成为洞。｜在 x 接近 ' + a + ' 时，化简后分子趋于非零数，分母趋于零，故竖直渐近线为 x = ' + a + '。'];
  });

  numeric('rational_graph', '从有理函数图像定位洞', function (a, b, h) {
    var k = a - 10;
    var m = k + 2;
    return ['图中为有理函数的两支曲线，横轴标度从 ' + (k - 4) + ' 到 ' + (k + 4) + '。空心圆所示的洞横坐标是多少？', m,
      '先区分空心圆与曲线接近的渐近位置。｜空心圆表示此处缺一个有限坐标的点。｜把空心点向横轴投影，读得 x = ' + m + '。', null,
      graph(h, k - 4, k + 4, b - 5, b + 5, [function (x) {
        return x === k ? null : b + 2 / (x - k);
      }], '有理函数曲线有两支，其中一支带有空心圆；坐标轴标有刻度。', [[m, b + 1, '', true]]),
      ['横轴标度从 ' + (k - 4) + ' 到 ' + (k + 4) + ' 的图中，空心圆表示什么？',
        '曲线在这里缺少一个有限坐标的点', '曲线在这里穿过水平渐近线', '函数值在这里附近无界增大或减小']];
  });

  algebra('rational_branches', '判断有理函数两支的位置', function (a, b) {
    return ['对 y = ' + b + ' + 1 ÷ ' + factor(a) + '，位于竖直渐近线右侧的一支，相对于 y = ' + b + ' 在哪里？',
      '在水平渐近线上方', '右支满足 x > ' + a + '。｜因此 1/(x − ' + a + ') 大于 0。｜把正数加到 ' + b + ' 上，得到右支恒在 y = ' + b + ' 上方。',
      ['在水平渐近线下方', '先在线下，再穿过水平渐近线']];
  });

  unit('rational-expressions-equations-and-functions', '分式与有理函数', '➗', '把分式运算、方程的禁值和有理函数的间断点联系起来。', {
    realm: { ascend: '分式天堑', galaxy: '有理星隙' },
    landmarks: [{ ico: '🚫', text: '禁值界' }, { ico: '🛰️', text: '渐近塔' }]
  }, [
    ['约分保留原条件', '可以消去分子分母中共同的非零因式。原分母为零的输入仍被排除，化简式只在原定义域内使用。'],
    ['通分与乘除', '通分把各分母变成同一个式子，先分解再取每个因式的最高次数。分式除法要乘倒数，还要排除除数为零的输入。'],
    ['解分式方程', '先列所有禁值，再同乘公分母化为整式方程。解出候选值后逐个核对原分母和原等式。'],
    ['渐近线与洞', '分母某零点若约分后消失，且化简式在那里有有限值，就留下一个洞。若约分后分母仍为零且分子非零，就是竖直渐近线；水平渐近线描述两端的极限。']
  ], [
    level('分式的约分', '✂️', 'simplifying_rational_expressions_1 simplifying_rational_expressions_2 simplifying_rational_expressions_3',
      'cancel_monomial cancel_binomial cancel_twice', '约分来自分子、分母同除一个非零数。对于含字母的式子，必须先确认该因式在原定义域里非零，然后才能消掉。',
      '(AC)/(BC) = A/B，原限制为 B ≠ 0 且 C ≠ 0。', '化简 (x² − 9)/(x² + 3x)',
      '分解为 (x − 3)(x + 3) ÷ [x(x + 3)]。｜从原分母排除 x = 0 和 x = −3。｜约去 x + 3，结果为 (x − 3)/x，保留原限制。', '可约的是乘积中的因式，加减号两侧的项须先分解。'),
    level('分式的乘除', '✖️', 'multiplying_and_dividing_rational_expressions_1 multiplying_and_dividing_rational_expressions_2 multiplying_and_dividing_rational_expressions_3',
      'fraction_product fraction_division fraction_factor_product', '乘法把所有分子因式和分母因式归到一起。除以一个非零分式，相当于乘它的倒数，因此原除数的分子和分母都要检查。',
      '(A/B) ÷ (C/D) = (AD)/(BC)，B、C、D 均非零。', '化简 (x² − 4)/x ÷ (x + 2)/x²',
      '原式要求 x ≠ 0 且 x ≠ −2。｜分解平方差，并把除法改成乘 x²/(x + 2)。｜约去公共因式后得到 x(x − 2)，保留两个禁值。', '只把除数上下颠倒。'),
    level('分式的通分与加减', '➕', 'adding_and_subtracting_rational_expressions adding_and_subtracting_rational_expressions_2 least_common_multiple adding_and_subtracting_rational_expressions_3 adding_and_subtracting_rational_expressions_5',
      'fraction_same_den fraction_lcm fraction_unlike_den fraction_factor_sum', '分母决定每个分数单位的大小，只有单位相同才能直接加减分子。先分解各分母，用每个因式的最高次数构造最简公分母。',
      'A/B ± C/D = (AD ± BC)/(BD)；有公因式时优先用最简公分母。', '化简 1/(x − 2) − 1/(x² − 4)',
      '分解 x² − 4 = (x − 2)(x + 2)，禁值为 ±2。｜第一个分式扩分为 (x + 2)/(x² − 4)。｜相减后分子为 x + 1，结果为 (x + 1)/(x² − 4)。', '减去一个分式时，应减去它通分后的整个分子。'),
    level('繁分式化简', '🧱', 'nested-fractions', 'nested_fraction nested_value',
      '大分式也是一个商。分子分母一起乘以小分式的公分母，既能保持商的值，又能把内部的分母一次消去。',
      '若小分式公分母为 L，则 <span class="m-frac"><span class="m-num">分子</span><span class="m-den">分母</span></span> = <span class="m-frac"><span class="m-num">L × 分子</span><span class="m-den">L × 分母</span></span>，且 L 非零。', '化简 (1 + 2/x) ÷ (3/x)',
      '原式要求 x ≠ 0。｜大分子和大分母分别乘 x，得到 x + 2 与 3。｜结果为 (x + 2)/3，仍然要求 x ≠ 0。', '同乘时要乘到大分子中的每一项。'),
    level('解分式方程', '✏️', 'linear_equations_4 solving_rational_equations_2 rational-equations-3', 'rational_equation rational_two_den rational_quadratic rational_excluded',
      '把等号两边同乘公分母，可以消去分式。这个变形只有在公分母不为零时才可逆，因此解整式方程之后还要验证禁值。',
      '先列原分母的禁值 → 同乘最简公分母 → 验根。', '解 1/x + 1/2 = 3/4',
      '原方程要求 x ≠ 0，选公分母 4x。｜同乘后得到 4 + 2x = 3x，解得 x = 4。｜代回 1/4 + 1/2 = 3/4，成立。', '用公分母同乘等式每一项，包括常数项。'),
    level('正比例与反比例', '⚖️', 'direct_and_inverse_variation', 'variation direct_variation',
      '正比例保持相同的比值，反比例保持相同的乘积。输入翻倍时，正比例输出翻倍，反比例输出减半。',
      '正比例 y = kx；反比例 y = k/x（k ≠ 0，x ≠ 0）。', '用 6 台同效率机器做固定工作需 4 小时，8 台需要多久？',
      '机器台数 x 与时间 y 的乘积固定，xy = 6×4 = 24。｜代入新台数 8，得 8y = 24。｜求得 y = 3 小时。', '同向变化不足以证明正比例，还须检验比值恒定。'),
    level('水平渐近线', '🌅', 'end-behavior-of-rational-functions', 'horizontal_same horizontal_degrees',
      '当 |x| 很大时，分母最高次项增长最快。分子分母同除以这个幂次，可以看清哪些项趋于零以及比值是否趋向一个常数。',
      '分子次数小于分母时 y → 0；次数相同则 y → 首项系数的比。', '求 y = (3x² + 1)/(2x² − x) 的水平渐近线',
      '分子和分母的次数同为 2。｜同除以 x²，得到 <span class="m-frac"><span class="m-num">3 + <span class="m-frac"><span class="m-num">1</span><span class="m-den">x²</span></span></span><span class="m-den">2 − <span class="m-frac"><span class="m-num">1</span><span class="m-den">x</span></span></span></span>。｜令 x 趋向两侧无穷，得到极限 3/2，故水平渐近线为 y = 3/2。', '渐近线由极限决定，曲线可以在有限处穿过水平渐近线。'),
    level('间断点与竖直渐近线', '🕳️', 'points-of-discontinuity-of-rational-functions analyze-vertical-asymptotes-of-rational-functions',
      'hole_value vertical_asymptote', '原分母的零点都是原定义域中的缺口。把公因式约尽后，若该点化简分母非零，就是可去间断点（图上的洞）；若仍为零且分子非零，函数值会在该处附近无界。',
      '约分前记禁值，约分后分辨洞与竖直渐近线。', '分析 y = (x − 2)/[(x − 2)(x + 1)] 的间断点',
      '原定义域排除 2 和 −1。｜化简得 1/(x + 1)，在 x = 2 的补点纵坐标是 1/3。｜故 (2, 1/3) 是洞，x = −1 是竖直渐近线。', '有重复因式时，要确认它在分母里是否已约尽。'),
    level('有理函数的图像', '📉', 'graphs-of-rational-functions', 'rational_graph rational_branches',
      '先找竖直和水平渐近线，再检查每支曲线在哪一侧。原定义域中可去的缺点用空心圆标出，点的高度来自化简式。',
      'y = k/(x − a) + b 的渐近线为 x = a、y = b（k ≠ 0）。', '分析 y = 2/(x − 3) − 1 的图像',
      '分母为零处 x = 3，是竖直渐近线。｜当 |x| 很大时分式项趋于 0，水平渐近线为 y = −1。｜x &gt; 3 时分式项为正，右支在 y = −1 上方；左支在下方。', '渐近线不是曲线的一部分。'),
    boss('cancel_twice fraction_factor_product fraction_factor_sum rational_excluded horizontal_same rational_graph',
      '先从原分母列禁值，再按任务选择约分、通分或求极限。处理图像时用化简式判定缺点类型、两端走向和曲线相对渐近线的位置。',
      '原分母定限制；约分后定间断类型；首项定两端。', '分析 y = (x² − 9)/[(x − 3)(x − 1)]',
      '原分母排除 x = 3、x = 1。｜约分得到 (x + 3)/(x − 1)，所以 x = 3 的洞在 (3, 3)，竖直渐近线为 x = 1。｜两项次数相同且最高次系数都为 1，所以水平渐近线为 y = 1。', '补点高度要用化简式，原式在那里没有定义。')
  ]);


  algebra('power_product', '同底数幂相乘', function (a, b) {
    return ['将 ' + b + '^(x + ' + a + ') × ' + b + '^(2x) 写成一个幂。', b + '^(3x + ' + a + ')',
      '两个因式的底数都为 ' + b + '，可以合并。｜同底数相乘时相加指数，得到 (x + ' + a + ') + 2x。｜合并同类项，得指数 3x + ' + a + '。',
      [b + '^(3x − ' + a + ')', b + '^(2x² + ' + 2 * a + 'x)']];
  });

  algebra('power_rewrite', '在等价指数式之间转换', function (a, b) {
    return ['将 ' + (b * b) + '^(x − ' + a + ') 改写为底数 ' + b + ' 的幂。', b + '^(2x − ' + 2 * a + ')',
      '原底数 ' + (b * b) + ' 是 ' + b + ' 的平方。｜幂的乘方把外层 x − ' + a + ' 乘 2。｜展开指数得 2x − ' + 2 * a + '。',
      [b + '^(2x − ' + a + ')', b + '^(x − ' + 2 * a + ')']];
  });

  numeric('power_equation', '同底数幂相等时指数相等', function (a, b) {
    return ['解 ' + b + '^(x − ' + a + ') = ' + Math.pow(b, 3) + '。求 x。', a + 3,
      '把右边写成 ' + b + '³。｜底数大于 1，指数函数严格递增，因此 x − ' + a + ' = 3。｜解得 x = ' + (a + 3) + '。'];
  });

  numeric('power_equation_advanced', '转换两边底数求解指数方程', function (a, b) {
    return ['求 ' + b * b + '^(x − ' + a + ') = ' + b + '^(x + ' + b + ') 的解。', 2 * a + b,
      '左边改写为 ' + b + '^[2(x − ' + a + ')]。｜同底数大于 1，令 2x − ' + 2 * a + ' = x + ' + b + '。｜移项解得 x = ' + (2 * a + b) + '。'];
  });

  numeric('growth_rate', '从指数模型读增长率', function (a, b) {
    var rate = 5 * b;
    var multiplier = 1 + rate / 100;
    return ['某数量满足 N(t) = ' + a + ' × ' + multiplier + '^t，t 以年计。年增长率是百分之多少？请输入百分号前的数。', rate,
      '指数每增加 1，数量乘以 ' + multiplier + '。｜这个倍数等于 1 加增长率。｜减去 1 并换成百分数，得 ' + rate + '%。'];
  });

  numeric('growth_interval', '从指数中的分母读变化周期', function (a, b) {
    return ['存量满足 N(t) = ' + a * b + ' × (1/2)^(t/' + b + ')，t 以小时计。经过多少小时恰好减半一次？', b,
      '减半对应乘一个 1/2。｜令指数 t/' + b + ' 增加 1。｜因此 t 增加 ' + b + ' 小时，存量恰好减半。'];
  });

  algebra('exponential_model', '用初始量和衰减率建模', function (a, b) {
    var rate = 5 * b;
    var k = 1 - rate / 100;
    return ['初始数量为 ' + a * 10 + '，每年比上一年减少 ' + rate + '%。选择 t 年后的模型。', 'N(t) = ' + a * 10 + ' × ' + k + '^t',
      '每年保留原量的 ' + (100 - rate) + '%。｜每过一年就乘一次 ' + k + '，经过 t 年乘 t 次。｜以初始量 ' + a * 10 + ' 为系数，得到 N(t) = ' + a * 10 + ' × ' + k + '^t。',
      ['N(t) = ' + a * 10 + ' × ' + (rate / 100) + '^t', 'N(t) = ' + a * 10 + ' × ' + (1 + rate / 100) + '^t']];
  });

  numeric('growth_predict', '用指数模型预测数量', function (a, b) {
    return ['某培养皿初始有 ' + a + ' 个菌落，在观察期内数量每小时变为原来的 ' + b + ' 倍。模型预测 2 小时后有多少个？', a * b * b,
      't = 0 时以 ' + a + ' 为初值。｜每过一小时乘 ' + b + '，两小时共乘两次。｜得到 ' + a + '×' + b + '² = ' + a * b * b + '。'];
  });

  algebra('growth_rescale', '重写指数模型以读取新时间单位', function (a, b) {
    return ['每小时数量翻倍，初始量为 ' + a + '。令 s 记录经过的 ' + b + ' 小时段数，选择模型。', 'N(s) = ' + a + ' × ' + Math.pow(2, b) + '^s',
      '原模型以小时 t 为自变量，N(t) = ' + a + ' × 2^t。｜经过 s 个时间段即 t = ' + b + 's 小时。｜2^(' + b + 's) = ' + Math.pow(2, b) + '^s，故每段乘 ' + Math.pow(2, b) + '。',
      ['N(s) = ' + a + ' × 2^(s + ' + b + ')', 'N(s) = ' + a + ' × 2^s']];
  });

  numeric('decay_units', '从短时间的倍率换算长时间衰减', function (a, b) {
    var n = b + 1;
    return ['库存初始 ' + a * n * n + ' 件，每周保留上周的 1/' + n + '。两周后还剩多少件？', a,
      '每周的保留比例为 1/' + n + '。｜两周连续乘两次，得到保留比例 1/' + (n * n) + '。｜用初值乘两周的比例，得 ' + a + ' 件。'];
  });

  algebra('table_growth_kind', '用相邻差和相邻比辨认模型', function (a, b) {
    var exp = (a + b) % 2 === 0;
    var values = exp ? [a, a * b, a * b * b] : [a, a + b, a + 2 * b];
    return ['在 t = 0、1、2 时，数据依次为 ' + values.join('、') + '。在线性和指数模型中，哪一类恰好符合三点？',
      exp ? '指数模型' : '线性模型', '自变量相邻两次都增加 1。｜相邻差依次为 ' + (values[1] - values[0]) + '、' + (values[2] - values[1]) + '。｜' +
      (exp ? '差不同，但相邻比都为 ' + b + '，因此符合指数模型。' : '两个差均为 ' + b + '，且比值不同，因此符合线性模型。'),
      [exp ? '线性模型' : '指数模型', '两类模型都恰好符合']];
  });

  numeric('table_growth_next', '按表格中的固定倍数外推', function (a, b) {
    return ['指数模型在 t = 0、1、2 时的值依次是 ' + [a, a * b, a * b * b].join('、') + '。求 t = 3 时的值。', a * b * b * b,
      '相邻时刻相差 1，因此用相邻两项求倍率。｜倍率为 ' + a * b + ' ÷ ' + a + ' = ' + b + '。｜下一项为 ' + a * b * b + ' × ' + b + ' = ' + a * b * b * b + '。'];
  });

  unit('exponential-growth-and-decay-alg-2', '指数增长与衰减', '🚀', '读懂指数幂、增长倍率与计时单位，建立指数模型。', {
    realm: { ascend: '倍增云岭', galaxy: '盈衰星潮' },
    landmarks: [{ ico: '📈', text: '增长峰' }, { ico: '⌛', text: '半衰钟' }]
  }, [
    ['指数幂运算', '同底数相乘时指数相加，相除时指数相减。幂的乘方把指数相乘，可用来改写底数。'],
    ['同底指数方程', '正底数且不等于 1 的指数函数严格单调。把两边写成同一个底数的幂，就可以令指数相等。'],
    ['初值、倍率与变化率', '模型 N(t) = N₀qᵗ 中，N₀ 是 t = 0 的数量，q 是每单位时间的倍率。每期增长率为 q − 1，每期衰减率为 1 − q。'],
    ['时间单位与模型辨认', '跨 k 个原时间单位的倍率是 q 的 k 次幂。等时间间隔下，线性模型的相邻差恒定，指数模型的相邻比恒定。']
  ], [
    level('指数幂的等价变形', '🔁', 'equivalent-forms-of-expressions-with-variable-exponents rewrite-exponential-expressions', 'power_product power_rewrite',
      '整数次幂可以看成同一个数反复相乘，因此乘积把重复次数加起来，幂的乘方把次数成倍增加。对正底数，这些规律也延伸到实指数。',
      'a<sup>u</sup>a<sup>v</sup> = a<sup>u+v</sup>；(a<sup>u</sup>)<sup>v</sup> = a<sup>uv</sup>；<span class="m-frac"><span class="m-num">a<sup>u</sup></span><span class="m-den">a<sup>v</sup></span></span> = a<sup>u−v</sup>（a &gt; 0）。', '把 8^(x + 1) ÷ 2^x 写成 2 的幂',
      '将 8 改写为 2³。｜幂的乘方给出分子的指数 3(x + 1)。｜再减去分母指数 x，得到 2^(2x + 3)。', '括号中的常数也要乘到。'),
    level('同底数指数方程', '✏️', 'solve-exponential-equations-using-properties-of-exponents--basic- solve-exponential-equations-using-properties-of-exponents-advanced',
      'power_equation power_equation_advanced', '指数函数在底数大于 1 时严格递增，底数在 0 和 1 之间时严格递减。无论哪一种，同一个函数值只能来自一个指数。',
      'a<sup>u</sup> = a<sup>v</sup> ⇒ u = v（a &gt; 0 且 a ≠ 1）。', '解 4^(x − 1) = 2^(x + 3)',
      '把左边改写为 2^[2(x − 1)]。｜同底数幂相等，得到 2x − 2 = x + 3。｜解得 x = 5；代回时两边都等于 2⁸。', '底数为 1 会使所有指数对应同一个值，不能比较指数。'),
    level('读懂指数模型', '⏳', 'modeling-with-exponential-functions rewriting-and-interpreting-exponential-functions', 'growth_rate growth_interval',
      '指数每增加 1，结果就乘以底数一次。若指数为 t/k，t 每增加 k 个单位才完成一次这样的变化。',
      'N(t) = N₀q<sup>t/k</sup> 中，每 k 个时间单位乘 q，变化率为 q − 1。', '解读 N(t) = 80 × 1.25^(t/2)，t 以小时计',
      't = 0 时指数为零，初始数量是 80。｜t 增加 2 小时，指数增加 1，数量乘 1.25。｜因此每 2 小时增长 25%。', '倍率 1.25 对应增长 25%，且变化间隔由指数决定。'),
    level('建立指数模型', '🛠️', 'construct-exponential-models-according-to-rate-of-change', 'exponential_model growth_predict',
      '每一期都以上一期的数量为基数，所以相同百分比对应反复乘同一个倍率。指数记录乘倍率的次数，前面的系数记录初值。',
      '增长：N = N₀(1 + r)<sup>t</sup>；衰减：N = N₀(1 − r)<sup>t</sup>，t 按期计。', '初始 160 件，每期减少 25%，求两期后的值',
      '每期保留 75%，倍率是 3/4。｜写出模型 N(t) = 160 × (3/4)^t。｜两次相乘得到 160 × 9/16 = 90 件。', '固定百分比意味着减少的件数可以随期数变化。'),
    level('换算时间单位', '🔄', 'interpret-rate-of-change-of-exponential-models-with-manipulation interpret-rate-of-change-of-exponential-models-for-a-different-unit',
      'growth_rescale decay_units', '换单位后同一段实际时间对应不同的自变量数值。把原时间写成新单位的倍数，再用幂的乘方读出新倍率。',
      '若 t = ks，则 q<sup>t</sup> = (q<sup>k</sup>)<sup>s</sup>。', '每小时乘 2，改用 3 小时为一个时间单位',
      '设 s 为新单位计数，所以原小时数 t = 3s。｜把原倍率项 2^t 改为 2^(3s)。｜重写为 8^s，读出每 3 小时乘 8。', '换算倍率时用乘方，换算后再由倍率求变化率。'),
    level('线性与指数增长', '📊', 'distinguish-between-linear-and-exponential-growth-from-tables', 'table_growth_kind table_growth_next',
      '等间隔记录时，固定增量会在相邻项中留下相同的差。固定增长率留下相同的比值；比较两种特征可以选出适合数据的模型。',
      '线性看 y<sub>n+1</sub> − y<sub>n</sub>，指数看 <span class="m-frac"><span class="m-num">y<sub>n+1</sub></span><span class="m-den">y<sub>n</sub></span></span>。', '比较等间隔数据 8、12、18',
      '相邻差为 4 和 6，增量不固定。｜相邻比 12/8 和 18/12 都是 3/2。｜用每步乘 3/2 的指数模型可通过三点，下一项为 27。', '先确认横坐标的记录间隔相同，再比较差和比。'),
    boss('power_rewrite power_equation_advanced growth_interval exponential_model growth_rescale table_growth_kind',
      '先确认初值、时间单位以及固定的是差还是比。模型建立后，用代入或幂的等价变形求预测值；反求时间时先隔离幂。',
      '初值 × 每期倍率<sup>期数</sup>；期数 = 实际时间 ÷ 每期长度。', '一份存量初始 96，每 3 小时减半。何时剩 12？',
      '写模型 N(t) = 96 × (1/2)^(t/3)。｜令 N(t) = 12，得到 (1/2)^(t/3) = 1/8 = (1/2)³。｜由指数唯一得到 t/3 = 3，故 9 小时后剩 12。', '解出的指数表示期数，需乘上每期长度才能得到实际时间。')
  ]);


  numeric('log_value', '由幂求对数值', function (a, b) {
    var n = a % 4 + 2;
    var v = Math.pow(b, n);
    return ['求 ' + log(b, v) + '。', n,
      '这个对数问：' + b + ' 的几次幂等于 ' + v + '？｜把真数写成 ' + b + '^' + n + '。｜指数函数严格单调，所以对数值唯一，等于 ' + n + '。'];
  });

  numeric('negative_log', '真数小于 1 时求对数', function (a, b) {
    var n = a % 4 + 1;
    var v = Math.pow(b, n);
    return ['求 ' + log(b, '1/' + v) + '。', -n,
      '将分母 ' + v + ' 写成 ' + b + '^' + n + '。｜倒数对应指数取相反数，所以真数等于 ' + b + '^(−' + n + ')。｜按对数定义，所求为 −' + n + '。'];
  });

  algebra('log_inverse_exp', '互译对数式和指数式', function (a, b) {
    return ['已知 ' + log(b, a * b) + ' = x，等价的指数式是哪一个？', b + '^x = ' + a * b,
      '对数式的底数是 ' + b + '。｜对数的值 x 是指数，真数是 ' + a * b + '。｜把三者放回幂的等式，得 ' + b + '^x = ' + a * b + '。',
      [a * b + '^x = ' + b, 'x^' + b + ' = ' + a * b]];
  });

  algebra('log_product', '利用对数的和差性质', function (a, b) {
    return ['合并 ' + log(b, a) + ' + ' + log(b, 3) + ' − ' + log(b, 2) + '。', log(b, 3 * a + '/2'),
      '同底数对数相加，对应指数相加，真数相乘。｜前两项合并为 ' + log(b, 3 * a) + '。｜再减去 ' + log(b, 2) + '，真数除以 2，得到 ' + log(b, 3 * a + '/2') + '。',
      [log(b, (a + 3) + '/2'), log(b, 6 * a)]];
  });

  numeric('log_power', '用幂的对数及自然对数', function (a, b) {
    return ['求 ln(e^' + a + ') − ln(e^' + b + ') 的值。', a - b,
      'ln 以 e 为底。｜ln(e^' + a + ') 与 ln(e^' + b + ') 分别还原成指数 ' + a + ' 和 ' + b + '。｜相减得到 ' + (a - b) + '。'];
  });

  algebra('change_base', '用自然对数换底', function (a, b) {
    var x = a + b;
    return ['把 ' + log(b, x) + ' 改写为自然对数之比。', 'ln ' + x + ' ÷ ln ' + b,
      '设 ' + log(b, x) + ' = t，则 ' + b + '^t = ' + x + '。｜两边取 ln，得到 t ln ' + b + ' = ln ' + x + '。｜除以 ln ' + b + '，得到所需的比。',
      ['ln ' + b + ' ÷ ln ' + x, 'ln ' + x + ' − ln ' + b]];
  });

  numeric('change_base_value', '换到共同底数求值', function (a, b) {
    var k = a % 5 + 1;
    return ['用以 ' + b + ' 为底的对数换底，求 ' + log(b * b, Math.pow(b, k)) + '（可用分数）。', [k, 2],
      '将原真数与原底数分别写成 ' + b + ' 的 ' + k + ' 次幂与二次幂。｜以 ' + b + ' 换底后，分子对数为 ' + k + '，分母对数为 2。｜相除得到 ' + k + '/2。'];
  });

  algebra('solve_exp_log', '取对数解不同底数的指数方程', function (a, b) {
    var x = a * b + 1;
    return ['给出方程 ' + b + '^x = ' + x + ' 的精确解。', 'x = ' + log(b, x),
      '两边都为正，可以取以 ' + b + ' 为底的对数。｜左边的对数与幂互相抵消，留下指数 x。｜所以 x = ' + log(b, x) + '，在实数范围唯一。',
      ['x = ' + log(x, b), 'x = ' + log(b, x + 1)]];
  });

  algebra('solve_ln', '用常用对数或自然对数解方程', function (a, b) {
    var natural = b % 2 === 0;
    var base = natural ? 'e' : '10';
    var notation = natural ? 'ln ' : 'lg ';
    return ['求 ' + base + '^(x − ' + b + ') = ' + a + ' 的精确解。', 'x = ' + b + ' + ' + notation + a,
      '两边取' + (natural ? '自然' : '常用') + '对数，使左边的幂还原为指数 x − ' + b + '。｜右边为 ' + notation + a +
      '。｜将 ' + b + ' 移到右边，得 x = ' + b + ' + ' + notation + a + '。',
      ['x = ' + b + ' − ' + notation + a, 'x = ' + notation + (a + b)]];
  });

  numeric('solve_log_equation', '解对数方程并检查真数', function (a, b) {
    return ['解 ' + log(b, 'x − ' + a) + ' = 2。求 x。', a + b * b,
      '真数 x − ' + a + ' 必须为正。｜由对数定义得 x − ' + a + ' = ' + b + '²。｜解得 x = ' + (a + b * b) + '，真数为正，代回成立。'];
  });

  algebra('log_model', '用对数反求指数模型的时间', function (a, b) {
    var target = a * b + 1;
    return ['某模型为 N(t) = ' + a + ' × ' + b + '^t，时间 t 可取非负实数。何时达到 ' + target + '？给出精确式。', 't = ' + log(b, target + '/' + a),
      '令 N(t) 等于目标值 ' + target + '。｜两边除以初值 ' + a + '，得到 ' + b + '^t = ' + target + '/' + a + '。｜取以 ' + b + ' 为底的对数得到 t = ' + log(b, target + '/' + a) + '。',
      ['t = ' + log(b, target), 't = ' + log(b, a + '/' + target)]];
  });

  numeric('log_model_decay', '由半衰期反求所用时间', function (a, b) {
    return ['初始量 ' + (8 * a) + ' 个单位，每 ' + b + ' 小时变为原来的一半。按模型，多少小时后首次降至 ' + a + ' 个单位？', 3 * b,
      '目标值除以初值为 1/8。｜设时间为 t 小时，则 (1/2)^(t/' + b + ') = 1/8 = (1/2)³。｜指数等于 3，故 t = ' + 3 * b + '；曲线递减，达到时刻唯一。'];
  });

  numeric('exp_graph', '读指数图像与纵轴交点', function (a, b, h) {
    return ['蓝线为指数函数，纵轴标度从 ' + (a - 1) + ' 到 ' + (a + 5) + '。求问号所标纵轴交点的纵坐标。', a + 1,
      '纵轴上的点横坐标为 0。｜沿纵轴找带问号的蓝线交点。｜读纵坐标为 ' + (a + 1) + '，所以 f(0) = ' + (a + 1) + '。', null,
      graph(h, -2, 4, a - 1, a + 5, [function (x) { return a + Math.pow(b, x); }],
        '蓝色指数曲线与纵轴的交点用问号标出，网格有刻度。', [[0, a + 1, '?']]),
      ['图中纵坐标标度从 ' + (a - 1) + ' 到 ' + (a + 5) + '，怎样从蓝色曲线上找出 f(0)？',
        '读曲线在纵轴上的交点高度', '读曲线在左端正逼近的高度', '读曲线在右边界处的高度']];
  });

  algebra('exp_asymptote', '识别指数函数的水平渐近线', function (a, b) {
    return ['求 y = ' + b + '^x − ' + a + ' 的水平渐近线。', 'y = −' + a,
      '底数 ' + b + ' 大于 1，当 x 趋向负无穷时 ' + b + '^x 趋于 0。｜整个函数值还要减去 ' + a + '。｜因此曲线左端逼近 y = −' + a + '。',
      ['y = ' + a, 'y = 0']];
  });

  numeric('log_graph', '读出对数曲线的指定函数值', function (a, b, h) {
    var k = a - 10;
    var c = b - 3;
    return ['蓝线为对数函数，横轴标度从 ' + (k - 2) + ' 到 ' + (k + 6) + '。问号标出的点的纵坐标是多少？', c,
      '找到曲线上问号所标位置。｜沿水平网格线看纵坐标的刻度。｜读数为 ' + c + '，就是该横坐标对应的函数值。', null,
      graph(h, k - 2, k + 6, c - 3, c + 3, [function (x) { return x <= k ? null : c + Math.log(x - k) / Math.log(2); }],
        '蓝色对数曲线的待测点用问号标出，网格有刻度。', [[k + 1, c, '?']]),
      ['观察横轴标度从 ' + (k - 2) + ' 到 ' + (k + 6) + ' 的对数曲线。怎样读取问号处的函数值？',
        '沿水平网格线读该点的纵坐标', '沿竖直网格线读该点的横坐标', '沿竖直网格线读曲线渐近线的横坐标']];
  });

  numeric('log_domain', '求平移后对数函数的定义域边界', function (a, b) {
    return ['求 y = ' + log(b, 'x − ' + a) + ' 的定义域左端点（端点本身不取）。', a,
      '对数的真数必须大于 0。｜列出 x − ' + a + ' > 0，解得 x > ' + a + '。｜定义域为 (' + a + ', +∞)，左端点为 ' + a + '。'];
  });

  unit('exponential-and-logarithmic-functions', '指数函数与对数函数', '🔬', '用互逆关系理解对数运算、求解方程并识别指数与对数图像。', {
    realm: { ascend: '幂对仙阁', galaxy: '对数星舱' },
    landmarks: [{ ico: '📚', text: '换底阁' }, { ico: '🔁', text: '指数门' }]
  }, [
    ['对数的定义', 'logₐ b 表示 a 的几次幂等于 b。底数必须为正且不等于 1，真数必须为正。'],
    ['运算与换底', '乘积的对数化为和，商的对数化为差，幂指数可移到对数前。换底将真数和原底数分别取同底对数，再相除。自然对数 ln 以 e 为底，常用对数 lg 以 10 为底。'],
    ['指数方程和对数方程', '指数方程先隔离幂，再取对数；对数方程先列真数为正，再化为指数方程。模型的解还须符合时间或数量等实际限制。'],
    ['互为反函数的图像', '同底数指数函数和对数函数的图像关于 y = x 对称。指数函数的水平渐近线 y = 0 对应对数函数的竖直渐近线 x = 0。']
  ], [
    level('对数是指数的逆运算', '↩️', 'logarithms_1 logarithms_1.5 understanding-logs-as-inverse-exponentials',
      'log_value negative_log log_inverse_exp', '对数求的是指数。正底数不等于 1 时，每个正结果恰好对应唯一的指数；负指数产生的是倒数。',
      'logₐ b = c ⇔ a<sup>c</sup> = b；a &gt; 0，a ≠ 1，b &gt; 0。', '求 log₂(1/8)',
      '把 8 写成 2³。｜取倒数得到 1/8 = 2⁻³。｜按定义，log₂(1/8) = −3。', '真数为正，对数的结果可以为负。'),
    level('对数的运算性质', '🧮', 'logarithms_2', 'log_product log_power',
      '对数把正数还原为同底的指数。真数相乘对应指数相加，真数相除对应指数相减，真数乘方对应指数乘倍数。',
      'logₐ(MN) = logₐM + logₐN；logₐ(M/N) = logₐM − logₐN；logₐ(M<sup>r</sup>) = r logₐM（M、N &gt; 0）。', '化简 ln 12 − ln 3',
      '两项都以 e 为底，真数 12 和 3 均为正。｜差可以合并成商的对数 ln(12/3)。｜结果为 ln 4。', '真数的和一般无法按乘积公式拆开。'),
    level('对数的换底公式', '🔄', 'evaluate-logarithms-using-the-change-of-base-rule rewrite-logarithmic-expressions-using-the-change-of-base-rule',
      'change_base change_base_value', '先把对数改写成指数等式，再对等式两边取同一个新底的对数。指数移到前面后，只需解一个乘法关系就得到换底公式。',
      'logₐ b = log<sub>c</sub>b ÷ log<sub>c</sub>a（a、c 为正且不等于 1，b &gt; 0）。', '换到底数 2，求 log₄8',
      '令 4ˣ = 8。｜两边取以 2 为底的对数，得 x log₂4 = log₂8。｜解得 x = 3/2。', '换底式的分母是真数为原底数的对数。'),
    level('指数方程与对数方程', '✏️', 'using-logarithms-to-solve-exponential-equations solve-exponential-equations-using-logarithms-base-2', 'solve_exp_log solve_ln solve_log_equation',
      '若指数方程难以改成同底数幂，可以直接取对数，利用幂的性质提取未知指数。反过来，解对数方程时先确保真数为正，再改写为幂的等式。',
      'a<sup>kx+c</sup> = M ⇒ kx + c = logₐM（M &gt; 0）；ln(e<sup>u</sup>) = u。', '解 e^(2x − 1) = 5',
      '指数项已被隔离，且右边为正。｜两边取 ln 得到 2x − 1 = ln 5。｜移项并除以 2，得 x = <span class="m-frac"><span class="m-num">ln 5 + 1</span><span class="m-den">2</span></span>。', '取对数前先确认两边都为正。'),
    level('由指数模型反求时间', '⏱️', 'exponential-models-word-problems', 'log_model log_model_decay',
      '时间在指数上，先用目标量除以初值来隔离倍率的幂。对数读出经历的期数，再乘一期的时长就能还原时间。',
      'N(t) = N₀q<sup>t/k</sup> ⇒ t = k log<sub>q</sub>(N/N₀)。', '初始量 40，每 2 小时翻倍，求达到 120 的时刻',
      '目标量是初始量的 3 倍。｜设时间 t 小时，得到 2^(t/2) = 3。｜取对数得 t = 2 log₂3 小时，正好是 1 次至 2 次翻倍之间。', '若情境只允许整期记录，还要按所问的阈值确定取整方向。'),
    level('指数函数的图像', '📈', 'graphs-of-exponential-functions', 'exp_graph exp_asymptote',
      '基本指数函数 aˣ 在 x = 0 时取值 1，且所有输出为正。一侧无界，另一侧逼近零；竖直平移会改变截距和水平渐近线的高度。',
      'y = a<sup>x</sup> + c 过 (0, 1 + c)，水平渐近线是 y = c（a &gt; 0，a ≠ 1）。', '分析 y = (1/2)^x + 2 的截距和走向',
      '取 x = 0，函数值为 1 + 2 = 3。｜底数小于 1，x 向右增大时幂逐步变小。｜当 x 趋于正无穷，函数趋于 2，故曲线在 y = 2 上方。', '底数在 0 和 1 之间时，递减方向与底数大于 1 时相反。'),
    level('对数函数的图像', '📉', 'graphs-of-exponentials-and-logarithms', 'log_graph log_domain',
      '对数函数把指数函数的输入和输出互换，图像关于 y = x 对称。若真数是 x − h，允许的输入从 h 右侧开始，渐近线也移到 x = h。',
      'y = logₐ(x − h) + k 过 (h + 1, k)，定义域为 (h, +∞)。', '确定 y = log₃(x − 2) + 1 的关键点与渐近线',
      '令真数大于 0，得到 x &gt; 2。｜在真数等于 1 时，x = 3 且对数值为 0，图像过 (3, 1)。｜当 x 从右侧趋于 2 时图像无界下降，竖直渐近线为 x = 2。', '横轴截距须令 y = 0 求解；(h + 1, k) 只有在 k = 0 时才在横轴上。'),
    boss('negative_log log_product change_base_value solve_ln log_model log_domain',
      '看到对数先检查底数和真数，再决定是用运算性质合并、换底还是改写为指数式。求模型中的时间，应先做数量比，再将期数换算回时间。',
      '真数 &gt; 0；a<sup>x</sup> = M ⇔ x = logₐM。', '解 log₂(x − 1) + log₂(x + 1) = 3',
      '两真数都为正，得到 x &gt; 1。｜对数相加合并，得到 log₂(x² − 1) = 3，所以 x² − 1 = 8。｜候选 x = ±3；只有 3 满足原定义域。', '合并前就记下两个真数各自的限制。')
  ]);


  numeric('degree_to_rad', '把角度化成弧度', function (a, b) {
    var degree = 15 * a;
    return ['' + degree + '° 等于多少个 π 弧度？请输入 π 的系数。', [a, 12],
      '半周是 180°，也等于 π 弧度。｜求 ' + degree + '° 占半周的比例，即 ' + degree + '/180。｜分子分母同除以 15，得到 ' + a + '/12。'];
  });

  numeric('rad_to_degree', '把弧度化成角度', function (a, b) {
    return ['(' + a + '/6)π 弧度等于多少度？', 30 * a,
      '从半周得到 π 弧度等于 180°。｜所以 π/6 弧度等于 30°。｜乘以 ' + a + '，得到 ' + 30 * a + '°。'];
  });

  numeric('special_sin', '用周期求特殊角的正弦', function (a, b) {
    var angle = 360 * a + (b % 2 ? 210 : 30);
    var s = b % 2 ? -1 : 1;
    return ['求 sin(' + angle + '°)。', [s, 2],
      '减去 ' + a + ' 个整周，终边不变。｜剩下 ' + (b % 2 ? '210°，终边在第三象限，参考角为 30°' : '30°，终边在第一象限') + '。｜纵坐标绝对值为 1/2，按象限取符号得 ' + s + '/2。'];
  });

  algebra('special_cos', '用参考角求特殊角的余弦', function (a, b) {
    var reference = [30, 45, 60, 45][b - 2];
    var negative = (a + b) % 2 === 0;
    var angle = 360 * a + (negative ? 180 - reference : reference);
    var value = ['√3 ÷ 2', '√2 ÷ 2', '1/2', '√2 ÷ 2'][b - 2];
    return ['用参考角表示 cos(' + angle + '°) 的精确值，选择正确算式。', (negative ? '− cos ' : 'cos ') + reference + '°',
      '去掉 ' + a + ' 个整周。｜剩余角在第' + (negative ? '二' : '一') + '象限，参考角为 ' + reference + '°。｜余弦是单位圆上的横坐标，所以取' + (negative ? '负' : '正') + '号，精确值为 ' + (negative ? '−' : '') + value + '。',
      [(negative ? 'cos ' : '− cos ') + reference + '°', 'sin ' + (reference === 30 ? 30 : 15) + '°']];
  });

  numeric('trig_identity', '用勾股恒等式求另一函数值', function (a, b) {
    var triple = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]][b - 2];
    var angle = 360 * a + 90;
    return ['α 在 ' + angle + '° 和 ' + (angle + 90) + '° 之间，sin α = ' + triple[0] + '/' + triple[2] + '。求 cos α。', [-triple[1], triple[2]],
      '用 sin²α + cos²α = 1，得到 cos²α = ' + triple[1] * triple[1] + '/' + triple[2] * triple[2] + '。｜去掉 ' + a + ' 周，终边在第二象限，横坐标为负。｜因此 cos α = −' + triple[1] + '/' + triple[2] + '（分子取负）。'];
  });

  numeric('circle_identity', '用单位圆方程求坐标', function (a, b) {
    var k = a % 2 ? 3 : 4;
    var j = 7 - k;
    return ['角 α 在 ' + (360 * a + 270) + '° 到 ' + (360 * a + 360) + '° 之间（不含端点），单位圆交点横坐标为 ' + k + '/5。求纵坐标。', [-j, 5],
      '单位圆上的坐标满足 x² + y² = 1。｜代入横坐标后得到 y² = ' + j * j + '/25。｜终边在第四象限，纵坐标为负，所以 y = −' + j + '/5。'];
  });

  function wave(h, mid, amplitude) {
    return graph(h, 0, 8, mid - 3, mid + 3, [function (x) {
      return mid + amplitude * Math.sin(Math.PI * x / 2);
    }], '周期曲线显示两个完整周期，网格标有刻度。');
  }

  numeric('wave_mid_graph', '从图像求中线高度', function (a, b, h) {
    var d = a - 10;
    var amplitude = b % 3 + 1;
    return ['蓝色是正弦曲线，纵坐标标度从 ' + (d - 3) + ' 到 ' + (d + 3) + '。中线的纵坐标是多少？', d,
      '读出最高点 ' + (d + amplitude) + ' 与最低点 ' + (d - amplitude) + ' 的纵坐标。｜中线到峰和谷的距离相等。｜取两值的平均数，得到 ' + d + '。', null, wave(h, d, amplitude),
      ['图中纵坐标标度从 ' + (d - 3) + ' 到 ' + (d + 3) + '，读出波峰与波谷的纵坐标后，怎样求中线的高度？',
        '取两个纵坐标的平均值', '取两个纵坐标的差', '取两个纵坐标差的一半']];
  });

  numeric('wave_amp_graph', '从图像求振幅', function (a, b, h) {
    var d = a - 10;
    var amplitude = b % 3 + 1;
    return ['蓝色是正弦曲线，纵坐标标度从 ' + (d - 3) + ' 到 ' + (d + 3) + '。求振幅。', amplitude,
      '从峰谷分别读到最大值 ' + (d + amplitude) + ' 和最小值 ' + (d - amplitude) + '。｜峰谷差为 ' + (2 * amplitude) + '，跨越中线两侧各一个振幅。｜除以 2 得振幅 ' + amplitude + '。', null, wave(h, d, amplitude),
      ['图中纵坐标标度从 ' + (d - 3) + ' 到 ' + (d + 3) + '，怎样由波峰和波谷求振幅？',
        '取两点纵坐标差的一半', '取两点横坐标差的一半', '取两点纵坐标的平均值']];
  });

  numeric('wave_mid_formula', '从解析式读出正弦曲线中线', function (a, b) {
    return ['y = ' + b + ' sin x − ' + a + '（x 以弧度计），求中线的纵坐标。', -a,
      'sin x 的值域是 [−1, 1]。｜乘 ' + b + ' 后仍以 0 为中线。｜整体下移 ' + a + '，所以中线变为 y = −' + a + '。'];
  });

  numeric('wave_amp_formula', '从解析式读出正弦曲线振幅', function (a, b) {
    return ['y = −' + a + ' sin(' + b + 'x) + 3（x 以弧度计），求振幅。', a,
      'sin 的值域 [−1, 1] 关于 0 对称。｜乘 −' + a + ' 后，正弦项的值域为 [−' + a + ', ' + a + ']。｜加 3 只改变中线高度，到中线的最大距离为 ' + a + '。'];
  });

  numeric('wave_period_graph', '从图像的相邻波峰求周期', function (a, b, h) {
    return ['蓝色曲线记录随时间周期变化的量，横轴每刻度单位代表 ' + a + ' 分钟。这个量的最小正周期是多少分钟？', 4 * a,
      '在图中找两个相邻波峰，横坐标读数是 1 和 5。｜相隔 4 个单位刻度。｜每单位 ' + a + ' 分钟，所以周期为 ' + 4 * a + ' 分钟。', null, wave(h, b, 2),
      ['图中横轴每单位代表 ' + a + ' 分钟，选哪一组点的横向间隔能直接读出一个周期？',
        '相邻两个波峰', '一个波峰和下一个波谷', '一个波峰和下一个中线交点']];
  });

  numeric('wave_period_formula', '从解析式求正弦曲线的周期', function (a, b) {
    return ['求 y = sin(2πx/' + a + ') + ' + b + ' 的最小正周期，即 x 最少增加多少。', a,
      '正弦的自变量增加 2π 就重复一周。｜若 x 增加 T，括号内增加 2πT/' + a + '。｜解 2πT/' + a + ' = 2π，得到 T = ' + a + '。'];
  });

  numeric('sine_plot', '用五点法确定正弦波峰', function (a, b) {
    return ['按五点法画 y = ' + b + ' sin(πx/' + (2 * a) + ')，从 x = 0 出发，第一个波峰的横坐标是多少？', a,
      '正弦的五个关键自变量依次为 0、π/2、π、3π/2、2π。｜第一处波峰在括号内等于 π/2 时出现。｜解 πx/' + (2 * a) + ' = π/2，得到 x = ' + a + '。'];
  });

  numeric('cosine_plot', '用五点法确定余弦波谷', function (a, b) {
    return ['按五点法画 y = ' + b + ' cos(πx/' + a + ')，从 x = 0 出发，第一个波谷的横坐标是多少？', a,
      '余弦从 cos 0 = 1 出发，沿一周先经过 0 再到 −1。｜第一处波谷对应括号内等于 π。｜解 πx/' + a + ' = π，得到 x = ' + a + '。'];
  });

  algebra('wave_model', '由中线、振幅和周期建立模型', function (a, b) {
    var low = a;
    var high = a + 2 * b;
    var d = a + b;
    var period = 4 * b;
    return ['水位在 ' + low + ' 米和 ' + high + ' 米之间按正弦规律变化，每 ' + period + ' 小时重复一次。t = 0 时正从中线向上穿过。选择函数式。', 'y = ' + d + ' + ' + b + ' sin(2πt/' + period + ')',
      '平均两极值，得中线 ' + d + '；峰谷差除以 2 得振幅 ' + b + '。｜令角度在 ' + period + ' 小时内增加 2π，括号内取 2πt/' + period + '。｜起点从中线向上，应取正的正弦项，得到 y = ' + d + ' + ' + b + ' sin(2πt/' + period + ')。',
      ['y = ' + d + ' + ' + b + ' cos(2πt/' + period + ')', 'y = ' + d + ' + ' + b + ' sin(πt/' + period + ')']];
  });

  numeric('wave_first_peak', '用周期模型找第一次最高位置', function (a, b) {
    return ['一浮标的高度以 ' + a * 4 + ' 秒为周期按正弦规律变化。t = 0 时它从中线开始上升。第一次到最高处经过多少秒？', a,
      '从中线上升可对应 sin 0。｜正弦从自变量 0 到 π/2 时第一次取最大值，经历四分之一周期。｜所用时间为 ' + a * 4 + ' ÷ 4 = ' + a + ' 秒。'];
  });

  unit('trig-functions', '三角函数与周期模型', '🌊', '由弧度和单位圆出发，理解正弦、余弦图像及周期变化。', {
    realm: { ascend: '正弦云海', galaxy: '余弦星波' },
    landmarks: [{ ico: '🌙', text: '弧度盘' }, { ico: '🌊', text: '正弦湾' }]
  }, [
    ['弧度与单位圆', '弧度数等于圆弧长除以半径，半周对应 π 弧度。单位圆上终边落点的横坐标、纵坐标分别是余弦和正弦。'],
    ['特殊角与勾股恒等式', '直角三角形的边长比给出第一象限特殊角的精确值。其他象限用参考角算绝对值，再由坐标所在象限确定符号。'],
    ['振幅、中线和周期', '正弦曲线以中线为基准上下振荡，振幅是峰谷差的一半。周期是相邻两次同相位之间的横向距离。'],
    ['用三角函数建模', '先由最大值与最小值定中线和振幅，再由重复间隔定周期。还要看初始状态，从峰谷或从中线起步会对应不同的相位。']
  ], [
    level('角度与弧度', '📐', 'degrees_to_radians', 'degree_to_rad rad_to_degree',
      '半径固定时，弧越长，对应的圆心角越大；弧长与半径之比就是弧度数。半圆弧长为 π 倍半径，因此 180° 和 π 弧度表示同样大的角。',
      'θ（弧度）= θ（度）× π/180；θ（度）= θ（弧度）× 180/π。', '将 150° 化成弧度',
      '150° 占半周的 150/180。｜半周对应 π 弧度，因此乘上 π。｜约分得 5π/6 弧度。', '把整周数去掉可以求同终边角；角度换单位时须保留整周。'),
    level('特殊角的三角函数', '🎯', 'trigonometric-functions-of-special-angles', 'special_sin special_cos',
      '45° 可由等腰直角三角形的边长比得到，30° 和 60° 可由正三角形对半分得到。推广到任意象限时，绝对值来自参考角，符号来自单位圆坐标。',
      'sin 30° = 1/2，cos 45° = √2/2，cos 30° = √3/2。', '求 cos 150°',
      '150° 位于第二象限，参考角为 180° − 150° = 30°。｜横坐标绝对值等于 cos 30° = √3/2。｜第二象限横坐标为负，故 cos 150° = −√3/2。', '参考角是终边与 x 轴所成的锐角。'),
    level('单位圆与勾股恒等式', '⭕', 'circles-and-pythagorean-identities', 'trig_identity circle_identity',
      '单位圆上任意点都离原点 1 个单位。把终边落点坐标写成 (cos α, sin α)，代入距离公式便得到勾股恒等式。',
      'cos²α + sin²α = 1。', '第二象限内 sin α = 3/5，求 cos α',
      '由恒等式得 cos²α = 1 − 9/25 = 16/25。｜平方根的绝对值为 4/5。｜第二象限横坐标为负，故 cos α = −4/5。', '开方后的符号要由象限决定。'),
    level('图像的振幅与中线', '🌊', 'midline-of-trig-functions amplitude-of-trig-functions', 'wave_mid_graph wave_amp_graph',
      '正弦曲线的最高点与最低点到中线距离相等。两极值取平均得到中线，差的一半就是振幅。',
      'D = <span class="m-frac"><span class="m-num">最大值 + 最小值</span><span class="m-den">2</span></span>；A = <span class="m-frac"><span class="m-num">最大值 − 最小值</span><span class="m-den">2</span></span>。', '曲线最高到 7，最低到 −1，求中线与振幅',
      '中线在峰谷的正中间，纵坐标为 (7 − 1)/2 = 3。｜峰谷高度差为 7 − (−1) = 8。｜曲线向中线两侧各振荡一半，振幅为 4。', '峰谷差比振幅多一倍。'),
    level('由解析式读振幅与中线', '🧾', 'find-midline-of-a-sinusoid-from-formula find-amplitude-of-a-sinusoid-from-formula', 'wave_mid_formula wave_amp_formula',
      '正弦值的上下界分别是 1 和 −1。乘 A 改变上下界的距离，加 D 则把所有纵坐标同时平移。',
      'y = A sin(Bx + C) + D 的中线为 y = D，振幅 |A|（A、B 非零）。', '读出 y = −4 sin(2x) + 5 的振幅和中线',
      '正弦项的值域从 [−1, 1] 变为 [−4, 4]。｜整体上移 5，值域变为 [1, 9]。｜因此中线 y = 5，振幅为 4。', '负号改变峰谷出现的相位，振幅取绝对值。'),
    level('三角函数的周期', '⏱️', 'period-of-trig-functions find-period-of-a-sinusoid-from-formula', 'wave_period_graph wave_period_formula',
      '周期是函数整体回到同一状态所需的最小正横向间隔。图上可找相邻波峰；式中要求括号里的角在该间隔内增加或减少整整 2π。',
      'y = A sin(Bx + C) + D 的最小正周期为 2π/|B|（A、B 非零）。', '求 y = sin(πx/3) 的最小正周期',
      '令 x 增加 T，括号中的角增加 πT/3。｜最小一圈对应 2π，建立 πT/3 = 2π。｜得到 T = 6；两个相邻波峰的横向间距也为 6。', '波峰到相邻波谷的间隔是半个周期。'),
    level('正弦与余弦的五点作图', '📈', 'graphs_of_sine_and_cosine', 'sine_plot cosine_plot',
      '一周期中每四分之一圈取一次函数值，能定位峰谷和中线交点。先把括号内的角对上这五个参考角，再把函数值按振幅和中线变换。',
      '角依次为 0、π/2、π、3π/2、2π；正弦值为 0、1、0、−1、0；余弦值为 1、0、−1、0、1。', '取 y = 2 cos(πx/2) + 1 在一周期中的五个点',
      '令 πx/2 依次取五个参考角，得 x = 0、1、2、3、4。｜按标准余弦值计算，再乘 2 加 1。｜依次得 (0, 3)、(1, 1)、(2, −1)、(3, 1)、(4, 3)。', '五点需用光滑曲线连接，保持从峰到谷的升降趋势。'),
    level('建立周期函数模型', '⚙️', 'construct-sinusoidal-functions modeling-with-periodic-functions', 'wave_model wave_first_peak',
      '在周期模型中，峰谷给出振荡的范围，周期给出水平重复的速度。初始点位于中线、峰或谷，可以用来完整确定一条曲线。',
      '从中线上升：y = D + A sin(2πt/T)；从最高处起步：y = D + A cos(2πt/T)，A &gt; 0。', '某水位最高 9 米、最低 3 米，每 8 小时重复，起点在最高处',
      '中线为 (9 + 3)/2 = 6，振幅为 (9 − 3)/2 = 3。｜一周 8 小时，角频率为 2π/8 = π/4。｜用余弦在 0 时取最大值，得到 y = 6 + 3 cos(πt/4)。', '只有峰谷和周期还不够，要核对起点的高度和变化方向。'),
    boss('degree_to_rad trig_identity wave_amp_graph wave_period_formula cosine_plot wave_model',
      '先统一角度单位。给图时读峰、谷和相邻同相位点；给式时看括号内角怎样随时间变化；建模后用峰谷、周期和起点逐项验证。',
      '中线为峰谷平均，振幅为半个峰谷差，角频率为 2π 除以周期。', '高度从中线上升，最高 11、最低 5，每 12 秒重复。求模型及首次最高时刻',
      '中线为 8，振幅为 3，角频率为 π/6。｜写为 y = 8 + 3 sin(πt/6)，符合起点在中线上升。｜令 πt/6 = π/2 得 t = 3 秒，即四分之一周期。', '若起点不同，首次最高时刻也会不同。')
  ]);

  numeric('intersection_graph', '读出曲线的交点横坐标', function (a, b, h) {
    var k = a - 10;
    return ['蓝色抛物线与棕色水平线相交两次，窗口横轴标度为 ' + (k - 4) + ' 到 ' + (k + 4) + '。较右交点的横坐标是多少？', k + 2,
      '找出蓝线和棕线纵坐标相同的两点。｜按横坐标从左到右排列，取第二个交点。｜沿网格向横轴投影，读得 x = ' + (k + 2) + '。', null,
      graph(h, k - 4, k + 4, b - 1, b + 8, [function (x) { return b + (x - k) * (x - k); },
        function () { return b + 4; }], '两线相交，较右交点用问号标出。', [[k + 2, b + 4, '?']]),
      ['在横轴标度从 ' + (k - 4) + ' 到 ' + (k + 4) + ' 的图中，怎样用图像解 f(x) = g(x)？',
        '读出两曲线交点的横坐标', '读出两曲线交点的纵坐标', '读出蓝线与横轴相交处的横坐标']];
  });

  numeric('intersection_equation', '由联立方程求交点', function (a, b) {
    return ['曲线 y = ' + factor(a) + '² 和直线 y = ' + b * b + ' 的两个交点中，求较小的横坐标。', a - b,
      '两图相交时横坐标相同且纵坐标相等。｜令 (x − ' + a + ')² = ' + b * b + '，得 x = ' + a + ' ± ' + b + '。｜较小值为 ' + (a - b) + '。'];
  });

  numeric('model_extreme', '用二次模型求最大值时刻', function (a, b) {
    return ['水柱高度为 H(t) = −' + factor(a, 't') + '² + ' + (a * a + b) + ' 米，模型适用范围为 0 到 ' + 2 * a + ' 秒。何时达到最高点？', a,
      '平方项始终非负，前面有负号，所以它只能降低高度。｜当 t − ' + a + ' = 0 时，平方项为 0。｜t = ' + a + ' 秒在给定范围内，此时高度最大。'];
  });

  algebra('model_end', '解释模型的极端取值', function (a, b) {
    return ['温差模型 D(t) = ' + 2 * a + ' × (1/2)^(t/' + b + ')，t ≥ 0。时间很长时模型如何预测？', '温差逐渐接近 0',
      '指数 t/' + b + ' 随时间增大。｜底数是小于 1 的正数，幂不断缩小。｜因此温差保持为正并逐渐接近 0。',
      ['温差逐渐接近 ' + 2 * a, '温差无限增大']];
  });

  numeric('periodic_revisit', '按周期推算再次出现的时刻', function (a, b) {
    var t = 4 * b + a;
    return ['一个转盘每 ' + (a + b) + ' 秒转一周。某灯在 t = ' + t + ' 秒到达最高点。下一次到达最高点是第几秒？', t + a + b,
      '同一盏灯每周恰好一次到达最高处。｜两次相邻的最高时刻差等于一周用时 ' + (a + b) + '。｜所以再过一周期到 t = ' + (t + a + b) + ' 秒。'];
  });

  algebra('periodic_context', '解释模型中的周期与单位', function (a, b) {
    return ['某理想风轮每 ' + a + ' 秒转一周，一片叶尖高度在 ' + b + ' 米和 ' + (b + 6) + ' 米之间变化。' + a + ' 秒在高度模型中表示什么？', '相邻两个最高时刻之间的时间',
      '每转一整周，叶尖回到原来的位置和运动方向。｜固定的一片叶尖每周只达到一次最高点。｜因此相邻最高时刻相隔 ' + a + ' 秒。',
      ['最高点到相邻最低点之间的时间', '叶尖从最低点到中线的时间']];
  });

  numeric('compare_model', '比较不同表示的函数值', function (a, b) {
    return ['f(x) = ' + linear(b, a) + '；另一函数的表格给出 g(2) = ' + (a + b) + '。在 x = 2 时，f 的值比 g 大多少？', b,
      '先代入解析式得 f(2) = ' + (a + 2 * b) + '。｜从表里读取同一输入的 g(2) = ' + (a + b) + '。｜用前者减去后者，差为 ' + b + '。'];
  });

  algebra('compare_shape', '区分二次、多项式及指数模型', function (a, b) {
    return ['等间隔记录 x = 0、1、2、3，对应 y = ' + [a, a + b, a + 4 * b, a + 9 * b].join('、') + '。在一次、二次和指数模型中，选择符合全部四点的类型。', '二次模型',
      '先求相邻差，依次为 ' + [b, 3 * b, 5 * b].join('、') + '，差不恒定。｜再对这些相邻差求差，两次都等于 ' + 2 * b + '。｜二次模型 y = ' + b + 'x² + ' + a + ' 恰好符合四点，相邻比也不可能恒定。',
      ['一次模型', '指数模型']];
  });

  unit('advanced-functions', '函数比较与图像建模', '🔭', '借助图像理解方程解，并在实际背景中比较模型特征。', {
    realm: { ascend: '比模观台', galaxy: '模型星镜' },
    landmarks: [{ ico: '📊', text: '函数比照台' }, { ico: '🎯', text: '交点台' }]
  }, [
    ['方程与交点', '两个函数值相同，表示图像在同一个横坐标上相遇。交点的横坐标解函数等式，横纵坐标组成非线性方程组的一组解。'],
    ['极值与远端趋势', '顶点可揭示最大值和最小值，极限可描述长期趋势。实际问题要在模型适用的区间内判断。'],
    ['周期的情境含义', '周期记录状态完整重复的时间间隔。最高到相邻最低只走了半轮，等高点也可能处于不同的运动阶段。'],
    ['比较函数模型', '先统一输入的单位和取值，再从表格、图像或公式提取同一种特征。线性、二次或指数模型可以由等间隔差、二阶差和倍率来区分。']
  ], [
    level('非线性方程与图像交点', '✖️', 'systems-of-nonlinear-equations intersecting-functions', 'intersection_graph intersection_equation',
      '把方程左右分别看成函数，某个 x 使两边相等时，对应图像具有相同纵坐标。因而找交点能找出解的数量与大致位置，再用代数求精确值。',
      'f(x) = g(x) ⇔ 图像在 (x, f(x)) 相交。', '联立 y = x² 和 y = x + 2',
      '同一交点有相同纵坐标，因此 x² = x + 2。｜移项并分解得 (x − 2)(x + 1) = 0。｜分别代入 y = x + 2，得到交点 (2, 4) 与 (−1, 1)。', '图中读数若介于网格线之间，先标作近似值。'),
    level('极值与长期趋势', '🔝', 'recog-features-func-2', 'model_extreme model_end',
      '极值回答有限范围内最高或最低的问题，长期趋势讨论自变量很大时模型趋向哪里。把这些特征换成情境单位，才能解释模型预测。',
      '二次模型 a(t − h)² + k 的顶点是 (h, k)；0 &lt; q &lt; 1 时 q<sup>t</sup> → 0。', 'h(t) = −(t − 3)² + 10，0 ≤ t ≤ 6，找峰值',
      '平方项至少为零，负平方项至多为零。｜在 t = 3 时取到 0，且该时刻在给定范围内。｜高度最大为 10，可解释为第 3 秒达到 10 个高度单位。', '若顶点在情境范围之外，应检查边界。'),
    level('解读周期现象', '🌊', 'interpret-the-periodicity-of-modeling-functions', 'periodic_revisit periodic_context',
      '一个状态完整重复意味着位置与变化阶段都相同。知道一个特征点的时刻和周期，就能推算它下一次出现的时刻。',
      '若周期为 T，同一相位的时刻为 t₀ + kT（k 为整数）。', '水位每 8 小时重复，凌晨 2 点达到一次最高水位',
      '最高水位对应一次周期中的固定阶段。｜下一次最高在同一阶段，增加 8 小时。｜所以当天 10 点再次达到最高。', '同一水位在上涨和下降时都可能出现。'),
    level('比较函数的特征', '⚖️', 'comparing-features-of-functions-2', 'compare_model compare_shape',
      '从图、表、式中提取信息的方法不同，但要比较的是相同的数学量。统一输入、时间间隔和单位，才能比较变化率、大小、极值或长期趋势。',
      '等间隔：一次模型看一阶差，二次模型看二阶差，正值指数模型看相邻比。', '比较在 x = 3 时 f(x) = 2x + 1 和表值 g(3) = 9 的大小',
      '由解析式求 f(3) = 2×3 + 1 = 7。｜从表中选择 x = 3 的一行，读得 g(3) = 9。｜同一输入下 g 比 f 大 2。', '比较固定输入下的大小时，不能直接比较两个模型的最大值。'),
    boss('intersection_graph intersection_equation model_extreme model_end periodic_revisit compare_shape',
      '先将情境问题翻译为图像特征：达到同值找交点，问最高找极值，问多久重复找周期。用代数验证读数后，再用实际范围解释答案。',
      '同值 → 交点；最高或最低 → 极值；完整重复 → 周期。', '甲的高度为 −(t − 3)² + 10，乙固定高 6，0 ≤ t ≤ 6。何时同高？',
      '同高意味着对应图像相交，令 −(t − 3)² + 10 = 6。｜整理得 (t − 3)² = 4，故 t = 1 或 5。｜两时刻都在范围内，一个在甲上升时，一个在甲下降时。', '每个代数解都须解释为实际时刻，并核对单位。')
  ]);


  numeric('arithmetic_next', '补上等差数列的下一项', function (a, b) {
    var d = b - 6;
    return ['等差数列前三项是 ' + [a, a + d, a + 2 * d].join('、') + '。第四项是多少？', a + 3 * d,
      '用第二项减第一项，得到公差 ' + d + '。｜等差数列每往后一项增加一个公差。｜用第三项加上 (' + d + ')，得到 ' + (a + 3 * d) + '。'];
  });

  algebra('arithmetic_explicit', '写等差数列的通项', function (a, b) {
    return ['等差数列首项为 ' + a + '，公差为 ' + b + '。选出以 n 为自变量的通项式（n 从 1 开始）。', 'aₙ = ' + a + ' + ' + b + '(n − 1)',
      'a₁ 是 ' + a + '。｜从第 1 项走到第 n 项，只走了 n − 1 步。｜每步加 ' + b + '，所以 aₙ = ' + a + ' + ' + b + '(n − 1)。',
      ['aₙ = ' + a + ' + ' + b + 'n', 'aₙ = ' + a + ' − ' + b + '(n − 1)']];
  });

  algebra('arithmetic_recursive', '写等差数列的递推公式', function (a, b) {
    return ['等差数列从 ' + [a, a - b, a - 2 * b].join('、') + ' 开始。已知首项，选择 n ≥ 2 时的递推式。', 'aₙ = aₙ₋₁ − ' + b,
      '相邻项相减，得公差 −' + b + '。｜第 n 项由前一项加上这一个公差得到。｜因此 n ≥ 2 时有 aₙ = aₙ₋₁ − ' + b + '。',
      ['aₙ = aₙ₋₁ + ' + b, 'aₙ = aₙ₋₁ − ' + (b + 1)]];
  });

  numeric('arithmetic_nth', '用等差数列通项求指定项', function (a, b) {
    return ['等差数列首项为 ' + a + '，公差为 ' + b + '，求第 7 项。', a + 6 * b,
      '从首项到第 7 项经历 6 次变化。｜每次增加公差 ' + b + '，总共增加 ' + 6 * b + '。｜加到首项上，得到 ' + (a + 6 * b) + '。'];
  });

  numeric('sigma_bounds', '按 Σ 的上下限展开', function (a, b) {
    return ['求 Σ(k=' + a + ' 到 ' + (a + 2) + ') (' + b + 'k + 1)。', b * (3 * a + 3) + 3,
      '从下限到上限逐个取整数 k，依次为 ' + [a, a + 1, a + 2].join('、') + '。｜代入式子后得到 ' + [b * a + 1, b * (a + 1) + 1, b * (a + 2) + 1].join('、') + '。｜把三项相加，得 ' + (b * (3 * a + 3) + 3) + '。'];
  });

  numeric('sigma_count', '数清求和符号的项数', function (a, b) {
    return ['Σ(k=' + a + ' 到 ' + (a + b) + ') k² 有多少个加数？', b + 1,
      '首项对应 k = ' + a + '，末项对应 k = ' + (a + b) + '。｜整数指标每次增加 1，两端相差 ' + b + '，这是步数。｜把起点算上一共有 ' + (b + 1) + ' 项。'];
  });

  numeric('arithmetic_sum', '求等差数列前 n 项的和', function (a, b) {
    var last = a + 5 * b;
    return ['等差数列首项为 ' + a + '，公差为 ' + b + '。求前 6 项和。', 3 * (a + last),
      '第 6 项为 ' + a + ' + 5×' + b + ' = ' + last + '。｜首尾配对，每组的和都是 ' + (a + last) + '。｜六项组成三组，和为 ' + 3 * (a + last) + '。'];
  });

  numeric('arithmetic_sum_missing', '由等差数列的和求末项', function (a, b) {
    var last = a + 3 * b;
    return ['等差数列第一项为 ' + a + '，前 4 项和为 ' + 2 * (a + last) + '。第 4 项是多少？', last,
      '四个数首尾配成两组，两个和相同。｜每组的和为 ' + 2 * (a + last) + ' ÷ 2 = ' + (a + last) + '。｜减掉首项 ' + a + '，得到末项 ' + last + '。'];
  });

  numeric('geometric_next', '用负公比或分数公比续写数列', function (a, b) {
    var negative = b % 2 === 0;
    var values = negative ? [a, -2 * a, 4 * a] : [8 * a, 4 * a, 2 * a];
    var next = negative ? -8 * a : a;
    return ['等比数列前三项是 ' + values.join('、') + '，求第四项。', next,
      '用第二项除以第一项得到公比 ' + (negative ? '−2' : '1/2') + '。｜用第三项乘这个公比。｜结果为 ' + next + '。'];
  });

  numeric('geometric_nth', '由首项和公比求指定项', function (a, b) {
    return ['等比数列首项为 ' + a + '，公比为 ' + b + '。求第四项。', a * b * b * b,
      '从首项到第四项有三步。｜每步把当前项乘以 ' + b + '，因此倍率为 ' + b + '³。｜把首项乘这个倍率，得 ' + a * b * b * b + '。'];
  });

  algebra('geometric_explicit', '将等比递推改为通项', function (a, b) {
    return ['细胞模型以第 1 次记录为首项 ' + a + '，以后每次记录是上一次的 ' + b + ' 倍。选择第 n 次记录的通项。', 'aₙ = ' + a + ' × ' + b + '^(n − 1)',
      '递推关系为前一项乘 ' + b + '。｜从第 1 次到第 n 次要乘 n − 1 次。｜所以第 n 次记录为 ' + a + ' × ' + b + '^(n − 1)。',
      ['aₙ = ' + a + ' × ' + b + '^n', 'aₙ = ' + a + ' + ' + b + '(n − 1)']];
  });

  algebra('geometric_recursive', '由等比数列通项读递推式', function (a, b) {
    return ['等比数列满足 aₙ = ' + a + ' × (−' + b + ')^(n − 1)。选择 n ≥ 2 时的递推关系。', 'aₙ = (−' + b + ')aₙ₋₁',
      '从 aₙ₋₁ 到 aₙ，指数由 n − 2 增加为 n − 1。｜底数 −' + b + ' 多乘了一次。｜所以递推式为 aₙ = (−' + b + ')aₙ₋₁。',
      ['aₙ = ' + b + 'aₙ₋₁', 'aₙ = aₙ₋₁ − ' + b]];
  });

  numeric('geometric_sum', '用错位相减法求有限等比和', function (a, b) {
    var total = a * (1 + b + b * b + b * b * b);
    return ['等比数列首项为 ' + a + '，公比为 ' + b + '。求前 4 项和。', total,
      '设 S = ' + a + ' × (1 + ' + b + ' + ' + b + '² + ' + b + '³)。｜把 ' + b + 'S 与 S 相减，中间项抵消，得 (' + (b - 1) + ')S = ' + a + ' × (' + b + '⁴ − 1)。｜除以 ' + (b - 1) + '，求得 S = ' + total + '。'];
  });

  numeric('geometric_limit', '由公比判断数列的极限', function (a, b) {
    return ['求数列 aₙ = ' + a + ' + (−1/' + b + ')^n 的极限。', a,
      '括号内底数的绝对值 1/' + b + ' 小于 1。｜这个幂的符号随 n 交替，但绝对值 (1/' + b + ')^n 越来越小并趋于 0。｜因此整个数列趋于 ' + a + '。'];
  });

  numeric('geometric_story', '在累加情境中用有限等比和', function (a, b) {
    return ['活动第一场有 ' + a + ' 人参加，之后每场人数是前一场的 ' + b + ' 倍。连续三场共计参加多少人次？', a * (1 + b + b * b),
      '第一场人数是 ' + a + '。｜第二、三场依次为 ' + a * b + ' 和 ' + a * b * b + '。｜求累计人次，把三场人数相加得 ' + a * (1 + b + b * b) + '。'];
  });

  numeric('geometric_story_decay', '累计逐期减半的数量', function (a, b) {
    var first = 8 * a;
    return ['设备第一轮消耗 ' + first + ' 克材料，之后每轮消耗都是上一轮的一半。前四轮总消耗多少克？', 15 * a,
      '公比为 1/2，四轮消耗依次为 ' + [first, 4 * a, 2 * a, a].join('、') + ' 克。｜四项的累计量为 (' + a + ')×(8 + 4 + 2 + 1)。｜和等于 15×' + a + ' = ' + 15 * a + ' 克。'];
  });

  unit('sequences-and-series', '数列与求和', '🪜', '理解等差、等比数列的通项、递推、有限求和与收敛。', {
    realm: { ascend: '数列天阶', galaxy: '级数星链' },
    landmarks: [{ ico: '🪜', text: '递推梯' }, { ico: '➕', text: '级数坛' }]
  }, [
    ['数列的下标', '数列把每个正整数下标对应到一个数。通项直接由下标求值，递推式则由已知首项和前面的项逐步算出后项。'],
    ['等差数列', '相邻两项的差一定，经过 n − 1 步就增加 n − 1 个公差。首尾两两配对，每组和相同，可以迅速求有限和。'],
    ['等比数列', '每一步乘同一个非零公比，通项出现公比的 n − 1 次幂。给有限和乘以公比再相减，可以消去中间各项。'],
    ['求和与收敛', 'Σ 的上下限给出需要累加的指标。数列本身趋近一个数叫收敛，要区分某一项、前 n 项和以及它们各自的极限。']
  ], [
    level('等差数列的通项与递推', '➕', 'arithmetic_sequences_1 arithmetic_sequences_2 recursive-formulas-for-arithmetic-sequences explicit-formulas-for-arithmetic-sequences',
      'arithmetic_next arithmetic_explicit arithmetic_recursive arithmetic_nth', '相邻项间总增加同一个数，称为公差。递推用一个公差连接前后两项，通项则将从首项起的全部变化一次算出。',
      'aₙ = a₁ + (n − 1)d；aₙ = aₙ₋₁ + d（n ≥ 2）。', '数列 8、5、2、… 的第 6 项',
      '公差为 5 − 8 = −3。｜第 6 项距离首项有 5 步。｜通项 aₙ = 8 − 3(n − 1)，代入 n = 6 得 −7。', '从第 1 项到第 n 项只有 n − 1 步。'),
    level('求和符号Σ', '∑', 'evaluating-basic-sigma-notation', 'sigma_bounds sigma_count',
      'Σ 把规律相同的多个加数写成一个紧凑的式子。让指标从下限逐一取到上限，每次读出的式子值都是一个加数。',
      'Σ<sub>k=m</sub><sup>n</sup> f(k) = f(m) + f(m + 1) + … + f(n)，共有 n − m + 1 项。', '展开并求 Σ(k=2 到 4) (2k − 1)',
      '指标 k 依次取 2、3、4。｜三个加数是 2×2 − 1、2×3 − 1、2×4 − 1。｜得到 3 + 5 + 7 = 15。', '上下限都要取，求和不一定从 1 开始。'),
    level('等差数列的前n项和', '🧮', 'arithmetic_series', 'arithmetic_sum arithmetic_sum_missing',
      '把数列正序和倒序各写一次，对应位置的和都等于首项加末项。这给出两倍的总和，奇数项和偶数项都能用。',
      'Sₙ = <span class="m-frac"><span class="m-num">n(a₁ + aₙ)</span><span class="m-den">2</span></span> = <span class="m-frac"><span class="m-num">n[2a₁ + (n − 1)d]</span><span class="m-den">2</span></span>。', '求 4 + 7 + 10 + 13 + 16',
      '首项 4、末项 16，共 5 项。｜正序与倒序相加得到 5 个 20，这等于两倍的原和。｜所以原和为 5×20 ÷ 2 = 50。', '若只知公差，先算末项或改用含公差的公式。'),
    level('等比数列的通项与递推', '✖️', 'geometric_sequences_1 extend-geometric-sequences-negatives-fractions geometric_sequences_2 sequences-as-functions recursive-formulas-for-geometric-sequences recursive_explicit',
      'geometric_next geometric_nth geometric_explicit geometric_recursive', '每一步都乘同一个数，称为公比。公比为负时数列交替变号，公比的绝对值小于 1 时各项的绝对值逐步减小。',
      'aₙ = a₁q<sup>n−1</sup>；aₙ = qaₙ₋₁（n ≥ 2）。', '已知 a₁ = 16，q = −1/2，求第 4 项',
      '第 4 项是在首项基础上乘三次公比。｜(−1/2)³ = −1/8。｜因此 a₄ = 16×(−1/8) = −2。', '把负公比括起来再乘方，奇数次幂才带负号。'),
    level('等比求和与数列收敛', '♾️', 'geometric-series--1', 'geometric_sum geometric_limit',
      '把有限和乘公比再错位相减，中间部分会抵消。若 |q| 小于 1，qⁿ 随 n 增大趋于零，因此等比数列的项趋于零，前 n 项和也趋于一个常数。',
      'q ≠ 1 时 Sₙ = <span class="m-frac"><span class="m-num">a₁(1 − q<sup>n</sup>)</span><span class="m-den">1 − q</span></span>；q = 1 时 Sₙ = na₁。', '求 8、4、2、1 的和，再判断无限延伸时的趋势',
      'a₁ = 8、q = 1/2，四项和为 <span class="m-frac"><span class="m-num">8(1 − <span class="m-frac"><span class="m-num">1</span><span class="m-den">16</span></span>)</span><span class="m-den"><span class="m-frac"><span class="m-num">1</span><span class="m-den">2</span></span></span></span> = 15。｜继续延伸，各项趋近于 0，因为 (<span class="m-frac"><span class="m-num">1</span><span class="m-den">2</span></span>)<sup>n</sup> 趋近于 0。｜和的极限为 <span class="m-frac"><span class="m-num">8</span><span class="m-den">1 − <span class="m-frac"><span class="m-num">1</span><span class="m-den">2</span></span></span></span> = 16。', '每一项趋于零和前 n 项和趋于零是两件事。'),
    level('等比数列求和应用', '📦', 'geometric-series', 'geometric_story geometric_story_decay',
      '情境中的“第 n 次”只问其中一项，“前 n 次一共”要把每次的数量相加。先明确首项对应哪个时刻，再按实际记录数选 n。',
      '第 n 次用 aₙ；累计 n 次用 Sₙ。', '第一轮清理 32 千克，随后每轮减半，前三轮共多少？',
      '首项为 32，公比为 1/2。｜第二、三轮依次为 16、8 千克。｜累计 32 + 16 + 8 = 56 千克。', '把首轮也算作一次记录。'),
    boss('arithmetic_explicit sigma_bounds arithmetic_sum geometric_next geometric_sum geometric_limit',
      '先辨认每步加常数还是乘常数，再判断题目在问单项、累计量或极限。求和时确定首项、末项和项数，遇到等比公比为 1 要单独处理。',
      '等差：首尾配对；等比：乘公比再错位相减。', '数列 3、6、12、… 的第 5 项与前 5 项和各是多少？',
      '相邻比恒为 2，因此 a₅ = 3×2⁴ = 48。｜有限和按公比公式为 <span class="m-frac"><span class="m-num">3(2⁵ − 1)</span><span class="m-den">2 − 1</span></span>。｜得到 S₅ = 93，区分末项 48 和累计量 93。', '通项式的指数为 n − 1，求和公式中保留的是 qⁿ。')
  ]);

  numeric('linear_story', '用一元方程求实际数量', function (a, b) {
    var items = b + 1;
    return ['一次订单先付 ' + a + ' 元运费，再按每本 ' + b + ' 元买练习册，共付 ' + (a + b * items) + ' 元。买了几本？', items,
      '设买了 x 本，总价由固定运费和书款组成。｜列方程 ' + a + ' + ' + b + 'x = ' + (a + b * items) + '。｜先减去运费再除以单价，得 x = ' + items + '，为正整数。'];
  });

  numeric('inequality_story', '用一元不等式求最大整数', function (a, b) {
    var budget = a + 7 * b + 1;
    return ['预算 ' + budget + ' 元，先付 ' + a + ' 元固定费，每件用品 ' + b + ' 元。最多可以买多少件？', 7,
      '设购买 x 件，总花费为 ' + a + ' + ' + b + 'x，须不超过预算。｜减去固定费，得到 ' + b + 'x ≤ ' + (7 * b + 1) + '，即 x ≤ 7 + 1/' + b + '。｜x 必须为非负整数，最接近上界的整数是 7。'];
  });

  algebra('formula_solve', '变形公式求指定变量', function (a, b) {
    return ['仪器的读数公式为 F = ' + b + 'm + ' + a + '，用 F 表示 m。', 'm = (F − ' + a + ') ÷ ' + b,
      'F 的公式先对 m 乘 ' + b + '，再加 ' + a + '。｜逆着运算次序，两边先减 ' + a + '。｜最后同除以 ' + b + '，得 m = (F − ' + a + ') ÷ ' + b + '。',
      ['m = (F + ' + a + ') ÷ ' + b, 'm = F ÷ ' + b + ' − ' + a]];
  });

  algebra('formula_area', '从面积公式反解梯形的底', function (a, b) {
    return ['梯形的高为 ' + b + '，一条底边长为 ' + a + '，面积为 S。用 S 表示另一条底边长 x。', 'x = 2S ÷ ' + b + ' − ' + a,
      '按梯形面积公式，S = (' + a + ' + x) × ' + b + ' ÷ 2。｜两边乘 2，再除以 ' + b + '，得到 ' + a + ' + x = 2S ÷ ' + b + '。｜减去已知底边长 ' + a + '，得到 x = 2S ÷ ' + b + ' − ' + a + '。',
      ['x = S ÷ ' + b + ' − ' + a, 'x = 2S ÷ ' + b + ' + ' + a]];
  });

  algebra('polynomial_model', '由长方体的尺寸写体积模型', function (a, b) {
    return ['某长方体的三边长为 x、x + ' + a + '、x + ' + b + '，x > 0。写出以 x 为变量的体积模型。', 'V = x' + factor(-a) + factor(-b),
      '长方体的体积等于三个方向的长度相乘。｜用题给的三个表达式代入。｜体积为 V = x' + factor(-a) + factor(-b) + '，在 x > 0 时尺寸均为正。',
      ['V = ' + factor(-a) + factor(-b), 'V = x' + factor(-a - b) + '²']];
  });

  unit('modeling-with-algebra', '用代数建立模型', '🛠️', '把数量关系化为方程、不等式或公式，并解释求得的结果。', {
    realm: { ascend: '立式天工', galaxy: '方程工舱' },
    landmarks: [{ ico: '🛠️', text: '列式坊' }, { ico: '⚖️', text: '约束门' }]
  }, [
    ['选变量和单位', '给未知量选一个变量并注明单位。计数一般取整数，长度、面积和时间也常有非负或正的限制。'],
    ['等量与不等量', '“正好”通常给出等式，“不超过”给出上界。解出代数式或区间以后，要把它换回所求的实际量。'],
    ['公式变形', '对等式两边进行相同且可逆的运算，能把指定变量单独留下。除以含参量的式子前，要先确认它不为零。'],
    ['选择模型的次数', '固定总边长的矩形面积常是二次式，三个线性尺寸相乘会产生三次式。固定百分比连续变化则用指数模型。']
  ], [
    level('一元方程和不等式建模', '🧾', 'modeling-with-one-variable-equations-and-inequalities', 'linear_story inequality_story',
      '列式前要分清固定部分、随数量变化的部分和总量限制。等式给一个精确目标，不等式给允许范围；求最大件数时还须取符合范围的整数。',
      '总价 = 固定费 + 单价 × 件数；预算约束为总价 ≤ 预算。', '有 38 元，支付 5 元运费后买单价 6 元的文具，最多几件？',
      '设买 x 件，则 5 + 6x ≤ 38。｜解得 x ≤ 33/6 = 5.5。｜件数是非负整数，所以最多 5 件；代入 6 件需 41 元，已超预算。', '整数上限要取范围内最大的整数。'),
    level('公式变形与函数模型', '🔧', 'manipulating-formulas', 'formula_solve formula_area polynomial_model',
      '把同一个等量关系改写，可以换一个量作为自变量。若先代入其他数量关系，公式还能变成单变量模型，例如用周长表示面积中的一条边。',
      '等式两边同加减，或同乘除以非零量；面积 A = xy，体积 V = xyz。', '长方形周长为 20，用宽 x 表示面积',
      '周长关系是 2(x + y) = 20，所以长 y = 10 − x。｜将 y 代入面积公式 A = xy，得 A = x(10 − x)。｜两边长为正给出 0 &lt; x &lt; 10，这就是二次面积模型的实际定义域。', '模型解出后，应回到长度、面积或物品数量的实际取值。'),
    boss('linear_story inequality_story formula_solve formula_area polynomial_model',
      '先用文字写出量之间的关系，再选变量列式。求特定量就把它隔离；若要讨论随输入的变化，则把多个关系复合成只含一个自变量的模型。',
      '列式前确立变量和单位，列式后验算实际范围。', '一个梯形面积为 45 平方米，高 5 米，短底 6 米，求长底',
      '设长底为 x 米，代入面积公式 45 = (6 + x)×5/2。｜两边乘 2 再除以 5，得 6 + x = 18。｜解得长底 12 米，确实大于短底，代回面积为 45 平方米。', '变形公式时，先消掉作用在整个括号外的因子。')
  ]);


  function circleEquation(x, y, radius) {
    return factor(x) + '² + ' + factor(y, 'y') + '² = ' + radius * radius;
  }

  function circleShape(h, x, y, r) {
    function semicircle(side) {
      return function (u) {
        var offset = u - x;
        return Math.abs(offset) > r ? null : y + side * Math.sqrt(r * r - offset * offset);
      };
    }
    return graph(h, x - 4, x + 4, y - 4, y + 4, [semicircle(1), semicircle(-1)],
      '圆的图像，横纵坐标采用相同的单位长度。', [], true);
  }

  numeric('circle_graph_radius', '从圆的图像读半径', function (a, b, h) {
    var x = a - 10;
    var y = b - 3;
    var r = a % 2 ? 2 : 3;
    return ['观察图中圆，横轴标度从 ' + (x - 4) + ' 到 ' + (x + 4) + '。圆的半径是多少？', r,
      '从图上读出圆最左、最右两点的横坐标 ' + (x - r) + ' 和 ' + (x + r) + '。｜这两个点在同一条水平直径的两端。｜横坐标之差为 ' + 2 * r + '，取一半得到半径 ' + r + '。', null, circleShape(h, x, y, r),
      ['在横轴标度从 ' + (x - 4) + ' 到 ' + (x + 4) + ' 的圆图上，怎样从最左、最右点得到半径？',
        '取两点横坐标差的一半', '取两点横坐标的平均值', '取两点纵坐标差的一半']];
  });

  function circlePoint(id, title, question) {
    skill(id, title, function (h, key) {
      var x = h.int(key, -2, 2);
      var y = h.int(key + '_y', -3, 3);
      var radius = h.int(key + '_r', 1, 3);
      var p = question(x, y, radius);
      var opts = options(h, p[2]);
      opts.hint = hints[id];
      if (h.pick([true, false])) return h.point(key, p[0] + ' 点击这个点。', p[1], opts);
      return h.match(key, p[0] + ' 将横、纵坐标的求法与结果配对。', [
        [p[4][0], String(p[1][0])], [p[4][1], String(p[1][1])]
      ], opts);
    });
  }

  circlePoint('circle_given_point', '由圆心和半径确定圆上的点', function (x, y, r) {
    var p = [x + r, y];
    if (p[0] === p[1]) {
      return ['圆心为 ' + coord(x, y) + '，半径为 ' + r + '。确定圆上最左点。', [x - r, y],
        ['从圆心沿水平向左走一个半径。', '横坐标减 ' + r + '，纵坐标不变，最左点为 ' + coord(x - r, y) + '。'],
        '想象一条过圆心的水平直径。', ['圆心横坐标减半径', '保持圆心的纵坐标']];
    }
    return ['圆心为 ' + coord(x, y) + '，半径为 ' + r + '。确定圆上最右点。', p,
      ['从圆心沿水平向右走一个半径。', '横坐标加 ' + r + '，纵坐标不变，最右点为 ' + coord(p[0], p[1]) + '。'],
      '想象一条过圆心的水平直径。', ['圆心横坐标加半径', '保持圆心的纵坐标']];
  });

  numeric('circle_standard_radius', '从圆的标准方程读取半径', function (a, b) {
    return ['圆的方程为 ' + circleEquation(a, -2, b) + '。求半径。', b,
      '圆的标准方程左边是到圆心的距离的平方。｜右边的 ' + b * b + ' 是半径的平方。｜半径取正平方根，得到 ' + b + '。'];
  });

  circlePoint('circle_standard_center', '从标准方程在坐标网格上定位圆心', function (x, y, r) {
    var vertical = y === x ? (y === 3 ? y - 1 : y + 1) : y;
    return ['圆的标准方程为 ' + circleEquation(x, vertical, r) + '。确定圆心。', [x, vertical],
      ['圆心处两个平方项同时为零。', '分别令括号内为零，得到圆心 ' + coord(x, vertical) + '。'],
      '找出让每个平方项为零的坐标。', ['令含 x 的括号为零得到横坐标', '令含 y 的括号为零得到纵坐标']];
  });

  algebra('circle_write_equation', '由圆心和圆上一点写方程', function (a, b) {
    return ['一个圆的圆心为 ' + coord(a, -2) + '，并经过 ' + coord(a + b, -2) + '。写出圆的标准方程。', circleEquation(a, -2, b),
      '两点纵坐标相等，相距 ' + b + '，所以半径为 ' + b + '。｜一般点到圆心的距离平方为 ' + factor(a) + '² + (y + 2)²。｜令该距离平方等于 ' + b * b + '，得到 ' + circleEquation(a, -2, b) + '。',
      [circleEquation(-a, 2, b), circleEquation(a, -2, b + 1)]];
  });

  skill('circle_membership', '判定哪些点落在圆上', function (h, key) {
    var x = h.int(key, 2, 18);
    var r = h.int(key + '_r', 2, 5);
    var equation = circleEquation(x, 1, r);
    var right = coord(x + r, 1);
    var top = coord(x, 1 + r);
    var opts = options(h, [
      '从方程读出圆心 ' + coord(x, 1) + '，半径 ' + r + '。',
      '向右或向上移动一个半径即到圆周；其余两点到圆心的距离分别为 √2×' + r + ' 和 ' + (r + 1) + '，都大于半径。'
    ]);
    opts.hint = hints.circle_membership;
    if (h.pick([true, false])) {
      return h.multi(key, '对圆 ' + equation + '，选出圆周上的点。', [right, top], [coord(x + r, 1 + r), coord(x, 2 + r)], opts);
    }
    return h.match(key, '对圆 ' + equation + '，将移动方向与圆周上的落点配对。', [
      ['从圆心向右移一个半径', right], ['从圆心向上移一个半径', top]
    ], opts);
  });

  function expandedCircle(x, y, r) {
    var c = x * x + y * y - r * r;
    return 'x² + y²' + (x ? (x > 0 ? ' − ' : ' + ') + 2 * Math.abs(x) + 'x' : '') +
      (y ? (y > 0 ? ' − ' : ' + ') + 2 * Math.abs(y) + 'y' : '') + (c ? sign(c) : '') + ' = 0';
  }

  skill('circle_complete', '用配方还原圆的标准方程', function (h, key) {
    var x = h.int(key, 2, 14);
    var y = -h.int(key + '_y', 2, 5);
    var r = h.int(key + '_r', 2, 5);
    var equation = expandedCircle(x, y, r);
    var c = r * r - x * x - y * y;
    var steps = [
      '把 x、y 的项分别归组，等式右边留常数 ' + c + '。',
      '两边都补上 ' + x * x + ' 和 ' + y * y + '，使左边两组分别成为完全平方。',
      '将左边写成平方和，右边合并为半径的平方，得到 ' + circleEquation(x, y, r) + '。'
    ];
    var opts = options(h, steps);
    opts.hint = hints.circle_complete;
    if (h.pick([true, false])) {
      opts.optionLimit = 3;
      return h.choice(key, '将 ' + equation + ' 改写为圆的标准方程。', circleEquation(x, y, r),
        [circleEquation(-x, -y, r), circleEquation(x, y, r + 1)], opts);
    }
    var q = h.steps(key, '将 ' + equation + ' 化为标准方程，挑出正确步骤并依次排列。', [
      { id: 'move', labelHtml: h.fmt(steps[0]) }, { id: 'add', labelHtml: h.fmt(steps[1]) },
      { id: 'finish', labelHtml: h.fmt(steps[2]) }, { id: 'distractor', labelHtml: '配方时只给等式左边加常数。' }
    ], ['move', 'add', 'finish'], opts.explanationHtml, '');
    q.hint = opts.hint;
    return q;
  });

  numeric('circle_expanded_point', '由圆的展开方程确定最右点', function (a, b) {
    var r = b + 1;
    return ['圆的展开方程为 ' + expandedCircle(a, -1, r) + '。图像最右点的横坐标是多少？', a + r,
      '把 x² − ' + 2 * a + 'x 配成 ' + factor(a) + '²，把 y² + 2y 配成 (y + 1)²。｜两边补齐同样的常数后，标准方程为 ' + circleEquation(a, -1, r) + '。｜圆心横坐标加半径，得到最右点横坐标 ' + (a + r) + '。'];
  });

  algebra('parabola_directrix', '由焦点和准线写抛物线方程', function (a, b) {
    return ['抛物线的焦点是 ' + coord(a, b) + '，准线是 y = −' + b + '。求它的方程。', factor(a) + '² = ' + 4 * b + 'y',
      '焦点与它在准线上的垂足 ' + coord(a, -b) + ' 的中点是顶点 ' + coord(a, 0) + '。｜焦点在顶点上方 ' + b + '，故开口朝上，标准式中的距离参数 p = ' + b + '。｜代入 (x − h)² = 4p(y − k)，得 ' + factor(a) + '² = ' + 4 * b + 'y。',
      [factor(a) + '² = −' + 4 * b + 'y', factor(a) + '² = ' + 2 * b + 'y']];
  });

  numeric('parabola_focus', '从标准式求焦点坐标', function (a, b) {
    return ['抛物线 x² = ' + 4 * b + factor(a, 'y') + ' 的焦点纵坐标是多少？', a + b,
      '与 x² = 4p(y − k) 对照，顶点纵坐标为 ' + a + '，p = ' + b + '。｜因为 p 为正，焦点在顶点上方。｜所以焦点纵坐标为 ' + a + ' + ' + b + ' = ' + (a + b) + '。'];
  });

  numeric('ellipse_axis', '由椭圆标准方程求长轴长', function (a, b) {
    var major = a + b;
    return ['椭圆方程为 x²/' + major * major + ' + y²/' + b * b + ' = 1。求长轴长。', 2 * major,
      '找分母较大的 x² 项，长轴在 x 轴上。｜对该分母开平方，得到半长轴长 ' + major + '。｜长轴包括两段半轴，全长为 ' + 2 * major + '。'];
  });

  algebra('hyperbola_open', '识别双曲线开口和渐近线', function (a, b) {
    return ['双曲线为 x²/' + a * a + ' − y²/' + b * b + ' = 1。给出它的两条渐近线。', 'y = ±(' + b + '/' + a + ')x',
      '由标准式解出 |y| = (' + b + '/' + a + ')√(x² − ' + a * a + ')。｜将 |x| − √(x² − ' + a * a + ') 改写为 ' +
      a * a + ' ÷ (|x| + √(x² − ' + a * a + '))，它随 |x| 增大趋于 0。｜因而曲线两支分别趋近直线 y = ±(' + b + '/' + a + ')x 的相应部分。',
      ['y = ±(' + a + '/' + (b + (a === b ? 1 : 0)) + ')x', 'y = ±(' + (b + 1) + '/' + a + ')x']];
  });

  unit('intro-to-conics-alg2', '圆锥曲线的方程', '⭕', '从几何定义出发，联系圆、抛物线、椭圆和双曲线的方程与形状。', {
    realm: { ascend: '锥截仙境', galaxy: '锥曲星轨' },
    landmarks: [{ ico: '🔦', text: '焦准台' }, { ico: '✂️', text: '截锥亭' }]
  }, [
    ['圆', '圆上的点到圆心的距离固定，距离的平方给出标准方程。从展开式恢复圆心和半径时，分别对 x、y 配方。'],
    ['抛物线', '抛物线上的点到焦点和准线的距离相等。顶点在焦点向准线作垂线所得线段的中点，开口朝向焦点。'],
    ['椭圆', '椭圆上的点到两个定点的距离和为常数。在标准方程中，较大分母对应长轴，半长轴为 a、半短轴为 b 时，焦距的一半满足 c² = a² − b²。'],
    ['双曲线', '双曲线上的点到两个焦点的距离差的绝对值为常数。标准方程中正平方项确定开口方向，两个焦点距中心的距离 c 满足 c² = a² + b²。']
  ], [
    level('圆的特征与图像', '⭕', 'graph-a-circle-according-to-its-features find-the-features-of-a-circle-from-its-graph', 'circle_graph_radius circle_given_point',
      '圆由圆心和到圆心的固定距离确定。过圆心的水平线与圆有左右两个交点，两点的中点是圆心，相距两个半径。',
      '直径 d = 2r；圆心 (h, k) 的左右端点为 (h − r, k)、(h + r, k)。', '圆的左右端点是 (−1, 2) 和 (5, 2)，求圆心和半径',
      '两端点横坐标平均值为 2，纵坐标相同为 2，所以圆心是 (2, 2)。｜横坐标相差 6，这是水平直径长。｜半径为 6 ÷ 2 = 3；最高点为 (2, 5)。', '读图量距离前先确认两个坐标轴的刻度。'),
    level('圆的标准方程', '📏', 'equation_of_a_circle_1 graphing_circles write-the-equation-of-a-circle',
      'circle_standard_radius circle_standard_center circle_write_equation circle_membership', '圆上的点与圆心的水平差、竖直差组成直角三角形的两条直角边。按勾股定理，两差的平方和为半径平方。',
      '(x − h)² + (y − k)² = r²；圆心 (h, k)，半径 r &gt; 0。', '写出圆心 (3, −2)、经过 (3, 1) 的圆的方程',
      '给定点在圆心正上方，距离是 1 − (−2) = 3。｜分别写横坐标差 x − 3、纵坐标差 y + 2。｜平方和等于 9，因此 (x − 3)² + (y + 2)² = 9。', '右边是半径的平方；读圆心要找使两个括号为零的坐标。'),
    level('圆的展开式与配方', '🧩', 'equation_of_a_circle_2 graphing_circles_2', 'circle_complete circle_expanded_point',
      '展开式把圆心藏在一次项中。把 x、y 分组并分别补足平方，两边同时添加补上的量，就能在不改变解集的情况下读出圆心和半径。',
      'x² + Dx = (x + D/2)² − (D/2)²；y 同理。', '化简 x² + y² − 4x + 6y + 9 = 0',
      '把常数移到右侧：x² − 4x + y² + 6y = −9。｜左右两边都加 4 和 9，完成配方。｜得到 (x − 2)² + (y + 3)² = 4，圆心 (2, −3)、半径 2。', '配方后右侧必须为正才能得到半径为正的圆。'),
    level('抛物线与其他圆锥曲线', '🛰️', 'equation-of-parabola-from-focus-and-directrix',
      'parabola_directrix parabola_focus ellipse_axis hyperbola_open',
      '抛物线用到焦点与准线的等距条件，距离平方相等后消去一组二次项。椭圆与双曲线来自到两个焦点的距离和或距离差，标准方程中分别保留平方和或平方差。',
      '(x − h)² = 4p(y − k)：焦点 (h, k + p)，准线 y = k − p。<br>椭圆 x²/a² + y²/b² = 1（a &gt; b &gt; 0）；双曲线 x²/a² − y²/b² = 1 的渐近线为 y = ±(b/a)x。',
      '由焦点 (2, 3) 和准线 y = −1 写抛物线方程',
      '顶点在焦点与垂足 (2, −1) 的中点 (2, 1)，焦点在上方 2 个单位。｜设动点为 (x, y)，等距给出 (x − 2)² + (y − 3)² = (y + 1)²。｜整理后得 (x − 2)² = 8(y − 1)。', '抛物线标准式里 4p 控制开口；换成 y 的平方时，焦点和准线也要换方向。'),
    boss('circle_graph_radius circle_write_equation circle_complete parabola_directrix ellipse_axis hyperbola_open',
      '先识别曲线由什么距离关系定义。圆用距离平方和并配方；抛物线比较焦点与准线；椭圆和双曲线对照标准式读轴长、方向与焦点。',
      '圆读圆心和半径；抛物线读顶点、焦点、准线；双曲线的正平方项决定开口。', '比较 x²/25 + y²/9 = 1 与 x²/25 − y²/9 = 1',
      '平方和式是椭圆，半长轴为 5，半短轴为 3，焦点在 x 轴上且 c = √(25 − 9) = 4。｜平方差式是双曲线，沿 x 轴开口，顶点为 (±5, 0)。｜双曲线焦点距中心为 √(25 + 9)，渐近线斜率是 ±3/5。', '椭圆焦点参数用平方差，双曲线焦点参数用平方和。')
  ]);

  global.MathContent.register('alg2', {
    id: 'alg2',
    slug: 'algebra2',
    title: '代数2',
    order: 13,
    khanRef: '可汗中文版 · 代数2',
    khanUrl: 'https://zh.khanacademy.org/math/algebra2',
    realm: { ascend: '代数仙域', galaxy: '代数星区' },
    units: units,
    skills: skills
  });
})(window);
