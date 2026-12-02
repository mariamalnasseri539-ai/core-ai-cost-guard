import React, { useEffect, useState } from 'react';
import { X, Printer, Download, BookmarkPlus, FileSpreadsheet } from 'lucide-react';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';
import type { FinancialReportData } from '../types';

export const FinancialReportModal: React.FC = () => {
  const { reportOpen, setReportOpen, pushToast } = useApp();
  const [report, setReport] = useState<FinancialReportData | null>(null);
  const [loading, setLoading] = useState(false);

  const loadReport = async () => {
    setLoading(true);
    try {
      const data = await api.getFinancialReport();
      setReport(data);
    } catch (err) {
      pushToast((err as Error).message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (reportOpen) {
      loadReport();
    }
  }, [reportOpen]);

  if (!reportOpen) return null;

  const handleSaveSnapshot = async () => {
    try {
      const res = await api.saveReportSnapshot();
      setReport(res.report);
      pushToast('تم حفظ نسخة التقرير المالي في سجل قاعدة البيانات', 'success');
    } catch (err) {
      pushToast((err as Error).message, 'danger');
    }
  };

  const formattedDate = report
    ? new Date(report.generatedAt).toLocaleString('ar-SA')
    : new Date().toLocaleString('ar-SA');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="التقرير المالي الذكي"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200 p-6 sm:p-8">
        <button
          type="button"
          onClick={() => setReportOpen(false)}
          aria-label="إغلاق"
          className="no-print absolute top-4 left-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="w-5 h-5" />
        </button>

        {loading || !report ? (
          <div className="py-16 text-center text-slate-500 text-sm">جاري توليد التقرير المالي من الخادم...</div>
        ) : (
          <article id="printable-financial-report" className="space-y-6">
            <header className="border-b border-slate-200 pb-4">
              <div className="text-xs font-extrabold tracking-wider text-navy-900">C.O.R.E. AI</div>
              <h2 className="text-2xl font-black text-slate-900 mt-1">التقرير المالي الذكي</h2>
              <p className="text-xs text-slate-500 mt-1">
                {report.facilityName} · {formattedDate}
              </p>
            </header>

            <p className="text-sm text-slate-700 leading-relaxed">
              السادة أعضاء الإدارة، بلغ التوفير التقديري المحقق بإيقاف حالات الهدر في هذه الجلسة{' '}
              <strong className="text-emerald-600" dir="ltr">
                ${report.breakdown.totals.savings.toFixed(2)}
              </strong>
              ، وتبقى خسارة تقديرية نشطة قدرها{' '}
              <strong className="text-red-600" dir="ltr">
                ${report.breakdown.totals.activeLoss.toFixed(2)}
              </strong>
              . جميع الأرقام تستند إلى القراءات وتعرفة النظام المعتمدة في قاعدة البيانات.
            </p>

            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">التكلفة والتوفير لكل مورد — بالدولار</h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm text-right">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3 font-bold">المورد</th>
                      <th className="py-2.5 px-3 font-bold">الخسارة التي أُوقفت</th>
                      <th className="py-2.5 px-3 font-bold">الخسارة النشطة</th>
                      <th className="py-2.5 px-3 font-bold">التوفير</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {report.breakdown.rows.map((row) => (
                      <tr key={row.type}>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{row.label}</td>
                        <td className="py-2.5 px-3 text-slate-700" dir="ltr">
                          ${row.stoppedLoss.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700" dir="ltr">
                          ${row.activeLoss.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-emerald-600" dir="ltr">
                          ${row.savings.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-extrabold">
                      <td className="py-2.5 px-3 text-slate-900">الإجمالي</td>
                      <td className="py-2.5 px-3 text-slate-900" dir="ltr">
                        ${report.breakdown.totals.stoppedLoss.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-900" dir="ltr">
                        ${report.breakdown.totals.activeLoss.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-700" dir="ltr">
                        ${report.breakdown.totals.savings.toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">الإجراءات الموثّقة</h3>
              {report.documentedActions.length === 0 ? (
                <p className="text-sm text-slate-500">لم تُنفّذ إجراءات توفير في هذه الجلسة بعد.</p>
              ) : (
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
                  {report.documentedActions.map((act) => (
                    <li key={act.id}>
                      {act.action_label} — توفير{' '}
                      <strong className="text-emerald-700" dir="ltr">
                        ${act.saved_amount.toFixed(2)}
                      </strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {report.snapshots.length > 0 && (
              <div className="no-print border-t border-slate-100 pt-3">
                <h3 className="text-xs font-bold text-slate-500 mb-2">آخر النسخ المحفوظة في قاعدة البيانات</h3>
                <div className="flex flex-wrap gap-2">
                  {report.snapshots.slice(0, 4).map((snap) => (
                    <span
                      key={snap.id}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                    >
                      #{snap.id} · توفير ${snap.total_saved.toFixed(2)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-slate-400 border-t border-slate-100 pt-3 leading-relaxed">
              تقرير صادر من خادم C.O.R.E. AI المحلي؛ القراءات الطبيعية والتحذيرات لا تُحتسب كتوفير، والقراءات المستبدلة لا تُجمع كخسائر نشطة.
            </p>
          </article>
        )}

        <div className="no-print mt-6 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white px-4 py-2.5 text-sm font-bold transition-colors"
          >
            <Printer className="w-4 h-4" />
            طباعة التقرير
          </button>

          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 px-3.5 py-2.5 text-sm font-bold transition-colors"
          >
            <BookmarkPlus className="w-4 h-4" />
            حفظ نسخة
          </button>

          <a
            href="/api/reports/export?format=csv"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 px-3.5 py-2.5 text-sm font-bold transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            CSV
          </a>

          <a
            href="/api/reports/export?format=json"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 px-3.5 py-2.5 text-sm font-bold transition-colors"
          >
            <Download className="w-4 h-4" />
            JSON
          </a>
        </div>
      </div>
    </div>
  );
};
