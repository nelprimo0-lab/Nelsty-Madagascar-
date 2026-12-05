# MISSION CLAUDE — Audit et transformation des catalogues en formations PARATA

**Projet :** PARATA — Nelsty Madagascar  
**Branche de travail :** `feature/audit-catalogues-formations-parata`  
**Branche cible finale :** `parata-nouveau` (ne pas fusionner sans validation)  
**Priorité :** audit des sources, puis production pédagogique formation par formation.

## 1. Objectif

Transformer les catalogues et documents pédagogiques existants en véritables supports de formation en ligne, structurés, progressifs et directement intégrables dans PARATA. La qualité pédagogique et la fidélité aux sources priment sur la quantité.

## 2. Première étape obligatoire : localiser et auditer les sources

1. Lire `AI-COLLABORATION/README.md`, `CURRENT_STATUS.md` et `HANDOFF_TEMPLATE.md`.
2. Examiner les fichiers du dépôt et les ressources accessibles dans l'espace de travail Claude.
3. Identifier tous les catalogues et documents sources disponibles (Word, PDF, audio ou autres).
4. Ne pas supposer qu'un fichier existe si tu ne peux pas l'ouvrir. Signaler clairement les sources absentes ou inaccessibles.
5. Produire un inventaire : nom du fichier, format, formation concernée, modules/chapitres, notions, exercices, niveau de complétude, doublons et lacunes.
6. Cartographier les liens entre sources et formations. Ne pas mélanger des matières différentes.

**Ne rédige pas encore les formations complètes avant d'avoir livré l'audit et le plan de formation proposé.**

## 3. Formations concernées

Commencer par les formations actives existantes dans PARATA :
- Marketing digital
- Gestion de page Facebook
- Community Management

Vérifier dans le catalogue si d'autres formations sont prévues. Les proposer dans un inventaire séparé, sans les créer ni les activer dans la plateforme avant validation.

## 4. Fidélité aux documents

Les documents sources sont la référence principale :
- préserver les notions, la terminologie, les idées et les informations importantes ;
- conserver l'organisation d'origine lorsqu'elle est pertinente ;
- ne pas supprimer arbitrairement des éléments ;
- ne pas inventer de faits, statistiques, références, certifications, promesses d'emploi ou de revenus ;
- signaler les erreurs, contradictions, contenus incomplets et informations à vérifier ;
- distinguer les ajouts pédagogiques des éléments issus des sources.

Tu peux améliorer la clarté, la formulation et la progression sans dénaturer le fond.

## 5. Ligne pédagogique PARATA à respecter

Prendre comme référence la structure et le ton des cours déjà présents dans `Parata/contenus-gratuits/` et les supports de formation déjà publiés dans PARATA. Les lire réellement avant de proposer le modèle.

Architecture recommandée, à adapter à chaque matière :
1. Présentation de la formation, public cible et prérequis
2. Objectifs généraux et compétences visées
3. Modules et objectifs spécifiques
4. Leçons progressives avec définitions et explications détaillées
5. Exemples concrets, pertinents pour Madagascar lorsque les sources le permettent
6. Applications pratiques et études de cas
7. Exercices guidés et corrigés ou critères de correction
8. Synthèses et évaluations des acquis

Chaque leçon doit être compréhensible, utile et assez développée pour enseigner réellement. Éviter les simples listes de titres, les résumés superficiels et les répétitions.

## 6. Répartition commerciale existante — à proposer, pas à modifier

La plateforme utilise :
- Gratuit : découverte textuelle limitée (introduction, première leçon, exemple/exercice).
- Basic : 15 000 Ar.
- Accéléré : 35 000 Ar.
- Premium : 60 000 Ar, tous les supports, sans accompagnement individuel.

Pour chaque formation, proposer une répartition justifiée des contenus entre les niveaux. Ne pas déplacer ni masquer arbitrairement des chapitres. Ne pas modifier les prix, offres, paiements, accès ou base Supabase. La répartition attend validation du propriétaire.

## 7. Livrables de la première phase

Créer dans cette branche :
- `AI-COLLABORATION/AUDIT_CATALOGUES_FORMATIONS.md` : inventaire détaillé des sources effectivement consultées ;
- `AI-COLLABORATION/PLAN_PEDAGOGIQUE_PARATA.md` : architecture et progression proposées par formation ;
- une matrice de couverture reliant chaque notion/module aux documents sources ;
- une liste des informations manquantes, ambiguïtés et décisions nécessaires.

Pour chaque source, indiquer précisément le nom du fichier et, si possible, les pages/sections correspondantes.

## 8. Production après validation

Après remise de l'audit et validation du propriétaire :
1. choisir une formation pilote ;
2. proposer son plan détaillé ;
3. attendre validation ;
4. rédiger son cours découverte ;
5. faire relire et valider ;
6. produire Basic, Accéléré et Premium ;
7. contrôler la couverture des sources, la cohérence et les exercices ;
8. seulement ensuite répéter pour les autres formations.

Préparer les leçons textuelles en Markdown structuré, compatibles avec l'architecture PARATA. Ne pas toucher au code de production pendant cette phase.

## 9. Limites et sécurité

- Travailler uniquement sur `feature/audit-catalogues-formations-parata`.
- Ne pas modifier `parata-nouveau`.
- Ne pas appliquer de migration Supabase.
- Ne pas modifier les données, paiements, authentification, prix ou accès.
- Ne pas déployer ni fusionner.
- Ne jamais écrire de secrets ou données personnelles dans le dépôt.
- Documenter les fichiers consultés, les changements, les vérifications et les limites.

## 10. Passation obligatoire

Compléter `AI-COLLABORATION/HANDOFF_CATALOGUES_FORMATIONS.md` avec le modèle `HANDOFF_TEMPLATE.md`. Le statut reste « En attente » jusqu'à validation du propriétaire.

**Consigne immédiate : réaliser uniquement l'audit des catalogues et le plan pédagogique. Ne pas commencer la rédaction intégrale des cours.**
