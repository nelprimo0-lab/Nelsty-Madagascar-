-- PARATA / Nelsty Madagascar — parcours gratuit de découverte de la vente en ligne.
-- Migration idempotente : ne modifie aucune offre ni aucun fichier de formation payante.
do $$
declare
  v_formation_id uuid;
begin
  insert into public.formations (slug, titre, description, prix_ariary, actif)
  values (
    'vente-en-ligne',
    'Premiers pas dans la vente en ligne',
    'Découvrez le fonctionnement de la vente en ligne, les modèles de départ, les besoins des clients et les premiers réflexes pour vendre avec prudence.',
    0,
    true
  )
  on conflict (slug) do update
    set titre = excluded.titre,
        description = excluded.description,
        actif = true
  returning id into v_formation_id;

  insert into public.offres (formation_id, niveau, prix_ariary, description)
  values (
    v_formation_id,
    'gratuit',
    0,
    'Parcours découverte : fondamentaux, modèles de vente, clients, canaux, bonnes pratiques, exercice et quiz.'
  )
  on conflict (formation_id, niveau) do update
    set prix_ariary = 0,
        description = excluded.description;

  insert into public.lecons_gratuites (formation_id, titre, contenu_markdown, actif)
  values (
    v_formation_id,
    'Découverte — Premiers pas dans la vente en ligne',
    $vente_lesson$
# Vente en ligne — Découverte gratuite
## Formation : Premiers pas dans la vente en ligne
**Nelsty Madagascar · PARATA**
**APPRENDRE • AGIR • RÉUSSIR**

> Ce parcours gratuit permet de comprendre les bases et de réaliser un premier exercice. Il constitue une introduction à la formation professionnelle complète « La vente en ligne de A à Z ».

## Présentation

La vente en ligne consiste à présenter des produits ou des services sur un canal numérique, échanger avec des clients, recevoir leurs commandes et organiser le paiement ainsi que la livraison ou la remise. Elle ne se limite donc pas à publier une photo sur Facebook : elle demande aussi de la confiance, de l'organisation et un suivi sérieux.

À Madagascar, une petite activité peut commencer avec des moyens simples, par exemple une page Facebook et WhatsApp, à condition de vérifier qu'il existe une demande et de ne pas engager de dépenses sans préparation.

### Objectifs pédagogiques

À la fin de cette découverte, vous pourrez :
- expliquer les grandes étapes d'une vente en ligne ;
- distinguer quelques modèles simples de vente ;
- identifier les besoins d'un client potentiel ;
- choisir un canal de départ adapté à vos moyens ;
- reconnaître les précautions à prendre avant de dépenser de l'argent.

## Module 1 — Comprendre le fonctionnement de la vente en ligne

Une vente en ligne relie généralement plusieurs acteurs :
- **Le vendeur**, qui présente l'offre et répond aux clients.
- **Le client**, qui s'informe, compare et décide d'acheter.
- **Le fournisseur**, qui fournit le produit lorsque le vendeur ne le fabrique pas.
- **Le moyen de paiement**, utilisé selon les conditions convenues.
- **Le livreur ou transporteur**, qui remet le produit lorsque la vente nécessite une livraison.

Le parcours simplifié d'une commande est le suivant :

1. Le client découvre le produit.
2. Il demande des informations.
3. Le vendeur confirme la disponibilité, le prix et les conditions.
4. Le client confirme sa commande.
5. Le paiement est vérifié selon l'accord.
6. Le produit est préparé et remis ou livré.
7. Le vendeur assure le suivi après la vente.

Une activité sérieuse doit être claire à chaque étape. Une belle publication ne suffit pas si le vendeur ne répond pas, si le produit n'est pas disponible ou si les conditions de livraison sont floues.

### Idée essentielle

La vente en ligne est une activité commerciale organisée à l'aide d'outils numériques. Le téléphone facilite les échanges, mais la confiance et le service restent essentiels.

## Module 2 — Découvrir les principaux modèles de vente

Il existe plusieurs façons de vendre en ligne. Voici quelques modèles présentés simplement :

- **Achat-revente :** le vendeur achète des produits puis les revend. Il doit gérer le stock et les invendus.
- **Fabrication ou création :** le vendeur propose ses propres produits. Il doit organiser la production et la qualité.
- **Commande auprès d'un fournisseur :** le vendeur recueille une demande puis s'approvisionne selon un fonctionnement défini à l'avance. Il doit annoncer honnêtement les délais et vérifier la disponibilité.
- **Vente de services :** le vendeur commercialise une compétence ou une prestation, par exemple une création graphique ou un accompagnement.

Aucun modèle n'est automatiquement rentable. Le choix dépend notamment du temps disponible, des compétences, des ressources, du produit et des risques que l'on peut supporter.

### Petit exemple

Miora habite à Ambanja et souhaite tester la vente d'accessoires. Elle hésite entre acheter un stock important dès le début ou commencer par présenter quelques produits qu'elle peut réellement obtenir auprès d'un fournisseur local. Pour limiter le risque, elle décide d'abord d'observer la demande et de vérifier les conditions d'approvisionnement avant de s'engager.

Cet exemple est fictif : il illustre une démarche prudente et ne constitue pas une promesse de résultat.

## Module 3 — Connaître son marché et ses clients

Avant de choisir un produit, il faut comprendre à qui il pourrait être utile.

Posez-vous ces questions :
- Quel problème ou quel besoin le produit peut-il satisfaire ?
- Qui pourrait l'acheter ?
- Dans quelle localité se trouvent ces personnes ?
- Comment achètent-elles actuellement ?
- Qu'est-ce qui pourrait les rassurer ou les empêcher d'acheter ?
- Existe-t-il déjà plusieurs vendeurs proposant une offre similaire ?

Vous pouvez commencer par observer les discussions publiques, les commerces de votre zone et les questions que les clients posent. Le plus important est de distinguer un simple « j'aime » d'un intérêt réel pour l'achat.

### Exercice d'observation

Choisissez un produit courant. Interrogez quelques personnes de votre entourage qui pourraient réellement l'utiliser. Demandez-leur quel besoin elles cherchent à satisfaire, comment elles se procurent actuellement ce produit et ce qui compte le plus dans leur décision. Ne présentez pas leurs réponses comme une étude représentative de toute la population.

## Module 4 — Choisir un canal de départ

Un canal de vente est l'endroit où vous présentez votre offre et échangez avec les clients.

Exemples :
- **Facebook :** utile pour présenter des produits, publier des informations et participer à des communautés, dans le respect des règles de chaque page ou groupe.
- **WhatsApp :** utile pour discuter directement, répondre aux questions et confirmer les commandes.
- **Instagram ou TikTok :** peuvent servir à faire découvrir des produits avec des contenus visuels.
- **Site ou marketplace :** peuvent offrir d'autres possibilités, mais demandent de vérifier les coûts, les règles, les moyens de paiement et la disponibilité des services à Madagascar.

Pour débuter, mieux vaut maîtriser un canal principal et assurer un bon suivi plutôt que de se disperser partout. Les fonctionnalités des plateformes évoluent : consultez toujours leurs informations officielles avant de vous engager.

## Module 5 — Les premiers réflexes de confiance et de prudence

Un vendeur professionnel :
- décrit honnêtement le produit et ses limites ;
- annonce clairement le prix et les conditions de livraison ;
- confirme la disponibilité avant d'accepter une commande ;
- ne prétend pas avoir un stock qu'il ne possède pas ;
- vérifie un paiement dans son propre compte ou auprès du service concerné, au lieu de se fier uniquement à une capture d'écran ;
- protège les informations personnelles de ses clients ;
- garde une trace simple des commandes et des dépenses.

Avant d'investir, prenez le temps de vérifier le fournisseur, la qualité, les coûts, les conditions de livraison et les éventuelles règles applicables au produit. Pour une importation, les formalités, frais, restrictions et délais doivent être confirmés auprès des sources compétentes et de professionnels vérifiés. Cette initiation ne constitue pas un guide d'importation.

## Atelier pratique — Votre première idée de vente

Choisissez un produit ou un service que vous connaissez. Répondez par écrit :

1. Quel est le produit ou service ?
2. À quel type de client pourrait-il être utile ?
3. Quel besoin cherche-t-il à satisfaire ?
4. Où pourriez-vous rencontrer ces clients ?
5. Comment pourriez-vous vérifier leur intérêt avant de dépenser de l'argent ?
6. Quels éléments devez-vous vérifier avant d'accepter une commande ?

Votre objectif n'est pas encore de lancer une boutique. Il est de formuler une idée claire et de vérifier qu'elle mérite une étude plus approfondie.

## Quiz de fin

**1. La vente en ligne consiste uniquement à publier une photo ?**  
A. Oui.  
B. Non, elle comprend aussi les échanges, la commande, le paiement, la livraison et le suivi.

**2. Que faut-il faire avant d'investir dans un stock important ?**  
A. Vérifier la demande, les coûts et les risques.  
B. Acheter le plus possible.  
C. Copier un concurrent sans réfléchir.

**3. Quel est l'avantage de commencer avec un canal principal bien maîtrisé ?**  
A. Ne jamais répondre aux clients.  
B. Éviter la dispersion et assurer le suivi.  
C. Garantir automatiquement des ventes.

**4. Une capture d'écran de paiement suffit-elle toujours à confirmer un encaissement ?**  
A. Oui.  
B. Non, il faut vérifier le paiement dans le compte ou le service concerné.

**5. Une activité de vente en ligne garantit-elle un revenu ?**  
A. Oui, dans tous les cas.  
B. Non, les résultats dépendent de nombreux facteurs et comportent des risques.

### Corrigé
1. B · 2. A · 3. B · 4. B · 5. B.

## Conclusion — Passer de l'idée à une activité organisée

Vous avez découvert les étapes essentielles de la vente en ligne, plusieurs modèles économiques, l'importance de l'étude des clients et les premiers réflexes de confiance.

La formation complète **« La vente en ligne de A à Z »** de Nelsty Madagascar approfondit les études de marché, la construction du modèle économique, les fournisseurs, le calcul de rentabilité, la création de boutique, Facebook et WhatsApp Business, le marketing, la relation client, la gestion des opérations, l'analyse des performances et l'importation de Chine vers Madagascar.

Elle comprend également des exercices approfondis et des outils professionnels. Les annexes, modèles opérationnels, méthodes détaillées, calculs avancés et parcours d'importation sont réservés au programme complet.

**À retenir :** commencez par comprendre le client, vérifiez la demande et les coûts, puis avancez étape par étape. Aucune formation ne peut garantir un revenu ; la préparation et l'exécution comptent.

**NELSTY MADAGASCAR — APPRENDRE • AGIR • RÉUSSIR**

$vente_lesson$,
    true
  )
  on conflict (formation_id) do update
    set titre = excluded.titre,
        contenu_markdown = excluded.contenu_markdown,
        actif = true,
        updated_at = now();
end $$;
