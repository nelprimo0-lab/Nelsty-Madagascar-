/* PARATA — administration. Toutes les actions sont aussi protégées côté Supabase (RLS : is_admin). */
renderChrome("admin");

const MAX_IMG = 5 * 1024 * 1024;
const IMG_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
let profilesById = {};

(async () => {
  const user = await requireUser();
  if (!user) return;
  if (!(await amIAdmin())) {
    $("#adminLoading").replaceChildren(el("span", { class: "alert alert-error" }, "Ce compte n'a pas accès à l'administration."));
    return;
  }
  $("#adminLoading").hidden = true;
  $("#adminRoot").hidden = false;
  const { data: profiles } = await sb.from("profiles").select("id, nom, email, telephone");
  (profiles || []).forEach((p) => { profilesById[p.id] = p; });
  initTabs($("#adminTabs"));
  loadOrders(); loadConversations(); loadCourses(); loadPubs(); loadQuotes(); loadCareerModeration();
})();

const who = (id) => { const p = profilesById[id]; return p ? (p.nom || p.email || "Élève") : "Élève"; };
const setBadge = (id, n) => { const b = $(id); b.textContent = n; b.hidden = !n; };

/* ================= Commandes ================= */
async function loadOrders() {
  const box = $("#aOrders");
  const { data, error } = await sb.from("commandes")
    .select("id, user_id, statut, created_at, operateur, telephone_paiement, reference_transaction, preuve_path, formations(titre), offres(niveau, prix_ariary)")
    .order("created_at", { ascending: false }).limit(200);
  if (error) { box.replaceChildren(el("p", { class: "alert alert-error" }, errText(error))); return; }
  const order = { en_attente: 0, refuse: 1, valide: 2 };
  data.sort((a, b) => order[a.statut] - order[b.statut]);
  setBadge("#bOrders", data.filter((c) => c.statut === "en_attente").length);
  if (!data.length) { box.replaceChildren(el("p", { class: "empty" }, "Aucune commande pour le moment.")); return; }

  box.replaceChildren(...data.map((c) => {
    const p = profilesById[c.user_id] || {};
    const proofBox = el("div");
    const actions = el("div", { class: "row-actions" });
    if (c.preuve_path) actions.appendChild(el("button", { class: "btn btn-line btn-small", type: "button", onclick: async (e) => {
      e.currentTarget.disabled = true;
      const { data: s } = await sb.storage.from("preuves").createSignedUrl(c.preuve_path, 300);
      if (s) proofBox.replaceChildren(el("a", { href: s.signedUrl, target: "_blank", rel: "noopener noreferrer" }, el("img", { class: "thumb more-row", src: s.signedUrl, alt: "Capture du paiement" })));
    } }, "Voir la capture"));
    if (c.statut === "en_attente") {
      actions.appendChild(el("button", { class: "btn btn-red btn-small", type: "button", onclick: () => setStatus(c, "valide") }, "Valider le paiement"));
      actions.appendChild(el("button", { class: "btn btn-line btn-small", type: "button", onclick: () => setStatus(c, "refuse") }, "Refuser"));
    }
    return el("div", { class: "row" },
      el("div", {},
        el("h3", {}, (c.formations ? c.formations.titre : "Formation") + (c.offres ? " · " + NIVEAUX[c.offres.niveau].label : "")),
        el("p", { class: "meta" }, (p.nom || "Sans nom") + " · " + (p.email || "") + (p.telephone ? " · " + p.telephone : "")),
        el("p", { class: "meta" }, fmtDateTime(c.created_at) + " · " + (c.offres ? fmtAr(c.offres.prix_ariary) : "") + " · " + (PAIEMENT[c.operateur] ? PAIEMENT[c.operateur].label : c.operateur) + " depuis " + c.telephone_paiement),
        el("p", { class: "meta" }, "Référence : " + (c.reference_transaction || "non indiquée")),
        proofBox),
      el("div", { class: "stack" }, el("span", { class: "status st-" + c.statut }, STATUTS[c.statut]), actions));
  }));
}
async function setStatus(c, statut) {
  const label = statut === "valide" ? "Valider ce paiement et ouvrir l'accès à " + who(c.user_id) + " ?" : "Refuser cette commande ?";
  if (!confirm(label)) return;
  const { error } = await sb.from("commandes").update({ statut }).eq("id", c.id);
  if (error) { alert(errText(error)); return; }
  loadOrders();
}

/* ================= Messages ================= */
let currentConv = null;
async function loadConversations() {
  const { data } = await sb.from("messages").select("id, user_id, auteur, texte, created_at, lu_par_admin").order("created_at");
  const all = data || [];
  const convs = {};
  all.forEach((m) => { (convs[m.user_id] = convs[m.user_id] || []).push(m); });
  const unreadOf = (list) => list.filter((m) => m.auteur === "eleve" && !m.lu_par_admin).length;
  setBadge("#bMsgs", Object.values(convs).reduce((n, l) => n + unreadOf(l), 0));

  const root = $("#aMsgs");
  const ids = Object.keys(convs).sort((a, b) => convs[b].at(-1).created_at.localeCompare(convs[a].at(-1).created_at));
  if (!ids.length) { root.replaceChildren(el("p", { class: "empty" }, "Aucun message pour le moment.")); return; }
  const side = el("div", { class: "stack" }, ids.map((id) => el("button", { class: "conv", type: "button", "aria-current": String(id === currentConv), onclick: () => openConv(id, convs[id]) },
    el("span", {}, el("strong", {}, who(id)), el("br"), el("span", { class: "meta" }, convs[id].at(-1).texte.slice(0, 60))),
    unreadOf(convs[id]) ? el("span", { class: "badge" }, unreadOf(convs[id])) : null)));
  root.replaceChildren(side, el("div", { id: "convView" }, el("p", { class: "empty" }, "Choisissez une conversation.")));
  if (currentConv && convs[currentConv]) openConv(currentConv, convs[currentConv]);
}
async function openConv(userId, list) {
  const first = currentConv !== userId;
  currentConv = userId;
  const chat = el("div", { class: "chat" }, list.map((m) => el("div", { class: "bubble " + (m.auteur === "admin" ? "bubble-me" : "bubble-them") }, m.texte, el("small", {}, fmtDateTime(m.created_at)))));
  const ta = el("textarea", { required: true, maxlength: 1000, id: "replyText" });
  const msg = el("p", { hidden: true });
  const form = el("form", { class: "form", novalidate: true },
    el("div", { class: "field" }, el("label", { for: "replyText" }, "Répondre à " + who(userId)), ta), msg,
    el("button", { class: "btn btn-red", type: "submit" }, "Envoyer la réponse"));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!ta.value.trim()) { ta.reportValidity(); return; }
    const { error } = await sb.from("messages").insert({ user_id: userId, auteur: "admin", texte: ta.value.trim().slice(0, 1000), lu_par_admin: true, lu_par_eleve: false });
    if (error) { showAlert(msg, "error", errText(error)); return; }
    loadConversations();
  });
  $("#convView").replaceChildren(el("h2", { class: "panel-title" }, who(userId)), chat, form);
  chat.scrollTop = chat.scrollHeight;
  if (first && list.some((m) => m.auteur === "eleve" && !m.lu_par_admin)) {
    await sb.from("messages").update({ lu_par_admin: true }).eq("user_id", userId).eq("auteur", "eleve").eq("lu_par_admin", false);
    loadConversations();
  }
}

/* ================= Formations ================= */
async function uploadPublicImage(file, prefix) {
  if (!IMG_TYPES[file.type]) throw new Error("Image JPG, PNG ou WebP uniquement.");
  if (file.size > MAX_IMG) throw new Error("Image trop lourde (5 Mo maximum).");
  const path = prefix + "-" + Date.now() + "." + IMG_TYPES[file.type];
  const { error } = await sb.storage.from("publications").upload(path, file, { contentType: file.type });
  if (error) throw error;
  return sb.storage.from("publications").getPublicUrl(path).data.publicUrl;
}

async function loadCourses() {
  const box = $("#aCourses");
  const [{ data: formations }, { data: offres }, { data: fichiers }] = await Promise.all([
    sb.from("formations").select("*").order("created_at"),
    sb.from("offres").select("*"),
    sb.from("fichiers").select("*").order("ordre"),
  ]);
  box.replaceChildren(...(formations || []).map((f) => courseEditor(f, (offres || []).filter((o) => o.formation_id === f.id), (fichiers || []).filter((x) => x.formation_id === f.id))));
}

function courseEditor(f, offres, files) {
  const id = (s) => s + "-" + f.id;
  const msg = el("p", { hidden: true });
  const titre = el("input", { id: id("t"), value: f.titre, required: true, maxlength: 120 });
  const desc = el("textarea", { id: id("d"), maxlength: 600 }, f.description || "");
  const actif = el("input", { type: "checkbox", id: id("a"), checked: f.actif });
  const img = el("input", { type: "file", id: id("i"), accept: "image/jpeg,image/png,image/webp" });
  offres.sort((a, b) => NIVEAUX[a.niveau].rang - NIVEAUX[b.niveau].rang);
  const prixInputs = offres.map((o) => el("input", { type: "number", min: 0, step: 500, value: o.prix_ariary, id: id("p" + o.niveau), "data-offre": o.id }));

  const form = el("form", { class: "form", novalidate: true },
    el("div", { class: "field" }, el("label", { for: titre.id }, "Titre"), titre),
    el("div", { class: "field" }, el("label", { for: desc.id }, "Description"), desc),
    el("div", { class: "inline-form" }, offres.map((o, i) => el("div", { class: "field" }, el("label", { for: prixInputs[i].id }, "Prix " + NIVEAUX[o.niveau].label + " (Ar)"), prixInputs[i]))),
    el("div", { class: "field" }, el("label", { for: img.id }, "Photo de la formation ", el("span", { class: "hint" }, f.image_url ? "Une photo est déjà en place. Choisissez-en une autre pour la remplacer." : "Aucune photo : une carte bleue avec le titre s'affiche.")), img),
    el("div", { class: "field" }, el("label", { class: "check" }, actif, " Formation visible sur le site")),
    msg, el("button", { class: "btn btn-red", type: "submit" }, "Enregistrer la formation"));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    try {
      const patch = { titre: titre.value.trim(), description: desc.value.trim() || null, actif: actif.checked };
      if (img.files[0]) patch.image_url = await uploadPublicImage(img.files[0], "formations/" + f.slug);
      const r = await sb.from("formations").update(patch).eq("id", f.id);
      if (r.error) throw r.error;
      for (const inp of prixInputs) {
        const v = Math.max(0, parseInt(inp.value, 10) || 0);
        const r2 = await sb.from("offres").update({ prix_ariary: v }).eq("id", inp.dataset.offre);
        if (r2.error) throw r2.error;
      }
      showAlert(msg, "ok", "Formation enregistrée.");
    } catch (err) { showAlert(msg, "error", err.message && !/fetch/i.test(err.message) ? err.message : errText(err)); }
  });

  /* Fichiers */
  const fileList = el("ul", { class: "files" }, files.length ? files.map((x) => el("li", {},
    el("span", {}, x.titre + " ", el("span", { class: "meta" }, "(" + NIVEAUX[x.niveau_min].label + " et plus)")),
    el("button", { class: "btn btn-line btn-small", type: "button", onclick: async () => {
      if (!confirm("Supprimer le fichier « " + x.titre + " » ?")) return;
      await sb.storage.from("formations").remove([x.storage_path]);
      const { error } = await sb.from("fichiers").delete().eq("id", x.id);
      if (error) alert(errText(error)); else loadCourses();
    } }, "Supprimer"))) : el("li", {}, el("span", { class: "meta" }, "Aucun fichier.")));

  const fTitre = el("input", { id: id("ft"), required: true, maxlength: 120 });
  const fNiv = el("select", { id: id("fn") }, Object.entries(NIVEAUX).map(([k, v]) => el("option", { value: k }, v.label)));
  const fFile = el("input", { type: "file", id: id("ff"), required: true, accept: "application/pdf,.pdf,.docx,.pptx,.zip,video/mp4" });
  const fMsg = el("p", { hidden: true });
  const addForm = el("form", { class: "form more-row", novalidate: true },
    el("h3", {}, "Ajouter un fichier"),
    el("div", { class: "inline-form" },
      el("div", { class: "field" }, el("label", { for: fTitre.id }, "Titre"), fTitre),
      el("div", { class: "field" }, el("label", { for: fNiv.id }, "Niveau minimum"), fNiv)),
    el("div", { class: "field" }, el("label", { for: fFile.id }, "Fichier ", el("span", { class: "hint" }, "PDF de préférence.")), fFile),
    fMsg, el("button", { class: "btn btn-red", type: "submit" }, "Ajouter le fichier"));
  addForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!addForm.checkValidity()) { addForm.reportValidity(); return; }
    const file = fFile.files[0];
    const clean = file.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w.-]+/g, "-").slice(-80);
    const path = f.slug + "/" + fNiv.value + "/" + Date.now() + "-" + clean;
    const btn = addForm.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Envoi…";
    const up = await sb.storage.from("formations").upload(path, file, { contentType: file.type || "application/octet-stream" });
    if (up.error) { showAlert(fMsg, "error", errText(up.error)); btn.disabled = false; btn.textContent = "Ajouter le fichier"; return; }
    const { error } = await sb.from("fichiers").insert({ formation_id: f.id, titre: fTitre.value.trim(), storage_path: path, niveau_min: fNiv.value, ordre: files.length });
    if (error) { showAlert(fMsg, "error", errText(error)); btn.disabled = false; return; }
    loadCourses();
  });

  return el("div", { class: "panel" },
    el("p", { class: "eyebrow" }, f.actif ? "Visible" : "Masquée"),
    el("h2", { class: "panel-title" }, f.titre), form,
    el("h3", { class: "more-row" }, "Fichiers"), fileList, addForm);
}

/* ================= Publications ================= */
const pubForm = $("#pubForm");
function resetPubForm() {
  pubForm.reset(); $("#pubId").value = ""; $("#pubFormTitle").textContent = "Nouvelle publication"; $("#pubMsg").hidden = true;
}
$("#pubReset").addEventListener("click", resetPubForm);
pubForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = $("#pubMsg");
  if (!pubForm.checkValidity()) { pubForm.reportValidity(); return; }
  const video = $("#pubVideo").value.trim();
  if (video && !/^https:\/\//.test(video)) { showAlert(msg, "error", "Le lien vidéo doit commencer par https://"); return; }
  try {
    const row = { titre: $("#pubTitre").value.trim(), resume: $("#pubResume").value.trim() || null, contenu: $("#pubContenu").value.trim(), video_url: video || null, publie: $("#pubPublie").checked };
    const file = $("#pubImage").files[0];
    if (file) row.image_url = await uploadPublicImage(file, "articles/pub");
    const id = $("#pubId").value;
    const r = id ? await sb.from("publications").update(row).eq("id", id) : await sb.from("publications").insert(row);
    if (r.error) throw r.error;
    resetPubForm();
    showAlert(msg, "ok", "Publication enregistrée.");
    loadPubs();
  } catch (err) { showAlert(msg, "error", err.message && !/fetch/i.test(err.message) ? err.message : errText(err)); }
});
async function loadPubs() {
  const box = $("#aPubs");
  const { data } = await sb.from("publications").select("*").order("created_at", { ascending: false });
  if (!data || !data.length) { box.replaceChildren(el("p", { class: "empty" }, "Aucune publication. Écrivez la première avec le formulaire.")); return; }
  box.replaceChildren(...data.map((p) => el("div", { class: "row" },
    el("div", {}, el("h3", {}, p.titre), el("p", { class: "meta" }, fmtDate(p.created_at) + " · " + (p.publie ? "Publiée" : "Brouillon"))),
    el("div", { class: "row-actions" },
      el("button", { class: "btn btn-line btn-small", type: "button", onclick: () => {
        $("#pubId").value = p.id; $("#pubTitre").value = p.titre; $("#pubResume").value = p.resume || ""; $("#pubContenu").value = p.contenu;
        $("#pubVideo").value = p.video_url || ""; $("#pubPublie").checked = p.publie; $("#pubFormTitle").textContent = "Modifier la publication";
        pubForm.scrollIntoView({ behavior: "smooth" });
      } }, "Modifier"),
      el("button", { class: "btn btn-line btn-small", type: "button", onclick: async () => {
        if (!confirm("Supprimer « " + p.titre + " » ?")) return;
        const { error } = await sb.from("publications").delete().eq("id", p.id);
        if (error) alert(errText(error)); else loadPubs();
      } }, "Supprimer")))));
}

/* ================= Témoignages ================= */
async function loadQuotes() {
  const box = $("#aQuotes");
  const { data } = await sb.from("temoignages").select("id, auteur, texte, publie, created_at, user_id, formations(titre)").order("created_at", { ascending: false });
  if (!data || !data.length) { box.replaceChildren(el("p", { class: "empty" }, "Aucun témoignage reçu. Les élèves peuvent donner leur avis depuis Mon espace.")); return; }
  box.replaceChildren(...data.map((t) => el("div", { class: "row" },
    el("div", {}, el("p", {}, "« " + t.texte + " »"), el("p", { class: "meta" }, t.auteur + " · " + (t.formations ? t.formations.titre : "") + " · " + fmtDate(t.created_at))),
    el("div", { class: "row-actions" },
      el("button", { class: (t.publie ? "btn btn-line" : "btn btn-red") + " btn-small", type: "button", onclick: async () => {
        const { error } = await sb.from("temoignages").update({ publie: !t.publie }).eq("id", t.id);
        if (error) alert(errText(error)); else loadQuotes();
      } }, t.publie ? "Retirer du site" : "Publier sur le site"),
      el("button", { class: "btn btn-line btn-small", type: "button", onclick: async () => {
        if (!confirm("Supprimer ce témoignage ?")) return;
        const { error } = await sb.from("temoignages").delete().eq("id", t.id);
        if (error) alert(errText(error)); else loadQuotes();
      } }, "Supprimer")))));
}

/* ================= PARATA CAREER moderation ================= */
async function loadCareerModeration(){
 const box=$("#aCareer");
 const {data,error}=await sb.from("career_jobs").select("id,owner_id,company_name,title,contract_type,work_mode,location,description,created_at,status").order("created_at",{ascending:false}).limit(200);
 if(error){box.replaceChildren(el("p",{class:"alert alert-error"},errText(error)));return;}
 const pending=(data||[]).filter(j=>j.status==="pending");
 setBadge("#bCareer",pending.length);
 if(!data?.length){box.replaceChildren(el("p",{class:"empty"},"Aucune offre reçue."));return;}
 box.replaceChildren(...data.map(j=>{
  const status=el("span",{class:"career-status career-status-"+j.status},j.status==="pending"?"En attente":j.status==="published"?"Publiée":j.status==="rejected"?"Refusée":"Clôturée");
  const actions=el("div",{class:"row-actions"});
  if(j.status==="pending"){
   actions.append(el("button",{class:"btn btn-red btn-small",type:"button",onclick:()=>moderateCareerJob(j,"published")},"Approuver et publier"));
   actions.append(el("button",{class:"btn btn-line btn-small",type:"button",onclick:()=>moderateCareerJob(j,"rejected")},"Refuser"));
  }else if(j.status==="published"){
   actions.append(el("button",{class:"btn btn-line btn-small",type:"button",onclick:()=>moderateCareerJob(j,"closed")},"Clôturer"));
  }
  return el("article",{class:"panel"},el("div",{class:"career-job-top"},el("h3",{},j.title),status),el("p",{class:"meta"},j.company_name+" · "+(j.location||"Lieu non précisé")+" · "+fmtDate(j.created_at)),el("p",{},j.description),el("p",{class:"meta"},"Type : "+j.contract_type+" · Mode : "+j.work_mode),actions);
 }));
}
async function moderateCareerJob(job,status){
 const label=status==="published"?"Publier cette offre ?":status==="rejected"?"Refuser cette offre ?":"Clôturer cette offre ?";
 if(!confirm(label))return;
 const {error}=await sb.from("career_jobs").update({status}).eq("id",job.id);
 if(error){alert(errText(error));return;}loadCareerModeration();
}


/* Publication d'offres externes : réservée à l'administration PARATA. */
const externalCareerForm = $("#externalCareerForm");
if (externalCareerForm) externalCareerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = $("#extCareerMsg");
  const url = $("#extUrl").value.trim();
  if (!/^https:\/\//i.test(url)) { showAlert(msg, "error", "Le lien doit commencer par https://"); return; }
  if (!externalCareerForm.checkValidity()) { externalCareerForm.reportValidity(); return; }
  const { data: auth } = await sb.auth.getUser();
  if (!auth?.user) { showAlert(msg, "error", "Session expirée. Reconnectez-vous."); return; }
  const btn = externalCareerForm.querySelector('button[type="submit"]');
  btn.disabled = true; btn.textContent = "Publication…";
  const payload = {
    owner_id: auth.user.id,
    company_name: $("#extCompany").value.trim(),
    title: $("#extTitle").value.trim(),
    contract_type: $("#extType").value,
    work_mode: $("#extMode").value,
    location: $("#extLocation").value.trim() || null,
    description: $("#extDescription").value.trim(),
    requirements: $("#extRequirements").value.trim() || null,
    salary_text: $("#extSalary").value.trim() || null,
    contact_email: $("#extEmail").value.trim() || null,
    expires_at: $("#extDeadline").value || null,
    application_mode: "external",
    application_url: url,
    status: "published"
  };
  const { error } = await sb.from("career_jobs").insert(payload);
  btn.disabled = false; btn.textContent = "Publier l’offre externe";
  if (error) { showAlert(msg, "error", errText(error)); return; }
  externalCareerForm.reset();
  showAlert(msg, "ok", "L’offre externe est publiée dans PARATA CAREER.");
  loadCareerModeration();
});
