-- Réplique locale minimale du schéma de production (relevé en lecture seule le 05/12/2026).
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;
create table public.profiles(id uuid primary key, nom text, telephone text, is_admin boolean not null default false, created_at timestamptz not null default now(), email text);
create table public.formations(id uuid primary key default gen_random_uuid(), slug text not null unique, titre text not null, description text, prix_ariary integer not null default 0, image_url text, actif boolean not null default true, created_at timestamptz not null default now());
create table public.offres(id uuid primary key default gen_random_uuid(), formation_id uuid not null references public.formations(id), niveau text not null, prix_ariary integer not null, description text,
  constraint offres_formation_id_niveau_key unique(formation_id, niveau),
  constraint offres_niveau_check check (niveau = any (array['basic','accelere','premium'])),
  constraint offres_prix_ariary_check check (prix_ariary >= 0));
create table public.acces(user_id uuid not null, formation_id uuid not null references public.formations(id), commande_id uuid, granted_at timestamptz not null default now(), niveau text not null default 'basic',
  primary key(user_id, formation_id), constraint acces_niveau_check check (niveau = any (array['basic','accelere','premium'])));
create table public.fichiers(id uuid primary key default gen_random_uuid(), formation_id uuid not null references public.formations(id), titre text not null, storage_path text not null, ordre integer not null default 0, niveau_min text not null default 'basic'
  , constraint fichiers_niveau_min_check check (niveau_min = any (array['basic','accelere','premium'])));
create function public.is_admin() returns boolean language sql stable security definer set search_path to 'public' as $$ select coalesce((select is_admin from public.profiles where id = auth.uid()), false) $$;
create function public.niveau_rang(n text) returns integer language sql immutable as $$ select case n when 'basic' then 1 when 'accelere' then 2 when 'premium' then 3 else 0 end $$;
create function public.obtenir_formation_gratuite(p_offre_id uuid) returns void language plpgsql security definer set search_path to 'public' as $$ begin raise exception 'ancienne version'; end $$;
grant all on all tables in schema public to anon, authenticated, service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;
alter table public.offres enable row level security; alter table public.formations enable row level security; alter table public.acces enable row level security; alter table public.fichiers enable row level security; alter table public.profiles enable row level security;
create policy "formations: gestion admin" on public.formations for all using (is_admin()) with check (is_admin());
create policy "formations: lecture publique" on public.formations for select using (actif or is_admin());
create policy "offres: gestion admin" on public.offres for all using (is_admin()) with check (is_admin());
create policy "offres: lecture publique" on public.offres for select using (true);
create policy "acces: lecture" on public.acces for select using ((user_id = auth.uid()) or is_admin());
create policy "fichiers: gestion admin" on public.fichiers for all using (is_admin()) with check (is_admin());
create policy "fichiers: lecture si accès" on public.fichiers for select using (is_admin() or exists (select 1 from acces a where a.user_id = auth.uid() and a.formation_id = fichiers.formation_id and niveau_rang(a.niveau) >= niveau_rang(fichiers.niveau_min)));
-- Données de test reproduisant la production (prix actuels).
insert into public.formations(id, slug, titre, actif) values
 ('00000000-0000-0000-0000-0000000000a1','marketing-digital','Marketing digital',true),
 ('00000000-0000-0000-0000-0000000000a2','gestion-page-facebook','Gestion de page Facebook',true),
 ('00000000-0000-0000-0000-0000000000a3','community-management','Community Management',true),
 ('00000000-0000-0000-0000-0000000000a4','graphisme-design','Graphisme design',false);
insert into public.offres(formation_id, niveau, prix_ariary) values
 ('00000000-0000-0000-0000-0000000000a1','basic',15000),('00000000-0000-0000-0000-0000000000a1','accelere',30000),('00000000-0000-0000-0000-0000000000a1','premium',50000),
 ('00000000-0000-0000-0000-0000000000a2','basic',15000),('00000000-0000-0000-0000-0000000000a2','accelere',25000),('00000000-0000-0000-0000-0000000000a2','premium',35000),
 ('00000000-0000-0000-0000-0000000000a3','basic',20000),('00000000-0000-0000-0000-0000000000a3','accelere',40000),('00000000-0000-0000-0000-0000000000a3','premium',60000),
 ('00000000-0000-0000-0000-0000000000a4','basic',15000),('00000000-0000-0000-0000-0000000000a4','accelere',30000),('00000000-0000-0000-0000-0000000000a4','premium',50000);
insert into public.fichiers(formation_id, titre, storage_path, niveau_min)
 select f.id, n||' '||f.slug, f.slug||'/'||n||'.pdf', n from public.formations f cross join (values ('basic'),('accelere'),('premium')) v(n) where f.actif;
-- Utilisateurs : u1 Basic, u2 Premium, u3 nouveau, u9 admin
insert into public.profiles(id, is_admin) values ('00000000-0000-0000-0000-000000000009', true);
insert into public.acces(user_id, formation_id, niveau) values
 ('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-0000000000a1','basic'),
 ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-0000000000a1','premium');
