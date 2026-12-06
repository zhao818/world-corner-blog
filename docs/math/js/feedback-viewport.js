(function () {
  'use strict';

  var overlay = document.getElementById('play-overlay');
  var drawer = document.getElementById('feedback-drawer');
  if (!overlay || !drawer) return;
  var viewport = window.visualViewport;
  var frame = 0;

  function activeField() {
    var field = document.activeElement;
    return field && drawer.contains(field) && field.matches('textarea');
  }

  function reveal(field) {
    var drawerRect = drawer.getBoundingClientRect();
    var fieldRect = field.getBoundingClientRect();
    var room = drawerRect.height;
    var label = field.closest('label');
    var start = label ? label.getBoundingClientRect().top : fieldRect.top;
    if (fieldRect.bottom - start + 24 > room) start = fieldRect.top;
    if (fieldRect.bottom > drawerRect.bottom - 12 || start < drawerRect.top + 12) {
      drawer.scrollTop += room < fieldRect.height + 24
        ? fieldRect.top - drawerRect.top - 12
        : start - drawerRect.top - 12;
    }
  }

  function adjust() {
    frame = 0;
    var normalZoom = !viewport || Math.abs(viewport.scale - 1) <= 0.02;
    if (!overlay.hidden && normalZoom) {
      var vvHeight = viewport ? viewport.height : innerHeight;
      var vvTop = viewport ? viewport.offsetTop : 0;
      var kbdOpen = Boolean(viewport && vvHeight < innerHeight - 60);
      var compact = vvHeight <= 520;
      overlay.classList.toggle('vv-active', kbdOpen);
      overlay.classList.toggle('vv-compact', compact);
      if (kbdOpen) {
        overlay.style.setProperty('--vv-height', vvHeight + 'px');
        overlay.style.setProperty('--vv-top', vvTop + 'px');
      } else {
        overlay.style.removeProperty('--vv-height');
        overlay.style.removeProperty('--vv-top');
      }
    } else {
      overlay.classList.remove('vv-active', 'vv-compact');
      overlay.style.removeProperty('--vv-height');
      overlay.style.removeProperty('--vv-top');
    }

    var field = document.activeElement;
    // Do not treat user zoom as a keyboard, or move non-editor quiz screens.
    if (!activeField() || overlay.hidden || drawer.hidden || !normalZoom) {
      overlay.classList.remove('feedback-editing');
      overlay.style.removeProperty('--feedback-visible-height');
      overlay.style.removeProperty('--feedback-visible-top');
      return;
    }
    overlay.classList.add('feedback-editing');
    overlay.style.setProperty('--feedback-visible-height', (viewport ? viewport.height : innerHeight) + 'px');
    overlay.style.setProperty('--feedback-visible-top', (viewport ? viewport.offsetTop : 0) + 'px');
    reveal(field);
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(adjust);
  }

  // Run before the native focus scroll, and again as the keyboard animates.
  drawer.addEventListener('focusin', adjust);
  drawer.addEventListener('focusout', queue);
  // Keep the keyboard/layout steady between pressing a form action and its click.
  drawer.addEventListener('pointerdown', function (event) {
    if (activeField() && event.isPrimary && event.button === 0 &&
        event.target.closest('button')) event.preventDefault();
  });
  window.addEventListener('resize', queue, { passive: true });
  if (viewport) {
    viewport.addEventListener('resize', queue, { passive: true });
    viewport.addEventListener('scroll', queue, { passive: true });
  }
  // Saving/canceling can remove the focused field without a blur event.
  new MutationObserver(function () {
    if (overlay.classList.contains('feedback-editing')) queue();
  }).observe(drawer, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(queue).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
})();

