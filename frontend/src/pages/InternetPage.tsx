import React from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/Layout';
import { AutoPilotCard } from '../components/AutoPilotCard';
import { SimulationBar } from '../components/SimulationBar';
import { AgentDecisionCard } from '../components/AgentDecisionCard';
import { AlertLog } from '../components/AlertLog';

export const InternetPage: React.FC = () => {
  const { dashboard, toggleResource, busy } = useApp();

  if (!dashboard) {
    return (
      <Layout>
        <div className="py-24 text-center text-slate-500 text-sm">جاري التحميل...</div>
      </Layout>
    );
  }

  const pcs = dashboard.resources.filter((r) => r.type === 'internet');
  const { internet } = dashboard.kpis;
  const chartData = pcs.map((pc) => ({
    name: pc.name,
    السرعة: pc.current_value
  }));

  return (
    <Layout>
      <AutoPilotCard />
      <SimulationBar />
      <AgentDecisionCard />

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700">
            <Wifi className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">واجهة الإنترنت</h2>
            <p className="text-xs text-slate-500">Network Guard · حواسيب الشركة وسرعة السحب</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-purple-600 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">إجمالي السحب الآن</div>
            <div className="mt-2 text-2xl font-black text-slate-900" dir="ltr">
              {internet.totalMbps.toFixed(1)} Mbps
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-purple-600 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">أجهزة خاملة متصلة</div>
            <div className="mt-2 text-2xl font-black text-slate-900">
              {internet.idleConnectedCount > 0 ? internet.idleConnectedCount : 'لا يوجد'}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-emerald-600 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">أجهزة مقطوع عنها الإنترنت</div>
            <div className="mt-2 text-2xl font-black text-slate-900">
              {internet.disconnectedCount} من {internet.totalCount}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-emerald-600 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">التوفير التقديري للإنترنت</div>
            <div className="mt-2 text-2xl font-black text-emerald-700" dir="ltr">
              ${internet.savings.toFixed(2)}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4">سرعة السحب لكل جهاز (مباشر)</h3>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip formatter={(val: number) => `${val} Mbps`} />
                <Bar dataKey="السرعة" fill="#9333ea" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-extrabold text-slate-900 text-base">ماذا يراقب الوكيل؟</h3>
          <div className="text-xs font-bold text-purple-700">Network AI Monitoring</div>
          <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc list-inside">
            <li>مدة الخمول المدخلة لكل محطة عمل (نشط / خامل).</li>
            <li>
              خمول {dashboard.settings.internetIdleThresholdMin} دقيقة أو أكثر وسحب{' '}
              {dashboard.settings.internetBandwidthThresholdMbps} Mbps أو أكثر = هدر حرج.
            </li>
            <li>قطع الإنترنت فوراً عن الجهاز الخامل دون إيقاف تشغيله.</li>
          </ul>
        </div>
      </section>

      {/* PC & Network Guard Table */}
      <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div>
          <h2 className="text-lg font-black text-slate-900">مراقبة الحواسيب والإنترنت</h2>
          <p className="text-xs text-slate-500">PC & Network Guard</p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-bold">اسم الجهاز</th>
                <th className="py-3 px-4 font-bold">القسم</th>
                <th className="py-3 px-4 font-bold">حالة الاستخدام</th>
                <th className="py-3 px-4 font-bold">سرعة السحب</th>
                <th className="py-3 px-4 font-bold">الاتصال</th>
                <th className="py-3 px-4 font-bold">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pcs.map((pc) => {
                const isDisconnected = pc.status === 'closed';
                return (
                  <tr key={pc.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-slate-900">{pc.name}</td>
                    <td className="py-3 px-4 text-slate-600">{pc.zone}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          pc.usage_status === 'خامل'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {pc.usage_status}
                        {pc.idle_minutes > 0 ? ` (${pc.idle_minutes} د)` : ''}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800" dir="ltr">
                      {Number(pc.current_value).toFixed(1)} Mbps
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isDisconnected
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {isDisconnected ? (
                          <>
                            <WifiOff className="w-3 h-3" /> مقطوع
                          </>
                        ) : (
                          <>
                            <Wifi className="w-3 h-3" /> متصل
                          </>
                        )}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => toggleResource(pc.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                          isDisconnected
                            ? 'bg-navy-900 hover:bg-navy-800 text-white'
                            : 'border border-red-200 bg-red-50 hover:bg-red-100 text-red-700'
                        }`}
                      >
                        {isDisconnected ? 'إعادة الإنترنت' : 'قطع الإنترنت'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <AlertLog
        resourceFilter="internet"
        emptyMessage="لا توجد تنبيهات إنترنت. جرّب زر محاكاة جهاز خامل."
      />
    </Layout>
  );
};
