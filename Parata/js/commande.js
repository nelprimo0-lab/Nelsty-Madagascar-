/* PARATA — commande d'une offre */
renderChrome("formations");

const MAX_PROOF = 5 * 1024 * 1024;
const PROOF_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

(async () => {
  const user = await requireUser();
  if (!user) return;

  const { data: o } = await sb.from("offres").select("id, niveau, prix_ariary, formation_id, formations(titre, slug, actif)").eq("id", param("o") || "00000000-0000-0000-0000-000000000000").maybeSingle();
  const summary = $("#summary");
  const rightPanel = $("#orderForm").closest(".panel");
  rightPanel.hidden = true;
  if (!o || !o.formations || !o.formations.actif || !NIVEAUX[o.niveau]) {
    summary.replaceChildren(el("p", { class: "empty" }, "Cette offre n'existe pas. ", el("a", { href: "index.html#formations" }, "Voir les formations")));
    return;
  }
  if (o.niveau === "gratuit" && Number(o.prix_ariary) === 0) {
    const { error: claimError } = await sb.rpc("obtenir_formation_gratuite", { p_offre_id: o.id });
    if (claimError) {
      summary.replaceChildren(el("p", { class: "alert alert-error" }, errText(claimError)));
      return;
    }
    location.replace("espace.html?cours=" + encodeURIComponent(o.formations.slug) + "#formations");
    return;
  }

  const n = NIVEAUX[o.niveau];
  summary.replaceChildren(
    el("dt", {}, "Formation"), el("dd", {}, o.formations.titre),
    el("dt", {}, "Niveau"), el("dd", {}, n.label + " : " + n.recoit),
    el("dt", {}, "Prix"), el("dd", {}, o.prix_ariary === 0 ? "Gratuit" : fmtAr(o.prix_ariary)));

  const [{ data: acces }, { data: pending }] = await Promise.all([
    sb.from("acces").select("niveau").eq("user_id", user.id).eq("formation_id", o.formation_id).maybeSingle(),
    sb.from("commandes").select("id").eq("user_id", user.id).eq("offre_id", o.id).eq("statut", "en_attente").limit(1),
  ]);
  const info = $("#payInfo");
  const niveauActuel = acces && NIVEAUX[acces.niveau] ? NIVEAUX[acces.niveau].rang : -1;
  if (niveauActuel >= n.rang) {
    info.replaceChildren(el("p", { class: "alert alert-ok" }, "Vous avez déjà accès à ce niveau. ", el("a", { href: "espace.html" }, "Ouvrir Mon espace")));
    return;
  }
  if (pending && pending.length) {
    info.replaceChildren(el("p", { class: "alert alert-info" }, "Votre commande pour ce niveau est déjà en attente de validation. ", el("a", { href: "espace.html#commandes" }, "Suivre ma commande")));
    return;
  }

  rightPanel.hidden = false;

  /* ----- Offre gratuite ----- */
  if (o.niveau === "gratuit" && o.prix_ariary === 0) {
    $("#freeBox").hidden = false;
    $("#freeBtn").addEventListener("click", async (e) => {
      e.currentTarget.disabled = true;
      const { error } = await sb.rpc("obtenir_formation_gratuite", { p_offre_id: o.id });
      if (error) { showAlert($("#freeMsg"), "error", errText(error)); e.currentTarget.disabled = false; return; }
      location.href = "espace.html";
    });
    return;
  }

  /* Une offre gratuite mal configurée ne doit jamais ouvrir le parcours de paiement. */
  if (o.niveau === "gratuit" || o.prix_ariary === 0) {
    info.replaceChildren(el("p", { class: "alert alert-error" }, "Cette offre gratuite nécessite une vérification. Contactez PARATA."));
    return;
  }

  /* ----- Offre payante ----- */
  const ops = Object.entries(PAIEMENT);
  const configured = ops.filter(([, v]) => v.numero);
  const shown = configured.length ? configured : ops;

  info.replaceChildren(
    el("h3", { class: "panel-title" }, "Comment payer"),
    ...(configured.length
      ? configured.map(([, v]) => el("div", { class: "pay-box" }, el("span", {}, v.label), el("br"), el("strong", {}, v.numero), v.titulaire ? el("p", {}, "Au nom de " + v.titulaire) : null))
      : [el("p", { class: "alert alert-info" }, "Le numéro de paiement vous sera communiqué par message. Écrivez-nous depuis Mon espace.")]),
    el("ol", { class: "pay-steps" },
      el("li", {}, "Envoyez " + fmtAr(o.prix_ariary) + " au numéro de votre opérateur."),
      el("li", {}, "Gardez le SMS de confirmation et faites une capture d'écran."),
      el("li", {}, "Remplissez le formulaire et envoyez la capture."),
      el("li", {}, "Vos supports s'ouvrent dans Mon espace dès la validation.")));

  $("#operators").replaceChildren(...shown.flatMap(([key, v], i) => [
    el("input", { type: "radio", name: "op", id: "op-" + key, value: key, required: true, checked: i === 0 }),
    el("label", { for: "op-" + key }, v.label)]));

  const form = $("#orderForm");
  form.hidden = false;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("#orderMsg");
    msg.hidden = true;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const file = $("#proof").files[0];
    if (!file || !PROOF_TYPES[file.type]) { showAlert(msg, "error", "La capture doit être une image JPG, PNG ou WebP."); return; }
    if (file.size > MAX_PROOF) { showAlert(msg, "error", "La capture dépasse 5 Mo. Envoyez une image plus légère."); return; }

    const btn = $("#orderBtn");
    btn.disabled = true; btn.textContent = "Envoi en cours…";
    try {
      const path = user.id + "/" + Date.now() + "." + PROOF_TYPES[file.type];
      const up = await sb.storage.from("preuves").upload(path, file, { contentType: file.type, upsert: false });
      if (up.error) throw up.error;
      const { error } = await sb.from("commandes").insert({
        user_id: user.id,
        formation_id: o.formation_id,
        offre_id: o.id,
        operateur: form.op.value,
        telephone_paiement: $("#tel").value.replace(/[^\d+]/g, "").slice(0, 20),
        reference_transaction: $("#ref").value.trim().slice(0, 60),
        preuve_path: path,
      });
      if (error) throw error;
      form.replaceChildren(el("p", { class: "alert alert-ok" }, "Commande envoyée. Nous vérifions votre paiement et vous recevrez l'accès dans Mon espace."),
        el("a", { class: "btn btn-red", href: "espace.html#commandes" }, "Suivre ma commande", icon("arrow")));
    } catch (err) {
      showAlert(msg, "error", errText(err));
      btn.disabled = false; btn.textContent = "Envoyer ma commande";
    }
  });
})();
