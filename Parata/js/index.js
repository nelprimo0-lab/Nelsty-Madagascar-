/* PARATA — accueil */
renderChrome("formations");

const initials = (t) => t.split(/\s+/).filter((w) => w.length > 2 || /^[A-Z]/.test(w)).map((w) => w[0].toUpperCase()).slice(0, 2).join("");

/* Carte formation, réutilisée sur l'accueil. */
function courseCard(f, offres) {
  const media = el("div", { class: "course-media" });
  const photo = f.image_url || IMAGES_FORMATIONS[f.slug];
  if (photo) media.appendChild(el("img", { src: photo, alt: "", loading: "lazy" }));
  else media.appendChild(el("div", { class: "course-fallback", "aria-hidden": "true" }, el("span", {}, initials(f.titre))));

  const prix = offres.map((o) => o.prix_ariary);
  const min = prix.length ? Math.min(...prix) : f.prix_ariary;
  const offresConnues = offres.filter((o) => NIVEAUX[o.niveau]);
  const list = el("ul", { class: "dots" },
    offresConnues.sort((a, b) => NIVEAUX[a.niveau].rang - NIVEAUX[b.niveau].rang)
      .map((o) => el("li", {}, NIVEAUX[o.niveau].label + " : ", el("strong", {}, o.prix_ariary === 0 ? "Gratuit" : fmtAr(o.prix_ariary)))));

  const href = "formation.html?f=" + encodeURIComponent(f.slug);
  return el("article", { class: "course" },
    el("a", { href, tabindex: "-1", "aria-hidden": "true" }, media),
    el("div", { class: "course-body" },
      el("p", { class: "eyebrow" }, "Métier du numérique"),
      el("h3", {}, f.titre),
      el("span", {}, el("span", { class: "pill" }, min === 0 ? "Gratuit" : "À partir de " + fmtAr(min))),
      f.description && !/^à compléter$/i.test(f.description.trim()) ? el("p", { class: "course-desc" }, f.description) : null,
      list,
      el("a", { href, class: "link-more" }, "Découvrir la formation", icon("arrow"))));
}

(async () => {
  const box = $("#courses");
  const [{ data: formations, error }, { data: offres }] = await Promise.all([
    sb.from("formations").select("id, slug, titre, description, prix_ariary, image_url").eq("actif", true).order("created_at"),
    sb.from("offres").select("formation_id, niveau, prix_ariary"),
  ]);
  if (error) { box.replaceChildren(el("p", { class: "alert alert-error" }, errText(error))); return; }
  if (!formations.length) { box.replaceChildren(el("p", { class: "empty" }, "Les formations arrivent bientôt.")); return; }
  box.replaceChildren(...formations.map((f) => courseCard(f, (offres || []).filter((o) => o.formation_id === f.id))));
})();

(async () => {
  const { data } = await sb.from("publications").select("id, titre, resume, image_url, created_at").eq("publie", true).order("created_at", { ascending: false }).limit(3);
  if (!data || !data.length) return;
  $("#news").replaceChildren(...data.map(newsCard));
  $("#actualites").hidden = false;
})();

(async () => {
  const { data } = await sb.from("temoignages").select("auteur, texte, formations(titre)").eq("publie", true).order("created_at", { ascending: false }).limit(6);
  if (!data || !data.length) return;
  $("#quotes").replaceChildren(...data.map((t) => el("blockquote", { class: "quote" },
    el("p", {}, "« " + t.texte + " »"),
    el("footer", {}, t.auteur + (t.formations ? ", " + t.formations.titre : "")))));
  $("#temoignages").hidden = false;
})();

function newsCard(p) {
  return el("a", { class: "news", href: "article.html?id=" + encodeURIComponent(p.id) },
    p.image_url ? el("img", { src: p.image_url, alt: "", loading: "lazy" }) : null,
    el("div", { class: "news-body" },
      el("span", { class: "news-date" }, fmtDate(p.created_at)),
      el("h3", {}, p.titre),
      p.resume ? el("p", {}, p.resume) : null,
      el("span", { class: "link-more" }, "Lire", icon("arrow"))));
}
