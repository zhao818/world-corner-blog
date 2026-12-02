/* 数学派对：20 句原创元气中文配音播放器（优先级打断 + 冷却防抖 + 字幕气泡） */
(function (root) {
  'use strict';

  var PRIORITY = {
    podium: 5,
    team: 4,
    overtake: 3,
    combo: 2,
    error: 1,
    start: 0
  };

  var LINES = {
    'VO-K01': { cat: 'start', file: 'vo_k01.mp3', plain: '预备——数学蛋，冲呀！' },
    'VO-K02': { cat: 'start', file: 'vo_k02.mp3', plain: '对手就位，比比谁快！' },
    'VO-K03': { cat: 'start', file: 'vo_k03.mp3', plain: '幽灵蛋出发，追上它！' },
    'VO-C01': { cat: 'combo', file: 'vo_c01.mp3', plain: '手感来了，继续冲！' },
    'VO-C02': { cat: 'combo', file: 'vo_c02.mp3', plain: '三连击，滚滚向前！' },
    'VO-C03': { cat: 'combo', file: 'vo_c03.mp3', plain: '五连击，势不可挡！' },
    'VO-C04': { cat: 'combo', file: 'vo_c04.mp3', plain: '算得又快，冲得更远！' },
    'VO-O01': { cat: 'overtake', file: 'vo_o01.mp3', plain: '反超成功，冲上第一！' },
    'VO-O02': { cat: 'overtake', file: 'vo_o02.mp3', plain: '被超啦，快追回来！' },
    'VO-O03': { cat: 'overtake', file: 'vo_o03.mp3', plain: '终点就在眼前！' },
    'VO-E01': { cat: 'error', file: 'vo_e01.mp3', plain: '没关系，下一题稳住！' },
    'VO-E02': { cat: 'error', file: 'vo_e02.mp3', plain: '连击断了，马上接上！' },
    'VO-E03': { cat: 'error', file: 'vo_e03.mp3', plain: '别着急，一题一题追！' },
    'VO-E04': { cat: 'error', file: 'vo_e04.mp3', plain: '还有机会，稳稳算对！' },
    'VO-T01': { cat: 'team', file: 'vo_t01.mp3', plain: '团队狂飙，全队加速！' },
    'VO-T02': { cat: 'team', file: 'vo_t02.mp3', plain: '队友得分，跟上节奏！' },
    'VO-T03': { cat: 'team', file: 'vo_t03.mp3', plain: '队友兜底，稳住阵脚！' },
    'VO-W01': { cat: 'podium', file: 'vo_w01.mp3', plain: '我们赢啦，冲线第一！' },
    'VO-W02': { cat: 'podium', file: 'vo_w02.mp3', plain: '配合满分，团队夺冠！' },
    'VO-L01': { cat: 'podium', file: 'vo_l01.mp3', plain: '就差一点，再来一局！' }
  };

  var enabled = true;
  var audioMap = {};
  var currentAudio = null;
  var currentCat = null;
  var currentPlaying = false;
  var lastLineAt = {};
  var lastCatAt = {};
  var subtitleHandler = null;
  var unlocked = false;

  function baseUrl() {
    return 'audio/vo/';
  }

  function getAudio(id) {
    if (typeof Audio === 'undefined') return null;
    if (!audioMap[id] && LINES[id]) {
      var a = new Audio(baseUrl() + LINES[id].file);
      a.preload = 'auto';
      audioMap[id] = a;
    }
    return audioMap[id] || null;
  }

  function preload() {
    if (typeof Audio === 'undefined') return;
    Object.keys(LINES).forEach(function (id) {
      getAudio(id);
    });
  }

  function unlock() {
    if (unlocked || typeof Audio === 'undefined') return;
    unlocked = true;
    try {
      var a = getAudio('VO-K01');
      if (a) {
        a.muted = true;
        var p = a.play();
        if (p && typeof p.then === 'function') {
          p.then(function () {
            a.pause();
            a.currentTime = 0;
            a.muted = false;
          }).catch(function () {
            a.muted = false;
          });
        } else {
          a.muted = false;
        }
      }
    } catch (_) {}
  }

  function stopCurrent() {
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (_) {}
    }
    currentAudio = null;
    currentCat = null;
    currentPlaying = false;
  }

  function play(id, opts) {
    opts = opts || {};
    var line = LINES[id];
    if (!line) return false;

    var now = Date.now();
    var pNew = PRIORITY[line.cat] || 0;
    var pCur = currentCat ? (PRIORITY[currentCat] || 0) : -1;

    if (!opts.force) {
      if (lastLineAt[id] && (now - lastLineAt[id]) < 20000) return false;
      if (lastCatAt[line.cat] && (now - lastCatAt[line.cat]) < 6000) return false;
      if (currentPlaying && pNew <= pCur) return false;
    }

    lastLineAt[id] = now;
    lastCatAt[line.cat] = now;

    if (typeof subtitleHandler === 'function') {
      subtitleHandler(line.plain, id);
    }

    if (!enabled) return true;
    var a = getAudio(id);
    if (!a) return true;

    stopCurrent();
    currentAudio = a;
    currentCat = line.cat;
    currentPlaying = true;
    a.muted = false;
    try {
      a.currentTime = 0;
    } catch (_) {}
    a.onended = function () {
      if (currentAudio === a) {
        currentPlaying = false;
        currentCat = null;
      }
    };
    a.onerror = function () {
      if (currentAudio === a) {
        currentPlaying = false;
        currentCat = null;
      }
    };
    var pr = a.play();
    if (pr && typeof pr.catch === 'function') {
      pr.catch(function () {
        if (currentAudio === a) {
          currentPlaying = false;
          currentCat = null;
        }
      });
    }
    return true;
  }

  root.MathPartyVO = {
    LINES: LINES,
    setEnabled: function (val) {
      enabled = !!val;
      if (!enabled) stopCurrent();
    },
    setSubtitleHandler: function (fn) {
      subtitleHandler = fn;
    },
    preload: preload,
    unlock: unlock,
    stop: stopCurrent,
    resetCooldowns: function () {
      lastLineAt = {};
      lastCatAt = {};
    },
    play: play
  };
})(typeof window !== 'undefined' ? window : globalThis);
