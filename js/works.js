/* nua✦ Cinema — NUA+ Works showcase (pages/vip.html).
   Any logged-in member can submit work (photo / script PDF / link). Only NUA+ members can browse the gallery.
   DEMO storage: this browser only (IndexedDB). Real use: Supabase table + private Storage bucket (see supabase/schema.sql).
   NOTE: the gate here is a UI gate. Real protection needs the Supabase RLS policies. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => (window.escapeHTML ? window.escapeHTML(String(s == null ? '' : s)) : String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const CATS = [
    { key: 'Short Film', plural: 'Short Films', icon: '🎬' },
    { key: 'Script', plural: 'Scripts', icon: '📄' },
    { key: 'Behind the Scenes', plural: 'Behind The Scenes', icon: '🎥' },
    { key: 'Storyboard', plural: 'Storyboards', icon: '🖼' },
    { key: 'Project', plural: 'Projects', icon: '📦' },
    { key: 'Other', plural: 'Others', icon: '⋯' }
  ];
  const catIcon = (k) => (CATS.find((c) => c.key === k) || {}).icon || '✦';
  const MAX_IMG = 5 * 1024 * 1024, MAX_PDF = 15 * 1024 * 1024;
  let works = [], cat = 'all', query = '', memOnly = false, urls = [], detailUrls = [], delArm = '';
  const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'K' : String(n));

  // ---------- storage ----------
  function openDb() {
    return new Promise((res, rej) => {
      try {
        const r = indexedDB.open('nua_works_v1', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('works', { keyPath: 'id' });
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  }
  async function run(mode, fn) {
    const db = await openDb();
    return new Promise((res, rej) => {
      const t = db.transaction('works', mode);
      const req = fn(t.objectStore('works'));
      t.oncomplete = () => res(req ? req.result : undefined);
      t.onerror = () => rej(t.error);
    });
  }
  async function loadAll() { try { works = (await run('readonly', (s) => s.getAll())) || []; } catch (e) { memOnly = true; } works.sort((a, b) => b.createdAt - a.createdAt); }
  async function persist(w) { if (memOnly) return; try { await run('readwrite', (s) => s.put(w)); } catch (e) { memOnly = true; } }
  async function removeWork(id) { works = works.filter((w) => w.id !== id); if (!memOnly) { try { await run('readwrite', (s) => s.delete(id)); } catch (e) {} } }

  // ---------- helpers ----------
  async function sniff(file) {
    const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const a = (from, to) => String.fromCharCode.apply(null, Array.from(b.slice(from, to)));
    if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
    if (b[0] === 0x89 && a(1, 4) === 'PNG') return 'image/png';
    if (a(0, 4) === 'RIFF' && a(8, 12) === 'WEBP') return 'image/webp';
    if (a(0, 5) === '%PDF-') return 'application/pdf';
    return '';
  }
  const toast = (m) => { if (typeof window.showToast === 'function') window.showToast(m); };
  const A = () => window.NuaAuth;
  const me = () => { const u = A() && A().user; return u ? (u.id || u.email || '') : ''; };
  const initial = (n) => esc((String(n || '?').trim()[0] || '?').toUpperCase());
  const likesOf = (w) => (w.likedBy || []).length;
  function safeHttps(v) { try { const u = new URL(v); return u.protocol === 'https:' ? u.href : ''; } catch (e) { return ''; } }
  const mk = (blob, list) => { const u = URL.createObjectURL(blob); list.push(u); return u; };
  const clear = (list) => { list.forEach((u) => URL.revokeObjectURL(u)); list.length = 0; };
  const scrollTo = (id) => $(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // ---------- render ----------
  function render() {
    const auth = A();
    const vip = !!(auth && auth.isVip), logged = !!(auth && auth.isLoggedIn);
    $('worksLocked')?.classList.toggle('hidden', vip);
    $('worksGallery')?.classList.toggle('hidden', !vip);
    $('worksCreatorsBox')?.classList.toggle('hidden', !vip || !works.length);
    $('worksTagsBox')?.classList.toggle('hidden', !vip);
    $('worksStorageNote')?.classList.toggle('hidden', !memOnly);
    const lockMsg = $('worksLockedMsg'), lockBtn = $('worksLockedBtn'), joinBtn = $('worksJoinBtn');
    if (lockMsg) lockMsg.textContent = logged
      ? `${works.length} work${works.length === 1 ? '' : 's'} shared so far. Upgrade to NUA+ to read scripts and see behind-the-scenes projects.`
      : 'Log in to share your work. NUA+ members can browse everything the community has shared.';
    if (lockBtn) lockBtn.textContent = logged ? '♛ Upgrade to NUA+' : 'Log in';
    if (joinBtn) joinBtn.textContent = vip ? 'You are a NUA+ member ✓' : 'Learn More →';
    if (!vip) return;

    clear(urls);
    const bar = $('worksCatBar');
    if (bar) bar.innerHTML = '<button type="button" data-works-cat="all" class="px-4 py-2 rounded-full text-xs font-medium transition flex items-center gap-1.5 ' + (cat === 'all' ? 'bg-nua-gold text-nua-bg' : 'bg-[#0d1d15] text-nua-muted hover:text-nua-gold border border-nua-border') + '">▦ All Works</button>'
      + CATS.map((c) => `<button type="button" data-works-cat="${esc(c.key)}" class="px-4 py-2 rounded-full text-xs font-medium transition flex items-center gap-1.5 ${c.key === cat ? 'bg-nua-gold text-nua-bg' : 'bg-[#0d1d15] text-nua-muted hover:text-nua-gold border border-nua-border'}"><span aria-hidden="true">${c.icon}</span>${esc(c.plural)}</button>`).join('');

    const q = query;
    const list = works.filter((w) => (cat === 'all' || w.cat === cat) && (!q || [w.title, w.desc, w.authorName, w.role, w.cat].join(' ').toLowerCase().includes(q)));
    const grid = $('worksGrid');
    if (grid) grid.innerHTML = !list.length ? '<div class="col-span-full text-center py-12 text-sm text-nua-muted">No works yet — be the first to submit one.</div>' : list.map((w) => {
      const cover = w.cover ? mk(w.cover, urls) : '';
      const pdf = w.pdf ? mk(w.pdf, urls) : '';
      const link = safeHttps(w.link);
      const mine = me() && (w.likedBy || []).includes(me());
      const act = link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer" class="text-xs text-nua-gold hover:text-nua-goldLight transition">▶ Watch Trailer</a>`
        : pdf ? `<a href="${pdf}" download="${esc(w.pdfName || 'script.pdf')}" class="text-xs text-nua-gold hover:text-nua-goldLight transition">⬇ Download PDF</a>` : '<span></span>';
      return `
      <article class="glass-card rounded-2xl overflow-hidden flex flex-col hover:border-nua-gold/40 transition">
        <div class="relative h-40 bg-gradient-to-br from-[#12301d] to-[#0a150f] flex items-center justify-center">
          ${cover ? `<img loading="lazy" decoding="async" src="${cover}" alt="${esc(w.title)}" class="absolute inset-0 w-full h-full object-cover" />` : `<span class="text-4xl text-nua-gold/50" aria-hidden="true">${catIcon(w.cat)}</span>`}
          <div class="absolute inset-0 bg-gradient-to-t from-[#0b1811] via-transparent to-black/20"></div>
          <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] bg-black/55 backdrop-blur text-nua-goldLight border border-nua-gold/30 font-medium">${catIcon(w.cat)} ${esc(w.cat)}</span>
          <button type="button" data-works-like="${esc(w.id)}" aria-label="Like" class="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/55 backdrop-blur border border-nua-gold/30 text-sm transition ${mine ? 'text-nua-gold' : 'text-nua-text hover:text-nua-gold'}">${mine ? '♥' : '♡'}</button>
        </div>
        <div class="p-4 flex flex-col gap-3 flex-1 justify-between">
          <div class="space-y-1.5">
            <h3 class="font-editorial text-lg text-nua-text leading-snug">${esc(w.title)}</h3>
            <p class="text-xs text-nua-muted leading-relaxed line-clamp-2">${esc(w.desc)}</p>
          </div>
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2 text-xs">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-8 h-8 rounded-full bg-nua-gold/20 border border-nua-gold/40 text-nua-gold flex items-center justify-center font-bold shrink-0">${initial(w.authorName)}</span>
                <div class="min-w-0"><div class="text-nua-text font-medium truncate">${esc(w.authorName)}</div><div class="text-[11px] text-nua-muted truncate">${esc(w.role || 'Member')}</div></div>
              </div>
              <div class="flex items-center gap-2.5 text-nua-muted shrink-0"><span>👁 ${fmt(w.views || 0)}</span><span>♡ ${fmt(likesOf(w))}</span></div>
            </div>
            <div class="flex items-center justify-between">
              ${act}
              <button type="button" data-works-open="${esc(w.id)}" class="text-xs text-nua-text hover:text-nua-gold transition">View Details →</button>
            </div>
          </div>
        </div>
      </article>`;
    }).join('');

    // Featured: most-liked works that have a cover
    const feat = works.filter((w) => w.cover).sort((a, b) => likesOf(b) + (b.views || 0) - likesOf(a) - (a.views || 0)).slice(0, 8);
    $('worksFeatured')?.classList.toggle('hidden', !feat.length);
    const fl = $('worksFeatList');
    if (fl) fl.innerHTML = feat.map((w) => `<button type="button" data-works-open="${esc(w.id)}" title="${esc(w.title)}" class="snap-start shrink-0 w-44 aspect-video rounded-lg overflow-hidden border border-nua-border hover:border-nua-gold/60 transition"><img loading="lazy" decoding="async" src="${mk(w.cover, urls)}" alt="${esc(w.title)}" class="w-full h-full object-cover" /></button>`).join('');

    // Top creators (counted from real submissions)
    const by = {};
    works.forEach((w) => { const k = w.authorId || w.authorName; (by[k] = by[k] || { name: w.authorName, role: w.role, n: 0 }).n++; });
    const top = Object.values(by).sort((a, b) => b.n - a.n).slice(0, 3);
    const medals = ['🥇', '🥈', '🥉'];
    const cr = $('worksCreators');
    if (cr) cr.innerHTML = top.map((c, i) => `<div class="flex items-center gap-3"><span aria-hidden="true">${medals[i]}</span><span class="w-10 h-10 rounded-full bg-nua-gold/20 border border-nua-gold/40 text-nua-gold flex items-center justify-center font-bold">${initial(c.name)}</span><div class="min-w-0"><div class="text-sm font-semibold text-nua-text truncate">${esc(c.name)}</div><div class="text-[11px] text-nua-muted">${c.n} Work${c.n === 1 ? '' : 's'}</div></div></div>`).join('');
    const tg = $('worksTags');
    if (tg) {
      const counts = CATS.map((c) => ({ c, n: works.filter((w) => w.cat === c.key).length }));
      const show = counts.filter((x) => x.n).sort((a, b) => b.n - a.n);
      tg.innerHTML = (show.length ? show : counts).map(({ c }) => `<button type="button" data-works-cat="${esc(c.key)}" class="px-3 py-1 rounded-full text-xs border border-nua-gold/30 text-nua-gold hover:bg-nua-gold/10 transition">${esc(c.key)}</button>`).join('');
    }
  }

  // ---------- details ----------
  function openDetail(id) {
    const w = works.find((x) => x.id === id); if (!w) return;
    w.views = (w.views || 0) + 1; persist(w);
    clear(detailUrls); delArm = '';
    const cover = w.cover ? mk(w.cover, detailUrls) : '', pdf = w.pdf ? mk(w.pdf, detailUrls) : '', link = safeHttps(w.link);
    $('worksDetailImg').innerHTML = cover ? `<img src="${cover}" alt="${esc(w.title)}" class="absolute inset-0 w-full h-full object-cover" />` : `<div class="absolute inset-0 flex items-center justify-center text-5xl text-nua-gold/50" aria-hidden="true">${catIcon(w.cat)}</div>`;
    $('worksDetailCat').textContent = w.cat;
    $('worksDetailTitle').textContent = w.title;
    $('worksDetailDesc').textContent = w.desc;
    $('worksDetailMeta').textContent = `by ${w.authorName}${w.role ? ' · ' + w.role : ''} · ${new Date(w.createdAt).toLocaleDateString()} · ${fmt(w.views)} views · ${fmt(likesOf(w))} likes`;
    const canDel = A() && (A().isAdmin || (me() && w.authorId === me()));
    $('worksDetailActions').innerHTML =
      (pdf ? `<a href="${pdf}" target="_blank" rel="noopener" class="gold-pill-btn rounded-full px-4 py-2 text-xs font-semibold">📄 Read ${esc(w.pdfName || 'PDF')}</a><a href="${pdf}" download="${esc(w.pdfName || 'script.pdf')}" class="rounded-full px-4 py-2 text-xs border border-nua-gold/40 text-nua-gold">⬇ Download</a>` : '')
      + (link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer" class="rounded-full px-4 py-2 text-xs border border-nua-gold/40 text-nua-gold">▶ Watch Trailer</a>` : '')
      + (cover ? `<a href="${cover}" target="_blank" rel="noopener" class="rounded-full px-4 py-2 text-xs border border-nua-border text-nua-muted hover:text-nua-gold">🖼 Full photo</a>` : '')
      + (canDel ? `<button type="button" data-works-del="${esc(w.id)}" class="rounded-full px-4 py-2 text-xs border border-red-500/40 text-red-400 ml-auto">Delete</button>` : '');
    $('worksDetail').classList.remove('hidden');
    render();
  }
  function closeDetail() { $('worksDetail')?.classList.add('hidden'); clear(detailUrls); }

  // ---------- submit ----------
  async function onSubmit(e) {
    e.preventDefault();
    const auth = A();
    if (!auth || !auth.isLoggedIn) { auth && auth.openLogin('post'); return; }
    const err = $('worksFormError'); err.textContent = '';
    const title = $('worksTitle').value.trim(), desc = $('worksDesc').value.trim(), c = $('worksCat').value;
    const role = $('worksRole').value.trim(), rawLink = $('worksLink').value.trim();
    const coverF = $('worksCover').files[0], pdfF = $('worksPdf').files[0];
    if (!title || !desc) { err.textContent = 'Please add a title and a short description.'; return; }
    if (!CATS.some((x) => x.key === c)) { err.textContent = 'Pick a category.'; return; }
    const link = rawLink ? safeHttps(rawLink) : '';
    if (rawLink && !link) { err.textContent = 'The video link must start with https://'; return; }
    if (!coverF && !pdfF && !link) { err.textContent = 'Attach a photo, a PDF or a video link.'; return; }
    let cover = null, pdf = null;
    if (coverF) {
      if (coverF.size > MAX_IMG) { err.textContent = 'Photo is over 5 MB.'; return; }
      const t = await sniff(coverF);
      if (!/^image\//.test(t)) { err.textContent = 'Photo must be a real JPG, PNG or WebP image.'; return; }
      cover = new Blob([coverF], { type: t });
    }
    if (pdfF) {
      if (pdfF.size > MAX_PDF) { err.textContent = 'PDF is over 15 MB.'; return; }
      if ((await sniff(pdfF)) !== 'application/pdf') { err.textContent = 'The script must be a real PDF file.'; return; }
      pdf = new Blob([pdfF], { type: 'application/pdf' });
    }
    const w = {
      id: 'w-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      title: title.slice(0, 100), desc: desc.slice(0, 800), cat: c, role: role.slice(0, 40), link,
      authorId: me(), authorName: auth.name, createdAt: Date.now(), views: 0, likedBy: [],
      cover, pdf, pdfName: pdfF ? pdfF.name.replace(/[^\w.\- ]/g, '').slice(0, 40) : ''
    };
    works.unshift(w); await persist(w);
    $('worksForm').reset(); $('worksForm').classList.add('hidden');
    toast('Your work was submitted');
    render();
  }

  window.addEventListener('DOMContentLoaded', async () => {
    if (!$('worksGrid')) return;
    $('worksCat').innerHTML = CATS.map((c) => `<option value="${esc(c.key)}">${esc(c.key)}</option>`).join('');
    await loadAll();
    render();
    if (A()) A().onChange(render);

    const needLogin = () => { if (!A() || !A().isLoggedIn) { A() && A().openLogin('post'); return true; } return false; };
    $('worksSubmitBtn')?.addEventListener('click', () => { if (window.NuaSite && !NuaSite.get('allowWorks')) { toast('Submissions are temporarily closed.'); return; } if (needLogin()) return; $('worksForm').classList.toggle('hidden'); scrollTo('worksMain'); });
    $('worksCancelBtn')?.addEventListener('click', () => $('worksForm').classList.add('hidden'));
    $('worksForm')?.addEventListener('submit', onSubmit);
    $('worksSearch')?.addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); render(); });
    $('worksExploreBtn')?.addEventListener('click', () => scrollTo('worksMain'));
    $('worksLearnBtn')?.addEventListener('click', () => scrollTo('worksJoinCard'));
    const upgrade = async () => { if (A()) { await A().requestVip(); render(); } };
    $('worksLockedBtn')?.addEventListener('click', upgrade);
    $('worksJoinBtn')?.addEventListener('click', () => { if (!(A() && A().isVip)) upgrade(); });
    $('worksFeatPrev')?.addEventListener('click', () => $('worksFeatList')?.scrollBy({ left: -300, behavior: 'smooth' }));
    $('worksFeatNext')?.addEventListener('click', () => $('worksFeatList')?.scrollBy({ left: 300, behavior: 'smooth' }));
    $('worksDetailClose')?.addEventListener('click', closeDetail);
    $('worksDetail')?.addEventListener('click', (e) => { if (e.target.id === 'worksDetail') closeDetail(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDetail(); });

    document.addEventListener('click', async (e) => {
      const c = e.target.closest('[data-works-cat]');
      if (c) { cat = c.dataset.worksCat; render(); return; }
      const o = e.target.closest('[data-works-open]');
      if (o) { openDetail(o.dataset.worksOpen); return; }
      const l = e.target.closest('[data-works-like]');
      if (l) {
        if (needLogin()) return;
        const w = works.find((x) => x.id === l.dataset.worksLike); if (!w) return;
        w.likedBy = w.likedBy || [];
        const i = w.likedBy.indexOf(me());
        if (i >= 0) w.likedBy.splice(i, 1); else w.likedBy.push(me());
        await persist(w); render(); return;
      }
      const d = e.target.closest('[data-works-del]');
      if (d) {
        if (delArm !== d.dataset.worksDel) { delArm = d.dataset.worksDel; d.textContent = 'Click again to delete'; return; }
        await removeWork(d.dataset.worksDel); delArm = ''; closeDetail(); render();
      }
    });
  });
})();
