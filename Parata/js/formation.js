/* PARATA — page d'une formation.
   Visiteur : présentation publique + invitation à créer un compte. Aucun tarif, aucune requête sur les offres.
   Membre connecté : niveaux et tarifs (lus en base, protégés par RLS), puis présentation. */
renderChrome("formations");

const SLUG_OK = /^[a-z0-9-]{1,80}$/;
const NIVEAUX_PAYANTS = ["basic", "accelere", "premium"];

/* Retour sécurisé après inscription / connexion : toujours une page locale de ce site. */
function authLink(mode, slug) {
  const next = "formation.html?f=" + encodeURIComponent(slug);
  return "compte.html?" + (mode === "inscription" ? "mode=inscription&" : "") + "next=" + encodeURIComponent(next);
}

function sectionHead(eyebrow, title) {
  return el("div", { class: "section-head" }, el("p", { class: "eyebrow" }, eyebrow), el("h2", {}, title));
}
function section(white, ...children) {
  return el("section", { class: "section" + (white ? " section-white" : "") }, el("div", { class: "wrap" }, ...children));
}

/* ---------- Présentation publique ---------- */
function renderPresentation(f, p, user, slug) {
  const nodes = [];
  if (p) {
    nodes.push(section(false,
      sectionHead("Introduction", "Qu'est-ce que " + (p.titre === "Community Management" ? "le Community Management" : p.titre === "Marketing digital" ? "le marketing digital" : "la gestion d'une page Facebook") + " ?"),
      el("div", { class: "prose" }, p.introduction.map((t) => el("p", {}, t))),
      el("div", { class: "pres-cards" }, p.enjeux.map(([t, d]) => el("div", { class: "pres-card" }, el("h3", {}, t), el("p", {}, d))))));
    nodes.push(section(true,
      sectionHead("Pourquoi apprendre", "Les problèmes auxquels cette formation répond"),
      el("ul", { class: "dots pres-list" }, p.problemes.map((t) => el("li", {}, t)))));
    nodes.push(section(false,
      el("div", { class: "split pres-split" },
        el("div", {}, sectionHead("Compétences", "Ce que vous saurez faire"), el("ul", { class: "dots pres-list" }, p.competences.map((t) => el("li", {}, t)))),
        el("div", {}, sectionHead("Objectifs", "Dès le cours découverte, vous pourrez"), el("ul", { class: "dots pres-list" }, p.objectifs.map((t) => el("li", {}, t)))))));
    nodes.push(section(true,
      sectionHead("Programme", "Aperçu du programme"),
      el("ol", { class: "program" }, p.programme.map(([t, d]) => el("li", {}, el("h3", {}, t), el("p", {}, d))))));
    nodes.push(section(false,
      sectionHead("Exemple concret", p.exemple.titre),
      el("div", { class: "example" }, el("p", {}, p.exemple.texte)),
      el("div", { class: "pres-profiles" },
        el("h3", {}, "Pour qui ?"),
        el("ul", { class: "dots pres-list" }, p.profils.map((t) => el("li", {}, t))))));
  } else if (f && f.description && !/^à compléter$/i.test(f.description.trim())) {
    nodes.push(section(false, el("div", { class: "prose" }, el("p", {}, f.description))));
  }

  /* Appel à l'action final */
  if (user) nodes.push(section(true, sectionHead("Accès gratuit", "Commencez votre apprentissage"), el("div", { id: "freeCourse" })));

  const titre = p ? p.titre : (f ? f.titre : "cette formation");
  if (user) {
    nodes.push(el("section", { class: "cta-band" }, el("div", { class: "wrap" },
      el("h2", {}, "Prêt à commencer ?"),
      el("button", { class: "btn btn-red", type: "button", onclick: () => { $("#formules").hidden = false; $("#formules").scrollIntoView({ behavior: "smooth", block: "start" }); } }, "Voir les niveaux", icon("arrow")))));
  } else {
    nodes.push(el("section", { class: "cta-band" }, el("div", { class: "wrap" },
      el("h2", {}, "Envie d'aller plus loin en " + titre + " ?"),
      el("div", { class: "actions" },
        el("a", { class: "btn btn-red", href: authLink("inscription", slug) }, "Créer mon compte pour continuer", icon("arrow")),
        el("a", { class: "btn btn-ghost", href: authLink("connexion", slug) }, "J'ai déjà un compte")))));
  }
  $("#presentation").replaceChildren(...nodes);
}

function renderHeroActions(user, slug, p) {
  const box = $("#heroActions");
  if (!box) return;
  if (user) {
    box.replaceChildren();
    box.hidden = true;
    return;
  } else {
    box.replaceChildren(
      el("a", { class: "btn btn-red", href: authLink("inscription", slug) }, p ? p.cta : "Créer mon compte pour continuer", icon("arrow")),
      el("a", { class: "btn btn-ghost", href: authLink("connexion", slug) }, "Se connecter"));
  }
  box.hidden = false;
}

/* ---------- Niveaux (uniquement pour un membre connecté) ---------- */
async function renderLevels(f, user, slug) {
  const box = $("#levels");
  const [{ data: offres, error }, { data: acces }] = await Promise.all([
    sb.from("offres").select("id, niveau, prix_ariary, description").eq("formation_id", f.id),
    sb.from("acces").select("niveau").eq("user_id", user.id).eq("formation_id", f.id).maybeSingle(),
  ]);
  if (error) { box.replaceChildren(el("p", { class: "alert alert-error" }, errText(error))); return; }

  const byLevel = new Map((offres || []).filter((o) => NIVEAUX_PAYANTS.includes(o.niveau)).map((o) => [o.niveau, o]));
  const incomplete = NIVEAUX_PAYANTS.some((n) => !byLevel.has(n) || !(Number(byLevel.get(n).prix_ariary) > 0));
  const current = acces && NIVEAUX[acces.niveau] ? NIVEAUX[acces.niveau].rang : -1;

  /* Cours découverte : texte seulement, ouvert après authentification via le mécanisme d'accès gratuit. */
  const freeOffer = (offres || []).find((o) => o.niveau === "gratuit" && Number(o.prix_ariary) === 0);
  if (freeOffer) {
    const has = current >= NIVEAUX.gratuit.rang;
    const freeButton = has
      ? el("a", { class: "btn btn-line", href: "espace.html?cours=" + encodeURIComponent(slug) + "#formations" }, "Lire mon cours découverte", icon("arrow"))
      : el("button", { class: "btn btn-line", type: "button", onclick: async (e) => {
          const btn = e.currentTarget;
          btn.disabled = true;
          btn.textContent = "Ouverture du cours…";
          const { error: claimError } = await sb.rpc("obtenir_formation_gratuite", { p_offre_id: freeOffer.id });
          if (claimError) {
            btn.disabled = false;
            btn.textContent = "Accéder au cours découverte";
            showAlert($("#freeCourse"), "error", errText(claimError));
            return;
          }
          location.href = "espace.html?cours=" + encodeURIComponent(slug) + "#formations";
        } }, "Accéder au cours découverte", icon("arrow"));
    $("#freeCourse").replaceChildren(el("div", { class: "panel free-panel" },
      el("div", {},
        el("p", { class: "eyebrow" }, "Cours découverte"),
        el("h3", {}, "Commencez gratuitement"),
        el("p", {}, "Une introduction, une première leçon et un exercice pratique, à lire directement en ligne. Aucun fichier à télécharger.")),
      freeButton));
  }

  if (incomplete) {
    box.replaceChildren(el("p", { class: "alert alert-info" }, "Les niveaux de cette formation sont en cours de configuration. Revenez bientôt ou écrivez-nous depuis Mon espace."));
    return;
  }

  box.replaceChildren(...NIVEAUX_PAYANTS.map((niveau) => {
    const o = byLevel.get(niveau);
    const n = NIVEAUX[niveau];
    const already = current >= n.rang;
    const extra = niveau !== "premium" && o.description && o.description !== n.recoit ? o.description : null;
    return el("div", { class: "level" + (niveau === "premium" ? " level-best" : "") },
      el("p", { class: "eyebrow" }, niveau === "premium" ? "Le plus complet" : "Niveau"),
      el("h3", {}, n.label),
      el("p", { class: "price" }, fmtAr(o.prix_ariary)),
      el("ul", { class: "dots" },
        el("li", {}, n.recoit),
        extra ? el("li", {}, extra) : null,
        el("li", {}, "Accès après validation du paiement")),
      already
        ? el("a", { class: "btn btn-line", href: "espace.html#formations" }, "Déjà inclus · Ouvrir Mon espace")
        : el("a", { class: "btn btn-red", href: "commande.html?o=" + encodeURIComponent(o.id) }, "Choisir " + n.label, icon("arrow")));
  }));
}

function notFound() {
  document.title = "Formation introuvable — PARATA";
  $("#fTitle").textContent = "Formation introuvable";
  $("#fDesc").textContent = "Cette formation n'existe pas ou n'est plus disponible.";
  $("#presentation").replaceChildren(section(false,
    el("p", { class: "empty" }, el("a", { class: "btn btn-red", href: "index.html#formations" }, "Voir toutes les formations", icon("arrow")))));
}

(async () => {
  const slug = param("f") || "";
  if (!SLUG_OK.test(slug)) { notFound(); return; }
  const p = PRESENTATIONS[slug] || null;

  let user = null;
  try { user = await currentUser(); } catch (e) { user = null; }

  const { data: f, error } = await sb.from("formations").select("id, slug, titre, description").eq("slug", slug).eq("actif", true).maybeSingle();

  if (error && !p) {
    $("#fTitle").textContent = "Formation";
    $("#presentation").replaceChildren(section(false, el("p", { class: "alert alert-error" }, errText(error))));
    return;
  }
  if (!error && !f) { notFound(); return; }

  const titre = (f && f.titre) || p.titre;
  document.title = titre + " — PARATA";
  $("#fTitle").textContent = titre;
  $("#fDesc").textContent = p ? p.accroche : (f.description && !/^à compléter$/i.test(f.description.trim()) ? f.description : "");
  renderHeroActions(user, slug, p);
  renderPresentation(f, p, user, slug);

  if (error) {
    /* Présentation disponible malgré un problème réseau : on prévient sans bloquer la lecture. */
    $("#presentation").prepend(section(false, el("p", { class: "alert alert-info" }, errText(error))));
    return;
  }

  if (user) {
    try {
      await renderLevels(f, user, slug);
    } catch (e) {
      console.error("Erreur affichage des niveaux :", e);
      const levels = $("#levels");
      if (levels) levels.replaceChildren(el("p", { class: "alert alert-error" }, "Impossible de charger les accès pour le moment. Vérifiez votre connexion puis actualisez la page."));
      const free = $("#freeCourse");
      if (free && !free.childElementCount) free.replaceChildren(el("p", { class: "alert alert-info" }, "Le cours découverte n'a pas pu être chargé. Actualisez la page pour réessayer."));
    }
    if (location.hash === "#formules") { $("#formules").hidden = false; $("#formules").scrollIntoView({ block: "start" }); }
  }
})();
