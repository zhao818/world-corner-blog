# 数学冒险 · 课程内容编写规范（Codex 协作契约）

本模块按可汗学院中文版的课程目录组织内容：**课程 → 单元 → 关卡 → 知识点技能**。目标是在不漏掉任何一个可汗知识点的前提下，用原创讲解和参数化题目做闯关练习。本文件是编写课程文件时必须遵守的接口契约与质量标准。

## 1. 基本原则

- **顺序与覆盖**：课程、单元顺序以 `scripts/math/khan-outline/<课程slug>.json`（抓自 zh.khanacademy.org 的目录）为准。大纲里的**每一个练习（exercise）**都必须被本课程至少一个关卡的 `khan` 字段覆盖，由脚本自动校验，缺一个就不通过。
- **全部原创**：讲解、例题、题目文案都自己写。可汗只提供知识点清单和顺序，不要照抄可汗的视频/文章内容或题目。
- **足够详细**：每个关卡都有一张完整的讲解卡（概念 → 公式 → 逐步例题 → 易错提醒），每个单元有一份速览（4 条概念精讲）。讲解要讲清“为什么”，不能只报公式。
- **表述自然**：用简体中文、国内教材常用术语（如“勾股定理”“二次根式”“解三角形”“弧度制”）。大纲里的标题是机器翻译，常有拗口或错译，**标题要重写成通顺的中文**，但知识点含义不能变。
- **数学必须正确**：题干条件自洽、答案唯一、图形与文字一致。拿不准的内容宁可换一种问法，也不要写出错误或歧义的题。
- **适合心算**：数字取整数、简单分数或两位小数；角度优先用 30°/45°/60° 和勾股数（3-4-5、5-12-13、8-15-17、7-24-25 等）；避免 0.30000000000000004 这类未舍入的小数。

## 2. 文件与加载

- 每门课一个文件：`static/math/js/content/<课程id>.js`，自包含，只依赖 `static/math/js/content-core.js` 暴露的 `window.MathContent` 与 `window.MathQuestHelpers`。
- 页面加载顺序：`engine.js → content-core.js → … → （用到某课程时才异步加载）content/<课程id>.js`。课程文件在 Node 校验脚本里也会被加载，所以**顶层不能访问 `document`/`window` 以外的浏览器对象**，也不能有副作用。
- 新增课程文件时，在 `scripts/math/content-tool.js` 的 `COURSE_FILES` 表里加一行（由主控负责）。
- `content-tool.js build` 会自动刷新 `index.html` 里 `content-index.js?v=…` 和 `content-core.js` 里的 `VERSION`，让浏览器和 APK 重新拉取新的课程文件；改了界面脚本（app.js 等）则手动把 `index.html` 里对应的 `?v=` 换新。
- **不要修改** `content-core.js`、`engine.js`、`app.js`、`curriculum.js`、地图文件或任何其它文件。需要新能力就在汇报里提出来。
- 不要运行 `content-tool.js build`（索引由主控统一生成），不要 `git commit/push`。

## 3. 课程文件骨架

```js
/* 数学冒险课程内容：<课程名>。顺序与知识点覆盖对应可汗学院中文版 <课程名>。 */
(function (global) {
  'use strict';
  global.MathContent.register('<课程id>', {
    id: '<课程id>',
    slug: '<可汗课程slug，与 khan-outline 文件名一致>',
    title: '<课程名>',
    order: <课程序号，见第 8 节表格>,
    khanRef: '可汗中文版 · <课程名>',
    khanUrl: 'https://zh.khanacademy.org/math/<可汗课程路径>',
    realm: { ascend: '<书山仙界里的课程世界名，4~6 字>', galaxy: '<星系远征里的课程世界名，4~6 字>' },  // 必填
    units: [ /* 见第 4 节 */ ],
    skills: { /* 见第 5 节：技能 id → { title, make } */ }
  });
})(window);
```

风格：ES5 语法（`var`、`function`），不用模板字符串、箭头函数、`let/const`；单引号字符串；2 空格缩进；文件顶部 `/* ... */` 注释说明覆盖范围。

## 4. 单元与关卡

大纲里的**每个可汗单元对应我们的一个单元**，顺序不变：

```js
{
  id: '<前缀>_u<单元序号>',                 // 例如 trig_u1
  khan: '<大纲里该单元的 slug>',
  title: '<通顺的中文单元名，不超过 14 字>',
  icon: '<一个 emoji，用于地图>',
  subtitle: '<一句话说明这个单元学什么>',
  realm: { ascend: '<本单元境域名，4 个汉字>', galaxy: '<本单元星域名，4 个汉字>' },   // 必填：地图上的世界名，与单元内容有联想，课程内不重复
  landmarks: [{ ico: '⛰️', text: '地标名' }, { ico: '🏛️', text: '地标名' }],      // 必填：2 个，text 不超过 5 个汉字
  badgeName: '<通关徽章名，可省略>',
  guidebook: [                              // 单元速览：4 条，每条 2~3 句话
    { title: '<概念名>', body: '<讲解，可含 <strong>、<span class="m-var">x</span> 等 HTML>' }
  ],
  levels: [ /* 关卡，最后一个是 BOSS */ ]
}
```

关卡：

```js
{
  id: '<单元id>_l<序号>',                   // BOSS 关用 '<单元id>_boss'
  title: '<≤12 字的关卡名，不带“第 N 关”>',
  icon: '<emoji>',
  skills: ['<技能id>', '<技能id>'],         // 出题顺序，2~4 个（BOSS 5~6 个）
  khan: ['<本关覆盖的大纲练习 slug>', '...'],  // BOSS 关写 []
  lesson: {
    intro: '<2~3 句概念讲解，讲清为什么>',
    formulaHtml: '<核心公式/结论，可用 HTML>',
    exampleTitle: '<例题标题>',
    exampleSteps: ['<步骤1：读题>', '<步骤2：代入>', '<步骤3：算出结果>'],   // 3~4 步，完整推演
    tip: '<易错点或口诀>'
  },
  isBoss: false                             // BOSS 关为 true；questionCount 默认 4（BOSS 为 6）
}
```

分组规则：

- 大纲中的一个 **lesson** 通常对应一个关卡；一个 lesson 里有 2~3 个紧密相关的练习时可以合并为一关（一关 2~4 个技能）。
- 太小的 lesson（只有 1 个练习且内容单薄）可以和相邻 lesson 合并，但不要让一关超过 4 个技能。
- 每个单元最后是一关 **BOSS**：`skills` 从本单元各关的技能里挑 5~6 个代表，`isBoss: true`，`khan: []`，lesson 写解题策略总结。
- 单元内所有关卡 `khan` 的并集必须**恰好等于**该单元大纲里的全部练习 slug。

## 5. 技能（出题生成器）

```js
skills: {
  '<技能id>': {                              // 全局唯一，以课程前缀开头，如 trig_sohcahtoa
    title: '<技能名>',
    make: function (h) {                     // 每次调用返回一道题；h 是下文的辅助对象
      ...
      return h.keypad(...);
    }
  }
}
```

- 每个技能专注**一个**知识点；每次调用用 `h.pick` / `h.int` 换数字或换情境，30 次调用至少要出现 8 种不同的题面（校验脚本会统计）。
- `make` 必须是纯函数（不修改外部状态、不依赖上一次调用的结果）。

## 6. 题型与辅助函数 `h`

### 6.1 文本与随机

| 调用 | 说明 |
|---|---|
| `h.esc(text)` | HTML 转义 |
| `h.fmt(text)` | 转义后把 `a/b` 渲染成分数、把独立的 `x` `y` `z` 渲染成变量样式 |
| `h.int(key, min, max)` | `[min, max]` 内的整数，同一个 key 不会连续两次相同 |
| `h.pick(list)` / `h.shuffle(list)` | 随机取一个 / 返回打乱后的新数组 |

`promptHtml`、`formulaHtml`、`exampleSteps`、`explanationHtml` 都是 **HTML 字符串**，可用的标签：`<strong>`、`<br>`、`<sup>`、`<sub>`、`<span class="m-var">x</span>`（变量）、`<span class="m-frac"><span class="m-num">3</span><span class="m-den">4</span></span>`（分数）。里面的动态文本一律是数字或自己写好的常量，不要把未转义的用户输入拼进去。

负号一律用数学负号「−」（U+2212），不要用键盘减号 `-`：手写的常量直接写「−」；JS 拼出来的负数（如 `+ c` 得到 `-9`）运行时会自动替换，不用额外处理。不要把勾股数这类并列的数写成 `3-4-5`，写成 `3、4、5`。

### 6.2 题型

| 题型 | 调用 | 关键约束 |
|---|---|---|
| 单选 | `h.choice(skillId, promptHtml, answer, [错误项…], opts)` | 连同正确项共 2~4 个选项、互不相同；错误项要像“常见错误”而不是乱填 |
| 填空 | `h.keypad(skillId, promptHtml, answer, opts)` | 答案只能是数字：整数、小数、分数（`3/4`）、比（`3:4`）、百分数。键盘只有数字和 `− / : . %` |
| 数轴 | `h.numLine(skillId, promptHtml, answer, startVal, explanationHtml, hint)` | `answer` 是 −6 到 6 的整数；`startVal` 为数字或 `null` |
| 步骤拼块 | `h.steps(skillId, promptHtml, chips, answerOrder, explanationHtml, visualHtml)` | `chips` 为 `[{ id, labelHtml }]`，含 1~2 个干扰步骤；`answerOrder` 是正确步骤的 id 顺序 |
| 排序 | `h.sort(skillId, promptHtml, [按正确顺序的文本…], opts)` | 全部选项都要排出顺序（3~5 项） |
| 涂色 | `h.bar(skillId, promptHtml, { totalCells, cellStepValue, unitLabel, targetCells, hint, explanationHtml })` | 用户涂 `targetCells` 格；`targetCells ≥ 1` 且 `≤ totalCells`；显示的数值是 `格数 × cellStepValue + unitLabel` |
| 多选 | `h.multi(skillId, promptHtml, [正确项…], [错误项…], opts)` | 正确项 + 错误项共 **2~4** 个；答案必须无歧义 |
| 配对 | `h.match(skillId, promptHtml, [[左, 右], …], opts)` | 2~6 对，左侧顺序固定、右侧打乱 |
| 坐标打点 | `h.point(skillId, promptHtml, [x, y], opts)` | 答案是整数格点；`opts.xMin/xMax/yMin/yMax` 定义网格（边长不超过 12）；`opts.marks` 可预先标出其它点；`opts.rings` 画以原点为圆心的参考圆（如单位圆写 `[1]`） |

`opts` 通用字段：`hint`（不泄露答案的提示）、`explanationHtml`（**写出推理过程**，而不是只重复答案）、`visualHtml`（插图）、`typeLabel`。

`h.choice` 额外字段：`visualHtml`、`optionLimit`（默认 4）、`labels`（`{ 值: '显示文本' }`）、`labelFormatter(fn)`、`twoCol`、`wrongHints`（`{ 错误项值: '错因提示' }`，选错时显示）。

`h.keypad` 额外字段：`unit`（如 `'%'`、`'元'`）、`numericValue`（数值等价判定，分数 `3/4` 与 `0.75` 视为相同；**只要是数值答案就一定要填**）、`accepted`（其它可接受的写法）、`placeholder`、`diagnose(raw)`（返回针对典型错误输入的提示文字，没有则返回 `''`）。

`h.frac(skillId, promptHtml, 分子, 分母, opts)` 是分数答案填空的简写（内部已设 `numericValue`）。

### 6.3 插图

- `h.svg(innerSvg, label)`：返回一张 240×150、浅色圆角底板的 `<svg class="math-visual">`，`innerSvg` 是里面的 SVG 图形，`label` 是无障碍描述。更大的画布用 `h.svgBox(innerSvg, label, w, h)`。
- `h.dot(x, y, color, label, dx, dy)`：带标签的点，常用于坐标系和几何图。
- 画图要求：已知量都标在图上，所求量用 `?` 标出；直角要画小方角；能按比例就按比例画，不能时在 `promptHtml` 里注明“示意图，不一定按比例”；图中不能出现答案；文字不要压在图形上。三角函数/函数图像类题目尽量配图。

## 7. 质量检查

写完后运行（在仓库根目录 `H:\world-corner-blog`）：

```
node scripts/math/content-tool.js check <课程id>
```

必须输出 `✓ <课程id>: N units, M levels, K skills, 0 problem(s)`，并且 `coverage <课程id>: X/X exercises covered`。脚本会逐技能生成 30 道题并校验：题型合法、题面不含 `undefined/NaN`、正确答案能通过判定、每个错误选项都会被判错、选项不重复、答案在网格/数轴范围内、没有未舍入小数等。

`warning(s)` 也要清零：常见的是“某技能 30 次只有 N 种不同题面”（变式不够）和“单元没有速览”。

脚本查不出来的问题更要自查一遍：

- 答案是否真的正确、唯一；题干条件是否充分。
- 干扰项是否合理（不能出现负长度、明显离谱的数，或能靠“选最长/选唯一的格式”猜中）。
- 讲解是否讲清了道理，步骤是否能顺着读下来。
- 是否有繁体字、错别字、生硬的翻译腔（如“比率”“解决”“计算下面”滥用）。

## 8. 当前课程分工

| 课程 id | 可汗 slug | 课程名 | order | 单元 id 前缀 | khanUrl |
|---|---|---|---|---|---|---|
| `gk` | `cc-kindergarten-math` | 幼儿园 | 0 | `gk_u1`…`gk_u3` | `https://zh.khanacademy.org/math/cc-kindergarten-math` |
| `g1` | `zh-grade-1` | 一年级 | 1 | `g1_u1`…`g1_u6` | `https://zh.khanacademy.org/math/zh-grade-1` |
| `g2` | `zh-grade-2` | 二年级 | 2 | `g2_u1`…`g2_u10` | `https://zh.khanacademy.org/math/zh-grade-2` |
| `g3` | `zh-grade-3` | 三年级 | 3 | `g3_u1`…`g3_u11` | `https://zh.khanacademy.org/math/zh-grade-3` |
| `g4` | `zh-grade-4` | 四年级 | 4 | `g4_u1`…`g4_u13` | `https://zh.khanacademy.org/math/zh-grade-4` |
| `g5` | `zh-grade-5` | 五年级 | 5 | `g5_u1`…`g5_u9` | `https://zh.khanacademy.org/math/zh-grade-5` |
| `g6` | `zh-grade-6` | 六年级 | 6 | `g6_u1`…`g6_u9` | `https://zh.khanacademy.org/math/zh-grade-6` |
| `g7` | `zh-grade-7` | 七年级 | 7 | `g7_u1`…`g7_u10` | `https://zh.khanacademy.org/math/zh-grade-7` |
| `g8` | `zh-grade-8` | 八年级 | 8 | `g8_u1`…`g8_u10` | `https://zh.khanacademy.org/math/zh-grade-8` |
| `arith` | `arithmetic-home` | 算术 | 9.5 | `arith_u1`…`arith_u6` | `https://zh.khanacademy.org/math/arithmetic-home` |
| `prealg` | `pre-algebra` | 初级代数 | 10 | `prealg_u1`…`prealg_u15` | `https://zh.khanacademy.org/math/pre-algebra` |
| `algb` | `algebra-basics` | 代数基础 | 11 | `algb_u1`…`algb_u8` | `https://zh.khanacademy.org/math/algebra-basics` |
| `alg1` | `algebra` | 代数1 | 12 | `alg1_u1`…`alg1_u17` | `https://zh.khanacademy.org/math/algebra` |
| `alg2` | `algebra2` | 代数2 | 13 | `alg2_u1`…`alg2_u13` | `https://zh.khanacademy.org/math/algebra2` |
| `bgeo` | `basic-geo` | 基础几何 | 14 | `bgeo_u1`…`bgeo_u8` | `https://zh.khanacademy.org/math/basic-geo` |
| `hgeo` | `geometry` | 高中几何 | 15 | `hgeo_u1`…`hgeo_u9` | `https://zh.khanacademy.org/math/geometry` |
| `trig` | `trigonometry` | 三角函数 | 16 | `trig_u1`…`trig_u4` | `https://zh.khanacademy.org/math/trigonometry` |

已有的 5 个单元（比与百分数、负数、方程、几何与勾股、函数与代数 I）属于“初中核心”课程，保留在 `js/curriculum.js` + `js/engine.js` 里，不要移动或重复。

关于 `order`：它只用来给课程排序（按数值比较），必须和可汗目录的先后一致——幼儿园 0、一至八年级 1~8、「初中核心」9、算术 9.5、初级代数 10、代数基础 11……`arith`（可汗的「算术（所有内容）」，从数位到小数的系统复习课）排在八年级之后、初级代数之前，因为 9 已被「初中核心」占用，所以用 9.5。

**交付状态（2026-12-05）**：`g6` ~ `trig` 十门已交付并通过校验；`gk`、`g1` ~ `g5`、`arith` 七门是下一批，已登记但课程文件还没写出来。没写出来的课在 `check` 里标「not written yet」（不算失败），`build` 会跳过它。各门课的大纲都已抓好，在 `khan-outline/` 里。

## 9. 示例（节选自三角函数课程）

```js
global.MathContent.register('trig', {
  id: 'trig', slug: 'trigonometry', title: '三角函数', order: 16,
  khanRef: '可汗中文版 · 三角函数', khanUrl: 'https://zh.khanacademy.org/math/trigonometry',
  realm: { ascend: '三角仙域', galaxy: '三角星区' },
  units: [
    {
      id: 'trig_u1', khan: 'trigonometry-right-triangles', title: '直角三角形与三角比', icon: '📐',
      subtitle: '从相似三角形的比例出发，认识正弦、余弦、正切，并用它们解直角三角形。',
      realm: { ascend: '三角仙峰', galaxy: '三角星岬' },
      guidebook: [
        { title: '三角比来自相似', body: '直角三角形里只要一个锐角确定，三边的比值就确定了。对边与斜边的比叫正弦，邻边与斜边的比叫余弦，对边与邻边的比叫正切。' }
        // ……共 4 条
      ],
      levels: [
        {
          id: 'trig_u1_l1', title: '直角三角形中的比', icon: '📏',
          skills: ['trig_right_ratio', 'trig_similarity_ratio'], khan: ['use-ratios-in-right-triangles'],
          lesson: {
            intro: '在直角三角形里，把一个锐角记作 ∠A。∠A 的对边、邻边和斜边之间的比值，只和 ∠A 的大小有关，和三角形的大小无关。',
            formulaHtml: 'sin A = <span class="m-frac"><span class="m-num">对边</span><span class="m-den">斜边</span></span>，cos A = <span class="m-frac"><span class="m-num">邻边</span><span class="m-den">斜边</span></span>，tan A = <span class="m-frac"><span class="m-num">对边</span><span class="m-den">邻边</span></span>',
            exampleTitle: '三边为 3、4、5 的直角三角形',
            exampleSteps: ['∠A 的对边是 3，邻边是 4，斜边是 5。', 'sin A = 3 ÷ 5 = 3/5。', 'cos A = 4 ÷ 5 = 4/5。', 'tan A = 3 ÷ 4 = 3/4。'],
            tip: '斜边永远是直角所对的那条边，也是最长边；先确认“对谁来说”的对边和邻边。'
          }
        }
        // ……最后一关 isBoss: true，khan: []
      ]
    }
  ],
  skills: {
    trig_sin_opposite: {
      title: '已知正弦与斜边求对边',
      make: function (h) {
        var ratios = [[3, 5], [4, 5], [5, 13], [12, 13], [8, 17], [7, 25]];
        var r = h.pick(ratios);
        var k = h.int('trig_opp_k', 2, 6);
        var hyp = r[1] * k, opp = r[0] * k;
        return h.keypad('trig_sin_opposite',
          '直角三角形中，∠A 的对边与斜边之比为 <strong>' + h.fmt(r[0] + '/' + r[1]) + '</strong>，斜边长为 <strong>' + hyp + '</strong>。求 ∠A 的对边长。',
          opp,
          { numericValue: opp,
            hint: '正弦 = 对边 ÷ 斜边，所以对边 = 斜边 × 正弦值。',
            explanationHtml: '对边 = ' + hyp + ' × ' + h.fmt(r[0] + '/' + r[1]) + ' = ' + (r[0] * k) + '，所以对边长为 <strong>' + opp + '</strong>。' });
      }
    }
  }
});
```

## 附：运行时基线（2026-12-16 定版，Issue #12）

- **最低运行时：Chrome / Android WebView 80+。** 应用侧脚本已使用可选链、空值合并、async/await、BigInt 等语法，事实基线即 80；低于此版本的 WebView 会整文件 SyntaxError、功能静默消失，不做降级兼容。
- **课程内容文件仍写 ES5**（第 3 节风格要求不变）：内容文件由生成器与校验工具处理，ES5 是内容侧约定，与应用侧基线分开，不互相放宽。
- **不引入打包器转译**：转译真 ES5 成本高、收益≈0，且与 bump-cache/stamp-check 源文件粒度戳体系冲突。
- Android 壳的 minSdk 与 WebView 版本无直接对应关系；壳内应运行时检测 WebView 版本，低于 80 时提示升级系统 WebView / Chrome，而不是白屏。
- 新增应用侧语法特性前，先确认其 Chrome 版本 ≤ 80；超过 80 的语法（如逻辑赋值 `||=`，Chrome 85）不得直接使用，除非同步抬高本基线并在此登记。
