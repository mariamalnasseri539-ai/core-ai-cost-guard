import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-6xl font-black text-navy-900">404</h1>
      <h2 className="text-xl font-bold text-slate-800 mt-3">الصفحة غير موجودة</h2>
      <p className="text-sm text-slate-500 mt-1">الصفحة التي تبحث عنها غير متوفرة أو تم نقلها.</p>
      <Link
        to="/"
        className="mt-6 rounded-xl bg-navy-900 hover:bg-navy-800 text-white px-5 py-2.5 text-sm font-bold transition-colors"
      >
        العودة للصفحة الرئيسية
      </Link>
    </div>
  );
};
