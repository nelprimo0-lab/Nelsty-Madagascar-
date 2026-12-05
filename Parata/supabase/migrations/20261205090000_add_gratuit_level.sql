-- PARATA: add a separately protected free discovery tier.
-- Review and apply only after the three free PDFs have been uploaded to the private
-- Supabase Storage bucket "formations". This migration does not upload files.

begin;

-- Extend the accepted access levels without changing paid-tier prices.
alter table public.offres drop constraint if exists offres_niveau_check;
alter table public.offres add constraint offres_niveau_check
  check (niveau = any (array['gratuit'::text, 'basic'::text, 'accelere'::text, 'premium'::text]));

alter table public.fichiers drop constraint if exists fichiers_niveau_min_check;
alter table public.fichiers add constraint fichiers_niveau_min_check
  check (niveau_min = any (array['gratuit'::text, 'basic'::text, 'accelere'::text, 'premium'::text]));

alter table public.acces drop constraint if exists acces_niveau_check;
alter table public.acces add constraint acces_niveau_check
  check (niveau = any (array['gratuit'::text, 'basic'::text, 'accelere'::text, 'premium'::text]));

-- There are currently no duplicate (formation_id, niveau) pairs.
create unique index if not exists offres_formation_niveau_uidx
  on public.offres (formation_id, niveau);

-- Fail closed for unknown levels. Existing RLS policies compare these ranks
-- for both the public.fichiers catalogue and the private Storage bucket.
create or replace function public.niveau_rang(n text)
returns integer
language sql
immutable
as $function$
  select case n
    when 'gratuit' then 0
    when 'basic' then 1
    when 'accelere' then 2
    when 'premium' then 3
    else -1
  end
$function$;

-- Only the explicit gratuit offer at 0 Ar can be claimed through this RPC.
-- Existing paid access is never downgraded by claiming the free offer.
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

-- Add a free offer to each active course, preserving every paid offer.
insert into public.offres (formation_id, niveau, prix_ariary, description)
select f.id, 'gratuit', 0,
       'Introduction, premier cours PDF et exercice pratique.'
from public.formations f
where f.actif = true
on conflict (formation_id, niveau) do nothing;

-- Register the discovery PDFs after they have been uploaded to the private bucket.
insert into public.fichiers (formation_id, titre, storage_path, niveau_min, ordre)
select f.id, v.titre, v.storage_path, 'gratuit', 0
from (values
  ('marketing-digital', 'Découverte gratuite — Marketing digital', 'marketing-digital/gratuit/01-marketing-digital.pdf'),
  ('gestion-page-facebook', 'Découverte gratuite — Gestion de page Facebook', 'gestion-page-facebook/gratuit/02-gestion-page-facebook.pdf'),
  ('community-management', 'Découverte gratuite — Community Management', 'community-management/gratuit/03-community-management.pdf')
) as v(slug, titre, storage_path)
join public.formations f on f.slug = v.slug and f.actif = true
where not exists (
  select 1 from public.fichiers fi
  where fi.formation_id = f.id and fi.storage_path = v.storage_path
);

commit;
