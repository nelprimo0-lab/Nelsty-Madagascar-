/* ============================================================
   PARATA — config.js : LE SEUL FICHIER À MODIFIER À LA MAIN
   ============================================================ */

/* Numéros de paiement affichés au moment de la commande.
   Laissez numero vide ("") pour masquer un opérateur. */
const PAIEMENT = {
  mvola:        { label: "MVola",        numero: "", titulaire: "" },
  orange_money: { label: "Orange Money", numero: "", titulaire: "" },
  airtel_money: { label: "Airtel Money", numero: "", titulaire: "" },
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
