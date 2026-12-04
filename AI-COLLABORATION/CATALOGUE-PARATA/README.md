# PARATA — Catalogue pédagogique partagé

## Source de référence
Ce dossier est le registre de référence commun pour ChatGPT, Claude et le propriétaire du projet. Il est hébergé dans GitHub afin que les deux assistants puissent consulter la même version lorsqu'ils ont accès au dépôt.

Le Google Drive sert à conserver et livrer les supports pédagogiques finalisés. Les liens Drive et les versions livrées doivent être reportés dans le registre GitHub. ChatGPT ne doit pas prétendre lire ou modifier un Drive privé tant qu'une connexion Drive compatible n'est pas effectivement disponible.

## Rôles
- **ChatGPT — conception pédagogique :** propose les formations, construit les plans, définit les objectifs, modules, compétences, activités et évaluations, puis dépose les plans ici.
- **Claude — rédaction et production :** consulte le plan validé, développe les leçons, rédige les supports, exercices et évaluations, puis livre les documents dans le dossier Google Drive prévu. Il met à jour le registre avec les liens et l'état de livraison.
- **Propriétaire — validation :** valide les plans, les contenus, les tarifs, les attestations et toute publication ou modification importante.

## Cycle de production
1. ChatGPT crée une fiche de plan dans `PLANS/` avec le statut **À valider**.
2. Le propriétaire valide ou demande des corrections.
3. Après validation, Claude rédige les contenus en respectant le plan et les sources fournies.
4. Claude effectue une vérification pédagogique et signale les points non documentés plutôt que d'inventer des faits.
5. Claude livre les fichiers finalisés dans Google Drive et inscrit les liens dans `REGISTRE-FORMATIONS.md`.
6. ChatGPT peut relire les documents si le contenu est également accessible dans GitHub ou joint à la conversation.
7. Le propriétaire approuve la version finale.

## Quatre formules obligatoires
Chaque formation doit prévoir les quatre formules suivantes :
- **Gratuit :** découverte et initiation.
- **Basic :** acquisition des fondamentaux.
- **Accéléré :** approfondissement et pratique renforcée.
- **Premium :** parcours complet avec accompagnement renforcé.

Le contenu exact, la durée, les livrables, l'accompagnement, l'évaluation, l'attestation et le prix de chaque formule doivent être définis dans chaque fiche. Ne pas supposer qu'une attestation est incluse ou reconnue sans validation.

## Règles de qualité
- Préserver le vocabulaire, les objectifs et les contraintes des sources de référence.
- Distinguer les informations issues des sources, les propositions pédagogiques et les éléments à confirmer.
- Ne pas inventer les diplômes, accréditations, formateurs, tarifs ou promesses de certification.
- Garder un historique des versions et des validations.
- Ne jamais déposer de données personnelles sensibles, mots de passe, clés API ou secrets dans ce dossier.

## Organisation
- `REGISTRE-FORMATIONS.md` : liste et état de toutes les formations.
- `PLANS/` : plans pédagogiques proposés et validés.
- `MODELES/` : modèles réutilisables de fiches de formation et de passation.
