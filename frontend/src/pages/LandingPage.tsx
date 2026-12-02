import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  ArrowLeft,
  Droplets,
  Zap,
  Wifi,
  Bot,
  TrendingUp,
  FileText,
  Server
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-navy-900 text-white flex items-center justify-center shadow-sm">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="font-black text-slate-900 text-base sm:text-lg leading-tight">
                حارس التكاليف الذكي
              </div>
              <div className="text-xs font-bold text-slate-500">C.O.R.E. AI</div>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="rounded-xl bg-navy-900 hover:bg-navy-800 text-white px-5 py-2.5 text-sm font-bold shadow-sm transition-colors"
          >
            دخول لوحة التحكم
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-14 pb-12 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-1.5 text-xs sm:text-sm font-bold mb-6">
          <Bot className="w-4 h-4" />
          منصة متكاملة (Frontend + Backend + SQLite) · جاهزة للتكامل مع الحساسات
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-navy-950 leading-tight">
          C.O.R.E. AI — حارس التكاليف الذكي
        </h1>

        <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          منصة ذكية لإدارة المياه والكهرباء والإنترنت في الشركات والمنشآت. تراقب القراءات لحظياً، وتطبّق قواعد الدوام، وتتخذ قرارات إيقاف الهدر تلقائياً مع توثيق مالي متكامل.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white px-6 py-3.5 text-sm sm:text-base font-bold shadow-md transition-all"
          >
            جرّب لوحة التحكم التفاعلية
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <a
            href="#how"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 px-6 py-3.5 text-sm sm:text-base font-bold shadow-sm transition-colors"
          >
            كيف يعمل؟
          </a>
        </div>

        {/* 3 Highlight Cards */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
            <div className="text-2xl sm:text-3xl font-black text-navy-900">٣ مرافق</div>
            <div className="text-sm text-slate-500 mt-1">مياه · كهرباء · إنترنت</div>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
            <div className="text-2xl sm:text-3xl font-black text-navy-900">٢٤/٧</div>
            <div className="text-sm text-slate-500 mt-1">مراقبة لحظية عبر SSE و REST API</div>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
            <div className="text-2xl sm:text-3xl font-black text-navy-900">تلقائي</div>
            <div className="text-sm text-slate-500 mt-1">إيقاف الهدر فور اكتشافه وحفظه</div>
          </div>
        </div>
      </section>

      {/* Three Utilities, One Guard */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">ثلاثة مرافق، حارس واحد</h2>
          <p className="text-slate-500 mt-2 text-sm sm:text-base">
            كل مرفق له واجهة تحكم مستقلة وقواعد ذكية داخل المنصة
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/water"
            className="group rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-cyan-300 transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center mb-4">
              <Droplets className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-cyan-800">
              مراقبة المياه
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              كشف التسريبات لحظة حدوثها وإغلاق الصمامات تلقائياً قبل أن تتحول إلى فاتورة مرتفعة.
            </p>
          </Link>

          <Link
            to="/power"
            className="group rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-amber-300 transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-amber-800">
              مراقبة الكهرباء
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              اختبار أحمال التكييف والإضاءة في المكاتب الفارغة، وفصل القواطع بعد الدوام مع حماية ذروة العمل.
            </p>
          </Link>

          <Link
            to="/internet"
            className="group rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-purple-300 transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center mb-4">
              <Wifi className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-purple-800">
              مراقبة الإنترنت
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              اكتشاف الأجهزة الخاملة التي تسحب البيانات وقطع الاتصال عنها دون المساس بإنتاجية الموظفين.
            </p>
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">كيف يعمل الوكيل الذكي؟</h2>
          <p className="text-slate-500 mt-2 text-sm sm:text-base">
            أربع خطوات تحدث في ثوانٍ معدودة عبر محرك التحليل في الخادم
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              num: '١',
              title: 'يراقب',
              desc: 'الوكيل الذكي يقرأ استهلاك كل جهاز لحظياً عبر الواجهة أو IoT API ويقارنه بالمعدل الطبيعي.'
            },
            {
              num: '٢',
              title: 'يكتشف',
              desc: 'عند أي انحراف يصدر تنبيهاً فورياً مصنّفاً يحدد الموقع والتكلفة المتوقعة بدقة.'
            },
            {
              num: '٣',
              title: 'يتصرف',
              desc: 'يغلق المورد عند تحقق شروط الهدر (تلقائياً أو بموافقة يدوية)، ويحافظ على التشغيل أثناء ذروة العمل.'
            },
            {
              num: '٤',
              title: 'يُوثّق',
              desc: 'كل إجراء يُحفظ في قاعدة البيانات ويصدر في تقرير مالي رسمي قابل للطباعة والتصدير CSV/JSON.'
            }
          ].map((step) => (
            <div
              key={step.num}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm text-center"
            >
              <div className="w-10 h-10 rounded-full bg-navy-900 text-white font-black flex items-center justify-center mx-auto mb-4">
                {step.num}
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Dark Navy CTA Banner */}
      <section className="bg-navy-950 text-white py-14 px-4 sm:px-6 mt-6">
        <div className="max-w-3xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/10">
            <TrendingUp className="w-6 h-6 text-emerald-400" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">شاهد المنصة وهي توقف الهدر أمامك</h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            لوحة التحكم المتكاملة تتيح اختبار تسريب مياه أو مكتب فارغ أو تكامل IoT Webhook حقيقي ومراقبة الوكيل الذكي وهو يتصرف ويوثّق التوفير في قاعدة البيانات.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-white text-navy-950 hover:bg-slate-100 px-6 py-3 text-sm sm:text-base font-extrabold shadow transition-colors"
            >
              افتح لوحة التحكم
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link
              to="/rules"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white px-5 py-3 text-sm font-bold transition-colors"
            >
              <Server className="w-4 h-4" />
              بوابة القواعد و IoT API
            </Link>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-400 pt-2">
            <FileText className="w-3.5 h-3.5" />
            تقارير مالية ذكية جاهزة للطباعة والتصدير (CSV / JSON)
          </div>
        </div>
      </section>

      <footer className="bg-white border-t border-slate-200 py-5 text-center text-xs text-slate-500">
        حارس التكاليف الذكي · C.O.R.E. AI — مشروع متكامل (Frontend + Backend + SQLite)
      </footer>
    </div>
  );
};
