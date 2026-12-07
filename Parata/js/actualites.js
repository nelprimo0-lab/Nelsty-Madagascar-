/* PARATA — liste des actualités */
renderChrome("actualites");

(async () => {
  const box = $("#news");
  const { data, error } = await sb.from("publications").select("id, titre, resume, image_url, created_at").eq("publie", true).order("created_at", { ascending: false });
  if (error) { box.replaceChildren(el("p", { class: "alert alert-error" }, errText(error))); return; }
  if (!data.length) { box.replaceChildren(el("p", { class: "empty" }, "Aucune actualité pour le moment. Revenez bientôt.")); return; }
  box.replaceChildren(...data.map((p) => el("a", { class: "news", href: "article.html?id=" + encodeURIComponent(p.id) },
    p.image_url ? el("img", { src: p.image_url, alt: "", loading: "lazy" }) : null,
    el("div", { class: "news-body" },
      el("span", { class: "news-date" }, fmtDate(p.created_at)),
      el("h3", {}, p.titre),
      p.resume ? el("p", {}, p.resume) : null,
      el("span", { class: "link-more" }, "Lire", icon("arrow"))))));
})();
