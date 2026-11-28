
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wheat,
  LogOut,
  Layers,
  Thermometer,
  ShieldCheck,
  User,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Building2,
  Database,
  Gauge,
  Loader2,
  RefreshCw,
} from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import WarehouseManagement from '@/components/warehouse/WarehouseManagement';

import type { StorageUnit, Warehouse } from '@/types/warehouse';

import { getFarmerWarehouse } from '@/services/warehouseService';
import { getStorageUnits } from '@/services/storageUnitService';

import {
  calculateCapacityStatus,
  formatCapacity,
} from '@/lib/capacity';

export default function DashboardPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [warehouse, setWarehouse] = useState<Warehouse | null>(null);
  const [storageUnits, setStorageUnits] = useState<StorageUnit[]>([]);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const loadDashboardSummary = async () => {
    setSummaryLoading(true);
    setSummaryError(null);

    try {
      const currentWarehouse = await getFarmerWarehouse();
      setWarehouse(currentWarehouse);

      if (currentWarehouse) {
        const units = await getStorageUnits(currentWarehouse.id, true);
        setStorageUnits(units);
      } else {
        setStorageUnits([]);
      }
    } catch (error) {
      console.error('Dashboard summary loading failed:', error);
      setSummaryError('Unable to load live warehouse information.');
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        const currentWarehouse = await getFarmerWarehouse();

        if (!active) return;

        setWarehouse(currentWarehouse);

        if (currentWarehouse) {
          const units = await getStorageUnits(currentWarehouse.id, true);

          if (!active) return;

          setStorageUnits(units);
        } else {
          setStorageUnits([]);
        }
      } catch (error) {
        if (!active) return;

        console.error('Dashboard summary loading failed:', error);
        setSummaryError('Unable to load live warehouse information.');
      } finally {
        if (active) setSummaryLoading(false);
      }
    };

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  const activeUnits = useMemo(
    () => storageUnits.filter((unit) => !unit.archived_at),
    [storageUnits]
  );

  const capacityStatus = useMemo(() => {
    if (!warehouse) return null;

    return calculateCapacityStatus(
      warehouse.total_capacity,
      storageUnits
    );
  }, [warehouse, storageUnits]);

  const handleLogout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const farmerName =
    (user?.user_metadata as { full_name?: string })?.full_name ||
    user?.email?.split('@')[0] ||
    'Farmer';

  const farmerEmail = user?.email || 'N/A';
  const isEmailConfirmed = Boolean(user?.email_confirmed_at);

  const lastSignIn = user?.last_sign_in_at
    ? new Date(user.last_sign_in_at).toLocaleString()
    : 'Active session';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-2 group">
                <div className="w-9 h-9 rounded-lg bg-emerald-700 flex items-center justify-center text-white shadow-sm">
                  <Wheat className="w-5 h-5" />
                </div>
                <span className="font-bold text-lg text-slate-900 tracking-tight">
                  GrainGuardian AI
                </span>
              </Link>

              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                Dashboard
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-semibold text-slate-900">
                  {farmerName}
                </span>
                <span className="text-[11px] text-slate-500">
                  {farmerEmail}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-900 rounded-2xl p-6 sm:p-8 text-white shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-700/80 text-emerald-200 text-xs font-medium mb-3">
                <User className="w-3.5 h-3.5" />
                <span>Authenticated Farmer Session</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Namaste, {farmerName}
              </h1>

              <p className="mt-1 text-sm sm:text-base text-emerald-100 max-w-2xl">
                Your GrainGuardian AI storage monitoring hub is active.
                Manage your warehouse and monitor your storage capacity.
              </p>
            </div>

            <div className="flex sm:flex-col items-start sm:items-end gap-2 text-xs text-emerald-200">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{lastSignIn}</span>
              </span>

              <span className="flex items-center gap-1">
                {isEmailConfirmed ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Email Verified</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-amber-300" />
                    <span>Email Verification Pending</span>
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Live Warehouse Overview */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Warehouse Overview
              </h2>
              <p className="text-xs text-slate-500">
                Live information retrieved from your registered warehouse.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadDashboardSummary()}
              disabled={summaryLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${summaryLoading ? 'animate-spin' : ''}`} />
              Refresh Overview
            </button>
          </div>

          {summaryLoading ? (
            <div className="flex min-h-36 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-700" />
              Loading warehouse overview...
            </div>
          ) : summaryError ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                {summaryError}
              </div>
              <button
                type="button"
                onClick={() => void loadDashboardSummary()}
                className="text-xs font-semibold underline"
              >
                Retry
              </button>
            </div>
          ) : !warehouse || !capacityStatus ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
              <Building2 className="mx-auto mb-3 h-8 w-8 text-slate-400" />
              <h3 className="font-semibold text-slate-900">
                No warehouse registered
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Register your warehouse below to see its live overview here.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

                {/* Active Storage Units */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                      <Layers className="w-5 h-5" />
                    </div>
                    <span className="text-xs text-emerald-700 font-medium">
                      Live
                    </span>
                  </div>
                  <p className="mt-4 text-xs text-slate-500">
                    Active Storage Units
                  </p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {activeUnits.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {storageUnits.length - activeUnits.length} archived
                  </p>
                </div>

                {/* Total Capacity */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <p className="mt-4 text-xs text-slate-500">
                    Total Warehouse Capacity
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {formatCapacity(
                      capacityStatus.totalCapacity,
                      warehouse.capacity_unit
                    )}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {warehouse.name}
                  </p>
                </div>

                {/* Allocated Capacity */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Database className="w-5 h-5" />
                  </div>
                  <p className="mt-4 text-xs text-slate-500">
                    Allocated Capacity
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {formatCapacity(
                      capacityStatus.allocatedCapacity,
                      warehouse.capacity_unit
                    )}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Across active storage units
                  </p>
                </div>

                {/* Remaining Capacity */}
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                    <Gauge className="w-5 h-5" />
                  </div>
                  <p className="mt-4 text-xs text-slate-500">
                    Remaining Capacity
                  </p>
                  <p className={`mt-1 text-xl font-bold ${
                    capacityStatus.remainingCapacity < 0
                      ? 'text-amber-700'
                      : 'text-slate-900'
                  }`}>
                    {formatCapacity(
                      capacityStatus.remainingCapacity,
                      warehouse.capacity_unit
                    )}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {capacityStatus.utilizationPercentage}% utilization
                  </p>
                </div>
              </div>

              {capacityStatus.isOverflow && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  Allocated capacity exceeds warehouse capacity. Review your
                  storage-unit allocations.
                </div>
              )}
            </>
          )}
        </section>

        {/* Warehouse Management */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Warehouse Management
            </h2>
            <p className="text-xs text-slate-500">
              Manage your warehouse profile and individual storage units.
            </p>
          </div>

          <WarehouseManagement />
        </section>

        {/* Upcoming Modules */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Monitoring Modules
            </h2>
            <p className="text-xs text-slate-500">
              These modules will become functional in upcoming development phases.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Sensor Readings */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
                  <Thermometer className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900 text-sm">
                  Daily Sensor Readings
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Manually log temperature, relative humidity, and grain moisture measurements.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Module Status</span>
                <span className="font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded">
                  Coming Soon
                </span>
              </div>
            </div>

            {/* Deterioration Risk */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900 text-sm">
                  Deterioration Risk
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Future rule-based risk assessments and actionable aeration or sun-drying advice.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Module Status</span>
                <span className="font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded">
                  Coming Soon
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Authentication Verification */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Verified Authentication State</span>
            </h2>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Supabase Auth Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-400 block mb-1">
                Farmer Account ID
              </span>
              <code className="text-slate-700 font-mono break-all">
                {user?.id || 'N/A'}
              </code>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-400 block mb-1">
                Registered Email
              </span>
              <span className="text-slate-800 font-medium">
                {farmerEmail}
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-400 block mb-1">
                Session Storage
              </span>
              <span className="text-emerald-700 font-medium">
                Encrypted Local Storage (Auto-Refresh)
              </span>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
            <span>GrainGuardian AI • Review 1 Prototype</span>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-medium"
            >
              <span>View Landing Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
