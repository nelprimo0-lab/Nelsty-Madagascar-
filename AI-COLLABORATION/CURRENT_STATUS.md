# État du projet — PARATA

## Dépôt et branches
- Dépôt : nelprimo0-lab/Nelsty-Madagascar-
- Branche de référence de coordination : ai-collaboration-setup
- Branche de travail isolée : feature/formule-gratuite-parata
- Branche de production : aucune modification effectuée.

## Tâche en cours
Créer une formule GRATUITE de découverte pour les trois formations actives : Marketing digital, Gestion de page Facebook et Community Management.

## Décision du propriétaire
Option A validée : introduction + premier cours + exercice pratique pour chaque formation.

## Vérifications effectuées
### GitHub
- Instructions de collaboration consultées.
- Pages et scripts principaux consultés : accueil, détail formation, espace élève, commande, administration et configuration.
- Les fichiers de supports sont référencés depuis la table Supabase public.fichiers.

### Supabase — lecture seule
Projet : Nelsty Project (uizljulnkszednzxvxjm), statut ACTIVE_HEALTHY.
- Formations actives : marketing-digital, gestion-page-facebook, community-management.
- Formation graphisme-design présente mais inactive : exclue de cette tâche.
- Les trois formations actives ont chacune les niveaux basic, accelere et premium.
- 12 fichiers payants enregistrés dans le bucket privé formations.
- Les tables offres, fichiers et acces limitent actuellement les niveaux à basic, accelere, premium.
- La fonction niveau_rang et les policies RLS du catalogue de fichiers et du bucket Storage contrôlent les accès.
- La fonction obtenir_formation_gratuite accepte actuellement n'importe quelle offre à prix nul ; elle devra être durcie pour n'accepter que le niveau gratuit.

## Travaux effectués sur feature/formule-gratuite-parata
- Création des trois contenus pédagogiques gratuits originaux :
  - Parata/contenus-gratuits/01-marketing-digital.md
  - Parata/contenus-gratuits/02-gestion-page-facebook.md
  - Parata/contenus-gratuits/03-community-management.md
- Ajout du niveau gratuit (rang 0) à la configuration frontend.
- Adaptation de l'affichage des offres et des parcours de l'élève.
- Mise à jour des textes d'accueil et de présentation des niveaux.
- Préparation d'une migration SQL versionnée :
  Parata/supabase/migrations/20261205090000_add_gratuit_level.sql
- La migration étend les contraintes CHECK, met à jour le classement des niveaux, sécurise la RPC, et ajoute une offre gratuite à chaque formation active.

## État de sécurité / limites
- Aucune modification n'a été appliquée à la base Supabase de production.
- Trois PDF de découverte ont été générés et sont prêts à être téléversés dans le bucket privé formations (les fichiers sont fournis séparément dans la conversation).
- Aucun enregistrement n'a été ajouté à public.fichiers.
- Aucun test d'accès réel n'a été exécuté avec des comptes gratuits ou payants.
- La migration SQL doit être relue et validée avant application.
- Les supports payants ne doivent jamais être rendus publics ni remplacés.

## Prochaines étapes
1. Téléverser les trois PDF dans le bucket privé formations aux chemins indiqués dans la migration SQL.
2. Faire relire la migration SQL et le code frontend.
3. Appliquer la migration uniquement après autorisation explicite.
4. Vérifier les trois lignes public.fichiers et les offres gratuites créées.
5. Tester les comptes gratuit, Basic et Premium, puis demander une validation avant fusion et déploiement.

## Règle
Ne pas fusionner, déployer ni modifier la production sans accord explicite du propriétaire.
