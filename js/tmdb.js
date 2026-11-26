// nua✦ Cinema — TMDB data layer. Works with NO key (does nothing, demo movies stay).
// Set NUA_CONFIG.TMDB_KEY in js/config.js and the whole site switches to live TMDB data.
(function () {
  const C = window.NUA_CONFIG || {};
  const enabled = !!C.TMDB_KEY;
  const IMG = C.IMG || 'https://image.tmdb.org/t/p/';
  const TTL = 10 * 60 * 1000;           // sessionStorage cache lifetime
  const FLAG_KEY = 'nua_tmdb_flags_v1';  // per-movie user flags (watched/liked/watchlist/reviews)
  const GENRES = { 28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western' };

  const isTmdb = (m) => String(m.id).indexOf('tmdb-') === 0;
  const asset = (p) => (typeof resolveAssetPath === 'function' ? resolveAssetPath(p) : p);

  async function api(path, params) {
    const q = new URLSearchParams(Object.assign({ language: C.LANG || 'th-TH' }, params || {}));
    const headers = {};
    const cacheKey = 'nua_tmdb:' + path + '?' + q.toString();   // built before the key is added
    try {
      const c = JSON.parse(sessionStorage.getItem(cacheKey));
      if (c && Date.now() - c.t < TTL) return c.d;
    } catch (e) { /* ignore */ }
    if (C.TMDB_KEY.length > 40) headers.Authorization = 'Bearer ' + C.TMDB_KEY; else q.set('api_key', C.TMDB_KEY);
    const r = await fetch(C.TMDB_BASE + path + '?' + q.toString(), { headers });
    if (!r.ok) throw new Error('TMDB ' + r.status);
    const d = await r.json();
    try { sessionStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), d })); } catch (e) { /* quota */ }
    return d;
  }

  const getTrending = async () => (await api('/trending/movie/week')).results || [];
  const searchMovies = async (q) => (await api('/search/movie', { query: q, include_adult: 'false' })).results || [];
  const getMovie = (id) => api('/movie/' + id, { append_to_response: 'credits,videos', include_video_language: 'th,en,null' });

  function fmtDate(d) {
    if (!d) return '—';
    const t = new Date(d + 'T00:00:00Z');
    return isNaN(t) ? d : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  }

  // Map a TMDB movie (list item OR detail+credits) to the exact shape the existing render code expects.
  function toNuaMovie(t) {
    const credits = t.credits || {};
    const crew = credits.crew || [];
    const dir = crew.find((p) => p.job === 'Director');
    const wri = crew.find((p) => /Writer|Screenplay/.test(p.job));
    const ids = t.genres ? t.genres.map((g) => g.id) : (t.genre_ids || []);
    const genres = ids.map((id) => GENRES[id]).filter(Boolean);
    const year = parseInt((t.release_date || '').slice(0, 4), 10) || 0;
    const avatar = asset('assets/images/avatar-1.jpg');
    const poster = t.poster_path ? IMG + 'w500' + t.poster_path : asset('assets/images/poster-flow.jpg');
    const cast = (credits.cast || []).slice(0, 8).map((p) => ({
      name: p.name, role: p.character || 'Cast', type: '(Actor)', gender: p.gender === 1 ? 'F' : p.gender === 2 ? 'M' : undefined,
      img: p.profile_path ? IMG + 'w185' + p.profile_path : avatar
    }));
    if (dir) cast.push({ name: dir.name, role: 'Director', type: '(Director)', img: dir.profile_path ? IMG + 'w185' + dir.profile_path : avatar });
    const producers = [];
    crew.forEach((c) => { if (c.job === 'Producer' && producers.indexOf(c.name) < 0 && producers.length < 4) producers.push(c.name); });
    const trailer = ((t.videos || {}).results || []).find((v) => v.site === 'YouTube' && v.type === 'Trailer');
    const votes = t.vote_count || 0;
    return {
      id: 'tmdb-' + t.id,
      tmdbId: t.id,
      title: t.title || t.original_title || 'Untitled',
      year: year,
      genres: genres,
      genreLine: [year || '', genres.slice(0, 3).join(' / ')].filter(Boolean).join(' • '),
      score: Math.round((t.vote_average || 0) * 10) / 10,
      reviewsCountText: 'from ' + (votes >= 1000 ? Math.round(votes / 1000) + 'K' : votes) + ' reviews',
      poster: poster,
      detailPoster: t.poster_path ? IMG + 'w780' + t.poster_path : poster,
      backdrop: t.backdrop_path ? IMG + 'w1280' + t.backdrop_path : '',
      director: dir ? dir.name : '—',
      writer: wri ? wri.name : '—',
      producers: producers,
      studio: (t.production_companies || [])[0] ? t.production_companies[0].name : '—',
      releaseDate: fmtDate(t.release_date),
      runtime: t.runtime ? t.runtime + ' mins' : '—',
      watched: false, liked: false, inWatchlist: false,
      synopsis: t.overview || 'ยังไม่มีเรื่องย่อภาษาไทยสำหรับเรื่องนี้',
      synopsisExtra: t.tagline || 'ข้อมูลภาพยนตร์จาก TMDB',
      cast: cast,
      featuredReview: { quote: 'ยังไม่มีรีวิวเด่น — เป็นคนแรกที่รีวิวเรื่องนี้!', author: 'nua✦', avatar: avatar },
      reviews: [],
      bts: [],
      trailerKey: trailer ? trailer.key : null,
      _detailed: !!t.credits
    };
  }

  // --- user flags (kept locally until Supabase user_movie_flags is wired in) ---
  function loadFlags() { try { return JSON.parse(localStorage.getItem(FLAG_KEY)) || {}; } catch (e) { return {}; } }
  function applyFlags(m) { const f = loadFlags()[m.id]; if (f) Object.assign(m, f); return m; }
  function saveFlags(movies) {
    try {
      const out = {};
      movies.forEach((m) => {
        if (m.watched || m.liked || m.inWatchlist || (m.reviews && m.reviews.length)) {
          out[m.id] = { watched: !!m.watched, liked: !!m.liked, inWatchlist: !!m.inWatchlist, reviews: m.reviews || [] };
        }
      });
      localStorage.setItem(FLAG_KEY, JSON.stringify(out));
    } catch (e) { /* ignore */ }
  }

  // Replace demo movies with live trending (set KEEP_DEMO_DATA: true in config.js to keep the demo movies too).
  async function hydrate() {
    if (!enabled) return false;
    try {
      const list = await getTrending();
      if (!list.length) return false;
      const keepDemo = !!C.KEEP_DEMO_DATA;   // false: demo movies/people are replaced by live TMDB data
      const local = keepDemo ? MOVIES.filter((m) => !isTmdb(m)) : [];
      const live = list.map(toNuaMovie).map(applyFlags);
      // fetch cast/crew for the top titles so the People page has data right away
      await Promise.all(live.slice(0, C.PREFETCH_DETAILS || 8).map(enrich));
      if (!keepDemo && typeof PEOPLE_DB !== 'undefined') PEOPLE_DB = {};
      MOVIES.length = 0;
      live.concat(local).forEach((m) => MOVIES.push(m));
      return true;
    } catch (e) {
      console.warn('[nua] TMDB unavailable, using local data:', e.message);
      return false;
    }
  }

  const needsDetail = (m) => enabled && isTmdb(m) && !m._detailed && !m._detailFailed;
  async function enrich(m) {
    if (!needsDetail(m)) return m;
    try {
      const full = toNuaMovie(await getMovie(m.tmdbId));
      const keep = { watched: m.watched, liked: m.liked, inWatchlist: m.inWatchlist, reviews: m.reviews, featuredReview: m.featuredReview };
      Object.assign(m, full, keep);
      m._detailed = true;
    } catch (e) { m._detailFailed = true; }
    return m;
  }

  // Make sure a movie opened by URL (?id=tmdb-123) exists even if it isn't in trending.
  async function ensure(id) {
    if (!enabled || String(id).indexOf('tmdb-') !== 0) return false;
    if (MOVIES.some((m) => m.id === id)) return true;
    try { MOVIES.push(applyFlags(toNuaMovie(await getMovie(String(id).slice(5))))); return true; } catch (e) { return false; }
  }

  async function mergeSearch(q) {
    if (!enabled || !q || q.length < 2) return false;
    try {
      let added = false;
      (await searchMovies(q)).forEach((t) => {
        const id = 'tmdb-' + t.id;
        if (!MOVIES.some((m) => m.id === id)) { MOVIES.push(applyFlags(toNuaMovie(t))); added = true; }
      });
      return added;
    } catch (e) { return false; }
  }

  // TMDB terms require attribution when their API is used.
  if (enabled) {
    window.addEventListener('DOMContentLoaded', function () {
      const p = document.createElement('p');
      p.className = 'text-[11px] text-nua-muted text-center py-3';
      p.innerHTML = 'This product uses the <a class="text-nua-gold hover:underline" href="https://www.themoviedb.org/" target="_blank" rel="noopener">TMDB</a> API but is not endorsed or certified by TMDB.';
      (document.querySelector('footer') || document.body).appendChild(p);
    });
  }

  window.NuaTMDB = { enabled, toNuaMovie, getTrending, searchMovies, getMovie, hydrate, enrich, needsDetail, ensure, mergeSearch, saveFlags, applyFlags };
})();
