# MISSION CLAUDE — Parcours de conviction avant affichage des tarifs (PARATA)

**Commande de lancement côté Claude :** `/collaboration`  
**Dépôt :** `nelprimo0-lab/Nelsty-Madagascar-`  
**Branche à reprendre :** `feature/formule-gratuite-parata`  
**Site actuel :** `https://parata1.netlify.app/`  
**Objectif :** terminer le parcours commercial, vérifier l'ensemble, puis préparer la mise en ligne.

## 1. Décision produit non négociable

Le visiteur doit d'abord comprendre l'intérêt de la formation qui l'intéresse. **Aucun tarif, prix, formule Basic/Accéléré/Premium ni offre commerciale ne doit apparaître avant la création de compte et la connexion.**

Parcours cible :

1. Accueil public : afficher les formations actives et leurs bénéfices, sans prix.
2. Le visiteur choisit une matière et ouvre sa page de présentation publique.
3. La page explique la matière et donne envie de se former : introduction, problèmes auxquels elle répond, compétences visées, objectifs, programme/aperçu, exemple concret, profil concerné et appel à l'action.
4. Le visiteur clique « Créer mon compte pour continuer » ou se connecte. Le retour doit le ramener à la formation qu'il consultait.
5. Après authentification, afficher les trois formules et leurs prix :
   - Basic : **15 000 Ar**
   - Accéléré : **35 000 Ar**
   - Premium : **60 000 Ar**
6. L'étudiant choisit son niveau et suit le processus de commande/paiement existant.
7. L'accès gratuit pédagogique est du texte uniquement, sans PDF, pièce jointe, fichier ni téléchargement. Le cours gratuit peut être ouvert après inscription/connexion.
8. Premium donne accès à tous les supports de formation, **sans accompagnement individuel**.

## 2. Contenu des trois pages publiques

Créer une présentation de qualité, spécifique à chaque matière (pas trois textes génériques) :

### Marketing digital
- Expliquer le marketing digital et son utilité pour une entreprise, un commerce ou un entrepreneur malgache.
- Montrer les enjeux : visibilité, acquisition de clients, communication, conversion et fidélisation.
- Présenter les compétences et objectifs d'apprentissage.
- Donner un aperçu du programme et un exemple concret adapté au contexte local.
- CTA : « Je veux apprendre le marketing digital ».

### Gestion de page Facebook
- Expliquer la différence entre publier occasionnellement et gérer une page professionnelle.
- Présenter les compétences : paramétrage, ligne éditoriale, calendrier, création/publication, modération, statistiques et amélioration.
- Donner un aperçu concret adapté à un commerce/PME/association malgache.
- CTA : « Je veux apprendre à gérer une page Facebook ».

### Community Management
- Expliquer le rôle du Community Manager et sa différence avec la simple publication de contenus.
- Présenter les compétences : stratégie communautaire, animation, rédaction, calendrier, modération, relation client, reporting et gestion des situations délicates.
- Donner un aperçu concret d'une communauté de marque/commerce malgache.
- CTA : « Je veux devenir Community Manager ».

Utiliser les sources pédagogiques déjà présentes dans `Parata/contenus-gratuits/` :
- `01-marketing-digital.md`
- `02-gestion-page-facebook.md`
- `03-community-management.md`

Les utiliser fidèlement comme base pédagogique, sans inventer de promesses de certification, d'emploi garanti ou de revenus garantis.

## 3. Architecture UX attendue

### Accueil (`Parata/index.html` + `js/index.js`)
- Cartes publiques : titre, résumé/bénéfice, compétences/objectif bref, bouton « Découvrir la formation ».
- Supprimer tout affichage de prix, minimum de prix, badge « Gratuit » ou liste de formules sur l'accueil.
- Ne pas masquer les formations aux visiteurs non connectés.

### Page de présentation (`Parata/formation.html` + `js/formation.js`)
- Cette page doit être consultable par un visiteur non connecté.
- Avant connexion : présentation pédagogique et CTA d'inscription/connexion seulement. **Aucun tarif ni nom de formule payante ne doit être affiché.**
- Le CTA doit préserver le slug de la formation dans le paramètre `next`, y compris après confirmation de l'email Supabase. Corriger et tester `compte.js` : `emailRedirectTo` doit conserver le chemin de retour sécurisé.
- Après connexion : afficher les offres Basic, Accéléré, Premium avec prix exacts et leurs descriptions.
- Afficher le cours découverte textuel gratuit seulement après authentification, selon le mécanisme d'accès gratuit prévu.
- Une personne déjà connectée doit accéder directement à la section des formules, sans perdre la formation choisie.
- Vérifier les cas slug absent/invalide, erreurs Supabase et chargement mobile.

### Authentification
- Le paramètre `next` doit accepter uniquement une page locale autorisée, sans possibilité de redirection externe (open redirect).
- Vérifier le retour après création de compte avec session immédiate et après confirmation par email.
- En cas de confirmation par email, rediriger vers la page de la formation sélectionnée, pas vers l'accueil/espace par défaut.

## 4. Prix et règles commerciales

Les trois formations actives doivent afficher après authentification les mêmes prix :
- `basic` = 15000
- `accelere` = 35000
- `premium` = 60000

Libellé visible : « Accéléré » (et non « Accélérer »).

Premium : « Tous les supports de formation. Sans accompagnement individuel. »

Vérifier cohérence entre l'interface, les offres en base et la migration SQL. Ne pas coder des prix contradictoires ou laisser le prix public fuiter dans les cartes d'accueil, les métadonnées ou les aperçus HTML.

## 5. Sécurité et données — préserver impérativement

- Lire `AI-COLLABORATION/CURRENT_STATUS.md` et tous les documents de coordination avant d'agir.
- Travailler sur `feature/formule-gratuite-parata`.
- Ne jamais exposer les leçons réservées aux membres dans le HTML public, le JavaScript public, les métadonnées ou les appels anon.
- Le contenu public de présentation peut être public ; le contenu complet du cours gratuit est réservé aux utilisateurs authentifiés ayant le droit correspondant.
- Les ressources téléchargeables restent réservées aux niveaux payants.
- Ne créer aucun fichier gratuit dans `public.fichiers` et aucun objet gratuit dans le bucket Storage privé `formations`.
- Préserver les 12 fichiers payants existants, leurs politiques RLS/Storage et les droits Basic/Accéléré/Premium.
- Une demande d'accès gratuit ne doit jamais rétrograder un utilisateur ayant un niveau payant.
- Vérifier RLS et RPC côté serveur ; ne pas compter uniquement sur le contrôle JavaScript.
- Ne pas inventer de contenu, de données ou de résultat de test.

## 6. Contrôles et tests obligatoires

Effectuer réellement et consigner :
1. Visiteur non connecté : accueil visible, aucune mention/prix des formules payantes.
2. Visiteur : chacune des trois pages de présentation fonctionne sans compte.
3. Inspecter HTML, DOM et requêtes réseau : aucun tarif renvoyé/affiché avant connexion.
4. CTA inscription : conserve le bon slug.
5. Inscription avec session immédiate : retour à la bonne formation.
6. Inscription avec confirmation email : retour à la bonne formation après confirmation.
7. Connexion depuis la page : retour à la bonne formation.
8. Après connexion : trois prix exacts et seulement à ce stade.
9. Compte gratuit : texte pédagogique accessible, aucun fichier téléchargeable.
10. Comptes Basic, Accéléré et Premium : droits existants préservés.
11. Accès gratuit demandé par un compte payant : aucun déclassement.
12. Responsive mobile Android et desktop.
13. Erreurs réseau, chargement, slug invalide, navigation clavier et console sans erreur.
14. Vérifier les migrations, contraintes, RLS, RPC, Storage et les données de production en lecture seule avant toute action destructive.

Exécuter au minimum les contrôles syntaxiques JavaScript, tests automatisés disponibles et tests navigateur réels si l'environnement le permet. Distinguer clairement tests exécutés, non exécutés et bloqués.

## 7. Mise en ligne — autorisation requise

L'utilisateur souhaite pouvoir lancer Claude avec `/collaboration` et lui faire terminer le travail. Claude doit donc :
- auditer la branche et finir les corrections ;
- committer sur `feature/formule-gratuite-parata` ;
- mettre à jour les documents de coordination ;
- préparer le rapport et le plan de livraison.

**Ne pas appliquer la migration Supabase en production, ne pas modifier les données de production, ne pas fusionner la branche et ne pas déployer sur Netlify sans demander puis obtenir une confirmation explicite de l'utilisateur dans la conversation Claude.** Le souhait général de « tout mettre en ligne » ne vaut pas validation technique finale de ces opérations irréversibles. Après tests concluants, présenter les actions exactes et demander une seule confirmation claire avant migration/merge/déploiement. Ne jamais prétendre que le site est en ligne tant que le déploiement n'est pas vérifié.

## 8. Rapport final obligatoire

À la fin, fournir :
- résumé du parcours final ;
- fichiers modifiés ;
- commits et branche ;
- tests réellement exécutés avec résultats ;
- éventuels risques et éléments non vérifiés ;
- statut Supabase (migration appliquée ou non) ;
- statut PR/merge ;
- statut Netlify (déployé ou non), avec URL et vérification si réellement publié ;
- action précise attendue de l'utilisateur si une confirmation est nécessaire.

**Priorité absolue : faire découvrir la valeur de la formation avant de montrer le moindre tarif.**
