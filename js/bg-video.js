/* nua✦ Cinema — looping background video (decoration only).
   Fixed behind all content, muted, not clickable. Loaded on every page; does not touch layout or other scripts.
   Files: assets/video/nua-bg.mp4 + nua-bg-poster.jpg. To remove: delete the <script src=".../bg-video.js"> line from the pages. */
(function () {
  'use strict';
  var me = document.currentScript;
  if (!me) return;
  var base = new URL('../assets/video/', me.src);
  var mp4 = new URL('nua-bg.mp4', base).href;
  var poster = new URL('nua-bg-poster.jpg', base).href;

  var wrap = document.createElement('div');
  wrap.setAttribute('aria-hidden', 'true');
  wrap.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:#08120c url("' + poster + '") center/cover no-repeat;';

  // Still image only when the visitor's system asks for reduced motion
  var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  if (!still) {
    var v = document.createElement('video');
    v.src = mp4;
    v.poster = poster;
    v.muted = true; v.defaultMuted = true;
    v.loop = true; v.autoplay = true;
    v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('disablepictureinpicture', '');
    v.tabIndex = -1;
    v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;';
    wrap.appendChild(v);
    var p = v.play();
    if (p && p.catch) p.catch(function () {
      var go = function () { v.play(); };
      ['click', 'touchstart', 'keydown', 'scroll'].forEach(function (e) { window.addEventListener(e, go, { once: true, passive: true }); });
    });
  }

  // soft dark veil so text stays readable over the artwork
  var veil = document.createElement('div');
  veil.style.cssText = 'position:absolute;inset:0;background:rgba(6,14,9,.28);';
  wrap.appendChild(veil);

  function add() { document.body.insertBefore(wrap, document.body.firstChild); }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
