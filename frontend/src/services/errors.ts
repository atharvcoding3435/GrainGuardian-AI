export class ServiceError extends Error {
  readonly code: string;
  readonly originalError?: unknown;

  constructor(message: string, code: string = 'UNKNOWN_ERROR', originalError?: unknown) {
    super(message);
    this.name = 'ServiceError';
    this.code = code;
    this.originalError = originalError;
  }
}

interface SupabasePostgresError {
  code?: string;
  message?: string;
  details?: string;
  hint?: string;
}

/**
 * Translates Supabase/PostgreSQL errors into farmer-friendly ServiceErrors.
 * Unrecognized constraints and error codes preserve their original message and code.
 */
export function handleDatabaseError(error: unknown, fallbackMessage: string): ServiceError {
  if (error instanceof ServiceError) {
    return error;
  }

  const pg = error as SupabasePostgresError;
  const rawMsg = pg?.message || '';
  const rawDetails = pg?.details || '';
  const combined = `${rawMsg} ${rawDetails}`;

  // 1. Unique Key Violations (23505)
  if (pg?.code === '23505') {
    if (combined.includes('uq_warehouses_farmer_id')) {
      return new ServiceError(
        'You already have a registered warehouse. Each farmer can only manage one warehouse.',
        'WAREHOUSE_ALREADY_EXISTS',
        error
      );
    }
    if (combined.includes('uq_storage_units_warehouse_name_ci')) {
      return new ServiceError(
        'A storage unit with this name already exists in your warehouse. Please choose a distinct name.',
        'DUPLICATE_UNIT_NAME',
        error
      );
    }
    return new ServiceError(rawMsg || 'A duplicate record already exists.', '23505', error);
  }

  // 2. Check Constraints & Trigger Exceptions (23514 / P0001)
  if (pg?.code === '23514' || pg?.code === 'P0001') {
    if (combined.includes('chk_warehouses_name_len')) {
      return new ServiceError('Warehouse name must be at least 2 characters long.', 'INVALID_NAME', error);
    }
    if (combined.includes('chk_warehouses_location_len')) {
      return new ServiceError('Warehouse location must be at least 2 characters long.', 'INVALID_LOCATION', error);
    }
    if (combined.includes('chk_warehouses_grain_type')) {
      return new ServiceError('Grain type must be one of: Wheat, Rice, or Maize.', 'INVALID_GRAIN_TYPE', error);
    }
    if (combined.includes('chk_warehouses_capacity_unit')) {
      return new ServiceError('Capacity unit must be one of: metric_tons, quintals, or bags.', 'INVALID_CAPACITY_UNIT', error);
    }
    if (combined.includes('chk_warehouses_capacity')) {
      return new ServiceError('Total capacity must be greater than zero.', 'INVALID_CAPACITY', error);
    }
    if (combined.includes('chk_storage_units_name_len')) {
      return new ServiceError('Storage unit name cannot be empty.', 'INVALID_NAME', error);
    }
    if (combined.includes('chk_storage_units_unit_type')) {
      return new ServiceError('Storage unit type must be one of: Silo, Bag Stack, Bunker, Metal Bin, or Room.', 'INVALID_UNIT_TYPE', error);
    }
    if (combined.includes('chk_storage_units_capacity')) {
      return new ServiceError('Storage unit capacity must be greater than zero.', 'INVALID_CAPACITY', error);
    }

    // Trigger-raised exceptions from fn_enforce_storage_unit_invariants and fn_enforce_warehouse_invariants
    if (combined.includes('Storage units cannot be transferred to a different warehouse')) {
      return new ServiceError('Storage units cannot be moved to a different warehouse.', 'STORAGE_UNIT_IMMUTABLE', error);
    }
    if (combined.includes('Warehouse ownership cannot be transferred')) {
      return new ServiceError('Warehouse ownership is permanent and cannot be transferred.', 'OWNERSHIP_IMMUTABLE', error);
    }
    if (combined.includes('The grain type lock timestamp is permanently immutable')) {
      return new ServiceError('The grain variety lock timestamp cannot be modified.', 'LOCK_TIMESTAMP_IMMUTABLE', error);
    }
    if (combined.includes('Grain type is permanently locked for this warehouse')) {
      return new ServiceError('The grain variety is permanently locked because storage units have been registered for this warehouse.', 'GRAIN_TYPE_LOCKED', error);
    }
    if (combined.includes('Cannot change grain type because storage units have already been registered')) {
      return new ServiceError('Cannot change grain variety because storage units have already been registered for this warehouse.', 'GRAIN_TYPE_LOCKED', error);
    }

    // Unrecognized check constraint: preserve original message without masking
    return new ServiceError(rawMsg || 'Database constraint violation.', pg?.code || '23514', error);
  }

  // 3. Row Not Found (PGRST116)
  if (pg?.code === 'PGRST116') {
    return new ServiceError('The requested resource was not found.', 'NOT_FOUND', error);
  }

  // 4. Connection / Network Errors
  if (rawMsg.toLowerCase().includes('failed to fetch') || rawMsg.toLowerCase().includes('network')) {
    return new ServiceError('Unable to connect to the database. Please check your internet connection.', 'NETWORK_ERROR', error);
  }

  // Fallback: preserve original message and code
  return new ServiceError(rawMsg || fallbackMessage, pg?.code || 'DATABASE_ERROR', error);
}
