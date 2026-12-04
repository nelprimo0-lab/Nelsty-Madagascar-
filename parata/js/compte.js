/* PARATA — connexion, inscription, mot de passe oublié */
renderChrome("");

/* N'autorise qu'un retour vers une page de ce site (pas de redirection externe). */
function nextPage() {
  const n = param("next") || "";
  return /^[\w-]+\.html(\?[\w=&%.-]*)?(#[\w-]*)?$/.test(n) ? n : "espace.html";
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

let recovering = false;
sb.auth.onAuthStateChange((event) => {
  if (event === "PASSWORD_RECOVERY") { recovering = true; showForm("newpass"); }
});

(async () => {
  await new Promise((r) => setTimeout(r, 300)); // laisse Supabase lire un éventuel lien reçu par email
  if (!recovering && (await currentUser())) location.replace(nextPage());
})();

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
  location.replace(nextPage());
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
    options: { data: { nom: f.nom.value.trim().slice(0, 80) }, emailRedirectTo: location.origin + location.pathname },
  });
  btn.disabled = false;
  if (error) { showAlert(msg, "error", errText(error)); return; }
  if (data.session) { location.replace(nextPage()); return; }
  f.replaceChildren(el("p", { class: "alert alert-ok" }, "Compte créé. Ouvrez l'email que nous venons d'envoyer pour confirmer votre adresse, puis connectez-vous."));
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
