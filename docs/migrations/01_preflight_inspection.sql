-- =============================================================================
-- GrainGuardian AI — Pre-Flight Schema Inspection
-- Verify that no conflicting database objects exist before running migration.
-- =============================================================================

-- 1. Check for existing conflicting tables
select 
  table_schema, 
  table_name 
from information_schema.tables 
where table_schema = 'public' 
  and table_name in ('warehouses', 'storage_units');

-- 2. Check for existing conflicting functions
select 
  routine_schema, 
  routine_name 
from information_schema.routines 
where routine_schema = 'public' 
  and routine_name in (
    'handle_updated_at', 
    'fn_lock_warehouse_grain_type', 
    'fn_enforce_storage_unit_invariants', 
    'fn_enforce_warehouse_invariants'
  );

-- 3. Check for existing conflicting indexes
select 
  schemaname, 
  tablename, 
  indexname 
from pg_catalog.pg_indexes 
where schemaname = 'public' 
  and (
    tablename in ('warehouses', 'storage_units')
    or indexname in (
      'idx_storage_units_warehouse_id', 
      'uq_storage_units_warehouse_name_ci', 
      'uq_warehouses_farmer_id'
    )
  );

-- 4. Check for existing conflicting triggers
select 
  trigger_schema, 
  event_object_table, 
  trigger_name 
from information_schema.triggers 
where trigger_schema = 'public' 
  and (
    event_object_table in ('warehouses', 'storage_units')
    or trigger_name in (
      'tr_warehouses_updated_at', 
      'tr_storage_units_updated_at', 
      'tr_lock_warehouse_grain_type', 
      'tr_enforce_storage_unit_invariants', 
      'tr_enforce_warehouse_invariants'
    )
  );

-- 5. Check for existing conflicting RLS policies
select 
  schemaname, 
  tablename, 
  policyname 
from pg_catalog.pg_policies 
where schemaname = 'public' 
  and tablename in ('warehouses', 'storage_units');
