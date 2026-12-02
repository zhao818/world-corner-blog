(function () {
  if (window.__mathAppUpdateReady) return;
  window.__mathAppUpdateReady = true;

  var VERSION_URL = 'https://worldcorner.xyz/downloads/apps/version.json';
  var APPS_BASE_URL = 'https://worldcorner.xyz/downloads/apps/';
  var ALL_APPS_URL = 'https://worldcorner.xyz/downloads/apps/';
  var FALLBACK_LATEST = {
    versionCode: 5,
    versionName: '1.0.4',
    fileName: 'math-v1.0.4.apk',
    sizeMB: 3.06,
    changelog: '修复数学派对方程步骤块空白和换题后题干被遮挡，改进应用内更新检查提示'
  };

  var state = { checked: false, current: null, latest: FALLBACK_LATEST, hasUpdate: false };

  function getApkUrl(latest) {
    var fileName = latest && latest.fileName ? latest.fileName : FALLBACK_LATEST.fileName;
    return APPS_BASE_URL + encodeURIComponent(fileName);
  }

  function openExternalUrl(e, url) {
    var Browser = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
    if (Browser && typeof Browser.open === 'function') {
      e.preventDefault();
      Browser.open({ url: url }).catch(function () {
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }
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

    var inNativeShell = Boolean(window.WorldCornerNativeSso || window.Capacitor);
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
      checkBtn.textContent = '🔄 检查更新 / 下载 APK';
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
        if (e.target === bg) bg.classList.remove('open');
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
      hint.textContent = '提示：下载最新安装包后直接覆盖安装即可，无需卸载，本地与云端学习进度均会保留。';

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
      dl.target = '_blank';
      dl.rel = 'noopener noreferrer';
      dl.textContent = '⬇️ 下载安装包';
      dl.addEventListener('click', function (e) { openExternalUrl(e, dl.href); });

      grid.appendChild(recheck);
      grid.appendChild(dl);

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'math-upd-btn math-upd-btn-full';
      closeBtn.textContent = '关闭';
      closeBtn.addEventListener('click', function () { bg.classList.remove('open'); });

      var links = document.createElement('div');
      links.className = 'math-upd-links';
      var allApps = document.createElement('a');
      allApps.href = ALL_APPS_URL;
      allApps.target = '_blank';
      allApps.rel = 'noopener noreferrer';
      allApps.textContent = '打开全部应用下载页 →';
      allApps.addEventListener('click', function (e) { openExternalUrl(e, allApps.href); });
      links.appendChild(allApps);

      modal.appendChild(title);
      modal.appendChild(meta);
      modal.appendChild(hint);
      modal.appendChild(status);
      modal.appendChild(grid);
      modal.appendChild(closeBtn);
      modal.appendChild(links);
      bg.appendChild(modal);
      document.body.appendChild(bg);
    }
  }

  function renderUI(showModalStatus) {
    ensureUI();
    var latest = state.latest || FALLBACK_LATEST;
    var verLabel = 'v' + (latest.versionName || FALLBACK_LATEST.versionName);
    var buildLabel = latest.versionCode ? (' (Build ' + latest.versionCode + ')') : '';
    var sizeLabel = latest.sizeMB ? (' · ' + latest.sizeMB + ' MB') : '';
    var apkUrl = getApkUrl(latest);

    var topBtn = document.getElementById('math-app-update-btn');
    if (topBtn) {
      topBtn.classList.toggle('has-update', Boolean(state.hasUpdate));
      topBtn.textContent = state.hasUpdate ? ('⬆️ ' + verLabel) : '🔄';
    }

    var inShellFallback = Boolean(window.WorldCornerNativeSso || window.Capacitor);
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
        profileTip.textContent = '当前为旧版安卓壳 · 请点击下方下载新版 ' + verLabel + sizeLabel;
      } else {
        profileTip.textContent = '当前为网页端 · 最新安卓安装包 ' + verLabel + sizeLabel;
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
        (state.checked ? '最新版本：' : '可下载安装包：') + verLabel + buildLabel + sizeLabel
      ];
      if (latest.changelog) lines.push('更新内容：' + latest.changelog);
      lines.forEach(function (line, idx) {
        if (idx > 0) meta.appendChild(document.createElement('br'));
        meta.appendChild(document.createTextNode(line));
      });
    }

    var dl = document.getElementById('math-app-update-dl');
    if (dl) {
      dl.href = apkUrl;
      dl.textContent = '⬇️ 下载 ' + verLabel;
    }

    var statusEl = document.getElementById('math-app-update-status');
    if (showModalStatus && statusEl) {
      if (!state.checked) {
        statusEl.style.color = '#64748b';
        statusEl.textContent = '暂未确认最新版本。';
      } else if (state.hasUpdate) {
        statusEl.style.color = '#b45309';
        statusEl.textContent = '发现新版本 ' + verLabel + '，建议立即下载覆盖安装。';
      } else if (state.current) {
        statusEl.style.color = '#15803d';
        statusEl.textContent = '当前已是最新版本 ' + verLabel + '，如需重装也可点击下方下载。';
      } else {
        statusEl.style.color = '#64748b';
        statusEl.textContent = '可直接点击下方按钮下载最新版数学冒险安装包 ' + verLabel + '。';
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
      var latest = state.latest || FALLBACK_LATEST;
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
        statusEl.textContent = '暂时无法确认最新版本。可以重新检查，或下载下方安装包。';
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
