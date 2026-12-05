/* Opt-in, first-party aggregate timing. No account, session ID, or answer data. */
(function (w, d) {
  'use strict';
  var el = d.getElementById('wc-engagement-choice');
  if (!el || !/^https:\/\/(?:www\.)?worldcorner\.xyz$/.test(w.location.origin)) return;
  var app = el.getAttribute('data-app');
  var key = 'wc.aggregate-timing.v1.' + app;
  var current = '', start = null, live = true, allowed = false;
  var path = w.location.pathname;
  try { path = decodeURIComponent(path); } catch (_) { path = ''; }
  function configure() { try { allowed = localStorage.getItem(key) === 'yes'; } catch (_) { allowed = false; } el.checked = allowed; }
  function visible() { return d.visibilityState === 'visible' && live; }
  function begin() { if (allowed && visible() && current && start === null) start = performance.now(); }
  function finish() {
    if (start === null) return;
    var seconds = Math.min(900, Math.floor((performance.now() - start) / 1000));
    start = null;
    if (!allowed || seconds < 1) return;
    try {
      w.fetch('https://site.worldcorner.xyz/api/analytics/collect', {
        method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({ app: app, event: 'engagement', path: current, seconds: seconds })
      }).catch(function () {});
    } catch (_) {}
  }
  function stage(name) {
    if (name !== current) { finish(); current = name; }
    begin();
  }
  el.addEventListener('change', function () {
    try { localStorage.setItem(key, el.checked ? 'yes' : 'no'); } catch (_) {}
    if (el.checked) { configure(); begin(); }
    else { allowed = false; start = null; }
  });
  w.addEventListener('storage', function (e) {
    if (e.key !== key && e.key !== null) return;
    configure(); if (allowed) begin(); else start = null;
  });
  d.addEventListener('visibilitychange', function () { if (visible()) begin(); else finish(); });
  w.addEventListener('pagehide', function () { live = false; finish(); });
  w.addEventListener('pageshow', function () { live = true; configure(); begin(); });
  configure();
  if (app === 'math') {
    var stages = /^(map|league|review|syllabus|profile|lesson|quiz|complete|out-of-hearts|party-lobby|party-race|party-result)$/;
    w.WCMathTiming = function (name) { if (stages.test(name)) stage('/math/' + name + '/'); };
    w.WCMathTiming('map');
  } else if (app === 'worldcorner' && path.length <= 160 && /^\/(en\/)?(?:(?:posts|inner|audiobook|collections|downloads|skills|pitfalls|about)(?:\/[\p{L}\p{M}\p{N}_-]+)*\/?|(?:archives|graph|search)\/?)?$/u.test(path)) {
    stage(path);
  }
})(window, document);
