import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AlertItem, ResourceType } from '../types';

interface AlertLogProps {
  resourceFilter?: ResourceType | 'all';
  emptyMessage?: string;
}

export const AlertLog: React.FC<AlertLogProps> = ({
  resourceFilter = 'all',
  emptyMessage = 'لا توجد تنبيهات مسجّلة في هذه الجلسة.'
}) => {
  const { dashboard, executeAlertAction, acknowledgeAlert, busy } = useApp();
  const [severityFilter, setSeverityFilter] = useState<'all' | 'critical' | 'warning' | 'normal'>('all');

  const alerts = useMemo(() => {
    const raw = dashboard?.alerts ?? [];
    return raw.filter((a) => {
      if (resourceFilter !== 'all' && a.resource_type !== resourceFilter) return false;
      if (severityFilter !== 'all' && a.severity !== severityFilter) return false;
      return true;
    });
  }, [dashboard?.alerts, resourceFilter, severityFilter]);

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return iso;
    }
  };

  const renderBadge = (alert: AlertItem) => {
    if (alert.severity === 'critical') {
      return alert.action_taken ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-xs font-bold">
          <CheckCircle2 className="w-3.5 h-3.5" />
          تم الإيقاف
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 text-red-800 px-2.5 py-0.5 text-xs font-bold">
          <ShieldAlert className="w-3.5 h-3.5" />
          هدر حرج
        </span>
      );
    }
    if (alert.severity === 'warning') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-xs font-bold">
          <AlertTriangle className="w-3.5 h-3.5" />
          تحذير
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-bold">
        <Info className="w-3.5 h-3.5" />
        طبيعي
      </span>
    );
  };

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-bold text-slate-900 text-base sm:text-lg">سجل التنبيهات المصنّفة</h2>
          <p className="text-xs text-slate-500">تحذير أو هدر حرج · قراءات طبيعية بلا إنذارات</p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'all', label: 'الكل' },
              { id: 'critical', label: 'هدر حرج' },
              { id: 'warning', label: 'تحذير' },
              { id: 'normal', label: 'طبيعي' }
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSeverityFilter(f.id)}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                severityFilter === f.id
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 py-8 text-center text-sm text-slate-500">
          {emptyMessage}
        </div>
      ) : (
        <ul className="space-y-2.5">
          {alerts.map((alert) => {
            const borderColor =
              alert.severity === 'critical'
                ? alert.action_taken
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-red-200 bg-red-50/50'
                : alert.severity === 'warning'
                  ? 'border-amber-200 bg-amber-50/40'
                  : 'border-slate-200 bg-slate-50/40';

            return (
              <li
                key={alert.id}
                className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${borderColor}`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {renderBadge(alert)}
                    <span className="font-bold text-slate-900 text-sm">
                      {alert.resource_name}: {alert.reading_value} {alert.unit}
                      {alert.idle_minutes > 0 ? ` · خمول ${alert.idle_minutes} دقيقة` : ''}
                    </span>
                    <span className="text-xs text-slate-500">· {formatTime(alert.created_at)}</span>
                  </div>
                  <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
                    {alert.estimated_loss > 0 && (
                      <span>
                        خسارة تقديرية لهذه الحالة:{' '}
                        <strong dir="ltr">${alert.estimated_loss.toFixed(2)}</strong>
                      </span>
                    )}
                    {alert.action_taken === 1 && (
                      <span className="text-emerald-700 font-semibold">· {alert.action_label}</span>
                    )}
                    {alert.is_replaced === 1 && (
                      <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        استُبدلت بقراءة جديدة
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {alert.severity === 'critical' && alert.action_taken === 0 && alert.is_replaced === 0 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => executeAlertAction(alert.id)}
                      className="rounded-lg bg-navy-900 hover:bg-navy-800 text-white px-3 py-1.5 text-xs font-bold transition-colors disabled:opacity-50"
                    >
                      اعتماد الإيقاف
                    </button>
                  )}
                  {alert.acknowledged === 0 && alert.action_taken === 0 && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => acknowledgeAlert(alert.id)}
                      className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-2.5 py-1.5 text-xs font-semibold transition-colors"
                    >
                      تأكيد الاطلاع
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
