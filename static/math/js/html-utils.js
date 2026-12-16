/* Shared HTML-escaping helper for Math Quest pages, loaders and tests. */
(function (global) {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  global.MathHtml = { escapeHtml: escapeHtml };
})(typeof window !== 'undefined' ? window : globalThis);
