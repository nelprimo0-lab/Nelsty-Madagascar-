# Revue Claude — Implémentation formule gratuite textuelle

La formule gratuite PARATA est désormais conçue comme un parcours 100 % textuel.

## Branche à examiner
`feature/formule-gratuite-parata`

## Fichiers principaux modifiés
- `Parata/js/common.js` : niveau gratuit, rang 0 et description textuelle.
- `Parata/js/espace.js` : affichage des leçons Markdown depuis Supabase dans l'espace étudiant, avec rendu DOM sécurisé.
- `Parata/js/commande.js` : réclamation gratuite uniquement pour une offre dont le niveau est exactement `gratuit` et le prix 0 ; garde-fou si une offre gratuite est mal configurée ; aucun déclassement d'un accès supérieur.
- `Parata/css/parata.css` : styles du lecteur de leçon.
- `Parata/supabase/migrations/20261205090000_add_gratuit_level.sql` : table `lecons_gratuites`, RLS, contenu textuel des trois formations, offres gratuites, fonction de rang et RPC durcie.
- `AI-COLLABORATION/CURRENT_STATUS.md` : état du projet.

## Décision non négociable
Aucun PDF, document, fichier ou ressource téléchargeable ne doit être ajouté au niveau gratuit. Ne pas insérer de ligne gratuite dans `public.fichiers`, ne pas téléverser de contenu gratuit dans Storage. Les fichiers payants existants doivent rester intacts.

## Points de revue demandés
1. Vérifier la logique RLS de `lecons_gratuites` : seuls les utilisateurs authentifiés ayant un accès à la formation (gratuit ou payant) doivent lire le contenu ; l'administrateur doit pouvoir le lire.
2. Vérifier que les rôles `anon` et `public` n'ont aucun droit de lecture sur la nouvelle table.
3. Vérifier que la fonction `niveau_rang` renvoie 0 uniquement pour `gratuit`, 1/2/3 pour les niveaux payants et -1 pour toute valeur inconnue.
4. Vérifier que la RPC `obtenir_formation_gratuite` accepte seulement une offre de niveau `gratuit`, à 0 Ar et liée à une formation active.
5. Vérifier que la réclamation gratuite ne rétrograde jamais un niveau Basic, Accéléré ou Premium.
6. Vérifier que les 12 fichiers payants et les policies Storage ne sont ni exposés ni modifiés.
7. Vérifier la compatibilité du rendu Markdown et du parcours mobile.
8. Examiner les contenus des trois leçons, les liens et les textes affichés.
9. Identifier tout problème SQL ou frontend et proposer une correction concrète.

## Tests déjà effectués
Les trois fichiers JavaScript modifiés ont passé un contrôle syntaxique JavaScript avec `new Function`. Cela ne constitue pas un test navigateur ni un test d'intégration Supabase.

## Limites
Aucune migration n'a été appliquée à la base de production. Aucun déploiement, merge ou changement live n'est autorisé. Claude doit effectuer une revue et déposer ses conclusions dans l'espace de collaboration, sans toucher à la production.
