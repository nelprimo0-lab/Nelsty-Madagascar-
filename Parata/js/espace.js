/* PARATA — Mon espace (élève) */
renderChrome("");

let me = null;

(async () => {
  me = await requireUser();
  if (!me) return;

  const { data: profile } = await sb.from("profiles").select("nom, telephone, email").eq("id", me.id).maybeSingle();
  $("#hello").textContent = "Bonjour" + (profile && profile.nom ? ", " + profile.nom : "");
  $("#pf-nom").value = (profile && profile.nom) || "";
  $("#pf-tel").value = (profile && profile.telephone) || "";
  $("#pf-email").value = me.email || "";

  initTabs($("#spaceTabs"), (tab) => { if (tab === "messages") openMessages(); });
  loadCourses();
  loadOrders();
  loadMessages();
})();

/* Rendu Markdown limité, construit uniquement avec des nœuds DOM et textContent. */
function markdownInline(text) {
  const out = [];
  const parts = String(text || "").split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  for (const part of parts) {
    if (part.startsWith("**") && part.endsWith("**")) out.push(el("strong", {}, part.slice(2, -2)));
    else if (part.startsWith("`") && part.endsWith("`")) out.push(el("code", {}, part.slice(1, -1)));
    else if (part) out.push(document.createTextNode(part));
  }
  return out;
}
function renderMarkdown(source) {
  const root = el("div", { class: "lesson-content" });
  const lines = String(source || "").replace(/\r/g, "").split("\n");
  let paragraph = [], list = null, listType = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    root.appendChild(el("p", {}, ...markdownInline(paragraph.join(" "))));
    paragraph = [];
  };
  const flushList = () => { list = null; listType = null; };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { flushParagraph(); flushList(); continue; }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      const level = heading[1].length + 1;
      root.appendChild(el("h" + level, {}, ...markdownInline(heading[2])));
      continue;
    }
    const bullet = line.match(/^[-*]\s+(.+)$/);
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);
    if (bullet || numbered) {
      flushParagraph();
      const type = bullet ? "ul" : "ol";
      if (!list || listType !== type) {
        flushList();
        listType = type;
        list = el(type, {});
        root.appendChild(list);
      }
      list.appendChild(el("li", {}, ...markdownInline((bullet || numbered)[1])));
      continue;
    }
    const quote = line.match(/^>\s?(.+)$/);
    if (quote) {
      flushParagraph(); flushList();
      root.appendChild(el("blockquote", {}, ...markdownInline(quote[1])));
      continue;
    }
    if (/^\|?\s*:?-{3,}/.test(line)) continue;
    if (line.includes("|") && line.replace(/\|/g, "").trim() === "") continue;
    flushList();
    paragraph.push(line.replace(/^\|\s*/, "").replace(/\s*\|$/, "").replace(/\s*\|\s*/g, " · "));
  }
  flushParagraph();
  return root;
}

/* ---------- Mes formations ---------- */
async function loadCourses() {
  const box = $("#myCourses");
  const [{ data: acces, error }, { data: fichiers }, { data: mesTemoignages }] = await Promise.all([
    sb.from("acces").select("formation_id, niveau, formations(titre, slug)").eq("user_id", me.id),
    sb.from("fichiers").select("id, formation_id, titre, storage_path, niveau_min, ordre").order("ordre"),
    sb.from("temoignages").select("formation_id").eq("user_id", me.id),
  ]);
  if (error) { box.replaceChildren(el("p", { class: "alert alert-error" }, errText(error))); return; }
  if (!acces.length) {
    box.replaceChildren(el("div", { class: "empty" },
      el("p", {}, "Vous n'avez pas encore de formation."),
      el("p", { class: "more-row" }, el("a", { class: "btn btn-red", href: "index.html#formations" }, "Choisir une formation", icon("arrow")))));
    return;
  }

  const ids = acces.map((a) => a.formation_id);
  const { data: lecons, error: lessonError } = await sb.from("lecons_gratuites")
    .select("formation_id, titre, contenu_markdown")
    .in("formation_id", ids)
    .eq("actif", true);
  const lessonMap = new Map((lecons || []).map((l) => [l.formation_id, l]));
  const done = new Set((mesTemoignages || []).map((t) => t.formation_id));

  box.replaceChildren(...acces.map((a) => {
    const niveauAcces = NIVEAUX[a.niveau];
    if (!niveauAcces) return null;
    const files = (fichiers || []).filter((f) => f.formation_id === a.formation_id && NIVEAUX[f.niveau_min] && NIVEAUX[f.niveau_min].rang <= niveauAcces.rang)
      .sort((x, y) => NIVEAUX[x.niveau_min].rang - NIVEAUX[y.niveau_min].rang || x.ordre - y.ordre);
    const next = Object.entries(NIVEAUX).find(([, v]) => v.rang === niveauAcces.rang + 1);
    const lesson = lessonMap.get(a.formation_id);
    const lessonBox = lesson
      ? el("details", { class: "free-lesson more-row", id: "lesson-" + (a.formations ? a.formations.slug : a.formation_id), open: param("cours") === (a.formations ? a.formations.slug : "") },
          el("summary", {}, "Lire le cours découverte"),
          el("div", { class: "lesson-panel" }, el("h3", {}, lesson.titre), renderMarkdown(lesson.contenu_markdown)))
      : (lessonError ? el("p", { class: "alert alert-info more-row" }, "Le cours découverte sera disponible après la mise à jour de la plateforme.") : null);

    return el("div", { class: "panel" },
      el("p", { class: "eyebrow" }, "Niveau " + niveauAcces.label),
      el("h2", { class: "panel-title" }, a.formations ? a.formations.titre : "Formation"),
      lessonBox,
      files.length
        ? el("ul", { class: "files more-row" }, files.map((f) => el("li", {},
            el("span", {}, f.titre),
            el("button", { class: "btn btn-red btn-small", type: "button", onclick: (e) => download(f, e.currentTarget) }, "Télécharger"))))
        : (a.niveau === "gratuit"
          ? el("p", { class: "meta more-row" }, "Votre formule gratuite donne accès au cours en texte. Aucun fichier à télécharger.")
          : el("p", { class: "empty more-row" }, "Les supports de cette formation seront bientôt ajoutés.")),
      next && a.formations ? el("p", { class: "more-row" }, el("a", { class: "link-more", href: "formation.html?f=" + encodeURIComponent(a.formations.slug) + "#formules" }, "Passer au niveau " + next[1].label, icon("arrow"))) : null,
      done.has(a.formation_id) ? null : testimonialForm(a.formation_id));
  }));
  const targetSlug = param("cours");
  if (targetSlug) requestAnimationFrame(() => { const target = document.getElementById("lesson-" + targetSlug); if (target) { target.open = true; target.scrollIntoView({ behavior: "smooth", block: "center" }); } });
}

async function download(f, btn) {
  btn.disabled = true;
  const name = f.storage_path.split("/").pop().replace(/^\d+-/, "");
  const { data, error } = await sb.storage.from("formations").createSignedUrl(f.storage_path, 120, { download: name });
  btn.disabled = false;
  if (error || !data) { alert("Téléchargement impossible pour le moment. Réessayez ou écrivez-nous."); return; }
  location.href = data.signedUrl;
}

function testimonialForm(formationId) {
  const wrap = el("details", { class: "more-row" }, el("summary", {}, "Donner mon avis sur cette formation"));
  const msg = el("p", { hidden: true });
  const auteur = el("input", { type: "text", required: true, maxlength: 40, id: "ta-" + formationId });
  const texte = el("textarea", { required: true, minlength: 10, maxlength: 600, id: "tt-" + formationId });
  const form = el("form", { class: "form more-row", novalidate: true },
    el("div", { class: "field" }, el("label", { for: auteur.id }, "Votre prénom"), auteur),
    el("div", { class: "field" }, el("label", { for: texte.id }, "Votre avis ", el("span", { class: "hint" }, "Entre 10 et 600 caractères. Il sera relu avant publication.")), texte),
    msg, el("button", { class: "btn btn-red", type: "submit" }, "Envoyer mon avis"));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const { error } = await sb.from("temoignages").insert({ formation_id: formationId, user_id: me.id, auteur: auteur.value.trim(), texte: texte.value.trim() });
    if (error) { showAlert(msg, "error", errText(error)); return; }
    form.replaceChildren(el("p", { class: "alert alert-ok" }, "Merci ! Votre avis sera publié après relecture."));
  });
  wrap.appendChild(form);
  return wrap;
}

/* ---------- Mes commandes ---------- */
async function loadOrders() {
  const box = $("#myOrders");
  const { data, error } = await sb.from("commandes").select("id, statut, created_at, operateur, formations(titre), offres(niveau, prix_ariary)").eq("user_id", me.id).order("created_at", { ascending: false });
  if (error) { box.replaceChildren(el("p", { class: "alert alert-error" }, errText(error))); return; }
  if (!data.length) { box.replaceChildren(el("p", { class: "empty" }, "Aucune commande pour le moment.")); return; }
  box.replaceChildren(...data.map((c) => el("div", { class: "row" },
    el("div", {},
      el("h3", {}, (c.formations ? c.formations.titre : "Formation") + (c.offres && NIVEAUX[c.offres.niveau] ? " · " + NIVEAUX[c.offres.niveau].label : "")),
      el("p", { class: "meta" }, fmtDate(c.created_at) + (c.offres ? " · " + fmtAr(c.offres.prix_ariary) : "") + " · " + (PAIEMENT[c.operateur] ? PAIEMENT[c.operateur].label : c.operateur))),
    el("span", { class: "status st-" + c.statut }, STATUTS[c.statut] || c.statut))));
  if (data.some((c) => c.statut === "refuse")) {
    box.appendChild(el("p", { class: "alert alert-info" }, "Une commande a été refusée ? Écrivez-nous dans l'onglet Messages pour comprendre pourquoi."));
  }
}

/* ---------- Messages ---------- */
async function loadMessages() {
  const { data } = await sb.from("messages").select("id, auteur, texte, created_at, lu_par_eleve").eq("user_id", me.id).order("created_at");
  const list = data || [];
  const unread = list.filter((m) => m.auteur === "admin" && !m.lu_par_eleve).length;
  const badge = $("#unread");
  badge.textContent = unread; badge.hidden = unread === 0;
  const chat = $("#chat");
  if (!list.length) chat.replaceChildren(el("p", { class: "meta" }, "Aucun message pour le moment."));
  else chat.replaceChildren(...list.map((m) => el("div", { class: "bubble " + (m.auteur === "eleve" ? "bubble-me" : "bubble-them") },
    m.texte, el("small", {}, (m.auteur === "admin" ? "PARATA · " : "") + fmtDateTime(m.created_at)))));
  chat.scrollTop = chat.scrollHeight;
}
async function openMessages() {
  await sb.rpc("marquer_messages_lus");
  $("#unread").hidden = true;
}
$("#msgForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const t = $("#msgText"), info = $("#msgInfo");
  info.hidden = true;
  const texte = t.value.trim();
  if (!texte) { t.reportValidity(); return; }
  const { error } = await sb.from("messages").insert({ user_id: me.id, auteur: "eleve", texte: texte.slice(0, 1000), lu_par_admin: false, lu_par_eleve: true });
  if (error) { showAlert(info, "error", errText(error)); return; }
  t.value = "";
  loadMessages();
});

/* ---------- Profil ---------- */
$("#profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const { error } = await sb.from("profiles").update({
    nom: $("#pf-nom").value.trim().slice(0, 80),
    telephone: $("#pf-tel").value.replace(/[^\d+ ]/g, "").slice(0, 20),
  }).eq("id", me.id);
  showAlert($("#profileMsg"), error ? "error" : "ok", error ? errText(error) : "Profil enregistré.");
});
$("#logoutBtn").addEventListener("click", async () => { await sb.auth.signOut(); location.replace("index.html"); });
