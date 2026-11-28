import type { StorageUnit, CapacityStatus, CapacityUnit } from '../types/warehouse';

/**
 * Calculates total allocated capacity across ACTIVE storage units only.
 * Soft-archived units (archived_at !== null) are strictly excluded.
 */
export function calculateAllocatedCapacity(units: StorageUnit[]): number {
  if (!Array.isArray(units) || units.length === 0) {
    return 0;
  }

  const total = units
    .filter((u) => u && typeof u === 'object' && u.archived_at === null)
    .reduce((sum, u) => {
      const cap = Number(u.capacity);
      return sum + (Number.isFinite(cap) && cap > 0 ? cap : 0);
    }, 0);

  return Math.round(total * 100) / 100;
}

/**
 * Computes capacity status and utilization metrics defensively.
 * - Excludes archived storage units.
 * - Prevents NaN / Infinity when warehouse capacity <= 0 or invalid.
 * - Allows utilizationPercentage > 100% when capacity is exceeded.
 * - Preserves negative remainingCapacity representing exact shortage.
 * - Non-blocking: overflow is purely an informational flag.
 */
export function calculateCapacityStatus(
  warehouseTotal: number,
  units: StorageUnit[]
): CapacityStatus {
  const safeTotal = Number.isFinite(warehouseTotal) && warehouseTotal > 0
    ? Math.round(warehouseTotal * 100) / 100
    : 0;

  const validUnits = Array.isArray(units) ? units : [];
  const activeUnits = validUnits.filter((u) => u && typeof u === 'object' && u.archived_at === null);
  const archivedUnits = validUnits.filter((u) => u && typeof u === 'object' && u.archived_at !== null);

  const allocated = calculateAllocatedCapacity(validUnits);
  const remaining = Math.round((safeTotal - allocated) * 100) / 100;
  const isOverflow = safeTotal > 0 ? allocated > safeTotal : allocated > 0;
  const overflowAmount = isOverflow ? Math.round((allocated - safeTotal) * 100) / 100 : 0;

  let utilizationPercentage = 0;
  if (safeTotal > 0) {
    utilizationPercentage = Math.round((allocated / safeTotal) * 10000) / 100;
  }

  return {
    totalCapacity: safeTotal,
    allocatedCapacity: allocated,
    remainingCapacity: remaining,
    overflowAmount,
    utilizationPercentage,
    isOverflow,
    activeUnitCount: activeUnits.length,
    archivedUnitCount: archivedUnits.length,
  };
}

/**
 * Formats a numeric capacity value with its unit.
 */
export function formatCapacity(value: number, unit: CapacityUnit): string {
  const safeVal = Number.isFinite(value) ? value : 0;
  const formattedNumber = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(safeVal);

  const unitLabels: Record<CapacityUnit, string> = {
    metric_tons: 'MT',
    quintals: 'Quintals',
    bags: 'Bags',
  };

  return `${formattedNumber} ${unitLabels[unit] || unit}`;
}

export function getUnitDisplayLabel(unit: CapacityUnit): string {
  const labels: Record<CapacityUnit, string> = {
    metric_tons: 'Metric Tons (MT)',
    quintals: 'Quintals (100 kg)',
    bags: 'Bags (approx. 50 kg)',
  };
  return labels[unit] || unit;
}
