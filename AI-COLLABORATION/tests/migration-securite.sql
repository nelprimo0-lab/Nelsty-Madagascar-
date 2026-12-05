\set ON_ERROR_STOP 0
\pset footer off
\echo '== T1 prix après migration'
select f.slug, o.niveau, o.prix_ariary, o.description from offres o join formations f on f.id=o.formation_id order by f.slug, niveau_rang(o.niveau);
\echo '== T2 lecons gratuites (3 attendues)'
select f.slug, l.titre, length(l.contenu_markdown) from lecons_gratuites l join formations f on f.id=l.formation_id ;
\echo '== T3 niveau_rang'
select n, niveau_rang(n) from (values ('gratuit'),('basic'),('accelere'),('premium'),('inconnu'),(null)) v(n);
\echo '== T4 anon : offres (0 attendu), formations (3), lecons (erreur attendue)'
set role anon; select set_config('request.jwt.claim.sub','',false);
select count(*) as offres_anon from offres;
select count(*) as formations_anon from formations;
select count(*) from lecons_gratuites;
\echo '== T5 anon : RPC gratuite (erreur attendue)'
select obtenir_formation_gratuite((select id from offres limit 1));
reset role;
\echo '== T6 authentifié u3 sans accès : offres visibles (15 attendues), lecons 0'
set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
select count(*) as offres_auth from offres;
select count(*) as lecons_sans_acces from lecons_gratuites;
\echo '== T7 u3 : RPC sur offre basic (refus attendu)'
select obtenir_formation_gratuite((select o.id from offres o where o.niveau='basic' and o.formation_id='00000000-0000-0000-0000-0000000000a2'));
\echo '== T8 u3 : RPC gratuite formation a2 -> accès gratuit'
reset role; select id as free_a2 from offres where niveau='gratuit' and formation_id='00000000-0000-0000-0000-0000000000a2' \gset
set role authenticated;
select obtenir_formation_gratuite(:'free_a2');
select niveau from acces where user_id=auth.uid();
select f.slug from lecons_gratuites l join formations f on f.id=l.formation_id;
select count(*) as fichiers_payants_visibles_gratuit from fichiers;
\echo '== T9 u3 : tentative d insertion directe dans acces / fichiers (refus attendu)'
insert into acces(user_id, formation_id, niveau) values (auth.uid(),'00000000-0000-0000-0000-0000000000a1','premium');
insert into fichiers(formation_id,titre,storage_path,niveau_min) values ('00000000-0000-0000-0000-0000000000a2','x','x','basic');
update offres set prix_ariary=1 where niveau='basic';
select count(*) as offres_a_1_ar from offres where prix_ariary=1;
\echo '== T10 u1 Basic demande gratuit sur a1 : reste basic, voit 1 fichier'
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
reset role; select id as free_a1 from offres where niveau='gratuit' and formation_id='00000000-0000-0000-0000-0000000000a1' \gset
set role authenticated;
select obtenir_formation_gratuite(:'free_a1');
select niveau from acces where user_id=auth.uid();
select niveau_min from fichiers order by niveau_rang(niveau_min);
select count(*) as lecon_basic from lecons_gratuites;
\echo '== T11 u2 Premium demande gratuit : reste premium, 3 fichiers'
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
select obtenir_formation_gratuite(:'free_a1');
select niveau from acces where user_id=auth.uid();
select count(*) as fichiers_premium from fichiers;
\echo '== T12 admin lit toutes les lecons (3)'
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000009',false);
select count(*) from lecons_gratuites;
reset role;
\echo '== T13 offre gratuite sur formation inactive (aucune attendue) / fichiers inchangés'
select count(*) from offres o join formations f on f.id=o.formation_id where o.niveau='gratuit' and not f.actif;
select count(*) as fichiers_total, count(*) filter (where niveau_min='gratuit') as fichiers_gratuits from fichiers;
\echo '== T14 RPC sur offre gratuite rendue payante par erreur (refus attendu)'
update offres set prix_ariary=500 where id=:'free_a2';
set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false);
select obtenir_formation_gratuite(:'free_a2');
reset role; update offres set prix_ariary=0 where id=:'free_a2';
