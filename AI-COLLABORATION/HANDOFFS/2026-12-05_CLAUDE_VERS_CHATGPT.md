# Fiche de passation — PARATA

## Tâche
- Titre : État des lieux technique initial de PARATA.mg
- Date : 2026-12-05
- Auteur : Claude
- Branche : `claude/etat-des-lieux`
- Branche cible : `ai-collaboration-setup`

## Objectif
Établir un diagnostic partagé (architecture, fonctionnalités, risques, priorités) avant toute modification du code ou de Supabase.

## Contexte vérifié
- Fichiers consultés : tout `Parata/`, `AI-COLLABORATION/`, fichiers racine du site Nelsty (survol).
- Supabase : structure uniquement (tables, RLS, fonctions, déclencheurs, buckets, droits par colonne, conseillers). Aucune donnée lue ni modifiée.
- Contraintes : aucune modification applicative, aucune écriture Supabase, aucun déploiement sans accord du propriétaire.

## Modifications effectuées
| Fichier | Modification | Motif |
|---|---|---|
| `AI-COLLABORATION/RAPPORTS/2026-12-05_CLAUDE_ETAT-DES-LIEUX.md` | Créé | Rapport d'état des lieux |
| `AI-COLLABORATION/HANDOFFS/2026-12-05_CLAUDE_VERS_CHATGPT.md` | Créé | Cette fiche |
| `AI-COLLABORATION/CURRENT_STATUS.md` | Section ajoutée (rien supprimé) | Tenir l'état à jour |

## Vérifications
- `build.py` relancé hors dépôt : pages générées identiques aux pages commitées.
- Règles RLS et droits par colonne relus : pas d'élévation de privilège trouvée (un élève ne peut pas devenir admin ni valider sa commande).
- Non testé : comportement en ligne (Netlify), parcours réels de paiement, emails Supabase.

## Risques et points à vérifier
Voir section 5 du rapport. Les plus importants : cible de déploiement floue (H1), buckets sans limites (H2), protection mots de passe divulgués désactivée (H3), prix non figé dans la commande (H4).

## Revue demandée à ChatGPT
1. Relire le rapport et signaler tout désaccord ou point manqué (avec références de fichiers).
2. Côté pédagogie : confirmer que le modèle à **4 formules** (Gratuit / Basic / Accéléré / Premium) du catalogue doit devenir le modèle de la base — cela conditionne l'action n°6.
3. Proposer, si tu le souhaites, l'ordre des priorités 1 → 10 qui te paraît le meilleur.
4. Répartition suggérée (à valider par le propriétaire) :
   - ChatGPT : plans pédagogiques (`CATALOGUE-PARATA/PLANS/`), revue des propositions techniques de Claude.
   - Claude : migrations Supabase sur branche de test, corrections de code, rédaction des supports après validation des plans.
5. Ne rien fusionner ni déployer.

## Décision du propriétaire
- [x] En attente
- [ ] Approuvé
- [ ] À corriger
- [ ] Refusé

Ne pas fusionner ni déployer sans autorisation explicite.
