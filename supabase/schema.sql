-- ============================================================
-- D2 Build Planner - database schema for Supabase (Postgres)
-- Run this whole file in: Supabase Dashboard -> SQL Editor -> New query -> Run
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Lookup tables ----------

create table if not exists brand_sets (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  bonuses jsonb not null default '[]'::jsonb -- [{ "pieces": 2, "description": "+10% Damage to Elites" }, ...]
);

create table if not exists gear_sets (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  bonuses jsonb not null default '[]'::jsonb
);

create table if not exists attributes (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null check (category in ('core','red','blue')),
  unit text,                          -- '%%', 's', null
  applies_to text[] not null default '{}' -- e.g. {weapon} or {mask,chest,backpack,gloves,holster_gear,kneepads}
);

-- ---------- Items ----------

create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null check (category in ('weapon','gear')),
  slot text,                          -- primary/secondary/holster or mask/chest/backpack/gloves/holster_gear/kneepads
  rarity text not null check (rarity in ('standard','specialized','named','exotic','gearset')),
  brand_set_id uuid references brand_sets(id),
  gear_set_id uuid references gear_sets(id),
  image_url text,
  talent text,
  notes text,
  source text default 'faildruid/division-2-db', -- where this data originated from
  created_at timestamptz not null default now()
);

create index if not exists items_category_idx on items(category);
create index if not exists items_slot_idx on items(slot);

-- ---------- Builds (saved and shareable via a public link) ----------

create table if not exists builds (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,          -- short code used in the URL /b/<slug>
  name text not null default 'Untitled build',
  author text,
  data jsonb not null,                -- the whole build: weapons, gear, attributes, skills (see lib/types.ts -> BuildData)
  edit_token text not null,           -- secret token given only to the creator (for possible future editing)
  created_at timestamptz not null default now()
);

create index if not exists builds_slug_idx on builds(slug);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table items enable row level security;
alter table brand_sets enable row level security;
alter table gear_sets enable row level security;
alter table attributes enable row level security;
alter table builds enable row level security;

-- Lookup tables and items: readable by everyone (anon), writable only via service_role (import script)
create policy "public read items" on items for select using (true);
create policy "public read brand_sets" on brand_sets for select using (true);
create policy "public read gear_sets" on gear_sets for select using (true);
create policy "public read attributes" on attributes for select using (true);

-- Builds: anyone can create a new build (anon insert), anyone can read
-- (sharing works via an unguessable random slug), update/delete are
-- disabled from the client
create policy "public read builds" on builds for select using (true);
create policy "public insert builds" on builds for insert with check (true);
-- no update/delete policy = nobody can change/delete builds via the anon/public API
