    // ====================================================
    // APPLICATION STATE
    // ====================================================
    let currentView = 'home'; // 'home' | 'detail' | 'movies' | 'community' | 'vip'
    let selectedMovieId = 'dune-2';
    let currentCatalogFilter = 'all';
    let currentVipFilter = 'all';
    let searchQuery = '';
    // isVipMember is initialized in data.js

    // ====================================================
    // HELPER: TOAST NOTIFICATION
    // ====================================================
    let toastTimer = null;
    function showToast(msg) {
      const banner = document.getElementById('toastBanner');
      const text = document.getElementById('toastMessage');
      text.textContent = msg;
      banner.classList.remove('hidden');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        banner.classList.add('hidden');
      }, 3000);
    }

    // ====================================================
    // NAVIGATION & VIEW MODE CONTROLLER
    // ====================================================
    const PAGE_ROUTES = {
      home: 'index.html',
      detail: 'pages/movie-detail.html',
      movies: 'pages/movies.html',
      community: 'pages/community.html',
      vip: 'pages/vip.html',
      people: 'pages/people.html'
    };

    function getRouteUrl(viewName, params = {}) {
      const targetRel = PAGE_ROUTES[viewName] || 'index.html';
      let url = ASSET_PREFIX ? (ASSET_PREFIX + targetRel) : targetRel;
      const qs = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.set(k, v);
      });
      const qStr = qs.toString();
      return qStr ? `${url}?${qStr}` : url;
    }

    function switchView(viewName, params = {}) {
      const target = document.getElementById('view-' + viewName);
      if (!target) {
        if (viewName === 'detail' && !params.id && selectedMovieId) {
          params.id = selectedMovieId;
        }
        window.location.href = getRouteUrl(viewName, params);
        return;
      }

      currentView = viewName;

      document.querySelectorAll('.view-section').forEach(sec => {
        sec.classList.add('hidden');
      });
      target.classList.remove('hidden');

      // Update Desktop nav active state
      document.querySelectorAll('.nav-tab-btn').forEach(btn => {
        if (btn.dataset.nav === viewName) {
          btn.classList.add('nav-active');
        } else {
          btn.classList.remove('nav-active');
        }
      });

      // Update Mobile nav active state
      document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
        if (btn.dataset.nav === viewName) {
          btn.classList.remove('text-nua-muted');
          btn.classList.add('text-nua-gold');
        } else {
          btn.classList.remove('text-nua-gold');
          btn.classList.add('text-nua-muted');
        }
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ====================================================
    // RENDER FUNCTIONS
    // ====================================================
    function updatePersonalStats() {
      const watchedCount = MOVIES.filter(m => m.watched).length;
      const likedCount = MOVIES.filter(m => m.liked).length;
      const watchlistCount = MOVIES.filter(m => m.inWatchlist).length;
      const totalReviews = MOVIES.reduce((acc, m) => acc + m.reviews.length, 0);

      const elWatched = document.getElementById('statWatchedCount');
      const elLiked = document.getElementById('statLikedCount');
      const elWatchlist = document.getElementById('statWatchlistCount');
      const elReviews = document.getElementById('statReviewsCount');
      if (elWatched) elWatched.textContent = watchedCount;
      if (elLiked) elLiked.textContent = likedCount;
      if (elWatchlist) elWatchlist.textContent = watchlistCount;
      if (elReviews) elReviews.textContent = totalReviews;
    }

    function createPosterCardHTML(movie) {
      return `
        <div class="poster-card glass-card rounded-xl overflow-hidden flex flex-col justify-between group">
          <div class="relative aspect-[3/4] overflow-hidden bg-[#08120d]">
            <img loading="lazy" decoding="async"
              src="${movie.poster}"
              alt="${movie.title}"
              class="w-full h-full object-cover group-hover:scale-105 transition duration-500 cursor-pointer"
              data-open-movie="${movie.id}"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#08120c] via-transparent to-black/25 pointer-events-none"></div>

            <!-- Letterboxd Quick Action Pill Overlay -->
            <div class="absolute top-2.5 right-2.5 flex items-center gap-1 bg-black/75 backdrop-blur-md border border-nua-gold/30 rounded-full px-2 py-1">
              <button
                type="button"
                data-toggle-watched="${movie.id}"
                class="text-xs px-1 transition ${movie.watched ? 'text-emerald-400 font-bold' : 'text-nua-muted hover:text-nua-text'}"
                title="Mark as Watched"
              >👁</button>
              <button
                type="button"
                data-toggle-liked="${movie.id}"
                class="text-xs px-1 transition ${movie.liked ? 'text-amber-400 font-bold' : 'text-nua-muted hover:text-nua-text'}"
                title="Like Film"
              >♥</button>
              <button
                type="button"
                data-toggle-watchlist="${movie.id}"
                class="text-xs px-1 transition ${movie.inWatchlist ? 'text-nua-gold font-bold' : 'text-nua-muted hover:text-nua-text'}"
                title="Add to Watchlist"
              >${movie.inWatchlist ? '✓' : '＋'}</button>
            </div>
          </div>

          <div class="p-3 space-y-1">
            <button
              type="button"
              data-open-movie="${movie.id}"
              class="text-left w-full font-medium text-xs sm:text-sm text-nua-text hover:text-nua-gold truncate block transition"
            >
              ${movie.title}
            </button>
            <div class="flex items-center justify-between text-xs">
              <span class="text-nua-gold font-semibold flex items-center gap-1">
                <span>★</span>
                <span>${movie.score.toFixed(1)}</span>
              </span>
              <button
                type="button"
                data-quick-log="${movie.id}"
                class="text-[11px] text-nua-muted hover:text-nua-gold transition"
              >
                + Review
              </button>
            </div>
          </div>
        </div>
      `;
    }

    function renderTrending() {
      const grid = document.getElementById('trendingGrid');
      if (!grid) return;
      const filtered = MOVIES.filter(m => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        const inCast = (m.cast || []).some(c => c.name.toLowerCase().includes(q) || (c.role && c.role.toLowerCase().includes(q)));
        return m.title.toLowerCase().includes(q) || m.director.toLowerCase().includes(q) || (m.writer && m.writer.toLowerCase().includes(q)) || m.genreLine.toLowerCase().includes(q) || inCast;
      });
      grid.innerHTML = filtered.map(createPosterCardHTML).join('');
    }

    function renderHomeReviewsFeed() {
      const container = document.getElementById('homeReviewsFeed');
      if (!container) return;
      const featuredList = [
        { movie: MOVIES[0], review: MOVIES[0].reviews[0] },
        { movie: MOVIES[2], review: MOVIES[2].reviews[0] },
        { movie: MOVIES[3], review: MOVIES[3].reviews[0] }
      ];

      container.innerHTML = featuredList.map(({ movie, review }) => `
        <div class="glass-card rounded-xl p-4 flex gap-3.5 items-start hover:border-nua-gold/40 transition">
          <img loading="lazy" decoding="async"
            src="${movie.poster}"
            alt="${movie.title}"
            data-open-movie="${movie.id}"
            class="w-16 h-24 rounded-lg object-cover shrink-0 border border-nua-gold/25 cursor-pointer hover:opacity-90"
          />
          <div class="space-y-1.5 min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <button type="button" data-open-movie="${movie.id}" class="text-xs sm:text-sm font-semibold text-nua-text hover:text-nua-gold truncate">
                ${movie.title} <span class="text-nua-muted font-normal">(${movie.year})</span>
              </button>
              <span class="px-2 py-0.5 rounded bg-nua-gold/15 border border-nua-gold/30 text-nua-gold text-xs font-bold shrink-0">
                ★ ${review.score}
              </span>
            </div>
            <p class="text-xs text-nua-text/85 line-clamp-2 leading-relaxed">
              “${escapeHTML(review.text)}”
            </p>
            <div class="flex items-center justify-between text-[11px] text-nua-muted pt-1">
              <span>โดย <strong class="text-nua-gold/90">${escapeHTML(review.author)}</strong></span>
              <span>${review.date}</span>
            </div>
          </div>
        </div>
      `).join('');
    }

    function renderMovieDetail() {
      if (!document.getElementById('detailTitle')) return;
      const movie = MOVIES.find(m => m.id === selectedMovieId) || MOVIES[0];
      if (window.NuaTMDB && NuaTMDB.needsDetail(movie)) NuaTMDB.enrich(movie).then(() => renderMovieDetail());

      // Update switcher pills
      const $ = id => document.getElementById(id);
      const setText = (id, v) => { const el = $(id); if (el) el.textContent = v; };
      setText('detailCurrentMovieLabel', `${movie.title} (${movie.year})`);
      const switcher = $('detailMovieSwitcher');
      if (switcher) switcher.innerHTML = MOVIES.map(m => `
        <button
          type="button"
          data-select-detail-movie="${m.id}"
          class="px-2.5 py-1 rounded-full text-xs transition ${m.id === movie.id ? 'bg-nua-gold text-nua-bg font-semibold' : 'bg-[#0e2016] text-nua-muted hover:text-nua-text'}"
        >
          ${escapeHTML(m.title)}
        </button>
      `).join('');

      // Hero: backdrop (TMDB backdrop, Dune demo asset, else blurred poster)
      const base = window.NUA_BASE_PATH || '';
      const backdrop = movie.backdrop || (movie.id === 'dune-2' ? base + 'assets/images/bts-arrakis-desert.jpg' : (movie.detailPoster || movie.poster));
      const bd = $('detailBackdrop');
      if (bd) {
        bd.style.backgroundImage = backdrop ? `url("${String(backdrop).replace(/"/g, '%22')}")` : '';
        bd.style.filter = movie.backdrop || movie.id === 'dune-2' ? '' : 'blur(18px) brightness(.6)';
        bd.style.transform = movie.backdrop || movie.id === 'dune-2' ? '' : 'scale(1.15)';
      }
      const posterEl = $('detailPosterImg');
      if (posterEl) { posterEl.src = movie.detailPoster || movie.poster; posterEl.alt = movie.title; }
      setText('detailTitle', movie.title);
      setText('detailMetaLine', movie.genreLine);
      setText('detailScoreBadge', `${movie.score.toFixed(1)}/10`);
      setText('detailReviewCountLabel', `(${movie.reviewsCountText})`);
      setText('detailSynopsis', movie.synopsis);
      setText('detailSynopsisExtra', movie.synopsisExtra || '');
      const rm = $('detailReadMoreBtn');
      if (rm) rm.classList.toggle('hidden', !movie.synopsisExtra);

      // Watched / Like / Watchlist chips
      const chip = on => `flex items-center gap-1 text-xs px-2.5 py-1 rounded-full transition ${on}`;
      const watchedBtn = $('detailToggleWatchedBtn');
      if (watchedBtn) watchedBtn.className = chip(movie.watched ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-[#0e2016] text-nua-muted hover:text-nua-gold border border-nua-border');
      setText('detailWatchedText', movie.watched ? 'Watched ✓' : 'Watched');
      const likeBtn = $('detailToggleLikeBtn');
      if (likeBtn) likeBtn.className = chip(movie.liked ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-[#0e2016] text-nua-muted hover:text-nua-gold border border-nua-border');
      setText('detailLikeText', movie.liked ? 'Liked ♥' : 'Like');
      setText('detailWatchlistIcon', movie.inWatchlist ? '✓' : '＋');
      setText('detailWatchlistBtnText', movie.inWatchlist ? 'In My List' : 'Add to My List');

      // Info row
      setText('detailDirector', movie.director || '—');
      setText('detailWriter', movie.writer || '—');
      setText('detailStudio', movie.studio || '—');
      setText('detailReleaseDate', movie.releaseDate || '—');
      setText('detailRuntime', movie.runtime || '—');
      setText('detailPromoTitle', movie.title);

      // Cast & Crew carousel
      const castGrid = $('detailCastGrid');
      if (castGrid) castGrid.innerHTML = movie.cast.map(c => {
        const badge = /director/i.test(c.type || '') ? 'Director' : (c.gender === 'F' ? 'Actress' : 'Actor');
        const name = escapeHTML(c.name);
        return `
        <button type="button" data-open-person="${name}" class="snap-start shrink-0 w-32 sm:w-36 text-left group" title="${name}">
          <div class="relative aspect-[3/4] rounded-xl overflow-hidden border border-nua-border group-hover:border-nua-gold/60 transition">
            <img loading="lazy" decoding="async" src="${escapeHTML(c.img)}" alt="${name}" class="w-full h-full object-cover" />
            <span class="absolute bottom-1.5 left-1.5 text-[10px] px-1.5 py-0.5 rounded bg-black/60 text-nua-gold">${badge}</span>
          </div>
          <div class="mt-2 text-xs font-semibold text-nua-text group-hover:text-nua-gold truncate transition">${name}</div>
          <div class="text-[11px] text-nua-muted truncate">${escapeHTML(c.role || '')}</div>
        </button>`;
      }).join('');

      // Reviews: score, stars, distribution (from real reviews only), list
      const reviews = movie.reviews || [];
      setText('detailReviewBigScore', movie.score.toFixed(1));
      setText('detailReviewSubCount', movie.reviewsCountText);
      const full = Math.round(movie.score / 2);
      setText('detailReviewStars', '★'.repeat(full) + '☆'.repeat(5 - full));
      const bars = $('detailRatingBars');
      if (bars) {
        if (!reviews.length) {
          bars.innerHTML = '<p class="text-xs text-nua-muted">No ratings yet — be the first to review.</p>';
        } else {
          const counts = [5, 4, 3, 2, 1].map(star => reviews.filter(r => Math.min(5, Math.max(1, Math.round(Number(r.score) / 2))) === star).length);
          bars.innerHTML = counts.map((n, i) => `
            <div class="flex items-center gap-2 text-[11px] text-nua-muted">
              <span class="w-6 text-nua-gold">${5 - i} ★</span>
              <div class="flex-1 h-1.5 rounded-full bg-[#0e2016] overflow-hidden"><div class="h-full bg-nua-gold" style="width:${Math.round(n / reviews.length * 100)}%"></div></div>
              <span class="w-6 text-right">${n}</span>
            </div>`).join('');
        }
      }
      const reviewsList = $('detailReviewsList');
      if (reviewsList) reviewsList.innerHTML = reviews.length ? reviews.map(r => `
        <div class="bg-[#0a1710] border border-nua-border rounded-xl p-3.5 flex items-start gap-3">
          <div class="w-9 h-9 rounded-lg bg-nua-gold/15 border border-nua-gold/40 flex items-center justify-center text-nua-gold font-bold text-xs shrink-0">★</div>
          <div class="space-y-1 flex-1 min-w-0">
            <div class="flex items-center justify-between">
              <span class="text-sm font-bold text-nua-gold">${escapeHTML(String(r.score))}</span>
              <span class="text-[11px] text-nua-muted">${escapeHTML(r.date || '')}</span>
            </div>
            <p class="text-xs sm:text-sm text-nua-text/90">“${escapeHTML(r.text)}”</p>
            <div class="text-[11px] text-nua-muted">${escapeHTML(r.author)}</div>
          </div>
        </div>`).join('') : '';

      // Related movies (genre overlap)
      const related = $('detailRelatedList');
      if (related) {
        const g = new Set(movie.genres || []);
        // movies the admin linked as related come first; genre overlap fills the rest (at least 3 in total)
        const chosen = (movie.relatedIds || []).map(id => MOVIES.find(m => m.id === id)).filter(Boolean).slice(0, 6);
        const fill = MOVIES.filter(m => m.id !== movie.id && !chosen.includes(m))
          .map(m => ({ m, s: (m.genres || []).filter(x => g.has(x)).length }))
          .sort((a, b) => b.s - a.s).slice(0, Math.max(0, 3 - chosen.length)).map(x => x.m);
        const picks = chosen.concat(fill);
        related.innerHTML = picks.map(m => `
          <button type="button" data-open-movie="${m.id}" class="w-full flex items-center gap-3 text-left group">
            <img loading="lazy" decoding="async" src="${escapeHTML(m.poster)}" alt="${escapeHTML(m.title)}" class="w-14 h-20 rounded-lg object-cover border border-nua-border group-hover:border-nua-gold/60 transition shrink-0" />
            <div class="min-w-0">
              <div class="text-sm font-semibold text-nua-text group-hover:text-nua-gold truncate transition">${escapeHTML(m.title)}</div>
              <div class="text-[11px] text-nua-muted truncate">${escapeHTML(m.genreLine || '')}</div>
              <div class="text-[11px] text-nua-gold mt-0.5">★ ${m.score.toFixed(1)}</div>
            </div>
          </button>`).join('');
      }

      // Behind the Scenes Technical Specs & Interactive Gallery
      const btsList = Array.isArray(movie.bts) && movie.bts.length > 0 ? movie.bts : [
        {
          title: `${movie.title} — Production Set`,
          img: movie.poster,
          tag: 'Production Set',
          duration: '03:45 Featurette',
          specs: `Directed by ${movie.director}`,
          note: `เบื้องหลังการถ่ายทำและออกแบบงานสร้างของภาพยนตร์เรื่อง ${movie.title}`,
          quote: `“ทุกองค์ประกอบภาพใน ${movie.title} ออกแบบมาเพื่อถ่ายทอดอารมณ์ของตัวละครอย่างแท้จริง” — ${movie.director}`
        }
      ];

      const countBadge = document.getElementById('detailBtsCountBadge');
      if (countBadge) countBadge.textContent = `${btsList.length} ฉากเบื้องหลัง`;

      const specs = movie.productionSpecs || MOVIE_PRODUCTION_SPECS[movie.id] || {
        camera: 'ARRI Alexa Mini LF / 35mm Film',
        lens: 'Panavision Anamorphic Prime Lenses',
        sound: 'Dolby Atmos Theatrical Mix',
        location: `${movie.studio || 'Studio'} Main Stage & On-Location`,
        aspectRatio: '2.39:1 Widescreen'
      };

      const specsBar = document.getElementById('detailBtsSpecsBar');
      if (specsBar) {
        specsBar.innerHTML = `
          <div class="space-y-0.5">
            <div class="text-[10px] uppercase tracking-wider text-nua-gold">🎥 Camera &amp; Format</div>
            <div class="text-xs font-medium text-nua-text truncate" title="${specs.camera}">${specs.camera}</div>
          </div>
          <div class="space-y-0.5">
            <div class="text-[10px] uppercase tracking-wider text-nua-gold">🔭 Lenses &amp; Aspect Ratio</div>
            <div class="text-xs font-medium text-nua-text truncate" title="${specs.lens}">${specs.lens}</div>
          </div>
          <div class="space-y-0.5">
            <div class="text-[10px] uppercase tracking-wider text-nua-gold">🔊 Sound Mix</div>
            <div class="text-xs font-medium text-nua-text truncate" title="${specs.sound}">${specs.sound}</div>
          </div>
          <div class="space-y-0.5">
            <div class="text-[10px] uppercase tracking-wider text-nua-gold">📍 Filming Locations</div>
            <div class="text-xs font-medium text-nua-text truncate" title="${specs.location}">${specs.location}</div>
          </div>
        `;
      }

      const btsGrid = document.getElementById('detailBtsGrid');
      btsGrid.innerHTML = btsList.map((b, idx) => `
        <button
          type="button"
          data-open-bts="${idx}"
          class="group text-left bg-[#0a1710] border border-nua-border hover:border-nua-gold/60 rounded-xl overflow-hidden flex flex-col justify-between transition shadow-md"
        >
          <div class="relative aspect-[16/9] overflow-hidden bg-[#060f0a] w-full">
            <img loading="lazy" decoding="async" src="${b.img}" alt="${b.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/30"></div>
            <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-black/80 text-nua-gold border border-nua-gold/35">
              🎞 ${b.tag || `BTS #${idx + 1}`}
            </span>
            <span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] bg-black/75 text-nua-text/90 border border-white/15">
              ▶ ${b.duration || '04:00 Clip'}
            </span>
            <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
              <span class="w-11 h-11 rounded-full bg-nua-gold text-nua-bg flex items-center justify-center font-bold shadow-xl transform scale-90 group-hover:scale-100 transition">
                ▶
              </span>
            </div>
            <span class="absolute bottom-2 left-2.5 right-2.5 text-xs sm:text-sm font-semibold text-nua-text group-hover:text-nua-gold transition truncate">
              ${b.title}
            </span>
          </div>
          <div class="p-3.5 space-y-2 flex-1 flex flex-col justify-between w-full">
            <p class="text-xs text-nua-muted line-clamp-2 leading-relaxed">${b.note}</p>
            <div class="flex items-center justify-between pt-2 border-t border-nua-border/60 text-[11px]">
              <span class="text-nua-gold/85 truncate max-w-[70%]">${b.specs || `Dir. ${movie.director}`}</span>
              <span class="text-nua-gold font-medium group-hover:translate-x-0.5 transition shrink-0">ดูเบื้องหลัง →</span>
            </div>
          </div>
        </button>
      `).join('');
    }

    function updateVipUiStatus() {
      const btnText = document.getElementById('vipActionBtnText');
      if (btnText) {
        btnText.textContent = isVipMember ? 'NUA+ Member Active ✓' : 'Join NUA+';
      }
      const statusPill = document.getElementById('vipHeroStatusPill');
      if (statusPill) {
        statusPill.textContent = isVipMember ? 'NUA+ MEMBER UNLOCKED • FULL ACCESS ✓' : 'nua✦ Private Screening & Archive';
      }
      const statusBar = document.getElementById('vipMemberStatusBar');
      if (statusBar) {
        statusBar.innerHTML = isVipMember
          ? '<span class="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-medium">✓ คุณเป็นสมาชิก nua✦ NUA+ แล้ว — สามารถรับชมสารคดีเบื้องหลัง คลาสเรียน และอ่านบทภาพยนตร์ครบทุกตอน</span>'
          : 'สถานะปัจจุบัน: โหมดผู้เยี่ยมชม (กดปุ่ม <strong class="text-nua-gold">Join NUA+</strong> ด้านบน หรือปลดล็อกในหน้าต่างเพลเยอร์เพื่อดูครบทุกตอนฟรี)';
      }
    }

    function renderVipContent() {
      updateVipUiStatus();
      const grid = document.getElementById('vipContentGrid');
      if (!grid) return;
      const items = VIP_ITEMS.filter(item => currentVipFilter === 'all' || item.category === currentVipFilter);

      const countBadge = document.getElementById('vipCountBadge');
      if (countBadge) {
        countBadge.textContent = `${items.length} เนื้อหาพิเศษ (${isVipMember ? 'ปลดล็อกครบทุกตอน ✓' : 'คลิกเพื่อดูตัวอย่าง / ปลดล็อก'})`;
      }

      grid.innerHTML = items.map(item => {
        const chapterCount = (item.chapters || []).length;
        const statusBadge = isVipMember
          ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/90 text-emerald-300 border border-emerald-500/40">✓ Unlocked</span>`
          : `<span class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-black/80 text-nua-goldLight border border-nua-gold/30">♛ NUA+ Preview</span>`;

        return `
        <div
          data-open-vip="${item.id}"
          class="poster-card glass-card rounded-xl overflow-hidden cursor-pointer group flex flex-col justify-between border border-nua-border hover:border-nua-gold/60 transition"
        >
          <div class="relative aspect-[16/10] overflow-hidden bg-[#060f0a]">
            <img loading="lazy" decoding="async" src="${item.img}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#08120c] via-transparent to-black/35"></div>
            <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-black/80 text-nua-gold border border-nua-gold/35 truncate">
                ♛ ${item.duration}
              </span>
              ${statusBadge}
            </div>
            <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
              <span class="w-11 h-11 rounded-full bg-nua-gold text-nua-bg flex items-center justify-center font-bold shadow-xl">
                ▶
              </span>
            </div>
            <span class="absolute bottom-2 left-2.5 px-2 py-0.5 rounded text-[10px] bg-black/75 text-nua-gold border border-nua-gold/25">
              📑 ${chapterCount} ตอนย่อย / ซีน
            </span>
          </div>
          <div class="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
            <div class="space-y-1">
              <div class="text-[11px] text-nua-gold font-medium flex items-center justify-between">
                <span>${item.category}</span>
                <span class="text-[10px] text-nua-muted">4K HDR</span>
              </div>
              <h3 class="text-sm font-semibold text-nua-text group-hover:text-nua-gold transition leading-snug">${item.title}</h3>
              <p class="text-xs text-nua-muted line-clamp-2 pt-0.5 leading-relaxed">${item.desc}</p>
            </div>
            <div class="pt-2 border-t border-nua-border/60 flex items-center justify-between text-[11px] text-nua-gold">
              <span>${item.category === 'Exclusive Content' ? '📖 เปิดอ่านบทภาพยนตร์' : '🎬 เปิดเพลเยอร์รับชม'}</span>
              <span class="group-hover:translate-x-0.5 transition">→</span>
            </div>
          </div>
        </div>
      `;
      }).join('');
    }

    function renderCatalogAndDiary() {
      const grid = document.getElementById('catalogGrid');
      if (!grid) return;
      const filtered = MOVIES.filter(m => {
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          const inCast = (m.cast || []).some(c => c.name.toLowerCase().includes(q) || (c.role && c.role.toLowerCase().includes(q)));
          const match = m.title.toLowerCase().includes(q) || m.director.toLowerCase().includes(q) || (m.writer && m.writer.toLowerCase().includes(q)) || inCast;
          if (!match) return false;
        }
        if (currentCatalogFilter === 'all') return true;
        if (currentCatalogFilter === 'watched') return m.watched;
        if (currentCatalogFilter === 'liked') return m.liked;
        if (currentCatalogFilter === 'watchlist') return m.inWatchlist;
        return m.genres.includes(currentCatalogFilter);
      });

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center py-10 text-sm text-nua-muted">ไม่พบภาพยนตร์ในหมวดหมู่นี้</div>`;
      } else {
        grid.innerHTML = filtered.map(createPosterCardHTML).join('');
      }

      // Render Diary Logs Table
      const diaryContainer = document.getElementById('diaryLogsContainer');
      const allLogs = [];
      MOVIES.forEach(m => {
        m.reviews.forEach(r => {
          allLogs.push({ movie: m, review: r });
        });
      });

      diaryContainer.innerHTML = allLogs.map(({ movie, review }) => `
        <div class="py-3 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <img loading="lazy" decoding="async" src="${movie.poster}" alt="${movie.title}" class="w-10 h-14 rounded object-cover border border-nua-gold/30 shrink-0" />
            <div class="min-w-0">
              <button type="button" data-open-movie="${movie.id}" class="font-semibold text-nua-text hover:text-nua-gold transition truncate block">
                ${movie.title} <span class="text-xs text-nua-muted font-normal">(${movie.year})</span>
              </button>
              <p class="text-xs text-nua-muted truncate max-w-xl">“${escapeHTML(review.text)}” — <span class="text-nua-gold/80">${escapeHTML(review.author)}</span></p>
            </div>
          </div>
          <div class="flex items-center gap-3 shrink-0">
            <span class="px-2.5 py-1 rounded-full bg-nua-gold/15 border border-nua-gold/30 text-nua-gold text-xs font-semibold">★ ${review.score}</span>
            <span class="text-xs text-nua-muted">${review.date || 'Oct 2026'}</span>
          </div>
        </div>
      `).join('');
    }

    let communityCat = 'all';
    let communityQuery = '';
    let communitySort = 'latest';
    const COMMUNITY_CATS = [
      { key: 'all', label: 'All Discussions', icon: '💬' },
      { key: 'movies', label: 'Movies', icon: '🎞' },
      { key: 'crew', label: 'Actors & Crew', icon: '🎭' },
      { key: 'reviews', label: 'Reviews', icon: '★' },
      { key: 'general', label: 'General', icon: '☰' },
      { key: 'events', label: 'Events', icon: '📅' }
    ];
    const COMMUNITY_TAG_CAT = {
      'Film Analysis': 'movies', 'Curated List': 'movies', 'Cinematography': 'movies', 'Film Talk': 'movies', 'Movie Discussion': 'movies',
      'Director Spotlight': 'crew', 'Review': 'reviews', 'Events': 'events'
    };
    const threadCat = t => COMMUNITY_TAG_CAT[t.tag] || 'general';

    function renderCommunity() {
      const grid = document.getElementById('communityThreadsGrid');
      if (!grid) return;

      const bar = document.getElementById('communityCatBar');
      if (bar) bar.innerHTML = COMMUNITY_CATS.map(c => `
        <button type="button" data-community-cat="${c.key}" class="px-4 py-2 rounded-full text-xs font-medium transition flex items-center gap-1.5 ${c.key === communityCat ? 'bg-nua-gold text-nua-bg' : 'bg-[#0d1d15]/80 text-nua-muted hover:text-nua-gold border border-nua-border'}"><span aria-hidden="true">${c.icon}</span>${c.label}</button>`).join('');

      // Sidebar: real numbers from the threads on this site
      const stats = document.getElementById('communityStats');
      if (stats) {
        const rows = [['Discussions', COMMUNITY_THREADS.length], ['Comments', COMMUNITY_THREADS.reduce((n, t) => n + (t.comments || 0), 0)], ['Likes', COMMUNITY_THREADS.reduce((n, t) => n + (t.likes || 0), 0)]];
        stats.innerHTML = rows.map(([l, n]) => `<div class="flex items-baseline justify-between"><span class="text-xs text-nua-muted">${l}</span><span class="font-editorial text-2xl text-nua-text">${n.toLocaleString()}</span></div>`).join('');
      }
      const tagBox = document.getElementById('communityTags');
      if (tagBox) {
        const tags = [...new Set(COMMUNITY_THREADS.map(t => t.tag))];
        tagBox.innerHTML = tags.map(tg => `<button type="button" data-community-tag="${escapeHTML(tg)}" class="px-3 py-1 rounded-full text-xs border border-nua-gold/30 text-nua-gold hover:bg-nua-gold/10 transition">${escapeHTML(tg)}</button>`).join('');
      }

      const q = communityQuery;
      const list = COMMUNITY_THREADS
        .map((t, i) => ({ t, i }))
        .filter(({ t }) => communityCat === 'all' || threadCat(t) === communityCat)
        .filter(({ t }) => !q || [t.title, t.excerpt, t.tag, t.author].join(' ').toLowerCase().includes(q))
        .sort((a, b) => communitySort === 'likes' ? b.t.likes - a.t.likes : communitySort === 'comments' ? b.t.comments - a.t.comments : a.i - b.i)
        .map(x => x.t);

      if (!list.length) {
        grid.innerHTML = '<div class="col-span-full text-center py-10 text-sm text-nua-muted">No discussions found.</div>';
        return;
      }
      grid.innerHTML = list.map(t => `
        <article class="glass-card rounded-2xl overflow-hidden flex flex-col hover:border-nua-gold/40 transition">
          <div class="relative h-40 sm:h-44 bg-gradient-to-br from-[#12301d] to-[#0a150f]">
            ${t.img ? `<img loading="lazy" decoding="async" src="${escapeHTML(t.img)}" alt="" class="absolute inset-0 w-full h-full object-cover" />` : ''}
            <div class="absolute inset-0 bg-gradient-to-t from-[#0b1811] via-transparent to-black/20"></div>
            <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] bg-black/55 backdrop-blur text-nua-goldLight border border-nua-gold/30 font-medium">${escapeHTML(t.tag)}</span>
          </div>
          <div class="p-5 flex flex-col gap-3 flex-1 justify-between">
            <div class="space-y-2">
              <h3 class="font-editorial text-base sm:text-lg text-nua-text leading-snug">${escapeHTML(t.title)}</h3>
              <p class="text-xs text-nua-muted leading-relaxed line-clamp-2">${escapeHTML(t.excerpt)}</p>
            </div>
            <div class="flex items-center justify-between pt-3 border-t border-nua-border text-xs">
              <div class="flex items-center gap-2 min-w-0">
                <img loading="lazy" decoding="async" src="${escapeHTML(t.avatar)}" alt="${escapeHTML(t.author)}" class="w-7 h-7 rounded-full object-cover border border-nua-gold/40" />
                <span class="text-nua-text/90 font-medium truncate">${escapeHTML(t.author)}</span>
              </div>
              <div class="flex items-center gap-3 shrink-0">
                <button type="button" data-like-thread="${t.id}" class="transition ${t.liked ? 'text-nua-gold' : 'text-nua-muted hover:text-nua-text'}" aria-label="Like">♥ ${t.likes}</button>
                <span class="text-nua-muted">💬 ${t.comments}</span>
                <span class="text-nua-muted hidden sm:inline">${escapeHTML(t.time)}</span>
              </div>
            </div>
          </div>
        </article>
      `).join('');
    }

    function populateLogModalSelect(defaultMovieId) {
      const select = document.getElementById('logMovieSelect');
      select.innerHTML = MOVIES.map(m => `
        <option value="${m.id}" ${m.id === defaultMovieId ? 'selected' : ''}>${m.title} (${m.year})</option>
      `).join('');
    }

    function openLogModal(movieId) {
      populateLogModalSelect(movieId || selectedMovieId);
      document.getElementById('logModal').classList.remove('hidden');
    }

    function closeLogModal() {
      document.getElementById('logModal').classList.add('hidden');
    }

    // Interactive Media / BTS Lightbox / NUA+ Player State
    let mediaModalState = {
      mode: 'bts', // 'bts' | 'vip' | 'trailer'
      movieId: 'dune-2',
      vipId: null,
      items: [],
      activeIndex: 0,
      isPlaying: false,
      progress: 22,
      commentaryOn: false,
      cleanView: false,
      timerId: null
    };

    function stopMediaPlayback() {
      mediaModalState.isPlaying = false;
      if (mediaModalState.timerId) {
        clearInterval(mediaModalState.timerId);
        mediaModalState.timerId = null;
      }
      syncMediaPlaybackUI();
    }

    function toggleMediaPlayback() {
      if (mediaModalState.mode === 'vip' && !isVipMember && mediaModalState.activeIndex > 0) {
        showToast('กรุณากดปุ่ม "♛ ปลดล็อก NUA+ ทันที (ฟรี)" เพื่อรับชมตอนที่ 2 ขึ้นไป');
        return;
      }
      mediaModalState.isPlaying = !mediaModalState.isPlaying;
      if (mediaModalState.isPlaying) {
        if (mediaModalState.timerId) clearInterval(mediaModalState.timerId);
        mediaModalState.timerId = setInterval(() => {
          mediaModalState.progress += 2;
          if (mediaModalState.progress > 100) {
            mediaModalState.progress = 0;
            if (mediaModalState.items.length > 1) {
              const nextIdx = (mediaModalState.activeIndex + 1) % mediaModalState.items.length;
              if (mediaModalState.mode !== 'vip' || isVipMember || nextIdx === 0) {
                selectMediaItemIndex(nextIdx, true);
              } else {
                stopMediaPlayback();
                showToast('จบตัวอย่างตอนที่ 1 — กดปลดล็อก NUA+ เพื่อเล่นตอนถัดไปอัตโนมัติ!');
              }
            }
          }
          syncMediaPlaybackUI();
        }, 450);
      } else {
        if (mediaModalState.timerId) {
          clearInterval(mediaModalState.timerId);
          mediaModalState.timerId = null;
        }
      }
      syncMediaPlaybackUI();
    }

    function formatSec(sec) {
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function syncMediaPlaybackUI() {
      const totalSec = 255;
      const curSec = Math.round((mediaModalState.progress / 100) * totalSec);
      const fill = document.getElementById('mediaProgressFill');
      if (fill) fill.style.width = `${mediaModalState.progress}%`;

      const timeEl = document.getElementById('mediaTimeDisplay');
      if (timeEl) timeEl.textContent = `${formatSec(curSec)} / ${formatSec(totalSec)}`;

      const centerIcon = document.getElementById('mediaCenterPlayIcon');
      const centerBtn = document.getElementById('mediaCenterPlayBtn');
      const barLabel = document.getElementById('mediaBarPlayLabel');
      const statusText = document.getElementById('mediaStreamStatusText');
      const statusDot = document.getElementById('mediaStreamDot');

      if (mediaModalState.isPlaying) {
        if (centerIcon) centerIcon.textContent = '❚❚';
        if (centerBtn) centerBtn.classList.add('opacity-0', 'group-hover:opacity-100');
        if (barLabel) barLabel.textContent = '❚❚ หยุดชั่วคราว (Playing)';
        if (statusText) statusText.textContent = '● PLAYING 4K STREAM • DOLBY ATMOS';
        if (statusDot) statusDot.className = 'w-2 h-2 rounded-full bg-emerald-400 animate-ping';
      } else {
        if (centerIcon) centerIcon.textContent = '▶';
        if (centerBtn) centerBtn.classList.remove('opacity-0', 'group-hover:opacity-100');
        if (barLabel) barLabel.textContent = '▶ เล่นฟุตเทจเบื้องหลัง';
        if (statusText) statusText.textContent = mediaModalState.mode === 'vip' ? '♛ NUA+ 4K STREAM • READY' : '4K PRODUCTION ARCHIVE • READY';
        if (statusDot) statusDot.className = 'w-2 h-2 rounded-full bg-nua-gold';
      }

      const captionEl = document.getElementById('mediaCommentaryCaption');
      const commBtn = document.getElementById('mediaCommentaryToggleBtn');
      const currentItem = mediaModalState.items[mediaModalState.activeIndex];
      if (captionEl && commBtn) {
        if (mediaModalState.commentaryOn && !mediaModalState.cleanView) {
          captionEl.classList.remove('hidden');
          captionEl.textContent = currentItem?.quote || '🎙 “การจัดแสงและมุมกล้องในฉากนี้ออกแบบมาเพื่อถ่ายทอดอารมณ์ของตัวละครอย่างสมจริงที่สุด”';
          commBtn.textContent = '🎧 ซับไตเติลบรรยายเบื้องหลัง: เปิด ✓';
          commBtn.className = 'px-2 py-0.5 rounded bg-nua-gold text-nua-bg font-semibold transition';
        } else {
          captionEl.classList.add('hidden');
          commBtn.textContent = '🎧 ซับไตเติลบรรยายเบื้องหลัง: ปิด';
          commBtn.className = 'px-2 py-0.5 rounded bg-nua-gold/15 border border-nua-gold/30 text-nua-gold hover:bg-nua-gold/25 transition';
        }
      }

      const grad = document.getElementById('mediaViewportGradient');
      const bar = document.getElementById('mediaPlayerControlsBar');
      const pill = document.getElementById('mediaStreamStatusPill');
      const cleanBtn = document.getElementById('mediaToggleCleanViewBtn');
      if (mediaModalState.cleanView) {
        grad?.classList.add('opacity-0');
        bar?.classList.add('hidden');
        pill?.classList.add('hidden');
        centerBtn?.classList.add('hidden');
        if (cleanBtn) cleanBtn.textContent = '🎛 แสดงแถบควบคุม (Show Controls)';
      } else {
        grad?.classList.remove('opacity-0');
        bar?.classList.remove('hidden');
        pill?.classList.remove('hidden');
        centerBtn?.classList.remove('hidden');
        if (cleanBtn) cleanBtn.textContent = '🔍 ดูภาพเต็ม (Clean View)';
      }
    }

    function selectMediaItemIndex(index, keepPlaying = false) {
      const items = mediaModalState.items;
      if (!items || items.length === 0) return;
      const safeIdx = ((index % items.length) + items.length) % items.length;

      if (mediaModalState.mode === 'vip' && !isVipMember && safeIdx > 0) {
        showToast('🔒 ตอนที่ ' + (safeIdx + 1) + ' สำหรับสมาชิก NUA+ — กดปุ่ม "♛ ปลดล็อก NUA+ ทันที (ฟรี)" ด้านล่างเพื่อเปิดดูได้เลย!');
        const banner = document.getElementById('mediaVipUnlockBanner');
        if (banner) {
          banner.classList.remove('hidden');
          banner.classList.add('ring-2', 'ring-nua-gold');
          setTimeout(() => banner.classList.remove('ring-2', 'ring-nua-gold'), 1200);
        }
        return;
      }

      mediaModalState.activeIndex = safeIdx;
      if (!keepPlaying) {
        mediaModalState.progress = 18 + (safeIdx * 15) % 60;
      }

      const cur = items[safeIdx];
      document.getElementById('mediaModalBadge').textContent = cur.badge || 'BEHIND THE SCENES';
      document.getElementById('mediaModalTitle').textContent = cur.title || '';
      document.getElementById('mediaModalSubtitle').textContent = cur.subtitle || '';
      document.getElementById('mediaModalImg').src = cur.img || '';
      document.getElementById('mediaModalBody').textContent = cur.body || '';

      const counterEl = document.getElementById('mediaModalCounter');
      if (counterEl) {
        counterEl.textContent = `${safeIdx + 1} / ${items.length}`;
      }

      const prevBtn = document.getElementById('mediaModalPrevBtn');
      const nextBtn = document.getElementById('mediaModalNextBtn');
      const nextTextBtn = document.getElementById('mediaModalNextTextBtn');
      if (items.length <= 1) {
        prevBtn?.classList.add('hidden');
        nextBtn?.classList.add('hidden');
        nextTextBtn?.classList.add('hidden');
      } else {
        prevBtn?.classList.remove('hidden');
        nextBtn?.classList.remove('hidden');
        nextTextBtn?.classList.remove('hidden');
      }

      const vipBanner = document.getElementById('mediaVipUnlockBanner');
      if (vipBanner) {
        if (mediaModalState.mode === 'vip' && !isVipMember) {
          vipBanner.classList.remove('hidden');
        } else {
          vipBanner.classList.add('hidden');
        }
      }

      const stripWrap = document.getElementById('mediaModalThumbsWrap');
      const stripEl = document.getElementById('mediaModalThumbsStrip');
      const stripHeading = document.getElementById('mediaStripHeading');
      if (stripWrap && stripEl) {
        if (items.length <= 1) {
          stripWrap.classList.add('hidden');
        } else {
          stripWrap.classList.remove('hidden');
          if (stripHeading) {
            stripHeading.textContent = mediaModalState.mode === 'vip'
              ? '♛ เลือกตอนย่อย / ซีนในบทภาพยนตร์ (Chapters & Script Scenes)'
              : '🎞 เลือกฉากเบื้องหลังในภาพยนตร์เรื่องนี้ (Behind the Scenes Gallery)';
          }
          stripEl.innerHTML = items.map((it, idx) => {
            const isActive = idx === safeIdx;
            const isLocked = mediaModalState.mode === 'vip' && !isVipMember && idx > 0;
            return `
              <button
                type="button"
                data-media-select-idx="${idx}"
                class="text-left rounded-xl p-2 border transition flex items-center gap-2.5 ${
                  isActive
                    ? 'bg-nua-gold/20 border-nua-gold text-nua-text shadow-md'
                    : 'bg-[#0a1710] border-nua-border hover:border-nua-gold/45 text-nua-muted hover:text-nua-text'
                }"
              >
                <div class="relative w-16 h-10 rounded-lg overflow-hidden shrink-0 bg-black border border-nua-border">
                  <img loading="lazy" decoding="async" src="${it.img}" alt="${it.shortTitle || it.title}" class="w-full h-full object-cover ${isLocked ? 'opacity-40' : ''}" />
                  ${isLocked ? '<span class="absolute inset-0 flex items-center justify-center text-xs">🔒</span>' : ''}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="text-[10px] font-semibold ${isActive ? 'text-nua-gold' : 'text-nua-gold/75'} truncate">
                    ${it.stepLabel || `Scene #${idx + 1}`} ${isLocked ? '• 🔒 NUA+' : ''}
                  </div>
                  <div class="text-xs font-medium text-nua-text truncate">${it.shortTitle || it.title}</div>
                </div>
              </button>
            `;
          }).join('');
        }
      }

      const deepBox = document.getElementById('mediaModalDeepBox');
      if (deepBox) {
        if (cur.script) {
          deepBox.innerHTML = `
            <div class="bg-[#07110b] border border-nua-gold/30 rounded-xl p-3.5 space-y-1.5 font-mono">
              <div class="flex items-center justify-between text-[10px] uppercase tracking-widest text-nua-gold border-b border-nua-border pb-1.5">
                <span>📜 บทภาพยนตร์ / บันทึกผู้กำกับ &amp; บทสัมภาษณ์ (Archive Excerpt)</span>
                <span>${cur.stepLabel || 'ORIGINAL TEXT'}</span>
              </div>
              <pre class="text-xs text-nua-text/95 whitespace-pre-wrap leading-relaxed font-sans pt-1">${cur.script}</pre>
            </div>
          `;
        } else {
          deepBox.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="text-nua-gold font-medium">🎥 ข้อมูลกองถ่าย: <strong class="text-nua-text font-normal">${cur.specs || '4K Master Production Still'}</strong></span>
              <span class="text-nua-muted">${cur.duration || 'High-Resolution Archive'}</span>
            </div>
            ${cur.quote ? `<blockquote class="p-3 rounded-lg bg-[#08150e] border-l-2 border-nua-gold text-xs text-nua-goldLight italic">${cur.quote}</blockquote>` : ''}
          `;
        }
      }

      syncMediaPlaybackUI();
    }

    function openMediaModal({ badge, title, subtitle, img, body, mode = 'trailer', movieId = null, vipId = null, items = null, startIndex = 0 }) {
      stopMediaPlayback();
      mediaModalState.mode = mode;
      mediaModalState.movieId = movieId || selectedMovieId || 'dune-2';
      mediaModalState.vipId = vipId;
      mediaModalState.cleanView = false;

      if (Array.isArray(items) && items.length > 0) {
        mediaModalState.items = items;
      } else {
        mediaModalState.items = [{
          badge: badge || 'OFFICIAL 4K STREAM',
          title: title || '',
          shortTitle: title || '',
          subtitle: subtitle || '',
          img: img || '',
          body: body || '',
          stepLabel: 'MAIN STREAM',
          specs: subtitle || '4K Dolby Vision & Dolby Atmos',
          quote: '“ภาพยนตร์ทุกเรื่องใน nua✦ คัดสรรมาเพื่อประสบการณ์การรับชมที่สมบูรณ์แบบที่สุด”'
        }];
      }

      selectMediaItemIndex(startIndex, false);
      document.getElementById('mediaModal').classList.remove('hidden');
    }

    function openBtsGalleryModal(movieId, startIndex = 0) {
      const movie = MOVIES.find(m => m.id === movieId) || MOVIES[0];
      const specs = movie.productionSpecs || MOVIE_PRODUCTION_SPECS[movie.id] || {};
      const btsList = Array.isArray(movie.bts) && movie.bts.length > 0 ? movie.bts : [
        { title: `${movie.title} — Production Set`, img: movie.poster, note: movie.synopsis }
      ];

      const modalItems = btsList.map((b, idx) => ({
        badge: `🎞 BEHIND THE SCENES • ${b.tag || `SCENE #${idx + 1}`}`,
        stepLabel: `${b.tag || `BTS #${idx + 1}`} (${b.duration || '04:00'})`,
        shortTitle: b.title,
        title: b.title,
        subtitle: `${movie.title} (${movie.year}) • Dir. ${movie.director} • ${specs.camera || 'Cinema 4K'}`,
        img: b.img || movie.poster,
        body: b.note || movie.synopsis,
        specs: b.specs || `${specs.camera || 'ARRI Alexa'} • ${specs.location || movie.studio}`,
        duration: b.duration || '04:15 Featurette',
        quote: b.quote || `“เบื้องหลังการถ่ายทำภาพยนตร์เรื่อง ${movie.title} โดยผู้กำกับ ${movie.director}”`
      }));

      openMediaModal({
        mode: 'bts',
        movieId: movie.id,
        items: modalItems,
        startIndex
      });
    }

    function openVipItemModal(vipId, startIndex = 0) {
      const item = VIP_ITEMS.find(v => v.id === vipId) || VIP_ITEMS[0];
      const chapters = Array.isArray(item.chapters) && item.chapters.length > 0 ? item.chapters : [
        { time: '00:00', title: item.title, img: item.img, detail: item.desc }
      ];

      const modalItems = chapters.map((ch, idx) => ({
        badge: `♛ NUA+ EXCLUSIVE • ${item.category.toUpperCase()}`,
        stepLabel: `${ch.time || `PART ${idx + 1}`}`,
        shortTitle: ch.title,
        title: `${item.title} — ${ch.title}`,
        subtitle: `${item.duration} • ${isVipMember ? 'NUA+ Full Access Unlocked ✓' : 'NUA+ Preview Mode'}`,
        img: ch.img || item.img,
        body: ch.detail || item.desc,
        script: ch.script || '',
        quote: ch.script ? ch.script.split('\n')[0] : item.desc
      }));

      openMediaModal({
        mode: 'vip',
        movieId: item.movieId || selectedMovieId,
        vipId: item.id,
        items: modalItems,
        startIndex
      });
    }

    function closeMediaModal() {
      stopMediaPlayback();
      document.getElementById('mediaModal').classList.add('hidden');
    }


    // Find all movies in MOVIES where a person participated (as Cast, Director, or Writer)
    function getPersonMovies(personName) {
      if (!personName) return [];
      const target = personName.trim().toLowerCase();
      const results = [];

      MOVIES.forEach(m => {
        const roles = [];
        if (m.director && m.director.trim().toLowerCase() === target) {
          roles.push('Director (ผู้กำกับ)');
        }
        if (m.writer && m.writer.trim().toLowerCase() === target) {
          roles.push('Writer (ผู้เขียนบท)');
        }
        if ((m.producers || []).some(n => String(n).trim().toLowerCase() === target)) {
          roles.push('Producer (โปรดิวเซอร์)');
        }
        (m.cast || []).forEach(c => {
          if (c.name && c.name.trim().toLowerCase() === target) {
            roles.push(`${c.role} ${c.type || '(Actor)'}`);
          }
        });

        if (roles.length > 0) {
          results.push({
            movie: m,
            rolesText: Array.from(new Set(roles)).join(' • ')
          });
        }
      });
      return results;
    }

    let currentModalPersonName = '';

    function openPersonModal(personName) {
      if (!personName) return;
      syncPeopleFromMovies();
      const cleanName = personName.trim();
      currentModalPersonName = cleanName;

      // Case-insensitive lookup in PEOPLE_DB
      let personKey = Object.keys(PEOPLE_DB).find(k => k.toLowerCase() === cleanName.toLowerCase());
      let profile = personKey ? PEOPLE_DB[personKey] : {
        name: cleanName,
        type: 'Actor / Filmmaker',
        avatar: AVATAR_PRESETS[0],
        bio: `นักแสดงและทีมงานภาพยนตร์ในคอมมูนิตี้ nua✦`,
        notableWorks: []
      };

      const matchedMovies = getPersonMovies(cleanName);

      document.getElementById('personModalAvatar').src = profile.avatar || AVATAR_PRESETS[0];
      document.getElementById('personModalName').textContent = profile.name || cleanName;
      document.getElementById('personModalRoleBadge').textContent = profile.type || 'Actor';
      document.getElementById('personModalBio').textContent = profile.bio || 'นักแสดงและทีมงานภาพยนตร์ในระบบ nua✦';
      document.getElementById('personModalMovieCountBadge').textContent = `🎬 ${matchedMovies.length} ภาพยนตร์ในระบบ nua✦`;

      const moviesGrid = document.getElementById('personModalMoviesGrid');
      if (matchedMovies.length === 0) {
        moviesGrid.innerHTML = `
          <div class="col-span-full bg-[#0a1710] border border-nua-border rounded-xl p-4 text-center text-xs text-nua-muted">
            ยังไม่มีภาพยนตร์ที่ผูกกับชื่อนี้ในระบบ กดปุ่ม <strong class="text-nua-gold">"+ เพิ่มหนังใหม่ให้ดาราคนนี้ในหลังบ้าน"</strong> ด้านบนเพื่อเพิ่มหนังได้เลย
          </div>
        `;
      } else {
        moviesGrid.innerHTML = matchedMovies.map(({ movie, rolesText }) => `
          <div
            data-person-jump-movie="${movie.id}"
            class="bg-[#0a1710] hover:bg-[#0f2117] border border-nua-border hover:border-nua-gold/60 rounded-xl p-3 flex items-center gap-3.5 cursor-pointer transition group"
          >
            <img loading="lazy" decoding="async" src="${movie.poster}" alt="${movie.title}" class="w-14 h-20 rounded-lg object-cover border border-nua-gold/30 shrink-0 group-hover:scale-105 transition" />
            <div class="min-w-0 flex-1 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs sm:text-sm font-semibold text-nua-text group-hover:text-nua-gold truncate transition">${movie.title}</span>
                <span class="text-xs font-bold text-nua-gold shrink-0">★ ${movie.score.toFixed(1)}</span>
              </div>
              <div class="text-[11px] text-nua-muted">${movie.year} • ${movie.genres.join(' / ')}</div>
              <div class="text-xs text-nua-goldLight font-medium truncate">รับบท/หน้าที่: ${rolesText}</div>
              <div class="text-[10px] text-nua-gold/80 pt-0.5 group-hover:underline">คลิกเพื่อดูรายละเอียดหนังเรื่องนี้ →</div>
            </div>
          </div>
        `).join('');
      }

      const notableContainer = document.getElementById('personModalNotableWorks');
      const works = profile.notableWorks && profile.notableWorks.length > 0
        ? profile.notableWorks
        : ['ยังไม่มีข้อมูลผลงานเด่นเพิ่มเติม'];

      notableContainer.innerHTML = works.map(w => `
        <span class="px-3 py-1 rounded-full text-xs bg-[#0a1710] border border-nua-gold/25 text-nua-text/90">
          ✦ ${w}
        </span>
      `).join('');

      document.getElementById('personModal').classList.remove('hidden');
    }

    function closePersonModal() {
      document.getElementById('personModal').classList.add('hidden');
    }

    // ====================================================
    // PEOPLE DIRECTORY (actors, actresses, directors, producers, writers)
    // ====================================================
    let peopleFilter = 'all';
    let peopleQuery = '';
    let peopleSort = 'name';
    const PEOPLE_FILTERS = [
      { key: 'all', label: 'All', icon: '✦' },
      { key: 'cast', label: 'Actors & Actresses', icon: '🎭' },
      { key: 'director', label: 'Directors', icon: '🎬' },
      { key: 'producer', label: 'Producers', icon: '🎞' },
      { key: 'writer', label: 'Screenwriters', icon: '✎' }
    ];
    const PEOPLE_ROLE_LABEL = { cast: 'Actor', actor: 'Actor', actress: 'Actress', director: 'Director', producer: 'Producer', writer: 'Screenwriter' };

    // Display roles for one person. Gender (when known) splits actors into actor / actress.
    function getPersonRoles(p) {
      const t = String(p.type || '').toLowerCase();
      const roles = [];
      if (/actor|actress|cast/.test(t)) roles.push(p.gender === 'F' ? 'actress' : p.gender === 'M' ? 'actor' : 'cast');
      if (t.includes('director')) roles.push('director');
      if (t.includes('producer')) roles.push('producer');
      if (t.includes('writer')) roles.push('writer');
      if (!roles.length) roles.push('cast');
      return roles;
    }
    function personMatchesFilter(roles, key) {
      if (key === 'all') return true;
      if (key === 'cast') return roles.some(r => r === 'cast' || r === 'actor' || r === 'actress');
      return roles.includes(key);
    }

    function renderPeople() {
      const grid = document.getElementById('peopleGrid');
      if (!grid) return;
      syncPeopleFromMovies();
      const all = Object.values(PEOPLE_DB).map(p => ({ p, roles: getPersonRoles(p), films: getPersonMovies(p.name).length }));
      const countOf = key => all.filter(x => personMatchesFilter(x.roles, key)).length;

      const bar = document.getElementById('peopleFilterBar');
      if (bar) {
        bar.innerHTML = PEOPLE_FILTERS.map(f => {
          const on = f.key === peopleFilter;
          return `<button type="button" data-people-filter="${f.key}" class="px-3.5 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 ${on ? 'bg-nua-gold text-nua-bg' : 'bg-[#0d1d15] text-nua-muted hover:text-nua-gold border border-nua-border'}"><span aria-hidden="true">${f.icon}</span>${f.label} <span class="opacity-70">${countOf(f.key)}</span></button>`;
        }).join('');
      }
      const roleList = document.getElementById('peopleRoleList');
      if (roleList) {
        roleList.innerHTML = PEOPLE_FILTERS.filter(f => f.key !== 'all').map(f => `
          <button type="button" data-people-filter="${f.key}" class="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition ${f.key === peopleFilter ? 'bg-nua-gold/15 text-nua-gold' : 'text-nua-muted hover:text-nua-gold hover:bg-nua-gold/5'}">
            <span>${f.label}</span><span class="text-xs">${countOf(f.key)}</span>
          </button>`).join('');
      }
      const sortSel = document.getElementById('peopleSortSelect');
      if (sortSel && sortSel.value !== peopleSort) sortSel.value = peopleSort;

      const q = peopleQuery;
      const list = all
        .filter(x => personMatchesFilter(x.roles, peopleFilter))
        .filter(x => !q || [x.p.name, x.p.type, ...(x.p.notableWorks || [])].join(' ').toLowerCase().includes(q))
        .sort((a, b) => peopleSort === 'films' && b.films !== a.films ? b.films - a.films : String(a.p.name).localeCompare(String(b.p.name)));

      const count = document.getElementById('peopleCountLabel');
      if (count) count.textContent = `Showing ${list.length} result${list.length === 1 ? '' : 's'}`;

      if (!list.length) {
        grid.innerHTML = '<div class="col-span-full text-center py-10 text-sm text-nua-muted">No people match your search.</div>';
        return;
      }
      grid.innerHTML = list.map(({ p, roles, films }) => {
        const name = escapeHTML(p.name);
        const img = escapeHTML(safeUrl(p.avatar) || AVATAR_PRESETS[0]);
        const badge = PEOPLE_ROLE_LABEL[roles[0]];
        const roleLine = escapeHTML(roles.map(r => PEOPLE_ROLE_LABEL[r]).filter((v, i, a) => a.indexOf(v) === i).join(' · '));
        const bio = escapeHTML(String(p.bio || '').slice(0, 110));
        return `
          <button type="button" data-open-person="${name}" class="group relative aspect-[3/4] rounded-2xl overflow-hidden border border-nua-border hover:border-nua-gold/60 transition text-left">
            <img loading="lazy" decoding="async" src="${img}" alt="${name}" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" />
            <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
            <span class="absolute top-3 left-3 text-[10px] px-2 py-0.5 rounded-full bg-black/60 text-nua-gold border border-nua-gold/30">${badge}</span>
            <div class="absolute inset-x-0 bottom-0 p-4 space-y-1">
              <div class="font-editorial text-lg text-white leading-tight">${name}</div>
              <div class="text-[11px] text-nua-gold">${roleLine} · ${films} film${films === 1 ? '' : 's'}</div>
              ${bio ? `<p class="text-[11px] text-white/70 line-clamp-2">${bio}</p>` : ''}
              <div class="text-xs text-nua-gold pt-1">View Profile →</div>
            </div>
          </button>`;
      }).join('');
    }

    // ====================================================
    // SEARCH SUGGESTIONS (Letterboxd-style dropdown: films + cast/crew)
    // ====================================================
    let suggestIndex = -1;
    function scoreText(text, q) {
      const t = String(text || '').toLowerCase();
      if (!t) return 0;
      if (t === q) return 5;
      if (t.startsWith(q)) return 4;
      if (t.split(/[\s:\-–,]+/).some(w => w.startsWith(q))) return 3;
      if (t.includes(q)) return 2;
      return 0;
    }
    function getSuggestions(raw) {
      const q = String(raw || '').trim().toLowerCase();
      if (q.length < 1) return { films: [], people: [] };
      syncPeopleFromMovies();
      const films = MOVIES.map(m => {
        const s = Math.max(
          scoreText(m.title, q) * 2,
          scoreText(m.year, q),
          scoreText(m.director, q),
          scoreText(m.genreLine, q),
          ...(m.cast || []).map(c => scoreText(c.name, q))
        );
        return { m, s };
      }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 5).map(x => x.m);
      const people = Object.values(PEOPLE_DB).map(p => {
        const s = Math.max(scoreText(p.name, q) * 2, scoreText(p.type, q), ...(p.notableWorks || []).map(w => scoreText(w, q)));
        return { p, s };
      }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 5).map(x => x.p);
      return { films, people };
    }
    function getSuggestBox() {
      const input = document.getElementById('globalSearchInput');
      if (!input) return null;
      let box = document.getElementById('searchSuggestBox');
      if (!box) {
        box = document.createElement('div');
        box.id = 'searchSuggestBox';
        box.setAttribute('role', 'listbox');
        box.className = 'hidden absolute right-0 sm:left-0 sm:right-auto top-full mt-2 w-[min(22rem,92vw)] max-h-[70vh] overflow-y-auto rounded-2xl border border-nua-gold/30 bg-[#09140e] shadow-2xl z-50 py-2';
        input.parentElement.appendChild(box);
      }
      return box;
    }
    function hideSuggest() { const b = document.getElementById('searchSuggestBox'); if (b) b.classList.add('hidden'); suggestIndex = -1; }
    function showSuggest() {
      const box = getSuggestBox();
      const input = document.getElementById('globalSearchInput');
      if (!box || !input) return;
      const raw = input.value;
      if (!raw.trim()) { hideSuggest(); return; }
      const { films, people } = getSuggestions(raw);
      suggestIndex = -1;
      if (!films.length && !people.length) {
        box.innerHTML = `<div class="px-4 py-3 text-xs text-nua-muted">No films or people found for “${escapeHTML(raw.trim())}”.</div>`;
        box.classList.remove('hidden');
        return;
      }
      const head = t => `<div class="px-4 pt-2 pb-1 text-[10px] uppercase tracking-widest text-nua-gold/80">${t}</div>`;
      const filmRows = films.map(m => `
        <button type="button" data-suggest-item data-open-movie="${escapeHTML(m.id)}" class="w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-nua-gold/10 transition">
          <img loading="lazy" decoding="async" src="${escapeHTML(m.poster)}" alt="" class="w-9 h-[54px] rounded object-cover border border-nua-border shrink-0" />
          <div class="min-w-0"><div class="text-sm text-nua-text truncate">${escapeHTML(m.title)} <span class="text-nua-muted text-xs">${escapeHTML(m.year)}</span></div>
          <div class="text-[11px] text-nua-muted truncate">${m.director && m.director !== '—' ? 'Directed by ' + escapeHTML(m.director) : escapeHTML(m.genreLine || '')}</div></div>
        </button>`).join('');
      const peopleRows = people.map(p => {
        const roles = getPersonRoles(p).map(r => PEOPLE_ROLE_LABEL[r]).filter((v, i, a) => a.indexOf(v) === i).join(' · ');
        return `
        <button type="button" data-suggest-item data-open-person="${escapeHTML(p.name)}" class="w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-nua-gold/10 transition">
          <img loading="lazy" decoding="async" src="${escapeHTML(safeUrl(p.avatar) || AVATAR_PRESETS[0])}" alt="" class="w-9 h-9 rounded-full object-cover border border-nua-gold/40 shrink-0" />
          <div class="min-w-0"><div class="text-sm text-nua-text truncate">${escapeHTML(p.name)}</div>
          <div class="text-[11px] text-nua-muted truncate">${escapeHTML(roles)} · ${getPersonMovies(p.name).length} film${getPersonMovies(p.name).length === 1 ? '' : 's'}</div></div>
        </button>`;
      }).join('');
      box.innerHTML = (films.length ? head('Films') + filmRows : '') + (people.length ? head('Cast &amp; Crew') + peopleRows : '');
      box.classList.remove('hidden');
    }
    function moveSuggest(dir) {
      const items = Array.from(document.querySelectorAll('#searchSuggestBox [data-suggest-item]'));
      if (!items.length) return;
      suggestIndex = (suggestIndex + dir + items.length) % items.length;
      items.forEach((el, i) => el.classList.toggle('bg-nua-gold/15', i === suggestIndex));
      items[suggestIndex].scrollIntoView({ block: 'nearest' });
    }

    function renderAll() {
      updatePersonalStats();
      renderTrending();
      renderHomeReviewsFeed();
      renderMovieDetail();
      renderVipContent();
      renderCatalogAndDiary();
      renderCommunity();
      renderPeople();
    }

    // ====================================================
    // EVENT LISTENERS
    // ====================================================
    window.addEventListener('DOMContentLoaded', () => {
      const urlParams = new URLSearchParams(window.location.search);
      const paramMovieId = urlParams.get('id');
      if (paramMovieId && MOVIES.some(m => m.id === paramMovieId)) {
        selectedMovieId = paramMovieId;
      }
      const paramFilter = urlParams.get('filter');
      if (paramFilter) {
        currentCatalogFilter = paramFilter;
      }
      if (window.NUA_CURRENT_PAGE) {
        currentView = window.NUA_CURRENT_PAGE;
      }
      renderAll();
      if (window.NuaTMDB && NuaTMDB.enabled) {
        NuaTMDB.hydrate().then(async (ok) => {
          if (!ok) return;
          if (window.NuaSite) { NuaSite.appendCustomMovies(MOVIES); NuaSite.appendCustomPeople(PEOPLE_DB); NuaSite.applyLinks(MOVIES, PEOPLE_DB); NuaSite.applyRelated(MOVIES); }
          if (paramMovieId) { await NuaTMDB.ensure(paramMovieId); if (MOVIES.some(m => m.id === paramMovieId)) selectedMovieId = paramMovieId; }
          if (!MOVIES.some(m => m.id === selectedMovieId)) selectedMovieId = MOVIES[0].id;
          renderAll();
        });
      }
      // People directory: role filter (pills + sidebar), sort
      document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-people-filter]');
        if (!b) return;
        peopleFilter = b.dataset.peopleFilter;
        renderPeople();
      });
      document.getElementById('peopleSortSelect')?.addEventListener('change', (e) => {
        peopleSort = e.target.value;
        renderPeople();
      });

      // Brand logo -> Home
      document.getElementById('brandHomeBtn')?.addEventListener('click', () => switchView('home'));

      // Desktop & Mobile Navigation buttons
      document.querySelectorAll('[data-nav]').forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.dataset.nav));
      });

      // Search Input
      const searchInput = document.getElementById('globalSearchInput');
      let searchTimer = null;
      searchInput?.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim();
        peopleQuery = searchQuery.toLowerCase();
        renderPeople();
        showSuggest();
        clearTimeout(searchTimer);
        searchTimer = setTimeout(async () => {
          renderTrending();
          renderCatalogAndDiary();
          if (window.NuaTMDB && NuaTMDB.enabled && await NuaTMDB.mergeSearch(searchQuery)) {
            renderTrending();
            renderCatalogAndDiary();
            showSuggest();
          }
        }, 200);
      });
      searchInput?.addEventListener('focus', () => { if (searchInput.value.trim()) showSuggest(); });
      searchInput?.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); moveSuggest(1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); moveSuggest(-1); }
        else if (e.key === 'Escape') { hideSuggest(); }
        else if (e.key === 'Enter') {
          const items = document.querySelectorAll('#searchSuggestBox [data-suggest-item]');
          const target = items[suggestIndex >= 0 ? suggestIndex : 0];
          if (target) { e.preventDefault(); target.click(); }
        }
      });
      document.addEventListener('click', (e) => {
        if (e.target.closest('#searchSuggestBox [data-suggest-item]')) { setTimeout(hideSuggest, 0); return; }
        if (!e.target.closest('#globalSearchInput') && !e.target.closest('#searchSuggestBox')) hideSuggest();
      });

      // Keyboard shortcut Cmd/Ctrl + K focuses search
      window.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          searchInput.focus();
        }
      });

      // Hero & Header buttons
      document.getElementById('heroExploreBtn')?.addEventListener('click', () => switchView('movies'));
      document.getElementById('trendingSeeAllBtn')?.addEventListener('click', () => switchView('movies'));
      document.getElementById('statReviewsBtn')?.addEventListener('click', () => switchView('movies'));
      document.getElementById('joinCommunityBannerBtn')?.addEventListener('click', () => switchView('community'));

      document.getElementById('openQuickLogBtn')?.addEventListener('click', () => openLogModal(selectedMovieId));
      document.getElementById('heroLogFilmBtn')?.addEventListener('click', () => openLogModal(selectedMovieId));
      document.getElementById('homeWriteReviewBtn')?.addEventListener('click', () => openLogModal(selectedMovieId));
      document.getElementById('detailLogReviewBtn')?.addEventListener('click', () => openLogModal(selectedMovieId));
      document.getElementById('detailOpenReviewModalBtn')?.addEventListener('click', () => openLogModal(selectedMovieId));
      document.getElementById('diaryAddEntryBtn')?.addEventListener('click', () => openLogModal(selectedMovieId));

      // Personal stat cards filter
      document.querySelectorAll('.diary-stat-card').forEach(card => {
        card.addEventListener('click', () => {
          currentCatalogFilter = card.dataset.diaryFilter;
          document.querySelectorAll('.catalog-filter-btn').forEach(b => {
            b.className = b.dataset.catalogFilter === currentCatalogFilter
              ? 'catalog-filter-btn px-3.5 py-1.5 rounded-full text-xs font-medium bg-nua-gold text-nua-bg transition'
              : 'catalog-filter-btn px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#0d1d15] text-nua-muted hover:text-nua-text transition';
          });
          renderCatalogAndDiary();
          switchView('movies', { filter: currentCatalogFilter });
        });
      });

      // Movie Detail interactive buttons
      document.getElementById('detailReadMoreBtn')?.addEventListener('click', () => {
        const extra = document.getElementById('detailSynopsisExtra');
        const label = document.getElementById('detailReadMoreLabel');
        const isHidden = extra.classList.contains('hidden');
        if (isHidden) {
          extra.classList.remove('hidden');
          label.textContent = 'Show Less ↑';
        } else {
          extra.classList.add('hidden');
          label.textContent = 'Read More →';
        }
      });

      document.getElementById('detailToggleWatchedBtn')?.addEventListener('click', () => {
        const movie = MOVIES.find(m => m.id === selectedMovieId);
        if (movie) {
          movie.watched = !movie.watched;
          renderAll();
          showToast(movie.watched ? `บันทึก "${movie.title}" ในรายการที่ดูแล้ว (Watched)` : `นำ "${movie.title}" ออกจากรายการที่ดูแล้ว`);
        }
      });

      document.getElementById('detailToggleLikeBtn')?.addEventListener('click', () => {
        const movie = MOVIES.find(m => m.id === selectedMovieId);
        if (movie) {
          movie.liked = !movie.liked;
          renderAll();
          showToast(movie.liked ? `ถูกใจ "${movie.title}" ♥` : `ยกเลิกถูกใจ "${movie.title}"`);
        }
      });

      document.getElementById('detailAddToListBtn')?.addEventListener('click', () => {
        const movie = MOVIES.find(m => m.id === selectedMovieId);
        if (movie) {
          movie.inWatchlist = !movie.inWatchlist;
          renderAll();
          showToast(movie.inWatchlist ? `เพิ่ม "${movie.title}" ลงใน Watchlist แล้ว` : `นำ "${movie.title}" ออกจาก Watchlist แล้ว`);
        }
      });

      function triggerMovieTrailer() {
        const movie = MOVIES.find(m => m.id === selectedMovieId) || MOVIES[0];
        const bts0 = (movie.bts && movie.bts[0]) ? movie.bts[0] : { img: movie.poster };
        openMediaModal({
          mode: 'trailer',
          movieId: movie.id,
          items: [
            {
              badge: 'OFFICIAL 4K TRAILER',
              stepLabel: 'OFFICIAL TRAILER (02:30)',
              shortTitle: `${movie.title} — Official Trailer`,
              title: `${movie.title} (${movie.year}) — Official 4K Trailer`,
              subtitle: `Directed by ${movie.director} • ${movie.genreLine}`,
              img: bts0.img || movie.poster,
              body: movie.synopsis + ' ' + movie.synopsisExtra,
              specs: `${movie.studio} • 4K Dolby Vision & Dolby Atmos`,
              quote: movie.featuredReview?.quote || ''
            },
            ...(movie.bts || []).map((b, idx) => ({
              badge: `🎞 BONUS BTS #${idx + 1}`,
              stepLabel: `${b.tag || `BTS #${idx + 1}`}`,
              shortTitle: b.title,
              title: b.title,
              subtitle: `${movie.title} — Behind the Scenes`,
              img: b.img || movie.poster,
              body: b.note,
              specs: b.specs || `Dir. ${movie.director}`,
              quote: b.quote || ''
            }))
          ],
          startIndex: 0
        });
        toggleMediaPlayback();
      }

      document.getElementById('detailWatchTrailerBtn')?.addEventListener('click', triggerMovieTrailer);
      document.getElementById('detailPosterPlayBtn')?.addEventListener('click', triggerMovieTrailer);

      // Play All BTS Reel & Quick Add BTS on Movie Detail
      document.getElementById('detailPlayAllBtsBtn')?.addEventListener('click', () => {
        openBtsGalleryModal(selectedMovieId, 0);
        toggleMediaPlayback();
      });

      // Detail tabs: scroll to section
      document.querySelectorAll('.detail-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.detail-tab-btn').forEach(b => {
            b.className = b === btn
              ? 'detail-tab-btn nav-active pb-2.5 font-medium whitespace-nowrap'
              : 'detail-tab-btn text-nua-muted hover:text-nua-gold pb-2.5 font-medium whitespace-nowrap';
          });
          document.getElementById(btn.dataset.detailTab)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });

      // Cast carousel arrows, Share, promo Watch Now
      document.getElementById('detailCastPrev')?.addEventListener('click', () => document.getElementById('detailCastGrid')?.scrollBy({ left: -300, behavior: 'smooth' }));
      document.getElementById('detailCastNext')?.addEventListener('click', () => document.getElementById('detailCastGrid')?.scrollBy({ left: 300, behavior: 'smooth' }));
      document.getElementById('detailPromoWatchBtn')?.addEventListener('click', () => triggerMovieTrailer());
      document.getElementById('detailShareBtn')?.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(location.href); showToast('Link copied'); }
        catch (e) { showToast('Copy failed — copy the address bar link'); }
      });

      function setVipFilterCategory(cat) {
        currentVipFilter = cat;
        document.querySelectorAll('.vip-filter-btn').forEach(b => {
          b.className = b.dataset.vipFilter === cat
            ? 'vip-filter-btn px-3.5 py-1.5 rounded-full text-xs font-medium bg-nua-gold text-nua-bg transition'
            : 'vip-filter-btn px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#0d1d15] text-nua-muted hover:text-nua-text transition';
        });
        renderVipContent();
      }

      // NUA+ Membership Button & Filter Tabs
      document.getElementById('joinVipHeroBtn')?.addEventListener('click', async () => {
        if (isVipMember) { showToast('คุณเป็นสมาชิก nua✦ NUA+ อยู่แล้ว ✓'); return; }
        if (!(await NuaAuth.requestVip())) return;
        renderVipContent();
        showToast('♛ ยินดีต้อนรับสู่สมาชิก nua✦ NUA+! ปลดล็อกสารคดีเบื้องหลังและบทภาพยนตร์ครบทุกตอนแล้ว');
      });

      document.getElementById('vipHeroQuickPlayBtn')?.addEventListener('click', () => {
        openVipItemModal('vip-1', 0);
        toggleMediaPlayback();
      });

      document.querySelectorAll('[data-vip-pillar]').forEach(card => {
        card.addEventListener('click', () => {
          const cat = card.dataset.vipPillar;
          setVipFilterCategory(cat);
          document.getElementById('vipGalleryAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          showToast(`กรองเนื้อหาพิเศษหมวด "${cat}" แล้ว`);
        });
      });

      document.querySelectorAll('.vip-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          setVipFilterCategory(btn.dataset.vipFilter);
        });
      });

      // Catalog Filter Buttons
      document.querySelectorAll('.catalog-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          currentCatalogFilter = btn.dataset.catalogFilter;
          document.querySelectorAll('.catalog-filter-btn').forEach(b => {
            b.className = b === btn
              ? 'catalog-filter-btn px-3.5 py-1.5 rounded-full text-xs font-medium bg-nua-gold text-nua-bg transition'
              : 'catalog-filter-btn px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#0d1d15] text-nua-muted hover:text-nua-text transition';
          });
          renderCatalogAndDiary();
        });
      });

      // Community: categories, tags, sort, search, join
      document.addEventListener('click', (e) => {
        const c = e.target.closest('[data-community-cat]');
        if (c) { communityCat = c.dataset.communityCat; renderCommunity(); return; }
        const tg = e.target.closest('[data-community-tag]');
        if (tg) {
          communityQuery = tg.dataset.communityTag.toLowerCase();
          const inp = document.getElementById('communitySearchInput'); if (inp) inp.value = tg.dataset.communityTag;
          renderCommunity();
        }
      });
      document.getElementById('communitySortSelect')?.addEventListener('change', (e) => { communitySort = e.target.value; renderCommunity(); });
      document.getElementById('communitySearchInput')?.addEventListener('input', (e) => { communityQuery = e.target.value.trim().toLowerCase(); renderCommunity(); });
      document.getElementById('communityJoinBtn')?.addEventListener('click', () => {
        if (NuaAuth.isLoggedIn) showToast('คุณเป็นสมาชิก nua✦ แล้ว');
        else NuaAuth.openLogin('post');
      });

      // Community Post Creation
      const postForm = document.getElementById('communityPostForm');
      document.getElementById('newCommunityPostBtn')?.addEventListener('click', () => {
        postForm.classList.toggle('hidden');
      });
      document.getElementById('cancelCommunityPostBtn')?.addEventListener('click', () => {
        postForm.classList.add('hidden');
      });
      postForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('postTitleInput').value.trim();
        const tag = document.getElementById('postTagSelect').value;
        const body = document.getElementById('postBodyInput').value.trim();
        if (!title || !body) return;
        if (window.NuaSite && !NuaSite.get('allowPosts')) { showToast('ขณะนี้ปิดการตั้งกระทู้ชั่วคราว'); return; }
        if (!NuaAuth.isLoggedIn) { NuaAuth.openLogin('post'); return; }

        COMMUNITY_THREADS.unshift({
          id: 'thread-' + Date.now(),
          tag,
          title,
          author: NuaAuth.name,
          avatar: NuaAuth.avatarUrl || ((window.NUA_BASE_PATH || '') + 'assets/images/avatar-1.jpg'),
          time: 'เมื่อสักครู่',
          likes: 1,
          comments: 0,
          liked: true,
          excerpt: body
        });
        postForm.reset();
        postForm.classList.add('hidden');
        renderCommunity();
        showToast('โพสต์กระทู้พูดคุยลงใน nua✦ Community เรียบร้อยแล้ว');
      });

      // Log / Review Modal Controls
      const scoreRange = document.getElementById('logScoreInput');
      const scoreDisplay = document.getElementById('logScoreDisplay');
      scoreRange?.addEventListener('input', () => {
        scoreDisplay.textContent = parseFloat(scoreRange.value).toFixed(1);
      });

      document.getElementById('closeLogModalBtn')?.addEventListener('click', closeLogModal);
      document.getElementById('cancelLogModalBtn')?.addEventListener('click', closeLogModal);

      document.getElementById('logReviewForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!NuaAuth.isLoggedIn) { NuaAuth.openLogin('post'); return; }
        const movieId = document.getElementById('logMovieSelect').value;
        const scoreVal = parseFloat(document.getElementById('logScoreInput').value).toFixed(1);
        const author = document.getElementById('logAuthorInput').value.trim() || NuaAuth.name;
        const text = document.getElementById('logReviewTextInput').value.trim();
        const dateVal = document.getElementById('logDateInput').value || '2026-10-17';
        const liked = document.getElementById('logLikedCheckbox').checked;

        const movie = MOVIES.find(m => m.id === movieId);
        if (movie && text) {
          movie.watched = true;
          if (liked) movie.liked = true;
          movie.reviews.unshift({
            score: scoreVal,
            text,
            author,
            date: dateVal,
            liked
          });
          movie.featuredReview = {
            quote: text,
            author,
            avatar: 'assets/images/avatar-1.jpg'
          };
          selectedMovieId = movie.id;
          document.getElementById('logReviewTextInput').value = '';
          closeLogModal();
          renderAll();
          switchView('detail');
          showToast(`บันทึกรีวิว "${movie.title}" (★ ${scoreVal}/10) เรียบร้อยแล้ว!`);
        }
      });

      // Media Modal Interactive Controls (Play/Pause, Prev/Next, Clean View, Commentary, Unlock NUA+, Backdrop & Keyboard)
      document.getElementById('closeMediaModalBtn')?.addEventListener('click', closeMediaModal);
      document.getElementById('mediaModalActionBtn')?.addEventListener('click', closeMediaModal);

      document.getElementById('mediaCenterPlayBtn')?.addEventListener('click', toggleMediaPlayback);
      document.getElementById('mediaPlayToggleBtn')?.addEventListener('click', toggleMediaPlayback);

      document.getElementById('mediaModalPrevBtn')?.addEventListener('click', () => {
        selectMediaItemIndex(mediaModalState.activeIndex - 1, mediaModalState.isPlaying);
      });
      document.getElementById('mediaModalNextBtn')?.addEventListener('click', () => {
        selectMediaItemIndex(mediaModalState.activeIndex + 1, mediaModalState.isPlaying);
      });
      document.getElementById('mediaModalNextTextBtn')?.addEventListener('click', () => {
        selectMediaItemIndex(mediaModalState.activeIndex + 1, mediaModalState.isPlaying);
      });

      document.getElementById('mediaCommentaryToggleBtn')?.addEventListener('click', () => {
        mediaModalState.commentaryOn = !mediaModalState.commentaryOn;
        syncMediaPlaybackUI();
      });

      document.getElementById('mediaToggleCleanViewBtn')?.addEventListener('click', () => {
        mediaModalState.cleanView = !mediaModalState.cleanView;
        syncMediaPlaybackUI();
      });

      document.getElementById('mediaProgressTrack')?.addEventListener('click', (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        mediaModalState.progress = Math.round(ratio * 100);
        syncMediaPlaybackUI();
      });

      document.getElementById('mediaInlineUnlockVipBtn')?.addEventListener('click', async () => {
        if (!(await NuaAuth.requestVip())) return;
        renderVipContent();
        if (mediaModalState.vipId) {
          openVipItemModal(mediaModalState.vipId, mediaModalState.activeIndex);
        }
        showToast('♛ ปลดล็อกสถานะ nua✦ NUA+ เรียบร้อย! คุณสามารถเปิดดูทุกตอนและอ่านบทภาพยนตร์ได้ครบทั้งหมดแล้ว');
      });

      document.getElementById('mediaJumpToMovieBtn')?.addEventListener('click', () => {
        const targetId = mediaModalState.movieId || selectedMovieId;
        closeMediaModal();
        if (targetId) {
          selectedMovieId = targetId;
          renderMovieDetail();
          switchView('detail');
        }
      });

      // Close mediaModal or personModal when clicking backdrop or pressing Escape; Left/Right arrows navigate BTS/NUA+
      document.getElementById('mediaModal')?.addEventListener('click', (e) => {
        if (e.target.id === 'mediaModal') closeMediaModal();
      });
      document.getElementById('personModal')?.addEventListener('click', (e) => {
        if (e.target.id === 'personModal') closePersonModal();
      });
      window.addEventListener('keydown', (e) => {
        const mediaOpen = !document.getElementById('mediaModal').classList.contains('hidden');
        if (mediaOpen) {
          if (e.key === 'Escape') {
            closeMediaModal();
          } else if (e.key === 'ArrowRight') {
            selectMediaItemIndex(mediaModalState.activeIndex + 1, mediaModalState.isPlaying);
          } else if (e.key === 'ArrowLeft') {
            selectMediaItemIndex(mediaModalState.activeIndex - 1, mediaModalState.isPlaying);
          }
        }
      });

      // Person Filmography Modal Controls
      document.getElementById('closePersonModalBtn')?.addEventListener('click', closePersonModal);

      // Click Director or Writer card on Movie Detail to open their Filmography
      document.getElementById('detailDirectorCard')?.addEventListener('click', () => {
        const movie = MOVIES.find(m => m.id === selectedMovieId) || MOVIES[0];
        if (movie && movie.director) openPersonModal(movie.director);
      });
      document.getElementById('detailWriterCard')?.addEventListener('click', () => {
        const movie = MOVIES.find(m => m.id === selectedMovieId) || MOVIES[0];
        if (movie && movie.writer) openPersonModal(movie.writer);
      });

      // Event Delegation for Dynamic Elements
      document.body.addEventListener('click', (e) => {
        // Open Actor / Director Filmography Modal
        const openPersonEl = e.target.closest('[data-open-person]');
        if (openPersonEl) {
          e.stopPropagation();
          openPersonModal(openPersonEl.dataset.openPerson);
          return;
        }

        // Jump from Person Modal movie card to Movie Detail
        const jumpMovieEl = e.target.closest('[data-person-jump-movie]');
        if (jumpMovieEl) {
          selectedMovieId = jumpMovieEl.dataset.personJumpMovie;
          closePersonModal();
          renderMovieDetail();
          switchView('detail');
          return;
        }

        const openMovieEl = e.target.closest('[data-open-movie]');
        if (openMovieEl) {
          selectedMovieId = openMovieEl.dataset.openMovie;
          renderMovieDetail();
          switchView('detail');
          return;
        }

        const selectDetailEl = e.target.closest('[data-select-detail-movie]');
        if (selectDetailEl) {
          selectedMovieId = selectDetailEl.dataset.selectDetailMovie;
          renderMovieDetail();
          return;
        }

        const toggleWatchedEl = e.target.closest('[data-toggle-watched]');
        if (toggleWatchedEl) {
          e.stopPropagation();
          const m = MOVIES.find(x => x.id === toggleWatchedEl.dataset.toggleWatched);
          if (m) {
            m.watched = !m.watched;
            savePersistedData();
            renderAll();
            showToast(m.watched ? `บันทึก "${m.title}" ว่าดูแล้ว 👁` : `นำ "${m.title}" ออกจากรายการที่ดูแล้ว`);
          }
          return;
        }

        const toggleLikedEl = e.target.closest('[data-toggle-liked]');
        if (toggleLikedEl) {
          e.stopPropagation();
          const m = MOVIES.find(x => x.id === toggleLikedEl.dataset.toggleLiked);
          if (m) {
            m.liked = !m.liked;
            savePersistedData();
            renderAll();
            showToast(m.liked ? `กดหัวใจให้ "${m.title}" ♥` : `ยกเลิกหัวใจ "${m.title}"`);
          }
          return;
        }

        const toggleWatchlistEl = e.target.closest('[data-toggle-watchlist]');
        if (toggleWatchlistEl) {
          e.stopPropagation();
          const m = MOVIES.find(x => x.id === toggleWatchlistEl.dataset.toggleWatchlist);
          if (m) {
            m.inWatchlist = !m.inWatchlist;
            savePersistedData();
            renderAll();
            showToast(m.inWatchlist ? `เพิ่ม "${m.title}" ลงใน Watchlist ＋` : `นำ "${m.title}" ออกจาก Watchlist`);
          }
          return;
        }

        const quickLogEl = e.target.closest('[data-quick-log]');
        if (quickLogEl) {
          e.stopPropagation();
          openLogModal(quickLogEl.dataset.quickLog);
          return;
        }

        const selectMediaIdxEl = e.target.closest('[data-media-select-idx]');
        if (selectMediaIdxEl) {
          const idx = parseInt(selectMediaIdxEl.dataset.mediaSelectIdx, 10);
          selectMediaItemIndex(idx, mediaModalState.isPlaying);
          return;
        }

        const openVipEl = e.target.closest('[data-open-vip]');
        if (openVipEl) {
          openVipItemModal(openVipEl.dataset.openVip, 0);
          return;
        }

        const openBtsEl = e.target.closest('[data-open-bts]');
        if (openBtsEl) {
          const idx = parseInt(openBtsEl.dataset.openBts, 10) || 0;
          openBtsGalleryModal(selectedMovieId, idx);
          return;
        }

        const likeThreadEl = e.target.closest('[data-like-thread]');
        if (likeThreadEl) {
          const t = COMMUNITY_THREADS.find(x => x.id === likeThreadEl.dataset.likeThread);
          if (t) {
            t.liked = !t.liked;
            t.likes += t.liked ? 1 : -1;
            renderCommunity();
          }
        }
      });
    });