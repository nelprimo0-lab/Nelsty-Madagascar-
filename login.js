/* NELSTY MADAGASCAR — login.js : logique de la page de connexion. */
(async () => {
  const loginForm = document.getElementById("loginForm");
  const resetForm = document.getElementById("resetForm");
  const loginBtn = document.getElementById("loginBtn");
  const loginError = document.getElementById("loginError");
  const resetMessage = document.getElementById("resetMessage");

  const showError = (text) => { loginError.textContent = text; loginError.hidden = false; };

  if (new URLSearchParams(location.search).get("refuse")) {
    showError("Ce compte n'a pas accès à l'espace administrateur.");
  }

  try { await redirectIfAuthenticated(); } catch (e) { /* hors ligne : on reste sur la page */ }

  // Pause croissante après plusieurs échecs, pour freiner les essais en série.
  let failures = 0;
  let lockedUntil = 0;

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    if (!loginForm.checkValidity()) { loginForm.reportValidity(); return; }

    const wait = Math.ceil((lockedUntil - Date.now()) / 1000);
    if (wait > 0) { showError(`Trop d'essais. Réessayez dans ${wait} secondes.`); return; }

    loginBtn.disabled = true;
    loginBtn.textContent = "Connexion…";
    try {
      await loginAdmin(loginForm.email.value.trim(), loginForm.password.value);
      if (!(await isAdmin())) {
        await sb.auth.signOut();
        showError("Ce compte n'a pas accès à l'espace administrateur.");
      } else {
        window.location.replace("admin.html");
        return;
      }
    } catch (err) {
      failures += 1;
      if (failures >= 3) lockedUntil = Date.now() + Math.min(300, 15 * 2 ** (failures - 3)) * 1000;
      showError("Email ou mot de passe incorrect.");
    }
    loginForm.password.value = "";
    loginBtn.disabled = false;
    loginBtn.textContent = "Se connecter";
  });

  document.getElementById("showResetBtn").addEventListener("click", () => {
    loginForm.hidden = true; resetForm.hidden = false;
    document.getElementById("reset-email").focus();
  });
  document.getElementById("backToLoginBtn").addEventListener("click", () => {
    resetForm.hidden = true; loginForm.hidden = false;
  });

  resetForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!resetForm.checkValidity()) { resetForm.reportValidity(); return; }
    try { await requestPasswordReset(resetForm.email.value.trim()); } catch (err) { /* même message dans tous les cas */ }
    // Message identique que l'adresse existe ou non : on ne révèle pas quels comptes existent.
    resetMessage.textContent = "Si cette adresse correspond à un compte, un email vient d'être envoyé.";
    resetMessage.hidden = false;
  });
})();
