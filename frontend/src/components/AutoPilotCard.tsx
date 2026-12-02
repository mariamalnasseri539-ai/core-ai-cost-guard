import React from 'react';
import { Bot } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AutoPilotCard: React.FC = () => {
  const { dashboard, toggleAutoPilot, busy } = useApp();
  const autoPilot = dashboard?.settings.autoPilot ?? false;

  return (
    <section
      aria-label="وضع الوكيل"
      className={`rounded-xl border transition-colors p-4 sm:p-5 shadow-sm ${
        autoPilot
          ? 'bg-emerald-50/70 border-emerald-300 border-r-4 border-r-emerald-600'
          : 'bg-white border-slate-200 border-r-4 border-r-navy-900'
      }`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className={`p-2 rounded-lg ${autoPilot ? 'bg-emerald-100 text-emerald-700' : 'bg-navy-50 text-navy-900'}`}>
          <Bot className="w-5 h-5" />
        </div>
        <h2 className="font-bold text-slate-900 text-base sm:text-lg">
          التدخل التلقائي للوكيل الذكي{' '}
          <span className="text-xs font-semibold text-slate-500">AI Auto-Pilot</span>
        </h2>

        <span
          className={`rounded-md px-3 py-1 text-xs sm:text-sm font-bold ${
            autoPilot ? 'bg-emerald-100 text-emerald-700' : 'bg-navy-50 text-navy-900'
          }`}
        >
          {autoPilot ? 'مفعّل' : 'يدوي'}
        </span>

        <button
          type="button"
          role="switch"
          aria-checked={autoPilot}
          aria-label="تفعيل التدخل التلقائي"
          disabled={busy}
          onClick={toggleAutoPilot}
          dir="ltr"
          className={`ms-auto relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-navy-900 focus:ring-offset-2 disabled:opacity-60 ${
            autoPilot ? 'bg-emerald-600' : 'bg-slate-300'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              autoPilot ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        {autoPilot
          ? 'يتدخل تلقائياً عند تحقق شروط الهدر الحرج؛ ذروة العمل الطبيعية تبقى قيد التشغيل.'
          : 'يحلّل القراءات ويقترح الإجراء؛ ينتظر قرارك اليدوي قبل إيقاف أي مورد.'}
      </p>
    </section>
  );
};
