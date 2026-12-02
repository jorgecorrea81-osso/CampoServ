-- CampoServ v1.0 — esquema inicial + RLS
-- Zona horaria de referencia: America/Chihuahua

create extension if not exists "pgcrypto";

-- Roles de aplicación
create type public.app_role as enum ('coordinador', 'tecnico');
create type public.orden_estado as enum ('ASIGNADA', 'EN_SITIO', 'COMPLETADA', 'CANCELADA');
create type public.evidencia_etiqueta as enum ('Antes', 'Despues');

-- Perfil ligado a auth.users (rol se asigna en BD, sin pantalla de admin)
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null,
  correo text not null unique,
  rol public.app_role not null,
  created_at timestamptz not null default now()
);

create table public.plantas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  cliente text not null,
  correo_contacto text not null,
  direccion text not null,
  latitud double precision not null,
  longitud double precision not null,
  geocerca_metros integer not null default 150,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create sequence if not exists public.orden_folio_seq start 1000;

create table public.ordenes (
  id uuid primary key default gen_random_uuid(),
  folio text not null unique,
  planta_id uuid not null references public.plantas (id) on delete restrict,
  tecnico_id uuid not null references public.perfiles (id) on delete restrict,
  descripcion text not null,
  fecha_programada date not null,
  estado public.orden_estado not null default 'ASIGNADA',
  -- Pronóstico Open-Meteo (guardado al crear/reprogramar)
  clima_temp_max double precision,
  clima_temp_min double precision,
  clima_prob_lluvia double precision,
  clima_disponible boolean not null default false,
  -- Check-in
  llegada_at timestamptz,
  llegada_lat double precision,
  llegada_lng double precision,
  -- Cierre
  cierre_at timestamptz,
  notas text,
  -- Reporte
  reporte_enviado_at timestamptz,
  motivo_cancelacion text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- El técnico asignado debe tener rol tecnico (CHECK no admite subconsultas)
create or replace function public.assert_tecnico_asignado()
returns trigger
language plpgsql
as $$
begin
  if not exists (
    select 1 from public.perfiles p
    where p.id = new.tecnico_id and p.rol = 'tecnico'
  ) then
    raise exception 'tecnico_id debe corresponder a un perfil con rol tecnico';
  end if;
  return new;
end;
$$;

create trigger trg_orden_tecnico_rol
before insert or update of tecnico_id on public.ordenes
for each row execute function public.assert_tecnico_asignado();

create table public.evidencias (
  id uuid primary key default gen_random_uuid(),
  orden_id uuid not null references public.ordenes (id) on delete cascade,
  etiqueta public.evidencia_etiqueta not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create index ordenes_tecnico_idx on public.ordenes (tecnico_id);
create index ordenes_estado_idx on public.ordenes (estado);
create index ordenes_planta_idx on public.ordenes (planta_id);
create index evidencias_orden_idx on public.evidencias (orden_id);

-- Helpers de autorización
create or replace function public.current_rol()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select rol from public.perfiles where id = auth.uid();
$$;

create or replace function public.es_coordinador()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.perfiles
    where id = auth.uid() and rol = 'coordinador'
  );
$$;

create or replace function public.es_tecnico()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.perfiles
    where id = auth.uid() and rol = 'tecnico'
  );
$$;

-- Folio automático OS-####
create or replace function public.set_orden_folio()
returns trigger
language plpgsql
as $$
begin
  if new.folio is null or new.folio = '' then
    new.folio := 'OS-' || lpad(nextval('public.orden_folio_seq')::text, 5, '0');
  end if;
  return new;
end;
$$;

create trigger trg_orden_folio
before insert on public.ordenes
for each row execute function public.set_orden_folio();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_plantas_updated
before update on public.plantas
for each row execute function public.touch_updated_at();

create trigger trg_ordenes_updated
before update on public.ordenes
for each row execute function public.touch_updated_at();

-- Permisos API (RLS sigue controlando qué filas ve cada rol)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;

-- RLS
alter table public.perfiles enable row level security;
alter table public.plantas enable row level security;
alter table public.ordenes enable row level security;
alter table public.evidencias enable row level security;

-- Perfiles: cada quien lee el suyo; coordinador lee todos (para asignar técnicos)
create policy perfiles_select_own_or_coord on public.perfiles
for select to authenticated
using (id = auth.uid() or public.es_coordinador());

create policy perfiles_update_own on public.perfiles
for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- Plantas: coordinador CRUD; técnico solo plantas de sus órdenes
create policy plantas_coord_all on public.plantas
for all to authenticated
using (public.es_coordinador())
with check (public.es_coordinador());

create policy plantas_tecnico_select on public.plantas
for select to authenticated
using (
  public.es_tecnico()
  and exists (
    select 1 from public.ordenes o
    where o.planta_id = plantas.id and o.tecnico_id = auth.uid()
  )
);

-- Órdenes: coordinador todo; técnico solo las suyas (lectura + update limitado)
create policy ordenes_coord_all on public.ordenes
for all to authenticated
using (public.es_coordinador())
with check (public.es_coordinador());

create policy ordenes_tecnico_select on public.ordenes
for select to authenticated
using (public.es_tecnico() and tecnico_id = auth.uid());

create policy ordenes_tecnico_update on public.ordenes
for update to authenticated
using (public.es_tecnico() and tecnico_id = auth.uid())
with check (public.es_tecnico() and tecnico_id = auth.uid());

-- Evidencias: coordinador lee todas; técnico lee/escribe las de sus órdenes
create policy evidencias_coord_select on public.evidencias
for select to authenticated
using (public.es_coordinador());

create policy evidencias_tecnico_select on public.evidencias
for select to authenticated
using (
  public.es_tecnico()
  and exists (
    select 1 from public.ordenes o
    where o.id = evidencias.orden_id and o.tecnico_id = auth.uid()
  )
);

create policy evidencias_tecnico_insert on public.evidencias
for insert to authenticated
with check (
  public.es_tecnico()
  and exists (
    select 1 from public.ordenes o
    where o.id = orden_id
      and o.tecnico_id = auth.uid()
      and o.estado = 'EN_SITIO'
  )
);

-- Storage bucket para fotos de evidencia (políticas en storage.objects)
insert into storage.buckets (id, name, public)
values ('evidencias', 'evidencias', false)
on conflict (id) do nothing;

create policy evidencias_storage_tecnico_upload on storage.objects
for insert to authenticated
with check (
  bucket_id = 'evidencias'
  and public.es_tecnico()
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy evidencias_storage_tecnico_select on storage.objects
for select to authenticated
using (
  bucket_id = 'evidencias'
  and (
    public.es_coordinador()
    or (public.es_tecnico() and (storage.foldername(name))[1] = auth.uid()::text)
  )
);

create policy evidencias_storage_coord_select on storage.objects
for select to authenticated
using (bucket_id = 'evidencias' and public.es_coordinador());

-- Realtime para el tablero web
alter publication supabase_realtime add table public.ordenes;
