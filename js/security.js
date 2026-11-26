// nua✦ Cinema — small security helpers (loaded before everything else).
(function () {
  const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  // Escape any user-supplied text before putting it inside an innerHTML template.
  window.escapeHTML = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return MAP[c]; });
  };
  // Block javascript:/vbscript:/non-image data: URLs in user-supplied links.
  window.safeUrl = function (u) {
    u = String(u == null ? '' : u).trim();
    return /^(javascript|vbscript|data:(?!image\/))/i.test(u) ? '' : u;
  };
})();
