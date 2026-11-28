// Supported Grain Varieties (CHK: Wheat, Rice, Maize)
export type GrainType = 'Wheat' | 'Rice' | 'Maize';

// Supported Capacity Units (CHK: metric_tons, quintals, bags)
export type CapacityUnit = 'metric_tons' | 'quintals' | 'bags';

// Supported Physical Storage Unit Types (CHK: Silo, Bag Stack, Bunker, Metal Bin, Room)
export type StorageUnitType = 'Silo' | 'Bag Stack' | 'Bunker' | 'Metal Bin' | 'Room';

// Domain Constants (useful for form selects and validation)
export const GRAIN_TYPES: readonly GrainType[] = ['Wheat', 'Rice', 'Maize'] as const;
export const CAPACITY_UNITS: readonly CapacityUnit[] = ['metric_tons', 'quintals', 'bags'] as const;
export const STORAGE_UNIT_TYPES: readonly StorageUnitType[] = [
  'Silo',
  'Bag Stack',
  'Bunker',
  'Metal Bin',
  'Room',
] as const;

/**
 * Full Warehouse entity as stored in public.warehouses
 */
export interface Warehouse {
  id: string;
  farmer_id: string;
  name: string;
  location: string;
  grain_type: GrainType;
  total_capacity: number;
  capacity_unit: CapacityUnit;
  grain_type_locked_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Payload for creating a new warehouse.
 * NOTE: farmer_id, id, grain_type_locked_at, created_at, updated_at are strictly omitted.
 * Database sets farmer_id DEFAULT auth.uid().
 */
export interface WarehouseInsert {
  name: string;
  location: string;
  grain_type: GrainType;
  total_capacity: number;
  capacity_unit?: CapacityUnit;
}

/**
 * Payload for updating an existing warehouse.
 * Only user-modifiable business columns are allowed.
 */
export interface WarehouseUpdate {
  name?: string;
  location?: string;
  grain_type?: GrainType;
  total_capacity?: number;
  capacity_unit?: CapacityUnit;
}

/**
 * Full StorageUnit entity as stored in public.storage_units
 */
export interface StorageUnit {
  id: string;
  warehouse_id: string;
  name: string;
  unit_type: StorageUnitType;
  capacity: number;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Payload for creating a new storage unit.
 * NOTE: id, archived_at, created_at, updated_at are strictly omitted.
 */
export interface StorageUnitInsert {
  warehouse_id: string;
  name: string;
  unit_type: StorageUnitType;
  capacity: number;
}

/**
 * Payload for updating an existing storage unit.
 * NOTE: warehouse_id is strictly omitted by construction.
 */
export interface StorageUnitUpdate {
  name?: string;
  unit_type?: StorageUnitType;
  capacity?: number;
}

/**
 * Capacity summary metrics
 */
export interface CapacityStatus {
  totalCapacity: number;
  allocatedCapacity: number;
  remainingCapacity: number;
  overflowAmount: number;
  utilizationPercentage: number;
  isOverflow: boolean;
  activeUnitCount: number;
  archivedUnitCount: number;
}
