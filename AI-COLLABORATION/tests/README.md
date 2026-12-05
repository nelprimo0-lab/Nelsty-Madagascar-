# Tests du parcours de conviction (Claude, 05/12/2026)

Aucun de ces tests n'utilise la base Supabase de production.

## Base de données (réplique locale PostgreSQL 16)
1. `replica-schema-production.sql` : réplique minimale du schéma de production (tables, contraintes, RLS, prix actuels), relevée en lecture seule.
2. Appliquer `Parata/supabase/migrations/20261205090000_add_gratuit_level.sql` (deux fois, pour vérifier qu'elle est rejouable).
3. `migration-securite.sql` : prix, leçons, niveau_rang, droits anon/authentifié/admin, RPC gratuite, non-déclassement.

## Navigateur (Playwright, Chromium)
Servir `Parata/` sur `http://127.0.0.1:8099/` puis `node parcours-conviction.e2e.js`.
L'API Supabase est simulée (interception réseau) : anon ne reçoit aucune offre, comme après la migration.
