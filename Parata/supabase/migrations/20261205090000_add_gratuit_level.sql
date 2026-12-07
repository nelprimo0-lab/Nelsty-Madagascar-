-- PARATA — formule gratuite textuelle, protégée par RLS.
-- Cette migration prépare le schéma et les contenus. Elle n'est pas appliquée en production.

-- Autoriser le niveau gratuit pour les offres et les accès étudiants.
alter table public.offres drop constraint if exists offres_niveau_check;
alter table public.offres add constraint offres_niveau_check
  check (niveau = any (array['gratuit'::text, 'basic'::text, 'accelere'::text, 'premium'::text]));

alter table public.acces drop constraint if exists acces_niveau_check;
alter table public.acces add constraint acces_niveau_check
  check (niveau = any (array['gratuit'::text, 'basic'::text, 'accelere'::text, 'premium'::text]));

-- La contrainte unique existante offres_formation_id_niveau_key suffit pour l'UPSERT.

-- Les fichiers téléchargeables restent payants : la contrainte fichiers_niveau_min_check
-- et les 12 enregistrements existants ne sont pas modifiés.
create or replace function public.niveau_rang(n text)
returns integer
language sql
immutable
set search_path = pg_catalog
as $function$
  select case n
    when 'gratuit' then 0
    when 'basic' then 1
    when 'accelere' then 2
    when 'premium' then 3
    else -1
  end
$function$;

-- Cette fonction est appelée par les policies de fichiers/Storage côté utilisateur connecté.
-- Ne pas laisser PUBLIC/anon l'exécuter directement via l'API RPC.
revoke all on function public.niveau_rang(text) from public, anon;
grant execute on function public.niveau_rang(text) to authenticated, service_role;

-- Contenus textuels servis uniquement aux étudiants ayant un accès à la formation.
create table if not exists public.lecons_gratuites (
  formation_id uuid primary key references public.formations(id) on delete cascade,
  titre text not null,
  contenu_markdown text not null,
  actif boolean not null default true,
  updated_at timestamptz not null default now()
);
create index if not exists lecons_gratuites_actif_idx
  on public.lecons_gratuites (actif, formation_id);

alter table public.lecons_gratuites enable row level security;
revoke all on table public.lecons_gratuites from anon, public;
grant select on table public.lecons_gratuites to authenticated;
grant all on table public.lecons_gratuites to service_role;

drop policy if exists "lecons gratuites: lecture avec accès" on public.lecons_gratuites;
create policy "lecons gratuites: lecture avec accès"
on public.lecons_gratuites
for select
to authenticated
using (
  actif = true
  and (
    (select public.is_admin())
    or exists (
      select 1
      from public.acces a
      where a.user_id = (select auth.uid())
        and a.formation_id = lecons_gratuites.formation_id
    )
  )
);

-- La RPC n'accepte que l'offre explicitement gratuite à 0 Ar.
-- Elle ne rétrograde jamais un accès déjà supérieur.
create or replace function public.obtenir_formation_gratuite(p_offre_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_offre public.offres;
  v_actif boolean;
begin
  if auth.uid() is null then
    raise exception 'Connexion requise';
  end if;

  select * into v_offre
  from public.offres
  where id = p_offre_id
  for share;

  if not found
     or v_offre.niveau <> 'gratuit'
     or v_offre.prix_ariary <> 0 then
    raise exception 'Cette offre gratuite est invalide';
  end if;

  select actif into v_actif
  from public.formations
  where id = v_offre.formation_id;

  if not coalesce(v_actif, false) then
    raise exception 'Formation indisponible';
  end if;

  insert into public.acces (user_id, formation_id, niveau)
  values (auth.uid(), v_offre.formation_id, 'gratuit')
  on conflict (user_id, formation_id) do update
    set niveau = case
      when public.niveau_rang(excluded.niveau) > public.niveau_rang(acces.niveau)
        then excluded.niveau
      else acces.niveau
    end;
end;
$function$;

revoke all on function public.obtenir_formation_gratuite(uuid) from public, anon;
grant execute on function public.obtenir_formation_gratuite(uuid) to authenticated;

-- Parcours de conviction : les tarifs ne sont lisibles qu'après connexion.
-- Remplace la lecture publique (anon) des offres par une lecture réservée aux comptes connectés.
-- La gestion admin ("offres: gestion admin") est inchangée.
drop policy if exists "offres: lecture publique" on public.offres;
drop policy if exists "offres: lecture membres" on public.offres;
create policy "offres: lecture membres"
on public.offres
for select
to authenticated
using (true);

-- Offres gratuites pour les trois formations prévues, sans toucher aux offres payantes.
insert into public.offres (formation_id, niveau, prix_ariary, description)
select f.id, 'gratuit', 0,
       'Introduction, première leçon textuelle et exercice pratique.'
from public.formations f
where f.actif = true
  and f.slug in ('marketing-digital', 'gestion-page-facebook', 'community-management')
on conflict (formation_id, niveau) do update
set prix_ariary = 0,
    description = excluded.description;

-- Tarifs communs des trois parcours payants, selon la grille validée.
update public.offres o
set prix_ariary = case o.niveau
      when 'basic' then 15000
      when 'accelere' then 35000
      when 'premium' then 60000
    end,
    description = case o.niveau
      when 'basic' then 'Accès aux supports du niveau Basic.'
      when 'accelere' then 'Accès aux supports Basic et Accéléré.'
      when 'premium' then 'Tous les supports de formation. Sans accompagnement individuel.'
    end
from public.formations f
where o.formation_id = f.id
  and f.actif = true
  and f.slug in ('marketing-digital', 'gestion-page-facebook', 'community-management')
  and o.niveau in ('basic', 'accelere', 'premium');

-- Les contenus sont stockés en texte Markdown dans Postgres, jamais dans Storage.
insert into public.lecons_gratuites (formation_id, titre, contenu_markdown, actif)
select f.id, v.titre, v.contenu, true
from public.formations f
join (values
(
  'marketing-digital',
  'Découverte — Marketing digital',
  $marketing$
# Marketing digital — Découverte gratuite

## Présentation
Le marketing digital regroupe les actions qui utilisent les outils numériques pour faire connaître une activité, comprendre ses clients, présenter une offre et développer les ventes ou les demandes de service. Il ne consiste pas seulement à publier sur Facebook : il faut partir d'un objectif et répondre à un besoin réel.

### Objectifs
À la fin de cette découverte, vous pourrez :
- expliquer simplement ce qu'est le marketing digital ;
- distinguer un objectif commercial d'une simple publication ;
- identifier un client cible ;
- choisir un canal numérique adapté ;
- préparer une première action mesurable.

## Leçon 1 — Comprendre les bases du marketing digital

### 1. Partir du besoin du client
Une activité ne vend pas seulement un produit : elle apporte une réponse à un besoin. Avant de communiquer, posez-vous trois questions :
1. Quel problème ou quel besoin mon produit ou service aide-t-il à résoudre ?
2. Qui rencontre ce besoin ?
3. Pourquoi cette personne choisirait-elle mon offre plutôt qu'une autre ?

**Exemple local :** une petite entreprise qui vend du cacao transformé ne doit pas publier uniquement « Cacao disponible ». Elle peut préciser le type de produit, son usage, son format, la zone de livraison et la manière de commander.

### 2. Les principaux canaux numériques
- **Réseaux sociaux :** faire découvrir l'activité, échanger et créer une relation.
- **Messagerie :** répondre aux questions, conseiller et prendre les commandes.
- **Site ou page de présentation :** réunir les informations utiles et rassurer.
- **Moteurs de recherche :** aider les personnes qui cherchent déjà un produit ou un service à trouver l'entreprise.
- **Email :** communiquer directement avec des clients qui ont accepté de recevoir des informations.

Un canal n'est pas efficace par sa popularité seule. Il doit correspondre aux habitudes du public visé et aux moyens disponibles.

### 3. Les quatre étapes d'une action simple
1. **Attirer :** présenter un besoin, une idée utile ou un produit.
2. **Intéresser :** expliquer clairement la valeur de l'offre.
3. **Faire agir :** proposer une action précise (écrire, appeler, visiter, commander).
4. **Fidéliser :** assurer le suivi, écouter les retours et garder le contact avec l'accord du client.

### 4. Mesurer pour progresser
Choisissez un indicateur lié à votre objectif :
- visibilité : portée ou vues ;
- intérêt : commentaires, enregistrements ou clics ;
- demandes : messages et appels reçus ;
- ventes : commandes réellement confirmées.

Les mentions « J'aime » ne prouvent pas à elles seules qu'une campagne a généré des ventes.

## Exemple pratique
Une petite boutique d'Ambanja vend du cacao transformé. Son objectif est de recevoir des demandes de commande. Elle publie une photo réelle, précise le format, le prix, la disponibilité et la zone de livraison, puis invite les personnes intéressées à envoyer un message. Après sept jours, elle compte les demandes sérieuses et les commandes confirmées.

## Exercice pratique — Construire son premier mini-plan
Choisissez une petite entreprise réelle ou fictive et répondez :
1. Nom et activité :
2. Produit ou service principal :
3. Client cible (qui et où ?) :
4. Besoin auquel l'offre répond :
5. Canal numérique choisi et raison :
6. Message de publication (maximum 60 mots) :
7. Action attendue du lecteur :
8. Indicateur à observer pendant 7 jours :

### Critères d'autoévaluation
Votre travail est satisfaisant si le client cible est précis, le besoin est clair, le canal est cohérent, le message donne une information concrète et l'indicateur permet de mesurer le résultat.

## À retenir
Le marketing digital commence par la compréhension du client. Les outils viennent ensuite. Une action simple, ciblée et mesurée vaut mieux qu'une série de publications sans objectif.
$marketing$
),
(
  'gestion-page-facebook',
  'Découverte — Gestion de page Facebook',
  $facebook$
# Gestion de page Facebook — Découverte gratuite

## Présentation
Une page Facebook professionnelle permet à une entreprise, une association ou un porteur de projet de présenter son activité et de communiquer avec son public. La créer ne suffit pas : elle doit être claire, à jour, active et administrée de manière sécurisée.

### Objectifs
À la fin de cette découverte, vous pourrez :
- distinguer un profil personnel d'une page ;
- identifier les informations essentielles d'une page professionnelle ;
- préparer une publication commerciale claire ;
- adopter quelques règles de sécurité et de réponse aux abonnés.

## Leçon 1 — Comprendre et bien gérer une page professionnelle

### 1. Profil et page : deux usages différents
Un profil représente une personne et sert à ses relations personnelles. Une page représente une activité, une marque, une organisation ou une personnalité publique. Elle est conçue pour communiquer avec un public et proposer des outils de gestion et de statistiques.

Les interfaces et fonctionnalités de Facebook évoluent. Les noms des menus peuvent donc varier selon l'appareil, le compte et les mises à jour.

### 2. Les éléments essentiels d'une page
- **Nom :** reconnaissable et cohérent avec l'activité.
- **Photo de profil :** logo ou symbole lisible, même en petit format.
- **Photo de couverture :** visuel qui présente l'activité sans surcharger.
- **Description :** phrase simple qui explique ce que l'on propose et à qui.
- **Coordonnées :** moyen de contact réellement utilisé.
- **Localisation et horaires :** à renseigner lorsqu'ils sont utiles et exacts.
- **Bouton d'action :** choisir une action que l'entreprise peut réellement traiter.

Une page incomplète ou contenant des informations contradictoires peut réduire la confiance.

### 3. Organiser les rôles et protéger l'accès
- Utilisez des comptes personnels authentiques pour attribuer les accès.
- Donnez à chaque collaborateur uniquement les autorisations nécessaires.
- Activez l'authentification à deux facteurs lorsque disponible.
- Ne partagez jamais un mot de passe par message.
- Retirez les accès d'une personne qui ne travaille plus sur la page.
- Vérifiez régulièrement les personnes et les appareils ayant accès.

Ne confondez pas l'accès à une page et la propriété du compte personnel qui l'administre.

### 4. Préparer une publication commerciale
Avant de rédiger, choisissez un objectif unique : faire connaître un produit, annoncer une disponibilité, recevoir des demandes, informer d'un événement ou orienter vers un point de vente.

Une publication claire peut suivre cette structure :
1. **Accroche :** attirer l'attention sans exagération.
2. **Offre :** nommer précisément le produit ou service.
3. **Bénéfice :** expliquer ce que le client peut en retirer.
4. **Informations pratiques :** prix, disponibilité, zone, horaires ou conditions utiles.
5. **Appel à l'action :** indiquer clairement comment contacter ou commander.

Utilisez une image nette, pertinente et autorisée. Le produit doit être visible. Évitez les textes trop petits, les montages trompeurs et les photos qui ne représentent pas réellement l'offre.

### 5. Publier et assurer le suivi
Après publication :
- vérifiez que le texte et le visuel s'affichent correctement ;
- répondez avec courtoisie et exactitude ;
- ne demandez pas de données sensibles en commentaire public ;
- notez les questions fréquentes pour améliorer les prochaines publications ;
- corrigez rapidement une information erronée.

## Exemple pratique
**Activité :** vente de miel local.  
**Objectif :** recevoir des demandes de prix et de disponibilité.  
**Message :** « Vous recherchez du miel local pour la maison ? Nos pots sont disponibles cette semaine. Écrivez-nous en message privé pour connaître les formats, les prix et les possibilités de retrait à Ambanja. »  
Adaptez toujours le message aux stocks, aux prix et aux modalités réellement disponibles.

## Exercice pratique — Rédiger une publication
Imaginez une page Facebook pour une petite entreprise de votre commune. Préparez :
1. Nom de la page :
2. Activité présentée en une phrase :
3. Public visé :
4. Objectif de la publication :
5. Texte de publication (50 à 80 mots) :
6. Visuel à utiliser (décrivez-le) :
7. Appel à l'action :
8. Trois questions auxquelles l'administrateur doit être prêt à répondre :

### Critères d'autoévaluation
La publication doit être compréhensible, honnête, adaptée au public, comporter les informations pratiques nécessaires et proposer une action claire.

## À retenir
Une page professionnelle est une vitrine et un espace de relation. Sa qualité dépend autant des informations, de la sécurité et du suivi que du nombre de publications.
$facebook$
),
(
  'community-management',
  'Découverte — Community Management',
  $community$
# Community Management — Découverte gratuite

## Présentation
Le community management consiste à organiser la présence d'une organisation sur les espaces numériques et à entretenir une relation utile avec sa communauté. Le community manager ne se limite pas à publier : il prépare les contenus, échange avec les personnes, modère les discussions et observe les résultats.

### Objectifs
À la fin de cette découverte, vous pourrez :
- expliquer les principales responsabilités du community manager ;
- distinguer création de contenu, animation et modération ;
- préparer trois idées de publications cohérentes ;
- organiser ces idées dans un mini-calendrier.

## Leçon 1 — Découvrir le rôle du community manager

### 1. Comprendre la mission
Le community manager contribue à faire vivre la présence numérique d'une marque, d'une entreprise ou d'une association. Ses missions dépendent du contrat, des objectifs et des moyens disponibles.

Ses activités peuvent comprendre :
- comprendre l'organisation, ses offres et son public ;
- proposer des thèmes de contenu ;
- rédiger et préparer des visuels ;
- programmer ou publier les contenus selon les accès autorisés ;
- répondre aux commentaires et messages dans le cadre défini ;
- signaler les demandes sensibles ou les réclamations ;
- modérer les contenus qui enfreignent les règles de la communauté ;
- suivre les indicateurs et proposer des améliorations.

Il ne doit pas inventer des informations, promettre un résultat commercial garanti ou répondre à une question spécialisée au-delà de ses compétences.

### 2. Définir le ton et les règles de réponse
Avant de répondre au nom d'une organisation, clarifiez :
- le ton : professionnel, chaleureux, institutionnel ou pédagogique ;
- les sujets auxquels vous pouvez répondre ;
- les informations à vérifier auprès du responsable ;
- les délais de réponse attendus ;
- les situations à transmettre au responsable.

En cas de plainte, évitez les disputes publiques. Reconnaissez le problème, demandez les éléments nécessaires par un canal approprié et transmettez le dossier à la personne compétente.

### 3. Distinguer trois dimensions
- **Contenu :** ce que l'organisation publie pour informer, expliquer ou présenter son activité.
- **Animation :** les échanges qui encouragent une relation respectueuse avec la communauté.
- **Modération :** l'application des règles pour limiter les insultes, le spam, les arnaques et les contenus inappropriés.

## Leçon 2 — Préparer un mini-calendrier éditorial

### 1. Pourquoi planifier ?
Un calendrier éditorial aide à varier les sujets, éviter les publications improvisées et vérifier que chaque contenu sert un objectif. Il doit rester réaliste : mieux vaut un rythme régulier que l'équipe peut tenir qu'un programme trop ambitieux.

### 2. Trois catégories de contenu pour débuter
1. **Informer :** horaires, nouveautés, disponibilité, annonces vérifiées.
2. **Conseiller :** astuces, réponses aux questions fréquentes, explications.
3. **Créer le lien :** coulisses, témoignages autorisés, questions ouvertes et vie de l'organisation.

La proportion dépend de l'activité et des attentes de la communauté.

### 3. Les colonnes d'un calendrier simple
Pour chaque publication, notez :
- date prévue ;
- objectif ;
- public visé ;
- thème et format ;
- texte ou message principal ;
- visuel nécessaire ;
- personne responsable ;
- statut (à préparer, à valider, prêt, publié) ;
- résultat à observer.

### 4. Vérifier avant de publier
Posez-vous cinq questions :
1. L'information est-elle exacte et à jour ?
2. Le contenu respecte-t-il l'image et les règles de l'organisation ?
3. Les images, textes et témoignages sont-ils autorisés ?
4. Le message est-il compréhensible sur téléphone ?
5. L'appel à l'action est-il clair et réalisable ?

## Exemple pratique — Mini-calendrier
- **Lundi — Informer :** présenter un produit ou service disponible (photo + texte).
- **Mercredi — Conseiller :** partager une astuce utile liée à l'activité (visuel explicatif).
- **Vendredi — Créer le lien :** poser une question pertinente à la communauté (question courte).

Cet exemple est un point de départ, pas une fréquence obligatoire.

## Exercice pratique — Trois publications
Choisissez une entreprise ou une association réelle ou fictive. Préparez trois publications pour une semaine :

**Publication 1 — Informer**
- Sujet :
- Public :
- Texte :
- Visuel :

**Publication 2 — Conseiller**
- Sujet :
- Conseil vérifiable :
- Texte :
- Visuel :

**Publication 3 — Créer le lien**
- Question ou sujet :
- Texte :
- Réponse ou suivi à prévoir :

Puis indiquez pour chaque publication son objectif et un indicateur simple à observer (portée, commentaires pertinents, messages reçus ou clics selon l'objectif).

### Critères d'autoévaluation
Les trois publications doivent avoir des objectifs différents, être adaptées au public, respecter les informations disponibles et pouvoir être produites avec les ressources de l'organisation.

## À retenir
Un bon community manager relie stratégie, contenu, conversation et analyse. La régularité est utile lorsqu'elle sert une intention claire et une relation de confiance.
$community$
)
) as v(slug, titre, contenu)
  on f.slug = v.slug
where f.actif = true
on conflict (formation_id) do update
set titre = excluded.titre,
    contenu_markdown = excluded.contenu_markdown,
    actif = true,
    updated_at = now();
