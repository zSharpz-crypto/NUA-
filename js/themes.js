/* nua✦ Cinema — theme switcher (loaded in <head> on every page so there is no colour flash).
   Every colour the site reads through Tailwind (nua-bg, nua-card, nua-gold, …) is a CSS variable
   set from the active theme below. The choice is saved in this browser (localStorage).

   TO ADD A THEME: copy the `nua` block, give it a new key, name and colours (hex), save. It then
   appears automatically under Account Settings → Appearance. */
(function () {
  'use strict';
  var KEY = 'nua_theme_v1';
  var THEMES = {
    nua: {
      name: 'NUA Green',
      desc: 'Deep green + gold (default)',
      colors: {
        bg: '#08120c', bgMid: '#08130e', bgEnd: '#07100b', glow: '#183625',
        surface: '#0b1811', card: '#0e1e15', cardHover: '#11271a', border: '#183122',
        gold: '#d4b475', goldLight: '#e5ca92', goldDark: '#a8894c',
        muted: '#92a094', text: '#f3efe6'
      }
    }
    // , myTheme: { name: '…', desc: '…', colors: { …same keys as above… } }
  };
  var DEFAULT = 'nua';

  function trip(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ''));
    if (!m) return null;
    var n = parseInt(m[1], 16);
    return ((n >> 16) & 255) + ' ' + ((n >> 8) & 255) + ' ' + (n & 255);
  }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function valid(id) { return Object.prototype.hasOwnProperty.call(THEMES, id); }

  var current = valid(stored()) ? stored() : DEFAULT;

  function apply(id) {
    var t = THEMES[valid(id) ? id : DEFAULT], root = document.documentElement;
    Object.keys(THEMES[DEFAULT].colors).forEach(function (k) {
      var v = trip(t.colors[k]) || trip(THEMES[DEFAULT].colors[k]);
      root.style.setProperty('--nua-' + k, v);
    });
    root.setAttribute('data-theme', valid(id) ? id : DEFAULT);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t.colors.bg || THEMES[DEFAULT].colors.bg);
  }

  window.NuaTheme = {
    list: function () { return Object.keys(THEMES).map(function (id) { return { id: id, name: THEMES[id].name, desc: THEMES[id].desc || '', colors: THEMES[id].colors }; }); },
    get current() { return current; },
    set: function (id) {
      if (!valid(id)) return false;
      current = id;
      try { localStorage.setItem(KEY, id); } catch (e) { /* private mode: applies for this visit only */ }
      apply(id);
      return true;
    }
  };
  apply(current);
  document.addEventListener('DOMContentLoaded', function () { apply(current); });
})();
