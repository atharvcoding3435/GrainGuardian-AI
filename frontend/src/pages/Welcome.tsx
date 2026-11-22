import { Link } from "react-router-dom";

export default function WelcomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6">
      <div className="max-w-2xl text-center space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-white font-medium shadow-lg shadow-blue-500/30">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-wheat"><path d="M2 10s2 4 4 4c2 0 4-4 4-4m12-4s-2-4-4-4c-2 0-4 4-4 4m-8-8s-2 4-4 4c-2 0-4-4-4-4m8 4s2-4 4-4c2 0 4 4 4 4"/></svg>
          GrainGuardian AI
        </div>
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight">IoT-Based Smart Grain Storage Monitoring System</h1>
        <p className="text-lg text-slate-600 leading-relaxed">
          Helping small-scale Indian farmers monitor the condition of grains stored in warehouses — temperature, humidity, and grain moisture tracking with deterioration risk assessment and recommendations.
        </p>
        <nav className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/dashboard" className="px-6 py-2.5 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800 transition">
            Open Dashboard
          </Link>
        </nav>
        <p className="text-xs text-slate-400">
          Phase 1: Project setup complete. Authentication, warehouse management, and ML features coming next.
        </p>
      </div>
    </div>
  );
}
