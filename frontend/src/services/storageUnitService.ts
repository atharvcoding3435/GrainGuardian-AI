import { supabase } from '../lib/supabase';
import type { StorageUnit, StorageUnitInsert, StorageUnitUpdate } from '../types/warehouse';
import { validateStorageUnitInsert, validateStorageUnitUpdate } from '../lib/validation';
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
 * Retrieves all storage units for a warehouse.
 * By default, returns only active units (archived_at IS NULL).
 */
export async function getStorageUnits(
  warehouseId: string,
  includeArchived: boolean = false
): Promise<StorageUnit[]> {
  if (!warehouseId || typeof warehouseId !== 'string') {
    throw new ServiceError('Warehouse ID is required.', 'INVALID_ID');
  }

  const client = getClient();
  try {
    let query = client
      .from('storage_units')
      .select('*')
      .eq('warehouse_id', warehouseId)
      .order('created_at', { ascending: true });

    if (!includeArchived) {
      query = query.is('archived_at', null);
    }

    const { data, error } = await query;
    if (error) {
      throw error;
    }
    return (data || []) as StorageUnit[];
  } catch (err) {
    throw handleDatabaseError(err, 'Failed to fetch storage units.');
  }
}

/**
 * Creates a new storage unit.
 * Database trigger `tr_lock_warehouse_grain_type` will automatically lock
 * the parent warehouse's grain type if this is the first unit.
 */
export async function createStorageUnit(input: StorageUnitInsert): Promise<StorageUnit> {
  const validation = validateStorageUnitInsert(input);
  if (!validation.isValid) {
    const firstMsg = Object.values(validation.errors)[0];
    throw new ServiceError(firstMsg, 'VALIDATION_FAILED');
  }

  const client = getClient();
  try {
    const payload = {
      warehouse_id: input.warehouse_id,
      name: input.name.trim(),
      unit_type: input.unit_type,
      capacity: Number(input.capacity),
    };

    const { data, error } = await client
      .from('storage_units')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw error;
    }
    return data as StorageUnit;
  } catch (err) {
    throw handleDatabaseError(err, 'Failed to create storage unit.');
  }
}

/**
 * Updates an existing storage unit.
 * - Guards against empty update payloads.
 * - warehouse_id is excluded from update payloads by construction.
 */
export async function updateStorageUnit(id: string, input: StorageUnitUpdate): Promise<StorageUnit> {
  if (!id || typeof id !== 'string') {
    throw new ServiceError('Storage unit ID is required.', 'INVALID_ID');
  }

  // Only explicitly permitted fields are added — warehouse_id is never assigned,
  // so it cannot appear in the payload sent to Supabase.
  const cleanPayload: Record<string, unknown> = {};
  if (input.name !== undefined) cleanPayload.name = input.name.trim();
  if (input.unit_type !== undefined) cleanPayload.unit_type = input.unit_type;
  if (input.capacity !== undefined) cleanPayload.capacity = Number(input.capacity);

  if (Object.keys(cleanPayload).length === 0) {
    throw new ServiceError('No valid fields provided for update.', 'EMPTY_UPDATE_PAYLOAD');
  }

  const validation = validateStorageUnitUpdate(input);
  if (!validation.isValid) {
    const firstMsg = Object.values(validation.errors)[0];
    throw new ServiceError(firstMsg, 'VALIDATION_FAILED');
  }

  const client = getClient();
  try {
    const { data, error } = await client
      .from('storage_units')
      .update(cleanPayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }
    return data as StorageUnit;
  } catch (err) {
    throw handleDatabaseError(err, 'Failed to update storage unit.');
  }
}

/**
 * Soft-archives a storage unit by setting archived_at = now().
 */
export async function archiveStorageUnit(id: string): Promise<StorageUnit> {
  if (!id || typeof id !== 'string') {
    throw new ServiceError('Storage unit ID is required.', 'INVALID_ID');
  }

  const client = getClient();
  try {
    const { data, error } = await client
      .from('storage_units')
      .update({ archived_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }
    return data as StorageUnit;
  } catch (err) {
    throw handleDatabaseError(err, 'Failed to archive storage unit.');
  }
}
