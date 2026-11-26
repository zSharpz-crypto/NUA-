/* nua✦ Cinema — site settings + admin-added movies (shared by the main site and pages/admin.html).
   DEMO: stored in THIS browser only (localStorage). For a real site, move to the Supabase
   `site_settings` table (see supabase/schema.sql) so the settings apply to every visitor. */
(function () {
  'use strict';
  const KEY = 'nua_site_settings_v1', MOVIES_KEY = 'nua_custom_movies_v1', PEOPLE_KEY = 'nua_custom_people_v1', LINKS_KEY = 'nua_custom_links_v1', REL_KEY = 'nua_custom_related_v1';
  const DEFAULTS = { maintenanceBanner: '', allowSignups: true, freeUpgrade: true, allowWorks: true, allowPosts: true };
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };

  const Site = {
    DEFAULTS,
    all() { return Object.assign({}, DEFAULTS, read(KEY, {})); },
    get(k) { return Site.all()[k]; },
    set(patch) {
      const next = Object.assign(Site.all(), patch);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) { return false; }
      Site.applyBanner();
      return true;
    },
    customMovies() { const l = read(MOVIES_KEY, []); return Array.isArray(l) ? l : []; },
    saveCustomMovies(list) { try { localStorage.setItem(MOVIES_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } },
    // Adds admin-created movies to the live MOVIES array (skips ones already present).
    appendCustomMovies(movies) {
      Site.customMovies().forEach((m) => { if (m && m.id && !movies.some((x) => x.id === m.id)) movies.push(m); });
    },
    // ---- admin-added people (actors, directors, producers, writers) ----
    customPeople() {
      const ok = (v) => typeof v === 'string' && (/^https:\/\//i.test(v) || /^data:image\/(jpeg|svg\+xml)[;,]/.test(v)) && v.length < 200000;
      const l = read(PEOPLE_KEY, []);
      return (Array.isArray(l) ? l : []).filter((p) => p && typeof p.name === 'string' && p.name.trim()).map((p) => ({
        name: p.name.trim().slice(0, 80), type: String(p.type || 'Actor').slice(0, 80), gender: p.gender === 'F' || p.gender === 'M' ? p.gender : '',
        avatar: ok(p.avatar) ? p.avatar : '', bio: String(p.bio || '').slice(0, 800),
        notableWorks: (Array.isArray(p.notableWorks) ? p.notableWorks : []).map((w) => String(w).slice(0, 120)).slice(0, 12), custom: true
      }));
    },
    saveCustomPeople(list) { try { localStorage.setItem(PEOPLE_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } },
    // Adds admin-created people to PEOPLE_DB; the admin's entry wins over an auto-generated one with the same name.
    appendCustomPeople(db) {
      Site.customPeople().forEach((p) => {
        const key = Object.keys(db).find((k) => k.toLowerCase() === p.name.toLowerCase()) || p.name;
        db[key] = Object.assign({}, db[key] || {}, p, { name: key });
      });
    },
    // ---- admin links: which person worked on which movie, and in what role ----
    LINK_ROLES: ['Actor', 'Director', 'Writer', 'Producer'],
    customLinks() {
      const l = read(LINKS_KEY, []);
      return (Array.isArray(l) ? l : []).filter((x) => x && typeof x.movieId === 'string' && typeof x.person === 'string' && Site.LINK_ROLES.indexOf(x.role) >= 0)
        .map((x) => ({ movieId: x.movieId.slice(0, 80), person: x.person.slice(0, 80), role: x.role, character: String(x.character || '').slice(0, 80) }));
    },
    saveCustomLinks(list) { try { localStorage.setItem(LINKS_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } },
    // Applies the links to the live data so the movie page, the People page and a person's film list all agree.
    // Only fills gaps and adds entries; it never overwrites a director/writer that is already set. Safe to call repeatedly.
    applyLinks(movies, db) {
      const fallback = (window.NUA_BASE_PATH || '') + 'assets/images/avatar-1.jpg';
      Site.customLinks().forEach((l) => {
        const m = movies.find((x) => x.id === l.movieId); if (!m) return;
        const key = Object.keys(db).find((k) => k.toLowerCase() === l.person.toLowerCase()); if (!key) return;
        const name = db[key].name || key, same = (a) => String(a).trim().toLowerCase() === name.toLowerCase();
        m.cast = m.cast || []; m.producers = m.producers || [];
        const addCast = (role, type) => { if (!m.cast.some((c) => same(c.name) && c.type === type)) m.cast.push({ name: name, role: role, type: type, img: db[key].avatar || fallback }); };
        if (l.role === 'Actor') addCast(l.character || 'Cast', '(Actor)');
        else if (l.role === 'Producer') { if (!m.producers.some(same)) m.producers.push(name); }
        else {
          const f = l.role === 'Director' ? 'director' : 'writer';
          if (!m[f] || m[f] === '—') m[f] = name; else if (!same(m[f])) addCast(l.role, '(' + l.role + ')');
        }
      });
    },
    // ---- related movies: pairs of movie ids that belong together (shown both ways) ----
    customRelated() {
      const l = read(REL_KEY, []);
      return (Array.isArray(l) ? l : []).filter((x) => x && typeof x.a === 'string' && typeof x.b === 'string' && x.a !== x.b).map((x) => ({ a: x.a.slice(0, 80), b: x.b.slice(0, 80) }));
    },
    saveCustomRelated(list) { try { localStorage.setItem(REL_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } },
    applyRelated(movies) {
      movies.forEach((m) => { m.relatedIds = []; });
      const byId = (id) => movies.find((m) => m.id === id);
      Site.customRelated().forEach((r) => {
        const A = byId(r.a), B = byId(r.b); if (!A || !B) return;
        if (A.relatedIds.indexOf(B.id) < 0) A.relatedIds.push(B.id);
        if (B.relatedIds.indexOf(A.id) < 0) B.relatedIds.push(A.id);
      });
    },
    applyBanner() {
      if (!document.body) return;
      let el = document.getElementById('nuaSiteBanner');
      const msg = String(Site.get('maintenanceBanner') || '').trim();
      if (!msg) { if (el) el.remove(); return; }
      if (!el) {
        el = document.createElement('div');
        el.id = 'nuaSiteBanner';
        el.setAttribute('role', 'status');
        el.className = 'w-full bg-nua-gold text-nua-bg text-center text-xs sm:text-sm font-medium px-4 py-2';
        document.body.prepend(el);
      }
      el.textContent = msg;   // textContent: admin text is never parsed as HTML
    }
  };
  window.NuaSite = Site;
  window.addEventListener('DOMContentLoaded', Site.applyBanner);
})();
