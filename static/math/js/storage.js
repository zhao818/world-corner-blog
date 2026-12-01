/* 本地持久化存档 + 连续打卡 + 防刷分 XP + 错题本 + 存档码迁移 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'wc_math_quest_v1';

  function todayStr() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function diffDays(dateA, dateB) {
    if (!dateA || !dateB) return 999;
    var a = new Date(dateA + 'T00:00:00');
    var b = new Date(dateB + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  }

  function defaultState() {
    return {
      version: 1,
      xp: 0,
      hearts: 5,
      streak: 0,
      lastStudyDate: null,
      completed: {},
      badges: [],
      mistakes: [],
      daily: {
        date: todayStr(),
        xpToday: 0,
        levelsToday: 0,
        perfectToday: 0,
        reviewsToday: 0
      },
      settings: {
        sound: true,
        unlimitedHearts: false,
        skipLessonOnReplay: false,
        mapSkin: 'ascend',
        mapView: '3d'
      }
    };
  }

  function normalize(raw) {
    var base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    var merged = Object.assign(base, raw);
    merged.completed = raw.completed && typeof raw.completed === 'object' ? raw.completed : {};
    merged.badges = Array.isArray(raw.badges) ? raw.badges : [];
    merged.mistakes = Array.isArray(raw.mistakes) ? raw.mistakes : [];
    merged.settings = Object.assign(base.settings, raw.settings || {});
    var today = todayStr();
    if (!raw.daily || raw.daily.date !== today) {
      merged.daily = {
        date: today,
        xpToday: 0,
        levelsToday: 0,
        perfectToday: 0,
        reviewsToday: 0
      };
      merged.hearts = 5;
    } else {
      merged.daily = Object.assign(base.daily, raw.daily);
    }
    if (merged.lastStudyDate) {
      var gap = diffDays(merged.lastStudyDate, today);
      if (gap > 1) {
        merged.streak = 0;
      }
    }
    return merged;
  }

  var state = defaultState();

  function load() {
    try {
      var text = global.localStorage.getItem(STORAGE_KEY);
      if (text) {
        state = normalize(JSON.parse(text));
      } else {
        state = defaultState();
      }
    } catch (e) {
      state = defaultState();
    }
    return state;
  }

  function save() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore quota/private mode errors
    }
  }

  function touchStreak() {
    var today = todayStr();
    if (state.lastStudyDate === today) return;
    if (!state.lastStudyDate) {
      state.streak = 1;
    } else {
      var gap = diffDays(state.lastStudyDate, today);
      state.streak = gap === 1 ? state.streak + 1 : 1;
    }
    state.lastStudyDate = today;
  }

  function ensureTodayDaily() {
    var today = todayStr();
    if (!state.daily || state.daily.date !== today) {
      state.daily = {
        date: today,
        xpToday: 0,
        levelsToday: 0,
        perfectToday: 0,
        reviewsToday: 0
      };
    }
  }

  load();

  global.MathStorage = {
    get: function () {
      ensureTodayDaily();
      return state;
    },
    save: save,
    todayStr: todayStr,
    setSetting: function (key, val) {
      state.settings[key] = val;
      save();
    },
    loseHeart: function () {
      if (state.settings.unlimitedHearts) return state.hearts;
      state.hearts = Math.max(0, state.hearts - 1);
      save();
      return state.hearts;
    },
    refillHearts: function () {
      state.hearts = 5;
      save();
      return state.hearts;
    },
    recordMistake: function (skillId, levelTitle, promptText, tip) {
      var cleanPrompt = String(promptText || '').replace(/<[^>]+>/g, '').slice(0, 80);
      var existing = null;
      for (var i = 0; i < state.mistakes.length; i++) {
        if (state.mistakes[i].skillId === skillId) {
          existing = state.mistakes[i];
          break;
        }
      }
      if (existing) {
        existing.count = (existing.count || 1) + 1;
        existing.promptText = cleanPrompt;
        existing.tip = tip || existing.tip;
        existing.updatedAt = Date.now();
      } else {
        state.mistakes.unshift({
          id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          skillId: skillId,
          levelTitle: levelTitle,
          promptText: cleanPrompt,
          tip: tip || '',
          count: 1,
          updatedAt: Date.now()
        });
      }
      if (state.mistakes.length > 30) {
        state.mistakes = state.mistakes.slice(0, 30);
      }
      save();
    },
    resolveMistakeSkill: function (skillId) {
      state.mistakes = state.mistakes.filter(function (m) {
        return m.skillId !== skillId;
      });
      save();
    },
    clearAllMistakes: function () {
      state.mistakes = [];
      save();
    },
    completeLevel: function (levelId, accuracy, isBoss, unitBadgeId) {
      ensureTodayDaily();
      touchStreak();
      var prev = state.completed[levelId];
      var isFirstClear = !prev;
      var isPerfect = accuracy >= 100;

      var xpEarned = 0;
      var xpNote = '';
      if (isFirstClear) {
        xpEarned = isBoss ? 40 : 25;
        if (isPerfect) xpEarned += 10;
        xpNote = isPerfect ? '首通 + 满分无失误奖励！' : '首次攻克新关卡奖励！';
      } else {
        xpEarned = isPerfect && !prev.perfect ? 15 : 5;
        xpNote = (isPerfect && !prev.perfect)
          ? '刷新满分皇冠奖励 (+15 XP)'
          : '已通关复习奖励 (+5 XP)，推进新关或练错题可拿更高 XP';
      }

      state.xp += xpEarned;
      state.daily.xpToday += xpEarned;
      state.daily.levelsToday += 1;
      if (isPerfect) state.daily.perfectToday += 1;

      state.completed[levelId] = {
        stars: isPerfect ? 3 : (accuracy >= 80 ? 2 : 1),
        perfect: isPerfect || (prev ? prev.perfect : false),
        plays: (prev ? prev.plays : 0) + 1,
        bestAcc: Math.max(accuracy, prev ? prev.bestAcc : 0),
        lastAt: Date.now()
      };

      var unlockedBadges = [];
      function grant(id) {
        if (id && state.badges.indexOf(id) === -1) {
          state.badges.push(id);
          unlockedBadges.push(id);
        }
      }

      if (Object.keys(state.completed).length >= 1) grant('first_step');
      if (isPerfect) grant('first_perfect');
      if (state.streak >= 3) grant('streak_3');
      if (isBoss && unitBadgeId) grant(unitBadgeId);

      save();
      return {
        xpEarned: xpEarned,
        xpNote: xpNote,
        isFirstClear: isFirstClear,
        unlockedBadges: unlockedBadges
      };
    },
    completeReviewSession: function (accuracy, resolvedSkills) {
      ensureTodayDaily();
      touchStreak();
      var xpEarned = accuracy >= 80 ? 15 : 10;
      state.xp += xpEarned;
      state.daily.xpToday += xpEarned;
      state.daily.reviewsToday += 1;
      if (Array.isArray(resolvedSkills)) {
        resolvedSkills.forEach(function (sk) {
          state.mistakes = state.mistakes.filter(function (m) {
            return m.skillId !== sk;
          });
        });
      }
      if (state.badges.indexOf('mistake_hunter') === -1) {
        state.badges.push('mistake_hunter');
      }
      save();
      return {
        xpEarned: xpEarned,
        xpNote: '认真复习错题，获得全额巩固 XP！',
        unlockedBadges: []
      };
    },
    exportCode: function () {
      var json = JSON.stringify(state);
      return 'MQ1:' + btoa(unescape(encodeURIComponent(json)));
    },
    importCode: function (code) {
      var trimmed = String(code || '').trim();
      if (!trimmed.startsWith('MQ1:')) {
        throw new Error('存档码格式不正确（应以 MQ1: 开头）');
      }
      var json = decodeURIComponent(escape(atob(trimmed.slice(4))));
      var parsed = JSON.parse(json);
      state = normalize(parsed);
      save();
      return state;
    },
    reset: function () {
      state = defaultState();
      save();
      return state;
    }
  };
})(window);
