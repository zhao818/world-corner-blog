(function () {
  if (window.__mathAppUpdateReady) return;
  window.__mathAppUpdateReady = true;

  var VERSION_URL = 'https://worldcorner.xyz/downloads/apps/version.json';
  var APPS_BASE_URL = 'https://worldcorner.xyz/downloads/apps/';
  var EXTERNAL_APPS_BASE_URL = 'https://zhao818.github.io/world-corner-blog/downloads/apps/';
  // No hardcoded fallback release: after a failed check, showing a stale version
  // misleads users. Fail honestly instead and let them retry the check.
  var state = { checked: false, current: null, latest: null, hasUpdate: false };


  var nativeStage = 'idle';
  var pendingRequest = null;
  var requestId = 0;
  var pollTimer = 0;
  var autoInstall = false;

  function nativeUpdater() {
    var bridge = window.WorldCornerMathUpdater;
    return bridge && typeof bridge.postMessage === 'function' ? bridge : null;
  }

  function safeToApply() {
    if (document.hidden) return false;
    var play = document.getElementById('play-overlay');
    var complete = document.getElementById('stage-complete');
    var party = document.getElementById('party-overlay');
    var room = new URLSearchParams(location.search).has('ghost');
    return (!play || play.hidden || (complete && !complete.hidden)) && (!party || party.hidden) && !room;
  }

  function showStatus(message, color) {
    var status = document.getElementById('math-app-update-status');
    if (status) { status.style.color = color || '#475569'; status.textContent = message; }
  }

  function command(name, code) {
    var bridge = nativeUpdater();
    if (!bridge || pendingRequest) return;
    var id = String(++requestId);
    pendingRequest = setTimeout(function () {
      pendingRequest = null;
      autoInstall = false;
      nativeStage = 'error';
      renderUI(false);
      showStatus('未能连接应用更新，请重试。', '#b45309');
    }, 5000);
    bridge.onmessage = function (event) {
      var reply;
      try { reply = JSON.parse(event.data); } catch (_) { return; }
      if (!pendingRequest || reply.id !== id) return;
      clearTimeout(pendingRequest);
      pendingRequest = null;
      nativeStage = reply.stage;
      renderUI(false);
      var messages = {
        downloading: '正在应用内下载并校验安装包…',
        ready: '新版已准备好，可以覆盖安装。',
        installing: '安装请求已提交。更新完成后请重新打开应用。',
        permission: '系统需要授权。授权后回到这里点「继续安装」。',
        confirm: '这台设备需要系统确认，请点「确认安装」。',
        cancelled: '安装已取消，你可以继续使用或重试。',
        error: '这次没有装上新版，可以重试。原有数据不受影响。',
        success: '更新完成，请重新打开应用。'
      };
      if (messages[nativeStage]) showStatus(messages[nativeStage]);
      clearTimeout(pollTimer);
      var modal = document.getElementById('math-app-update-modal-bg');
      var open = modal && modal.classList.contains('open');
      if (nativeStage === 'ready' && autoInstall && open && safeToApply()) {
        autoInstall = false;
        command('install');
      } else if (open && (nativeStage === 'downloading' || nativeStage === 'installing')) {
        pollTimer = setTimeout(function () { command('status'); }, 850);
      }
    };
    try { bridge.postMessage(JSON.stringify({ id: id, command: name, versionCode: code })); }
    catch (_) { clearTimeout(pendingRequest); pendingRequest = null; autoInstall = false; showStatus('无法打开应用内更新，请重试。', '#b45309'); }
  }

  async function checkWebUpdate(button) {
    if (!safeToApply()) { showStatus('本局结束后再更新，不会打断答题。'); return; }
    button.disabled = true;
    showStatus('正在检查网页内容版本…');
    try {
      var url = new URL('/math/', location.origin);
      url.searchParams.set('web-check', Date.now());
      var response = await fetch(url.href, { cache: 'no-store' });
      if (!response.ok) throw new Error('web check failed');
      var fresh = new DOMParser().parseFromString(await response.text(), 'text/html');
      var selector = 'script[src*="js/app.js?v="]';
      var current = document.querySelector(selector);
      var latest = fresh.querySelector(selector);
      if (!current || !latest) throw new Error('missing release script');
      // Compare ordered script URLs so a party-only or curriculum-only hotfix is visible too.
      var fingerprint = function (doc) { return Array.from(doc.querySelectorAll('script[src]'))
        .map(function (s) { return s.getAttribute('src'); }).join('|'); };
      if (fingerprint(document) === fingerprint(fresh)) { showStatus('网页内容已是最新版。', '#15803d'); return; }
      if (!safeToApply()) { showStatus('有新版网页内容，答题结束后再更新。'); return; }
      var next = new URL(location.href);
      next.searchParams.set('web-update', Date.now());
      location.replace(next.href);
    } catch (_) {
      showStatus('暂时无法检查网页内容，请稍后重试。', '#b45309');
    } finally { button.disabled = false; }
  }
  function isNativeShell() {
    var capacitor = window.Capacitor;
    return Boolean(window.WorldCornerNativeSso || (capacitor && capacitor.isNativePlatform && capacitor.isNativePlatform()));
  }

  function getDownloadsBaseUrl() {
    // The Android shell opens other hosts in the system browser. GitHub Pages then redirects to the same release on the custom domain.
    return isNativeShell() ? EXTERNAL_APPS_BASE_URL : APPS_BASE_URL;
  }

  function getApkUrl(latest) {
    if (!latest || !latest.fileName) return '';
    return getDownloadsBaseUrl() + encodeURIComponent(latest.fileName);
  }

  async function getInstalledMathAppInfo() {
    try {
      var appPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
      if (appPlugin && typeof appPlugin.getInfo === 'function') {
        var info = await appPlugin.getInfo();
        var idOk = !info || !info.id || String(info.id) === 'xyz.worldcorner.math';
        var code = Number(info && info.build) || 0;
        if (info && idOk && info.version && code > 0) {
          return { versionName: String(info.version), versionCode: code };
        }
      }
    } catch (_) {}
    try {
      var nativeBridge = window.WorldCornerNativeSso;
      if (nativeBridge && typeof nativeBridge.getAppInfo === 'function') {
        var raw = nativeBridge.getAppInfo();
        var parsed = raw ? JSON.parse(raw) : null;
        var nCode = Number(parsed && parsed.versionCode) || 0;
        if (parsed && String(parsed.appId || '') === 'xyz.worldcorner.math' && parsed.versionName && nCode > 0) {
          return { versionName: String(parsed.versionName), versionCode: nCode };
        }
      }
    } catch (_) {}
    return null;
  }

  function injectStyles() {
    if (document.getElementById('math-app-update-style')) return;
    var style = document.createElement('style');
    style.id = 'math-app-update-style';
    style.textContent = [
      '#math-app-update-btn{display:inline-flex;align-items:center;justify-content:center;gap:3px;height:30px;padding:0 8px;border-radius:999px;border:1.5px solid #dbe4f0;background:#fff;color:#1e293b;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;flex-shrink:0;}',
      '#math-app-update-btn.has-update{background:#f59e0b;border-color:#d97706;color:#111827;}',
      '#math-app-update-modal-bg{position:fixed;inset:0;background:rgba(15,23,42,.55);backdrop-filter:blur(3px);display:none;align-items:center;justify-content:center;padding:16px;z-index:9999;}',
      '#math-app-update-modal-bg.open{display:flex;}',
      '#math-app-update-modal{width:100%;max-width:400px;background:#fff;color:#1e293b;border-radius:20px;padding:20px;box-shadow:0 20px 48px rgba(15,23,42,.26);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;}',
      '#math-app-update-modal h3{margin:0 0 10px;font-size:17px;font-weight:800;}',
      '#math-app-update-meta{background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:14px;padding:11px 13px;font-size:13px;line-height:1.65;margin-bottom:10px;}',
      '#math-app-update-status{min-height:1.4em;font-size:13px;margin:6px 0 12px;line-height:1.5;}',
      '.math-upd-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
      '.math-upd-btn{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 12px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;color:#1e293b;font-size:13.5px;font-weight:700;cursor:pointer;text-decoration:none;}',
      '.math-upd-btn-primary{background:#58cc02;border-color:#46a302;color:#fff;}',
      '.math-upd-btn-full{width:100%;margin-top:8px;}',
      '.math-upd-links{margin-top:10px;text-align:center;font-size:12.5px;}',
      '.math-upd-links a{color:#2563eb;font-weight:700;text-decoration:underline;}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  function ensureUI() {
    injectStyles();

    var inNativeShell = isNativeShell();
    if (inNativeShell && !document.getElementById('math-app-update-btn')) {
      var topbarInner = document.querySelector('#topbar .topbar-inner');
      var statPills = document.querySelector('#topbar .stat-pills');
      if (topbarInner) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'math-app-update-btn';
        btn.textContent = '🔄';
        btn.title = '检查应用更新';
        btn.setAttribute('aria-label', '检查数学冒险应用更新');
        btn.addEventListener('click', function () { openModal(true); });
        if (statPills) {
          topbarInner.insertBefore(btn, statPills);
        } else {
          topbarInner.appendChild(btn);
        }
      }
    }

    var profileTab = document.getElementById('tab-profile');
    if (profileTab && !document.getElementById('math-profile-update-card')) {
      var card = document.createElement('div');
      card.id = 'math-profile-update-card';
      card.className = 'backup-card';

      var h3 = document.createElement('h3');
      h3.textContent = '📲 应用版本与更新';
      var tip = document.createElement('p');
      tip.id = 'math-profile-update-tip';
      tip.className = 'backup-tip';
      tip.textContent = '正在检测当前版本与最新安装包…';
      var btns = document.createElement('div');
      btns.className = 'backup-btns';
      var checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'btn-outline';
      checkBtn.textContent = '🔄 检查更新';
      checkBtn.addEventListener('click', function () { openModal(true); });
      btns.appendChild(checkBtn);

      card.appendChild(h3);
      card.appendChild(tip);
      card.appendChild(btns);
      profileTab.appendChild(card);
    }

    if (!document.getElementById('math-app-update-modal-bg') && document.body) {
      var bg = document.createElement('div');
      bg.id = 'math-app-update-modal-bg';
      bg.addEventListener('click', function (e) {
        if (e.target === bg) { autoInstall = false; bg.classList.remove('open'); }
      });

      var modal = document.createElement('div');
      modal.id = 'math-app-update-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'math-app-update-title');

      var title = document.createElement('h3');
      title.id = 'math-app-update-title';
      title.textContent = '📲 数学冒险 App 更新';

      var meta = document.createElement('div');
      meta.id = 'math-app-update-meta';

      var hint = document.createElement('p');
      hint.style.cssText = 'margin:0 0 8px;font-size:12.5px;color:#64748b;line-height:1.55;';
      hint.textContent = '更新不会强制弹出。无需卸载，答题结束后再更新。';

      var status = document.createElement('p');
      status.id = 'math-app-update-status';

      var grid = document.createElement('div');
      grid.className = 'math-upd-grid';

      var recheck = document.createElement('button');
      recheck.type = 'button';
      recheck.id = 'math-app-update-recheck';
      recheck.className = 'math-upd-btn';
      recheck.textContent = '🔄 重新检查';
      recheck.addEventListener('click', function () {
        void checkUpdate({ force: true, showModalStatus: true });
      });

      var dl = document.createElement('a');
      dl.id = 'math-app-update-dl';
      dl.className = 'math-upd-btn math-upd-btn-primary';
      dl.target = inNativeShell ? '_self' : '_blank';
      dl.rel = 'noopener noreferrer';
      dl.textContent = '⬇️ 下载安装包';
      dl.addEventListener('click', function (event) {
        if (!safeToApply()) { event.preventDefault(); showStatus('本局结束后再更新，不会打断答题。'); return; }
        if (!nativeUpdater() || !state.checked || !state.hasUpdate) return;
        event.preventDefault();
        if (!safeToApply()) { showStatus('本局结束后再更新，不会打断答题。'); return; }
        if (nativeStage === 'permission') command('permission');
        else if (nativeStage === 'confirm' || nativeStage === 'ready') command('install');
        else if (nativeStage !== 'downloading' && nativeStage !== 'installing') {
          autoInstall = true;
          command('download', Number(state.latest.versionCode));
        }
      });
      var webUpdate = document.createElement('button');
      webUpdate.type = 'button';
      webUpdate.id = 'math-app-update-web';
      webUpdate.className = 'math-upd-btn math-upd-btn-full';
      webUpdate.textContent = '检查网页内容';
      webUpdate.addEventListener('click', function () { void checkWebUpdate(webUpdate); });

      grid.appendChild(recheck);
      grid.appendChild(dl);

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'math-upd-btn math-upd-btn-full';
      closeBtn.textContent = '关闭';
      closeBtn.addEventListener('click', function () { autoInstall = false; bg.classList.remove('open'); });

      var links = document.createElement('div');
      links.className = 'math-upd-links';
      var allApps = document.createElement('a');
      allApps.href = getDownloadsBaseUrl();
      allApps.target = inNativeShell ? '_self' : '_blank';
      allApps.rel = 'noopener noreferrer';
      allApps.textContent = '打开全部应用下载页 →';
      links.appendChild(allApps);

      modal.appendChild(title);
      modal.appendChild(meta);
      modal.appendChild(hint);
      modal.appendChild(status);
      modal.appendChild(grid);
      modal.appendChild(webUpdate);
      modal.appendChild(closeBtn);
      modal.appendChild(links);
      bg.appendChild(modal);
      document.body.appendChild(bg);
    }
  }

  function renderUI(showModalStatus) {
    ensureUI();
    var latest = state.latest;
    var hasLatest = Boolean(latest && latest.versionName);
    var verLabel = hasLatest ? ('v' + latest.versionName) : '';
    var buildLabel = hasLatest && latest.versionCode ? (' (Build ' + latest.versionCode + ')') : '';
    var sizeLabel = hasLatest && latest.sizeMB ? (' · ' + latest.sizeMB + ' MB') : '';
    var apkUrl = getApkUrl(latest);

    var topBtn = document.getElementById('math-app-update-btn');
    if (topBtn) {
      topBtn.classList.toggle('has-update', Boolean(state.hasUpdate));
      topBtn.textContent = state.hasUpdate ? ('⬆️ ' + verLabel) : '🔄';
    }

    var inShellFallback = isNativeShell();
    var profileTip = document.getElementById('math-profile-update-tip');
    if (profileTip) {
      if (state.current) {
        var curStr = 'v' + state.current.versionName + ' (Build ' + state.current.versionCode + ')';
        var versionStatus = '暂未确认最新版本';
        if (state.checked) {
          versionStatus = state.hasUpdate ? '发现新版 ' + verLabel + ' 可更新' : '已是最新版';
        }
        profileTip.textContent = '当前版本：' + curStr + ' · ' + versionStatus;
      } else if (inShellFallback) {
        profileTip.textContent = hasLatest
          ? '当前为旧版安卓壳 · 请点击下方下载新版 ' + verLabel + sizeLabel
          : '当前为旧版安卓壳 · 最新版本暂未确认，请重新检查';
      } else {
        profileTip.textContent = hasLatest
          ? '当前为网页端 · 最新安卓安装包 ' + verLabel + sizeLabel
          : '当前为网页端 · 最新安卓安装包暂未确认，请重新检查';
      }
    }

    var meta = document.getElementById('math-app-update-meta');
    if (meta) {
      meta.textContent = '';
      var currentText = state.current
        ? ('v' + state.current.versionName + ' (Build ' + state.current.versionCode + ')')
        : (inShellFallback ? '旧版安卓壳（请点击下方下载新版覆盖安装）' : '网页端 / 浏览器访问');
      var lines = [
        '当前版本：' + currentText,
        hasLatest
          ? (state.checked ? '最新版本：' : '可下载安装包：') + verLabel + buildLabel + sizeLabel
          : '最新版本：暂未确认（检查失败或检查中）'
      ];
      if (hasLatest && latest.changelog) lines.push('更新内容：' + latest.changelog);
      lines.forEach(function (line, idx) {
        if (idx > 0) meta.appendChild(document.createElement('br'));
        meta.appendChild(document.createTextNode(line));
      });
    }

    var curCode = state.current ? Number(state.current.versionCode) : 0;
    var latCode = latest && latest.versionCode ? Number(latest.versionCode) : 0;
    var isAhead = Boolean(state.checked && state.current && latCode > 0 && curCode > latCode);
    var isSame = Boolean(state.checked && state.current && !state.hasUpdate && !isAhead);

    var dl = document.getElementById('math-app-update-dl');
    if (dl) {
      dl.removeAttribute('aria-disabled');
      dl.style.pointerEvents = '';
      dl.style.opacity = '';
      dl.style.background = '';
      dl.style.borderColor = '';
      dl.style.color = '';

      var useNative = nativeUpdater() && state.checked && state.hasUpdate;
      if (!hasLatest) {
        dl.setAttribute('aria-disabled', 'true');
        dl.style.pointerEvents = 'none';
        dl.style.opacity = '0.55';
        dl.style.background = '#e2e8f0';
        dl.style.borderColor = '#cbd5e1';
        dl.style.color = '#475569';
        dl.textContent = '请先检查更新';
      } else {
        dl.href = apkUrl;
        dl.textContent = '⬇️ 下载 ' + verLabel;
      }
      if (isAhead) {
        dl.textContent = '已高于公开版';
        dl.removeAttribute('href');
        dl.setAttribute('aria-disabled', 'true');
        dl.style.pointerEvents = 'none';
        dl.style.opacity = '0.55';
        dl.style.background = '#e2e8f0';
        dl.style.borderColor = '#cbd5e1';
        dl.style.color = '#475569';
      } else if (isSame) {
        dl.textContent = '重装 ' + verLabel;
        dl.style.background = '#f1f5f9';
        dl.style.borderColor = '#cbd5e1';
        dl.style.color = '#334155';
      } else if (useNative) {
        dl.href = '#math-app-update';
        var titles = { downloading: '下载中…', ready: '立即安装', permission: '继续安装',
          confirm: '确认安装', installing: '正在安装…', error: '重试更新', cancelled: '重试更新' };
        dl.textContent = titles[nativeStage] || ('更新到 ' + verLabel);
        if (nativeStage === 'downloading' || nativeStage === 'installing') {
          dl.setAttribute('aria-disabled', 'true');
          dl.style.pointerEvents = 'none';
        }
      }
    }

    var statusEl = document.getElementById('math-app-update-status');
    if (showModalStatus && statusEl) {
      if (!state.checked) {
        statusEl.style.color = '#64748b';
        statusEl.textContent = '暂未确认最新版本。';
      } else if (state.hasUpdate) {
        statusEl.style.color = '#b45309';
        statusEl.textContent = nativeUpdater() ? ('发现新版 ' + verLabel + '，可在应用内覆盖安装。') : ('发现新版 ' + verLabel + '，可下载安装包覆盖更新。');
      } else if (isAhead) {
        statusEl.style.color = '#15803d';
        statusEl.textContent = '当前版本 v' + state.current.versionName + ' 已高于公开版 ' + verLabel + '，无需更新（不会降级）。';
      } else if (isSame) {
        statusEl.style.color = '#15803d';
        statusEl.textContent = '当前已是最新版本 v' + state.current.versionName + '。';
      } else if (hasLatest) {
        statusEl.style.color = '#64748b';
        statusEl.textContent = '可直接点击下方按钮下载最新版数学冒险安装包 ' + verLabel + '。';
      } else {
        statusEl.style.color = '#64748b';
        statusEl.textContent = '暂时无法确认最新版本，请稍后重新检查。';
      }
    }
  }

  async function checkUpdate(opts) {
    opts = opts || {};
    var force = Boolean(opts.force);
    var showModalStatus = Boolean(opts.showModalStatus);
    ensureUI();
    var statusEl = document.getElementById('math-app-update-status');
    var recheckBtn = document.getElementById('math-app-update-recheck');
    if (showModalStatus && statusEl) {
      statusEl.style.color = '#64748b';
      statusEl.textContent = '正在检查最新版本…';
    }
    if (recheckBtn && force) recheckBtn.disabled = true;

    var current = await getInstalledMathAppInfo();
    if (current) {
      state = Object.assign({}, state, { current: current });
    }
    try {
      var latest = state.latest;
      if (force || !state.checked) {
        var res = await fetch(VERSION_URL + '?t=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) throw new Error('Could not load the version manifest');
        var json = await res.json();
        var mathRelease = json && json.apps && json.apps.math;
        var code = Number(mathRelease && mathRelease.versionCode);
        if (!Number.isInteger(code) || code <= 0 || !mathRelease.versionName || !mathRelease.fileName) {
          throw new Error('Invalid Math Adventure release metadata');
        }
        latest = mathRelease;
      }
      var hasUpdate = Boolean(current && current.versionCode && latest && Number(latest.versionCode) > Number(current.versionCode));
      state = { checked: true, current: current, latest: latest, hasUpdate: hasUpdate };
      renderUI(showModalStatus);
    } catch (_) {
      state.checked = false;
      renderUI(false);
      if (showModalStatus && statusEl) {
        statusEl.style.color = '#b45309';
        statusEl.textContent = '暂时无法确认最新版本，请稍后重新检查。';
      }
    } finally {
      if (recheckBtn) recheckBtn.disabled = false;
    }
  }

  function openModal(recheck) {
    ensureUI();
    var bg = document.getElementById('math-app-update-modal-bg');
    if (bg) bg.classList.add('open');
    renderUI(true);
    if (nativeUpdater() && nativeStage !== 'idle') command('status');
    if (recheck || !state.checked) {
      void checkUpdate({ force: Boolean(recheck), showModalStatus: true });
    }
  }

  window.openMathAppUpdateModal = openModal;

  function boot() {
    ensureUI();
    void checkUpdate({ force: false, showModalStatus: false });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
