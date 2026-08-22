/* ==========================================================================
   NELSTY MADAGASCAR — script.js
   JavaScript vanilla, sans dépendance. Toutes les infos rapides à modifier
   sont regroupées en haut de ce fichier, sous "MODIFIER ICI".
   ========================================================================== */

/* ============================================================
   MODIFIER ICI : informations de contact utilisées par le formulaire
   ============================================================ */
const SITE_CONFIG = {
  contactEmail: "contact@nelsty-madagascar.example", // MODIFIER ICI : votre email
  // Pour un envoi automatique sans ouvrir la messagerie, créez un compte gratuit sur
  // https://formspree.io ou https://web3forms.com, puis remplacez la fonction
  // handleContactSubmit ci-dessous par un fetch() vers l'URL fournie par le service.
};

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMobileMenu();
  initNavbarScroll();
  initActiveNavLink();
  initFilters("writingsFilter", "writingsGrid", ".book-card");
  initFilters("galleryFilter", "galleryGrid", ".gallery-item");
  initReveal();
  initContactForm();
});

/* ==================================================================
   1. MODE CLAIR / SOMBRE — préférence sauvegardée en localStorage
   ================================================================== */
function initTheme() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("themeToggle");
  const STORAGE_KEY = "nelsty-theme";

  const saved = localStorage.getItem(STORAGE_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initial = saved || (prefersDark ? "dark" : "light");
  root.setAttribute("data-theme", initial);

  toggleBtn.addEventListener("click", () => {
    const current = root.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem(STORAGE_KEY, next);
  });
}

/* ==================================================================
   2. MENU MOBILE (hamburger)
   ================================================================== */
function initMobileMenu() {
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");

  hamburger.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    hamburger.classList.toggle("open", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  });

  // Ferme le menu quand on clique sur un lien
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });
}

/* ==================================================================
   3. NAVBAR — ombre légère au scroll
   ================================================================== */
function initNavbarScroll() {
  const navbar = document.getElementById("navbar");
  const onScroll = () => {
    if (window.scrollY > 12) {
      navbar.style.boxShadow = "0 1px 0 var(--border)";
    } else {
      navbar.style.boxShadow = "none";
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ==================================================================
   4. LIEN DE NAVIGATION ACTIF SELON LA SECTION VISIBLE
   ================================================================== */
function initActiveNavLink() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ==================================================================
   5. FILTRES (utilisé pour "Mes écrits" et "Galerie")
   ================================================================== */
function initFilters(filterBarId, gridId, itemSelector) {
  const bar = document.getElementById(filterBarId);
  const grid = document.getElementById(gridId);
  if (!bar || !grid) return;

  const buttons = bar.querySelectorAll(".filter-btn");
  const items = grid.querySelectorAll(itemSelector);

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.getAttribute("data-filter");
      items.forEach((item) => {
        const category = item.getAttribute("data-category");
        const show = filter === "all" || category === filter;
        item.style.display = show ? "" : "none";
      });
    });
  });
}

/* ==================================================================
   6. ANIMATIONS D'APPARITION AU SCROLL
   ================================================================== */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((item) => observer.observe(item));
}

/* ==================================================================
   7. FORMULAIRE DE CONTACT — solution 100% gratuite via mailto:
   ================================================================== */
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();

    const body = `Nom : ${name}\nEmail : ${email}\n\n${message}`;
    const mailtoUrl =
      `mailto:${SITE_CONFIG.contactEmail}` +
      `?subject=${encodeURIComponent(`[Nelsty Madagascar] ${subject}`)}` +
      `&body=${encodeURIComponent(body)}`;

    // Ouvre le logiciel de messagerie de l'utilisateur avec le message pré-rempli.
    window.location.href = mailtoUrl;

    /* Pour connecter un service gratuit de formulaire (envoi sans ouvrir la messagerie) :
       1. Créez un compte gratuit sur https://formspree.io ou https://web3forms.com
       2. Remplacez le code ci-dessus par un appel fetch(), par exemple :

       fetch("https://formspree.io/f/VOTRE_ID", {
         method: "POST",
         headers: { "Accept": "application/json" },
         body: new FormData(form)
       }).then(() => { form.reset(); alert("Message envoyé !"); });
    */
  });
}
