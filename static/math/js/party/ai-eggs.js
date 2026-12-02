/* 数学派对：4 种性格 AI 陪练蛋 + 同频跟随算法 + 8 题混编出题 + 幽灵时间轴播放 */
(function (root) {
  'use strict';

  var MEDIAN_TIME = {
    choice: 3.0,
    keypad: 5.5,
    number_line: 4.0,
    step_blocks: 9.0,
    visual_bar: 3.5
  };

  var PERSONAS = [
    {
      id: 'blaze',
      name: '风火蛋',
      costumeId: 'ai_blaze',
      tag: '前期猛冲型',
      desc: '前半程极速狂飙，后半程体能略降，最适合练反超信心！',
      intro: '我先冲啦，你追得上吗？'
    },
    {
      id: 'steady',
      name: '稳稳蛋',
      costumeId: 'ai_steady',
      tag: '高稳学霸型',
      desc: '90% 正确率稳步推进，很少失误，适合打磨稳定连击。',
      intro: '慢慢来，一题一题算清楚。'
    },
    {
      id: 'sleepy',
      name: '睡醒蛋',
      costumeId: 'ai_sleepy',
      tag: '后程觉醒型',
      desc: '前三题迷迷糊糊，第四题突然觉醒爆发，小心被反超！',
      intro: '呼……让我再睡三题。'
    },
    {
      id: 'coach',
      name: '小狐教练蛋',
      costumeId: 'ai_coach',
      tag: '同频陪跑型',
      desc: '贴着你的做题节奏实时调速，永远给你“差一点就能赢”的刺激感！',
      intro: '跟着我的节奏，边跑边练。'
    }
  ];

  function mulberry32(seed) {
    var a = Number(seed) >>> 0;
    return function () {
      var t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gaussian(rng) {
    var u = Math.max(1e-7, rng());
    var v = Math.max(1e-7, rng());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function sampleSeconds(rng, type, mult, limit) {
    var med = (MEDIAN_TIME[type] || 4.0) * mult;
    var sec = med * Math.exp(0.5 * gaussian(rng));
    return Math.max(0.6, Math.min(limit, Number(sec.toFixed(2))));
  }

  function getPersona(id) {
    for (var i = 0; i < PERSONAS.length; i++) {
      if (PERSONAS[i].id === id) return PERSONAS[i];
    }
    return PERSONAS[0];
  }

  function createSession(personaId, seed, questionTypes) {
    var persona = getPersona(personaId);
    var rng = mulberry32(seed || Date.now());
    var Scoring = root.MathPartyScoring;
    var types = questionTypes || Scoring.QUESTION_ORDER;
    var coachWinScript = rng() >= 0.6; // 60% 让玩家赢剧本, 40% 教练赢剧本

    var events = [];
    if (persona.id !== 'coach') {
      var combo = 0;
      var score = 0;
      for (var i = 0; i < types.length; i++) {
        var type = types[i];
        var limit = Scoring.TIME_LIMIT[type] || 12;
        var acc = 0.85;
        var mult = 1.0;
        if (persona.id === 'blaze') {
          acc = i < 4 ? 0.80 : 0.68;
          mult = i < 4 ? 0.65 : 1.0;
        } else if (persona.id === 'steady') {
          acc = 0.90;
          mult = 1.05;
        } else if (persona.id === 'sleepy') {
          acc = i < 3 ? 0.70 : 0.92;
          mult = i < 3 ? 1.50 : 0.62;
        }
        var correct = rng() < acc;
        var seconds = sampleSeconds(rng, type, mult, limit);
        if (seconds >= limit) correct = false;
        combo = correct ? combo + 1 : 0;
        var sc = Scoring.questionScore({ correct: correct, type: type, seconds: seconds, comboAfter: combo });
        score += sc.total;
        events.push({
          seq: i,
          type: type,
          correct: correct,
          seconds: seconds,
          scoreDelta: sc.total,
          totalScore: score,
          comboAfter: combo
        });
      }
    }

    var coachState = { combo: 0, score: 0, playerCorrect: 0, playerDone: 0, playerTotalSec: 0 };

    return {
      persona: persona,
      isCoach: persona.id === 'coach',
      coachWinScript: coachWinScript,
      events: events,
      /* 固定性格直接读取预设事件；小狐教练蛋按玩家每题实况即时推算 */
      stepForQuestion: function (seq, type, playerCorrect, playerSeconds) {
        if (persona.id !== 'coach') {
          return events[seq] || null;
        }
        var limit = Scoring.TIME_LIMIT[type] || 12;
        coachState.playerDone += 1;
        if (playerCorrect) coachState.playerCorrect += 1;
        coachState.playerTotalSec += Number(playerSeconds) || limit;

        var playerAcc = coachState.playerCorrect / Math.max(1, coachState.playerDone);
        var avgPlayerSec = coachState.playerTotalSec / Math.max(1, coachState.playerDone);
        var med = MEDIAN_TIME[type] || 4.0;
        var paceMult = coachWinScript ? 0.80 : 1.05;
        var aiCorrect = false;
        var aiSec = med;

        if (playerCorrect) {
          var probA = coachWinScript ? 0.97 : 0.88;
          aiCorrect = rng() < probA;
          aiSec = Math.max(med * 0.4, Math.min(med * 1.9, (Number(playerSeconds) || med) * paceMult));
        } else {
          var targetRatio = coachWinScript ? 1.06 : 0.92;
          var minB = coachWinScript ? 0.20 : 0.05;
          var probB = Math.max(minB, Math.min(0.95, playerAcc * targetRatio));
          aiCorrect = rng() < probB;
          var jitter = 0.85 + rng() * 0.30;
          aiSec = Math.max(med * 0.4, Math.min(med * 1.9, avgPlayerSec * paceMult * jitter));
        }
        aiSec = Math.max(0.6, Math.min(limit, Number(aiSec.toFixed(2))));
        if (aiSec >= limit) aiCorrect = false;

        coachState.combo = aiCorrect ? coachState.combo + 1 : 0;
        var sc = Scoring.questionScore({ correct: aiCorrect, type: type, seconds: aiSec, comboAfter: coachState.combo });
        coachState.score += sc.total;
        var ev = {
          seq: seq,
          type: type,
          correct: aiCorrect,
          seconds: aiSec,
          scoreDelta: sc.total,
          totalScore: coachState.score,
          comboAfter: coachState.combo
        };
        events[seq] = ev;
        return ev;
      }
    };
  }

  /* 依据单元难度带生成符合 8 题固定题型顺序的派对试卷（复用 MathEngine） */
  function generatePartyQuestions(unitId) {
    var Engine = root.MathEngine;
    var Scoring = root.MathPartyScoring;
    var order = Scoring.QUESTION_ORDER;
    var poolsByUnit = {
      u1_ratios: {
        choice: ['ratio_basics', 'ratio_table', 'percent_convert', 'percent_change', 'direct_proportion'],
        keypad: ['ratio_simplify', 'unit_rate', 'percent_of'],
        number_line: ['negative_position'],
        visual_bar: ['percent_visual'],
        step_blocks: ['equation_one_step']
      },
      u2_negatives: {
        choice: ['opposite_absolute', 'negative_compare', 'negative_multiply', 'ratio_basics'],
        keypad: ['negative_subtract', 'unit_rate', 'percent_of'],
        number_line: ['negative_position', 'negative_add'],
        visual_bar: ['percent_visual'],
        step_blocks: ['equation_one_step']
      },
      u3_equations: {
        choice: ['combine_like_terms', 'parentheses_inequality', 'negative_compare'],
        keypad: ['variable_evaluate', 'negative_subtract'],
        number_line: ['negative_add', 'negative_position'],
        visual_bar: ['percent_visual'],
        step_blocks: ['equation_one_step', 'equation_two_step']
      },
      u4_geometry: {
        choice: ['angle_sum', 'area_perimeter', 'circle_measure', 'pythagorean_leg'],
        keypad: ['angle_sum', 'area_perimeter', 'pythagorean_hyp', 'pythagorean_leg'],
        number_line: ['negative_add'],
        visual_bar: ['percent_visual'],
        step_blocks: ['equation_one_step']
      },
      u5_algebra1: {
        choice: ['coord_quadrant', 'slope_intercept', 'quadratic_factor'],
        keypad: ['slope_intercept', 'function_eval', 'linear_system', 'quadratic_factor'],
        number_line: ['negative_add'],
        visual_bar: ['percent_visual'],
        step_blocks: ['equation_one_step']
      }
    };

    var pool = poolsByUnit[unitId] || poolsByUnit.u1_ratios;
    var questions = [];
    var typeIdx = { choice: 0, keypad: 0, number_line: 0, visual_bar: 0, step_blocks: 0 };

    for (var i = 0; i < order.length; i++) {
      var targetType = order[i];
      var candidates = pool[targetType] || poolsByUnit.u1_ratios[targetType];
      var q = null;
      for (var attempt = 0; attempt < 8; attempt++) {
        var sk = candidates[(typeIdx[targetType] + attempt) % candidates.length];
        var candidate = Engine.generateSkillQuestion(sk);
        if (candidate && candidate.type === targetType) {
          q = candidate;
          break;
        }
      }
      if (!q) {
        var fallbackSkill = targetType === 'step_blocks' ? 'equation_one_step'
          : targetType === 'visual_bar' ? 'percent_visual'
          : targetType === 'number_line' ? 'negative_position'
          : targetType === 'keypad' ? 'unit_rate'
          : 'ratio_basics';
        q = Engine.generateSkillQuestion(fallbackSkill);
      }
      typeIdx[targetType] += 1;
      questions.push(q);
    }
    return questions;
  }

  var NICK_ADJ = ['勇敢的', '闪耀的', '飞奔的', '机智的', '快乐的', '超能的', '元气的', '稳健的'];
  var NICK_NOUN = ['圆周率', '勾股星', '小狐数', '方程式', '黄金比', '正弦波', '小微积', '坐标轴'];

  function generateNick(seed) {
    var n = Math.abs(Number(seed) || Math.floor(Math.random() * 10000));
    return NICK_ADJ[n % NICK_ADJ.length] + NICK_NOUN[Math.floor(n / NICK_ADJ.length) % NICK_NOUN.length];
  }

  root.MathPartyAI = {
    PERSONAS: PERSONAS,
    MEDIAN_TIME: MEDIAN_TIME,
    mulberry32: mulberry32,
    getPersona: getPersona,
    createSession: createSession,
    generatePartyQuestions: generatePartyQuestions,
    generateNick: generateNick
  };
})(typeof window !== 'undefined' ? window : globalThis);
