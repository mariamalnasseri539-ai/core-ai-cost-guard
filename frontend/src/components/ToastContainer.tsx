import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 no-print" aria-live="polite">
      {toasts.map((toast) => {
        const styles = {
          success: 'bg-emerald-950 text-emerald-50 border-emerald-700',
          warning: 'bg-amber-950 text-amber-50 border-amber-700',
          danger: 'bg-red-950 text-red-50 border-red-700',
          info: 'bg-navy-900 text-white border-navy-700'
        }[toast.variant];

        const Icon = {
          success: CheckCircle2,
          warning: AlertTriangle,
          danger: ShieldAlert,
          info: Info
        }[toast.variant];

        return (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium transition-all ${styles}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="flex-1">{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="opacity-70 hover:opacity-100 p-0.5"
              aria-label="إغلاق التنبيه"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
