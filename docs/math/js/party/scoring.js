/* 数学派对：官方积分公式（与 PRD 附录 A 及后端契约完全一致，支持浏览器 & Node 测试） */
(function (root) {
  'use strict';

  var QUESTION_ORDER = [
    'choice', 'keypad', 'choice', 'number_line',
    'visual_bar', 'choice', 'step_blocks', 'keypad'
  ];

  var TIME_LIMIT = {
    choice: 10,
    keypad: 15,
    number_line: 12,
    step_blocks: 20,
    visual_bar: 12
  };

  var BASE = 100;
  var SPEED_MAX = 60;
  var STREAK_STEP = 10;
  var STREAK_MAX = 50;
  var SURGE = 1.2;
  var MIN_SECONDS = 0.35;

  function speedScore(limit, seconds) {
    if (!(seconds > 0) || seconds > limit) return 0;
    return Math.max(0, Math.min(SPEED_MAX, Math.round(SPEED_MAX * (limit - seconds) / limit)));
  }

  function streakBonus(comboAfter) {
    return comboAfter >= 2 ? Math.min(comboAfter - 1, STREAK_MAX / STREAK_STEP) * STREAK_STEP : 0;
  }

  function questionScore(opts) {
    opts = opts || {};
    if (!opts.correct) return { total: 0, speed: 0, streak: 0, surgeBonus: 0 };
    var limit = TIME_LIMIT[opts.type] || 12;
    var t = Math.max(MIN_SECONDS, Math.min(limit, Number(opts.seconds) || limit));
    var speed = speedScore(limit, t);
    var streak = streakBonus(Number(opts.comboAfter) || 0);
    var subTotal = BASE + speed + streak;
    var total = opts.surge ? Math.round(subTotal * SURGE) : subTotal;
    return {
      total: total,
      speed: speed,
      streak: streak,
      surgeBonus: total - subTotal
    };
  }

  function runPlayer(types, results, surgeAt) {
    var fn = typeof surgeAt === 'function' ? surgeAt : function () { return false; };
    var combo = 0;
    var score = 0;
    var maxCombo = 0;
    var correctCount = 0;
    var correctTotalMs = 0;
    for (var i = 0; i < results.length; i++) {
      var r = results[i] || {};
      combo = r.correct ? combo + 1 : 0;
      if (combo > maxCombo) maxCombo = combo;
      if (r.correct) {
        correctCount += 1;
        correctTotalMs += Math.round(Math.max(MIN_SECONDS, Number(r.seconds) || 0) * 1000);
      }
      var res = questionScore({
        correct: !!r.correct,
        type: types[i],
        seconds: r.seconds,
        comboAfter: combo,
        surge: !!r.correct && !!fn(i, combo)
      });
      score += res.total;
    }
    return {
      score: score,
      maxCombo: maxCombo,
      correctCount: correctCount,
      correctTotalMs: correctTotalMs
    };
  }

  function compareStandings(red, blue) {
    if (red.score !== blue.score) return red.score > blue.score ? 'red' : 'blue';
    if ((red.maxCombo || 0) !== (blue.maxCombo || 0)) return red.maxCombo > blue.maxCombo ? 'red' : 'blue';
    if ((red.correctTotalMs || 0) !== (blue.correctTotalMs || 0)) {
      return red.correctTotalMs < blue.correctTotalMs ? 'red' : 'blue';
    }
    return 'draw';
  }

  var api = {
    QUESTION_ORDER: QUESTION_ORDER,
    TIME_LIMIT: TIME_LIMIT,
    MIN_SECONDS: MIN_SECONDS,
    speedScore: speedScore,
    streakBonus: streakBonus,
    questionScore: questionScore,
    runPlayer: runPlayer,
    compareStandings: compareStandings
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.MathPartyScoring = api;
})(typeof window !== 'undefined' ? window : globalThis);
