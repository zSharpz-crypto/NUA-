// nua✦ Cinema — login + roles (guest / user / vip / admin).
// Mode "supabase": real accounts via Supabase Auth + a `profiles` table (see supabase/schema.sql).
// Mode "demo" (no Supabase keys): accounts live in THIS browser only. Fine for a demo, NOT secure —
// anyone can edit localStorage. Real protection comes from Supabase RLS on the server.
(function () {
  const C = window.NUA_CONFIG || {};
  const REMOTE = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY);
  const USERS_KEY = 'nua_demo_users_v1';
  const SESSION_KEY = 'nua_demo_session_v1';
  const base = window.NUA_BASE_PATH || '';
  const esc = window.escapeHTML;
  const state = { user: null, name: '', role: 'guest', tier: 'free', bio: '', avatar: '', avatarData: '', createdAt: 0 };
  const subs = [];
  let sb = null;
  let ready = false;

  const $ = (id) => document.getElementById(id);
  const toast = (m) => { if (typeof showToast === 'function') showToast(m); };

  // ---------- state ----------
  function setGuest() { state.user = null; state.name = ''; state.role = 'guest'; state.tier = 'free'; state.bio = ''; state.avatar = ''; state.avatarData = ''; state.createdAt = 0; }
  function emit() {
    try { isVipMember = state.role === 'admin' || state.tier === 'vip'; } catch (e) { /* data.js not loaded */ }
    applyUI();
    subs.forEach((f) => { try { f(state); } catch (e) { /* ignore */ } });
    if (typeof renderVipContent === 'function' && $('vipContentGrid')) renderVipContent();
  }

  // ---------- demo backend ----------
  const readUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (e) { return []; } };
  const writeUsers = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));
  const hex = (arr) => Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('');
  async function hashPw(salt, pw) {
    const data = new TextEncoder().encode(salt + ':' + pw);
    if (window.crypto && crypto.subtle) return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', data)));
    let h = 5381; data.forEach((b) => { h = ((h * 33) ^ b) >>> 0; }); return 'x' + h.toString(16);
  }
  // Uploaded profile photo: a small JPEG data URL made by the account page (256px). Re-checked on every read.
  const PHOTO_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
  const okPhoto = (v) => (typeof v === 'string' && v.length <= 150000 && PHOTO_RE.test(v)) ? v : '';
  const lsGet = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  function demoLoad() {
    const email = localStorage.getItem(SESSION_KEY);
    const u = readUsers().find((x) => x.email === email);
    if (!u) return setGuest();
    Object.assign(state, { user: { email: u.email }, name: u.name, role: u.role, tier: u.tier, bio: u.bio || '', avatar: u.avatar || '', avatarData: okPhoto(u.avatarData), createdAt: u.createdAt || 0 });
    if (!u.lastSeen || Date.now() - u.lastSeen > 300000) { const all = readUsers(); const me = all.find((x) => x.email === u.email); if (me) { me.lastSeen = Date.now(); writeUsers(all); } }
  }

  // ---------- supabase backend ----------
  function loadSupabaseLib() {
    return new Promise((res, rej) => {
      if (window.supabase) return res();
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      s.onload = res; s.onerror = () => rej(new Error('supabase-js failed to load'));
      document.head.appendChild(s);
    });
  }
  async function remoteProfile(session) {
    if (!session) return setGuest();
    const u = session.user;
    let role = 'user', tier = 'free';
    let name = (u.user_metadata && u.user_metadata.display_name) || (u.email || '').split('@')[0];
    try {
      const r = await sb.from('profiles').select('role,tier,display_name').eq('id', u.id).maybeSingle();
      if (r.data) { role = r.data.role; tier = r.data.tier; name = r.data.display_name || name; }
    } catch (e) { /* profiles table missing → treat as plain user */ }
    const md = u.user_metadata || {};
    Object.assign(state, { user: { email: u.email, id: u.id }, name, role, tier, bio: String(md.bio || '').slice(0, 160), avatar: /^[1-4]$/.test(md.avatar || '') ? md.avatar : '', avatarData: okPhoto(lsGet('nua_avatar_' + u.id)), createdAt: u.created_at ? Date.parse(u.created_at) : 0 });
  }

  async function init() {
    try {
      if (REMOTE) {
        await loadSupabaseLib();
        sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
        const s = await sb.auth.getSession();
        await remoteProfile(s.data.session);
        // setTimeout: never await Supabase calls inside this callback (known deadlock).
        sb.auth.onAuthStateChange((_evt, session) => setTimeout(() => remoteProfile(session).then(emit), 0));
      } else {
        demoLoad();
      }
    } catch (e) {
      console.warn('[nua] auth init failed:', e.message);
      setGuest();
    }
    ready = true;
    emit();
  }

  // ---------- actions ----------
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function validate(email, pw) {
    if (!EMAIL_RE.test(email)) return 'รูปแบบอีเมลไม่ถูกต้อง';
    if (!pw || pw.length < 8) return 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร';
    return '';
  }
  async function signUp(email, pw, name) {
    email = String(email || '').trim().toLowerCase();
    const bad = validate(email, pw); if (bad) return { ok: false, error: bad };
    name = String(name || '').trim() || email.split('@')[0];
    if (REMOTE && window.NuaSite && !NuaSite.get('allowSignups')) return { ok: false, error: 'ขณะนี้ปิดรับสมัครสมาชิกชั่วคราว' };
    if (REMOTE) {
      const r = await sb.auth.signUp({ email, password: pw, options: { data: { display_name: name } } });
      if (r.error) return { ok: false, error: r.error.message };
      return r.data.session ? { ok: true } : { ok: true, info: 'ส่งอีเมลยืนยันแล้ว กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ' };
    }
    const users = readUsers();
    if (users.length && window.NuaSite && !NuaSite.get('allowSignups')) return { ok: false, error: 'ขณะนี้ปิดรับสมัครสมาชิกชั่วคราว' };
    if (users.some((u) => u.email === email)) return { ok: false, error: 'อีเมลนี้ถูกใช้แล้ว' };
    const salt = hex(crypto.getRandomValues(new Uint8Array(8)));
    users.push({ email, name, salt, hash: await hashPw(salt, pw), role: users.length === 0 ? 'admin' : 'user', tier: 'free', createdAt: Date.now(), lastSeen: Date.now() });
    writeUsers(users); localStorage.setItem(SESSION_KEY, email); demoLoad(); emit();
    return { ok: true };
  }
  async function signIn(email, pw) {
    email = String(email || '').trim().toLowerCase();
    if (REMOTE) {
      const r = await sb.auth.signInWithPassword({ email, password: pw });
      return r.error ? { ok: false, error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' } : { ok: true };
    }
    const u = readUsers().find((x) => x.email === email);
    if (!u || u.hash !== await hashPw(u.salt, pw)) return { ok: false, error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' };
    localStorage.setItem(SESSION_KEY, email); demoLoad(); emit();
    return { ok: true };
  }
  async function signOut() {
    if (REMOTE) await sb.auth.signOut(); else localStorage.removeItem(SESSION_KEY);
    setGuest(); emit();
  }
  // Demo: flips the account to NUA+. Supabase: NUA+ is granted by the payment webhook, not by the browser.
  async function upgradeVip() {
    if (REMOTE) { toast('ระบบชำระเงินสมาชิก NUA+ กำลังจะเปิดให้บริการเร็วๆ นี้'); return false; }
    if (window.NuaSite && !NuaSite.get('freeUpgrade')) { toast('การสมัคร NUA+ ปิดชั่วคราว'); return false; }
    const users = readUsers(); const u = users.find((x) => x.email === (state.user && state.user.email));
    if (!u) return false;
    u.tier = 'vip'; writeUsers(users); demoLoad(); emit();
    return true;
  }
  async function requestVip() {
    if (!api.isLoggedIn) { openLogin('vip'); return false; }
    if (api.isVip) return true;
    return upgradeVip();
  }

  // ---------- account settings ----------
  async function verifyPassword(pw) {
    if (!state.user) return false;
    if (REMOTE) { const r = await sb.auth.signInWithPassword({ email: state.user.email, password: pw }); return !r.error; }
    const u = readUsers().find((x) => x.email === state.user.email);
    return !!u && u.hash === await hashPw(u.salt, pw);
  }
  async function updateProfile(p) {
    if (!state.user) return { ok: false, error: 'กรุณาเข้าสู่ระบบ' };
    const name = String((p && p.name) || '').trim();
    const bio = String((p && p.bio) || '').trim().slice(0, 160);
    const avatar = /^[1-4]$/.test((p && p.avatar) || '') ? p.avatar : '';
    const hasPhoto = !!p && typeof p.avatarData === 'string';
    const avatarData = hasPhoto ? okPhoto(p.avatarData) : state.avatarData;
    if (hasPhoto && p.avatarData && !avatarData) return { ok: false, error: 'รูปโปรไฟล์ไม่ถูกต้องหรือใหญ่เกินไป' };
    if (name.length < 2 || name.length > 40) return { ok: false, error: 'ชื่อที่แสดงต้องยาว 2–40 ตัวอักษร' };
    if (REMOTE) {
      const r = await sb.auth.updateUser({ data: { display_name: name, bio, avatar } });
      if (r.error) return { ok: false, error: r.error.message };
      try { await sb.from('profiles').update({ display_name: name }).eq('id', state.user.id); } catch (e) { /* column grant covers display_name only */ }
      // Real accounts: the photo is kept in this browser only (a photo inside the login token would bloat every request).
      try { if (avatarData) localStorage.setItem('nua_avatar_' + state.user.id, avatarData); else localStorage.removeItem('nua_avatar_' + state.user.id); } catch (e) { /* storage full */ }
    } else {
      const users = readUsers(); const u = users.find((x) => x.email === state.user.email);
      if (!u) return { ok: false, error: 'ไม่พบบัญชี' };
      Object.assign(u, { name, bio, avatar, avatarData }); writeUsers(users);
    }
    Object.assign(state, { name, bio, avatar, avatarData }); emit();
    return { ok: true };
  }
  async function changePassword(cur, next) {
    if (!state.user) return { ok: false, error: 'กรุณาเข้าสู่ระบบ' };
    if (!next || next.length < 8) return { ok: false, error: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร' };
    if (next === cur) return { ok: false, error: 'รหัสผ่านใหม่ต้องต่างจากรหัสผ่านเดิม' };
    if (!(await verifyPassword(cur))) return { ok: false, error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' };
    if (REMOTE) { const r = await sb.auth.updateUser({ password: next }); return r.error ? { ok: false, error: r.error.message } : { ok: true }; }
    const users = readUsers(); const u = users.find((x) => x.email === state.user.email);
    u.salt = hex(crypto.getRandomValues(new Uint8Array(8))); u.hash = await hashPw(u.salt, next); writeUsers(users);
    return { ok: true };
  }
  async function changeEmail(newEmail, pw) {
    if (!state.user) return { ok: false, error: 'กรุณาเข้าสู่ระบบ' };
    newEmail = String(newEmail || '').trim().toLowerCase();
    if (!EMAIL_RE.test(newEmail)) return { ok: false, error: 'รูปแบบอีเมลไม่ถูกต้อง' };
    if (newEmail === state.user.email) return { ok: false, error: 'นี่คืออีเมลปัจจุบันของคุณอยู่แล้ว' };
    if (!(await verifyPassword(pw))) return { ok: false, error: 'รหัสผ่านไม่ถูกต้อง' };
    if (REMOTE) {
      const r = await sb.auth.updateUser({ email: newEmail });
      return r.error ? { ok: false, error: r.error.message } : { ok: true, info: 'ส่งลิงก์ยืนยันไปที่อีเมลแล้ว — อีเมลจะเปลี่ยนเมื่อคุณกดยืนยัน' };
    }
    const users = readUsers();
    if (users.some((x) => x.email === newEmail)) return { ok: false, error: 'อีเมลนี้ถูกใช้แล้ว' };
    const u = users.find((x) => x.email === state.user.email); u.email = newEmail; writeUsers(users);
    localStorage.setItem(SESSION_KEY, newEmail); state.user = { email: newEmail }; emit();
    return { ok: true, info: 'เปลี่ยนอีเมลเรียบร้อยแล้ว' };
  }
  async function deleteAccount(pw) {
    if (!state.user) return { ok: false, error: 'กรุณาเข้าสู่ระบบ' };
    if (REMOTE) return { ok: false, error: 'การลบบัญชีทำได้โดยผู้ดูแลระบบเท่านั้น กรุณาติดต่อผู้ดูแลเว็บไซต์' };
    if (!(await verifyPassword(pw))) return { ok: false, error: 'รหัสผ่านไม่ถูกต้อง' };
    const users = readUsers(); const u = users.find((x) => x.email === state.user.email);
    if (u.role === 'admin' && users.filter((x) => x.role === 'admin').length < 2) return { ok: false, error: 'ไม่สามารถลบแอดมินคนสุดท้ายได้' };
    writeUsers(users.filter((x) => x.email !== u.email)); localStorage.removeItem(SESSION_KEY); setGuest(); emit();
    return { ok: true };
  }
  function exportData() {
    let flags = {}; try { flags = JSON.parse(localStorage.getItem('nua_tmdb_flags_v1')) || {}; } catch (e) { /* none */ }
    return { exportedAt: new Date().toISOString(), profile: { email: state.user && state.user.email, name: state.name, bio: state.bio, plan: api.isVip ? 'NUA+' : 'Normal', role: state.role, memberSince: state.createdAt ? new Date(state.createdAt).toISOString() : null }, movieActivity: flags };
  }

  // ---------- UI ----------
  let modal = null;
  let view = 'login';
  let reason = '';
  const INPUT = 'w-full bg-[#09140e] border border-nua-border rounded-xl px-3.5 py-2 text-sm text-nua-text focus:border-nua-gold focus:outline-none';
  const REASONS = {
    vip: 'เข้าสู่ระบบก่อนเพื่อสมัครสมาชิก NUA+',
    post: 'เข้าสู่ระบบก่อนเพื่อโพสต์หรือรีวิว'
  };

  function buildModal() {
    modal = document.createElement('div');
    modal.id = 'authModal';
    modal.className = 'fixed inset-0 z-[60] hidden bg-black/90 backdrop-blur-md flex items-center justify-center p-4';
    modal.innerHTML = '<div class="glass-card rounded-2xl p-6 w-full max-w-sm border border-nua-gold/25 relative">' +
      '<button type="button" data-auth-close class="absolute top-3 right-3 text-nua-muted hover:text-nua-text text-lg leading-none" aria-label="Close">✕</button>' +
      '<div id="authBody" class="space-y-4"></div></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-auth-close]')) closeModal();
      else if (e.target.closest('[data-auth-switch]')) { view = view === 'login' ? 'signup' : 'login'; renderModal(); }
      else if (e.target.closest('[data-auth-signout]')) signOut().then(closeModal);
      else if (e.target.closest('[data-auth-vip]')) requestVip().then((ok) => { if (ok) { toast('♛ ยินดีต้อนรับสู่สมาชิก nua✦ NUA+!'); renderModal(); } });
    });
    modal.addEventListener('submit', onSubmit);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal(); });
  }

  function renderModal() {
    const body = $('authBody');
    if (api.isLoggedIn) {
      const badges = (api.isAdmin ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-nua-gold text-nua-bg">ADMIN</span> ' : '') +
        (api.isVip ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-black/80 text-nua-goldLight border border-nua-gold/30">♛ NUA+</span>' : '<span class="px-2 py-0.5 rounded-full text-[10px] bg-[#0d1d15] text-nua-muted border border-nua-border">FREE</span>');
      body.innerHTML = '<div class="space-y-1"><div class="text-[11px] uppercase tracking-widest text-nua-gold font-semibold">NUA✦ ACCOUNT</div>' +
        '<h2 class="font-editorial text-2xl font-bold text-nua-text">' + esc(state.name) + '</h2>' +
        '<p class="text-xs text-nua-muted">' + esc(state.user.email) + '</p><div class="pt-1">' + badges + '</div></div>' +
        '<div class="space-y-2">' +
        '<a href="' + base + 'pages/account.html" class="block text-center rounded-full px-4 py-2 text-sm w-full border border-nua-gold/40 text-nua-gold hover:bg-nua-gold/10 transition">⚙ ตั้งค่าบัญชี / โปรไฟล์</a>' +
        (api.isVip ? '' : '<button type="button" data-auth-vip class="gold-pill-btn rounded-full px-4 py-2 text-sm w-full">♛ สมัครสมาชิก NUA+' + (REMOTE ? '' : ' (ทดลอง)') + '</button>') +
        '<button type="button" data-auth-signout class="rounded-full px-4 py-2 text-sm w-full bg-[#0d1d15] border border-nua-border text-nua-muted hover:text-nua-text transition">ออกจากระบบ</button></div>';
      return;
    }
    const su = view === 'signup';
    body.innerHTML = '<div class="space-y-1"><div class="text-[11px] uppercase tracking-widest text-nua-gold font-semibold">NUA✦ ACCOUNT</div>' +
      '<h2 class="font-editorial text-2xl font-bold text-nua-text">' + (su ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ') + '</h2>' +
      (REASONS[reason] ? '<p class="text-xs text-nua-goldLight">' + esc(REASONS[reason]) + '</p>' : '') + '</div>' +
      '<form id="authForm" class="space-y-3" novalidate>' +
      (su ? '<input id="authName" type="text" maxlength="40" autocomplete="nickname" placeholder="ชื่อที่แสดง" class="' + INPUT + '" />' : '') +
      '<input id="authEmail" type="email" required autocomplete="email" placeholder="อีเมล" class="' + INPUT + '" />' +
      '<input id="authPass" type="password" required autocomplete="' + (su ? 'new-password' : 'current-password') + '" placeholder="รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)" class="' + INPUT + '" />' +
      '<div id="authError" class="text-xs text-red-300 hidden" role="alert"></div>' +
      '<button type="submit" class="gold-pill-btn rounded-full px-4 py-2 text-sm w-full">' + (su ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ') + '</button></form>' +
      '<button type="button" data-auth-switch class="text-xs text-nua-muted hover:text-nua-gold transition">' + (su ? 'มีบัญชีอยู่แล้ว? เข้าสู่ระบบ' : 'ยังไม่มีบัญชี? สมัครสมาชิก') + '</button>' +
      (REMOTE ? '' : '<p class="text-[11px] text-nua-muted border-t border-nua-border pt-3">โหมดทดลอง: บัญชีเก็บในเบราว์เซอร์นี้เท่านั้น ระบบจริงจะใช้ Supabase</p>');
  }

  async function onSubmit(e) {
    if (e.target.id !== 'authForm') return;
    e.preventDefault();
    const err = $('authError');
    const btn = e.target.querySelector('button[type=submit]');
    btn.disabled = true;
    const email = $('authEmail').value, pw = $('authPass').value;
    const r = view === 'signup' ? await signUp(email, pw, $('authName') && $('authName').value) : await signIn(email, pw);
    btn.disabled = false;
    if (!r.ok) { err.textContent = r.error; err.classList.remove('hidden'); return; }
    if (r.info) { err.textContent = r.info; err.classList.remove('hidden'); err.className = 'text-xs text-emerald-300'; return; }
    closeModal();
    toast('ยินดีต้อนรับ ' + state.name + ' ✓');
  }

  function openLogin(why) {
    if (!modal) buildModal();
    reason = why || '';
    view = api.isLoggedIn ? 'account' : 'login';
    renderModal();
    modal.classList.remove('hidden');
    const f = $('authEmail'); if (f) f.focus();
  }
  function closeModal() { if (modal) modal.classList.add('hidden'); }

  function injectHeaderBtn() {
    const anchor = $('profileDiaryBtn');
    if (!anchor || $('authBtn')) return;
    const b = document.createElement('button');
    b.id = 'authBtn'; b.type = 'button';
    b.className = 'gold-pill-btn rounded-full px-3 py-1.5 text-xs sm:text-sm shrink-0 max-w-[110px] truncate';
    b.addEventListener('click', () => openLogin());
    anchor.parentNode.insertBefore(b, anchor);
    // the profile pill opens Account Settings (or the login window for guests)
    anchor.addEventListener('click', () => { if (api.isLoggedIn) location.href = base + 'pages/account.html'; else openLogin(); });
  }

  function applyUI() {
    const b = $('authBtn');
    if (b) b.textContent = api.isLoggedIn ? (api.isVip ? '♛ NUA+' : 'บัญชี') : 'เข้าสู่ระบบ';
    const pimg = $('navAvatar'), pname = $('navProfileName');
    if (pimg) {
      const guestImg = base + 'assets/images/avatar-1.jpg';
      pimg.src = api.isLoggedIn ? (api.avatarUrl || guestImg) : guestImg;
      pimg.classList.toggle('opacity-60', !api.isLoggedIn);
    }
    if (pname) pname.textContent = api.isLoggedIn ? state.name : 'Guest';
    let al = $('adminLinkBtn');
    if (b && api.isAdmin && !al) {
      al = document.createElement('a');
      al.id = 'adminLinkBtn'; al.href = base + 'pages/admin.html';
      al.className = 'rounded-full px-3 py-1.5 text-xs border border-nua-gold/40 text-nua-gold hover:bg-nua-gold/10 transition shrink-0';
      al.textContent = 'Admin';
      b.parentNode.insertBefore(al, b);
    } else if (al && !api.isAdmin) al.remove();
  }

  const api = {
    get mode() { return REMOTE ? 'supabase' : 'demo'; },
    get user() { return state.user; },
    get name() { return state.name || 'NuaCinephile'; },
    get isLoggedIn() { return !!state.user; },
    get isAdmin() { return state.role === 'admin'; },
    get isVip() { return state.role === 'admin' || state.tier === 'vip'; },
    get bio() { return state.bio; },
    get avatar() { return state.avatar; },
    get avatarData() { return state.avatarData; },
    get avatarUrl() { return state.avatarData || (state.avatar ? base + 'assets/images/avatar-' + state.avatar + '.jpg' : ''); },
    get createdAt() { return state.createdAt; },
    onChange(fn) { subs.push(fn); },
    updateProfile, changePassword, changeEmail, deleteAccount, exportData,
    admin: {
      async listUsers() {
        if (!api.isAdmin) return { ok: false, error: 'Admins only' };
        if (REMOTE) {
          const r = await sb.from('profiles').select('id,display_name,role,tier,created_at').order('created_at', { ascending: false });
          if (r.error) return { ok: false, error: r.error.message };
          return { ok: true, editable: false, users: r.data.map((p) => ({ id: p.id, name: p.display_name || '—', email: '', role: p.role, tier: p.tier, createdAt: p.created_at ? Date.parse(p.created_at) : 0, lastSeen: 0 })) };
        }
        return { ok: true, editable: true, users: readUsers().map((u) => ({ id: u.email, name: u.name, email: u.email, role: u.role, tier: u.tier, createdAt: u.createdAt || 0, lastSeen: u.lastSeen || 0 })) };
      },
      async update(id, patch) {
        if (!api.isAdmin) return { ok: false, error: 'Admins only' };
        if (REMOTE) return { ok: false, error: 'With Supabase, change roles/plans in the Supabase dashboard or a server — not from the browser.' };
        const users = readUsers(); const u = users.find((x) => x.email === id);
        if (!u) return { ok: false, error: 'User not found' };
        if (patch.role && patch.role !== u.role) {
          if (u.email === (state.user && state.user.email)) return { ok: false, error: "You can't change your own role." };
          if (u.role === 'admin' && users.filter((x) => x.role === 'admin').length < 2) return { ok: false, error: 'There must be at least one admin.' };
        }
        if (patch.tier === 'free' || patch.tier === 'vip') u.tier = patch.tier;
        if (patch.role === 'user' || patch.role === 'admin') u.role = patch.role;
        writeUsers(users); return { ok: true };
      },
      async remove(id) {
        if (!api.isAdmin) return { ok: false, error: 'Admins only' };
        if (REMOTE) return { ok: false, error: 'With Supabase, delete users in the Supabase dashboard.' };
        const users = readUsers(); const u = users.find((x) => x.email === id);
        if (!u) return { ok: false, error: 'User not found' };
        if (u.email === (state.user && state.user.email)) return { ok: false, error: "You can't delete your own account." };
        if (u.role === 'admin' && users.filter((x) => x.role === 'admin').length < 2) return { ok: false, error: 'There must be at least one admin.' };
        writeUsers(users.filter((x) => x.email !== id)); return { ok: true };
      }
    },
    openLogin, signIn, signUp, signOut, upgradeVip, requestVip
  };
  window.NuaAuth = api;

  window.addEventListener('DOMContentLoaded', () => { injectHeaderBtn(); applyUI(); init(); });
})();
