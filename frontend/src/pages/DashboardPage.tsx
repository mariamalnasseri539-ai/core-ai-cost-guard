import React from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  Droplets,
  Zap,
  Monitor,
  Wifi,
  ArrowLeft
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/Layout';
import { AutoPilotCard } from '../components/AutoPilotCard';
import { SimulationBar } from '../components/SimulationBar';
import { AgentDecisionCard } from '../components/AgentDecisionCard';
import { AlertLog } from '../components/AlertLog';

export const DashboardPage: React.FC = () => {
  const { dashboard, loading } = useApp();

  if (loading || !dashboard) {
    return (
      <Layout>
        <div className="py-24 text-center text-slate-500 text-sm">جاري تحميل بيانات لوحة التحكم من الخادم...</div>
      </Layout>
    );
  }

  const { kpis, financialChart } = dashboard;

  return (
    <Layout>
      <AutoPilotCard />
      <SimulationBar />
      <AgentDecisionCard />

      {/* KPI Section */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900">لوحة التحكم بالموارد</h2>
          <p className="text-xs text-slate-500">
            بيانات حية محفوظة في قاعدة البيانات (SQLite) · تتحدث لحظياً عبر الخادم
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-emerald-600 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>التوفير التقديري لهذه الجلسة</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-black text-slate-900" dir="ltr">
              ${kpis.totalSavings.toFixed(2)}
            </div>
            {kpis.totalActiveLoss > 0 && (
              <div className="mt-1 text-xs font-semibold text-red-600">
                خسارة نشطة غير موقوفة: ${kpis.totalActiveLoss.toFixed(2)}
              </div>
            )}
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-cyan-600 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>حالة صمامات المياه</span>
              <Droplets className="w-4 h-4 text-cyan-600" />
            </div>
            <div className="mt-2 text-lg font-extrabold text-slate-900">{kpis.water.summaryLabel}</div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-amber-500 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>حالة قواطع الكهرباء</span>
              <Zap className="w-4 h-4 text-amber-500" />
            </div>
            <div className="mt-2 text-lg font-extrabold text-slate-900">{kpis.power.summaryLabel}</div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-purple-600 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>حالة الحواسيب التجريبية</span>
              <Monitor className="w-4 h-4 text-purple-600" />
            </div>
            <div className="mt-2 text-lg font-extrabold text-slate-900">{kpis.internet.summaryLabel}</div>
          </div>
        </div>
      </section>

      {/* Financial Consumption vs Savings Chart */}
      <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-base sm:text-lg font-black text-slate-900">الاستهلاك المالي مقابل التوفير</h2>
          <p className="text-xs text-slate-500">
            بالدولار · خسارة القراءات النشطة مقابل الخسائر التي أُوقفت
          </p>
        </div>

        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={financialChart} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
              <Tooltip
                formatter={(value: number) => `$${Number(value).toFixed(2)}`}
                contentStyle={{ borderRadius: '0.75rem', borderColor: '#cbd5e1', textAlign: 'right' }}
              />
              <Legend />
              <Bar dataKey="activeLoss" name="الخسارة النشطة" fill="#dc2626" radius={[6, 6, 0, 0]} />
              <Bar dataKey="savings" name="التوفير" fill="#16a34a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Independent Resource Interfaces */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base sm:text-lg font-black text-slate-900">واجهات الموارد المستقلة</h2>
          <p className="text-xs text-slate-500">قراءات واستهلاك وتنبيهات كل مورد</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/water"
            className="flex items-center justify-between rounded-xl bg-white border border-slate-200 border-r-4 border-r-cyan-600 p-4 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-cyan-50 text-cyan-700">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">واجهة المياه</h3>
                <p className="text-xs text-slate-500 mt-0.5">{kpis.water.summaryLabel}</p>
              </div>
            </div>
            <ArrowLeft className="w-4 h-4 text-slate-400" />
          </Link>

          <Link
            to="/power"
            className="flex items-center justify-between rounded-xl bg-white border border-slate-200 border-r-4 border-r-amber-500 p-4 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-amber-50 text-amber-700">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">واجهة الكهرباء</h3>
                <p className="text-xs text-slate-500 mt-0.5">{kpis.power.summaryLabel}</p>
              </div>
            </div>
            <ArrowLeft className="w-4 h-4 text-slate-400" />
          </Link>

          <Link
            to="/internet"
            className="flex items-center justify-between rounded-xl bg-white border border-slate-200 border-r-4 border-r-purple-600 p-4 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-purple-50 text-purple-700">
                <Wifi className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">واجهة الإنترنت</h3>
                <p className="text-xs text-slate-500 mt-0.5">{kpis.internet.cardSubLabel}</p>
              </div>
            </div>
            <ArrowLeft className="w-4 h-4 text-slate-400" />
          </Link>
        </div>
      </section>

      <AlertLog />
    </Layout>
  );
};
