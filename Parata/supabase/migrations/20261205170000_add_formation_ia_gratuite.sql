-- PARATA / Nelsty Madagascar
-- Ajout idempotent de la formation gratuite de découverte IA.
-- Le parcours gratuit reste volontairement introductif ; les contenus avancés restent réservés aux offres payantes.

do $$
declare
  v_formation_id uuid;
begin
  insert into public.formations (slug, titre, description, prix_ariary, actif)
  values (
    'intelligence-artificielle',
    'Premiers pas avec l’intelligence artificielle',
    'Découvrez les bases de l’IA, ses usages courants, une première méthode pour rédiger une demande et les règles essentielles de prudence.',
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
    'Parcours découverte en ligne : notions de base, premiers usages, exercice et quiz.'
  )
  on conflict (formation_id, niveau) do update
    set prix_ariary = 0,
        description = excluded.description;

  insert into public.lecons_gratuites (formation_id, titre, contenu_markdown, actif)
  values (
    v_formation_id,
    'Découverte — Premiers pas avec l’intelligence artificielle',
    $ia_lesson$
    ,
    true
  )
  on conflict (formation_id) do update
    set titre = excluded.titre,
        contenu_markdown = excluded.contenu_markdown,
        actif = true,
        updated_at = now();
end $$;
