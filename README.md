# Nelsty Madagascar

Site officiel de Léonnel Randriantiana (Nel) : formations numériques avec PARATA, écriture et projets communautaires.

## Modifier vos coordonnées
Ouvrez `script.js` et remplissez `SITE_CONFIG` en haut du fichier (WhatsApp, email, réseaux sociaux).
Une ligne laissée vide (`""`) n'apparaît pas sur le site.

## Fichiers
- `index.html`, `style.css`, `script.js`, `theme-init.js` : le site public
- `login.html`, `login.js`, `admin.html`, `admin.js`, `auth.js`, `admin.css` : l'espace administrateur (Supabase)
- `supabase-client.js` : connexion à Supabase (clé publique uniquement)
- `assets/fonts`, `assets/vendor` : polices et bibliothèque Supabase hébergées sur le site
- `_headers` : en-têtes de sécurité (Netlify / Cloudflare Pages)

Attention : les noms de fichiers sont sensibles aux majuscules sur internet (`style.css` ≠ `Style.css`).
