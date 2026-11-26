# nua✦ Cinema (Thai movie site)
Static site: HTML + Tailwind (CDN) + vanilla JS. No build step. UI text is Thai/English.
- index.html, pages/{movies,movie-detail,vip,community,people,admin}.html (admin = separate Admin Console, admin-only, js/admin.js + js/settings.js) (vip.html = member Works showcase: any member submits, VIP browses; js/works.js, IndexedDB in demo)
- js/data.js: static MOVIES/reviews/VIP data (being replaced by TMDB + Supabase)
- js/app.js: all rendering (renderTrending, renderMovieDetail, renderCatalogAndDiary, ...)
- js/config.js: API keys/URLs (never hardcode keys elsewhere)
Rules: keep edits small, touch only files named in the task, don't reread big files, no new frameworks, keep existing look.
Data: movie facts from TMDB (language=th-TH); user data (reviews, watchlist, diary, VIP) in Supabase.
Notes: the CMS/admin page and the 3-page showcase mode were removed. js/auth.js = login (demo or Supabase), js/tmdb.js = TMDB layer (inert until TMDB_KEY is set), js/security.js = escapeHTML (use it for any user text in innerHTML). Schema: supabase/schema.sql.
