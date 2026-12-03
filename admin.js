/* NELSTY MADAGASCAR — admin.js : rien ne s'affiche tant que le rôle admin n'est pas confirmé. */
(async () => {
  const session = await requireAdmin();
  if (!session) return;
  document.getElementById("adminEmail").textContent = session.user.email || "";
  document.getElementById("adminBox").hidden = false;
  document.getElementById("logoutBtn").addEventListener("click", logoutAdmin);
})();
