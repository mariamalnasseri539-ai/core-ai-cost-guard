import React from 'react';
import { Cpu, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AgentDecisionCard: React.FC = () => {
  const { dashboard, executeAlertAction, busy } = useApp();
  if (!dashboard) return null;

  const { agentDecision, alerts } = dashboard;
  const lastAlert = agentDecision.lastAlertId
    ? alerts.find((a) => a.id === agentDecision.lastAlertId)
    : null;

  const canExecuteManually =
    lastAlert &&
    lastAlert.severity === 'critical' &&
    lastAlert.action_taken === 0;

  const statusMeta = {
    normal: { label: 'طبيعي', color: 'text-emerald-600' },
    warning: { label: 'تحذير', color: 'text-amber-600' },
    critical: { label: 'هدر حرج', color: 'text-red-600' }
  }[agentDecision.status];

  return (
    <section
      aria-label="مخرجات الوكيل الذكي"
      className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-navy-900" />
          <h2 className="font-bold text-slate-900 text-base sm:text-lg">قرار الوكيل المحلي</h2>
        </div>

        {canExecuteManually && lastAlert && (
          <button
            type="button"
            disabled={busy}
            onClick={() => executeAlertAction(lastAlert.id)}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs sm:text-sm font-bold shadow-sm transition-colors disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            تنفيذ الإجراء المقترح الآن (${lastAlert.estimated_loss.toFixed(2)})
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
        <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
          <div className="text-xs font-semibold text-slate-500 mb-1">١. الحالة</div>
          <div className={`text-base font-extrabold ${statusMeta.color}`}>{statusMeta.label}</div>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
          <div className="text-xs font-semibold text-slate-500 mb-1">٢. الإجراء المتخذ أو المقترح</div>
          <div className="font-semibold text-slate-800 leading-relaxed">{agentDecision.actionText}</div>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
          <div className="text-xs font-semibold text-slate-500 mb-1">٣. الخسارة التقديرية بالدولار</div>
          <div className="text-lg font-extrabold text-slate-900" dir="ltr">
            ${agentDecision.estimatedLoss.toFixed(2)}
          </div>
        </div>

        <div className="rounded-lg bg-slate-50 border border-slate-100 p-3">
          <div className="text-xs font-semibold text-slate-500 mb-1">٤. الملخص المالي</div>
          <div className="text-slate-700 leading-relaxed">{agentDecision.financialSummary}</div>
        </div>
      </div>
    </section>
  );
};
