/* PARATA — une actualité */
renderChrome("actualites");

(async () => {
  const box = $("#article");
  const id = param("id") || "";
  const { data: p } = /^[0-9a-f-]{36}$/i.test(id)
    ? await sb.from("publications").select("titre, contenu, image_url, video_url, created_at").eq("id", id).eq("publie", true).maybeSingle()
    : { data: null };
  if (!p) { $("#aTitle").textContent = "Actualité introuvable"; box.replaceChildren(el("p", { class: "empty" }, "Cette actualité n'existe pas ou a été retirée.")); return; }
  document.title = p.titre + " — PARATA";
  $("#aTitle").textContent = p.titre;
  $("#aDate").textContent = fmtDate(p.created_at);
  box.replaceChildren(
    p.image_url ? el("img", { src: p.image_url, alt: "" }) : null,
    ...p.contenu.split(/\n{2,}/).map((para) => el("p", {}, para.trim())),
    p.video_url ? el("p", {}, el("a", { class: "btn btn-red", href: p.video_url, target: "_blank", rel: "noopener noreferrer" }, "Regarder la vidéo", icon("arrow"))) : null);
})();
