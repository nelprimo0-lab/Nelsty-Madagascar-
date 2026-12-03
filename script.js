/* ==========================================================================
   NELSTY MADAGASCAR — script.js
   ========================================================================== */

/* ============================================================
   MODIFIER ICI : vos coordonnées.
   Laissez "" pour masquer une ligne. Les liens vides n'apparaissent pas.
   whatsapp : numéro au format international, chiffres seulement (ex. "261341234567")
   ============================================================ */
const SITE_CONFIG = {
  whatsapp: "",
  email: "",
  facebook: "",
  instagram: "",
  tiktok: "",
  youtube: "",
  linkedin: "",
};

document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMenu();
  initHeader();
  initActiveLink();
  initNel();
  initContact();
  const y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
});

/* ---------- Thème clair / sombre ---------- */
function initTheme() {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("nelsty-theme", next); } catch (e) { /* stockage indisponible */ }
  });
}

/* ---------- Menu mobile ---------- */
function initMenu() {
  const btn = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");
  if (!btn || !nav) return;
  const setOpen = (open) => {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  };
  btn.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
}

/* ---------- Bordure de l'en-tête au défilement ---------- */
function initHeader() {
  const top = document.getElementById("top");
  if (!top) return;
  const onScroll = () => top.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ---------- Lien actif selon la section visible ---------- */
function initActiveLink() {
  const links = document.querySelectorAll(".nav a");
  const sections = document.querySelectorAll("main section[id]");
  if (!("IntersectionObserver" in window)) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = "#" + entry.target.id;
      links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => obs.observe(s));
}

/* ---------- Ouverture du N.E.L. au chargement ---------- */
function initNel() {
  const nel = document.getElementById("nel");
  if (!nel) return;
  requestAnimationFrame(() => setTimeout(() => nel.classList.add("shown"), 250));
}

/* ---------- Contact : liens + formulaire ---------- */
function initContact() {
  const list = document.getElementById("contactLinks");
  const form = document.getElementById("contactForm");
  const note = document.getElementById("cfNote");
  const msg = document.getElementById("cfMsg");
  const c = SITE_CONFIG;
  const digits = (c.whatsapp || "").replace(/\D/g, "");

  const entries = [
    digits && { label: "WhatsApp", detail: "+" + digits, href: "https://wa.me/" + digits },
    c.email && { label: "Email", detail: c.email, href: "mailto:" + c.email },
    c.facebook && { label: "Facebook", detail: "Page", href: c.facebook },
    c.instagram && { label: "Instagram", detail: "Profil", href: c.instagram },
    c.tiktok && { label: "TikTok", detail: "Vidéos", href: c.tiktok },
    c.youtube && { label: "YouTube", detail: "Chaîne", href: c.youtube },
    c.linkedin && { label: "LinkedIn", detail: "Profil", href: c.linkedin },
    { label: "PARATA", detail: "Formations en ligne", href: "https://parata1.netlify.app" },
  ].filter(Boolean);

  if (list) {
    entries.forEach((e) => {
      if (!/^(https:\/\/|mailto:)/.test(e.href)) return; // n'accepte que des liens sûrs
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = e.href;
      if (e.href.startsWith("https://")) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      a.textContent = e.label;
      const small = document.createElement("small");
      small.textContent = e.detail;
      a.appendChild(small);
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  if (!form) return;
  const channel = digits ? "whatsapp" : (c.email ? "email" : null);
  if (note) {
    note.textContent = channel === "whatsapp"
      ? "Le message s'ouvre dans WhatsApp, prêt à être envoyé."
      : channel === "email"
        ? "Le message s'ouvre dans votre messagerie, prêt à être envoyé."
        : "";
  }
  if (!channel) form.hidden = true;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (form.website.value) return; // robot détecté
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const name = form.name.value.trim().slice(0, 80);
    const subject = form.subject.value.trim().slice(0, 120);
    const message = form.message.value.trim().slice(0, 2000);
    const text = `Bonjour, je suis ${name}.\nSujet : ${subject}\n\n${message}`;
    const url = channel === "whatsapp"
      ? "https://wa.me/" + digits + "?text=" + encodeURIComponent(text)
      : "mailto:" + c.email + "?subject=" + encodeURIComponent("[Nelsty Madagascar] " + subject) + "&body=" + encodeURIComponent(text);
    if (channel === "whatsapp") window.open(url, "_blank", "noopener");
    else window.location.href = url;
    if (msg) { msg.textContent = "Message préparé. Il ne reste qu'à l'envoyer."; msg.hidden = false; }
  });
}
