/* Separate, optional Android compatibility summaries; no IDs, paths or accounts. */
(function (w, d) {
  'use strict';
  var hook = d.getElementById('wc-engagement-choice');
  var bridge = w.WorldCornerAndroidDevice;
  if (!hook || !bridge || typeof bridge.postMessage !== 'function' ||
      w.location.origin !== 'https://worldcorner.xyz') return;
  var app = hook.getAttribute('data-app');
  if (!['math', 'worldcorner'].includes(app)) return;
  var endpoint = 'https://site.worldcorner.xyz/api/analytics/collect';
  var key = 'wc.android-brand.v1.' + app;
  var dayKey = key + '.day';
  var brands = {xiaomi:'小米',redmi:'红米',huawei:'华为',honor:'荣耀',oppo:'OPPO',vivo:'vivo',oneplus:'一加',realme:'真我',samsung:'三星',google:'Google',motorola:'摩托罗拉',lenovo:'联想',meizu:'魅族',zte:'中兴',other:'其他安卓品牌'};
  var pending = new Map(), serial = 0, sending = false, previewing = false;
  bridge.onmessage = function (e) {
    try {
      var data = JSON.parse(e.data), fn = pending.get(data.id);
      if (fn) { pending.delete(data.id); fn(data); }
    } catch (_) {}
  };
  function read(command) {
    return new Promise(function (resolve) {
      var id = String(++serial);
      pending.set(id, resolve);
      setTimeout(function () { if (pending.delete(id)) resolve(null); }, command === 'diagnosticPreview' ? 120000 : 2000);
      try { bridge.postMessage(JSON.stringify({ id: id, command: command })); }
      catch (_) { pending.delete(id); resolve(null); }
    });
  }
  function send(event, brand, model) {
    var payload = { app: app, event: event, brand: brand };
    if (model) payload.model = model;
    return w.fetch(endpoint, {method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
      headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload)})
      .then(function (res) { if (!res.ok) throw new Error('send failed'); return res.json(); })
      .then(function (res) { if (res.ok !== true) throw new Error('unconfirmed'); });
  }
  var area = d.createElement('div');
  area.className = 'wc-android-device';
  area.style.cssText = 'margin:8px auto;text-align:center;font-size:.85rem;max-width:36rem';
  var label = d.createElement('label'), check = d.createElement('input');
  check.type = 'checkbox';
  label.append(check, ' 允许统计手机品牌（默认关闭，不包含具体型号）');
  var diag = d.createElement('button'), status = d.createElement('span');
  diag.type = 'button'; diag.textContent = '预览设备诊断';
  diag.style.margin = '.4em .6em'; status.setAttribute('role', 'status');
  area.append(label, d.createElement('br'), diag, status);
  hook.closest('label').insertAdjacentElement('afterend', area);
  try { check.checked = w.localStorage.getItem(key) === 'yes'; } catch (_) {}
  function day() {
    return new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
  }
  async function report() {
    if (sending || !check.checked || d.visibilityState !== 'visible') return;
    try { if (w.localStorage.getItem(key) !== 'yes' || w.localStorage.getItem(dayKey) === day()) return; }
    catch (_) { return; }
    sending = true;
    try {
      var info = await read('brand');
      if (!info || !Object.hasOwn(brands, info.brand) || !check.checked ||
          w.localStorage.getItem(key) !== 'yes') return;
      await send('android_brand', info.brand);
      w.localStorage.setItem(dayKey, day());
    } catch (_) {} finally { sending = false; }
  }
  check.addEventListener('change', function () {
    try { w.localStorage.setItem(key, check.checked ? 'yes' : 'no'); }
    catch (_) { check.checked = false; }
    if (check.checked) void report();
  });
  d.addEventListener('visibilitychange', report);
  w.addEventListener('storage', function (e) {
    if (e.key === key || e.key === null) {
      try { check.checked = w.localStorage.getItem(key) === 'yes'; } catch (_) { check.checked = false; }
    }
  });
  diag.addEventListener('click', async function () {
    if (previewing) return;
    previewing = true; diag.disabled = true; status.textContent = '';
    try {
      var info = await read('diagnosticPreview');
      if (info && info.cancelled === true) return;
      if (!info || !Object.hasOwn(brands, info.brand) || typeof info.model !== 'string' ||
          !/^[A-Za-z0-9][A-Za-z0-9 ._()+-]{0,47}$/.test(info.model)) {
        status.textContent = '当前设备未提供可用型号。'; return;
      }
      await send('android_diagnostic', info.brand, info.model);
      status.textContent = '设备诊断已发送。';
    } catch (_) { status.textContent = '发送失败，未收到确认，可重试。'; }
    finally { previewing = false; diag.disabled = false; }
  });
  void report();
})(window, document);
