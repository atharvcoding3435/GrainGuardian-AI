import {
  type WarehouseInsert,
  type WarehouseUpdate,
  type StorageUnitInsert,
  type StorageUnitUpdate,
  GRAIN_TYPES,
  CAPACITY_UNITS,
  STORAGE_UNIT_TYPES,
} from '../types/warehouse';

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export function validateWarehouseInsert(data: WarehouseInsert): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: { form: 'Warehouse data is required.' } };
  }

  if (typeof data.name !== 'string' || data.name.trim().length < 2) {
    errors.name = 'Warehouse name must be at least 2 characters long.';
  } else if (data.name.trim().length > 100) {
    errors.name = 'Warehouse name cannot exceed 100 characters.';
  }

  if (typeof data.location !== 'string' || data.location.trim().length < 2) {
    errors.location = 'Location must be at least 2 characters long.';
  } else if (data.location.trim().length > 200) {
    errors.location = 'Location cannot exceed 200 characters.';
  }

  if (!data.grain_type || !GRAIN_TYPES.includes(data.grain_type)) {
    errors.grain_type = `Grain type must be one of: ${GRAIN_TYPES.join(', ')}.`;
  }

  const cap = Number(data.total_capacity);
  if (!Number.isFinite(cap) || cap <= 0) {
    errors.total_capacity = 'Total capacity must be a positive number greater than 0.';
  }

  if (data.capacity_unit !== undefined && !CAPACITY_UNITS.includes(data.capacity_unit)) {
    errors.capacity_unit = `Capacity unit must be one of: ${CAPACITY_UNITS.join(', ')}.`;
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

export function validateWarehouseUpdate(data: WarehouseUpdate): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: { form: 'Update data is required.' } };
  }

  if (data.name !== undefined) {
    if (typeof data.name !== 'string' || data.name.trim().length < 2) {
      errors.name = 'Warehouse name must be at least 2 characters long.';
    } else if (data.name.trim().length > 100) {
      errors.name = 'Warehouse name cannot exceed 100 characters.';
    }
  }

  if (data.location !== undefined) {
    if (typeof data.location !== 'string' || data.location.trim().length < 2) {
      errors.location = 'Location must be at least 2 characters long.';
    } else if (data.location.trim().length > 200) {
      errors.location = 'Location cannot exceed 200 characters.';
    }
  }

  if (data.grain_type !== undefined && !GRAIN_TYPES.includes(data.grain_type)) {
    errors.grain_type = `Grain type must be one of: ${GRAIN_TYPES.join(', ')}.`;
  }

  if (data.total_capacity !== undefined) {
    const cap = Number(data.total_capacity);
    if (!Number.isFinite(cap) || cap <= 0) {
      errors.total_capacity = 'Total capacity must be a positive number greater than 0.';
    }
  }

  if (data.capacity_unit !== undefined && !CAPACITY_UNITS.includes(data.capacity_unit)) {
    errors.capacity_unit = `Capacity unit must be one of: ${CAPACITY_UNITS.join(', ')}.`;
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

export function validateStorageUnitInsert(data: StorageUnitInsert): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: { form: 'Storage unit data is required.' } };
  }

  if (typeof data.warehouse_id !== 'string' || data.warehouse_id.trim() === '') {
    errors.warehouse_id = 'A valid parent warehouse ID is required.';
  }

  if (typeof data.name !== 'string' || data.name.trim().length < 1) {
    errors.name = 'Storage unit name is required.';
  } else if (data.name.trim().length > 100) {
    errors.name = 'Storage unit name cannot exceed 100 characters.';
  }

  if (!data.unit_type || !STORAGE_UNIT_TYPES.includes(data.unit_type)) {
    errors.unit_type = `Storage unit type must be one of: ${STORAGE_UNIT_TYPES.join(', ')}.`;
  }

  const cap = Number(data.capacity);
  if (!Number.isFinite(cap) || cap <= 0) {
    errors.capacity = 'Capacity must be a positive number greater than 0.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

export function validateStorageUnitUpdate(data: StorageUnitUpdate): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: { form: 'Update data is required.' } };
  }

  if (data.name !== undefined) {
    if (typeof data.name !== 'string' || data.name.trim().length < 1) {
      errors.name = 'Storage unit name cannot be empty.';
    } else if (data.name.trim().length > 100) {
      errors.name = 'Storage unit name cannot exceed 100 characters.';
    }
  }

  if (data.unit_type !== undefined && !STORAGE_UNIT_TYPES.includes(data.unit_type)) {
    errors.unit_type = `Storage unit type must be one of: ${STORAGE_UNIT_TYPES.join(', ')}.`;
  }

  if (data.capacity !== undefined) {
    const cap = Number(data.capacity);
    if (!Number.isFinite(cap) || cap <= 0) {
      errors.capacity = 'Capacity must be a positive number greater than 0.';
    }
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}
