/* nua✦ Cinema — Admin Console (pages/admin.html). Separate from the main site.
   DEMO: the admin check is a UI gate and data lives in this browser. Real protection = Supabase RLS (supabase/schema.sql). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => window.escapeHTML(String(s == null ? '' : s));
  const C = window.NUA_CONFIG || {};
  const A = () => window.NuaAuth;
  // data.js declares these with const (not on window), so reach them by bare name.
  const getMovies = () => (typeof MOVIES !== 'undefined' ? MOVIES : []);
  const getThreads = () => (typeof COMMUNITY_THREADS !== 'undefined' ? COMMUNITY_THREADS : []);
  let editMovieId = '', editPerson = '', editLink = -1, editRel = -1;
  let users = [], userFilter = 'all', userQuery = '', editable = true, armed = '', toastTimer = null;
  window.showToast = (m) => {   // auth.js uses a global showToast when present
    const t = $('adminToast'); if (!t) return;
    t.textContent = m; t.classList.remove('hidden');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), 2600);
  };
  const fmtDate = (ms) => (ms ? new Date(ms).toLocaleDateString() : '—');
  const ago = (ms) => {
    if (!ms) return '—';
    const m = Math.round((Date.now() - ms) / 60000);
    return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago';
  };

  // ---------- gate ----------
  function gate() {
    const a = A(); if (!a) return;
    const ok = a.isLoggedIn && a.isAdmin;
    $('adminGate').classList.toggle('hidden', ok);
    $('adminApp').classList.toggle('hidden', !ok);
    if (!ok) {
      $('adminGateMsg').textContent = !a.isLoggedIn ? 'Sign in with an admin account to continue.' : 'This account is not an admin.';
      $('adminGateBtn').textContent = !a.isLoggedIn ? 'Sign in' : 'Switch account';
      return;
    }
    $('adminWho').textContent = a.name;
    $('adminModeBadge').textContent = a.mode === 'supabase' ? 'Supabase' : 'Demo mode';
    refreshAll();
  }
  async function refreshAll() { await loadUsers(); renderStats(); renderUsers(); renderMovies(); renderPeople(); renderLinks(); renderSettings(); runStatus(); }

  // ---------- tabs ----------
  function showTab(name) {
    ['overview', 'users', 'movies', 'people', 'links', 'settings'].forEach((t) => $('tab-' + t).classList.toggle('hidden', t !== name));
    document.querySelectorAll('.admin-tab').forEach((b) => {
      b.className = b.dataset.adminTab === name ? 'admin-tab nav-active pb-2.5 font-medium whitespace-nowrap' : 'admin-tab text-nua-muted hover:text-nua-gold pb-2.5 font-medium whitespace-nowrap';
    });
  }

  // ---------- status ----------
  const timed = async (fn) => { const t = performance.now(); try { const r = await fn(); return { ok: r.ok !== false, ms: Math.round(performance.now() - t), info: r.info || '' }; } catch (e) { return { ok: false, ms: Math.round(performance.now() - t), info: 'unreachable' }; } };
  function card(title, state, detail) {
    const col = state === 'ok' ? 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10' : state === 'warn' ? 'text-amber-300 border-amber-500/40 bg-amber-500/10' : state === 'off' ? 'text-nua-muted border-nua-border bg-[#0b1811]' : 'text-red-300 border-red-500/40 bg-red-500/10';
    const label = state === 'ok' ? 'Online' : state === 'warn' ? 'Check' : state === 'off' ? 'Not set up' : 'Down';
    return `<div class="glass-card rounded-xl p-4 space-y-2"><div class="flex items-center justify-between"><span class="text-xs text-nua-muted">${esc(title)}</span><span class="px-2 py-0.5 rounded-full text-[10px] border ${col}">${label}</span></div><div class="text-sm text-nua-text">${esc(detail)}</div></div>`;
  }
  async function runStatus() {
    const box = $('statusCards'); box.innerHTML = '<div class="text-xs text-nua-muted col-span-full">Checking…</div>';
    const cards = [];
    const site = await timed(async () => { const r = await fetch('../index.html', { method: 'HEAD', cache: 'no-store' }); return { ok: r.ok, info: 'HTTP ' + r.status }; });
    cards.push(card('Website', site.ok ? 'ok' : 'bad', site.ok ? `Responding · ${site.ms} ms` : 'Could not load index.html'));
    if (C.SUPABASE_URL && C.SUPABASE_ANON_KEY) {
      const sp = await timed(async () => { const r = await fetch(C.SUPABASE_URL.replace(/\/$/, '') + '/auth/v1/health', { headers: { apikey: C.SUPABASE_ANON_KEY } }); return { ok: r.ok }; });
      cards.push(card('Database & login (Supabase)', sp.ok ? 'ok' : 'bad', sp.ok ? `Healthy · ${sp.ms} ms` : 'Not responding'));
    } else cards.push(card('Database & login (Supabase)', 'off', 'Demo mode — accounts live in this browser'));
    if (C.TMDB_KEY) {
      const tm = await timed(async () => { const r = await fetch(C.TMDB_BASE + '/configuration?api_key=' + encodeURIComponent(C.TMDB_KEY)); return { ok: r.ok }; });
      cards.push(card('Movie data (TMDB)', tm.ok ? 'ok' : 'bad', tm.ok ? `Connected · ${tm.ms} ms` : 'Key rejected or unreachable'));
    } else cards.push(card('Movie data (TMDB)', 'off', 'No API key — using demo movies'));
    let st = 'Unknown';
    try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); st = `${(e.usage / 1048576).toFixed(1)} MB used of ${(e.quota / 1048576 / 1024).toFixed(1)} GB`; } } catch (e) {}
    cards.push(card('Browser storage', 'ok', st));
    box.innerHTML = cards.join('');
    $('statusChecked').textContent = 'Checked ' + new Date().toLocaleTimeString();
  }

  // ---------- users + stats ----------
  async function loadUsers() {
    const r = await A().admin.listUsers();
    if (!r.ok) { users = []; $('userNote').textContent = r.error; $('userNote').classList.remove('hidden'); return; }
    users = r.users; editable = r.editable;
    const note = $('userNote');
    note.textContent = 'Supabase mode: this list is read-only here. Change plans/roles in the Supabase dashboard (the browser is not allowed to — that is what keeps NUA+ secure).';
    note.classList.toggle('hidden', editable);
  }
  const isPlus = (u) => u.role === 'admin' || u.tier === 'vip';
  async function countWorks() {
    try {
      const db = await new Promise((res, rej) => { const r = indexedDB.open('nua_works_v1', 1); r.onupgradeneeded = () => r.result.createObjectStore('works', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
      return await new Promise((res, rej) => { const q = db.transaction('works', 'readonly').objectStore('works').count(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
    } catch (e) { return null; }
  }
  async function renderStats() {
    const day = 86400000, now = Date.now();
    const plus = users.filter((u) => u.tier === 'vip' && u.role !== 'admin').length, admins = users.filter((u) => u.role === 'admin').length;
    const normal = users.filter((u) => u.role !== 'admin' && u.tier !== 'vip').length;
    const works = await countWorks();
    const stats = [
      ['Registered users', users.length], ['Normal users', normal], ['NUA+ members', plus], ['Admins', admins],
      ['Active · 24 h', users.filter((u) => now - u.lastSeen < day).length], ['Active · 7 days', users.filter((u) => now - u.lastSeen < 7 * day).length],
      ['New · 7 days', users.filter((u) => now - u.createdAt < 7 * day && u.createdAt).length], ['Movies in catalog', getMovies().length],
      ['Community threads', getThreads().length], ['Works submitted', works == null ? '—' : works], ['Movies you added', window.NuaSite.customMovies().length], ['People you added', window.NuaSite.customPeople().length], ['Movie–person links', window.NuaSite.customLinks().length]
    ];
    $('statCards').innerHTML = stats.map(([l, v]) => `<div class="glass-card rounded-xl p-4"><div class="text-[11px] text-nua-muted">${esc(l)}</div><div class="font-editorial text-3xl text-nua-text mt-1">${esc(v)}</div></div>`).join('');
    const total = normal + plus || 1;
    $('splitFree').style.width = Math.round(normal / total * 100) + '%';
    $('splitVip').style.width = Math.round(plus / total * 100) + '%';
    $('splitLabel').textContent = `${normal} normal · ${plus} NUA+ (admins not counted)`;
  }
  function renderUsers() {
    const counts = { all: users.length, free: users.filter((u) => u.role !== 'admin' && u.tier !== 'vip').length, vip: users.filter((u) => u.role !== 'admin' && u.tier === 'vip').length, admin: users.filter((u) => u.role === 'admin').length };
    const defs = [['all', 'All'], ['free', 'Normal'], ['vip', 'NUA+'], ['admin', 'Admins']];
    $('userFilters').innerHTML = defs.map(([k, l]) => `<button type="button" data-user-filter="${k}" class="px-4 py-1.5 rounded-full text-xs font-medium transition ${k === userFilter ? 'bg-nua-gold text-nua-bg' : 'bg-[#0d1d15] text-nua-muted hover:text-nua-gold border border-nua-border'}">${l} <span class="opacity-70">${counts[k]}</span></button>`).join('');
    const q = userQuery;
    const list = users.filter((u) => (userFilter === 'all' || (userFilter === 'admin' ? u.role === 'admin' : userFilter === 'vip' ? u.role !== 'admin' && u.tier === 'vip' : u.role !== 'admin' && u.tier !== 'vip'))
      && (!q || (u.name + ' ' + u.email + ' ' + u.id).toLowerCase().includes(q)));
    const meEmail = A().user && A().user.email;
    $('userRows').innerHTML = list.length ? list.map((u) => {
      const plan = u.role === 'admin' ? '<span class="px-2 py-0.5 rounded-full text-[10px] bg-nua-gold/15 text-nua-gold border border-nua-gold/30">NUA+ (admin)</span>' : u.tier === 'vip' ? '<span class="px-2 py-0.5 rounded-full text-[10px] bg-nua-gold/15 text-nua-gold border border-nua-gold/30">♛ NUA+</span>' : '<span class="px-2 py-0.5 rounded-full text-[10px] border border-nua-border text-nua-muted">Normal</span>';
      const self = u.email && u.email === meEmail;
      const btn = (act, label, danger) => `<button type="button" data-user-act="${act}" data-user-id="${esc(u.id)}" class="px-2.5 py-1 rounded-full text-[11px] border transition ${danger ? 'border-red-500/40 text-red-400 hover:bg-red-500/10' : 'border-nua-gold/40 text-nua-gold hover:bg-nua-gold/10'}">${label}</button>`;
      const acts = !editable ? '<span class="text-[11px] text-nua-muted">read-only</span>' : self ? '<span class="text-[11px] text-nua-muted">you</span>'
        : [btn('tier', u.tier === 'vip' ? 'Remove NUA+' : 'Give NUA+'), btn('role', u.role === 'admin' ? 'Remove admin' : 'Make admin'), btn('del', 'Delete', true)].join(' ');
      return `<tr class="border-b border-nua-border/60"><td class="px-4 py-3"><div class="font-medium text-nua-text">${esc(u.name)}</div><div class="text-[11px] text-nua-muted">${esc(u.email || u.id.slice(0, 8) + '…')}</div></td><td class="px-3 py-3">${plan}</td><td class="px-3 py-3 text-xs">${esc(u.role)}</td><td class="px-3 py-3 text-xs text-nua-muted">${fmtDate(u.createdAt)}</td><td class="px-3 py-3 text-xs text-nua-muted">${ago(u.lastSeen)}</td><td class="px-4 py-3 text-right whitespace-nowrap space-x-1">${acts}</td></tr>`;
    }).join('') : '<tr><td colspan="6" class="px-4 py-10 text-center text-nua-muted text-sm">No users match.</td></tr>';
  }
  async function userAction(btn) {
    const id = btn.dataset.userId, act = btn.dataset.userAct, u = users.find((x) => x.id === id); if (!u) return;
    if (act === 'del') {
      if (armed !== id + act) { armed = id + act; btn.textContent = 'Click again to delete'; return; }
      armed = ''; const r = await A().admin.remove(id); showToast(r.ok ? 'User deleted' : r.error);
    } else {
      const patch = act === 'tier' ? { tier: u.tier === 'vip' ? 'free' : 'vip' } : { role: u.role === 'admin' ? 'user' : 'admin' };
      const r = await A().admin.update(id, patch); showToast(r.ok ? 'Updated' : r.error);
    }
    await loadUsers(); renderStats(); renderUsers();
  }

  // ---------- edit-mode helper shared by the movie / person / link / related forms ----------
  function setEditMode(formId, cancelId, on, addLabel) {
    const btn = $(formId).querySelector('[type=submit]'); btn.textContent = on ? 'Save changes' : addLabel;
    $(cancelId).classList.toggle('hidden', !on);
    $(formId).classList.toggle('ring-1', on); $(formId).classList.toggle('ring-nua-gold/60', on);
    if (on) $(formId).scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- movies ----------
  const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="500" height="750" viewBox="0 0 500 750"><rect width="500" height="750" fill="#0e1e15"/><g fill="none" stroke="#d4b475" stroke-width="6" opacity=".6"><rect x="150" y="270" width="200" height="210" rx="12"/><path d="M150 330h200M200 270v-30M300 270v-30"/></g></svg>');
  function loadImage(file) {
    return new Promise((res, rej) => { const url = URL.createObjectURL(file); const im = new Image(); im.onload = () => { URL.revokeObjectURL(url); res(im); }; im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); }; im.src = url; });
  }
  async function posterFromFile(file) {
    if (file.size > 8 * 1024 * 1024) throw new Error('Poster is over 8 MB.');
    const im = await loadImage(file);
    const w = Math.min(500, im.naturalWidth), h = Math.round(im.naturalHeight * w / im.naturalWidth);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    cv.getContext('2d').drawImage(im, 0, 0, w, h);
    return cv.toDataURL('image/jpeg', 0.82);
  }
  function renderMovies() {
    const list = window.NuaSite.customMovies();
    $('movieCount').textContent = `${getMovies().length} movies in catalog`;
    $('customMovieList').innerHTML = list.length ? list.map((m) => `
      <div class="flex items-center gap-3"><img src="${esc(m.poster)}" alt="" class="w-10 h-14 rounded object-cover border border-nua-border" />
        <div class="flex-1 min-w-0"><div class="text-sm font-medium truncate">${esc(m.title)} <span class="text-nua-muted text-xs">${esc(m.year)}</span></div><div class="text-[11px] text-nua-muted truncate">${esc(m.genreLine)}</div></div>
        <a href="movie-detail.html?id=${encodeURIComponent(m.id)}" class="text-xs text-nua-gold hover:text-nua-goldLight">View ↗</a>
        <button type="button" data-movie-edit="${esc(m.id)}" class="px-2.5 py-1 rounded-full text-[11px] border border-nua-gold/40 text-nua-gold hover:bg-nua-gold/10 transition">Edit</button>
        <button type="button" data-movie-del="${esc(m.id)}" class="px-2.5 py-1 rounded-full text-[11px] border border-red-500/40 text-red-400 hover:bg-red-500/10 transition">Delete</button></div>`).join('')
      : '<p class="text-sm text-nua-muted">Nothing added yet.</p>';
  }
  function cancelMovieEdit() { editMovieId = ''; $('movieForm').reset(); $('movieError').textContent = ''; setEditMode('movieForm', 'movieCancel', false, 'Add movie'); }
  function startMovieEdit(id) {
    const m = window.NuaSite.customMovies().find((x) => x.id === id); if (!m) return;
    editMovieId = id; $('movieForm').reset(); $('movieError').textContent = '';
    $('mTitle').value = m.title; $('mYear').value = m.year; $('mGenres').value = (m.genres || []).join(', ');
    $('mDirector').value = m.director === '—' ? '' : m.director; $('mWriter').value = m.writer === '—' ? '' : m.writer; $('mStudio').value = m.studio === '—' ? '' : m.studio;
    $('mRuntime').value = parseInt(m.runtime, 10) || ''; $('mRelease').value = m.releaseDate === m.year ? '' : m.releaseDate; $('mSynopsis').value = m.synopsis;
    $('movieError').textContent = 'Editing — leave the poster boxes empty to keep the current poster.'; $('movieError').className = 'text-xs text-nua-muted';
    setEditMode('movieForm', 'movieCancel', true, 'Add movie');
  }
  async function onAddMovie(e) {
    e.preventDefault();
    const err = $('movieError'); err.textContent = ''; err.className = 'text-xs text-red-400';
    const title = $('mTitle').value.trim(), year = $('mYear').value.trim(), synopsis = $('mSynopsis').value.trim();
    if (!title || !/^\d{4}$/.test(year) || !synopsis) { err.textContent = 'Title, a 4-digit year and a synopsis are required.'; return; }
    const editing = editMovieId ? window.NuaSite.customMovies().find((m) => m.id === editMovieId) : null;
    let poster = editing ? editing.poster : PLACEHOLDER; const f = $('mPoster').files[0], url = $('mPosterUrl').value.trim();
    try {
      if (f) poster = await posterFromFile(f);
      else if (url) { if (!/^https:\/\//i.test(url)) throw new Error('Poster URL must start with https://'); poster = url; }
    } catch (ex) { err.textContent = ex.message === 'bad image' ? 'That file is not a readable image.' : ex.message; return; }
    const genres = $('mGenres').value.split(',').map((g) => g.trim()).filter(Boolean).slice(0, 6);
    const runtime = $('mRuntime').value.trim();
    const movie = {
      id: 'custom-' + Date.now().toString(36), title: title.slice(0, 120), year, genres,
      genreLine: year + (genres.length ? ' • ' + genres.join(' / ') : ''), score: 0, reviewsCountText: 'no reviews yet',
      poster, detailPoster: poster, director: $('mDirector').value.trim() || '—', writer: $('mWriter').value.trim() || '—', producers: [],
      studio: $('mStudio').value.trim() || '—', releaseDate: $('mRelease').value.trim() || year, runtime: /^\d{1,3}$/.test(runtime) ? runtime + ' mins' : '—',
      watched: false, liked: false, inWatchlist: false, synopsis, synopsisExtra: '', cast: [],
      featuredReview: { quote: '', author: '', avatar: '' }, reviews: [], bts: []
    };
    const list = window.NuaSite.customMovies();
    if (editing) {
      const keys = ['title', 'year', 'genres', 'genreLine', 'poster', 'detailPoster', 'director', 'writer', 'studio', 'releaseDate', 'runtime', 'synopsis'];
      const patch = {}; keys.forEach((k) => { patch[k] = movie[k]; });
      const i = list.findIndex((m) => m.id === editing.id); list[i] = Object.assign({}, editing, patch);
      if (!window.NuaSite.saveCustomMovies(list)) { err.textContent = 'Browser storage is full — try a smaller poster.'; return; }
      const live = getMovies().find((m) => m.id === editing.id); if (live) Object.assign(live, patch);
      cancelMovieEdit(); showToast('Movie updated'); renderMovies(); renderLinks(); renderStats(); return;
    }
    list.unshift(movie);
    if (!window.NuaSite.saveCustomMovies(list)) { err.textContent = 'Browser storage is full — try a smaller poster or delete a movie.'; return; }
    if (!getMovies().some((m) => m.id === movie.id)) getMovies().push(movie);
    $('movieForm').reset(); showToast('Movie added to the catalog'); renderMovies(); renderLinks(); renderStats();
  }

  // ---------- people ----------
  const getPeopleDb = () => (typeof PEOPLE_DB !== 'undefined' ? PEOPLE_DB : {});
  const initialAvatar = (name) => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="#0e1e15"/><text x="150" y="190" font-size="130" text-anchor="middle" fill="#d4b475" font-family="Georgia,serif">${esc(/^[\p{L}\p{N}]$/u.test([...String(name).trim()][0] || '') ? [...String(name).trim()][0].toUpperCase() : '?')}</text></svg>`);
  async function personPhotoFromFile(file) {
    if (file.size > 5 * 1024 * 1024) throw new Error('Photo is over 5 MB.');
    const im = await loadImage(file), S = 300, side = Math.min(im.naturalWidth, im.naturalHeight);
    const cv = document.createElement('canvas'); cv.width = cv.height = S;
    cv.getContext('2d').drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2, side, side, 0, 0, S, S);
    return cv.toDataURL('image/jpeg', 0.82);
  }
  function renderPeople() {
    const list = window.NuaSite.customPeople();
    $('peopleCount').textContent = `${Object.keys(getPeopleDb()).length} people in directory`;
    $('customPeopleList').innerHTML = list.length ? list.map((p) => `
      <div class="flex items-center gap-3"><img src="${esc(p.avatar || initialAvatar(p.name))}" alt="" class="w-11 h-11 rounded-full object-cover border border-nua-border" />
        <div class="flex-1 min-w-0"><div class="text-sm font-medium truncate">${esc(p.name)}</div><div class="text-[11px] text-nua-muted truncate">${esc(p.type)}</div></div>
        <button type="button" data-person-edit="${esc(p.name)}" class="px-2.5 py-1 rounded-full text-[11px] border border-nua-gold/40 text-nua-gold hover:bg-nua-gold/10 transition">Edit</button>
        <button type="button" data-person-del="${esc(p.name)}" class="px-2.5 py-1 rounded-full text-[11px] border border-red-500/40 text-red-400 hover:bg-red-500/10 transition">Delete</button></div>`).join('')
      : '<p class="text-sm text-nua-muted">Nothing added yet.</p>';
  }
  function cancelPersonEdit() { editPerson = ''; $('peopleForm').reset(); $('peopleError').textContent = ''; setEditMode('peopleForm', 'peopleCancel', false, 'Add person'); }
  function startPersonEdit(name) {
    const p = window.NuaSite.customPeople().find((x) => x.name === name); if (!p) return;
    editPerson = name; $('peopleForm').reset();
    $('pName').value = p.name; $('pGender').value = p.gender; $('pBio').value = p.bio; $('pWorks').value = p.notableWorks.join('\n');
    const t = p.type.toLowerCase(); document.querySelectorAll('#pRoles input').forEach((i) => { i.checked = t.includes(i.value.toLowerCase()); });
    $('peopleError').textContent = 'Editing — leave the photo boxes empty to keep the current photo.'; $('peopleError').className = 'text-xs text-nua-muted';
    setEditMode('peopleForm', 'peopleCancel', true, 'Add person');
  }
  async function onAddPerson(e) {
    e.preventDefault();
    const err = $('peopleError'); err.textContent = ''; err.className = 'text-xs text-red-400';
    const name = $('pName').value.trim().replace(/\s+/g, ' ');
    const roles = [...document.querySelectorAll('#pRoles input:checked')].map((i) => i.value);
    if (name.length < 2) { err.textContent = 'Please enter the full name.'; return; }
    if (!roles.length) { err.textContent = 'Pick at least one role.'; return; }
    const list = window.NuaSite.customPeople();
    if (list.some((p) => p.name.toLowerCase() === name.toLowerCase() && p.name !== editPerson)) { err.textContent = 'You already added this person.'; return; }
    const oldP = editPerson ? list.find((p) => p.name === editPerson) : null;
    let avatar = ''; const f = $('pPhoto').files[0], url = $('pPhotoUrl').value.trim();
    try {
      if (f) avatar = await personPhotoFromFile(f);
      else if (url) { if (!/^https:\/\//i.test(url)) throw new Error('Photo URL must start with https://'); avatar = url; }
    } catch (ex) { err.textContent = ex.message === 'bad image' ? 'That file is not a readable image.' : ex.message; return; }
    const person = {
      name, type: roles.join(' / '), gender: $('pGender').value, avatar: avatar || initialAvatar(name),
      bio: $('pBio').value.trim() || 'สมาชิกวงการภาพยนตร์ในระบบ nua✦',
      notableWorks: $('pWorks').value.split(/\n/).map((w) => w.trim()).filter(Boolean).slice(0, 12)
    };
    if (oldP) {
      if (!avatar) person.avatar = /^data:image\/svg/.test(oldP.avatar) ? initialAvatar(name) : oldP.avatar;   // keep the photo unless replaced
      list[list.indexOf(oldP)] = person;
      const db = getPeopleDb(); const ok = Object.keys(db).find((k) => k.toLowerCase() === oldP.name.toLowerCase()); if (ok && db[ok] && db[ok].custom) delete db[ok];
      if (oldP.name !== name) {   // keep links pointing at the renamed person
        const lk = window.NuaSite.customLinks(); lk.forEach((l) => { if (l.person === oldP.name) l.person = name; }); window.NuaSite.saveCustomLinks(lk);
      }
    } else list.unshift(person);
    if (!window.NuaSite.saveCustomPeople(list)) { err.textContent = 'Browser storage is full — try a smaller photo or delete a person.'; return; }
    window.NuaSite.appendCustomPeople(getPeopleDb()); window.NuaSite.applyLinks(getMovies(), getPeopleDb());
    const wasEdit = !!oldP; editPerson = ''; $('peopleForm').reset(); setEditMode('peopleForm', 'peopleCancel', false, 'Add person');
    showToast(wasEdit ? 'Person updated' : 'Person added to the directory'); renderPeople(); renderLinks(); renderStats();
  }

  // ---------- links (movie <-> person) ----------
  let linkQuery = '';
  const movieLabel = (m) => `${m.title}${m.year ? ' (' + m.year + ')' : ''}`;
  function renderLinks() {
    const movies = getMovies(), db = getPeopleDb(), links = window.NuaSite.customLinks();
    const sel = $('lMovie'), keep = sel.value;
    sel.innerHTML = '<option value="">Choose a movie…</option>' + movies.map((m) => `<option value="${esc(m.id)}">${esc(movieLabel(m))}</option>`).join('');
    if (keep) sel.value = keep;
    $('lPeopleList').innerHTML = Object.keys(db).sort((a, b) => a.localeCompare(b)).map((n) => `<option value="${esc(n)}"></option>`).join('');
    $('linkCount').textContent = `${links.length} link${links.length === 1 ? '' : 's'}`;
    const title = (id) => { const m = movies.find((x) => x.id === id); return m ? movieLabel(m) : null; };
    const rows = links.map((l, i) => ({ l, i, t: title(l.movieId) })).filter((r) => !linkQuery || `${r.t || ''} ${r.l.person} ${r.l.role}`.toLowerCase().includes(linkQuery));
    // related-movie pickers + list
    ['rMovie', 'rOther'].forEach((id) => { const el = $(id), k = el.value; el.innerHTML = '<option value="">Choose a movie…</option>' + movies.map((m) => `<option value="${esc(m.id)}">${esc(movieLabel(m))}</option>`).join(''); if (k) el.value = k; });
    const rels = window.NuaSite.customRelated();
    $('relList').innerHTML = rels.length ? rels.map((r, i) => `
      <div class="flex items-center gap-3 text-sm"><div class="flex-1 min-w-0 truncate"><span class="font-medium">${esc(title(r.a) || 'Removed movie')}</span> <span class="text-nua-gold">↔</span> <span class="font-medium">${esc(title(r.b) || 'Removed movie')}</span></div>
        <button type="button" data-rel-edit="${i}" class="px-2.5 py-1 rounded-full text-[11px] border border-nua-gold/40 text-nua-gold hover:bg-nua-gold/10 transition">Edit</button>
        <button type="button" data-rel-del="${i}" class="px-2.5 py-1 rounded-full text-[11px] border border-red-500/40 text-red-400 hover:bg-red-500/10 transition">Remove</button></div>`).join('')
      : '<p class="text-xs text-nua-muted">No related movies linked yet.</p>';
    $('linkList').innerHTML = rows.length ? rows.map(({ l, i, t }) => `
      <div class="flex items-center gap-3 text-sm">
        <div class="flex-1 min-w-0"><span class="font-medium">${esc(l.person)}</span> <span class="text-nua-muted">·</span> <span class="text-nua-gold">${esc(l.role)}${l.character ? ' as ' + esc(l.character) : ''}</span>
          <div class="text-[11px] text-nua-muted truncate">${t ? esc(t) : 'Movie no longer in the catalog'}</div></div>
        ${t ? `<a href="movie-detail.html?id=${encodeURIComponent(l.movieId)}" class="text-xs text-nua-gold hover:text-nua-goldLight">View ↗</a>` : ''}
        <button type="button" data-link-edit="${i}" class="px-2.5 py-1 rounded-full text-[11px] border border-nua-gold/40 text-nua-gold hover:bg-nua-gold/10 transition">Edit</button>
        <button type="button" data-link-del="${i}" class="px-2.5 py-1 rounded-full text-[11px] border border-red-500/40 text-red-400 hover:bg-red-500/10 transition">Remove</button></div>`).join('')
      : `<p class="text-sm text-nua-muted">${links.length ? 'No links match.' : 'No links yet.'}</p>`;
  }
  function cancelLinkEdit() { editLink = -1; $('linkForm').reset(); $('lCharWrap').classList.remove('hidden'); $('linkError').textContent = ''; setEditMode('linkForm', 'linkCancel', false, 'Add link'); }
  function startLinkEdit(i) {
    const l = window.NuaSite.customLinks()[i]; if (!l) return;
    editLink = i; $('lMovie').value = l.movieId; $('lPerson').value = l.person; $('lRole').value = l.role; $('lChar').value = l.character;
    $('lCharWrap').classList.toggle('hidden', l.role !== 'Actor'); $('linkError').textContent = '';
    setEditMode('linkForm', 'linkCancel', true, 'Add link');
  }
  function cancelRelEdit() { editRel = -1; $('relForm').reset(); $('relError').textContent = ''; setEditMode('relForm', 'relCancel', false, 'Add related'); }
  function onAddRel(e) {
    e.preventDefault(); const err = $('relError'); err.textContent = '';
    const a = $('rMovie').value, b = $('rOther').value;
    if (!a || !b) { err.textContent = 'Choose both movies.'; return; }
    if (a === b) { err.textContent = 'Pick two different movies.'; return; }
    const list = window.NuaSite.customRelated();
    if (list.some((r, i) => i !== editRel && ((r.a === a && r.b === b) || (r.a === b && r.b === a)))) { err.textContent = 'These movies are already linked.'; return; }
    if (editRel >= 0) list[editRel] = { a, b }; else list.push({ a, b });
    if (!window.NuaSite.saveCustomRelated(list)) { err.textContent = 'Browser storage is full.'; return; }
    window.NuaSite.applyRelated(getMovies()); const was = editRel >= 0; cancelRelEdit(); showToast(was ? 'Related movies updated' : 'Related movies linked ✓'); renderLinks();
  }
  function onAddLink(e) {
    e.preventDefault();
    const err = $('linkError'); err.textContent = '';
    const movieId = $('lMovie').value, typed = $('lPerson').value.trim(), role = $('lRole').value;
    const db = getPeopleDb(), key = Object.keys(db).find((k) => k.toLowerCase() === typed.toLowerCase());
    if (!movieId) { err.textContent = 'Choose a movie.'; return; }
    if (!key) { err.textContent = 'That person is not in the directory yet — add them on the People tab first.'; return; }
    const list = window.NuaSite.customLinks();
    if (list.some((l, i) => i !== editLink && l.movieId === movieId && l.person.toLowerCase() === key.toLowerCase() && l.role === role)) { err.textContent = 'This link already exists.'; return; }
    const item = { movieId, person: key, role, character: role === 'Actor' ? $('lChar').value.trim() : '' }, was = editLink >= 0;
    if (was) list[editLink] = item; else list.push(item);
    if (!window.NuaSite.saveCustomLinks(list)) { err.textContent = 'Browser storage is full.'; return; }
    window.NuaSite.applyLinks(getMovies(), db);
    editLink = -1; $('lPerson').value = ''; $('lChar').value = ''; setEditMode('linkForm', 'linkCancel', false, 'Add link');
    showToast(was ? 'Link updated — reload other pages to see the change' : 'Linked ✓'); renderLinks(); renderStats();
  }

  // ---------- settings ----------
  const TOGGLES = [
    ['allowSignups', 'Allow new sign-ups', 'Turn off to stop new accounts from registering.'],
    ['freeUpgrade', 'Free NUA+ upgrade (demo)', 'Demo only: lets any member switch to NUA+ for free. Turn off once payments exist.'],
    ['allowWorks', 'Allow work submissions', 'Members can submit scripts, photos and projects on the NUA+ page.'],
    ['allowPosts', 'Allow community posts', 'Members can start discussions in the Community Lounge.']
  ];
  function renderSettings() {
    const s = window.NuaSite.all();
    $('settingToggles').innerHTML = TOGGLES.map(([k, t, d]) => `
      <label class="flex items-center justify-between gap-4 px-5 py-4 cursor-pointer">
        <span><span class="block text-sm font-semibold">${esc(t)}</span><span class="block text-xs text-nua-muted">${esc(d)}</span></span>
        <input type="checkbox" data-setting="${k}" ${s[k] ? 'checked' : ''} class="w-5 h-5 accent-[#d4b475] shrink-0" /></label>`).join('');
    $('bannerInput').value = s.maintenanceBanner || '';
  }

  window.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.admin-tab').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.adminTab)));
    $('adminGateBtn').addEventListener('click', async () => { const a = A(); if (a.isLoggedIn) await a.signOut(); a.openLogin(); });
    $('adminSignOut').addEventListener('click', () => A().signOut());
    $('statusRefresh').addEventListener('click', runStatus);
    $('userSearch').addEventListener('input', (e) => { userQuery = e.target.value.trim().toLowerCase(); renderUsers(); });
    $('movieForm').addEventListener('submit', onAddMovie);
    $('peopleForm').addEventListener('submit', onAddPerson);
    $('linkForm').addEventListener('submit', onAddLink);
    $('relForm').addEventListener('submit', onAddRel);
    $('movieCancel').addEventListener('click', cancelMovieEdit); $('peopleCancel').addEventListener('click', cancelPersonEdit);
    $('linkCancel').addEventListener('click', cancelLinkEdit); $('relCancel').addEventListener('click', cancelRelEdit);
    $('lRole').addEventListener('change', () => $('lCharWrap').classList.toggle('hidden', $('lRole').value !== 'Actor'));
    $('linkSearch').addEventListener('input', (e) => { linkQuery = e.target.value.trim().toLowerCase(); renderLinks(); });
    $('bannerSave').addEventListener('click', () => { window.NuaSite.set({ maintenanceBanner: $('bannerInput').value.trim().slice(0, 200) }); showToast('Banner saved'); });
    document.addEventListener('click', async (e) => {
      const f = e.target.closest('[data-user-filter]'); if (f) { userFilter = f.dataset.userFilter; renderUsers(); return; }
      const a = e.target.closest('[data-user-act]'); if (a) { userAction(a); return; }
      const me = e.target.closest('[data-movie-edit]'); if (me) { startMovieEdit(me.dataset.movieEdit); return; }
      const pe = e.target.closest('[data-person-edit]'); if (pe) { startPersonEdit(pe.dataset.personEdit); return; }
      const le = e.target.closest('[data-link-edit]'); if (le) { startLinkEdit(Number(le.dataset.linkEdit)); return; }
      const re = e.target.closest('[data-rel-edit]');
      if (re) { const r = window.NuaSite.customRelated()[Number(re.dataset.relEdit)]; if (r) { editRel = Number(re.dataset.relEdit); $('rMovie').value = r.a; $('rOther').value = r.b; $('relError').textContent = ''; setEditMode('relForm', 'relCancel', true, 'Add related'); } return; }
      const rd = e.target.closest('[data-rel-del]');
      if (rd) {
        if (armed !== 'r:' + rd.dataset.relDel) { armed = 'r:' + rd.dataset.relDel; rd.textContent = 'Click again'; return; }
        armed = ''; const all = window.NuaSite.customRelated(); all.splice(Number(rd.dataset.relDel), 1);
        window.NuaSite.saveCustomRelated(all); window.NuaSite.applyRelated(getMovies()); showToast('Removed'); cancelRelEdit(); renderLinks(); return;
      }
      const ld = e.target.closest('[data-link-del]');
      if (ld) {
        if (armed !== 'l:' + ld.dataset.linkDel) { armed = 'l:' + ld.dataset.linkDel; ld.textContent = 'Click again'; return; }
        armed = ''; const all = window.NuaSite.customLinks(); all.splice(Number(ld.dataset.linkDel), 1);
        window.NuaSite.saveCustomLinks(all); if (editLink >= 0) cancelLinkEdit(); showToast('Link removed — reload other pages to see it gone'); renderLinks(); renderStats(); return;
      }
      const pd = e.target.closest('[data-person-del]');
      if (pd) {
        const nm = pd.dataset.personDel;
        if (armed !== 'p:' + nm) { armed = 'p:' + nm; pd.textContent = 'Click again'; return; }
        armed = '';
        window.NuaSite.saveCustomPeople(window.NuaSite.customPeople().filter((p) => p.name !== nm));
        { const db = getPeopleDb(), k = Object.keys(db).find((x) => x.toLowerCase() === nm.toLowerCase()); if (k && db[k] && db[k].custom) delete db[k]; }
        if (editPerson) cancelPersonEdit(); showToast('Person removed'); renderPeople(); renderLinks(); renderStats(); return;
      }
      const d = e.target.closest('[data-movie-del]');
      if (d) {
        if (armed !== d.dataset.movieDel) { armed = d.dataset.movieDel; d.textContent = 'Click again'; return; }
        armed = ''; const id = d.dataset.movieDel;
        window.NuaSite.saveCustomMovies(window.NuaSite.customMovies().filter((m) => m.id !== id));
        { const i = getMovies().findIndex((m) => m.id === id); if (i >= 0) getMovies().splice(i, 1); }
        if (editMovieId) cancelMovieEdit(); showToast('Movie removed'); renderMovies(); renderLinks(); renderStats();
      }
    });
    document.addEventListener('change', (e) => {
      const t = e.target.closest('[data-setting]'); if (!t) return;
      window.NuaSite.set({ [t.dataset.setting]: t.checked }); showToast('Saved');
    });
    gate();
    if (A()) A().onChange(gate);
  });
})();
