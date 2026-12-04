# PARATA — formations en ligne

Nouvelle version du site PARATA, branchée sur le projet Supabase « Nelsty Project » (tables, règles de sécurité et stockage inchangés).

## À remplir avant la mise en ligne
`js/config.js` : numéros MVola / Orange Money / Airtel Money (et titulaire), contacts WhatsApp / email / Facebook.

## Photos
- Photos du site : `assets/img/` (hero.jpg = accueil, groupe.jpg = bandeau final, les autres = cartes de formation).
- Photos des formations : Administration → Formations → « Photo de la formation ».

## Pages
index (accueil) · formation · commande · compte (connexion / inscription / mot de passe) · espace (élève) · admin · actualites · article

## Mise en ligne sur Netlify
Publier le dossier `parata/` (glisser-déposer dans Netlify, ou relier le dépôt GitHub avec « Base directory » = `parata`).

## Modifier une page
Les pages HTML sont assemblées par `python3 build.py` à partir de `_head.tpl`, `_foot.tpl` et `_src/*.body`.
