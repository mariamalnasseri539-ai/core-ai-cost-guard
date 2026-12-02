import React, { useEffect, useState } from 'react';
import { SlidersHorizontal, Save, Webhook, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/Layout';

export const RulesPage: React.FC = () => {
  const { dashboard, updateSettings, pushToast, refresh, busy } = useApp();

  const [facilityName, setFacilityName] = useState('');
  const [waterWasteMultiplier, setWaterWasteMultiplier] = useState('1.5');
  const [powerWasteMultiplier, setPowerWasteMultiplier] = useState('1.2');
  const [peakPowerAllowanceW, setPeakPowerAllowanceW] = useState('5000');
  const [internetIdleThresholdMin, setInternetIdleThresholdMin] = useState('30');
  const [internetBandwidthThresholdMbps, setInternetBandwidthThresholdMbps] = useState('45');

  const [webhookDevice, setWebhookDevice] = useState('صمام سطح المبنى B');
  const [webhookType, setWebhookType] = useState<'water' | 'power' | 'internet'>('water');
  const [webhookValue, setWebhookValue] = useState('22');
  const [webhookResp, setWebhookResp] = useState<string | null>(null);

  useEffect(() => {
    if (!dashboard) return;
    const s = dashboard.settings;
    setFacilityName(s.facilityName);
    setWaterWasteMultiplier(String(s.waterWasteMultiplier));
    setPowerWasteMultiplier(String(s.powerWasteMultiplier));
    setPeakPowerAllowanceW(String(s.peakPowerAllowanceW));
    setInternetIdleThresholdMin(String(s.internetIdleThresholdMin));
    setInternetBandwidthThresholdMbps(String(s.internetBandwidthThresholdMbps));
  }, [dashboard]);

  const handleSaveRules = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      facilityName: facilityName.trim() || 'المقر الرئيسي',
      waterWasteMultiplier: Number(waterWasteMultiplier) || 1.5,
      powerWasteMultiplier: Number(powerWasteMultiplier) || 1.2,
      peakPowerAllowanceW: Number(peakPowerAllowanceW) || 5000,
      internetIdleThresholdMin: Number(internetIdleThresholdMin) || 30,
      internetBandwidthThresholdMbps: Number(internetBandwidthThresholdMbps) || 45
    });
  };

  const handleTestWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/telemetry/ingest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': 'core-ai-demo-key-2026'
        },
        body: JSON.stringify({
          deviceName: webhookDevice,
          resourceType: webhookType,
          zone: 'تكامل IoT خارجي',
          value: Number(webhookValue),
          idleMinutes: webhookType === 'internet' ? 35 : 0
        })
      });
      const json = await res.json();
      setWebhookResp(JSON.stringify(json, null, 2));
      await refresh();
      pushToast('تم إرسال قراءة عبر بوابة IoT API ومعالجتها في الخادم', 'success');
    } catch (err) {
      pushToast((err as Error).message, 'danger');
    }
  };

  return (
    <Layout>
      <section className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-navy-900 text-white">
          <SlidersHorizontal className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-black text-slate-900">القواعد والتكامل البرمجي (Rules & IoT API)</h2>
          <p className="text-xs text-slate-500">
            تخصيص عتبات الكشف والمنشأة في قاعدة البيانات + اختبار نقطة ربط الحساسات الخارجية
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSaveRules} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base">إعدادات المنشأة وقواعد الذكاء الاصطناعي</h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">اسم المنشأة (يظهر في التقارير)</label>
            <input
              type="text"
              value={facilityName}
              onChange={(e) => setFacilityName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-navy-900 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">معامل هدر المياه (× المعدل الطبيعي)</label>
              <input
                type="number"
                step="0.1"
                value={waterWasteMultiplier}
                onChange={(e) => setWaterWasteMultiplier(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">معامل هدر الكهرباء (× المعدل الطبيعي)</label>
              <input
                type="number"
                step="0.1"
                value={powerWasteMultiplier}
                onChange={(e) => setPowerWasteMultiplier(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">سماحية ذروة العمل (واط)</label>
              <input
                type="number"
                value={peakPowerAllowanceW}
                onChange={(e) => setPeakPowerAllowanceW(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">عتبة خمول الإنترنت (دقائق)</label>
              <input
                type="number"
                value={internetIdleThresholdMin}
                onChange={(e) => setInternetIdleThresholdMin(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">عتبة سحب الإنترنت الخامل (Mbps)</label>
              <input
                type="number"
                value={internetBandwidthThresholdMbps}
                onChange={(e) => setInternetBandwidthThresholdMbps(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white px-5 py-2.5 text-sm font-bold transition-colors disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            حفظ القواعد في قاعدة البيانات
          </button>
        </form>

        {/* IoT Webhook Tester */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Webhook className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-slate-900 text-base">بوابة استقبال قراءات الحساسات (IoT Webhook)</h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            نقطة نهاية جاهزة لربط حساسات المياه والكهرباء وأنظمة BMS أو أجهزة التوجيه الفعلية عبر{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono" dir="ltr">
              POST /api/v1/telemetry/ingest
            </code>{' '}
            مع ترويسة{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono" dir="ltr">
              x-api-key: core-ai-demo-key-2026
            </code>
          </p>

          <form onSubmit={handleTestWebhook} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">اسم الحساس</label>
                <input
                  type="text"
                  value={webhookDevice}
                  onChange={(e) => setWebhookDevice(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">النوع</label>
                <select
                  value={webhookType}
                  onChange={(e) => setWebhookType(e.target.value as 'water' | 'power' | 'internet')}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="water">مياه</option>
                  <option value="power">كهرباء</option>
                  <option value="internet">إنترنت</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">القيمة</label>
                <input
                  type="number"
                  step="any"
                  value={webhookValue}
                  onChange={(e) => setWebhookValue(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-sm font-bold transition-colors"
            >
              <Send className="w-4 h-4" />
              إرسال حزمة Telemetry تجريبية للخادم
            </button>
          </form>

          {webhookResp && (
            <pre
              dir="ltr"
              className="rounded-xl bg-slate-950 text-emerald-300 p-3 text-xs overflow-x-auto max-h-56"
            >
              {webhookResp}
            </pre>
          )}
        </div>
      </div>
    </Layout>
  );
};
