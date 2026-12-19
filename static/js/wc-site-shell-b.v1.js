
(function () {
  var syncVer = null;
  var lastSnap = '';

  function readLocalSnapshot() {
    var audio = null;
    var read = null;
    try { audio = JSON.parse(localStorage.getItem('zen_last_audio') || 'null'); } catch (_) {}
    try { read = JSON.parse(localStorage.getItem('zen_last_read') || 'null'); } catch (_) {}
    var extras = (window.WorldCornerReaderSync && typeof window.WorldCornerReaderSync.collectExtras === 'function')
      ? window.WorldCornerReaderSync.collectExtras() : { audio_progress: {}, read_positions: {} };
    var hasAudioProg = extras.audio_progress && Object.keys(extras.audio_progress).length > 0;
    var hasReadPos = extras.read_positions && Object.keys(extras.read_positions).length > 0;
    if (!audio && !read && !hasAudioProg && !hasReadPos) return null;
    return {
      zen_last_audio: audio,
      zen_last_read: read,
      audio_progress: extras.audio_progress,
      read_positions: extras.read_positions,
      updatedAt: Date.now()
    };
  }

  function applyRemoteSnapshot(remote) {
    if (!remote || typeof remote !== 'object') return;
    try {
      if (remote.zen_last_audio && !localStorage.getItem('zen_last_audio')) {
        localStorage.setItem('zen_last_audio', JSON.stringify(remote.zen_last_audio));
      }
      if (remote.zen_last_read && !localStorage.getItem('zen_last_read')) {
        localStorage.setItem('zen_last_read', JSON.stringify(remote.zen_last_read));
      }
      if (window.WorldCornerReaderSync && typeof window.WorldCornerReaderSync.mergeExtras === 'function') {
        window.WorldCornerReaderSync.mergeExtras(remote);
      }
    } catch (_) {}
  }

  async function pullAndPushWorldCorner() {
    var Auth = window.WorldCornerAuth;
    if (!Auth || !Auth.getCurrentUser()) return;
    try {
      var pulled = await Auth.pullSync('worldcorner');
      if (pulled && pulled.state) applyRemoteSnapshot(pulled.state);
      syncVer = pulled && typeof pulled.version === 'number' ? pulled.version : 0;
      var local = readLocalSnapshot();
      if (local) {
        var serialized = JSON.stringify(local);
        if (serialized !== lastSnap) {
          var res = await Auth.pushSync('worldcorner', local, syncVer);
          if (res && typeof res.version === 'number') syncVer = res.version;
          lastSnap = serialized;
        }
      }
    } catch (_) {}
  }

  function refreshAccountPill() {
    var btn = document.getElementById('zen-account-pill');
    var lbl = document.getElementById('zen-account-label');
    var Auth = window.WorldCornerAuth;
    if (!btn || !lbl || !Auth) return;
    var u = Auth.getCurrentUser();
    var isEn = (document.documentElement.getAttribute('lang') || '').slice(0, 2) === 'en';
    if (u && u.email) {
      var shortMail = u.email.length > 20 ? (u.email.slice(0, 17) + '…') : u.email;
      lbl.textContent = shortMail + (isEn ? ' · Sign out' : ' · 退出');
    } else {
      lbl.textContent = isEn ? 'Email Sync' : '登录云同步';
    }
  }

  function initSsoBridge() {
    var Auth = window.WorldCornerAuth;
    if (!Auth) return;
    var pill = document.getElementById('zen-account-pill');
    if (pill && !pill.dataset.bound) {
      pill.dataset.bound = '1';
      pill.addEventListener('click', function () {
        var u = Auth.getCurrentUser();
        if (u && u.email) {
          if (window.confirm('当前已登录：' + u.email + '\n是否退出统一账号？')) {
            Auth.logout().then(refreshAccountPill);
          }
        } else {
          Auth.openModal({
            app: 'worldcorner',
            title: '世界一隅 · 邮箱云同步',
            subtitle: '一次登录，全站听书断点、阅读记录与数学冒险进度互通',
            onSuccess: function () {
              refreshAccountPill();
              pullAndPushWorldCorner();
            }
          });
        }
      });
    }
    window.addEventListener('wc-auth-change', refreshAccountPill);
    Auth.getSession().then(function (u) {
      refreshAccountPill();
      if (u) pullAndPushWorldCorner();
    });
    function flushLocalSync() {
      if (!Auth.getCurrentUser()) return;
      var local = readLocalSnapshot();
      if (!local) return;
      var serialized = JSON.stringify(local);
      if (serialized === lastSnap) return;
      lastSnap = serialized;
      Auth.pushSync('worldcorner', local, syncVer).then(function (r) {
        if (r && r.version) syncVer = r.version;
      }).catch(function () {});
    }
    window.addEventListener('pagehide', flushLocalSync);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) flushLocalSync();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSsoBridge, { once: true });
  } else {
    initSsoBridge();
  }
})();
