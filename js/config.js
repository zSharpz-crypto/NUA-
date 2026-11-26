// nua✦ Cinema — runtime config. Only PUBLIC values belong here (this file is served to every visitor).
window.NUA_CONFIG = {
  // TMDB: paste your v3 API key (or v4 "read access token"). Leave empty to keep using the built-in demo movies.
  TMDB_KEY: '',
  TMDB_BASE: 'https://api.themoviedb.org/3',
  IMG: 'https://image.tmdb.org/t/p/',
  LANG: 'th-TH',
  KEEP_DEMO_DATA: false,   // true = keep the 5 demo movies/people next to live TMDB data

  // Supabase: Project URL + publishable (anon) key. Leave empty to run login in local DEMO mode.
  // NEVER put the service_role key here.
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: ''
};
