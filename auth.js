/* ============================================================
   NELSTY MADAGASCAR — auth.js
   Fonctions d'authentification, entièrement gérées par Supabase Auth :
   aucun mot de passe n'est stocké ni vérifié dans ce code.
   ============================================================ */

async function loginAdmin(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

async function logoutAdmin() {
  await sb.auth.signOut();
  window.location.replace("login.html");
}

async function requestPasswordReset(email) {
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + window.location.pathname.replace(/[^/]*$/, "") + "login.html",
  });
  if (error) throw error;
}

async function getSession() {
  const { data } = await sb.auth.getSession();
  return data.session;
}

/* Vérifie côté serveur que le compte connecté est bien administrateur. */
async function isAdmin() {
  const { data, error } = await sb.rpc("is_admin");
  return !error && data === true;
}

/* En haut de admin.html : exige une session ET le rôle admin. */
async function requireAdmin() {
  const session = await getSession();
  if (!session) { window.location.replace("login.html"); return null; }
  if (!(await isAdmin())) {
    await sb.auth.signOut();
    window.location.replace("login.html?refuse=1");
    return null;
  }
  return session;
}

async function redirectIfAuthenticated() {
  const session = await getSession();
  if (session && (await isAdmin())) window.location.replace("admin.html");
}
