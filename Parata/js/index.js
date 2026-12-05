/* PARATA — accueil */
renderChrome("formations");

const initials = (t) => t.split(/\s+/).filter((w) => w.length > 2 || /^[A-Z]/.test(w)).map((w) => w[0].toUpperCase()).slice(0, 2).join("");

/* Carte formation publique : bénéfice et compétences, sans prix ni formule. */
function courseCard(f) {
  const p = (typeof PRESENTATIONS !== "undefined" && PRESENTATIONS[f.slug]) || null;
  const media = el("div", { class: "course-media" });
  const photo = f.image_url || IMAGES_FORMATIONS[f.slug];
  if (photo) media.appendChild(el("img", { src: photo, alt: "", loading: "lazy" }));
  else media.appendChild(el("div", { class: "course-fallback", "aria-hidden": "true" }, el("span", {}, initials(f.titre))));

  const desc = p ? p.resume : (f.description && !/^à compléter$/i.test(f.description.trim()) ? f.description : null);
  const href = "formation.html?f=" + encodeURIComponent(f.slug);
  media.appendChild(el("span", { class: "course-free-badge" }, "Gratuit"));
  return el("article", { class: "course course-feature" },
    el("a", { class: "course-cover", href }, media),
    el("div", { class: "course-body" },
      el("p", { class: "eyebrow" }, "Métier du numérique"),
      el("h3", {}, f.titre),
      desc ? el("p", { class: "course-desc" }, desc) : null,
      p ? el("ul", { class: "course-skills", "aria-label": "Compétences visées" }, p.competencesCourtes.map((c) => el("li", {}, c))) : null,
      el("a", { href, class: "link-more" }, "Découvrir la formation", icon("arrow"))));
}

(async () => {
  const box = $("#courses");
  const { data: formations, error } = await sb.from("formations").select("slug, titre, description, image_url").eq("actif", true).order("created_at");
  if (error) { box.replaceChildren(el("p", { class: "alert alert-error" }, errText(error))); return; }
  if (!formations.length) { box.replaceChildren(el("p", { class: "empty" }, "Les formations arrivent bientôt.")); return; }
  box.replaceChildren(...formations.map(courseCard));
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
