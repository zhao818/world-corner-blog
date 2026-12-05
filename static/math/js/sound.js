/* Web Audio API 零体积合成音效（多邻国风清脆反馈 + 数学派对 Q 弹音效） */
(function (global) {
  'use strict';

  var ctx = null;
  var enabled = true;

  // Warm and brief; increasing reward levels change the melody, not the loudness.
  // Each tuple is pitch, seconds from start, and decay length.
  var campaignCues = {
    clear: [[523.25,0,0.10],[659.25,0.08,0.16]],
    badge: [[587.33,0,0.13],[739.99,0.085,0.14],[880,0.175,0.23]],
    skin: [[392,0,0.17],[523.25,0.10,0.16],[659.25,0.20,0.18],[783.99,0.30,0.18],[1046.5,0.40,0.25]]
  };

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, delay) {
    var c = ensureCtx();
    if (!c) return;
    var now = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSweep(freqStart, freqEnd, duration, type, volume, delay) {
    var c = ensureCtx();
    if (!c) return;
    var now = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  global.MathSound = {
    setEnabled: function (val) {
      enabled = !!val;
    },
    unlock: function () {
      ensureCtx();
    },
    tap: function () {
      playTone(540, 0.045, 'triangle', 0.07, 0);
    },
    correct: function (combo) {
      var boost = Math.min((combo || 1) - 1, 5) * 35;
      playTone(523.25 + boost, 0.11, 'sine', 0.14, 0);
      playTone(659.25 + boost, 0.16, 'sine', 0.15, 0.08);
    },
    wrong: function () {
      playTone(260, 0.12, 'sawtooth', 0.08, 0);
      playTone(205, 0.18, 'sawtooth', 0.08, 0.1);
    },
    campaignComplete: function (kind) {
      var motif = Object.prototype.hasOwnProperty.call(campaignCues, kind)
        ? campaignCues[kind] : campaignCues.clear;
      motif.forEach(function (note) {
        playTone(note[0], note[2], 'sine', 0.10, note[1]);
      });
    },
    complete: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        playTone(notes[i], 0.22, 'triangle', 0.15, i * 0.09);
      }
    },
    /* ====== 数学派对 Q 弹专属音效 ====== */
    boing: function () {
      playSweep(320, 620, 0.11, 'sine', 0.13, 0);
      playSweep(620, 440, 0.09, 'sine', 0.08, 0.09);
    },
    dash: function (combo) {
      var boost = Math.min((combo || 1) - 1, 5) * 30;
      playSweep(420 + boost, 880 + boost, 0.14, 'triangle', 0.14, 0);
      playTone(1046.5 + boost, 0.12, 'sine', 0.1, 0.09);
    },
    roll: function () {
      playSweep(360, 1120, 0.22, 'triangle', 0.15, 0);
      playTone(783.99, 0.12, 'sine', 0.13, 0.14);
      playTone(1046.5, 0.16, 'sine', 0.14, 0.22);
      playTone(1318.5, 0.2, 'triangle', 0.14, 0.30);
    },
    stun: function () {
      playSweep(360, 150, 0.18, 'sawtooth', 0.08, 0);
      playSweep(240, 130, 0.16, 'triangle', 0.08, 0.14);
    },
    overtake: function (isAhead) {
      if (isAhead) {
        playSweep(523.25, 1046.5, 0.18, 'triangle', 0.15, 0);
        playTone(1318.5, 0.18, 'sine', 0.13, 0.14);
      } else {
        playSweep(480, 290, 0.18, 'sine', 0.11, 0);
      }
    },
    countdown: function (n) {
      if (n <= 0) {
        playTone(1046.5, 0.24, 'triangle', 0.16, 0);
      } else {
        playTone(587.33, 0.12, 'sine', 0.12, 0);
      }
    },
    podium: function (won) {
      var notes = won ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [440, 392, 440, 523.25];
      for (var i = 0; i < notes.length; i++) {
        playTone(notes[i], 0.2, 'triangle', 0.14, i * 0.09);
      }
    },
    candyPop: function () {
      playSweep(420, 960, 0.12, 'sine', 0.13, 0);
      playTone(1174.66, 0.16, 'triangle', 0.14, 0.1);
      playTone(1567.98, 0.18, 'sine', 0.12, 0.19);
    }
  };
})(window);
