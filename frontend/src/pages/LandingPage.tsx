import { Link } from 'react-router-dom';
import {
  Wheat,
  ShieldAlert,
  Thermometer,
  Layers,
  ArrowRight,
  CheckCircle,
  FileSpreadsheet,
  AlertTriangle,
  Lightbulb,
  Building2,
  Sprout,
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      <Navbar />

      <main className="flex-grow">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/60 via-white to-slate-50 py-16 sm:py-24 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs sm:text-sm font-semibold tracking-wide shadow-sm">
                <Sprout className="w-4 h-4 text-emerald-700" />
                <span>Smart Grain Storage for Indian Farmers</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Protect Your Stored Grains From{' '}
                <span className="text-emerald-700 underline decoration-emerald-300 decoration-wavy">
                  Moisture Damage & Spoilage
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                A simple, accessible grain storage monitoring platform designed for small-scale warehouse management. Track temperature, humidity, and grain moisture with actionable recommendations—no physical IoT hardware required to start.
              </p>

              {/* CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3.5 justify-center items-center">
                <Link
                  to="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-base font-semibold text-white bg-emerald-700 hover:bg-emerald-800 shadow-md shadow-emerald-700/20 transition"
                >
                  Create Farmer Account
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-base font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 shadow-sm transition"
                >
                  Sign In to Warehouse
                </Link>
              </div>

              {/* Highlights Strip */}
              <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                <div className="p-3 bg-white rounded-lg border border-slate-200/80 shadow-sm flex items-center gap-2.5">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-slate-700">Manual Daily Logging</span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200/80 shadow-sm flex items-center gap-2.5">
                  <Wheat className="w-5 h-5 text-amber-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-slate-700">Wheat, Rice & Maize</span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200/80 shadow-sm flex items-center gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-slate-700">Early Risk Alerts</span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200/80 shadow-sm flex items-center gap-2.5">
                  <Building2 className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-slate-700">1 Farmer = 1 Warehouse</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SUPPORTED GRAINS SECTION */}
        <section id="grain-types" className="py-16 sm:py-20 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Tailored for Key Indian Food Grains
              </h2>
              <p className="mt-3 text-slate-600 text-sm sm:text-base">
                Each warehouse is dedicated to a single grain variety. Our system evaluates storage safety based on recommended moisture and temperature limits.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Wheat */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover:border-emerald-300 transition shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                  <Wheat className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Wheat (Gehun)</h3>
                <p className="text-xs font-medium text-emerald-700 mt-0.5">Optimal Moisture: Below 12% - 13%</p>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Wheat storage in warm Indian weather is vulnerable to internal heating and weevil infestation when moisture exceeds safe thresholds. Daily tracking catches heating pockets early.
                </p>
                <div className="mt-4 pt-4 border-t border-slate-200 flex items-center text-xs text-slate-500">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mr-1.5" />
                  <span>Monitors insect heating & moisture spikes</span>
                </div>
              </div>

              {/* Rice */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover:border-amber-300 transition shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                  <Wheat className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Rice / Paddy (Dhan)</h3>
                <p className="text-xs font-medium text-amber-700 mt-0.5">Optimal Moisture: Below 13% - 14%</p>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Paddy grains absorb ambient humidity during monsoons, leading to yellowing, fungal growth, and kernel cracking. Tracking relative humidity prevents mold development.
                </p>
                <div className="mt-4 pt-4 border-t border-slate-200 flex items-center text-xs text-slate-500">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mr-1.5" />
                  <span>Humidity and mold prevention checks</span>
                </div>
              </div>

              {/* Maize */}
              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover:border-yellow-300 transition shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-yellow-100 text-yellow-700 flex items-center justify-center mb-4">
                  <Wheat className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Maize / Corn (Makka)</h3>
                <p className="text-xs font-medium text-yellow-700 mt-0.5">Optimal Moisture: Below 13.5%</p>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Maize stored above 14% moisture in humid conditions has high risk of aflatoxin contamination and grain rot. Regular moisture checks safeguard commercial selling value.
                </p>
                <div className="mt-4 pt-4 border-t border-slate-200 flex items-center text-xs text-slate-500">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mr-1.5" />
                  <span>Aflatoxin risk reduction monitoring</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section id="how-it-works" className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                How GrainGuardian AI Works
              </h2>
              <p className="mt-3 text-slate-600 text-sm sm:text-base">
                Three straightforward steps designed for real-world Indian agricultural storage conditions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Step 1 */}
              <div className="relative bg-white p-7 rounded-2xl border border-slate-200 shadow-sm">
                <div className="absolute -top-3 left-6 px-3 py-0.5 bg-emerald-700 text-white text-xs font-bold rounded-full">
                  Step 1
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4 mt-2">
                  <Building2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Register Your Warehouse</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Create your farmer account, name your warehouse, choose your grain type (Wheat, Rice, or Maize), and organize your individual storage units or bag stacks.
                </p>
              </div>

              {/* Step 2 */}
              <div className="relative bg-white p-7 rounded-2xl border border-slate-200 shadow-sm">
                <div className="absolute -top-3 left-6 px-3 py-0.5 bg-emerald-700 text-white text-xs font-bold rounded-full">
                  Step 2
                </div>
                <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4 mt-2">
                  <Thermometer className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Enter Daily Sensor Readings</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Using basic handheld meters or thermometers, record temperature, relative humidity, and grain moisture content into the simple web form.
                </p>
              </div>

              {/* Step 3 */}
              <div className="relative bg-white p-7 rounded-2xl border border-slate-200 shadow-sm">
                <div className="absolute -top-3 left-6 px-3 py-0.5 bg-emerald-700 text-white text-xs font-bold rounded-full">
                  Step 3
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4 mt-2">
                  <Lightbulb className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Get Health Insights & Actions</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Receive instant deterioration risk ratings (Safe, Moderate, Critical) along with straightforward farmer recommendations: aerate, sun-dry, or turn grain bags.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="py-16 sm:py-20 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Designed for Practical Farm Management
              </h2>
              <p className="mt-3 text-slate-600 text-sm sm:text-base">
                Tools that solve real post-harvest storage challenges without complicated technology barriers.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900 text-base">Storage Unit Control</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Track individual silos or storage bays separately so one moist pocket doesn&apos;t ruin an entire harvest.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="w-10 h-10 rounded-lg bg-red-100 text-red-700 flex items-center justify-center mb-4">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900 text-base">Early Spoilage Detection</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Spot high moisture and rising heat trends days before fungal growth or insect infestations become visible.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900 text-base">Actionable Advice</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Get practical, low-cost steps you can perform right away: ventilation schedules, sun-drying guidance, and bag repositioning.
                </p>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center mb-4">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900 text-base">Low-Bandwidth Design</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Lightweight and mobile-first, designed to load rapidly even on modest 3G/4G connectivity in rural areas.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA BANNER SECTION */}
        <section className="py-16 bg-gradient-to-r from-emerald-800 to-emerald-950 text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Start Protecting Your Grain Warehouse Today
            </h2>
            <p className="text-emerald-100 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
              Create a free farmer account to begin tracking temperature, moisture, and deterioration risk for your stored harvest.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-base font-semibold text-emerald-900 bg-white hover:bg-emerald-50 shadow-lg transition"
              >
                Register Warehouse
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-base font-semibold text-white bg-emerald-900/60 hover:bg-emerald-900 border border-emerald-700 transition"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
