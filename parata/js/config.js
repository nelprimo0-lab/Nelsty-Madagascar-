/* ============================================================
   PARATA — config.js : LE SEUL FICHIER À MODIFIER À LA MAIN
   ============================================================ */

/* Numéros de paiement affichés au moment de la commande.
   Laissez numero vide ("") pour masquer un opérateur. */
const PAIEMENT = {
  mvola:        { label: "MVola",        numero: "034 19 568 85", titulaire: "Samy RANDRIANTIANA Léonnel" },
  orange_money: { label: "Orange Money", numero: "032 02 510 83", titulaire: "Samy RANDRIANTIANA Léonnel" },
  airtel_money: { label: "Airtel Money", numero: "", titulaire: "" },
};

/* Photo affichée sur la carte d'une formation tant qu'aucune photo
   n'a été ajoutée depuis l'administration (clé = slug de la formation). */
const IMAGES_FORMATIONS = {
  "marketing-digital": "assets/img/marketing.jpg",
  "gestion-page-facebook": "assets/img/vente.jpg",
  "community-management": "assets/img/gestion.jpg",
};

/* Contact affiché en bas de page. Laissez "" pour masquer. */
const CONTACT = {
  whatsapp: "",   // chiffres seulement, ex. "261341234567"
  email: "",
  facebook: "",   // lien complet https://...
};

/* Connexion Supabase (clé publique uniquement : JAMAIS la clé secrète ici). */
const SUPABASE_URL = "https://uizljulnkszednzxvxjm.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_bjRKtmAqoBG2OgTGIgB3KA_iW0XMnrO";
