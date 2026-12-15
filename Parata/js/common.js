/* ============================================================
   PARATA — common.js : client Supabase, en-tête, pied de page, outils.
   Tout le texte venant de la base est inséré avec textContent (jamais innerHTML).
   ============================================================ */
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

const NIVEAUX = {
  gratuit:  { label: "Gratuit",   rang: 0, recoit: "Une introduction, une leçon textuelle et un exercice pratique" },
  basic:    { label: "Basic",     rang: 1, recoit: "Le support Basic en PDF" },
  accelere: { label: "Accéléré", rang: 2, recoit: "Les supports Basic et Accéléré" },
  premium:  { label: "Premium",   rang: 3, recoit: "Tous les supports de formation. Sans accompagnement individuel." },
};
const STATUTS = { en_attente: "En attente de validation", valide: "Validée", refuse: "Refusée" };

/* ---------- Petits outils ---------- */
const $ = (sel, root = document) => root.querySelector(sel);

/* Crée un élément en toute sécurité : el("p", {class:"x"}, "texte", autreElement) */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") node.className = v;
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
    else if (k === "href" || k === "src") node.setAttribute(k, safeUrl(v));
    else node.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    node.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

/* N'accepte que des liens internes, https, mailto et tel. */
function safeUrl(u) {
  const s = String(u || "").trim();
  if (/^(https:\/\/|mailto:|tel:|#|\.?\/?[\w-]+\.html)/i.test(s) && !/^javascript:/i.test(s)) return s;
  if (/^[\w-]+\.html(\?[\w=&%.-]*)?(#[\w-]*)?$/.test(s)) return s;
  if (/^assets\/[\w\/.-]+\.(jpg|jpeg|png|webp)$/i.test(s)) return s;
  if (/^blob:/.test(s) || /^data:image\//.test(s)) return s;
  return "#";
}

const ICONS = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};
function icon(name) {
  const span = document.createElement("span");
  span.innerHTML = ICONS[name]; // constante interne, jamais de donnée externe
  return span.firstChild;
}

const fmtAr = (n) => new Intl.NumberFormat("fr-FR").format(n || 0).replace(/ | /g, " ") + " Ar";
const fmtDate = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const fmtDateTime = (d) => new Date(d).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const param = (k) => new URLSearchParams(location.search).get(k);

function showAlert(box, type, text) {
  if (!box) return;
  box.className = "alert alert-" + type;
  box.textContent = text;
  box.hidden = false;
}

/* Traduit les erreurs Supabase en phrases claires. */
function errText(err) {
  const m = String((err && err.message) || err || "");
  if (/Invalid login credentials/i.test(m)) return "Email ou mot de passe incorrect.";
  if (/Email not confirmed/i.test(m)) return "Confirme d'abord ton email : ouvre le lien reçu dans ta boîte mail.";
  if (/already registered|already been registered/i.test(m)) return "Un compte existe déjà avec cet email. Connecte-toi.";
  if (/Password should be|password.*(short|weak|characters)/i.test(m)) return "Mot de passe trop faible : au moins 8 caractères, avec lettres et chiffres.";
  if (/pwned|leaked|compromised/i.test(m)) return "Ce mot de passe est connu des pirates. Choisis-en un autre.";
  if (/rate limit|too many/i.test(m)) return "Trop d'essais. Patiente quelques minutes puis réessaie.";
  if (/Trop de messages/i.test(m)) return "Trop de messages envoyés. Réessaie dans une heure.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "Connexion internet impossible. Vérifie ton réseau et réessaie.";
  return "Une erreur est survenue. Réessaie dans un instant.";
}

/* ---------- Session ---------- */
async function currentUser() {
  const { data } = await sb.auth.getSession();
  return data.session ? data.session.user : null;
}
async function amIAdmin() {
  const { data, error } = await sb.rpc("is_admin");
  return !error && data === true;
}
/* Redirige vers la connexion si besoin, puis revient ici. */
async function requireUser() {
  const user = await currentUser();
  if (!user) {
    location.replace("compte.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search));
    return null;
  }
  return user;
}

/* ---------- En-tête & pied de page ---------- */
const BRAND_MARK = '<svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="6" fill="#17204A"/><circle cx="24" cy="22" r="13" fill="none" stroke="#fff" stroke-width="2.5"/><text x="24" y="28.5" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="17" fill="#fff">P</text><rect x="11" y="39" width="26" height="3.5" fill="#E1262D"/></svg>';

/* Ajoute la flèche aux boutons marqués data-arrow. */
function addArrows(root = document) {
  root.querySelectorAll("[data-arrow]").forEach((n) => { if (!n.querySelector("svg")) n.appendChild(icon("arrow")); });
}

/* Onglets simples : boutons [data-tab] et panneaux [data-panel]. */
function initTabs(tabsEl, onShow) {
  const buttons = [...tabsEl.querySelectorAll("[data-tab]")];
  const show = (name) => {
    buttons.forEach((b) => {
      b.setAttribute("aria-selected", String(b.dataset.tab === name));
      if (b.dataset.tab === name) b.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
    document.querySelectorAll("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== name; });
    if (onShow) onShow(name);
  };
  buttons.forEach((b) => b.addEventListener("click", () => { show(b.dataset.tab); history.replaceState(null, "", "#" + b.dataset.tab); }));
  const start = location.hash.slice(1);
  show(buttons.some((b) => b.dataset.tab === start) ? start : buttons[0].dataset.tab);
}

function renderChrome(active) {
  addArrows();
  const top = $("#top");
  if (top) {
    top.className = "top";
    const brand = el("a", { href: "/index.html", class: "brand", "aria-label": "PARATA, accueil" },
      el("span", {}, el("span", { class: "brand-name" }, "PARATA"), el("span", { class: "brand-sub" }, "Formations en ligne")));
    brand.insertAdjacentHTML("afterbegin", BRAND_MARK);

    const link = (href, txt, key) => el("a", { href, "aria-current": active === key ? "page" : null }, txt);
    const nav = el("nav", { class: "nav", id: "nav", "aria-label": "Navigation principale" },
      link("/index.html", "Accueil", "accueil"),
      link("/univers.html#business", "Business", "business"),
      link("/career.html", "Career", "career"),
      link("/index.html#formations", "Learning", "learning"),
      link("/univers.html#market", "Market", "market"),
      link("/community.html", "Community", "community"),
      link("/univers.html#services", "Services", "services"),
      link("/univers.html#innovation", "Innovation", "innovation"),
      link("/compte.html", "Mon compte", "compte"),
      el("a", { href: "/admin.html", id: "navAdmin", hidden: true, "aria-current": active === "admin" ? "page" : null }, "Admin"));

    const themeBtn = el("button", { class: "icon-btn", type: "button", "aria-label": "Changer le thème clair ou sombre" });
    themeBtn.innerHTML = '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("parata-theme", next); } catch (e) {}
    });

    const menuBtn = el("button", { class: "icon-btn menu-btn", type: "button", "aria-label": "Ouvrir le menu", "aria-expanded": "false", "aria-controls": "nav" });
    menuBtn.innerHTML = '<svg class="i-burger" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="i-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    const setMenu = (open) => {
      document.body.classList.toggle("menu-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    };
    menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

    top.replaceChildren(el("div", { class: "wrap" }, brand, nav, el("div", { class: "tools" }, themeBtn, menuBtn)));

    currentUser().then(async (u) => {
      if (!u) return;
      if (await amIAdmin()) $("#navAdmin").hidden = false;
    }).catch(() => {});
  }

  const foot = $("#contact");
  if (foot) {
    const contacts = [];
    const wa = (CONTACT.whatsapp || "").replace(/\D/g, "");
    if (wa) contacts.push(el("li", {}, el("a", { href: "https://wa.me/" + wa, target: "_blank", rel: "noopener noreferrer" }, "WhatsApp : +" + wa)));
    if (CONTACT.email) contacts.push(el("li", {}, el("a", { href: "mailto:" + CONTACT.email }, CONTACT.email)));
    if (CONTACT.facebook) contacts.push(el("li", {}, el("a", { href: CONTACT.facebook, target: "_blank", rel: "noopener noreferrer" }, "Page Facebook")));
    contacts.push(el("li", {}, el("a", { href: "espace.html#messages" }, "Écrire depuis Mon espace")));

    foot.className = "foot";
    foot.replaceChildren(
      el("div", { class: "wrap" },
        el("div", {},
          el("span", { class: "brand-name" }, "PARATA"),
          el("p", {}, "Des formations pratiques pour apprendre un métier du numérique et en vivre, à Madagascar. Une initiative de Nelsty Madagascar.")),
        el("div", {}, el("h2", {}, "Formations"),
          el("ul", {}, el("li", {}, el("a", { href: "index.html#formations" }, "Toutes les formations")),
            el("li", {}, el("a", { href: "index.html#etapes" }, "Comment ça marche")),
            el("li", {}, el("a", { href: "actualites.html" }, "Actualités")))),
        el("div", {}, el("h2", {}, "Contact"), el("ul", {}, contacts))),
      el("div", { class: "foot-bottom" }, el("div", { class: "wrap" }, "© " + new Date().getFullYear() + " PARATA · Nelsty Madagascar")));
  }
}
