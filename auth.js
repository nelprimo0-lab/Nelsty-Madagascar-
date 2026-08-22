/* ============================================================
   NELSTY MADAGASCAR — auth.js
   Fonctions d'authentification (utilisées par login.html et
   plus tard par admin.html). S'appuie entièrement sur Supabase
   Auth : aucun mot de passe n'est stocké ou vérifié ici.
   ============================================================ */

/**
 * Connecte l'administrateur avec son email + mot de passe.
 * Lève une erreur si les identifiants sont incorrects.
 */
async function loginAdmin(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

/**
 * Déconnecte l'administrateur et renvoie vers la page de connexion.
 */
async function logoutAdmin() {
  await sb.auth.signOut();
  window.location.href = "login.html";
}

/**
 * Envoie un email de réinitialisation de mot de passe.
 */
async function requestPasswordReset(email) {
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + "/login.html",
  });
  if (error) throw error;
}

/**
 * Renvoie la session en cours (ou null si personne n'est connecté).
 */
async function getSession() {
  const { data } = await sb.auth.getSession();
  return data.session;
}

/**
 * À placer en haut de admin.html : redirige vers login.html si
 * personne n'est connecté. Protège la route admin.
 */
async function requireAuth() {
  const session = await getSession();
  if (!session) {
    window.location.href = "login.html";
    return null;
  }
  return session;
}

/**
 * À placer en haut de login.html : si l'admin est déjà connecté,
 * on l'envoie directement au dashboard.
 */
async function redirectIfAuthenticated() {
  const session = await getSession();
  if (session) {
    window.location.href = "admin.html";
  }
}