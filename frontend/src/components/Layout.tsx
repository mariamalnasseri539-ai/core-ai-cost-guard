import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Shield,
  FileText,
  LayoutGrid,
  Droplets,
  Zap,
  Wifi,
  SlidersHorizontal
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { dashboard, setReportOpen, connectedLive } = useApp();
  const activeWasteCount = dashboard?.activeWasteCount ?? 0;

  const navItems = [
    { to: '/dashboard', label: 'نظرة عامة', icon: LayoutGrid },
    { to: '/water', label: 'المياه', icon: Droplets },
    { to: '/power', label: 'الكهرباء', icon: Zap },
    { to: '/internet', label: 'الإنترنت', icon: Wifi },
    { to: '/rules', label: 'القواعد والتكامل', icon: SlidersHorizontal }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-3 group" aria-label="الصفحة الترحيبية">
              <div className="w-10 h-10 rounded-xl bg-navy-900 text-white flex items-center justify-center shadow-sm group-hover:bg-navy-800 transition-colors">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-500 tracking-wider">C.O.R.E. AI</div>
                <h1 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                  حارس التكاليف الذكي
                </h1>
              </div>
            </Link>

            <div className="flex items-center gap-2.5">
              <span
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"
                title="اتصال لحظي مع الخادم عبر Server-Sent Events"
              >
                <span className={`w-2 h-2 rounded-full ${connectedLive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                متصل بالخادم
              </span>

              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white px-4 py-2 text-xs sm:text-sm font-bold shadow-sm transition-colors"
              >
                <FileText className="w-4 h-4" />
                توليد تقرير مالي ذكي
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="واجهات الموارد" className="flex flex-wrap items-center gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors ${
                        isActive
                          ? 'bg-navy-900 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            <div
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                activeWasteCount > 0
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  activeWasteCount > 0 ? 'bg-red-600 animate-ping' : 'bg-emerald-600'
                }`}
              />
              {activeWasteCount > 0 ? `${activeWasteCount} حالة هدر نشطة` : 'لا يوجد هدر حرج'}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 no-print">
        حارس التكاليف الذكي · C.O.R.E. AI — نظام متكامل لإدارة الموارد والاستدامة (مؤهل لمسابقة شراع)
      </footer>
    </div>
  );
};
