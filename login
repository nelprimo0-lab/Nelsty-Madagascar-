<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Connexion — Nelsty Admin</title>
<meta name="robots" content="noindex, nofollow">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">

<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="admin.css">
</head>
<body data-theme="dark">

<div class="auth-screen">
  <div class="auth-card">
    <div class="auth-brand">
      <strong>NELSTY ADMIN</strong>
      <span>Nel — Nouvelle Espérance et Lumière</span>
    </div>

    <!-- ÉCRAN DE CONNEXION -->
    <form id="loginForm" class="auth-form">
      <div class="form-group">
        <label for="login-email">Email</label>
        <input type="email" id="login-email" name="email" required autocomplete="username">
      </div>
      <div class="form-group">
        <label for="login-password">Mot de passe</label>
        <input type="password" id="login-password" name="password" required autocomplete="current-password">
      </div>

      <p id="loginError" class="auth-error" hidden></p>

      <button type="submit" class="btn btn-primary auth-submit">Se connecter</button>
      <button type="button" class="auth-link" id="showResetBtn">Mot de passe oublié ?</button>
    </form>

    <!-- ÉCRAN DE RÉINITIALISATION (caché par défaut) -->
    <form id="resetForm" class="auth-form" hidden>
      <p class="auth-hint">Entrez votre email : vous recevrez un lien pour choisir un nouveau mot de passe.</p>
      <div class="form-group">
        <label for="reset-email">Email</label>
        <input type="email" id="reset-email" name="email" required>
      </div>
      <p id="resetMessage" class="auth-success" hidden></p>
      <button type="submit" class="btn btn-primary auth-submit">Envoyer le lien</button>
      <button type="button" class="auth-link" id="backToLoginBtn">← Retour à la connexion</button>
    </form>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="supabase-client.js"></script>
<script src="auth.js"></script>
<script>
  (async () => {
    await redirectIfAuthenticated();

    const loginForm = document.getElementById("loginForm");
    const resetForm = document.getElementById("resetForm");
    const loginError = document.getElementById("loginError");
    const resetMessage = document.getElementById("resetMessage");

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      loginError.hidden = true;
      const email = loginForm.email.value.trim();
      const password = loginForm.password.value;

      try {
        await loginAdmin(email, password);
        window.location.href = "admin.html";
      } catch (err) {
        loginError.textContent = "Email ou mot de passe incorrect.";
        loginError.hidden = false;
      }
    });

    document.getElementById("showResetBtn").addEventListener("click", () => {
      loginForm.hidden = true;
      resetForm.hidden = false;
    });
    document.getElementById("backToLoginBtn").addEventListener("click", () => {
      resetForm.hidden = true;
      loginForm.hidden = false;
    });

    resetForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("reset-email").value.trim();
      try {
        await requestPasswordReset(email);
        resetMessage.textContent = "Email envoyé. Vérifiez votre boîte de réception.";
        resetMessage.hidden = false;
      } catch (err) {
        resetMessage.textContent = "Une erreur est survenue. Vérifiez l'adresse email.";
        resetMessage.hidden = false;
      }
    });
  })();
</script>
</body>
</html>