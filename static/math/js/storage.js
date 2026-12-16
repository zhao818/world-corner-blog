/* 本地持久化存档 + 连续打卡 + 防刷分 XP + 错题本 + 存档码迁移 */
(function (global) {
  'use strict';

  var Study = global.MathStudyMembership;
  var STORAGE_KEY = 'wc_math_quest_v1';
  var CORRUPT_KEY = 'wc_math_quest_corrupt_v1';
  var CORRUPT_LATEST_KEY = CORRUPT_KEY + '.latest';
  var BACKUP_KEY = STORAGE_KEY + '.bak';
  var PREIMPORT_KEY = STORAGE_KEY + '.preimport';
  var SCHEMA_VERSION = 2;
  var STORAGE_FULL_MESSAGE = '本机空间不足，进度未保存';
  var STORAGE_FULL_GUIDE = '请前往「我的」页使用云存档（邮箱云同步），或导出存档码备份进度。';

  function readKey(key) {
    try {
      return global.localStorage.getItem(key) || '';
    } catch (e) {
      return '';
    }
  }

  function writeKey(key, value) {
    try {
      global.localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  function removeKey(key) {
    try {
      global.localStorage.removeItem(key);
    } catch (e) {}
  }

  // Repeated crashes must not bury the first recoverable copy: only an empty
  // slot is filled, so the earliest bad save / pre-migration archive survives.
  function preserveFirst(key, text) {
    if (!text) return false;
    if (readKey(key)) return false;
    return writeKey(key, text);
  }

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
      version: SCHEMA_VERSION,
      xp: 0,
      hearts: 5,
      streak: 0,
      lastStudyDate: null,
      completed: {},
      badges: [],
      outfit: normalizeOutfit(null),
      mistakes: [],
      reviewMastery: {},
      studyMembership: Study ? Study.normalize() : null,
      daily: {
        date: todayStr(),
        xpToday: 0,
        levelsToday: 0,
        perfectToday: 0,
        reviewsToday: 0
      },
      settings: {
        sound: true,
        voiceOver: true,
        lessonVoice: true,
        screenShake: true,
        unlimitedHearts: false,
        skipLessonOnReplay: false,
        mapSkin: 'ascend',
        mapView: '3d'
      },
      party: {
        costumeId: 'S0',
        hiddenUnlocked: [],
        trials: {},
        candyStars: 0,
        candyPending: 0,
        candyDate: todayStr(),
        candyWinsToday: 0,
        xpDate: todayStr(),
        xpToday: 0,
        xpCounts: {},
        ghosts: []
      }
    };
  }

  function normalizeParty(rawParty) {
    var today = todayStr();
    var p = rawParty && typeof rawParty === 'object' ? Object.assign({}, rawParty) : {};
    if (typeof p.costumeId !== 'string' || !p.costumeId) p.costumeId = 'S0';
    p.hiddenUnlocked = Array.isArray(p.hiddenUnlocked) ? p.hiddenUnlocked.slice() : [];
    p.trials = p.trials && typeof p.trials === 'object' ? Object.assign({}, p.trials) : {};
    var now = Date.now();
    Object.keys(p.trials).forEach(function (k) {
      if (!(Number(p.trials[k]) > now)) delete p.trials[k];
    });
    p.candyStars = Math.max(0, Number(p.candyStars) || 0);
    p.candyPending = Math.max(0, Number(p.candyPending) || 0);
    if (p.candyDate !== today) {
      p.candyDate = today;
      p.candyWinsToday = 0;
    } else {
      p.candyWinsToday = Math.max(0, Number(p.candyWinsToday) || 0);
    }
    if (p.xpDate !== today) {
      p.xpDate = today;
      p.xpToday = 0;
      p.xpCounts = {};
    } else {
      p.xpToday = Math.max(0, Number(p.xpToday) || 0);
      p.xpCounts = p.xpCounts && typeof p.xpCounts === 'object' ? Object.assign({}, p.xpCounts) : {};
    }
    p.ghosts = Array.isArray(p.ghosts) ? p.ghosts.slice(0, 20) : [];
    return p;
  }

  function starsForScore(accuracy) {
    return accuracy >= 100 ? 3 : (accuracy >= 80 ? 2 : 1);
  }

  function normalizeOutfit(raw) {
    function slot(key) {
      var p = raw && raw[key];
      return p && typeof p.id === 'string' && /^[a-z0-9_-]{0,64}$/.test(p.id) &&
        Number.isSafeInteger(p.at) && p.at > 0 ? { id:p.id, at:p.at } : { id:'', at:0 };
    }
    return { badge:slot('badge'), skin:slot('skin') };
  }


  var REVIEW_INTERVAL_DAYS = [0, 1, 3, 7, 15];

  function reviewTime(value) {
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  }

  function mergeReviewEntry(a, b, rowMissAt) {
    a = a || {}; b = b || {};
    var missAt = Math.max(reviewTime(a.missAt), reviewTime(b.missAt), reviewTime(rowMissAt));
    var clearedAt = Math.max(reviewTime(a.clearedAt), reviewTime(b.clearedAt));
    var stage = Math.max(
      Number.isInteger(a.stage) ? Math.max(0, Math.min(4, a.stage)) : 0,
      Number.isInteger(b.stage) ? Math.max(0, Math.min(4, b.stage)) : 0
    );
    if (missAt > Math.max(reviewTime(a.missAt), reviewTime(b.missAt)) && missAt > clearedAt) {
      stage = 0;
    }
    var dueAt = Math.max(reviewTime(a.dueAt), reviewTime(b.dueAt), missAt);
    var answers = Object.create(null);
    [a, b].forEach(function(entry) {
      if (!Array.isArray(entry.answers)) return;
      entry.answers.slice(0, 2).forEach(function(x) {
        if (!x || typeof x.id !== 'string' || !/^[a-z0-9]{1,12}$/.test(x.id)) return;
        var at = reviewTime(x.at);
        if (at > Math.max(missAt, clearedAt)) answers[x.id] = Math.max(answers[x.id] || 0, at);
      });
    });
    return {
      missAt: missAt,
      clearedAt: clearedAt,
      stage: stage,
      dueAt: dueAt,
      answers: Object.keys(answers)
        .map(id => ({ id: id, at: answers[id] }))
        .sort((x, y) => y.at - x.at || x.id.localeCompare(y.id))
        .slice(0, 2)
    };
  }

  function masteryCleared(entry) {
    return entry.answers.length >= 2 || (entry.clearedAt > 0 && entry.clearedAt >= entry.missAt);
  }

  function combineReviews(ours, theirs, rows) {
    var map=Object.create(null), recent=Object.create(null);
    [ours, theirs].forEach(function(record) {
      if (!record || typeof record !== 'object') return;
      Object.keys(record).slice(0,3000).forEach(function(key) {
        if (!/^[A-Za-z0-9_.-]{1,96}$/.test(key) || !record[key] || typeof record[key] !== 'object') return;
        map[key]=mergeReviewEntry(map[key], record[key]);
      });
    });
    rows.forEach(function(row) {
      if (!row || typeof row.skillId !== 'string' || !/^[A-Za-z0-9_.-]{1,96}$/.test(row.skillId)) return;
      var key=row.skillId, at=reviewTime(row.updatedAt), previous=recent[key];
      if (!previous || at>reviewTime(previous.updatedAt) ||
          (at===reviewTime(previous.updatedAt) && String(row.id||'')>String(previous.id||''))) recent[key]=row;
      if (map[key]) map[key]=mergeReviewEntry(map[key],null,at);
    });
    var visible=Object.values(recent).filter(m=>!map[m.skillId]||!masteryCleared(map[m.skillId]));
    visible.sort((a,b)=>reviewTime(b.updatedAt)-reviewTime(a.updatedAt)||a.skillId.localeCompare(b.skillId));
    return {map:map,mistakes:visible.slice(0,30)};
  }

  function nextReviewTime(entry, missAt) {
    return Math.max(Date.now(), reviewTime(missAt)+1, entry.missAt+1, entry.clearedAt+1,
      (entry.answers[0]?.at || 0)+1);
  }

  function dismissMistake(skillId) {
    var old=state.mistakes.find(m=>m.skillId===skillId);
    if (!old) return;
    var before=mergeReviewEntry(state.reviewMastery[skillId],null,old.updatedAt);
    before.clearedAt=nextReviewTime(before,old.updatedAt);
    before.answers=[];
    state.reviewMastery[skillId]=before;
    state.mistakes=state.mistakes.filter(m=>m.skillId!==skillId);
  }

  function normalize(raw) {
    var base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    var merged = Object.assign(base, raw);
    merged.bestStreak = Math.max(Number(raw.bestStreak)||0, Number(raw.streak)||0);
    merged.completed = raw.completed && typeof raw.completed === 'object' ? raw.completed : {};
    // Older builds could overwrite stars when replaying a level at a lower score.
    // Repair them from the saved best result without granting new clears or XP.
    Object.keys(merged.completed).forEach(function (id) {
      var record = merged.completed[id];
      if (!record || typeof record !== 'object') return;
      var best = Number(record.bestAcc);
      if (record.perfect || Number.isFinite(best)) {
        record.stars = Math.max(Number(record.stars) || 0, record.perfect ? 3 : starsForScore(best));
      }
    });
    merged.badges = Array.isArray(raw.badges) ? raw.badges : [];
    var reviews=combineReviews(raw.reviewMastery,null,Array.isArray(raw.mistakes)?raw.mistakes:[]);
    merged.mistakes=reviews.mistakes;
    merged.reviewMastery=reviews.map;
    merged.settings = Object.assign(base.settings, raw.settings || {});
    merged.party = normalizeParty(raw.party);
    merged.outfit = normalizeOutfit(raw.outfit);
    merged.studyMembership = Study ? Study.merge(null, raw.studyMembership) : null;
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
  var corruptText = '';
  var corruptParked = true;
  var liveGuard = false;
  var futureGuard = false; // 存档版本高于本构建：只读不写，防止旧版 normalize 覆盖新格式
  var dirty = false;
  var flushQueued = false;
  var batchWrites = false;
  var warnedPersistFailure = false;
  var lastPersistError = null;
  var persistListeners = [];

  /* ====== schema 版本链：读取 → 比对 → 按版本迁移 → 保留 .bak 后落盘 ====== */

  // v1 reviewMastery entries only carried {missAt, clearedAt, answers}; the SM-2
  // scheduler added stage/dueAt. Rebuild them from the saved answer history so an
  // upgraded device resumes the real interval instead of restarting every skill.
  function migrateV1toV2(raw) {
    var marks = raw.reviewMastery;
    if (marks && typeof marks === 'object') {
      Object.keys(marks).forEach(function (key) {
        var entry = marks[key];
        if (!entry || typeof entry !== 'object') return;
        if (Number.isInteger(entry.stage) && reviewTime(entry.dueAt) > 0) return;
        var merged = mergeReviewEntry(entry, null);
        var stage = Math.min(REVIEW_INTERVAL_DAYS.length - 1, merged.answers.length);
        var anchor = merged.answers.length ? merged.answers[0].at : merged.missAt;
        merged.stage = stage;
        merged.dueAt = Math.max(reviewTime(entry.dueAt),
          anchor + REVIEW_INTERVAL_DAYS[stage] * 86400000);
        marks[key] = merged;
      });
    }
    raw.version = 2;
    return raw;
  }

  var MIGRATIONS = { 1: migrateV1toV2 };

  function migrate(raw) {
    var from = raw && Number.isInteger(raw.version) && raw.version > 0 ? raw.version : 1;
    var current = from;
    while (current < SCHEMA_VERSION) {
      var step = MIGRATIONS[current];
      if (!step) break;
      // Each step works on a clone so a step that throws halfway never leaves a
      // half-migrated object that would then be normalized and written back.
      try {
        var draft = JSON.parse(JSON.stringify(raw));
        raw = step(draft) || draft;
      } catch (e) {
        break;
      }
      current += 1;
    }
    // A save written by a newer build keeps its version so this build cannot
    // claim it already handled an unknown format.
    if (raw && typeof raw === 'object') {
      if (current === SCHEMA_VERSION) raw.version = SCHEMA_VERSION;
    }
    return { raw: raw, from: from, to: current, migrated: from < current };
  }

  function load() {
    var text = readKey(STORAGE_KEY);
    try {
      if (text) {
        var result = migrate(JSON.parse(text));
        if (result.from > SCHEMA_VERSION) futureGuard = true;
        state = normalize(result.raw);
        if (result.migrated) {
          preserveFirst(BACKUP_KEY, text);
          persistOrWarn();
        }
      } else {
        state = defaultState();
      }
    } catch (e) {
      // An interrupted write on Android WebView leaves unparsable text. Park it
      // before falling back, otherwise the next save() wipes the only copy.
      state = defaultState();
      if (text) {
        preserveFirst(CORRUPT_KEY, text);
        // The earliest copy is kept in CORRUPT_KEY; a newer, different crash goes
        // to an overwritable slot so neither copy is ever lost silently.
        if (readKey(CORRUPT_KEY) !== text) writeKey(CORRUPT_LATEST_KEY, text);
        corruptParked = readKey(CORRUPT_KEY) === text || readKey(CORRUPT_LATEST_KEY) === text;
        // Parking failed (usually storage full): the live key holds the only copy,
        // so refuse to overwrite it until the user imports, resets or dismisses.
        liveGuard = !corruptParked;
        corruptText = readKey(CORRUPT_KEY) || text;
      }
    }
    return state;
  }

  function notifyPersistFailure(info) {
    persistListeners.slice().forEach(function (fn) {
      try {
        fn(info);
      } catch (e) {}
    });
    try {
      if (typeof global.dispatchEvent !== 'function') return;
      var ev = null;
      if (typeof global.CustomEvent === 'function') {
        ev = new global.CustomEvent('wc-math-persist-error', { detail: info });
      } else if (typeof global.Event === 'function') {
        ev = new global.Event('wc-math-persist-error');
        try { ev.detail = info; } catch (e) {}
      }
      if (ev) global.dispatchEvent(ev);
    } catch (e) {}
  }

  function warnPersistFailure(code) {
    if (warnedPersistFailure && lastPersistError) return;
    warnedPersistFailure = true;
    if (code === 'future-version') {
      lastPersistError = {
        code: 'future-version',
        message: '存档来自更新版本，本机暂不写入',
        guide: '请更新应用后再继续，避免旧版覆盖新存档；本次进度仅保留在当前页面。'
      };
    } else {
      lastPersistError = {
        code: 'quota',
        message: STORAGE_FULL_MESSAGE,
        guide: STORAGE_FULL_GUIDE
      };
    }
    lastPersistError.text = lastPersistError.message + '，' + lastPersistError.guide;
    notifyPersistFailure(lastPersistError);
  }

  function writeNow() {
    if (futureGuard) {
      dirty = true;
      warnPersistFailure('future-version');
      return false;
    }
    if (liveGuard) {
      dirty = true;
      warnPersistFailure();
      return false;
    }
    var text;
    try {
      text = JSON.stringify(state);
    } catch (e) {
      dirty = true;
      warnPersistFailure();
      return false;
    }
    if (writeKey(STORAGE_KEY, text)) {
      dirty = false;
      warnedPersistFailure = false;
      lastPersistError = null;
      return true;
    }
    dirty = true;
    warnPersistFailure();
    return false;
  }

  function flush() {
    flushQueued = false;
    if (!dirty) return true;
    return writeNow();
  }

  function scheduleFlush() {
    try {
      if (typeof queueMicrotask === 'function') queueMicrotask(flush);
      else if (typeof Promise === 'function') Promise.resolve().then(flush);
      else if (typeof setTimeout === 'function') setTimeout(flush, 0);
      else flush();
    } catch (e) {
      flushQueued = false;
      flush();
    }
  }

  function save() {
    if (!batchWrites) return writeNow();
    dirty = true;
    if (!flushQueued) {
      flushQueued = true;
      scheduleFlush();
    }
    return true;
  }

  function persistOrWarn(immediate) {
    var queued = save();
    if (immediate && batchWrites) return flush();
    return queued;
  }

  function bindLifecycleFlush() {
    try {
      if (typeof global.addEventListener === 'function') {
        global.addEventListener('pagehide', function () { flush(); });
      }
    } catch (e) {}
    try {
      var doc = global.document;
      if (doc && typeof doc.addEventListener === 'function') {
        doc.addEventListener('visibilitychange', function () {
          if (doc.hidden || doc.visibilityState === 'hidden') flush();
        });
      }
    } catch (e) {}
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
    state.bestStreak = Math.max(state.bestStreak||0, state.streak);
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
      state.hearts = 5;
      if (diffDays(state.lastStudyDate, today) > 1) state.streak = 0;
      persistOrWarn();
    }
  }

  load();
  // 迁移必须在启动阶段同步落盘；之后同一事件循环内的保存合并到一次 microtask 写入。
  batchWrites = true;
  bindLifecycleFlush();

  global.MathStorage = {
    get: function () {
      ensureTodayDaily();
      return state;
    },
    save: save,
    schemaVersion: function () { return SCHEMA_VERSION; },
    corruptBackup: function () {
      if (!corruptText) corruptText = readKey(CORRUPT_KEY);
      return corruptText;
    },
    corruptParked: function () { return corruptParked; },
    futureVersionGuarded: function () { return futureGuard; },
    dismissCorruptBackup: function () {
      removeKey(CORRUPT_KEY);
      removeKey(CORRUPT_LATEST_KEY);
      corruptText = '';
      corruptParked = true;
      liveGuard = false;
      return true;
    },
    todayStr: todayStr,
    recordStudyAnswer: function (q, res, independent) {
      if (!Study || !q || !q.skillId) return;
      var m = state.studyMembership, old = Study.summary(m);
      var legacy = state.mistakes.find(function (entry) { return entry.skillId === q.skillId; });
      var d = legacy && Number.isFinite(legacy.updatedAt) ? new Date(legacy.updatedAt) : null;
      var prior = d && !isNaN(d.getTime()) ? d.getFullYear() + '-' +
        String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') : '';
      Study.record(m, {skill:q.skillId, correct:res, independent:independent,
        fingerprint:res && independent ? Study.fingerprint(q) : ''}, todayStr(), prior);
      var cur = Study.summary(m);
      if (cur.unlocked) m.unlocked = true;
      if (!res || independent) save();
      return {earned:cur.points-old.points, unlocked:!old.unlocked && cur.unlocked};
    },
    setStudyPlan: function (p) {
      if (!Study || !Study.summary(state.studyMembership).unlocked) return false;
      var m = state.studyMembership;
      var sameTopic = m.plan && m.plan.unit === p.unit && m.plan.level === p.level;
      var valid = Study.normalize({plan:Object.assign({},p,{at:Math.max(Date.now(), m.plan ? m.plan.at+1 : 1),
        since:sameTopic && m.plan.since ? m.plan.since : todayStr()})}).plan;
      if (!valid) return false;
      m.plan = valid;
      save();
      return true;
    },
    completePersonalStudy: function (key, challenge) {
      var m = state.studyMembership;
      if (key) m.done[key] = todayStr();
      if (challenge === 3 || challenge === 4) m.challenge = Math.max(m.challenge,challenge);
      save();
    },
    setSetting: function (key, val) {
      state.settings[key] = val;
      save();
    },
    loseHeart: function () {
      ensureTodayDaily();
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
      if (typeof skillId !== 'string' || !/^[A-Za-z0-9_.-]{1,96}$/.test(skillId)) return;
      var plain = global.MathEngine && global.MathEngine.mathPlainText;
      var cleanPrompt = (plain ? plain(promptText) : String(promptText || '').replace(/<[^>]+>/g, '')).slice(0, 80);
      var existing = null;
      for (var i = 0; i < state.mistakes.length; i++) {
        if (state.mistakes[i].skillId === skillId) {
          existing = state.mistakes[i];
          break;
        }
      }
      var mark=state.reviewMastery[skillId];
      var previous=mergeReviewEntry(mark,null,existing && existing.updatedAt);
      var missAt=nextReviewTime(previous,existing && existing.updatedAt);
      state.reviewMastery[skillId]={missAt:missAt,clearedAt:previous.clearedAt,stage:0,dueAt:missAt,answers:[]};
      if (existing) {
        existing.count = (existing.count || 1) + 1;
        existing.promptText = cleanPrompt;
        existing.tip = tip || existing.tip;
        existing.updatedAt = missAt;
        state.mistakes.splice(i, 1);
        state.mistakes.unshift(existing);
      } else {
        state.mistakes.unshift({
          id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          skillId: skillId,
          levelTitle: levelTitle,
          promptText: cleanPrompt,
          tip: tip || '',
          count: 1,
          updatedAt: missAt
        });
      }
      if (state.mistakes.length > 30) {
        state.mistakes = state.mistakes.slice(0, 30);
      }
      return { saved: save(), updated: Boolean(existing) };
    },
    reviewProgress: function (skillId) {
      return mergeReviewEntry(state.reviewMastery[skillId],null).answers.length;
    },
    reviewSchedule: function (skillId) {
      var entry = mergeReviewEntry(state.reviewMastery[skillId], null);
      var now = Date.now();
      var dueAt = entry.dueAt || entry.missAt || 0;
      var stage = entry.stage || 0;
      return {
        stage: stage,
        dueAt: dueAt,
        isDue: dueAt <= now,
        daysLeft: Math.max(0, Math.ceil((dueAt - now) / 86400000))
      };
    },
    reviewFingerprints: function(skillId) {
      return mergeReviewEntry(state.reviewMastery[skillId],null).answers.map(x=>x.id);
    },
    recordReviewCorrect: function (skillId, id) {
      if (typeof id!=='string'||!/^[a-z0-9]{1,12}$/.test(id)) return null;
      var row=state.mistakes.find(m=>m.skillId===skillId);
      if(!row)return null;
      var entry=mergeReviewEntry(state.reviewMastery[skillId],null,row.updatedAt);
      if(entry.answers.some(e=>e.id===id))return {count:entry.answers.length,cleared:false,fresh:false,stage:entry.stage,dueAt:entry.dueAt};
      var nowAt = nextReviewTime(entry,row.updatedAt);
      entry.answers.unshift({id:id, at:nowAt});
      entry.stage = Math.min(4, (entry.stage || 0) + 1);
      entry.dueAt = nowAt + REVIEW_INTERVAL_DAYS[entry.stage] * 86400000;
      state.reviewMastery[skillId]=entry;
      var cleared=masteryCleared(entry);
      if(cleared)state.mistakes=state.mistakes.filter(m=>m.skillId!==skillId);
      save();
      return {count:entry.answers.length,cleared:cleared,fresh:true,stage:entry.stage,dueAt:entry.dueAt};
    },
    resolveMistakeSkill: function (skillId) {
      dismissMistake(skillId);
      save();
    },
    clearAllMistakes: function () {
      state.mistakes.slice().forEach(m=>dismissMistake(m.skillId));
      save();
    },
    equipReward: function (slot, id) {
      if ((slot !== 'badge' && slot !== 'skin') || typeof id !== 'string') return false;
      if (id && (!global.MathRewards || !global.MathRewards.catalog(state, slot).some(function (item) {
        return item.id === id && item.unlocked;
      }))) return false;
      var previous = state.outfit[slot];
      if (previous.id === id) return true;
      state.outfit[slot] = { id:id, at:Math.max(Date.now(), previous.at + 1) };
      save();
      return true;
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
          ? '刷新满分皇冠奖励 (+15 点经验)'
          : '已通关复习奖励 (+5 点经验)，闯新关或练错题可获得更多经验';
      }

      state.xp += xpEarned;
      state.daily.xpToday += xpEarned;
      state.daily.levelsToday += 1;
      if (isPerfect) state.daily.perfectToday += 1;

      state.completed[levelId] = {
        stars: Math.max(starsForScore(accuracy), prev ? Number(prev.stars) || 0 : 0),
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
    completeReviewSession: function (accuracy) {
      ensureTodayDaily();
      touchStreak();
      var xpEarned = accuracy >= 80 ? 15 : 10;
      state.xp += xpEarned;
      state.daily.xpToday += xpEarned;
      state.daily.reviewsToday += 1;
      if (state.badges.indexOf('mistake_hunter') === -1) {
        state.badges.push('mistake_hunter');
      }
      save();
      return {
        xpEarned: xpEarned,
        xpNote: '认真复习错题，获得错题复习经验！',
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
      var parsed;
      try {
        parsed = JSON.parse(decodeURIComponent(escape(atob(trimmed.slice(4)))));
      } catch (e) {
        parsed = null;
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('存档码内容无法识别，请确认已复制完整');
      }
      // 存档码可能来自旧版设备，同样走版本链，避免只靠 normalize 兜底。
      var result = migrate(parsed);
      // Always snapshot the progress being replaced (not just the first time), so
      // importing the wrong code can be undone even long after a schema migration.
      var before = readKey(STORAGE_KEY);
      if (before) writeKey(PREIMPORT_KEY, before);
      liveGuard = false;
      futureGuard = false;
      state = normalize(result.raw);
      persistOrWarn(true);
      if (result.from > SCHEMA_VERSION) futureGuard = true;
      return state;
    },
    mergeFromCloud: function (rawRemote) {
      if (!rawRemote || typeof rawRemote !== 'object') return state;
      var remote = normalize(migrate(rawRemote).raw);
      var local = state;

      // XP 取更高值；连击取有效最新日期与更高连击
      local.bestStreak = Math.max(local.bestStreak||0,remote.bestStreak||0,local.streak||0,remote.streak||0);
      local.xp = Math.max(Number(local.xp) || 0, Number(remote.xp) || 0);
      if (Study) local.studyMembership = Study.merge(local.studyMembership,remote.studyMembership);
      if (remote.lastStudyDate && (!local.lastStudyDate || remote.lastStudyDate > local.lastStudyDate)) {
        local.lastStudyDate = remote.lastStudyDate;
        local.streak = Math.max(Number(local.streak) || 0, Number(remote.streak) || 0);
      } else if (remote.lastStudyDate === local.lastStudyDate) {
        local.streak = Math.max(Number(local.streak) || 0, Number(remote.streak) || 0);
      }

      // 合并已通关关卡（保留最高星级、最高正确率、满分记录）
      Object.keys(remote.completed || {}).forEach(function (lid) {
        var r = remote.completed[lid];
        var l = local.completed[lid];
        if (!l) {
          local.completed[lid] = r;
        } else {
          local.completed[lid] = {
            stars: Math.max(Number(l.stars) || 0, Number(r.stars) || 0),
            perfect: Boolean(l.perfect || r.perfect),
            plays: Math.max(Number(l.plays) || 0, Number(r.plays) || 0),
            bestAcc: Math.max(Number(l.bestAcc) || 0, Number(r.bestAcc) || 0),
            lastAt: Math.max(Number(l.lastAt) || 0, Number(r.lastAt) || 0)
          };
        }
      });

      // 合并徽章（去重并集）
      (remote.badges || []).forEach(function (b) {
        if (local.badges.indexOf(b) === -1) local.badges.push(b);
      });

      // A legacy save has no outfit preference, not an explicit reset.
      ['badge', 'skin'].forEach(function (slot) {
        var r = remote.outfit[slot], l = local.outfit[slot];
        if (r.at > l.at || (r.at === l.at && r.id > l.id)) local.outfit[slot] = r;
      });

      // 保留巩固证据，防止旧设备把已掌握的错题加回来。
      var reviews=combineReviews(local.reviewMastery,remote.reviewMastery,local.mistakes.concat(remote.mistakes));
      local.reviewMastery=reviews.map;
      local.mistakes=reviews.mistakes;

      // 今日统计若同天取较大值
      if (remote.daily && local.daily && remote.daily.date === local.daily.date) {
        local.daily.xpToday = Math.max(local.daily.xpToday || 0, remote.daily.xpToday || 0);
        local.daily.levelsToday = Math.max(local.daily.levelsToday || 0, remote.daily.levelsToday || 0);
        local.daily.perfectToday = Math.max(local.daily.perfectToday || 0, remote.daily.perfectToday || 0);
        local.daily.reviewsToday = Math.max(local.daily.reviewsToday || 0, remote.daily.reviewsToday || 0);
      }

      // 合并数学派对存档（皮肤解锁、星星糖、幽灵记录）
      local.party = normalizeParty(local.party);
      if (remote.party) {
        var rp = normalizeParty(remote.party);
        rp.hiddenUnlocked.forEach(function (cid) {
          if (local.party.hiddenUnlocked.indexOf(cid) === -1) local.party.hiddenUnlocked.push(cid);
        });
        local.party.candyStars = Math.max(local.party.candyStars, rp.candyStars);
        local.party.candyPending = Math.max(local.party.candyPending, rp.candyPending);
        Object.keys(rp.trials).forEach(function (cid) {
          local.party.trials[cid] = Math.max(Number(local.party.trials[cid]) || 0, Number(rp.trials[cid]) || 0);
        });
        var seenGhosts = {};
        local.party.ghosts.forEach(function (g) { if (g && g.ghostId) seenGhosts[g.ghostId] = true; });
        rp.ghosts.forEach(function (g) {
          if (g && g.ghostId && !seenGhosts[g.ghostId] && local.party.ghosts.length < 20) {
            seenGhosts[g.ghostId] = true;
            local.party.ghosts.push(g);
          }
        });
      }

      persistOrWarn(true);
      return state;
    },
    getParty: function () {
      ensureTodayDaily();
      state.party = normalizeParty(state.party);
      return state.party;
    },
    setPartyCostume: function (costumeId) {
      state.party = normalizeParty(state.party);
      state.party.costumeId = String(costumeId || 'S0');
      save();
      return state.party.costumeId;
    },
    saveLocalGhost: function (ghost) {
      if (!ghost || !ghost.ghostId) return;
      state.party = normalizeParty(state.party);
      state.party.ghosts = state.party.ghosts.filter(function (g) { return g.ghostId !== ghost.ghostId; });
      state.party.ghosts.unshift(ghost);
      if (state.party.ghosts.length > 20) state.party.ghosts = state.party.ghosts.slice(0, 20);
      save();
    },
    recordPartyResult: function (opts) {
      opts = opts || {};
      ensureTodayDaily();
      state.party = normalizeParty(state.party);
      var mode = opts.mode || 'ai'; // 'pvp1v1' | 'pvp2v2' | 'ai' | 'ghost'
      var result = opts.result || 'lose'; // 'win' | 'lose' | 'draw' | 'abort'
      var correctCount = Number(opts.correctCount) || 0;
      var totalQuestions = Number(opts.totalQuestions) || 8;
      var suspicious = Boolean(opts.suspicious);
      var isOwnGhost = Boolean(opts.isOwnGhost);
      var isPvp = mode === 'pvp1v1' || mode === 'pvp2v2';

      touchStreak();
      var xpTable = {
        pvp_win: { xp: 15, cap: 2 },
        pvp_lose: { xp: 3, cap: 5 },
        pvp_draw: { xp: 2, cap: 5 },
        ai_win: { xp: 5, cap: 2 },
        ai_lose: { xp: 1, cap: 5 },
        ghost_win: { xp: 5, cap: 2 }
      };

      var bucket = '';
      if (!suspicious && result !== 'abort') {
        if (isPvp) {
          bucket = result === 'win' ? 'pvp_win' : (result === 'draw' ? 'pvp_draw' : 'pvp_lose');
        } else if (mode === 'ai') {
          if (result === 'win') bucket = 'ai_win';
          else if (result === 'lose') bucket = 'ai_lose';
        } else if (mode === 'ghost' && result === 'win' && !isOwnGhost) {
          bucket = 'ghost_win';
        }
      }

      var xpEarned = 0;
      if (bucket && xpTable[bucket]) {
        var rule = xpTable[bucket];
        var usedCount = Number(state.party.xpCounts[bucket]) || 0;
        var remainDaily = Math.max(0, 30 - state.party.xpToday);
        if (usedCount < rule.cap && remainDaily > 0) {
          xpEarned = Math.min(rule.xp, remainDaily);
          state.party.xpCounts[bucket] = usedCount + 1;
          state.party.xpToday += xpEarned;
          state.xp += xpEarned;
          state.daily.xpToday += xpEarned;
        }
      }

      var candyEarned = 0;
      if (!suspicious && result === 'win' && (isPvp || mode === 'ai')) {
        if (state.party.candyWinsToday < 3) {
          state.party.candyWinsToday += 1;
          state.party.candyPending += 1;
          candyEarned = 1;
        }
      }

      var unlockedHidden = false;
      if (!suspicious && result === 'win' && correctCount >= totalQuestions && totalQuestions >= 8) {
        if (state.party.hiddenUnlocked.indexOf('S7') === -1) {
          state.party.hiddenUnlocked.push('S7');
          unlockedHidden = true;
        }
      }

      save();
      return {
        xpEarned: xpEarned,
        candyEarned: candyEarned,
        candyPending: state.party.candyPending,
        unlockedHidden: unlockedHidden,
        partyXpToday: state.party.xpToday
      };
    },
    openCandyBox: function (lockedCostumeIds) {
      state.party = normalizeParty(state.party);
      if (state.party.candyPending <= 0) return null;
      state.party.candyPending -= 1;
      var roll = Math.random();
      var candidates = Array.isArray(lockedCostumeIds) ? lockedCostumeIds : [];
      if (roll < 0.2 && candidates.length > 0) {
        var picked = candidates[Math.floor(Math.random() * candidates.length)];
        var until = Date.now() + 24 * 3600 * 1000;
        state.party.trials[picked] = until;
        save();
        return { kind: 'trial', costumeId: picked, expiresAt: until };
      }
      var stars = 1 + Math.floor(Math.random() * 3);
      state.party.candyStars += stars;
      save();
      return { kind: 'stars', stars: stars, totalStars: state.party.candyStars };
    },
    flush: flush,
    persistWarning: function () { return lastPersistError; },
    onPersistError: function (fn) {
      if (typeof fn !== 'function') return function () {};
      persistListeners.push(fn);
      if (lastPersistError) {
        try { fn(lastPersistError); } catch (e) {}
      }
      return function () {
        var idx = persistListeners.indexOf(fn);
        if (idx !== -1) persistListeners.splice(idx, 1);
      };
    },
    reset: function () {
      liveGuard = false;
      futureGuard = false;
      state = defaultState();
      persistOrWarn(true);
      return state;
    }
  };
})(window);
