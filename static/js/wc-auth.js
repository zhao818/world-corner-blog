/* 全平台统一邮箱验证码 SSO + 云同步前端 SDK */
(function (global) {
  'use strict';

  if (global.WorldCornerAuth) return;

  var API_BASE = 'https://site.worldcorner.xyz';
  var TOKEN_KEY = 'wc_user_token_v1';
  var SSO_TS_KEY = 'wc_sso_seen_ts_v1';
  var cachedUser = null;
  var cachedIsDeveloper = false;
  var sessionChecked = false;
  var inflightSession = null;
  var sessionSeq = 0;
  var styleInjected = false;

  function readToken() {
    try { return global.localStorage.getItem(TOKEN_KEY) || ''; } catch (_) { return ''; }
  }

  function writeToken(tok) {
    try {
      if (tok) global.localStorage.setItem(TOKEN_KEY, tok);
      else global.localStorage.removeItem(TOKEN_KEY);
    } catch (_) {}
  }

  function readSeenTs() {
    try { return Number(global.localStorage.getItem(SSO_TS_KEY) || '0') || 0; } catch (_) { return 0; }
  }

  function writeSeenTs(ts) {
    try { global.localStorage.setItem(SSO_TS_KEY, String(Number(ts) || 0)); } catch (_) {}
  }

  function getNativeBridge() {
    var b = global.WorldCornerNativeSso;
    if (!b || typeof b.getToken !== 'function') return null;
    return b;
  }

  function syncNativeSave(tok) {
    var b = getNativeBridge();
    if (!b || !tok) return;
    try {
      b.saveToken(String(tok));
      if (typeof b.getUpdatedAt === 'function') writeSeenTs(b.getUpdatedAt());
    } catch (_) {}
  }

  function syncNativeClear() {
    var b = getNativeBridge();
    if (!b) return;
    try {
      b.clearToken();
      if (typeof b.getUpdatedAt === 'function') writeSeenTs(b.getUpdatedAt());
    } catch (_) {}
  }

  function emitChange() {
    try {
      global.dispatchEvent(new CustomEvent('wc-auth-change', {
        detail: { user: cachedUser, isDeveloper: Boolean(cachedUser && cachedIsDeveloper) }
      }));
    } catch (_) {}
  }

  async function apiFetch(path, options) {
    var opts = Object.assign({ method: 'GET', credentials: 'include' }, options || {});
    var headers = Object.assign({}, opts.headers || {});
    var tok = readToken();
    if (tok && !headers['Authorization']) {
      headers['Authorization'] = 'Bearer ' + tok;
    }
    if (opts.body && typeof opts.body === 'object' && !(opts.body instanceof Blob)) {
      headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(opts.body);
    }
    opts.headers = headers;

    var res = await fetch(API_BASE + path, opts);
    var data = null;
    try { data = await res.json(); } catch (_) { data = null; }
    return { ok: res.ok, status: res.status, data: data };
  }

  function readNativeRecord(bridge) {
    if (!bridge) return { token: '', updatedAt: 0 };
    try {
      if (typeof bridge.getRecord === 'function') {
        var raw = bridge.getRecord();
        if (raw) {
          var parsed = JSON.parse(raw);
          return {
            token: String((parsed && parsed.token) || ''),
            updatedAt: Number((parsed && parsed.updatedAt) || 0) || 0
          };
        }
      }
    } catch (_) {}
    try {
      return {
        token: String(bridge.getToken() || ''),
        updatedAt: typeof bridge.getUpdatedAt === 'function' ? (Number(bridge.getUpdatedAt()) || 0) : 0
      };
    } catch (_) {
      return { token: '', updatedAt: 0 };
    }
  }

  async function getSession(force) {
    if (sessionChecked && !force) return cachedUser;
    if (inflightSession && !force) return inflightSession;
    var mySeq = ++sessionSeq;
    inflightSession = (async function () {
      try {
        var bridge = getNativeBridge();
        if (bridge) {
          var rec = readNativeRecord(bridge);
          var nativeToken = rec.token;
          var nativeTs = rec.updatedAt;
          var seenTs = readSeenTs();

          if (nativeToken && (nativeTs > seenTs || !readToken())) {
            writeToken(nativeToken);
            if (nativeTs > 0) writeSeenTs(nativeTs);
            var bootRes = await apiFetch('/api/user-auth/bootstrap', { method: 'POST', body: {} });
            if (mySeq !== sessionSeq) return cachedUser;
            if (bootRes.ok && bootRes.data && bootRes.data.ok && bootRes.data.user) {
              if (bootRes.data.token) writeToken(bootRes.data.token);
              cachedUser = bootRes.data.user;
              cachedIsDeveloper = Boolean(bootRes.data.isDeveloper);
              return cachedUser;
            }
            if (bootRes.status === 401 || bootRes.status === 403) {
              writeToken('');
              syncNativeClear();
              cachedUser = null;
              cachedIsDeveloper = false;
              return null;
            }
          } else if (!nativeToken && nativeTs > seenTs) {
            writeToken('');
            writeSeenTs(nativeTs);
            try { await apiFetch('/api/user-auth/logout', { method: 'POST', body: {} }); } catch (_) {}
            if (mySeq !== sessionSeq) return cachedUser;
            cachedUser = null;
            cachedIsDeveloper = false;
            return null;
          }
        }

        var r = await apiFetch('/api/user-auth/me', { cache: 'no-store' });
        if (mySeq !== sessionSeq) return cachedUser;
        if (r.ok && r.data && r.data.loggedIn && r.data.user) {
          cachedUser = r.data.user;
          cachedIsDeveloper = Boolean(r.data.isDeveloper);
          var curNative = bridge ? readNativeRecord(bridge).token : '';
          if (bridge && !curNative && readToken()) {
            syncNativeSave(readToken());
            curNative = readToken();
          }
          if ((bridge && !curNative) || force) {
            try {
              var healRes = await apiFetch('/api/user-auth/bootstrap', { method: 'POST', body: {} });
              if (mySeq !== sessionSeq) return cachedUser;
              if (healRes.ok && healRes.data && healRes.data.ok) {
                if (healRes.data.user) cachedUser = healRes.data.user;
                cachedIsDeveloper = Boolean(healRes.data.isDeveloper);
                if (healRes.data.token) {
                  writeToken(healRes.data.token);
                  if (bridge && !curNative) syncNativeSave(healRes.data.token);
                }
              }
            } catch (_) {}
          }
        } else {
          cachedUser = null;
          cachedIsDeveloper = false;
          if (r.status === 401) writeToken('');
        }
      } catch (_) {
        // 离线时保留现状，不清空本地缓存Token
      } finally {
        if (mySeq === sessionSeq) {
          sessionChecked = true;
          inflightSession = null;
          emitChange();
        }
      }
      return cachedUser;
    })();
    return inflightSession;
  }

  async function sendCode(email, app) {
    var r = await apiFetch('/api/user-auth/send-code', {
      method: 'POST',
      body: { email: String(email || '').trim().toLowerCase(), app: app || 'worldcorner' }
    });
    if (!r.ok) {
      var err = new Error((r.data && r.data.error) || ('发送失败 (HTTP ' + r.status + ')'));
      err.status = r.status;
      err.retryAfter = r.data && r.data.retryAfter;
      throw err;
    }
    return r.data;
  }

  async function verifyCode(email, code, app) {
    var r = await apiFetch('/api/user-auth/verify', {
      method: 'POST',
      body: {
        email: String(email || '').trim().toLowerCase(),
        code: String(code || '').trim(),
        app: app || 'worldcorner'
      }
    });
    if (!r.ok || !r.data || !r.data.ok) {
      throw new Error((r.data && r.data.error) || ('验证失败 (HTTP ' + r.status + ')'));
    }
    sessionSeq++;
    inflightSession = null;
    if (r.data.token) {
      writeToken(r.data.token);
      syncNativeSave(r.data.token);
    }
    cachedUser = r.data.user || null;
    cachedIsDeveloper = Boolean(r.data.isDeveloper);
    sessionChecked = true;
    emitChange();
    return r.data;
  }

  async function logout() {
    sessionSeq++;
    inflightSession = null;
    try {
      await apiFetch('/api/user-auth/logout', { method: 'POST', body: {} });
    } catch (_) {}
    writeToken('');
    syncNativeClear();
    cachedUser = null;
    cachedIsDeveloper = false;
    sessionChecked = true;
    emitChange();
  }

  async function pullSync(app) {
    var r = await apiFetch('/api/user-sync/' + encodeURIComponent(app), { cache: 'no-store' });
    if (r.status === 401) {
      writeToken('');
      cachedUser = null;
      emitChange();
      var e401 = new Error('未登录或登录已过期');
      e401.status = 401;
      throw e401;
    }
    if (!r.ok) throw new Error((r.data && r.data.error) || ('拉取失败 (HTTP ' + r.status + ')'));
    return r.data;
  }

  async function pushSync(app, state, baseVersion) {
    var payload = { state: state };
    if (typeof baseVersion === 'number' && baseVersion >= 0) payload.baseVersion = baseVersion;
    var r = await apiFetch('/api/user-sync/' + encodeURIComponent(app), {
      method: 'PUT',
      body: payload
    });
    if (r.status === 401) {
      writeToken('');
      cachedUser = null;
      emitChange();
      var e401 = new Error('未登录或登录已过期');
      e401.status = 401;
      throw e401;
    }
    if (r.status === 409) {
      var e409 = new Error('云端有更新版本');
      e409.status = 409;
      e409.serverVersion = r.data && r.data.serverVersion;
      e409.serverState = r.data && r.data.serverState;
      throw e409;
    }
    if (!r.ok) throw new Error((r.data && r.data.error) || ('同步失败 (HTTP ' + r.status + ')'));
    return r.data;
  }

  function ensureModalStyles() {
    if (styleInjected || !document.head) return;
    styleInjected = true;
    var st = document.createElement('style');
    st.textContent = [
      '.wc-sso-backdrop{position:fixed;inset:0;z-index:9999;background:rgba(11,22,44,.58);display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(3px);}',
      '.wc-sso-box{width:100%;max-width:390px;background:#fff;color:#172a24;border-radius:18px;padding:22px 20px;box-shadow:0 20px 50px rgba(0,0,0,.25);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;}',
      '.wc-sso-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:8px;}',
      '.wc-sso-title{margin:0;font-size:19px;font-weight:800;line-height:1.3;}',
      '.wc-sso-close{border:0;background:#f1f5f9;color:#475569;width:32px;height:32px;border-radius:50%;font-size:16px;cursor:pointer;flex-shrink:0;}',
      '.wc-sso-sub{margin:0 0 16px;font-size:13.5px;color:#556961;line-height:1.5;}',
      '.wc-sso-lbl{display:block;font-size:13px;font-weight:700;margin:0 0 6px;}',
      '.wc-sso-input{width:100%;box-sizing:border-box;padding:11px 12px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:15px;color:#0f172a;background:#fff;outline:none;}',
      '.wc-sso-input:focus{border-color:#175a44;}',
      '.wc-sso-row{display:flex;gap:8px;margin-top:10px;}',
      '.wc-sso-btn{border:0;border-radius:10px;padding:11px 14px;font-size:14.5px;font-weight:700;cursor:pointer;transition:opacity .15s;}',
      '.wc-sso-btn:disabled{opacity:.55;cursor:not-allowed;}',
      '.wc-sso-btn-primary{background:#175a44;color:#fff;width:100%;margin-top:14px;}',
      '.wc-sso-btn-sec{background:#eef6f1;color:#175a44;border:1px solid #b8d3c5;white-space:nowrap;flex-shrink:0;}',
      '.wc-sso-status{min-height:20px;margin:10px 0 0;font-size:13px;line-height:1.45;}',
      '.wc-sso-status.err{color:#b91c1c;}',
      '.wc-sso-status.ok{color:#15803d;}',
      '.wc-sso-foot{margin-top:12px;font-size:12px;color:#64748b;line-height:1.45;}'
    ].join('');
    document.head.appendChild(st);
  }

  function openModal(options) {
    ensureModalStyles();
    var opts = options || {};
    var app = opts.app || 'worldcorner';
    var old = document.getElementById('wc-sso-backdrop');
    if (old) old.remove();

    var backdrop = document.createElement('div');
    backdrop.id = 'wc-sso-backdrop';
    backdrop.className = 'wc-sso-backdrop';

    var box = document.createElement('div');
    box.className = 'wc-sso-box';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML =
      '<div class="wc-sso-head">' +
        '<h3 class="wc-sso-title" id="wc-sso-title"></h3>' +
        '<button type="button" class="wc-sso-close" id="wc-sso-close" aria-label="关闭">✕</button>' +
      '</div>' +
      '<p class="wc-sso-sub" id="wc-sso-sub"></p>' +
      '<form id="wc-sso-form">' +
        '<label class="wc-sso-lbl" for="wc-sso-email">电子邮箱</label>' +
        '<input class="wc-sso-input" id="wc-sso-email" type="email" inputmode="email" autocomplete="email" placeholder="支持 QQ、163、Gmail、iCloud 等邮箱" required>' +
        '<label class="wc-sso-lbl" for="wc-sso-code" style="margin-top:12px;">6 位验证码</label>' +
        '<div class="wc-sso-row">' +
          '<input class="wc-sso-input" id="wc-sso-code" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" placeholder="输入 6 位数字验证码">' +
          '<button type="button" class="wc-sso-btn wc-sso-btn-sec" id="wc-sso-send">获取验证码</button>' +
        '</div>' +
        '<p class="wc-sso-status" id="wc-sso-status" role="status"></p>' +
        '<button type="submit" class="wc-sso-btn wc-sso-btn-primary" id="wc-sso-submit">登录并同步进度</button>' +
      '</form>' +
      '<div class="wc-sso-foot">未注册邮箱验证后自动创建账号；登录一次即可在世界一隅、数学冒险跨端同步进度。</div>';

    backdrop.appendChild(box);
    document.body.appendChild(backdrop);

    box.querySelector('#wc-sso-title').textContent = opts.title || '邮箱验证码登录';
    box.querySelector('#wc-sso-sub').textContent = opts.subtitle || '跨设备自动同步学习进度、听书断点与阅读记录';

    if (opts.fallbackText && typeof opts.onFallback === 'function') {
      var fbWrap = document.createElement('div');
      fbWrap.style.cssText = 'margin-top:10px;text-align:right;';
      var fbBtn = document.createElement('button');
      fbBtn.type = 'button';
      fbBtn.textContent = opts.fallbackText;
      fbBtn.style.cssText = 'background:none;border:0;padding:0;color:#64748b;font-size:12px;text-decoration:underline;cursor:pointer;';
      fbBtn.addEventListener('click', function () {
        cleanup();
        opts.onFallback();
      });
      fbWrap.appendChild(fbBtn);
      box.querySelector('.wc-sso-foot').appendChild(fbWrap);
    }

    var emailInput = box.querySelector('#wc-sso-email');
    var codeInput = box.querySelector('#wc-sso-code');
    var sendBtn = box.querySelector('#wc-sso-send');
    var submitBtn = box.querySelector('#wc-sso-submit');
    var statusEl = box.querySelector('#wc-sso-status');
    var timer = null;

    function setStatus(msg, cls) {
      statusEl.textContent = msg || '';
      statusEl.className = 'wc-sso-status' + (cls ? (' ' + cls) : '');
    }

    function cleanup() {
      if (timer) clearInterval(timer);
      document.removeEventListener('keydown', onKey);
      backdrop.remove();
    }

    function onKey(e) {
      if (e.key === 'Escape') cleanup();
    }
    document.addEventListener('keydown', onKey);
    box.querySelector('#wc-sso-close').addEventListener('click', cleanup);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) cleanup();
    });

    function startCooldown(sec) {
      var left = Math.max(1, Number(sec) || 60);
      sendBtn.disabled = true;
      sendBtn.textContent = left + 's 后重发';
      if (timer) clearInterval(timer);
      timer = setInterval(function () {
        left -= 1;
        if (left <= 0) {
          clearInterval(timer);
          timer = null;
          sendBtn.disabled = false;
          sendBtn.textContent = '重新发送';
        } else {
          sendBtn.textContent = left + 's 后重发';
        }
      }, 1000);
    }

    sendBtn.addEventListener('click', async function () {
      var email = emailInput.value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus('请输入有效的邮箱地址', 'err');
        emailInput.focus();
        return;
      }
      sendBtn.disabled = true;
      setStatus('正在发送验证码，请稍候…', '');
      try {
        var res = await sendCode(email, app);
        setStatus('验证码已发送至 ' + email + '（5 分钟内有效，如未看到请检查垃圾箱）', 'ok');
        startCooldown((res && res.cooldown) || 60);
        codeInput.focus();
      } catch (err) {
        if (err && err.retryAfter) startCooldown(err.retryAfter);
        else sendBtn.disabled = false;
        setStatus((err && err.message) || '发送失败，请稍后重试', 'err');
      }
    });

    box.querySelector('#wc-sso-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      var email = emailInput.value.trim().toLowerCase();
      var code = codeInput.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus('请输入有效的邮箱地址', 'err');
        return;
      }
      if (!/^\d{6}$/.test(code)) {
        setStatus('请输入 6 位数字验证码', 'err');
        codeInput.focus();
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = '正在验证…';
      setStatus('', '');
      try {
        var result = await verifyCode(email, code, app);
        setStatus('登录成功！', 'ok');
        cleanup();
        if (typeof opts.onSuccess === 'function') opts.onSuccess(result.user);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = '登录并同步进度';
        setStatus((err && err.message) || '验证码错误或已失效', 'err');
      }
    });

    setTimeout(function () { emailInput.focus(); }, 30);
  }

  if (global.document && typeof global.document.addEventListener === 'function') {
    global.document.addEventListener('visibilitychange', function () {
      if (global.document.visibilityState !== 'visible') return;
      var bridge = getNativeBridge();
      if (!bridge || typeof bridge.getUpdatedAt !== 'function') return;
      try {
        var ts = Number(bridge.getUpdatedAt()) || 0;
        if (ts !== readSeenTs()) void getSession(true);
      } catch (_) {}
    });
  }

  global.WorldCornerAuth = {
    getCurrentUser: function () { return cachedUser; },
    isDeveloper: function () { return Boolean(cachedUser && cachedIsDeveloper); },
    getSession: getSession,
    sendCode: sendCode,
    verifyCode: verifyCode,
    logout: logout,
    pullSync: pullSync,
    pushSync: pushSync,
    openModal: openModal
  };
})(window);
