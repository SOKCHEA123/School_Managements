import React from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Pencil } from 'lucide-react';

const SemesterTable = ({ semesters = [], onEdit }) => {
  const { t } = useTranslation();

  if (semesters.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#1e293b]">
        <CalendarDays className="mx-auto mb-3 h-8 w-8 text-slate-400" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {t('academic.semesters.empty', 'មិនទាន់មានទិន្នន័យឆមាសទេ')}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3">{t('academic.semesters.code', 'កូដ')}</th>
              <th className="px-5 py-3">{t('academic.semesters.name_km', 'ឈ្មោះភាសាខ្មែរ')}</th>
              <th className="px-5 py-3">{t('academic.semesters.name_en', 'ឈ្មោះភាសាអង់គ្លេស')}</th>
              <th className="px-5 py-3">{t('academic.semesters.dates', 'កាលបរិច្ឆេទ')}</th>
              <th className="px-5 py-3">{t('common.status', 'ស្ថានភាព')}</th>
              <th className="px-5 py-3 text-right">{t('common.actions', 'សកម្មភាព')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {semesters.map((semester) => (
              <tr key={semester.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="px-5 py-4 font-mono text-xs text-slate-500 dark:text-slate-400">{semester.code}</td>
                <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">{semester.name_km}</td>
                <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{semester.name_en}</td>
                <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                  {semester.start_date || '—'} – {semester.end_date || '—'}
                </td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${semester.is_active ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                    {semester.is_active
                      ? t('common.active', 'សកម្ម')
                      : t('common.inactive', 'អសកម្ម')}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => onEdit(semester)}
                    title={t('common.edit', 'កែសម្រួល')}
                    className="rounded-lg p-2 text-slate-400 hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-300 cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SemesterTable;
