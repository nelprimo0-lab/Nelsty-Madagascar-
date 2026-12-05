-- Align the file metadata policy with niveau_rang() privileges:
-- anonymous visitors must not evaluate the policy; authenticated users retain access checks.
drop policy if exists "fichiers: lecture si accès" on public.fichiers;
create policy "fichiers: lecture si accès"
on public.fichiers
for select
to authenticated
using (
  (select public.is_admin())
  or exists (
    select 1
    from public.acces a
    where a.user_id = (select auth.uid())
      and a.formation_id = fichiers.formation_id
      and public.niveau_rang(a.niveau) >= public.niveau_rang(fichiers.niveau_min)
  )
);
