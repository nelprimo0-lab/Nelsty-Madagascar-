# État du projet — PARATA

## Dépôt et branches
- Dépôt : nelprimo0-lab/Nelsty-Madagascar-
- Branche de référence de coordination : ai-collaboration-setup
- Branche de travail isolée : feature/formule-gratuite-parata
- Production : aucune modification effectuée.

## Décision fonctionnelle validée
La formule GRATUITE est exclusivement textuelle :
- aucun PDF, Word ou fichier à télécharger ;
- le contenu est lu directement dans l'espace étudiant ;
- une introduction, une leçon, un exemple pratique et un exercice pour chacune des trois formations ;
- les ressources téléchargeables restent réservées aux niveaux payants.

Formations concernées : Marketing digital, Gestion de page Facebook et Community Management.

## État Supabase vérifié en lecture seule
Projet : Nelsty Project (uizljulnkszednzxvxjm), statut ACTIVE_HEALTHY.
- Les trois formations ci-dessus sont actives.
- Graphisme-design est inactive et exclue.
- 12 fichiers existants dans le bucket privé formations.
- Les contraintes offres et acces acceptent actuellement basic, accelere, premium.
- La table fichiers reste limitée aux niveaux payants.
- La fonction niveau_rang existante classe les niveaux inconnus à 0 ; elle doit être durcie pour retourner -1 aux niveaux inconnus et 0 uniquement pour gratuit.
- La RPC obtenir_formation_gratuite accepte actuellement tout niveau à prix nul ; elle doit être restreinte à niveau='gratuit' et prix_ariary=0.
- Les politiques RLS de fichiers et Storage contrôlent les accès aux fichiers payants.

## Travaux préparés sur cette branche
- Trois sources pédagogiques Markdown originales dans Parata/contenus-gratuits/.
- Frontend : niveau gratuit, présentation des offres et espace étudiant.
- Nouvelle architecture prévue : table public.lecons_gratuites, avec RLS pour authentifiés ayant un accès à la formation.
- Les contenus gratuits seront stockés en texte Markdown dans Postgres et rendus avec des nœuds DOM sûrs.
- Aucun contenu gratuit dans public.fichiers ni dans le bucket formations.
- Les fichiers payants et leurs politiques Storage restent séparés.

## Limites
- Aucun changement appliqué à Supabase production.
- Aucun déploiement Netlify.
- Aucun merge vers la branche principale.
- Les trois fichiers JavaScript modifiés ont passé un contrôle syntaxique JavaScript ; aucun test navigateur ou test de compte authentifié n'a encore été exécuté.
- La migration versionnée doit être relue avant application.
- Le site public n'affichera pas les changements tant qu'ils ne seront pas déployés.

## Étapes restantes
1. Relire les fichiers modifiés et la migration SQL.
2. Appliquer la migration uniquement après accord explicite.
3. Vérifier les trois offres gratuites et les trois lignes de leçons.
4. Tester un compte gratuit, Basic et Premium.
5. Valider le parcours mobile.
6. Obtenir l'autorisation avant merge et déploiement.

## Règle impérative
Ne pas appliquer de migration en production, fusionner ou déployer sans autorisation explicite du propriétaire.


## Nouvelle décision commerciale — parcours de conviction (04/12/2026)

Le visiteur doit découvrir la valeur de la matière avant de voir les tarifs.

Parcours validé :
1. Accueil public : cartes des formations actives, sans prix ni formules.
2. Page publique de chaque matière : introduction, besoins/problèmes traités, compétences visées, objectifs, aperçu du programme et exemple concret.
3. CTA d'inscription/connexion avec conservation du slug de la formation.
4. Après authentification seulement : affichage des trois formules et tarifs communs Basic 15 000 Ar, Accéléré 35 000 Ar, Premium 60 000 Ar.
5. Cours découverte gratuit textuel après authentification ; aucun fichier gratuit.
6. Premium : tous les supports, sans accompagnement individuel.

Document de mission Claude créé :
- `AI-COLLABORATION/CLAUDE_MISSION_PARCOURS_CONVICTION_ET_MISE_EN_LIGNE.md`
- Lancer dans Claude avec `/collaboration` et demander de lire ce document en priorité.

## Autorisations de production — inchangées

Le nouveau document prépare Claude à finaliser et tester le parcours, mais ne constitue pas une autorisation technique de migration, merge ou déploiement. Ces opérations restent soumises à une confirmation explicite après présentation des résultats de test. Jusqu'à cette confirmation : aucune migration Supabase production, aucun merge et aucun déploiement Netlify.

## Mise à jour Claude — 05/12/2026 : parcours de conviction terminé sur la branche
- Parcours de conviction implémenté et testé : accueil et pages de présentation publiques sans tarif ; niveaux et prix uniquement après connexion ; retour vers la formation choisie après inscription, confirmation email ou connexion ; `next` limité à une liste blanche de pages locales.
- Migration complétée : la lecture des `offres` est réservée aux comptes connectés (policy `offres: lecture membres`).
- Tests : migration et sécurité sur une réplique PostgreSQL locale (tous conformes) ; 59/59 tests navigateur Playwright avec une API simulée. Détails dans `RAPPORT_CLAUDE_PARCOURS_CONVICTION.md` et `tests/`.
- **Production inchangée :** migration non appliquée, aucune fusion, aucun déploiement. En attente de la confirmation explicite du propriétaire.
- Ordre impératif : migration Supabase, puis fusion dans `parata-nouveau` (branche publiée par Netlify `parata1`), puis vérification en ligne.
