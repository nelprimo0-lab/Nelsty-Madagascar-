# PARATA — Plan d'intégration de la formule gratuite

## Décision validée
Option A : une offre gratuite indépendante pour chacune des trois formations actives, avec une introduction, un premier cours et un exercice pratique. Les contenus de ce dossier sont des créations pédagogiques originales pour l'offre gratuite et ne prétendent pas reproduire les PDF payants existants.

## État vérifié dans Supabase (lecture seule)
Projet : Nelsty Project (uizljulnkszednzxvxjm).

### Formations actives réellement enregistrées
- marketing-digital — Marketing digital (description actuellement « À compléter »).
- gestion-page-facebook — Gestion de page Facebook.
- community-management — Community Management.

Une quatrième formation, graphisme-design, existe mais est inactive. Elle ne fait pas partie du périmètre actuel.

### Offres actuelles
Les trois formations actives ont chacune trois offres : basic, accelere, premium. Aucun niveau gratuit n'est actuellement enregistré. Les prix payants ne doivent pas être modifiés.

### Fichiers existants
Les supports Basic, Accélérer et Premium sont déjà enregistrés pour les trois formations actives. Ils sont stockés dans le bucket privé formations. Le document gratuit doit être ajouté séparément et ne doit pas remplacer un support payant.

### Contraintes techniques confirmées
Les tables offres, fichiers et acces ont actuellement des contraintes CHECK qui n'acceptent que basic, accelere, premium. La fonction niveau_rang(text) est utilisée par les règles RLS de fichiers et de storage.objects. La fonction RPC obtenir_formation_gratuite(uuid) accepte actuellement toute offre à prix nul, sans vérifier que son niveau est précisément gratuit.

La formule gratuite ne peut donc pas être intégrée de façon sûre en ajoutant uniquement une carte frontend ou en mettant un prix à zéro.

## Architecture cible proposée
Rang :
- gratuit = 0
- basic = 1
- accelere = 2
- premium = 3

Chaque formation active doit recevoir une offre gratuit à 0 Ar. Chaque fichier gratuit doit être enregistré avec niveau_min = gratuit. Les fichiers payants restent à leurs niveaux actuels.

## Changements techniques requis (pas encore appliqués)
1. Ajouter gratuit aux contraintes CHECK de offres.niveau, fichiers.niveau_min et acces.niveau.
2. Mettre à jour niveau_rang(text) pour prendre en charge le niveau 0 sans modifier l'ordre des niveaux payants.
3. Durcir obtenir_formation_gratuite(uuid) : exiger une session authentifiée, une formation active, une offre au niveau gratuit et un prix exactement égal à 0 ; accorder seulement le rang 0.
4. Ajouter une offre gratuite pour chacune des trois formations actives.
5. Enregistrer les trois supports gratuits dans le bucket privé et dans fichiers avec niveau_min = gratuit.
6. Vérifier les policies RLS de fichiers et storage.objects après mise à jour de la fonction de rang.
7. Adapter le frontend : common.js, formation.js, index.js, espace.js, commande.js et les textes de présentation. Les tris doivent ignorer proprement un niveau inconnu plutôt que provoquer une exception.
8. Prévoir le cas où un utilisateur possède déjà Basic ou un niveau supérieur : l'inscription gratuite ne doit jamais rétrograder son accès.

## Risque important observé
Dans espace.js, le filtrage et le tri des fichiers reposent sur les niveaux connus du frontend. Il faut ajouter le niveau gratuit dans la table de correspondance et traiter explicitement les valeurs inconnues. La sécurité effective doit rester côté RLS/Storage ; le filtrage JavaScript seul ne protège pas les fichiers.

## Fichiers de contenu préparés
- Parata/contenus-gratuits/01-marketing-digital.md
- Parata/contenus-gratuits/02-gestion-page-facebook.md
- Parata/contenus-gratuits/03-community-management.md

## Statut
- Audit GitHub et lecture seule Supabase : effectués.
- Contenus pédagogiques initiaux : rédigés.
- Modifications applicatives : non commencées.
- Modifications Supabase : aucune.
- Déploiement / fusion : aucun.

## Prochaines étapes
1. Faire relire les contenus et vérifier les supports payants existants pour éviter les doublons.
2. Produire les trois PDF de découverte et les téléverser dans le bucket privé.
3. Implémenter les changements frontend et préparer une migration SQL versionnée.
4. Tester avec un compte de test gratuit, un compte Basic et un compte Premium.
5. Demander l'approbation du propriétaire avant toute migration en production, fusion ou déploiement.
