/* Web Audio API 零体积合成音效（多邻国风清脆反馈） */
(function (global) {
  'use strict';

  var ctx = null;
  var enabled = true;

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

  global.MathSound = {
    setEnabled: function (val) {
      enabled = !!val;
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
    complete: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        playTone(notes[i], 0.22, 'triangle', 0.15, i * 0.09);
      }
    }
  };
})(window);
