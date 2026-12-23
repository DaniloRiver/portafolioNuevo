-- ============================================================
-- Portfolio CMS - Supabase Schema
-- Ejecuta este archivo en tu Supabase self-hosted (SQL Editor)
-- AUTO-ADAPTIVO: usa TEXT para roles, compatible con cualquier enum
-- ============================================================

-- 1) Extensiones
create extension if not exists "pgcrypto";

-- 2) Crear publish_status solo si no existe
do $$
begin
  if not exists (select 1 from pg_type where typname = 'publish_status') then
    create type public.publish_status as enum ('draft', 'published');
  end if;
end$$;

-- ============================================================
-- 3) Tabla de perfiles (usa TEXT para role, no depende de enum)
-- ============================================================
drop table if exists public.profiles cascade;
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  role text not null default 'editor',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 4) Secciones del portafolio
-- ============================================================
drop table if exists public.sections cascade;
create table public.sections (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  title text not null,
  is_enabled boolean not null default true,
  order_index int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 5) Items de contenido
-- ============================================================
drop table if exists public.content_items cascade;
create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections(id) on delete cascade,
  slug text not null,
  title text not null,
  subtitle text,
  description text,
  data_json jsonb not null default '{}'::jsonb,
  status text not null default 'draft',
  order_index int not null default 0,
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(section_id, slug)
);

-- ============================================================
-- 6) Assets (metadatos)
-- ============================================================
drop table if exists public.assets cascade;
create table public.assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'portfolio-assets',
  path text not null unique,
  mime text,
  size_bytes bigint,
  alt text,
  owner_id uuid references auth.users(id),
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 7) Revisiones para rollback
-- ============================================================
drop table if exists public.revisions cascade;
create table public.revisions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  snapshot_json jsonb not null,
  changed_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- ============================================================
-- 8) Updated_at trigger generico
-- ============================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_sections_updated_at on public.sections;
create trigger trg_sections_updated_at before update on public.sections
for each row execute function public.set_updated_at();

drop trigger if exists trg_content_items_updated_at on public.content_items;
create trigger trg_content_items_updated_at before update on public.content_items
for each row execute function public.set_updated_at();

drop trigger if exists trg_assets_updated_at on public.assets;
create trigger trg_assets_updated_at before update on public.assets
for each row execute function public.set_updated_at();

-- ============================================================
-- 9) Helpers de rol (usan TEXT, compatibles con cualquier enum)
-- ============================================================
create or replace function public.get_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.get_role() = 'admin', false);
$$;

create or replace function public.is_editor_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.get_role() in ('admin','editor'), false);
$$;

-- ============================================================
-- 9b) Reorder helpers (atomic swaps/renumbering)
-- ============================================================
create or replace function public.swap_section_order(p_first uuid, p_second uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  first_order int;
  second_order int;
begin
  select order_index into first_order from public.sections where id = p_first for update;
  select order_index into second_order from public.sections where id = p_second for update;

  if first_order is null or second_order is null then
    raise exception 'Section not found';
  end if;

  update public.sections
  set order_index = case when id = p_first then second_order else first_order end
  where id in (p_first, p_second);
end;
$$;

create or replace function public.reorder_sections(p_section_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  with ordered as (
    select id, ordinality as new_order
    from unnest(p_section_ids) with ordinality as t(id, ordinality)
  )
  update public.sections s
  set order_index = ordered.new_order
  from ordered
  where s.id = ordered.id;
end;
$$;

create or replace function public.swap_content_item_order(p_first uuid, p_second uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  first_order int;
  second_order int;
begin
  select order_index into first_order from public.content_items where id = p_first for update;
  select order_index into second_order from public.content_items where id = p_second for update;

  if first_order is null or second_order is null then
    raise exception 'Content item not found';
  end if;

  update public.content_items
  set order_index = case when id = p_first then second_order else first_order end
  where id in (p_first, p_second);
end;
$$;

create or replace function public.reorder_content_items(p_section_id uuid, p_item_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  with ordered as (
    select id, ordinality as new_order
    from unnest(p_item_ids) with ordinality as t(id, ordinality)
  )
  update public.content_items c
  set order_index = ordered.new_order
  from ordered
  where c.section_id = p_section_id
    and c.id = ordered.id;
end;
$$;

-- ============================================================
-- 10) RLS ON
-- ============================================================
alter table public.profiles enable row level security;
alter table public.sections enable row level security;
alter table public.content_items enable row level security;
alter table public.assets enable row level security;
alter table public.revisions enable row level security;

-- ============================================================
-- 11) Policies: profiles
-- ============================================================
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read" on public.profiles
for select to authenticated
using (id = auth.uid());

drop policy if exists "profiles admin manage" on public.profiles;
create policy "profiles admin manage" on public.profiles
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ============================================================
-- 12) Policies: sections
-- ============================================================
drop policy if exists "sections public read enabled" on public.sections;
create policy "sections public read enabled" on public.sections
for select to anon, authenticated
using (is_enabled = true);

drop policy if exists "sections editor manage" on public.sections;
create policy "sections editor manage" on public.sections
for all to authenticated
using (public.is_editor_or_admin())
with check (public.is_editor_or_admin());

-- ============================================================
-- 13) Policies: content_items
-- ============================================================
drop policy if exists "content public read published" on public.content_items;
create policy "content public read published" on public.content_items
for select to anon, authenticated
using (status = 'published');

drop policy if exists "content editor manage" on public.content_items;
create policy "content editor manage" on public.content_items
for all to authenticated
using (public.is_editor_or_admin())
with check (public.is_editor_or_admin());

-- ============================================================
-- 14) Policies: assets metadata
-- ============================================================
drop policy if exists "assets public read" on public.assets;
create policy "assets public read" on public.assets
for select to anon, authenticated
using (is_public = true);

drop policy if exists "assets editor manage" on public.assets;
create policy "assets editor manage" on public.assets
for all to authenticated
using (public.is_editor_or_admin())
with check (public.is_editor_or_admin());

-- ============================================================
-- 15) Policies: revisions
-- ============================================================
drop policy if exists "revisions editor read" on public.revisions;
create policy "revisions editor read" on public.revisions
for select to authenticated
using (public.is_editor_or_admin());

drop policy if exists "revisions editor insert" on public.revisions;
create policy "revisions editor insert" on public.revisions
for insert to authenticated
with check (public.is_editor_or_admin());

-- ============================================================
-- 16) Storage bucket + policies
-- ============================================================
insert into storage.buckets (id, name, public)
values ('portfolio-assets', 'portfolio-assets', true)
on conflict (id) do nothing;

drop policy if exists "obj public read published" on storage.objects;
create policy "obj public read published" on storage.objects
for select to anon, authenticated
using (bucket_id = 'portfolio-assets');

drop policy if exists "obj editor insert" on storage.objects;
create policy "obj editor insert" on storage.objects
for insert to authenticated
with check (bucket_id = 'portfolio-assets' and public.is_editor_or_admin());

drop policy if exists "obj editor update" on storage.objects;
create policy "obj editor update" on storage.objects
for update to authenticated
using (bucket_id = 'portfolio-assets' and public.is_editor_or_admin())
with check (bucket_id = 'portfolio-assets' and public.is_editor_or_admin());

drop policy if exists "obj editor delete" on storage.objects;
create policy "obj editor delete" on storage.objects
for delete to authenticated
using (bucket_id = 'portfolio-assets' and public.is_editor_or_admin());

-- ============================================================
-- 17) Trigger para crear perfil automaticamente al registrar usuario
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'editor')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ============================================================
-- VERIFICACION: mostrar estado final
-- ============================================================
select 'Tablas creadas:' as info;
select table_name from information_schema.tables 
where table_schema = 'public' and table_type = 'BASE TABLE'
order by table_name;

-- ============================================================
-- DESPUES de registrarte en /login, ejecuta esto para ser admin:
-- update public.profiles set role = 'admin' where email = 'tu-email@dominio.com';
-- ============================================================
