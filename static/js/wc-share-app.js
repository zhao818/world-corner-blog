(() => {
  'use strict';
  const apps = Object.freeze({
    worldcorner: ['世界一隅', 'https://worldcorner.xyz/downloads/apps/#worldcorner-app'],
    math: ['数学冒险', 'https://worldcorner.xyz/downloads/apps/#math-app'],
    collect: ['工程填报', 'https://worldcorner.xyz/downloads/apps/#collect-app'],
    litecad: ['轻图 CAD', 'https://worldcorner.xyz/downloads/litecad/']
  });
  const messages = {
    cn: {copy:'已复制应用链接。', fallback:'请长按链接复制。', close:'关闭', title:'分享应用', url:'应用公开链接'},
    en: {copy:'App link copied.', fallback:'Select and copy the link.', close:'Close', title:'Share app', url:'Public app link'}
  };

  // Use the first-party APK bridge, not Android browser/WebView user-agent markers.
  const officialAndroidApps = new Set([
    'xyz.worldcorner.audio', 'xyz.worldcorner.math', 'xyz.worldcorner.collect',
    'xyz.worldcorner.welder', 'xyz.worldcorner.litecad.preview'
  ]);
  function hideNativeDownloadPrompts() {
    try {
      const bridge = window.WorldCornerNativeSso;
      if (typeof bridge?.getAppInfo !== 'function') return;
      const info = JSON.parse(bridge.getAppInfo());
      if (!officialAndroidApps.has(info?.appId)) return;
      for (const link of document.querySelectorAll('[data-wc-web-download]')) link.hidden = true;
    } catch {
      // If app identity is not available, keep the web download available.
    }
  }
  hideNativeDownloadPrompts();
  window.addEventListener('pageshow', hideNativeDownloadPrompts);

  function notice(text) {
    let el = document.getElementById('wc-app-share-notice');
    if (!el) {
      el = document.createElement('p');
      el.id = 'wc-app-share-notice';
      el.className = 'wc-app-share-notice';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.append(el);
    }
    el.textContent = text;
    el.hidden = false;
    clearTimeout(notice.timer);
    notice.timer = setTimeout(() => { el.hidden = true; }, 3000);
  }

  function copyLegacy(url) {
    const field = document.createElement('textarea');
    field.value = url;
    field.readOnly = true;
    field.className = 'wc-app-share-copy-buffer';
    field.setAttribute('aria-hidden', 'true');
    const focused = document.activeElement;
    document.body.append(field);
    field.select();
    try { return Boolean(document.execCommand('copy')); }
    catch { return false; }
    finally {
      field.remove();
      if (focused && focused !== document.body) focused.focus();
    }
  }

  function manualCopy(url, lang, trigger) {
    const dialog = document.createElement('dialog');
    dialog.className = 'wc-app-share-dialog';
    dialog.setAttribute('aria-label', lang.title);
    const message = document.createElement('p');
    message.textContent = lang.fallback;
    const input = document.createElement('input');
    input.type = 'url';
    input.readOnly = true;
    input.value = url;
    input.setAttribute('aria-label', lang.url);
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = lang.close;
    close.addEventListener('click', () => {
      if (typeof dialog.close === 'function') dialog.close();
      else { dialog.remove(); trigger.focus(); }
    });
    dialog.addEventListener('close', () => { dialog.remove(); trigger.focus(); }, {once:true});
    dialog.append(message, input, close);
    document.body.append(dialog);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    input.focus();
    input.select();
  }

  async function share(button) {
    const key = button.getAttribute('data-wc-share-app');
    if (!Object.prototype.hasOwnProperty.call(apps, key) || button.disabled) return;
    const [title, url] = apps[key];
    const lang = document.documentElement.lang.toLowerCase().startsWith('en') ? messages.en : messages.cn;
    button.disabled = true;
    try {
      if (typeof navigator.share === 'function') {
        try { await navigator.share({title, url}); return; }
        catch (error) { if (error && error.name === 'AbortError') return; }
      }
      try { await navigator.clipboard.writeText(url); notice(lang.copy); }
      catch {
        if (copyLegacy(url)) notice(lang.copy);
        else manualCopy(url, lang, button);
      }
    } finally { button.disabled = false; }
  }
  // Capture only the named button, not application shortcuts or clicks in the canvas.
  document.addEventListener('click', (event) => {
    const button = event.target instanceof Element && event.target.closest('button[data-wc-share-app]');
    if (button) void share(button);
  });
})();
