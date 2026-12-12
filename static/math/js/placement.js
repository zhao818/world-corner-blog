/* 3 分钟快速摸底定级测（二分爬坡定位最适合的起始课程，不改写已有闯关记录） */
(function (global) {
  'use strict';

  var LADDER = [
    {
      courseId: 'g2',
      label: '二年级 · 整数加减',
      prompt: '计算：38 + 27 = ？',
      options: ['55', '65', '66', '75'],
      answer: '65',
      explain: '38 + 20 = 58，再加 7 得 65。'
    },
    {
      courseId: 'g4',
      label: '四年级 · 乘除与运算律',
      prompt: '计算：25 × 12 = ？',
      options: ['250', '275', '300', '325'],
      answer: '300',
      explain: '25 × 4 × 3 = 100 × 3 = 300。'
    },
    {
      courseId: 'g5',
      label: '五年级 · 分数加减',
      prompt: '计算：1/2 + 1/3 = ？',
      options: ['2/5', '5/6', '2/6', '3/5'],
      answer: '5/6',
      explain: '通分为 3/6 + 2/6 = 5/6。'
    },
    {
      courseId: 'core',
      label: '初中核心 · 比与百分数',
      prompt: '一件 200 元的外套打八折（80%）出售，现价多少元？',
      options: ['140 元', '160 元', '180 元', '20 元'],
      answer: '160 元',
      explain: '200 × 0.8 = 160（元）。'
    },
    {
      courseId: 'g7',
      label: '七年级 · 一元一次方程',
      prompt: '解方程：2x − 5 = 11，则 x = ？',
      options: ['3', '6', '8', '16'],
      answer: '8',
      explain: '移项得 2x = 16，两边除以 2 得 x = 8。'
    },
    {
      courseId: 'g8',
      label: '八年级 · 勾股定理与函数',
      prompt: '直角三角形两条直角边分别是 3 和 4，斜边长是多少？',
      options: ['5', '6', '7', '12'],
      answer: '5',
      explain: '由勾股定理 √(3² + 4²) = √25 = 5。'
    },
    {
      courseId: 'alg1',
      label: '代数 1 · 因式分解',
      prompt: '把 x² + 5x + 6 分解因式，结果是？',
      options: ['(x + 1)(x + 6)', '(x + 2)(x + 3)', '(x − 2)(x − 3)', '(x + 2)(x − 3)'],
      answer: '(x + 2)(x + 3)',
      explain: '2 + 3 = 5 且 2 × 3 = 6，所以分解为 (x + 2)(x + 3)。'
    },
    {
      courseId: 'trig',
      label: '三角函数 · 特殊角与弧度',
      prompt: '在直角三角形中，sin 30° 等于多少？',
      options: ['1/2', '√2/2', '√3/2', '1'],
      answer: '1/2',
      explain: '30° 所对直角边是斜边的一半，因此 sin 30° = 1/2。'
    }
  ];

  function open(opts) {
    opts = opts || {};
    var low = 0;
    var high = LADDER.length - 1;
    var step = 0;
    var maxSteps = 5;
    var lastPassed = -1;
    var history = [];

    var backdrop = document.getElementById('modal-backdrop');
    var titleEl = document.getElementById('modal-title');
    var bodyEl = document.getElementById('modal-body');
    if (!backdrop || !titleEl || !bodyEl) return;

    function renderStep() {
      if (low > high || step >= maxSteps) {
        renderResult();
        return;
      }
      var mid = Math.floor((low + high) / 2);
      var item = LADDER[mid];
      titleEl.textContent = '🧭 快速摸底定级 (' + (step + 1) + '/' + maxSteps + ')';
      bodyEl.innerHTML =
        '<div class="placement-card">' +
          '<div class="placement-tag">' + item.label + '</div>' +
          '<p class="placement-prompt">' + item.prompt + '</p>' +
          '<div class="placement-options">' +
            item.options.map(function (opt) {
              return '<button type="button" class="placement-opt" data-opt="' + opt.replace(/"/g, '&quot;') + '">' + opt + '</button>';
            }).join('') +
          '</div>' +
          '<button type="button" class="btn-outline full-btn placement-skip" id="btn-placement-skip">这道题没学过 / 跳过</button>' +
        '</div>';

      if (global.MathEngine && global.MathEngine.typesetFractions) {
        bodyEl.querySelectorAll('.placement-prompt, .placement-opt').forEach(global.MathEngine.typesetFractions);
      }

      function submit(chosen) {
        var ok = chosen === item.answer;
        history.push({ label: item.label, ok: ok, explain: item.explain });
        if (ok) {
          lastPassed = Math.max(lastPassed, mid);
          low = mid + 1;
        } else {
          high = mid - 1;
        }
        step += 1;
        renderStep();
      }

      bodyEl.querySelectorAll('.placement-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          submit(btn.getAttribute('data-opt'));
        });
      });
      var skipBtn = document.getElementById('btn-placement-skip');
      if (skipBtn) skipBtn.addEventListener('click', function () { submit('__SKIP__'); });
    }

    function renderResult() {
      var recIdx = Math.min(LADDER.length - 1, Math.max(0, lastPassed + 1));
      if (lastPassed === LADDER.length - 1) recIdx = LADDER.length - 1;
      var rec = LADDER[recIdx];
      var C = global.MathCurriculum;
      var course = C && C.getCourse ? C.getCourse(rec.courseId) : null;
      var courseTitle = course ? course.title : rec.label;

      titleEl.textContent = '✅ 摸底定位完成';
      bodyEl.innerHTML =
        '<div class="placement-result">' +
          '<p class="placement-rec-kicker">推荐起步课程</p>' +
          '<h4 class="placement-rec-title">' + courseTitle + '</h4>' +
          '<p class="placement-rec-sub">已根据你的作答难度自动定位，不影响原有通关进度。</p>' +
          '<div class="placement-log">' +
            history.map(function (h) {
              return '<div class="placement-log-row">' + (h.ok ? '✅ ' : '💡 ') + h.label + '</div>';
            }).join('') +
          '</div>' +
          '<button type="button" class="btn-3d btn-green full-btn" id="btn-placement-go">切换到「' + courseTitle + '」开始闯关 →</button>' +
          (typeof opts.onExploreAdvanced === 'function'
            ? '<button type="button" class="btn-3d btn-outline full-btn" id="btn-placement-advanced" style="margin-top:8px">试试进阶探索（选修）</button>'
            : '') +
        '</div>';

      var goBtn = document.getElementById('btn-placement-go');
      if (goBtn) {
        goBtn.addEventListener('click', function () {
          backdrop.hidden = true;
          if (typeof opts.onJumpCourse === 'function') opts.onJumpCourse(rec.courseId);
        });
      }
      var exploreBtn = document.getElementById('btn-placement-advanced');
      if (exploreBtn) {
        exploreBtn.addEventListener('click', function () {
          backdrop.hidden = true;
          opts.onExploreAdvanced();
        });
      }
    }

    backdrop.hidden = false;
    renderStep();
  }

  global.MathPlacement = { open: open };
})(window);
