-- Pruebas documentales de políticas RLS (ejecutar en SQL Editor de Supabase
-- DESPUÉS de tener usuarios demo). Complementa scripts/test-rls.mjs.
--
-- Sustituye los UUID si cambian:

-- Miguel: 68b45fe5-87c8-4c54-bd0c-b88b20e3fa01
-- Ana:    c8bd8265-146f-42b7-8f6b-74123378b38e
-- Coord:  1fa74fca-62b1-4d19-beb2-688abeccf089

-- 1) Políticas activas
select schemaname, tablename, policyname, cmd, qual
from pg_policies
where schemaname = 'public'
  and tablename in ('ordenes', 'plantas', 'evidencias', 'perfiles')
order by tablename, policyname;

-- 2) RLS habilitado
select c.relname, c.relrowsecurity
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('ordenes', 'plantas', 'evidencias', 'perfiles');

-- La verificación de aislamiento por rol se hace con JWT reales:
--   node scripts/test-rls.mjs
