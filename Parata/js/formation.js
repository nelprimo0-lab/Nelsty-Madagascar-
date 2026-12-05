/* PARATA — page d'une formation : accès réservé aux membres inscrits. */
renderChrome("formations");

(async () => {
  const slug = param("f");
  const box = $("#levels");
  const user = await currentUser();
  if (!user) {
    const target = "formation.html?f=" + encodeURIComponent(slug || "");
    location.replace("compte.html?mode=inscription&next=" + encodeURIComponent(target));
    return;
  }

  const { data: f } = await sb.from("formations").select("id, slug, titre, description").eq("slug", slug || "").eq("actif", true).maybeSingle();
  if (!f) {
    $("#fTitle").textContent = "Formation introuvable";
    box.replaceChildren(el("p", { class: "empty" }, "Cette formation n'existe pas ou n'est plus disponible. ", el("a", { href: "index.html#formations" }, "Voir toutes les formations")));
    return;
  }
  document.title = f.titre + " — PARATA";
  $("#fTitle").textContent = f.titre;
  if (f.description && !/^à compléter$/i.test(f.description.trim())) $("#fDesc").textContent = f.description;

  const [{ data: offres }, { data: acces }] = await Promise.all([
    sb.from("offres").select("id, niveau, prix_ariary, description").eq("formation_id", f.id),
    sb.from("acces").select("niveau").eq("user_id", user.id).eq("formation_id", f.id).maybeSingle()
  ]);
  const prices = { basic: 15000, accelere: 35000, premium: 60000 };
  const order = ["basic", "accelere", "premium"];
  const paid = (offres || []).filter(o => order.includes(o.niveau));
  const byLevel = new Map(paid.map(o => [o.niveau, o]));
  const missing = order.filter(n => !byLevel.has(n));
  if (missing.length) {
    box.replaceChildren(el("p", { class: "alert alert-info" }, "Les offres de cette formation sont en cours de configuration. Revenez bientôt."));
    return;
  }

  const freeOffer = (offres || []).find(o => o.niveau === "gratuit" && Number(o.prix_ariary) === 0);
  const current = acces && NIVEAUX[acces.niveau] ? NIVEAUX[acces.niveau].rang : -1;
  const cards = [];

  if (freeOffer) {
    const hasFreeOrMore = current >= NIVEAUX.gratuit.rang;
    cards.push(el("div", { class: "level" },
      el("p", { class: "eyebrow" }, "Découverte"),
      el("h3", {}, "Cours gratuit"),
      el("p", { class: "price" }, "0 Ar"),
      el("ul", { class: "dots" },
        el("li", {}, "Introduction, première leçon et exercice pratique en texte"),
        el("li", {}, "Sans fichier à télécharger et sans accompagnement")),
      el("a", { class: "btn btn-red", href: "commande.html?o=" + encodeURIComponent(freeOffer.id) }, hasFreeOrMore ? "Ouvrir mon cours gratuit" : "Accéder gratuitement", icon("arrow"))));
  }

  for (const niveau of order) {
    const o = byLevel.get(niveau);
    const n = NIVEAUX[niveau];
    const description = niveau === "premium"
      ? "Tous les supports de formation. Sans accompagnement individuel."
      : (o.description || n.recoit);
    const already = current >= n.rang;
    cards.push(el("div", { class: "level" + (niveau === "premium" ? " level-best" : "") },
      el("p", { class: "eyebrow" }, niveau === "premium" ? "Le plus complet" : "Niveau"),
      el("h3", {}, n.label),
      el("p", { class: "price" }, fmtAr(prices[niveau])),
      el("ul", { class: "dots" },
        el("li", {}, n.recoit),
        el("li", {}, description),
        el("li", {}, "Accès après validation du paiement")),
      el("a", { class: "btn btn-red", href: "commande.html?o=" + encodeURIComponent(o.id) }, already ? "Déjà inclus dans mon accès" : "Choisir " + n.label, icon("arrow"))));
  }
  box.replaceChildren(...cards);
})();
