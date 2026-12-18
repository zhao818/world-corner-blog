/* 世界一隅每日文章提醒：订阅按钮（后端 site-reminders 通道未上线时优雅降级） */
(function () {
  'use strict';
  var supported = ('serviceWorker' in navigator) && !!window.PushManager && !!window.Notification;
  var API = 'https://site.worldcorner.xyz/site-reminders/v1/';
  var wrap = document.createElement('div');
  wrap.style.cssText = 'position:fixed;right:14px;bottom:76px;z-index:9999;text-align:right;font-size:14px';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.style.cssText = 'padding:8px 14px;border-radius:999px;border:1px solid #c9a227;background:#1b2a4a;color:#faf6ec;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.25)';
  var fold = document.createElement('button');
  fold.type = 'button';
  fold.style.cssText = 'margin-left:6px;padding:8px 10px;border-radius:999px;border:1px solid #ccc;background:#fff;color:#333;cursor:pointer';
  var msg = document.createElement('div');
  msg.style.cssText = 'margin-top:6px;max-width:260px;margin-left:auto;padding:8px 10px;border-radius:10px;background:#faf6ec;color:#333;border:1px solid #e5d9b8;text-align:left';
  var folded = true;
  try { folded = localStorage.getItem('wc_site_reminder_folded') !== '0'; } catch (_) {}
  function applyFold() {
    msg.style.display = folded ? 'none' : '';
    fold.textContent = folded ? '展开说明' : '收起说明';
  }
  fold.onclick = function () {
    folded = !folded;
    try { localStorage.setItem('wc_site_reminder_folded', folded ? '1' : '0'); } catch (_) {}
    applyFold();
  };
  btn.textContent = supported ? '🔔 开启每日文章提醒' : '🔔 每日文章提醒';
  msg.textContent = supported ? '每天一条：今日文章或深读，不多打扰。' : '当前打开方式不支持网页推送，请用 Chrome 打开 worldcorner.xyz 开启。';
  wrap.appendChild(btn); wrap.appendChild(fold); wrap.appendChild(msg);
  document.body.appendChild(wrap);
  applyFold();

  var state = null, reg = null, busy = false;
  function api(path, body) {
    return fetch(API + path, {
      method: 'POST', credentials: 'include', cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).catch(function () {
      throw new Error('network');
    }).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (d) { throw new Error(d.error || ('http ' + r.status)); });
      return r.json();
    });
  }
  function failureText(err, fallback) {
    var code = err && err.message;
    if (code === 'browser_subscription_in_use') return '此浏览器已绑定其他账号，请先切换回原账号关闭提醒。';
    if (code === 'notification_denied') return '通知授权失败，请在手机或浏览器设置中允许网站通知后重试。';
    if (code === 'network') return '网络异常，请检查网络连接后重试。';
    if (code === 'forbidden') return '登录状态已失效或当前账号未获授权，请重新登录后重试。';
    return fallback;
  }
  function render(s) {
    state = s;
    if (s.state === 'this_device') {
      btn.textContent = '本设备提醒已开启';
      msg.textContent = '本设备已开启。有新文章时发送，点击按钮可关闭本设备提醒。';
    } else {
      btn.textContent = '🔔 开启每日文章提醒';
      msg.textContent = '每天一条：今日文章或深读，不多打扰。';
    }
  }
  function refresh() {
    if (!supported) {
      // 内置浏览器/WebView 没有 PushManager：不静默隐藏，先问后台账号状态，
      // 已在其他设备开通就显示已开启，未开通才提示用 Chrome 开（与数学冒险一致）。
      return api('status', { endpoint: null }).then(function (s) {
        state = s;
        if (s.state === 'this_device' || s.state === 'other_device') {
          btn.textContent = '每日文章提醒已开启';
          msg.textContent = '每天一条今日文章/深读提醒。如需关闭，请在开通的 Chrome 里操作。';
        } else {
          btn.textContent = '🔔 每日文章提醒';
          msg.textContent = '当前打开方式不支持网页推送，请用 Chrome 打开 worldcorner.xyz 开启。';
        }
      }).catch(function (err) {
        state = null;
        btn.textContent = '🔔 每日文章提醒';
        msg.textContent = failureText(err, '当前打开方式不支持网页推送，请用 Chrome 打开 worldcorner.xyz 开启。');
      });
    }
    return navigator.serviceWorker.getRegistration('/').then(function (r) {
      reg = r;
      if (!r) throw new Error('no-sw');
      return r.pushManager.getSubscription();
    }).then(function (sub) {
      return api('status', { endpoint: sub ? sub.endpoint : null });
    }).then(render).catch(function (err) {
      btn.textContent = '🔔 开启每日文章提醒';
      msg.textContent = failureText(err, '提醒服务还没上线，敬请期待。');
      state = null;
    });
  }
  function showFailure(err) {
    busy = false; btn.disabled = false; folded = false; applyFold();
    msg.textContent = failureText(err, '操作未完成，请检查网络和登录状态后重试。');
  }
  btn.onclick = function () {
    if (!supported) { folded = false; applyFold(); refresh(); return; }
    if (busy) return;
    if (!state) { refresh(); return; }
    busy = true; btn.disabled = true;
    var done = function () { busy = false; btn.disabled = false; refresh(); };
    if (state.state !== 'this_device') {
      var perm;
      try {
        perm = Notification.requestPermission();
      } catch (e) {
        showFailure(new Error('notification_denied'));
        return;
      }
      Promise.resolve(perm).then(function (p) {
        if (p !== 'granted') throw new Error('notification_denied');
        return reg.pushManager.getSubscription().then(function (sub) {
          if (sub) return sub;
          var bytes = Uint8Array.from(atob(state.publicKey.replace(/-/g, '+').replace(/_/g, '/') + '='),
            function (c) { return c.charCodeAt(0); });
          return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes });
        }).then(function (sub) {
          return api('subscribe', { subscription: sub.toJSON() });
        }).then(done);
      }, function () {
        throw new Error('notification_denied');
      }).catch(showFailure);
    } else {
      api('unsubscribe', { revision: state.revision }).then(function () {
        return reg.pushManager.getSubscription();
      }).then(function (sub) {
        return sub ? sub.unsubscribe() : null;
      }).then(done).catch(showFailure);
    }
  };
  refresh();
})();
