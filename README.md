# nua✦ Cinema

Thai/English movie site — static HTML + Tailwind (CDN) + vanilla JS. **No build step.**

| Page | File |
|---|---|
| Home | `index.html` |
| Movies & Diary | `pages/movies.html` |
| Movie Detail | `pages/movie-detail.html` |
| Community | `pages/community.html` |
| NUA+ (member works showcase) | `pages/vip.html` |
| People (cast & crew) | `pages/people.html` |
| Account Settings (profile, email, password) | `pages/account.html` |
| Admin Console (admin accounts only) | `pages/admin.html` |

## Run locally
```bash
python3 -m http.server 8080      # then open http://localhost:8080
```
(Opening the files directly with `file://` also works for most pages.)

## Configure — `js/config.js`
All keys live in this one file; nothing else hard-codes a key.

| Key | What it does |
|---|---|
| `TMDB_KEY` | Live movie/cast data from TMDB (Thai). Empty = built-in demo movies. |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Real accounts + database. Empty = **demo mode**. |

Only put the *publishable/anon* Supabase key here. **Never** commit a `service_role` key.

## Demo mode vs. real mode
Without Supabase keys everything (accounts, NUA+ works, admin-added movies, settings) lives in the
visitor's own browser. That is fine for a demo but **not secure** — anyone can edit browser storage.
Real protection needs Supabase Row Level Security:

1. Create a Supabase project, run `supabase/schema.sql` in the SQL editor.
2. Put the URL + anon key in `js/config.js`.
3. Sign up on the site, then make yourself admin (command at the top of `schema.sql`).

## Admin Console
`pages/admin.html` — system status, user stats (normal vs NUA+), add movies, site controls
(sign-ups, free upgrade, submissions, posts, banner). In demo mode the first account created is the admin.

## Deploy (Cloudflare Pages)
Connect this repo, framework preset **None**, build command empty, output directory `/`.
`_headers` adds security + caching headers.

## Notes
- Movie data attribution to TMDB is added automatically when a TMDB key is set.
- Project conventions for contributors/AI helpers: see `CLAUDE.md`.
