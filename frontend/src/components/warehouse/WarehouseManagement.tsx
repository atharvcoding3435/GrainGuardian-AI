
import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Loader2,
  Lock,
  RefreshCw,
} from 'lucide-react';

import type {
  StorageUnit,
  Warehouse,
  WarehouseInsert,
  WarehouseUpdate,
} from '@/types/warehouse';

import {
  createWarehouse,
  getFarmerWarehouse,
  isGrainTypeLocked,
  updateWarehouse,
} from '@/services/warehouseService';

import { getStorageUnits } from '@/services/storageUnitService';
import { ServiceError } from '@/services/errors';

import {
  calculateCapacityStatus,
  formatCapacity,
  getUnitDisplayLabel,
} from '@/lib/capacity';

import WarehouseForm from './WarehouseForm';
import StorageUnitManagement from '@/components/storage/StorageUnitManagement';

export default function WarehouseManagement() {
  const [warehouse, setWarehouse] = useState<Warehouse | null>(null);
  const [storageUnits, setStorageUnits] = useState<StorageUnit[]>([]);
  const [draftCapacity, setDraftCapacity] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadWarehouse = async () => {
    setLoading(true);
    setError(null);

    try {
      const current = await getFarmerWarehouse();
      setWarehouse(current);

      if (current) {
        setDraftCapacity(current.total_capacity);

        try {
          const units = await getStorageUnits(current.id, true);
          setStorageUnits(units);
        } catch (unitsError) {
          setStorageUnits([]);
          setError(
            unitsError instanceof ServiceError
              ? unitsError.message
              : 'Unable to load storage-unit records.'
          );
        }
      } else {
        setStorageUnits([]);
        setDraftCapacity(0);
      }
    } catch (warehouseError) {
      setWarehouse(null);
      setStorageUnits([]);

      setError(
        warehouseError instanceof ServiceError
          ? warehouseError.message
          : 'Unable to load the warehouse profile.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        const current = await getFarmerWarehouse();

        if (!active) return;

        setWarehouse(current);

        if (current) {
          setDraftCapacity(current.total_capacity);

          try {
            const units = await getStorageUnits(current.id, true);

            if (!active) return;

            setStorageUnits(units);
          } catch (unitsError) {
            if (!active) return;

            setStorageUnits([]);

            setError(
              unitsError instanceof ServiceError
                ? unitsError.message
                : 'Unable to load storage-unit records.'
            );
          }
        } else {
          setStorageUnits([]);
          setDraftCapacity(0);
        }
      } catch (warehouseError) {
        if (!active) return;

        setWarehouse(null);
        setStorageUnits([]);

        setError(
          warehouseError instanceof ServiceError
            ? warehouseError.message
            : 'Unable to load the warehouse profile.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  const grainLocked = warehouse
    ? isGrainTypeLocked(warehouse)
    : false;

  const capacityUnitLocked = storageUnits.length > 0;

  const capacityStatus = useMemo(() => {
    if (!warehouse) return null;

    return calculateCapacityStatus(draftCapacity, storageUnits);
  }, [draftCapacity, storageUnits, warehouse]);

  const refreshAfterLockChange = async () => {
    await loadWarehouse();
  };

  const handleCreate = async (input: WarehouseInsert) => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const created = await createWarehouse(input);

      setWarehouse(created);
      setStorageUnits([]);
      setDraftCapacity(created.total_capacity);

      setSuccess('Warehouse created successfully.');
    } catch (createError) {
      setError(
        createError instanceof ServiceError
          ? createError.message
          : 'Unable to create the warehouse.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (input: WarehouseUpdate) => {
    if (!warehouse) return;

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const updated = await updateWarehouse(warehouse.id, input);

      setWarehouse(updated);
      setDraftCapacity(updated.total_capacity);

      setSuccess('Warehouse changes saved successfully.');

      try {
        const units = await getStorageUnits(updated.id, true);
        setStorageUnits(units);
      } catch {
        // Preserve the saved warehouse if unit refresh fails.
      }
    } catch (updateError) {
      const serviceError =
        updateError instanceof ServiceError
          ? updateError
          : new ServiceError(
              'Unable to save warehouse changes.',
              'UNKNOWN_ERROR',
              updateError
            );

      setError(serviceError.message);

      if (
        serviceError.code === 'GRAIN_TYPE_LOCKED' ||
        serviceError.code === 'CAPACITY_UNIT_LOCKED'
      ) {
        await refreshAfterLockChange();
      }
    } finally {
      setSaving(false);
    }
  };

  // Called whenever storage units are created, edited or archived.
  const handleStorageUnitsChange = async (units: StorageUnit[]) => {
    setStorageUnits(units);

    if (!warehouse) return;

    try {
      const updatedWarehouse = await getFarmerWarehouse();

      if (updatedWarehouse) {
        setWarehouse(updatedWarehouse);
        setDraftCapacity(updatedWarehouse.total_capacity);
      }
    } catch {
      setError(
        'Storage units were updated, but warehouse status could not be refreshed. Please reload.'
      );
    }
  };

  if (loading) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex min-h-32 items-center justify-center gap-2 text-sm font-medium text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-700" />
          Loading warehouse profile...
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <Building2 className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900">
                Warehouse Profile
              </h2>

              <p className="text-xs text-slate-500">
                {warehouse
                  ? 'Manage one registered warehouse'
                  : 'Set up your warehouse'}
              </p>
            </div>
          </div>
        </div>

        {warehouse && (
          <span className="self-start rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 sm:self-auto">
            Registered
          </span>
        )}
      </div>

      <div className="p-5">
        {error && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={() => void loadWarehouse()}
              className="inline-flex flex-shrink-0 items-center gap-1 text-xs font-semibold underline decoration-red-300 underline-offset-2"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {!warehouse && !error && (
          <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            No warehouse is registered yet. Create one to continue setting up
            this farmer account.
          </div>
        )}

        {warehouse && capacityStatus && (
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">
                Total capacity
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {formatCapacity(
                  capacityStatus.totalCapacity,
                  warehouse.capacity_unit
                )}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">Allocated</p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {formatCapacity(
                  capacityStatus.allocatedCapacity,
                  warehouse.capacity_unit
                )}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">Remaining</p>
              <p
                className={`mt-1 text-sm font-bold ${
                  capacityStatus.remainingCapacity < 0
                    ? 'text-amber-700'
                    : 'text-slate-900'
                }`}
              >
                {formatCapacity(
                  capacityStatus.remainingCapacity,
                  warehouse.capacity_unit
                )}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-medium text-slate-500">Utilization</p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {capacityStatus.utilizationPercentage}%
              </p>
            </div>
          </div>
        )}

        {warehouse && capacityStatus?.isOverflow && (
          <div className="mb-5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>
              Allocated capacity exceeds warehouse capacity by{' '}
              {formatCapacity(
                capacityStatus.overflowAmount,
                warehouse.capacity_unit
              )}
              . This is a warning only; saving remains available.
            </span>
          </div>
        )}

        {warehouse && (
          <div className="mb-5 grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              {grainLocked ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              )}

              <span>
                Grain type: {grainLocked ? 'Locked' : 'Editable'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {capacityUnitLocked ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              )}

              <span>
                Capacity unit: {getUnitDisplayLabel(warehouse.capacity_unit)} ·{' '}
                {capacityUnitLocked ? 'Locked' : 'Editable'}
              </span>
            </div>
          </div>
        )}

        <WarehouseForm
          warehouse={warehouse}
          grainLocked={grainLocked}
          capacityUnitLocked={capacityUnitLocked}
          saving={saving}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
          onDraftCapacityChange={setDraftCapacity}
        />

        {/* Storage unit management */}
        {warehouse && (
          <div className="mt-6 border-t border-slate-200 pt-6">
            <StorageUnitManagement
              warehouse={warehouse}
              storageUnits={storageUnits}
              onUnitsChange={handleStorageUnitsChange}
            />
          </div>
        )}
      </div>
    </section>
  );
}
