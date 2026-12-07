/* 世界一隅：听读联动（/read/ 一键播本篇 + /audiobook/?autoplay=1）与增量进度读写辅助 */
(function (global) {
  'use strict';
  if (global.__wcReaderSyncInit) return;
  global.__wcReaderSyncInit = true;

  var AUDIO_KEY = 'wc.audio.progress.v2';
  var READ_BOOKS = ['neixin', 'happiness', 'xiangjian', 'xinqian', 'civilization'];

  function readJson(k, fallback) {
    try {
      var raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) { return fallback; }
  }

  function writeJson(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
  }

  function collectExtras() {
    var audio = readJson(AUDIO_KEY, {});
    var read = {};
    READ_BOOKS.forEach(function (id) {
      var pos = parseInt(localStorage.getItem('readbk:' + id + ':pos') || '0', 10);
      if (pos > 0) read[id] = pos;
    });
    return { audio_progress: audio, read_positions: read };
  }

  function mergeExtras(remote) {
    if (!remote || typeof remote !== 'object') return;
    if (remote.audio_progress && typeof remote.audio_progress === 'object') {
      var localAudio = readJson(AUDIO_KEY, {});
      var audioChanged = false;
      Object.keys(remote.audio_progress).forEach(function (bookId) {
        var r = remote.audio_progress[bookId];
        var l = localAudio[bookId];
        if (!r || typeof r !== 'object') return;
        var rt = Number(r.updatedAt) || 0;
        var lt = l ? (Number(l.updatedAt) || 0) : 0;
        if (!l || rt > lt || (!rt && !lt && (Number(r.idx) || 0) > (Number(l.idx) || 0))) {
          localAudio[bookId] = r;
          audioChanged = true;
        }
      });
      if (audioChanged) writeJson(AUDIO_KEY, localAudio);
    }
    if (remote.read_positions && typeof remote.read_positions === 'object') {
      READ_BOOKS.forEach(function (id) {
        var rPos = Number(remote.read_positions[id]);
        if (!Number.isFinite(rPos) || rPos <= 0) return;
        var lPos = parseInt(localStorage.getItem('readbk:' + id + ':pos') || '0', 10);
        if (lPos === 0) {
          try { localStorage.setItem('readbk:' + id + ':pos', String(Math.round(rPos))); } catch (_) {}
        }
      });
    }
  }

  function injectReaderAudioLink() {
    if (!/^\/read\//i.test(location.pathname)) return;
    var back = document.querySelector('.topbar a.tb-back[href*="/audiobook/"]');
    if (!back || document.getElementById('wc-read-listen-btn')) return;
    var href = back.getAttribute('href') || '/audiobook/';
    var hashIdx = href.indexOf('#');
    var target = hashIdx >= 0 ? href.slice(0, hashIdx) + '?autoplay=1' + href.slice(hashIdx) : href + '?autoplay=1';
    var btn = document.createElement('a');
    btn.id = 'wc-read-listen-btn';
    btn.className = 'tb-btn';
    btn.href = target;
    btn.textContent = '🎧 播本篇';
    btn.style.marginLeft = '4px';
    back.after(btn);
  }

  function checkAutoplayOnAudiobook() {
    if (!/^\/audiobook\/?$/i.test(location.pathname)) return;
    var p = new URLSearchParams(location.search);
    if (p.get('autoplay') !== '1' || !location.hash) return;
    var card = document.querySelector(location.hash);
    if (!card) return;
    var playBtn = card.querySelector('.bp-play, [data-action="play"]');
    if (playBtn) {
      setTimeout(function () { playBtn.click(); }, 350);
    }
  }

  global.WorldCornerReaderSync = {
    collectExtras: collectExtras,
    mergeExtras: mergeExtras
  };

  function ensureOfflinePageCached() {
    if (!/^https?:$/.test(location.protocol)) return;
    if (!/^\/(?:read|posts|inner|audiobook|collections|pitfalls|en\/posts)\//i.test(location.pathname)) return;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
      navigator.serviceWorker.ready.then(function (reg) {
        if (reg && reg.active) {
          reg.active.postMessage({ type: 'CACHE_PAGE', url: location.href });
        }
      }).catch(function () {});
    }
    if ('caches' in global) {
      caches.open('wc-site-offline-v20261207').then(function (cache) {
        return cache.match(location.pathname).then(function (hit) {
          return hit || cache.add(location.pathname);
        });
      }).catch(function () {});
    }
  }

  function boot() {
    injectReaderAudioLink();
    checkAutoplayOnAudiobook();
    ensureOfflinePageCached();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})(window);
