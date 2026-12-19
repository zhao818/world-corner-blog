
(function () {
  try {
    if (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/i.test(location.hostname)) return;
    if (/^\/(?:en\/)?stats(?:\/|$)/i.test(location.pathname || '')) return;
    var EP = 'https://api.worldcorner.xyz/community/api/pv';
    var ADMIN_EP = 'https://site.worldcorner.xyz/api/analytics/collect';
    var sid = sessionStorage.getItem('wc_sid');
    if (!sid) {
      sid = (Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 24);
      sessionStorage.setItem('wc_sid', sid);
    }
    var p = new URLSearchParams(location.search);
    var src = p.get('from') || p.get('utm_source') || p.get('src') || '';
    var camp = p.get('utm_campaign') || p.get('ep') || p.get('camp') || '';
    if (src) sessionStorage.setItem('wc_src', src); else src = sessionStorage.getItem('wc_src') || '';
    if (camp) sessionStorage.setItem('wc_camp', camp); else camp = sessionStorage.getItem('wc_camp') || '';
    var refHost = '';
    if (document.referrer) {
      try {
        var rh = new URL(document.referrer).hostname.toLowerCase();
        if (rh && !/(^|\.)worldcorner\.xyz$/.test(rh)) refHost = rh;
      } catch (_) {}
    }
    var device = window.innerWidth <= 768 ? 'mobile' : 'desktop';
    var shell = window.Capacitor ? 'android_apk' : ((window.navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)) ? 'ios_pwa' : 'web');
    var lang = (document.documentElement.getAttribute('lang') || 'zh').slice(0, 2) === 'en' ? 'en' : 'zh';
    var fired = {};
    function postBeacon(url, payload) {
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: 'text/plain;charset=UTF-8' }))) return;
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: body, keepalive: true }).catch(function () {});
    }
    function send(ev) {
      try {
        postBeacon(EP, {
          path: location.pathname || '/',
          src: src,
          campaign: camp,
          ref_host: refHost,
          lang: lang,
          device: device,
          event: ev,
          sid: sid
        });
        postBeacon(ADMIN_EP, {
          app: 'worldcorner',
          event: ev,
          path: location.pathname || '/',
          sid: sid,
          device: device,
          shell: shell,
          lang: lang,
          src: src,
          ref_host: refHost,
          meta: camp ? { campaign: camp } : {}
        });
      } catch (_) {}
    }
    send('pv');
    document.addEventListener('play', function (e) {
      if (e.target && e.target.tagName === 'AUDIO' && !fired.audio) {
        fired.audio = 1;
        send('audio_play');
      }
    }, true);
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if (!a || !a.href || fired.inner) return;
      try {
        var u = new URL(a.href, location.origin);
        if (u.pathname.indexOf('/inner/') !== -1) {
          fired.inner = 1;
          send('enter_inner');
        }
      } catch (_) {}
    }, true);
  } catch (_) {}
})();


(function () {
  if (window.__wcAppBridgeHelperReady) return;
  window.__wcAppBridgeHelperReady = true;

  var cap = window.Capacitor;
  if (!cap || !cap.Plugins) return;

  var VERSION_URL = 'https://worldcorner.xyz/downloads/apps/version.json';
  var APPS_BASE_URL = 'https://worldcorner.xyz/downloads/apps/';
  var FALLBACK_LATEST = {
    versionCode: 6,
    versionName: '1.0.5',
    fileName: 'worldcorner-v1.0.5.apk',
    sizeMB: 6.19,
    changelog: '升级系统浏览器统一账号中心，彻底免疫华为/小米后台拦截，一次登录全端互通'
  };
  var DOWNLOAD_EXT_RE = /\.(?:apk|exe|zip|rar|7z|msi|dmg|pdf)$/i;

  function openExternalUrl(url) {
    var Browser = cap.Plugins && cap.Plugins.Browser;
    if (Browser && typeof Browser.open === 'function') {
      Browser.open({ url: url }).catch(function () {
        window.open(url, '_blank', 'noopener,noreferrer');
      });
      return true;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
    return true;
  }

  // 1. 修复 App 内嵌 WebView 点击下载链接（APK / 安装包 / a[download]）无反应的问题
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    var url;
    try { url = new URL(href, window.location.href); } catch (_) { return; }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
    if (!a.hasAttribute('download') && !DOWNLOAD_EXT_RE.test(url.pathname || '')) return;
    var Browser = cap.Plugins && cap.Plugins.Browser;
    if (Browser && typeof Browser.open === 'function') {
      e.preventDefault();
      e.stopPropagation();
      openExternalUrl(url.href);
    }
  }, true);

  // 2. 仅在「世界一隅」安卓客户端（xyz.worldcorner.audio）内展示更新按钮与版本检查弹窗
  var appPlugin = cap.Plugins && cap.Plugins.App;
  if (!appPlugin || typeof appPlugin.getInfo !== 'function') return;

  var state = { checked: false, current: null, latest: FALLBACK_LATEST, hasUpdate: false };

  function injectUpdateStyles() {
    if (document.getElementById('wc-app-update-style')) return;
    var style = document.createElement('style');
    style.id = 'wc-app-update-style';
    style.textContent = [
      '#wc-app-update-btn{display:inline-flex;align-items:center;gap:4px;height:30px;padding:0 10px;margin-left:8px;border-radius:999px;border:1px solid var(--border,rgba(128,128,128,.35));background:var(--entry,#fff);color:var(--primary,#1f2937);font-size:12px;font-weight:600;line-height:1;cursor:pointer;white-space:nowrap;}',
      '#wc-app-update-btn.has-update{background:#f59e0b;border-color:#d97706;color:#111827;}',
      '#wc-app-update-banner{display:none;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;max-width:var(--main-width,720px);margin:8px auto 0;padding:10px 14px;border-radius:10px;border:1px solid #f59e0b;background:rgba(245,158,11,.12);color:var(--primary,#1f2937);font-size:13px;}',
      '#wc-app-update-banner.show{display:flex;}',
      '#wc-app-update-banner-actions{display:flex;align-items:center;gap:8px;flex-shrink:0;}',
      '.wc-upd-btn{display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:0 12px;border-radius:8px;border:1px solid var(--border,rgba(128,128,128,.35));background:var(--entry,#fff);color:var(--primary,#1f2937);font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;}',
      '.wc-upd-btn-primary{background:#225b50;border-color:#225b50;color:#fff;}',
      '#wc-app-update-modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;padding:16px;z-index:99999;}',
      '#wc-app-update-modal-bg.open{display:flex;}',
      '#wc-app-update-modal{width:100%;max-width:420px;background:var(--theme,#fff);color:var(--primary,#1f2937);border:1px solid var(--border,rgba(128,128,128,.25));border-radius:14px;padding:18px;box-shadow:0 14px 36px rgba(0,0,0,.28);}',
      '#wc-app-update-modal h3{margin:0 0 10px;font-size:17px;font-weight:700;}',
      '#wc-app-update-meta{padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,.25));background:var(--entry,#f8fafc);font-size:13px;line-height:1.65;margin-bottom:10px;}',
      '#wc-app-update-status{min-height:1.4em;margin:6px 0 12px;font-size:13px;color:var(--secondary,#6b7280);}',
      '.wc-upd-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
      '.wc-upd-links{margin-top:10px;font-size:12.5px;text-align:center;}',
      '.wc-upd-links a{color:#225b50;font-weight:600;text-decoration:underline;}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  function getApkUrl(latest) {
    var fileName = (latest && latest.fileName) ? latest.fileName : FALLBACK_LATEST.fileName;
    return APPS_BASE_URL + encodeURIComponent(fileName);
  }

  function ensureUpdateUI() {
    injectUpdateStyles();

    var btn = document.getElementById('wc-app-update-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'wc-app-update-btn';
      btn.textContent = '🔄 更新';
      btn.setAttribute('aria-label', '检查应用更新');
      btn.addEventListener('click', function () { openModal(true); });

      var switches = document.querySelector('.logo-switches');
      var navToggle = switches ? switches.querySelector('.nav-toggle') : null;
      if (switches && navToggle) {
        switches.insertBefore(btn, navToggle);
      } else if (switches) {
        switches.appendChild(btn);
      } else {
        var menu = document.getElementById('menu');
        if (menu) {
          var li = document.createElement('li');
          li.appendChild(btn);
          menu.appendChild(li);
        }
      }
    }

    var banner = document.getElementById('wc-app-update-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'wc-app-update-banner';
      banner.setAttribute('role', 'region');
      banner.setAttribute('aria-label', '应用更新提示');

      var txt = document.createElement('span');
      txt.id = 'wc-app-update-banner-text';

      var actions = document.createElement('div');
      actions.id = 'wc-app-update-banner-actions';

      var dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.id = 'wc-app-update-banner-dl';
      dlBtn.className = 'wc-upd-btn wc-upd-btn-primary';
      dlBtn.addEventListener('click', function () {
        openExternalUrl(getApkUrl(state.latest || FALLBACK_LATEST));
      });

      var closeBanner = document.createElement('button');
      closeBanner.type = 'button';
      closeBanner.className = 'wc-upd-btn';
      closeBanner.textContent = '稍后';
      closeBanner.addEventListener('click', function () {
        banner.classList.remove('show');
      });

      actions.appendChild(dlBtn);
      actions.appendChild(closeBanner);
      banner.appendChild(txt);
      banner.appendChild(actions);

      var header = document.querySelector('header.header');
      if (header && header.parentNode) {
        header.parentNode.insertBefore(banner, header.nextSibling);
      } else if (document.body) {
        document.body.insertBefore(banner, document.body.firstChild);
      }
    }

    var modalBg = document.getElementById('wc-app-update-modal-bg');
    if (!modalBg && document.body) {
      modalBg = document.createElement('div');
      modalBg.id = 'wc-app-update-modal-bg';
      modalBg.addEventListener('click', function (e) {
        if (e.target === modalBg) modalBg.classList.remove('open');
      });

      var modal = document.createElement('div');
      modal.id = 'wc-app-update-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'wc-app-update-title');

      var h3 = document.createElement('h3');
      h3.id = 'wc-app-update-title';
      h3.textContent = '📲 世界一隅 App 更新';

      var meta = document.createElement('div');
      meta.id = 'wc-app-update-meta';

      var hint = document.createElement('p');
      hint.style.cssText = 'font-size:12.5px;color:var(--secondary,#6b7280);margin:0 0 6px;line-height:1.5;';
      hint.textContent = '提示：点击下载将通过系统浏览器获取安装包；下载后直接覆盖安装即可，无需卸载。';

      var status = document.createElement('p');
      status.id = 'wc-app-update-status';
      status.setAttribute('role', 'status');

      var grid = document.createElement('div');
      grid.className = 'wc-upd-grid';

      var recheckBtn = document.createElement('button');
      recheckBtn.type = 'button';
      recheckBtn.id = 'wc-app-update-recheck';
      recheckBtn.className = 'wc-upd-btn';
      recheckBtn.textContent = '🔄 重新检查';
      recheckBtn.addEventListener('click', function () {
        checkUpdate({ force: true, showModalStatus: true });
      });

      var modalDlBtn = document.createElement('button');
      modalDlBtn.type = 'button';
      modalDlBtn.id = 'wc-app-update-modal-dl';
      modalDlBtn.className = 'wc-upd-btn wc-upd-btn-primary';
      modalDlBtn.addEventListener('click', function () {
        openExternalUrl(getApkUrl(state.latest || FALLBACK_LATEST));
      });

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'wc-upd-btn';
      closeBtn.style.gridColumn = '1 / -1';
      closeBtn.textContent = '关闭';
      closeBtn.addEventListener('click', function () {
        modalBg.classList.remove('open');
      });

      grid.appendChild(recheckBtn);
      grid.appendChild(modalDlBtn);
      grid.appendChild(closeBtn);

      var links = document.createElement('div');
      links.className = 'wc-upd-links';
      var allAppsLink = document.createElement('a');
      allAppsLink.href = '/downloads/apps/';
      allAppsLink.textContent = '打开全部应用下载页 →';
      allAppsLink.addEventListener('click', function () {
        modalBg.classList.remove('open');
      });
      links.appendChild(allAppsLink);

      modal.appendChild(h3);
      modal.appendChild(meta);
      modal.appendChild(hint);
      modal.appendChild(status);
      modal.appendChild(grid);
      modal.appendChild(links);
      modalBg.appendChild(modal);
      document.body.appendChild(modalBg);
    }
  }

  function renderUpdateUI(showModalStatus) {
    ensureUpdateUI();
    var latest = state.latest || FALLBACK_LATEST;
    var verLabel = 'v' + (latest.versionName || FALLBACK_LATEST.versionName);

    var btn = document.getElementById('wc-app-update-btn');
    var banner = document.getElementById('wc-app-update-banner');
    var bannerTxt = document.getElementById('wc-app-update-banner-text');
    var bannerDl = document.getElementById('wc-app-update-banner-dl');
    var modalDl = document.getElementById('wc-app-update-modal-dl');
    var metaEl = document.getElementById('wc-app-update-meta');
    var statusEl = document.getElementById('wc-app-update-status');

    if (btn) {
      if (state.hasUpdate) {
        btn.classList.add('has-update');
        btn.textContent = '⬆️ 更新 ' + verLabel;
      } else {
        btn.classList.remove('has-update');
        btn.textContent = '🔄 更新';
      }
    }

    if (bannerDl) bannerDl.textContent = '⬇️ 立即更新 ' + verLabel;
    if (modalDl) {
      modalDl.textContent = state.hasUpdate ? ('⬇️ 立即更新 ' + verLabel) : ('⬇️ 下载安装包 ' + verLabel);
    }

    if (banner && bannerTxt) {
      if (state.hasUpdate) {
        bannerTxt.textContent = '发现世界一隅新版本 ' + verLabel + (latest.changelog ? '：' + latest.changelog : '，点击下载覆盖安装。');
        banner.classList.add('show');
      } else {
        banner.classList.remove('show');
      }
    }

    if (metaEl) {
      metaEl.replaceChildren();
      var lines = [
        '当前版本：' + (state.current ? ('v' + state.current.versionName + ' (Build ' + state.current.versionCode + ')') : '未知版本'),
        '最新版本：' + verLabel + ' (Build ' + (latest.versionCode || '-') + ')' + (latest.sizeMB ? ' · ' + latest.sizeMB + ' MB' : ''),
        '更新内容：' + (latest.changelog || '常规优化与问题修复')
      ];
      for (var i = 0; i < lines.length; i++) {
        var row = document.createElement('div');
        row.textContent = lines[i];
        metaEl.appendChild(row);
      }
    }

    if (statusEl && showModalStatus) {
      if (state.hasUpdate) {
        statusEl.style.color = '#b45309';
        statusEl.textContent = '已发现新版本 ' + verLabel + '，点击下方按钮即可通过浏览器下载覆盖安装。';
      } else {
        statusEl.style.color = '#15803d';
        statusEl.textContent = '当前已是最新版本 ' + verLabel + '，如需重装也可点击下方下载。';
      }
    }
  }

  function openModal(recheck) {
    ensureUpdateUI();
    var modalBg = document.getElementById('wc-app-update-modal-bg');
    if (modalBg) modalBg.classList.add('open');
    renderUpdateUI(true);
    if (recheck || !state.checked) {
      checkUpdate({ force: Boolean(recheck), showModalStatus: true });
    }
  }

  async function checkUpdate(opts) {
    opts = opts || {};
    var force = Boolean(opts.force);
    var showModalStatus = Boolean(opts.showModalStatus);
    var statusEl = document.getElementById('wc-app-update-status');
    var recheckBtn = document.getElementById('wc-app-update-recheck');
    if (showModalStatus && statusEl) {
      statusEl.style.color = 'var(--secondary,#6b7280)';
      statusEl.textContent = '正在检查最新版本…';
    }
    if (recheckBtn && force) recheckBtn.disabled = true;

    try {
      var info = await appPlugin.getInfo();
      var appId = info && info.id ? String(info.id) : '';
      var isWorldCornerHost = /^((?:www\.)?worldcorner\.xyz)$/i.test(window.location.hostname || '');
      if (appId !== 'xyz.worldcorner.audio' && !(isWorldCornerHost && info && (info.version || info.build))) {
        return;
      }
      var current = {
        versionName: String((info && info.version) || ''),
        versionCode: Number(info && info.build) || 0
      };
      var latest = state.latest || FALLBACK_LATEST;
      if (force || !state.checked) {
        var res = await fetch(VERSION_URL + '?t=' + Date.now(), { cache: 'no-store' });
        if (res.ok) {
          var json = await res.json();
          if (json && json.apps && json.apps.worldcorner) latest = json.apps.worldcorner;
        }
      }
      var hasUpdate = Boolean(current.versionCode && latest && Number(latest.versionCode) > Number(current.versionCode));
      state = { checked: true, current: current, latest: latest, hasUpdate: hasUpdate };
      renderUpdateUI(showModalStatus);
    } catch (_) {
      renderUpdateUI(false);
      if (showModalStatus && statusEl) {
        statusEl.style.color = '#b45309';
        statusEl.textContent = '版本检查暂时超时，已为您准备最新安装包直链，可直接点击下载。';
      }
    } finally {
      if (recheckBtn) recheckBtn.disabled = false;
    }
  }

  function boot() {
    appPlugin.getInfo().then(function (info) {
      var appId = info && info.id ? String(info.id) : '';
      var isWorldCornerHost = /^((?:www\.)?worldcorner\.xyz)$/i.test(window.location.hostname || '');
      if (appId !== 'xyz.worldcorner.audio' && !(isWorldCornerHost && info && (info.version || info.build))) {
        return;
      }
      state.current = {
        versionName: String((info && info.version) || ''),
        versionCode: Number(info && info.build) || 0
      };
      ensureUpdateUI();
      renderUpdateUI(false);
      checkUpdate({ force: true, showModalStatus: false });
    }).catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
