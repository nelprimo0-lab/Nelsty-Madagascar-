# RAPPORT CLAUDE — Parcours de conviction et préparation de la mise en ligne

**Date :** 05/12/2026 · **Branche :** `feature/formule-gratuite-parata` · **Mission :** `CLAUDE_MISSION_PARCOURS_CONVICTION_ET_MISE_EN_LIGNE.md`
**Statut :** `DONE` sur la branche · `BLOCKED` pour la production (confirmation du propriétaire requise)

## 1. Parcours final
1. **Accueil public :** les 3 formations actives sont affichées avec un résumé, 3 compétences et le bouton « Découvrir la formation ». Aucune requête n'est faite sur les offres, aucun prix, aucun nom de formule. Le texte d'accueil et les étapes « Comment ça marche » ont été réécrits sans formule ni « accompagnement ». La méta-description ne mentionne plus le paiement.
2. **Page de présentation publique** (`formation.html?f=<slug>`), consultable sans compte. Elle contient l'introduction, les enjeux, les problèmes traités, les compétences, les objectifs, l'aperçu du programme, un exemple concret local, le public visé et un CTA spécifique : « Je veux apprendre le marketing digital », « Je veux apprendre à gérer une page Facebook », « Je veux devenir Community Manager ». Le contenu est tiré fidèlement de `Parata/contenus-gratuits/*.md`, sans promesse de certification, d'emploi ou de revenu.
3. **CTA :** `compte.html?mode=inscription&next=formation.html?f=<slug>#formules`, plus un lien « Se connecter » avec le même retour.
4. **Retour après authentification :** il se fait vers la formation consultée dans tous les cas : connexion, inscription avec session immédiate, et clic sur le lien de confirmation email. `emailRedirectTo` vaut `compte.html?next=<destination>`.
5. **Après connexion :** la section « Choisissez votre niveau » s'ouvre directement. Elle contient :
   - le cours découverte gratuit (texte uniquement), via le mécanisme existant `commande.html` puis la RPC `obtenir_formation_gratuite` ;
   - Basic, Accéléré et Premium avec les prix **lus en base**, qui sont ceux du paiement. Après migration : 15 000 / 35 000 / 60 000 Ar ;
   - pour Premium : « Tous les supports de formation. Sans accompagnement individuel. »
6. **Les niveaux déjà possédés** sont marqués « Déjà inclus ».

## 2. Fichiers modifiés
- `Parata/js/presentations.js` (nouveau) : contenus publics des 3 pages, sans tarif.
- `Parata/js/formation.js` : page publique, niveaux réservés aux connectés, slug validé, gestion des erreurs.
- `Parata/js/index.js` : cartes sans prix et sans requête `offres`.
- `Parata/js/compte.js` : liste blanche des pages de retour, `emailRedirectTo` qui conserve la destination, redirection sur l'événement de session.
- `Parata/js/common.js` : libellés « Accéléré » et Premium « sans accompagnement individuel ».
- `Parata/js/espace.js` : le lien « Passer au niveau » mène à `#formules`.
- `Parata/_src/index.body`, `Parata/_src/formation.body`, `Parata/build.py`, `Parata/_foot.tpl`, `Parata/index.html`, `Parata/formation.html` (regénérés par `build.py`), `Parata/css/parata.css`.
- `Parata/supabase/migrations/20261205090000_add_gratuit_level.sql` : ajout de la policy `offres: lecture membres` (authenticated) en remplacement de `offres: lecture publique`, pour qu'aucun tarif ne soit renvoyé à anon par l'API.
- `AI-COLLABORATION/tests/*` : tests rejouables.

## 3. Tests réellement exécutés
### Base de données : réplique locale PostgreSQL 16, pas la production
Migration appliquée deux fois sans erreur (rejouable). Résultats conformes :
- prix : 15 000 / 35 000 / 60 000 pour les 3 formations actives ; graphisme-design (inactive) non modifiée ; 3 offres gratuites à 0 Ar, aucune sur une formation inactive ;
- 3 leçons textuelles dans `lecons_gratuites` ; aucun fichier gratuit dans `fichiers` ;
- `niveau_rang` : gratuit 0, basic 1, accelere 2, premium 3, inconnu/null -1 ;
- anon : 0 offre lisible, 3 formations lisibles, accès refusé à `lecons_gratuites` et à la RPC ;
- authentifié sans accès : offres lisibles, 0 leçon ; la RPC refuse une offre Basic ; la RPC sur une offre gratuite donne l'accès `gratuit`, 1 leçon et 0 fichier payant ;
- insertion directe dans `acces` ou `fichiers` refusée par RLS ; modification des prix impossible ;
- Basic puis demande gratuite : reste Basic (1 fichier) ; Premium puis demande gratuite : reste Premium (3 fichiers) ;
- admin : lit les 3 leçons ; offre gratuite passée à 500 Ar par erreur : refusée par la RPC.

### Navigateur : Playwright + Chromium, API Supabase simulée — 59/59 réussis
Visiteur sur l'accueil et les 3 pages : aucun tarif ni nom de formule dans le texte, le HTML, le DOM ou les métadonnées, et aucune requête `offres`. Le CTA conserve le slug. Slug absent, invalide ou inconnu : « Formation introuvable ». Erreur réseau : la présentation reste lisible avec un message. Ont aussi été vérifiés :
- inscription avec session immédiate, inscription avec confirmation email puis clic sur le lien, et connexion : retour à la bonne formation ;
- trois prix exacts affichés après connexion seulement ; « Accéléré » ; texte Premium ;
- `next` externe (`https://…`, `//…`, `javascript:`, chemin relatif, `admin.html`) : renvoi vers `espace.html` ;
- compte gratuit : leçon texte sans bouton Télécharger ; compte Basic : téléchargement conservé, Accéléré et Premium proposés ;
- mobile Pixel 5 : aucun défilement horizontal ; navigation au clavier (Tab puis Entrée) ; console sans erreur.

### Non exécutés ou bloqués
- Pas de test contre la vraie API Supabase, ni d'envoi réel d'email de confirmation : interdit sans autorisation et non accessible depuis l'environnement de test.
- Pas de téléchargement réel d'un fichier du bucket `formations` (la policy Storage n'est pas modifiée par la migration).
- Pas de test sur un appareil Android physique (émulation Pixel 5 seulement).

## 4. Risques et points à vérifier
1. **Ordre de mise en production obligatoire : migration d'abord, déploiement ensuite.** Aujourd'hui, la base contient d'autres prix (MD 15 000/30 000/50 000 ; GPF 15 000/25 000/35 000 ; CM 20 000/40 000/60 000). Le site affiche les prix de la base, donc les mêmes que la page de paiement. Ils ne seront exacts qu'après la migration.
2. **URL de redirection Supabase Auth :** dans Authentication puis URL Configuration, les Redirect URLs doivent accepter `https://parata1.netlify.app/**`. Sinon, Supabase ignore `next` et renvoie vers la Site URL. Je n'ai pas pu le vérifier avec les outils disponibles.
3. Après la migration, `niveau_rang` n'est plus exécutable par anon. La policy `fichiers: lecture si accès` (rôle public) renverra donc une erreur de permission, et non une liste vide, si un visiteur interroge `fichiers` directement. Aucun écran ne le fait et aucune donnée n'est exposée.
4. Branche de déploiement : Netlify `parata1` publie la branche `parata-nouveau` (dossier `Parata/`). Elle est entièrement contenue dans `feature/formule-gratuite-parata`, donc une fusion en avance rapide est possible.

## 5. Statuts
- **Supabase :** migration **non appliquée** en production. Seules des lectures ont été faites.
- **PR / merge :** aucune fusion. La branche est poussée sur `origin/feature/formule-gratuite-parata`.
- **Netlify :** **non déployé**. Le site en ligne `https://parata1.netlify.app/` n'a pas changé.

## 6. Plan de livraison proposé (après une seule confirmation du propriétaire)
1. Appliquer la migration `20261205090000_add_gratuit_level.sql` sur le projet Supabase `uizljulnkszednzxvxjm`, puis vérifier par lecture : prix, 3 offres gratuites, 3 leçons, policies, 12 fichiers inchangés.
2. Fusionner `feature/formule-gratuite-parata` dans `parata-nouveau` en avance rapide et pousser. Netlify déploie automatiquement.
3. Vérifier le site en ligne : accueil et pages sans prix, appel anon sur `offres` qui renvoie `[]`, connexion avec un compte de test et prix affichés.
4. Retour arrière : redéployer le déploiement Netlify précédent depuis l'interface (« Publish deploy »). Pour la base : remettre la policy `offres: lecture publique` et les anciens prix si nécessaire.

## 7. Passation ChatGPT
Merci de relire le diff `origin/parata-nouveau..feature/formule-gratuite-parata`, en particulier `Parata/js/formation.js`, `Parata/js/compte.js`, `Parata/js/presentations.js` (fidélité aux sources et ton commercial) et la nouvelle policy `offres` dans la migration. Ne pas fusionner ni déployer. Résultat attendu : `APPROVE`, `REQUEST CHANGES` ou `COMMENT`, avec références de fichiers.
