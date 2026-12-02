import React, { useState } from 'react';
import { Zap, Power, PlusCircle } from 'lucide-react';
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

export const PowerPage: React.FC = () => {
  const { dashboard, toggleResource, createResource, busy } = useApp();
  const [newName, setNewName] = useState('');
  const [newZone, setNewZone] = useState('');

  if (!dashboard) {
    return (
      <Layout>
        <div className="py-24 text-center text-slate-500 text-sm">جاري التحميل...</div>
      </Layout>
    );
  }

  const breakers = dashboard.resources.filter((r) => r.type === 'power');
  const { power } = dashboard.kpis;
  const chartData = breakers.map((b) => ({
    name: b.zone || b.name,
    الطبيعي: b.normal_rate,
    الفعلي: b.current_value
  }));

  const handleAddBreaker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await createResource({
      name: newName.trim(),
      type: 'power',
      zone: newZone.trim() || 'جناح إضافي',
      normalRate: 1500
    });
    setNewName('');
    setNewZone('');
  };

  return (
    <Layout>
      <AutoPilotCard />
      <SimulationBar />
      <AgentDecisionCard />

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">واجهة الكهرباء</h2>
            <p className="text-xs text-slate-500">Power Guard · مراقبة والتحكم بقواطع الكهرباء والأحمال</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-amber-500 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">إجمالي الحمل الآن</div>
            <div className="mt-2 text-2xl font-black text-slate-900">
              {power.totalLoad.toLocaleString('en-US')} واط
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-amber-500 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">حالة القواطع</div>
            <div className="mt-2 text-xl font-black text-slate-900">
              {power.openCount} مفتوح · {power.closedCount} مغلق
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-emerald-600 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">قواطع مغلقة</div>
            <div className="mt-2 text-2xl font-black text-slate-900">
              {power.closedCount} من {power.totalCount}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-emerald-600 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">التوفير التقديري للكهرباء</div>
            <div className="mt-2 text-2xl font-black text-emerald-700" dir="ltr">
              ${power.savings.toFixed(2)}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4">الحمل الطبيعي مقابل الحمل الفعلي لكل قاطع</h3>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="الطبيعي" fill="#16a34a" radius={[6, 6, 0, 0]} />
                <Bar dataKey="الفعلي" fill="#d97706" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-extrabold text-slate-900 text-base">ماذا يراقب الوكيل؟</h3>
          <div className="text-xs font-bold text-amber-700">Power AI Monitoring</div>
          <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc list-inside">
            <li>حمل كل قاطع مقارنة بالمعدل الطبيعي المعتمد.</li>
            <li>تكييف أو إضاءة تعمل في مكان فارغ بعد الدوام.</li>
            <li>التمييز الذكي بين الهدر وبين ذروة العمل الرسمية دون تعطيل الإنتاجية.</li>
          </ul>
        </div>
      </section>

      {/* Breaker Controls */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900">التحكم بقواطع الكهرباء</h2>
            <p className="text-xs text-slate-500">تحكم فوري محفوظ في قاعدة البيانات</p>
          </div>

          <form onSubmit={handleAddBreaker} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم قاطع جديد..."
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm focus:border-navy-900 focus:outline-none"
            />
            <input
              type="text"
              value={newZone}
              onChange={(e) => setNewZone(e.target.value)}
              placeholder="الموقع (اختياري)"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm focus:border-navy-900 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              إضافة قاطع
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {breakers.map((breaker) => {
            const isClosed = breaker.status === 'closed';
            return (
              <div
                key={breaker.id}
                className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900">{breaker.name}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">{breaker.zone}</div>
                  </div>
                  <Zap className={`w-5 h-5 ${isClosed ? 'text-slate-400' : 'text-amber-500'}`} />
                </div>

                <div>
                  <div className="text-3xl font-black text-slate-900">
                    {Number(breaker.current_value).toLocaleString('en-US')}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {breaker.unit} · الطبيعي {Number(breaker.normal_rate).toLocaleString('en-US')}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                      isClosed ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {isClosed ? 'مفصول' : 'آمن / يعمل'}
                  </span>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleResource(breaker.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-extrabold text-white transition-colors ${
                      isClosed ? 'bg-navy-900 hover:bg-navy-800' : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    {isClosed ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <AlertLog resourceFilter="power" emptyMessage="لا توجد تنبيهات كهرباء مسجّلة حتى الآن." />
    </Layout>
  );
};
