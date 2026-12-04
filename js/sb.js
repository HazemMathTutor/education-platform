// One shared Supabase client for every page.
(function(){const C=window.APP_CONFIG;
 window.SB=(C.SUPABASE_URL&&window.supabase)?window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY):null;})();
