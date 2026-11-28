import { useState, type FormEvent } from 'react';
import { AlertCircle, Lock, Save } from 'lucide-react';
import {
  GRAIN_TYPES,
  CAPACITY_UNITS,
  type CapacityUnit,
  type GrainType,
  type Warehouse,
  type WarehouseInsert,
  type WarehouseUpdate,
} from '@/types/warehouse';
import {
  validateWarehouseInsert,
  validateWarehouseUpdate,
} from '@/lib/validation';
import { getUnitDisplayLabel } from '@/lib/capacity';

interface WarehouseFormProps {
  warehouse: Warehouse | null;
  grainLocked: boolean;
  capacityUnitLocked: boolean;
  saving: boolean;
  onCreate: (input: WarehouseInsert) => Promise<void>;
  onUpdate: (input: WarehouseUpdate) => Promise<void>;
  onDraftCapacityChange?: (value: number) => void;
}

export default function WarehouseForm({
  warehouse,
  grainLocked,
  capacityUnitLocked,
  saving,
  onCreate,
  onUpdate,
  onDraftCapacityChange,
}: WarehouseFormProps) {
  const [name, setName] = useState(warehouse?.name ?? '');
  const [location, setLocation] = useState(warehouse?.location ?? '');
  const [grainType, setGrainType] = useState<GrainType>(warehouse?.grain_type ?? 'Wheat');
  const [totalCapacity, setTotalCapacity] = useState(
    warehouse ? String(warehouse.total_capacity) : ''
  );
  const [capacityUnit, setCapacityUnit] = useState<CapacityUnit>(
    warehouse?.capacity_unit ?? 'metric_tons'
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleCapacityChange = (value: string) => {
    setTotalCapacity(value);
    onDraftCapacityChange?.(Number(value));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});

    if (!warehouse) {
      const input: WarehouseInsert = {
        name,
        location,
        grain_type: grainType,
        total_capacity: Number(totalCapacity),
        capacity_unit: capacityUnit,
      };
      const validation = validateWarehouseInsert(input);
      if (!validation.isValid) {
        setFieldErrors(validation.errors);
        return;
      }
      await onCreate(input);
      return;
    }

    const input: WarehouseUpdate = {};
    if (name.trim() !== warehouse.name) input.name = name;
    if (location.trim() !== warehouse.location) input.location = location;
    if (!grainLocked && grainType !== warehouse.grain_type) input.grain_type = grainType;
    if (totalCapacity !== '' && Number(totalCapacity) !== warehouse.total_capacity) {
      input.total_capacity = Number(totalCapacity);
    }
    if (!capacityUnitLocked && capacityUnit !== warehouse.capacity_unit) {
      input.capacity_unit = capacityUnit;
    }

    if (Object.keys(input).length === 0) {
      setFieldErrors({ form: 'There are no changes to save.' });
      return;
    }

    const validation = validateWarehouseUpdate(input);
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      return;
    }
    await onUpdate(input);
  };

  const reset = () => {
    setName(warehouse?.name ?? '');
    setLocation(warehouse?.location ?? '');
    setGrainType(warehouse?.grain_type ?? 'Wheat');
    setTotalCapacity(warehouse ? String(warehouse.total_capacity) : '');
    setCapacityUnit(warehouse?.capacity_unit ?? 'metric_tons');
    setFieldErrors({});
    onDraftCapacityChange?.(warehouse?.total_capacity ?? 0);
  };

  const fieldClass =
    'mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500';

  return (
    <form onSubmit={handleSubmit} noValidate>
      {fieldErrors.form && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <span>{fieldErrors.form}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="warehouse-name" className="text-sm font-semibold text-slate-700">
            Warehouse name
          </label>
          <input
            id="warehouse-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={100}
            disabled={saving}
            className={fieldClass}
            placeholder="e.g. North Village Warehouse"
            aria-invalid={Boolean(fieldErrors.name)}
          />
          {fieldErrors.name && <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>}
        </div>

        <div>
          <label htmlFor="warehouse-location" className="text-sm font-semibold text-slate-700">
            Location
          </label>
          <input
            id="warehouse-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            maxLength={200}
            disabled={saving}
            className={fieldClass}
            placeholder="Village, district or address"
            aria-invalid={Boolean(fieldErrors.location)}
          />
          {fieldErrors.location && <p className="mt-1 text-xs text-red-700">{fieldErrors.location}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="warehouse-grain" className="text-sm font-semibold text-slate-700">
              Grain type
            </label>
            {grainLocked && <Lock className="h-3.5 w-3.5 text-slate-400" aria-label="Locked" />}
          </div>
          <select
            id="warehouse-grain"
            value={grainType}
            onChange={(event) => setGrainType(event.target.value as GrainType)}
            disabled={saving || grainLocked}
            className={fieldClass}
            aria-describedby="grain-lock-help"
          >
            {GRAIN_TYPES.map((grain) => (
              <option key={grain} value={grain}>{grain}</option>
            ))}
          </select>
          {fieldErrors.grain_type && <p className="mt-1 text-xs text-red-700">{fieldErrors.grain_type}</p>}
          {grainLocked && (
            <p id="grain-lock-help" className="mt-1 text-xs text-slate-500">
              Grain type is permanently locked after the first storage unit is created.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="warehouse-unit" className="text-sm font-semibold text-slate-700">
            Capacity unit
          </label>
          <select
            id="warehouse-unit"
            value={capacityUnit}
            onChange={(event) => setCapacityUnit(event.target.value as CapacityUnit)}
            disabled={saving || capacityUnitLocked}
            className={fieldClass}
            aria-describedby="capacity-unit-help"
          >
            {CAPACITY_UNITS.map((unit) => (
              <option key={unit} value={unit}>{getUnitDisplayLabel(unit)}</option>
            ))}
          </select>
          {fieldErrors.capacity_unit && <p className="mt-1 text-xs text-red-700">{fieldErrors.capacity_unit}</p>}
          {capacityUnitLocked && (
            <p id="capacity-unit-help" className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <Lock className="h-3 w-3" />
              Capacity unit is locked because storage-unit records exist.
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="warehouse-capacity" className="text-sm font-semibold text-slate-700">
            Total capacity
          </label>
          <input
            id="warehouse-capacity"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={totalCapacity}
            onChange={(event) => handleCapacityChange(event.target.value)}
            disabled={saving}
            className={fieldClass}
            placeholder="Enter positive capacity"
            aria-invalid={Boolean(fieldErrors.total_capacity)}
          />
          {fieldErrors.total_capacity && <p className="mt-1 text-xs text-red-700">{fieldErrors.total_capacity}</p>}
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        {warehouse && (
          <button
            type="button"
            onClick={reset}
            disabled={saving}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Reset
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : warehouse ? 'Save Changes' : 'Create Warehouse'}
        </button>
      </div>
    </form>
  );
}
