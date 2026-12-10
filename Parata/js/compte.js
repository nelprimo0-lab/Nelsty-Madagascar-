/* PARATA — connexion, inscription, mot de passe oublié */
renderChrome("");

/* N'autorise qu'un retour vers une page connue de ce site (pas de redirection externe). */
const PAGES_RETOUR = ["index.html", "formation.html", "commande.html", "espace.html", "actualites.html", "article.html", "community.html"];
function safeNext(n) {
  const s = String(n || "");
  const m = s.match(/^([a-z]+\.html)(\?[\w=&%.-]*)?(#[\w-]*)?$/);
  return m && PAGES_RETOUR.includes(m[1]) ? s : null;
}
function nextPage() { return safeNext(param("next")) || "espace.html"; }
/* Adresse de retour du lien de confirmation email : cette page, avec la destination conservée. */
function confirmUrl() {
  return location.origin + location.pathname + "?next=" + encodeURIComponent(nextPage());
}

const forms = { login: $("#loginForm"), signup: $("#signupForm"), reset: $("#resetForm"), newpass: $("#newPassForm") };
function showForm(name) {
  Object.entries(forms).forEach(([k, f]) => { f.hidden = k !== name; });
  $("#authTabs").hidden = !(name === "login" || name === "signup");
  $("#tab-login").setAttribute("aria-selected", String(name === "login"));
  $("#tab-signup").setAttribute("aria-selected", String(name === "signup"));
}
$("#tab-login").addEventListener("click", () => showForm("login"));
$("#tab-signup").addEventListener("click", () => showForm("signup"));
$("#forgotBtn").addEventListener("click", () => showForm("reset"));
$("#backBtn").addEventListener("click", () => showForm("login"));
if (param("mode") === "inscription") showForm("signup");

let recovering = false, leaving = false;
/* Envoie vers la destination une fois la session établie (connexion, inscription immédiate
   ou retour depuis le lien de confirmation email), sauf pendant un changement de mot de passe. */
function goNext() {
  setTimeout(() => {
    if (recovering || leaving) return;
    leaving = true;
    location.replace(nextPage());
  }, 350);
}
sb.auth.onAuthStateChange((event, session) => {
  if (event === "PASSWORD_RECOVERY") { recovering = true; showForm("newpass"); return; }
  if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) goNext();
});

// Pause croissante après plusieurs échecs de connexion.
let failures = 0, lockedUntil = 0;
forms.login.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, msg = $("#loginMsg");
  msg.hidden = true;
  if (!f.checkValidity()) { f.reportValidity(); return; }
  const wait = Math.ceil((lockedUntil - Date.now()) / 1000);
  if (wait > 0) { showAlert(msg, "error", "Trop d'essais. Réessayez dans " + wait + " secondes."); return; }
  const btn = f.querySelector("button[type=submit]");
  btn.disabled = true;
  const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
  btn.disabled = false;
  if (error) {
    failures += 1;
    if (failures >= 3) lockedUntil = Date.now() + Math.min(300, 15 * 2 ** (failures - 3)) * 1000;
    f.password.value = "";
    showAlert(msg, "error", errText(error));
    return;
  }
  goNext();
});

const strong = (p) => p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);

forms.signup.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, msg = $("#signupMsg");
  msg.hidden = true;
  if (!f.checkValidity()) { f.reportValidity(); return; }
  if (!strong(f.password.value)) { showAlert(msg, "error", "Mot de passe trop faible : au moins 8 caractères, avec lettres et chiffres."); return; }
  const btn = f.querySelector("button[type=submit]");
  btn.disabled = true;
  const { data, error } = await sb.auth.signUp({
    email: f.email.value.trim(),
    password: f.password.value,
    options: { data: { nom: f.nom.value.trim().slice(0, 80) }, emailRedirectTo: confirmUrl() },
  });
  btn.disabled = false;
  if (error) { showAlert(msg, "error", errText(error)); return; }
  if (data.session) { goNext(); return; }
  f.replaceChildren(el("p", { class: "alert alert-ok" }, "Compte créé. Ouvrez l'email que nous venons d'envoyer et cliquez sur le lien de confirmation : vous reviendrez directement à votre formation."));
});

forms.reset.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  if (!f.checkValidity()) { f.reportValidity(); return; }
  await sb.auth.resetPasswordForEmail(f.email.value.trim(), { redirectTo: location.origin + location.pathname }).catch(() => {});
  // Même message que le compte existe ou non.
  showAlert($("#resetMsg"), "ok", "Si cette adresse correspond à un compte, un email vient d'être envoyé.");
});

forms.newpass.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, msg = $("#newPassMsg");
  if (!f.checkValidity()) { f.reportValidity(); return; }
  if (!strong(f.password.value)) { showAlert(msg, "error", "Mot de passe trop faible : au moins 8 caractères, avec lettres et chiffres."); return; }
  const { error } = await sb.auth.updateUser({ password: f.password.value });
  if (error) { showAlert(msg, "error", errText(error)); return; }
  showAlert(msg, "ok", "Mot de passe enregistré. Redirection…");
  setTimeout(() => location.replace("espace.html"), 1200);
});
