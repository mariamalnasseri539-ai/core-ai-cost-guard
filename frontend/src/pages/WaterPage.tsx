import React, { useState } from 'react';
import { Droplets, Power, PlusCircle } from 'lucide-react';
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

export const WaterPage: React.FC = () => {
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

  const valves = dashboard.resources.filter((r) => r.type === 'water');
  const { water } = dashboard.kpis;
  const chartData = valves.map((v) => ({
    name: v.zone || v.name,
    الطبيعي: v.normal_rate,
    الفعلي: v.current_value
  }));

  const handleAddValve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    await createResource({
      name: newName.trim(),
      type: 'water',
      zone: newZone.trim() || 'منطقة إضافية',
      normalRate: 4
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
          <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-700">
            <Droplets className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">واجهة المياه</h2>
            <p className="text-xs text-slate-500">Water Guard · مراقبة والتحكم بصمامات المياه</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-cyan-600 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">إجمالي السحب الآن</div>
            <div className="mt-2 text-2xl font-black text-slate-900">{water.totalFlow} لتر/دقيقة</div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-cyan-600 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">حالة الصمامات</div>
            <div className="mt-2 text-xl font-black text-slate-900">
              {water.openCount} مفتوح · {water.closedCount} مغلق
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-emerald-600 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">صمامات مغلقة</div>
            <div className="mt-2 text-2xl font-black text-slate-900">
              {water.closedCount} من {water.totalCount}
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 border-r-4 border-r-emerald-600 p-4 shadow-sm">
            <div className="text-xs font-bold text-slate-500">التوفير التقديري للمياه</div>
            <div className="mt-2 text-2xl font-black text-emerald-700" dir="ltr">
              ${water.savings.toFixed(2)}
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4">المعدل الطبيعي مقابل السحب الفعلي لكل صمام</h3>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="الطبيعي" fill="#16a34a" radius={[6, 6, 0, 0]} />
                <Bar dataKey="الفعلي" fill="#0891b2" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-extrabold text-slate-900 text-base">ماذا يراقب الوكيل؟</h3>
          <div className="text-xs font-bold text-cyan-700">Water AI Monitoring</div>
          <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc list-inside">
            <li>تدفق كل صمام مقارنة بالمعدل الطبيعي المعتمد.</li>
            <li>تدفق مستمر في أوقات لا يوجد فيها استخدام (تسريب محتمل).</li>
            <li>حساب الخسارة التقديرية وإغلاق الصمام فوراً عند الهدر الحرج.</li>
          </ul>
        </div>
      </section>

      {/* Interactive Valve Controls */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900">التحكم بصمامات المياه</h2>
            <p className="text-xs text-slate-500">تحكم فوري محفوظ في قاعدة البيانات</p>
          </div>

          <form onSubmit={handleAddValve} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اسم صمام جديد..."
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
              إضافة صمام
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {valves.map((valve) => {
            const isClosed = valve.status === 'closed';
            return (
              <div
                key={valve.id}
                className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900">{valve.name}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">{valve.zone}</div>
                  </div>
                  <Droplets className={`w-5 h-5 ${isClosed ? 'text-slate-400' : 'text-cyan-600'}`} />
                </div>

                <div>
                  <div className="text-3xl font-black text-slate-900">{valve.current_value}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {valve.unit} · الطبيعي {valve.normal_rate}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span
                    className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                      isClosed ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {isClosed ? 'مغلق' : 'آمن / مفتوح'}
                  </span>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleResource(valve.id)}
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

      <AlertLog resourceFilter="water" emptyMessage="لا توجد تنبيهات مياه مسجّلة حتى الآن." />
    </Layout>
  );
};
