import React, { useState } from 'react';
import {
  FlaskConical,
  RotateCcw,
  Clock,
  Droplets,
  Zap,
  Monitor,
  ShieldCheck,
  ChevronDown,
  ChevronLeft,
  Play
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ResourceType, SimulationTime } from '../types';

export const SimulationBar: React.FC = () => {
  const { dashboard, setSimulationTime, runScenario, submitReading, resetSession, busy } = useApp();
  const [customOpen, setCustomOpen] = useState(false);
  const [resourceName, setResourceName] = useState('');
  const [resourceType, setResourceType] = useState<ResourceType>('water');
  const [zone, setZone] = useState('');
  const [value, setValue] = useState('');
  const [idleMinutes, setIdleMinutes] = useState('30');

  const simTime = dashboard?.settings.simulationTime ?? 'after_hours';
  const waterRate = dashboard?.settings.waterTariffPerUnit ?? 12 / 18.5;
  const powerRate = dashboard?.settings.powerTariffPerUnit ?? 76.8 / 4600;
  const internetRate = dashboard?.settings.internetTariffPerUnit ?? 0.9;

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(value);
    if (!resourceName.trim() || !Number.isFinite(numeric) || numeric <= 0) return;

    await submitReading({
      resourceName: resourceName.trim(),
      resourceType,
      zone: zone.trim() || undefined,
      value: numeric,
      idleMinutes: resourceType === 'internet' ? Number(idleMinutes) || 0 : 0
    });

    setResourceName('');
    setZone('');
    setValue('');
  };

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <FlaskConical className="w-5 h-5 text-navy-900" />
          <h2 className="font-bold text-slate-900 text-base sm:text-lg">شريط المحاكاة والاختبار</h2>
          <span className="text-xs text-slate-500">
            قواعد حية محفوظة في الخادم · محاكاة + تكامل API
          </span>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={resetSession}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 transition-colors disabled:opacity-50"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          إعادة ضبط
        </button>
      </div>

      {/* Simulation Time */}
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="sim-time-select" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
          <Clock className="w-4 h-4 text-slate-500" />
          وقت المحاكاة
        </label>
        <select
          id="sim-time-select"
          value={simTime}
          disabled={busy}
          onChange={(e) => setSimulationTime(e.target.value as SimulationTime)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-800 focus:border-navy-900 focus:outline-none"
        >
          <option value="during_hours">أثناء الدوام الرسمي</option>
          <option value="near_end">قرب نهاية الدوام</option>
          <option value="after_hours">خارج أوقات الدوام</option>
        </select>
        <span className="text-xs text-slate-500">السيناريو السريع يضبط الوقت بحسب اسمه.</span>
      </div>

      {/* 4 Preset Scenario Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => runScenario('water_leak_after_hours')}
          className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white hover:bg-cyan-50/50 hover:border-cyan-300 p-3.5 text-right transition-all disabled:opacity-60"
        >
          <div className="p-2 rounded-lg bg-cyan-50 text-cyan-700 shrink-0">
            <Droplets className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-slate-900 text-sm">تسريب مياه بعد الدوام</div>
            <div className="text-xs text-slate-500 mt-0.5">المطبخ · 18.5 لتر/دقيقة · $12</div>
          </div>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => runScenario('empty_office_after_hours')}
          className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white hover:bg-amber-50/50 hover:border-amber-300 p-3.5 text-right transition-all disabled:opacity-60"
        >
          <div className="p-2 rounded-lg bg-amber-50 text-amber-700 shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-slate-900 text-sm">مكتب فارغ بعد الدوام</div>
            <div className="text-xs text-slate-500 mt-0.5">إضاءة وتكييف · 4600 واط</div>
          </div>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => runScenario('idle_pc_threshold')}
          className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white hover:bg-purple-50/50 hover:border-purple-300 p-3.5 text-right transition-all disabled:opacity-60"
        >
          <div className="p-2 rounded-lg bg-purple-50 text-purple-700 shrink-0">
            <Monitor className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-slate-900 text-sm">حاسوب خامل — حالة حدّية</div>
            <div className="text-xs text-slate-500 mt-0.5">30 دقيقة بالضبط · 45 Mbps</div>
          </div>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => runScenario('normal_peak_work')}
          className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white hover:bg-emerald-50/50 hover:border-emerald-300 p-3.5 text-right transition-all disabled:opacity-60"
        >
          <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-slate-900 text-sm">ذروة عمل طبيعية</div>
            <div className="text-xs text-slate-500 mt-0.5">أثناء الدوام · 4600 واط · دون إغلاق</div>
          </div>
        </button>
      </div>

      {/* Collapsible Custom Reading Form */}
      <div className="pt-1 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setCustomOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-navy-700 py-1"
        >
          {customOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          إدخال قراءة مخصصة
        </button>

        {customOpen && (
          <form onSubmit={handleCustomSubmit} className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">اسم المورد *</label>
              <input
                type="text"
                required
                value={resourceName}
                onChange={(e) => setResourceName(e.target.value)}
                placeholder="مثال: صمام مياه المطبخ"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">نوع القياس *</label>
              <select
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value as ResourceType)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-navy-900 focus:outline-none"
              >
                <option value="water">مياه — لتر/دقيقة</option>
                <option value="power">كهرباء — واط</option>
                <option value="internet">إنترنت — Mbps</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">القيمة *</label>
              <input
                type="number"
                step="any"
                min="0.1"
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="أكبر من صفر"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            {resourceType === 'internet' ? (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">مدة الخمول (دقيقة)</label>
                <input
                  type="number"
                  min="0"
                  value={idleMinutes}
                  onChange={(e) => setIdleMinutes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-navy-900 focus:outline-none"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">المنطقة / القسم</label>
                <input
                  type="text"
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  placeholder="اختياري (مثال: الطابق الثاني)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-navy-900 focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white px-4 py-2 text-sm font-bold transition-colors disabled:opacity-60"
            >
              <Play className="w-4 h-4" />
              تحليل وتنفيذ القراءة
            </button>
          </form>
        )}

        <p className="mt-2 text-xs text-slate-500 leading-relaxed">
          تعرفة التقدير الحالية: الماء = القراءة × ({waterRate.toFixed(4)})، الكهرباء = القراءة × ({powerRate.toFixed(5)})، الإنترنت = القراءة × {internetRate.toFixed(2)} دولار. قابلة للتعديل من صفحة القواعد والتعرفة.
        </p>
      </div>
    </section>
  );
};
