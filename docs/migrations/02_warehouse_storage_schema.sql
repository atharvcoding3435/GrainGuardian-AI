-- =============================================================================
-- GrainGuardian AI — Sprint 2: Warehouse & Storage Unit Schema Migration (v5.1)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Helper Function: Automatic updated_at Timestamps
-- -----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

-- Enforce least privilege: trigger functions do not require client execute rights
revoke execute on function public.handle_updated_at() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 2. Table: public.warehouses
-- -----------------------------------------------------------------------------
create table if not exists public.warehouses (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  name text not null,
  location text not null,
  grain_type text not null,
  total_capacity numeric(12, 2) not null,
  capacity_unit text not null default 'metric_tons',
  grain_type_locked_at timestamp with time zone default null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),

  -- Business Rule 1: One farmer account = exactly one warehouse
  constraint uq_warehouses_farmer_id unique (farmer_id),

  -- Business Rule 2 & 3: Supported grain varieties
  constraint chk_warehouses_grain_type check (grain_type in ('Wheat', 'Rice', 'Maize')),

  -- Capacity and units validation
  constraint chk_warehouses_capacity check (total_capacity > 0),
  constraint chk_warehouses_capacity_unit check (capacity_unit in ('metric_tons', 'quintals', 'bags')),

  -- Text field validation
  constraint chk_warehouses_name_len check (char_length(trim(name)) >= 2),
  constraint chk_warehouses_location_len check (char_length(trim(location)) >= 2)
);

comment on table public.warehouses is 'Dedicated warehouse owned by an individual farmer (1 farmer = 1 warehouse).';
comment on column public.warehouses.farmer_id is 'Owner foreign key. Defaults to auth.uid(); immutable.';
comment on column public.warehouses.grain_type_locked_at is 'Persistent timestamp set upon first storage unit creation. Permanently locks grain_type.';

-- Trigger for warehouses.updated_at
drop trigger if exists tr_warehouses_updated_at on public.warehouses;
create trigger tr_warehouses_updated_at
  before update on public.warehouses
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 3. Table: public.storage_units
-- -----------------------------------------------------------------------------
create table if not exists public.storage_units (
  id uuid primary key default gen_random_uuid(),
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  name text not null,
  unit_type text not null,
  capacity numeric(12, 2) not null,
  archived_at timestamp with time zone default null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),

  -- Physical storage structure type
  constraint chk_storage_units_unit_type check (unit_type in ('Silo', 'Bag Stack', 'Bunker', 'Metal Bin', 'Room')),

  -- Capacity validation (inherits measurement unit from parent warehouse)
  constraint chk_storage_units_capacity check (capacity > 0),

  -- Name validation
  constraint chk_storage_units_name_len check (char_length(trim(name)) >= 1)
);

comment on table public.storage_units is 'Granular storage units (silos, stacks) within a warehouse. Inherits grain_type and capacity_unit from warehouse.';
comment on column public.storage_units.archived_at is 'Soft deletion timestamp. Active units have archived_at IS NULL.';

-- Index for parent warehouse lookups
create index if not exists idx_storage_units_warehouse_id on public.storage_units(warehouse_id);

-- Case-insensitive unique name constraint per warehouse among active units
create unique index if not exists uq_storage_units_warehouse_name_ci
  on public.storage_units (warehouse_id, lower(trim(name)))
  where archived_at is null;

-- Trigger for storage_units.updated_at
drop trigger if exists tr_storage_units_updated_at on public.storage_units;
create trigger tr_storage_units_updated_at
  before update on public.storage_units
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Business Invariant Triggers & Functions
-- -----------------------------------------------------------------------------

-- Trigger Function A: Lock warehouse grain type BEFORE first storage unit insert
-- (SECURITY DEFINER with empty search_path, explicit row lock, bare COALESCE, and fully qualified object references)
create or replace function public.fn_lock_warehouse_grain_type()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- 1. Acquire an exclusive row lock on the parent warehouse to serialize
  -- with any concurrent warehouse update operations.
  perform 1
  from public.warehouses
  where id = new.warehouse_id
  for update;

  -- 2. Lock the grain type on the parent warehouse before storage unit insertion.
  update public.warehouses
  set grain_type_locked_at = coalesce(grain_type_locked_at, pg_catalog.now())
  where id = new.warehouse_id
    and grain_type_locked_at is null;

  return new;
end;
$$;

revoke execute on function public.fn_lock_warehouse_grain_type() from public, anon, authenticated;

-- Attached as BEFORE INSERT to serialize and lock prior to row insertion
drop trigger if exists tr_lock_warehouse_grain_type on public.storage_units;
create trigger tr_lock_warehouse_grain_type
  before insert on public.storage_units
  for each row execute function public.fn_lock_warehouse_grain_type();

-- Trigger Function B: Prevent warehouse_id mutation on storage units
create or replace function public.fn_enforce_storage_unit_invariants()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.warehouse_id is distinct from old.warehouse_id then
    raise exception 'Storage units cannot be transferred to a different warehouse.'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

revoke execute on function public.fn_enforce_storage_unit_invariants() from public, anon, authenticated;

drop trigger if exists tr_enforce_storage_unit_invariants on public.storage_units;
create trigger tr_enforce_storage_unit_invariants
  before update on public.storage_units
  for each row execute function public.fn_enforce_storage_unit_invariants();

-- Trigger Function C: Enforce warehouse immutability invariants
create or replace function public.fn_enforce_warehouse_invariants()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Invariant 1: farmer_id cannot be changed
  if new.farmer_id is distinct from old.farmer_id then
    raise exception 'Warehouse ownership cannot be transferred.'
      using errcode = '23514';
  end if;

  -- Invariant 2: grain_type_locked_at cannot be cleared, modified, or backdated once set
  if old.grain_type_locked_at is not null and (new.grain_type_locked_at is distinct from old.grain_type_locked_at) then
    raise exception 'The grain type lock timestamp is permanently immutable and cannot be cleared or modified.'
      using errcode = '23514';
  end if;

  -- Invariant 3: Grain type cannot be changed once locked
  if new.grain_type is distinct from old.grain_type then
    -- Check 3A: Lock timestamp is present
    if old.grain_type_locked_at is not null then
      raise exception 'Grain type is permanently locked for this warehouse and cannot be changed.'
        using errcode = '23514';
    end if;

    -- Check 3B: Defensive check in case storage units exist even if lock timestamp was missed
    if exists (select 1 from public.storage_units where warehouse_id = old.id) then
      raise exception 'Cannot change grain type because storage units have already been registered for this warehouse.'
        using errcode = '23514';
    end if;
  end if;

  return new;
end;
$$;

revoke execute on function public.fn_enforce_warehouse_invariants() from public, anon, authenticated;

drop trigger if exists tr_enforce_warehouse_invariants on public.warehouses;
create trigger tr_enforce_warehouse_invariants
  before update on public.warehouses
  for each row execute function public.fn_enforce_warehouse_invariants();

-- -----------------------------------------------------------------------------
-- 5. Row Level Security (RLS) Configuration
-- -----------------------------------------------------------------------------

alter table public.warehouses enable row level security;
alter table public.storage_units enable row level security;

-- WAREHOUSES RLS POLICIES
drop policy if exists "Farmers can view own warehouse" on public.warehouses;
create policy "Farmers can view own warehouse"
  on public.warehouses for select
  to authenticated
  using (auth.uid() = farmer_id);

drop policy if exists "Farmers can insert own warehouse" on public.warehouses;
create policy "Farmers can insert own warehouse"
  on public.warehouses for insert
  to authenticated
  with check (auth.uid() = farmer_id);

drop policy if exists "Farmers can update own warehouse" on public.warehouses;
create policy "Farmers can update own warehouse"
  on public.warehouses for update
  to authenticated
  using (auth.uid() = farmer_id)
  with check (auth.uid() = farmer_id);

-- Note: No DELETE policy for public.warehouses. Farmers cannot delete warehouses.

-- STORAGE UNITS RLS POLICIES
drop policy if exists "Farmers can view own storage units" on public.storage_units;
create policy "Farmers can view own storage units"
  on public.storage_units for select
  to authenticated
  using (
    exists (
      select 1 from public.warehouses w
      where w.id = storage_units.warehouse_id
      and w.farmer_id = auth.uid()
    )
  );

drop policy if exists "Farmers can insert units into own warehouse" on public.storage_units;
create policy "Farmers can insert units into own warehouse"
  on public.storage_units for insert
  to authenticated
  with check (
    exists (
      select 1 from public.warehouses w
      where w.id = storage_units.warehouse_id
      and w.farmer_id = auth.uid()
    )
  );

drop policy if exists "Farmers can update own storage units" on public.storage_units;
create policy "Farmers can update own storage units"
  on public.storage_units for update
  to authenticated
  using (
    exists (
      select 1 from public.warehouses w
      where w.id = storage_units.warehouse_id
      and w.farmer_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.warehouses w
      where w.id = storage_units.warehouse_id
      and w.farmer_id = auth.uid()
    )
  );

-- Note: No DELETE policy for storage units. Farmers soft-archive units via update (archived_at = now()).

-- -----------------------------------------------------------------------------
-- 6. Explicit Table & Column Privileges
-- -----------------------------------------------------------------------------

-- Explicitly revoke all default table privileges from public, anon, and authenticated
revoke all on table public.warehouses from public, anon, authenticated;
revoke all on table public.storage_units from public, anon, authenticated;

-- Administrative access: preserve full access for service_role
grant all on table public.warehouses to service_role;
grant all on table public.storage_units to service_role;

-- WAREHOUSES: Grant SELECT on all columns to authenticated
grant select on public.warehouses to authenticated;

-- WAREHOUSES: Grant INSERT only on user-creatable columns
-- (id, farmer_id, created_at, updated_at, grain_type_locked_at are strictly database-managed)
grant insert (name, location, grain_type, total_capacity, capacity_unit)
  on public.warehouses to authenticated;

-- WAREHOUSES: Grant UPDATE only on user-editable business columns
-- (farmer_id, created_at, updated_at, grain_type_locked_at are not updatable by client)
grant update (name, location, grain_type, total_capacity, capacity_unit)
  on public.warehouses to authenticated;

-- STORAGE UNITS: Grant SELECT on all columns to authenticated
grant select on public.storage_units to authenticated;

-- STORAGE UNITS: Grant INSERT only on user-creatable columns
-- (id, created_at, updated_at, archived_at are strictly database-managed)
grant insert (warehouse_id, name, unit_type, capacity)
  on public.storage_units to authenticated;

-- STORAGE UNITS: Grant UPDATE only on user-editable columns
-- (warehouse_id, id, created_at, updated_at are not updatable by client)
grant update (name, unit_type, capacity, archived_at)
  on public.storage_units to authenticated;
