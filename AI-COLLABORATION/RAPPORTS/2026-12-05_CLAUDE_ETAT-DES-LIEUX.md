# État des lieux technique — PARATA.mg

- **Auteur :** Claude
- **Date :** 2026-12-05
- **Branche examinée :** `ai-collaboration-setup` (commit `3fef7c7`)
- **Branche de ce rapport :** `claude/etat-des-lieux` (documentation uniquement)
- **Nature de l'intervention :** lecture seule. Aucun fichier applicatif modifié, aucune donnée Supabase lue ou modifiée, aucun déploiement.

Légende : `CONFIRMÉ` = vérifié dans le code ou la base · `DÉDUIT` = fortement probable, non vérifié · `PROPOSÉ` = recommandation à valider.

---

## 1. Ce que j'ai examiné

| Élément | Détail |
|---|---|
| Règles de collaboration | `AI-COLLABORATION/README.md`, `HANDOFF_TEMPLATE.md`, `CURRENT_STATUS.md`, `CATALOGUE-PARATA/*` |
| Code PARATA | tout le dossier `Parata/` : 8 pages HTML, 12 fichiers JS (~1 070 lignes), `parata.css`, `build.py`, gabarits, `_headers`, `netlify.toml` |
| Site racine Nelsty | `index.html`, `login.html`, `auth.js`, `supabase client.js` (survol) |
| Branches | `main`, `parata-nouveau`, `ai-collaboration-setup` (comparées) |
| Supabase « Nelsty Project » | **structure seulement** : liste des tables, règles RLS, fonctions, déclencheurs, buckets, droits par colonne, conseillers sécurité/performance de Supabase. Aucune ligne de données lue, aucune écriture. |
| Vérification de build | `build.py` relancé dans un dossier temporaire : les 8 pages générées sont identiques aux pages présentes dans le dépôt. `CONFIRMÉ` |

---

## 2. Architecture

```
Navigateur (HTML/CSS/JS sans framework)
   │  SDK Supabase 2.120.0 (copie locale, pas de CDN)
   ▼
Supabase « Nelsty Project » (uizljulnkszednzxvxjm)
   ├─ Auth (email + mot de passe, confirmation par email, reset)
   ├─ Postgres : 9 tables, toutes avec RLS activé
   ├─ Fonctions : is_admin, obtenir_formation_gratuite, marquer_messages_lus, niveau_rang
   ├─ Déclencheurs : création de profil, ouverture d'accès à la validation, anti-spam messages
   └─ Storage : preuves (privé), formations (privé), publications (public), reels (public)
Hébergement prévu : Netlify (dossier Parata/, en-têtes de sécurité dans _headers)
```

- **Pages :** accueil, formation, commande, compte (connexion/inscription/mot de passe), espace élève, admin, actualités, article.
- **Génération :** `python3 build.py` assemble `_head.tpl` + `_src/*.body` + `_foot.tpl`. Il faut relancer le build après toute modification d'un `.body`.
- **Configuration :** `Parata/js/config.js` (numéros de paiement, contacts, URL et clé **publique** Supabase — normal et sans danger).
- **Branches :** `ai-collaboration-setup` = `parata-nouveau` + le dossier `AI-COLLABORATION/`. `main` **ne contient pas** le dossier `Parata/`. `CONFIRMÉ`

## 3. Fonctionnalités existantes `CONFIRMÉ`

| Domaine | Fonctionnement |
|---|---|
| Catalogue | Formations actives + offres par niveau (Basic / Accélérer / Premium), prix en Ariary, photo |
| Commande payante | Paiement mobile money hors site (MVola, Orange Money, Airtel) → l'élève envoie capture + référence → commande « en attente » |
| Validation | L'admin valide → un déclencheur ouvre automatiquement l'accès au bon niveau (et ne rétrograde jamais) |
| Offre gratuite | Si prix = 0, accès immédiat via la fonction `obtenir_formation_gratuite` |
| Espace élève | Formations, téléchargements par lien signé (2 min), suivi des commandes, messagerie avec l'admin, profil, témoignage |
| Administration | Commandes + captures, messagerie, édition des formations/prix/photos/fichiers, publications (actualités), modération des témoignages |
| Contenu public | Actualités, témoignages publiés |
| Confort | Thème clair/sombre, menu mobile, accessibilité de base (lien d'évitement, aria) |

Base actuelle : 18 profils, 4 formations, 12 offres, 12 fichiers, 10 commandes, 10 accès, 3 messages, 0 publication, 0 témoignage.

## 4. Points forts

- **Sécurité côté base solide** : RLS partout ; un élève ne peut créer qu'une commande « en attente » pour lui-même ; seule l'admin peut valider ; les droits par colonne empêchent un élève de se donner le rôle admin (il ne peut modifier que `nom` et `telephone`). `CONFIRMÉ`
- **Fichiers de cours protégés** : bucket privé + vérification du niveau d'accès dans la règle Storage. `CONFIRMÉ`
- **Front prudent** : aucun texte venant de la base n'est injecté en HTML (`textContent` partout), filtrage des liens (`safeUrl`), redirection après connexion limitée aux pages du site, Content-Security-Policy stricte, en-têtes Netlify (HSTS, X-Frame-Options, etc.).
- Code court, lisible et commenté en français : facile à reprendre par les deux IA.

## 5. Problèmes et risques identifiés

### Priorité haute
| # | Problème | Effet | Statut |
|---|---|---|---|
| H1 | **Pas de version en production claire** : `main` n'a pas PARATA ; le README dit de publier `parata/` (minuscule) alors que le dossier s'appelle `Parata/`. Netlify est sensible à la casse. | Risque de déploiement raté ou de site non à jour | `CONFIRMÉ` (dépôt) / `DÉDUIT` (Netlify non vérifié) |
| H2 | **Buckets sans limite de taille ni type** (`preuves`, `formations`, `publications`). Les 5 Mo / JPG-PNG-WebP ne sont contrôlés que dans le navigateur. | Un utilisateur connecté peut déposer de gros fichiers ou n'importe quel type dans son dossier `preuves/` → coûts de stockage, abus | `CONFIRMÉ` |
| H3 | **Protection contre les mots de passe divulgués désactivée** (Supabase Auth). | Comptes avec mots de passe déjà piratés acceptés | `CONFIRMÉ` (conseiller Supabase) |
| H4 | **Le prix payé n'est pas enregistré dans la commande** : l'admin voit le prix *actuel* de l'offre. | Si un prix change, l'historique et la vérification des paiements deviennent faux | `CONFIRMÉ` |

### Priorité moyenne
| # | Problème | Statut |
|---|---|---|
| M1 | 7 fonctions `SECURITY DEFINER` appelables par l'API publique. Pour la plupart sans danger réel (fonctions de déclencheur, ou vérifient `auth.uid()`), mais à fermer par principe (`REVOKE EXECUTE` sur celles qui ne doivent pas être appelées). | `CONFIRMÉ` |
| M2 | `niveau_rang` sans `search_path` fixé (avertissement Supabase). | `CONFIRMÉ` |
| M3 | **Écart avec le catalogue pédagogique** : le catalogue exige 4 formules (Gratuit, Basic, Accéléré, Premium) ; le code et la base n'en connaissent que 3 niveaux (le gratuit = prix 0 sur un niveau). Un niveau inconnu ferait planter l'affichage (`NIVEAUX[x].label`). Libellé « Accélérer » au lieu de « Accéléré ». | `CONFIRMÉ` |
| M4 | Aucune notification quand une commande ou un message arrive : l'admin doit ouvrir la page. | `CONFIRMÉ` |
| M5 | Une commande peut référencer n'importe quel `preuve_path` et remplir `validated_at` à la création (pas d'impact sur l'accès, mais données incohérentes possibles). | `CONFIRMÉ` |
| M6 | Pas de tests automatiques ni de vérification avant publication. | `CONFIRMÉ` |

### Priorité basse / performance
- Index manquants sur 8 clés étrangères ; règles RLS qui recalculent `auth.uid()` à chaque ligne ; règles « admin » en double sur la lecture. Sans effet visible à 18 utilisateurs, à corriger avant la croissance. `CONFIRMÉ`
- L'admin charge tous les profils et tous les messages sans pagination. `CONFIRMÉ`
- Contacts (WhatsApp, email, Facebook) vides dans `config.js` → pied de page presque vide. `CONFIRMÉ`
- Dépôt lourd (~111 Mo) à cause des vidéos `reels/*.mp4` versionnées dans Git. `CONFIRMÉ`

### Site racine Nelsty (hors PARATA, pour information)
- `login.html` charge `supabase-client.js` mais le fichier s'appelle `supabase client.js` (avec espace) ; l'URL Supabase qu'il contient (`NELSTY-MADAGASCAR.supabase.co`) n'est pas celle du projet. `index.html` charge `script.js` alors que le fichier est `Script.js`. → connexion admin et scripts du site racine probablement cassés en ligne. `CONFIRMÉ` (fichiers) / `DÉDUIT` (comportement en ligne)

## 6. Améliorations prioritaires proposées `PROPOSÉ`

| Ordre | Action | Type | Validation nécessaire |
|---|---|---|---|
| 1 | Clarifier la cible de déploiement (quelle branche, quel site Netlify, quel dossier) et corriger le README | Doc | Propriétaire |
| 2 | Limites des buckets (taille + types MIME) | Supabase (config) | **Oui — production** |
| 3 | Activer la protection mots de passe divulgués | Supabase Auth | **Oui** (peut dépendre du forfait Supabase) |
| 4 | Enregistrer `prix_ariary` et `niveau` dans `commandes` au moment de la commande (déclencheur) | Migration | **Oui — schéma** |
| 5 | Fermer les fonctions RPC inutiles + `search_path` de `niveau_rang` | Migration | **Oui — schéma** |
| 6 | Aligner le modèle sur les 4 formules du catalogue (ajouter « gratuit » comme niveau, corriger « Accéléré ») | Code + migration | Oui — décision produit |
| 7 | Notification admin (email) à chaque nouvelle commande | Edge Function / webhook | Oui |
| 8 | Index + optimisation RLS | Migration | Oui |
| 9 | Refonte visuelle style « Université Références » (déjà demandée) | Code front | Oui — maquette d'abord |
| 10 | Sortir les vidéos du dépôt Git (Supabase Storage `reels` existe déjà) | Dépôt | Oui (aucune suppression sans accord) |

Toutes les migrations proposées seraient d'abord testées sur une **branche Supabase** (copie), jamais directement en production.

## 7. Accès de Claude `CONFIRMÉ`

- **GitHub — lecture :** oui, clone de la branche `ai-collaboration-setup` réussi.
- **GitHub — écriture :** oui, sur des branches dédiées (ce rapport est poussé sur `claude/etat-des-lieux`). Je ne peux pas ouvrir de Pull Request automatiquement depuis cet environnement : le propriétaire ou ChatGPT l'ouvre depuis GitHub.
- **Supabase :** connecteur disponible. Utilisé ici uniquement en lecture de structure. Toute écriture nécessite l'accord explicite du propriétaire.
- **Netlify, Google Drive :** connecteurs présents, non utilisés pour cette mission.
- **ChatGPT :** aucun canal direct. La coordination passe par ce dossier et par les messages que le propriétaire transmet.

## 8. Questions ouvertes pour le propriétaire

1. Quelle est l'adresse en ligne actuelle de PARATA et quel site Netlify la sert ?
2. La branche de référence pour PARATA est-elle `parata-nouveau` ? Faut-il un jour fusionner dans `main` ?
3. Valides-tu le passage à 4 formules (Gratuit / Basic / Accéléré / Premium) dans la base ?
4. Par quels moyens veux-tu être prévenu d'une nouvelle commande (email, WhatsApp) ?
