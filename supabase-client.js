/* ============================================================
   NELSTY MADAGASCAR — supabase-client.js
   Connexion au projet Supabase « Nelsty Project ».
   La clé « publishable » est faite pour être publique : la sécurité
   des données repose sur les règles RLS côté Supabase.
   Ne mettez JAMAIS ici la clé « secret » ou « service_role ».
   ============================================================ */
const SUPABASE_URL = "https://uizljulnkszednzxvxjm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_bjRKtmAqoBG2OgTGIgB3KA_iW0XMnrO";

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
