import { supabase } from '../lib/supabase';
import type { Warehouse, WarehouseInsert, WarehouseUpdate } from '../types/warehouse';
import { validateWarehouseInsert, validateWarehouseUpdate } from '../lib/validation';
import { handleDatabaseError, ServiceError } from './errors';

function getClient() {
  if (!supabase) {
    throw new ServiceError(
      'Supabase client is not configured. Please verify environment variables.',
      'CLIENT_NOT_INITIALIZED'
    );
  }
  return supabase;
}

/**
 * Retrieves the authenticated farmer's warehouse, or null if none exists.
 */
export async function getFarmerWarehouse(): Promise<Warehouse | null> {
  const client = getClient();
  try {
    const { data, error } = await client
      .from('warehouses')
      .select('*')
      .maybeSingle();

    if (error) {
      throw error;
    }
    return data as Warehouse | null;
  } catch (err) {
    throw handleDatabaseError(err, 'Failed to fetch warehouse details.');
  }
}

/**
 * Creates a new warehouse for the authenticated farmer.
 * NOTE: farmer_id is set automatically by the database default auth.uid().
 */
export async function createWarehouse(input: WarehouseInsert): Promise<Warehouse> {
  const validation = validateWarehouseInsert(input);
  if (!validation.isValid) {
    const firstMsg = Object.values(validation.errors)[0];
    throw new ServiceError(firstMsg, 'VALIDATION_FAILED');
  }

  const client = getClient();
  try {
    const payload = {
      name: input.name.trim(),
      location: input.location.trim(),
      grain_type: input.grain_type,
      total_capacity: Number(input.total_capacity),
      ...(input.capacity_unit ? { capacity_unit: input.capacity_unit } : {}),
    };

    const { data, error } = await client
      .from('warehouses')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw error;
    }
    return data as Warehouse;
  } catch (err) {
    throw handleDatabaseError(err, 'Failed to create warehouse.');
  }
}

/**
 * Updates an existing warehouse.
 * - Guards against empty update payloads.
 * - Validates capacity_unit modification when storage units exist.
 * - Database triggers enforce grain_type immutability if locked.
 *
 * CONCURRENCY & RACE CONDITION LIMITATION:
 * The check below querying storage_units count and the subsequent warehouse UPDATE
 * occur in two separate network requests. A concurrent storage unit insertion
 * between this check and the update could theoretically succeed (TOCTOU).
 * Absolute database-level serialization is not present for capacity_unit.
 */
export async function updateWarehouse(id: string, input: WarehouseUpdate): Promise<Warehouse> {
  if (!id || typeof id !== 'string') {
    throw new ServiceError('A valid warehouse ID is required.', 'INVALID_ID');
  }

  const cleanPayload: Record<string, unknown> = {};
  if (input.name !== undefined) cleanPayload.name = input.name.trim();
  if (input.location !== undefined) cleanPayload.location = input.location.trim();
  if (input.grain_type !== undefined) cleanPayload.grain_type = input.grain_type;
  if (input.total_capacity !== undefined) cleanPayload.total_capacity = Number(input.total_capacity);
  if (input.capacity_unit !== undefined) cleanPayload.capacity_unit = input.capacity_unit;

  if (Object.keys(cleanPayload).length === 0) {
    throw new ServiceError('No valid fields provided for update.', 'EMPTY_UPDATE_PAYLOAD');
  }

  const validation = validateWarehouseUpdate(input);
  if (!validation.isValid) {
    const firstMsg = Object.values(validation.errors)[0];
    throw new ServiceError(firstMsg, 'VALIDATION_FAILED');
  }

  const client = getClient();

  // Safeguard: Check capacity_unit modification when storage units exist
  if (input.capacity_unit !== undefined) {
    const { count, error: countErr } = await client
      .from('storage_units')
      .select('id', { count: 'exact', head: true })
      .eq('warehouse_id', id);

    if (countErr) {
      throw handleDatabaseError(countErr, 'Failed to verify existing storage units.');
    }

    if (count !== null && count > 0) {
      throw new ServiceError(
        'Capacity unit cannot be changed because storage units already exist in this warehouse.',
        'CAPACITY_UNIT_LOCKED'
      );
    }
  }

  try {
    const { data, error } = await client
      .from('warehouses')
      .update(cleanPayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }
    return data as Warehouse;
  } catch (err) {
    throw handleDatabaseError(err, 'Failed to update warehouse.');
  }
}

/**
 * Checks whether a warehouse's grain type is permanently locked.
 */
export function isGrainTypeLocked(warehouse: Warehouse): boolean {
  return warehouse.grain_type_locked_at !== null;
}
