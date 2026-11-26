/* nua✦ Cinema — Account Settings (pages/account.html). Uses NuaAuth (demo or Supabase). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => window.escapeHTML(String(s == null ? '' : s));
  const A = () => window.NuaAuth;
  const base = window.NUA_BASE_PATH || '';
  const toast = (m) => { if (typeof window.showToast === 'function') window.showToast(m); };
  let tab = 'profile', pickedAvatar = '', uploaded = '', useUpload = false, busy = false;
  const PHOTO_RE = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;
  const safePhoto = (v) => (typeof v === 'string' && v.length <= 150000 && PHOTO_RE.test(v)) ? v : '';

  const initial = (n) => esc((String(n || '?').trim()[0] || '?').toUpperCase());
  function avatarHtml(av, name, size, data) {
    const cls = `${size} rounded-full border-2 border-nua-gold/60 object-cover`;
    if (safePhoto(data)) return `<img src="${data}" alt="" class="${cls}" />`;
    return av ? `<img src="${base}assets/images/avatar-${av}.jpg" alt="" class="${cls}" />`
      : `<span class="${size} rounded-full border-2 border-nua-gold/60 bg-nua-gold/20 text-nua-gold font-bold flex items-center justify-center text-2xl">${initial(name)}</span>`;
  }
  function say(id, msg, ok) { const el = $(id); if (!el) return; el.textContent = msg || ''; el.className = 'text-xs min-h-[1rem] ' + (ok ? 'text-emerald-300' : 'text-red-300'); }
  async function guarded(btn, fn) { if (busy) return; busy = true; if (btn) btn.disabled = true; try { await fn(); } finally { busy = false; if (btn) btn.disabled = false; } }

  function showTab(name) {
    tab = name;
    document.querySelectorAll('[data-acc-panel]').forEach((p) => p.classList.toggle('hidden', p.dataset.accPanel !== name));
    document.querySelectorAll('.acc-tab').forEach((b) => { b.className = 'acc-tab text-left px-4 py-2.5 rounded-xl text-sm whitespace-nowrap transition ' + (b.dataset.accTab === name ? 'bg-nua-gold/15 text-nua-gold font-medium' : 'text-nua-muted hover:text-nua-gold'); });
  }

  function pickerHtml() {
    const opts = ['', '1', '2', '3', '4'];
    const mine = uploaded ? `<button type="button" data-acc-avatar="upload" aria-label="My uploaded photo" class="rounded-full p-0.5 transition ${useUpload ? 'ring-2 ring-nua-gold' : 'ring-1 ring-nua-border hover:ring-nua-gold/60'}">${avatarHtml('', '', 'w-14 h-14', uploaded)}</button>` : '';
    return mine + opts.map((v) => `<button type="button" data-acc-avatar="${v}" aria-label="${v ? 'Avatar ' + v : 'Use my initial'}" class="rounded-full p-0.5 transition ${!useUpload && v === pickedAvatar ? 'ring-2 ring-nua-gold' : 'ring-1 ring-nua-border hover:ring-nua-gold/60'}">${avatarHtml(v, $('accName').value || A().name, 'w-14 h-14')}</button>`).join('');
  }

  function themeList() {
    const T = window.NuaTheme; if (!T || !$('accThemeList')) return;
    $('accThemeList').innerHTML = T.list().map((t) => {
      const on = t.id === T.current, c = t.colors;
      const sw = [c.bg, c.card, c.gold, c.text].map((x) => `<span class="w-6 h-6 rounded-full border border-white/10" style="background:${esc(x)}"></span>`).join('');
      return `<button type="button" data-acc-theme="${esc(t.id)}" aria-pressed="${on}" class="text-left rounded-2xl p-4 border transition ${on ? 'border-nua-gold bg-nua-gold/10' : 'border-nua-border hover:border-nua-gold/50'}"><div class="flex gap-1.5 mb-3">${sw}</div><div class="text-sm font-medium text-nua-text">${esc(t.name)} ${on ? '<span class="text-nua-gold text-xs">✓ Active</span>' : ''}</div><div class="text-xs text-nua-muted">${esc(t.desc)}</div></button>`;
    }).join('');
  }

  // Reads the chosen file, checks it really is a JPEG/PNG/WebP picture, crops to a square and shrinks it to 256px.
  async function photoFromFile(file) {
    if (!file) throw new Error('No file chosen.');
    if (file.size > 5 * 1024 * 1024) throw new Error('That photo is over 5 MB.');
    const h = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const jpg = h[0] === 0xFF && h[1] === 0xD8 && h[2] === 0xFF;
    const png = h[0] === 0x89 && h[1] === 0x50 && h[2] === 0x4E && h[3] === 0x47;
    const webp = h[0] === 0x52 && h[1] === 0x49 && h[2] === 0x46 && h[3] === 0x46 && h[8] === 0x57 && h[9] === 0x45 && h[10] === 0x42 && h[11] === 0x50;
    if (!jpg && !png && !webp) throw new Error('Please choose a JPG, PNG or WebP picture.');
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('That picture could not be opened.')); i.src = url; });
      const S = 256, side = Math.min(img.naturalWidth, img.naturalHeight);
      if (!side) throw new Error('That picture could not be opened.');
      const c = document.createElement('canvas'); c.width = c.height = S;
      const g = c.getContext('2d'); g.fillStyle = '#0d1d15'; g.fillRect(0, 0, S, S);
      g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, S, S);
      for (const q of [0.85, 0.7, 0.55]) { const d = c.toDataURL('image/jpeg', q); if (safePhoto(d)) return d; }
      throw new Error('That photo is too detailed — try another one.');
    } finally { URL.revokeObjectURL(url); }
  }

  function render() {
    const a = A(); if (!a) return;
    const on = a.isLoggedIn;
    $('accGate').classList.toggle('hidden', on);
    $('accApp').classList.toggle('hidden', !on);
    if (!on) return;
    const email = a.user.email;
    $('accSideAvatar').innerHTML = avatarHtml(a.avatar, a.name, 'w-20 h-20', a.avatarData);
    $('accSideName').textContent = a.name; $('accSideEmail').textContent = email;
    $('accSideBadges').innerHTML = (a.isAdmin ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-nua-gold text-nua-bg mr-1">ADMIN</span>' : '')
      + (a.isVip ? '<span class="px-2 py-0.5 rounded-full text-[10px] bg-black/60 text-nua-goldLight border border-nua-gold/30">♛ NUA+</span>' : '<span class="px-2 py-0.5 rounded-full text-[10px] bg-[#0d1d15] text-nua-muted border border-nua-border">Normal</span>');
    $('accEmailShown').textContent = email; $('accEmailNow').textContent = email;
    if (!$('accName').dataset.touched) { $('accName').value = a.name; $('accBio').value = a.bio; pickedAvatar = a.avatar; uploaded = a.avatarData || ''; useUpload = !!uploaded; }
    $('accBioCount').textContent = `(${$('accBio').value.length}/160)`;
    $('accAvatarPicker').innerHTML = pickerHtml();
    $('accPhotoRemove').classList.toggle('hidden', !uploaded);
    themeList();
    // membership
    const plus = a.isVip;
    $('accPlan').textContent = plus ? '♛ NUA+' : 'Normal';
    $('accPlan').className = 'px-3 py-1 rounded-full text-xs font-semibold ' + (plus ? 'bg-nua-gold text-nua-bg' : 'bg-[#0d1d15] text-nua-muted border border-nua-border');
    $('accSince').textContent = a.createdAt ? new Date(a.createdAt).toLocaleDateString() : '—';
    $('accPlanText').textContent = plus ? 'You can browse every work shared by the community on the NUA+ page.' : 'Upgrade to NUA+ to browse scripts, behind-the-scenes projects and short films shared by members.';
    $('accUpgradeBtn').classList.toggle('hidden', plus);
    // delete (real accounts can only be deleted by an admin)
    const remote = a.mode === 'supabase';
    $('accDeleteFields').classList.toggle('hidden', remote);
    $('accDelBtn').classList.toggle('hidden', remote);
    $('accDeleteNote').textContent = remote ? 'To delete your account, please contact the site admin.' : "This permanently removes your account from this browser. It can't be undone.";
    showTab(tab);
  }

  function strength(pw) {
    let s = 0; if (pw.length >= 8) s++; if (pw.length >= 12) s++; if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++; if (/\d/.test(pw)) s++; if (/[^A-Za-z0-9]/.test(pw)) s++;
    return Math.min(s, 4);
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (!$('accApp')) return;
    $('accGateBtn').addEventListener('click', () => A().openLogin());
    document.querySelectorAll('.acc-tab').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.accTab)));
    $('accAvatarPicker').addEventListener('click', (e) => { const b = e.target.closest('[data-acc-avatar]'); if (!b) return; if (b.dataset.accAvatar === 'upload') useUpload = true; else { useUpload = false; pickedAvatar = b.dataset.accAvatar; } $('accName').dataset.touched = '1'; $('accAvatarPicker').innerHTML = pickerHtml(); });
    $('accName').addEventListener('input', (e) => { e.target.dataset.touched = '1'; $('accAvatarPicker').innerHTML = pickerHtml(); });
    $('accPhotoBtn').addEventListener('click', () => $('accPhotoInput').click());
    $('accPhotoInput').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
      try { uploaded = await photoFromFile(f); useUpload = true; $('accName').dataset.touched = '1'; $('accAvatarPicker').innerHTML = pickerHtml(); $('accPhotoRemove').classList.remove('hidden'); say('accPhotoMsg', 'Photo ready — press “Save profile” to keep it.', true); }
      catch (err) { say('accPhotoMsg', err.message, false); }
    });
    $('accPhotoRemove').addEventListener('click', () => { uploaded = ''; useUpload = false; $('accName').dataset.touched = '1'; $('accAvatarPicker').innerHTML = pickerHtml(); $('accPhotoRemove').classList.add('hidden'); say('accPhotoMsg', 'Photo removed — press “Save profile” to confirm.', true); });
    $('accThemeList').addEventListener('click', (e) => { const b = e.target.closest('[data-acc-theme]'); if (!b || !window.NuaTheme) return; window.NuaTheme.set(b.dataset.accTheme); themeList(); toast('Theme changed'); });
    $('accBio').addEventListener('input', (e) => { $('accName').dataset.touched = '1'; $('accBioCount').textContent = `(${e.target.value.length}/160)`; });

    $('accProfileForm').addEventListener('submit', (e) => { e.preventDefault(); guarded(e.submitter, async () => {
      const r = await A().updateProfile({ name: $('accName').value, bio: $('accBio').value, avatar: useUpload ? '' : pickedAvatar, avatarData: useUpload ? uploaded : '' });
      if (r.ok) { delete $('accName').dataset.touched; say('accProfileMsg', 'Profile saved ✓', true); say('accPhotoMsg', ''); toast('Profile saved'); } else say('accProfileMsg', r.error, false);
    }); });

    $('accEmailForm').addEventListener('submit', (e) => { e.preventDefault(); guarded(e.submitter, async () => {
      const r = await A().changeEmail($('accNewEmail').value, $('accEmailPw').value);
      if (r.ok) { say('accEmailMsg', r.info || 'Email updated ✓', true); $('accEmailForm').reset(); } else say('accEmailMsg', r.error, false);
    }); });

    const pwBar = () => { const v = $('accNewPw').value, s = strength(v); const cols = ['', '#ef4444', '#f59e0b', '#d4b475', '#34d399']; $('accPwBar').style.width = (v ? s * 25 : 0) + '%'; $('accPwBar').style.background = cols[s] || '#ef4444'; $('accPwHint').textContent = v ? ['Too weak', 'Weak', 'Okay', 'Good', 'Strong'][s] : 'Use 12+ characters with upper/lower case, numbers and symbols.'; };
    $('accNewPw').addEventListener('input', pwBar); pwBar();
    $('accPwForm').addEventListener('submit', (e) => { e.preventDefault(); guarded(e.submitter, async () => {
      if ($('accNewPw').value !== $('accNewPw2').value) { say('accPwMsg', 'The new passwords do not match.', false); return; }
      const r = await A().changePassword($('accCurPw').value, $('accNewPw').value);
      if (r.ok) { say('accPwMsg', 'Password updated ✓', true); $('accPwForm').reset(); pwBar(); toast('Password updated'); } else say('accPwMsg', r.error, false);
    }); });

    $('accUpgradeBtn').addEventListener('click', () => guarded($('accUpgradeBtn'), async () => { await A().requestVip(); render(); }));
    $('accSignOutBtn').addEventListener('click', async () => { await A().signOut(); location.href = base + 'index.html'; });
    $('accExportBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(A().exportData(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'nua-my-data.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    $('accDeleteForm').addEventListener('submit', (e) => { e.preventDefault(); guarded($('accDelBtn'), async () => {
      if ($('accDelConfirm').value.trim() !== 'DELETE') { say('accDelMsg', 'Type DELETE (in capitals) to confirm.', false); return; }
      const r = await A().deleteAccount($('accDelPw').value);
      if (r.ok) { location.href = base + 'index.html'; } else say('accDelMsg', r.error, false);
    }); });

    render();
    if (A()) A().onChange(render);
  });
})();
