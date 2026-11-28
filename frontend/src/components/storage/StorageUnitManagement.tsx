
import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  Save,
  X,
} from 'lucide-react';

import type {
  StorageUnit,
  StorageUnitInsert,
  StorageUnitType,
  StorageUnitUpdate,
  Warehouse,
} from '@/types/warehouse';

import { STORAGE_UNIT_TYPES } from '@/types/warehouse';

import {
  archiveStorageUnit,
  createStorageUnit,
  getStorageUnits,
  updateStorageUnit,
} from '@/services/storageUnitService';

import { ServiceError } from '@/services/errors';
import { formatCapacity, getUnitDisplayLabel } from '@/lib/capacity';

interface StorageUnitManagementProps {
  warehouse: Warehouse;
  storageUnits: StorageUnit[];
  onUnitsChange: (units: StorageUnit[]) => void | Promise<void>;
}

export default function StorageUnitManagement({
  warehouse,
  storageUnits,
  onUnitsChange,
}: StorageUnitManagementProps) {
  const [name, setName] = useState('');
  const [unitType, setUnitType] = useState<StorageUnitType>('Silo');
  const [capacity, setCapacity] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [archiveId, setArchiveId] = useState<string | null>(null);

  const activeUnits = storageUnits.filter((unit) => !unit.archived_at);
  const archivedUnits = storageUnits.filter((unit) => unit.archived_at);

  const resetForm = () => {
    setName('');
    setUnitType('Silo');
    setCapacity('');
    setEditingId(null);
  };

  const refreshUnits = async () => {
    const units = await getStorageUnits(warehouse.id, true);
    await onUnitsChange(units);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError('Please enter a storage-unit name.');
      return;
    }

    const numericCapacity = Number(capacity);

    if (!Number.isFinite(numericCapacity) || numericCapacity <= 0) {
      setError('Capacity must be a valid positive number.');
      return;
    }

    setSaving(true);

    try {
      if (editingId) {
        const input: StorageUnitUpdate = {
          name: name.trim(),
          unit_type: unitType,
          capacity: numericCapacity,
        };

        await updateStorageUnit(editingId, input);
        setSuccess('Storage unit updated successfully.');
      } else {
        const input: StorageUnitInsert = {
          warehouse_id: warehouse.id,
          name: name.trim(),
          unit_type: unitType,
          capacity: numericCapacity,
        };

        await createStorageUnit(input);
        setSuccess('Storage unit created successfully.');
      }

      await refreshUnits();
      resetForm();
    } catch (err) {
      setError(
        err instanceof ServiceError
          ? err.message
          : 'Unable to save the storage unit.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (unit: StorageUnit) => {
    setEditingId(unit.id);
    setName(unit.name);
    setUnitType(unit.unit_type);
    setCapacity(String(unit.capacity));
    setError(null);
    setSuccess(null);
    setArchiveId(null);
  };

  const handleArchive = async (id: string) => {
    setError(null);
    setSuccess(null);
    setSaving(true);

    try {
      await archiveStorageUnit(id);
      await refreshUnits();

      setArchiveId(null);

      if (editingId === id) {
        resetForm();
      }

      setSuccess('Storage unit archived successfully.');
    } catch (err) {
      setError(
        err instanceof ServiceError
          ? err.message
          : 'Unable to archive the storage unit.'
      );
    } finally {
      setSaving(false);
    }
  };

  const fieldClass =
    'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:bg-slate-100';

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <h2 className="text-base font-bold text-slate-900">
          Storage Unit Management
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Manage storage units inside your {warehouse.grain_type} warehouse.
        </p>
      </div>

      <div className="space-y-5 p-5">
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-slate-200 bg-slate-50 p-4"
        >
          <h3 className="text-sm font-bold text-slate-800">
            {editingId ? 'Edit Storage Unit' : 'Add Storage Unit'}
          </h3>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="storage-name" className="text-sm font-medium text-slate-700">
                Storage unit name
              </label>
              <input
                id="storage-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                disabled={saving}
                className={fieldClass}
                placeholder="e.g. Wheat Silo 1"
                required
              />
            </div>

            <div>
              <label htmlFor="storage-type" className="text-sm font-medium text-slate-700">
                Storage type
              </label>
              <select
                id="storage-type"
                value={unitType}
                onChange={(event) =>
                  setUnitType(event.target.value as StorageUnitType)
                }
                disabled={saving}
                className={fieldClass}
              >
                {STORAGE_UNIT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="storage-capacity" className="text-sm font-medium text-slate-700">
                Capacity ({getUnitDisplayLabel(warehouse.capacity_unit)})
              </label>
              <input
                id="storage-capacity"
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={capacity}
                onChange={(event) => setCapacity(event.target.value)}
                disabled={saving}
                className={fieldClass}
                placeholder="Enter storage capacity"
                required
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : editingId ? (
                <Save className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Save Changes'
                  : 'Add Storage Unit'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
            )}
          </div>
        </form>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">
              Active Storage Units
            </h3>
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
              {activeUnits.length} units
            </span>
          </div>

          {activeUnits.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
              <p className="text-sm font-medium text-slate-700">
                No storage units added yet.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Add your first storage unit using the form above.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeUnits.map((unit) => (
                <div
                  key={unit.id}
                  className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {unit.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {unit.unit_type} ·{' '}
                      {formatCapacity(unit.capacity, warehouse.capacity_unit)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(unit)}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    {archiveId === unit.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleArchive(unit.id)}
                          disabled={saving}
                          className="rounded-lg bg-red-700 px-3 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60"
                        >
                          Confirm Archive
                        </button>
                        <button
                          type="button"
                          onClick={() => setArchiveId(null)}
                          disabled={saving}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setArchiveId(unit.id)}
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        Archive
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {archivedUnits.length > 0 && (
          <div>
            <h3 className="mb-3 text-sm font-bold text-slate-700">
              Archived Storage Units ({archivedUnits.length})
            </h3>

            <div className="space-y-2">
              {archivedUnits.map((unit) => (
                <div
                  key={unit.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      {unit.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {unit.unit_type} ·{' '}
                      {formatCapacity(unit.capacity, warehouse.capacity_unit)}
                    </p>
                  </div>

                  <span className="rounded-full bg-slate-200 px-2 py-1 text-xs text-slate-600">
                    Archived
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
