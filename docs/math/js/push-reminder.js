/* 数学冒险每日提醒：Web Push 订阅（试点） */
(function () {
  'use strict';
  var API = 'https://api.worldcorner.xyz/community/api/push';
  var APP = 'math';

  function urlB64ToUint8Array(base64) {
    var padding = '='.repeat((4 - (base64.length % 4)) % 4);
    var b64 = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(b64);
    var arr = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
    return arr;
  }

  function supported() {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  }

  function makeButton() {
    var btn = document.createElement('button');
    btn.id = 'wc-push-reminder-btn';
    btn.type = 'button';
    btn.style.cssText = 'position:fixed;right:14px;bottom:86px;z-index:9999;' +
      'background:#58CC02;color:#fff;border:none;border-radius:999px;' +
      'padding:10px 16px;font-size:14px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer';
    document.body.appendChild(btn);
    return btn;
  }

  function setState(btn, text, disabled) {
    btn.textContent = text;
    btn.disabled = !!disabled;
    btn.style.opacity = disabled ? '0.6' : '1';
  }

  async function currentSubscription() {
    var reg = await navigator.serviceWorker.ready;
    return reg.pushManager.getSubscription();
  }

  async function subscribe() {
    var keyResp = await fetch(API + '/vapid-public-key');
    if (!keyResp.ok) throw new Error('backend-not-ready');
    var keyData = await keyResp.json();
    var permission = await Notification.requestPermission();
    if (permission !== 'granted') throw new Error('permission-denied');
    var reg = await navigator.serviceWorker.ready;
    var sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlB64ToUint8Array(keyData.publicKey)
    });
    var resp = await fetch(API + '/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        app: APP,
        subscription: sub.toJSON(),
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai'
      })
    });
    if (!resp.ok) throw new Error('subscribe-failed');
  }

  async function unsubscribe() {
    var sub = await currentSubscription();
    if (!sub) return;
    await fetch(API + '/unsubscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ app: APP, endpoint: sub.endpoint })
    }).catch(function () {});
    await sub.unsubscribe();
  }

  async function init() {
    if (!supported()) return;
    var btn = makeButton();
    var sub = null;
    try { sub = await currentSubscription(); } catch (e) { /* ignore */ }
    setState(btn, sub ? '🔔 每日提醒已开（点此关闭）' : '🔔 开启每日提醒', false);
    btn.addEventListener('click', async function () {
      setState(btn, '处理中…', true);
      try {
        var existing = await currentSubscription();
        if (existing) {
          await unsubscribe();
          setState(btn, '🔔 开启每日提醒', false);
        } else {
          await subscribe();
          setState(btn, '🔔 每日提醒已开（点此关闭）', false);
        }
      } catch (e) {
        var msg = '🔔 开启每日提醒';
        if (e && e.message === 'permission-denied') msg = '通知权限被拒绝，请在浏览器设置里允许';
        else if (e && e.message === 'backend-not-ready') msg = '提醒服务还没上线，稍后再试';
        setState(btn, msg, false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
