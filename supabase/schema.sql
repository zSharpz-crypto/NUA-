-- nua✦ Cinema — Supabase schema with Row Level Security.
-- NOT APPLIED YET. Review, then run in Supabase → SQL editor (or ask Claude to apply it).
-- After running:  1) put Project URL + publishable key in js/config.js
--                 2) sign up on the site with your own email
--                 3) make yourself admin (run once, SQL editor):
--                    update public.profiles set role = 'admin'
--                    where id = (select id from auth.users where email = 'YOUR_EMAIL');
-- Security rule: roles/tiers can only be changed from the SQL editor or a server (service role,
-- e.g. a Stripe webhook) — never from the browser.

create schema if not exists private;
grant usage on schema private to authenticated;

-- ============ profiles (role + tier) ============
create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 40),
  role         text not null default 'user' check (role in ('user','admin')),
  tier         text not null default 'free' check (tier in ('free','vip')),
  created_at   timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin') $$;

create or replace function private.is_vip() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.profiles where id = (select auth.uid()) and (role = 'admin' or tier = 'vip')) $$;
grant execute on function private.is_admin(), private.is_vip() to authenticated;

create policy "read own profile (admins read all)" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or private.is_admin());
-- users may change ONLY their display name (column-level grant; role/tier stay locked)
revoke update on public.profiles from authenticated;
grant  update (display_name) on public.profiles to authenticated;
create policy "update own display name" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- auto-create a profile on sign-up
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as
$$ begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email,'@',1)), 40));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- ============ VIP content: teaser is public, episodes 2+ are VIP-only ============
create table public.vip_items (
  id text primary key, category text not null, title text not null, duration text,
  thumbnail text, description text, sort int not null default 0, created_at timestamptz not null default now()
);
create table public.vip_episodes (
  id uuid primary key default gen_random_uuid(),
  item_id text not null references public.vip_items(id) on delete cascade,
  ep_no int not null check (ep_no >= 1), title text not null, note text,
  video_path text,   -- path inside the PRIVATE 'vip-videos' bucket; client gets a signed URL
  unique (item_id, ep_no)
);
alter table public.vip_items    enable row level security;
alter table public.vip_episodes enable row level security;
create policy "anyone reads vip catalog" on public.vip_items for select to anon, authenticated using (true);
create policy "admins manage vip catalog" on public.vip_items for all to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy "episode 1 free, rest VIP" on public.vip_episodes for select to anon, authenticated
  using (ep_no = 1 or private.is_vip());
create policy "admins manage episodes" on public.vip_episodes for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- private bucket: only VIPs can request signed URLs; only admins can upload
insert into storage.buckets (id, name, public) values ('vip-videos', 'vip-videos', false) on conflict (id) do nothing;
create policy "vip reads vip videos" on storage.objects for select to authenticated
  using (bucket_id = 'vip-videos' and private.is_vip());
create policy "admin uploads vip videos" on storage.objects for insert to authenticated
  with check (bucket_id = 'vip-videos' and private.is_admin());

-- ============ user data ============
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  movie_id text not null,                                   -- 'tmdb-123' or a CMS movie id
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author text not null check (char_length(author) <= 40),
  score numeric(3,1) not null check (score between 0 and 10),
  body text not null check (char_length(body) between 1 and 2000),
  liked boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.reviews (movie_id, created_at desc);
alter table public.reviews enable row level security;
create policy "anyone reads reviews" on public.reviews for select to anon, authenticated using (true);
create policy "write own reviews" on public.reviews for insert to authenticated with check (user_id = (select auth.uid()));
create policy "edit own reviews" on public.reviews for update to authenticated
  using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()) or private.is_admin());
create policy "delete own reviews" on public.reviews for delete to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());

create table public.threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author text not null check (char_length(author) <= 40),
  tag text not null check (char_length(tag) <= 30),
  title text not null check (char_length(title) between 1 and 200),
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
alter table public.threads enable row level security;
create policy "anyone reads threads" on public.threads for select to anon, authenticated using (true);
create policy "write own threads" on public.threads for insert to authenticated with check (user_id = (select auth.uid()));
create policy "edit own threads" on public.threads for update to authenticated
  using (user_id = (select auth.uid()) or private.is_admin()) with check (user_id = (select auth.uid()) or private.is_admin());
create policy "delete own threads" on public.threads for delete to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());

create table public.user_movie_flags (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  movie_id text not null,
  watched boolean not null default false, liked boolean not null default false, in_watchlist boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, movie_id)
);
alter table public.user_movie_flags enable row level security;
create policy "own flags" on public.user_movie_flags for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));


-- ===== Member Works (VIP page, js/works.js): any member can submit, only VIP can read =====
create table if not exists public.member_works (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 60),
  title text not null check (char_length(title) between 1 and 100),
  category text not null check (category in ('Short Film','Script','Behind the Scenes','Storyboard','Project','Other')),
  description text not null check (char_length(description) between 1 and 800),
  author_role text check (char_length(author_role) <= 40),
  link_url text check (link_url is null or link_url ~ '^https://'),
  cover_path text,   -- path inside PRIVATE bucket 'member-works': <author_id>/<file>
  pdf_path text,
  created_at timestamptz not null default now()
);
alter table public.member_works enable row level security;
create policy "vip read works"      on public.member_works for select to authenticated using (private.is_vip());
create policy "member submit works" on public.member_works for insert to authenticated with check (author_id = auth.uid());
create policy "owner/admin delete"  on public.member_works for delete to authenticated using (author_id = auth.uid() or private.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('member-works', 'member-works', false, 15728640, array['image/jpeg','image/png','image/webp','application/pdf'])
  on conflict (id) do nothing;
create policy "vip read work files" on storage.objects for select to authenticated
  using (bucket_id = 'member-works' and private.is_vip());
create policy "member upload own work files" on storage.objects for insert to authenticated
  with check (bucket_id = 'member-works' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "owner/admin delete work files" on storage.objects for delete to authenticated
  using (bucket_id = 'member-works' and ((storage.foldername(name))[1] = auth.uid()::text or private.is_admin()));


-- ===== Site settings (pages/admin.html "Settings"): everyone reads, only admins write =====
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
create policy "anyone reads settings" on public.site_settings for select to anon, authenticated using (true);
create policy "admin writes settings" on public.site_settings for all to authenticated
  using (private.is_admin()) with check (private.is_admin());
