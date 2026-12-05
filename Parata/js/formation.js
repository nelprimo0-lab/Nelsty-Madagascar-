/* PARATA — page d'une formation */
renderChrome("formations");

(async () => {
  const slug = param("f");
  const box = $("#levels");
  const { data: f } = await sb.from("formations").select("id, slug, titre, description").eq("slug", slug || "").eq("actif", true).maybeSingle();
  if (!f) {
    $("#fTitle").textContent = "Formation introuvable";
    box.replaceChildren(el("p", { class: "empty" }, "Cette formation n'existe pas ou n'est plus disponible. ", el("a", { href: "index.html#formations" }, "Voir toutes les formations")));
    return;
  }
  document.title = f.titre + " — PARATA";
  $("#fTitle").textContent = f.titre;
  if (f.description && !/^à compléter$/i.test(f.description.trim())) $("#fDesc").textContent = f.description;

  const { data: offres } = await sb.from("offres").select("id, niveau, prix_ariary, description").eq("formation_id", f.id);
  if (!offres || !offres.length) { box.replaceChildren(el("p", { class: "empty" }, "Les niveaux de cette formation seront bientôt disponibles.")); return; }

  const offresConnues = offres.filter((o) => NIVEAUX[o.niveau]);
  offresConnues.sort((a, b) => NIVEAUX[a.niveau].rang - NIVEAUX[b.niveau].rang);
  if (!offresConnues.length) { box.replaceChildren(el("p", { class: "empty" }, "Les offres de cette formation seront bientôt disponibles.")); return; }
  box.replaceChildren(...offresConnues.map((o) => {
    const n = NIVEAUX[o.niveau];
    return el("div", { class: "level" + (o.niveau === "premium" ? " level-best" : "") },
      el("p", { class: "eyebrow" }, o.niveau === "premium" ? "Le plus complet" : "Niveau"),
      el("h3", {}, n.label),
      el("p", { class: "price" }, o.prix_ariary === 0 ? "Gratuit" : new Intl.NumberFormat("fr-FR").format(o.prix_ariary).replace(/ | /g, " "), o.prix_ariary === 0 ? null : el("small", {}, "Ar")),
      el("ul", { class: "dots" },
        el("li", {}, n.recoit),
        o.description ? el("li", {}, o.description) : null,
        el("li", {}, o.niveau === "gratuit" ? "Accès immédiat après inscription, sans paiement" : "Accès dans Mon espace dès la validation du paiement")),
      el("a", { class: "btn btn-red", href: "commande.html?o=" + encodeURIComponent(o.id) }, o.niveau === "gratuit" ? "Commencer gratuitement" : "Choisir " + n.label, icon("arrow")));
  }));
})();
