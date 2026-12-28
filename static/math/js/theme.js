'use strict';
/* 数学冒险外观：浅色 / 深色 / 护眼 / 跟随系统。选择存 localStorage，不动主进度存档。 */
(function () {
  var KEY = 'mq_theme_v1';
  var CHOICES = ['light', 'dark', 'sepia', 'system'];
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function stored() {
    try {
      var v = localStorage.getItem(KEY);
      return CHOICES.indexOf(v) >= 0 ? v : 'light';
    } catch (e) { return 'light'; }
  }
  function resolve(choice) {
    if (choice === 'system') return media && media.matches ? 'dark' : 'light';
    return choice;
  }
  function apply(choice) {
    var theme = resolve(choice);
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-theme-choice', choice);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0f172a' : theme === 'sepia' ? '#f7f0dd' : '#58CC02');
    var buttons = document.querySelectorAll('.theme-option[data-theme-choice]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', buttons[i].getAttribute('data-theme-choice') === choice ? 'true' : 'false');
    }
  }
  function choose(choice) {
    if (CHOICES.indexOf(choice) < 0) return;
    try { localStorage.setItem(KEY, choice); } catch (e) { /* 存不了就只本次生效 */ }
    apply(choice);
  }

  apply(stored());
  if (media && media.addEventListener) {
    media.addEventListener('change', function () { if (stored() === 'system') apply('system'); });
  }
  document.addEventListener('DOMContentLoaded', function () {
    apply(stored());
    var buttons = document.querySelectorAll('.theme-option[data-theme-choice]');
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () { choose(btn.getAttribute('data-theme-choice')); });
      })(buttons[i]);
    }
  });
  window.MathTheme = { choose: choose, current: stored };
})();
