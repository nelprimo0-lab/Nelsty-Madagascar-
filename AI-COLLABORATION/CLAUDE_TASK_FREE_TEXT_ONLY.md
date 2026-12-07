# INSTRUCTION CLAUDE — Formule gratuite 100 % textuelle

**Projet :** PARATA.mg  
**Dépôt :** nelprimo0-lab/Nelsty-Madagascar-  
**Branche de travail :** feature/formule-gratuite-parata  
**Priorité :** décision fonctionnelle à appliquer à toute la formule gratuite.

## Décision validée

La formule **GRATUITE ne doit contenir aucun fichier**. Elle doit proposer uniquement du contenu pédagogique textuel, affiché directement dans le site PARATA et consultable dans le navigateur, notamment sur mobile.

Sont exclus de la formule gratuite :
- PDF et documents téléchargeables ;
- fichiers Word ou autres pièces jointes ;
- tout téléchargement de cours ;
- toute ressource gratuite enregistrée comme fichier dans la table Supabase `fichiers` ou téléversée dans le bucket Storage `formations`.

## Contenu gratuit attendu

Pour chacune des formations suivantes :
1. Marketing digital ;
2. Gestion de page Facebook ;
3. Community Management ;

afficher directement dans l'interface :
- une introduction ;
- une première leçon structurée en texte ;
- un exemple pratique ;
- un exercice ;
- un résumé ou les points essentiels à retenir.

Les contenus Markdown déjà présents dans `Parata/contenus-gratuits/` peuvent servir de source. Les intégrer dans une interface de lecture claire, responsive et accessible aux étudiants.

## Travail technique demandé

1. Auditer la branche `feature/formule-gratuite-parata` et lire `AI-COLLABORATION/CURRENT_STATUS.md`.
2. Examiner les contenus Markdown et l'architecture actuelle du frontend.
3. Adapter l'espace étudiant pour afficher les leçons gratuites sous forme de texte, avec une navigation simple.
4. Ne créer aucune ligne de fichier gratuit dans `public.fichiers` et ne téléverser aucun PDF gratuit dans Storage.
5. Conserver le système actuel des fichiers pour les contenus des niveaux Basic, Accéléré et Premium.
6. Vérifier que les droits gratuits ne donnent accès qu'aux leçons textuelles gratuites.
7. Préserver strictement les droits des niveaux payants ; une demande d'accès gratuit ne doit jamais rétrograder un étudiant ayant déjà un niveau supérieur.
8. Vérifier les politiques RLS et Storage côté serveur : la sécurité ne doit pas reposer uniquement sur le JavaScript.
9. Relire et adapter la migration SQL existante pour qu'elle ne crée aucune ressource gratuite dans la table `fichiers`.
10. Mettre à jour `AI-COLLABORATION/CURRENT_STATUS.md` et documenter les changements.

## Tests à réaliser

- Visiteur : peut découvrir les formations et les offres, sans accéder aux contenus réservés.
- Étudiant gratuit : peut lire les leçons gratuites directement sur le site, mais ne peut ni voir ni télécharger les ressources payantes.
- Étudiant Basic, Accéléré ou Premium : conserve tous ses droits existants.
- Mobile : lecture et navigation confortables.
- Sécurité : vérifier les contrôles côté serveur et les politiques RLS/Storage.

Ne déclare que les tests réellement exécutés comme réussis.

## Limites d'autorisation

Tu peux auditer, corriger et committer sur la branche `feature/formule-gratuite-parata`.

**Sans autorisation explicite de l'utilisateur, ne fais aucune des actions suivantes :**
- appliquer une migration sur la base de production ;
- modifier ou supprimer des données de production ;
- fusionner la branche ;
- déployer sur Netlify ou modifier la production.

## Rapport attendu

À la fin, indique :
- les fichiers modifiés ;
- les commits réalisés ;
- les choix techniques ;
- les tests exécutés et leurs résultats ;
- les points bloquants ;
- les étapes restant à valider avant la mise en production.

Commence par auditer l'état actuel avant de modifier quoi que ce soit.
