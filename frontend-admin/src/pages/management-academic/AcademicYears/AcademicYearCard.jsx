import React from 'react';
import { CalendarDays, Trash2, Edit } from 'lucide-react';
import { getDateValue, getYearStatus, statusLabels, statusClasses } from './academicYearHelpers';

const AcademicYearCard = ({ year, today, onEdit, onDelete }) => {
  const status = getYearStatus(year, today);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md dark:border-slate-800 dark:bg-[#1e293b] dark:hover:border-blue-800">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
            <CalendarDays className="h-5 w-5" />
          </span>
          <h2 className="truncate text-base font-bold text-slate-900 dark:text-white">
            {year.name || year.year}
          </h2>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${statusClasses[status]}`}>
          {statusLabels[status]}
        </span>
      </div>
      <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
        <p><span className="font-semibold">ចាប់ផ្តើម៖</span> {getDateValue(year.start_date) || '—'}</p>
        <p><span className="font-semibold">បញ្ចប់៖</span> {getDateValue(year.end_date) || '—'}</p>
      </div>
      <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        {/* បន្ថែមប៊ូតុងកែប្រែ */}
        <button
          type="button"
          onClick={() => onEdit(year)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-600 dark:hover:text-white cursor-pointer"
        >
          <Edit className="h-3.5 w-3.5" />
          កែប្រែ
        </button>
        <button
          type="button"
          onClick={() => onDelete(year)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          លុប
        </button>
      </div>
    </article>
  );
};

export default AcademicYearCard;