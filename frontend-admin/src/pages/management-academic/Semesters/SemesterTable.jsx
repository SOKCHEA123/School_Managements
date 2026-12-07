import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  CalendarDays, ChevronLeft, ChevronRight, Edit, Loader2, Trash2,
} from 'lucide-react';

const formatDate = (date) => (date ? String(date).slice(0, 10) : '—');

const PROTECTED_CODES = ['semester_1', 'semester_2'];
const isProtected = (code) => PROTECTED_CODES.includes(code);

const SemesterTable = ({
  semesters = [],
  onEdit,
  onDelete,
  loading,
  viewMode,
  totalCount,
  rangeStart,
  rangeEnd,
  currentPage,
  pageCount,
  setCurrentPage,
}) => {
  const { t } = useTranslation();

  const emptyState = (
    <div className="px-5 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
      <CalendarDays className="mx-auto mb-3 h-6 w-6 text-slate-400" />
      {t('academic.semesters.empty', 'មិនទាន់មានទិន្នន័យឆមាសទេ')}
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
      {viewMode === 'cards' ? (
        <div className="p-5">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-blue-500" />
              {t('common.loading', 'កំពុងទាញយក...')}
            </div>
          ) : semesters.length === 0 ? emptyState : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {semesters.map((semester) => {
                const protectedRow = isProtected(semester.code);
                return (
                  <article
                    key={semester.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md dark:border-slate-800 dark:bg-[#1e293b] dark:hover:border-blue-800"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                          <CalendarDays className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <h2 className="truncate text-base font-bold text-slate-900 dark:text-white">
                            {semester.name_km}
                          </h2>
                          <p className="mt-0.5 truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                            {semester.code}
                          </p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
                        semester.is_active
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20'
                          : 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-500/30'
                      }`}>
                        {semester.is_active
                          ? t('common.active', 'សកម្ម')
                          : t('common.inactive', 'អសកម្ម')}
                      </span>
                    </div>

                    <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                      {semester.name_en}
                    </p>
                    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-900/60 dark:text-slate-300">
                      <span className="font-semibold">{t('academic.semesters.dates', 'កាលបរិច្ឆេទ')}៖ </span>
                      {formatDate(semester.start_date)} – {formatDate(semester.end_date)}
                    </div>

                    <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => onDelete?.(semester)}
                        disabled={protectedRow}
                        title={
                          protectedRow
                            ? t('academic.semesters.protected_delete', 'ឆមាសនេះមិនអាចលុបបានទេ')
                            : t('common.delete', 'លុប')
                        }
                        aria-label={`${t('common.delete', 'លុប')} ${semester.name_km}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-rose-50 disabled:hover:text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t('common.delete', 'លុប')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(semester)}
                        aria-label={`${t('common.edit', 'កែសម្រួល')} ${semester.name_km}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-600 dark:hover:text-white"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        {t('common.edit', 'កែសម្រួល')}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="bg-blue-500 text-xs font-bold text-white">
              <tr>
                <th className="px-5 py-4">{t('academic.semesters.code', 'កូដ')}</th>
                <th className="px-5 py-4">{t('academic.semesters.name_km', 'ឈ្មោះភាសាខ្មែរ')}</th>
                <th className="px-5 py-4">{t('academic.semesters.name_en', 'ឈ្មោះភាសាអង់គ្លេស')}</th>
                <th className="px-5 py-4">{t('academic.semesters.dates', 'កាលបរិច្ឆេទ')}</th>
                <th className="px-5 py-4">{t('common.status', 'ស្ថានភាព')}</th>
                <th className="px-5 py-4 text-right">{t('common.actions', 'សកម្មភាព')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-blue-500" />
                    {t('common.loading', 'កំពុងទាញយក...')}
                  </td>
                </tr>
              ) : semesters.length === 0 ? (
                <tr><td colSpan={6}>{emptyState}</td></tr>
              ) : semesters.map((semester) => {
                const protectedRow = isProtected(semester.code);
                return (
                  <tr
                    key={semester.id}
                    className="transition-colors hover:bg-blue-50/40 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-5 py-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {semester.code}
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-900 dark:text-white">
                      {semester.name_km}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {semester.name_en}
                    </td>
                    <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                      {formatDate(semester.start_date)} – {formatDate(semester.end_date)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
                        semester.is_active
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20'
                          : 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-500/30'
                      }`}>
                        {semester.is_active
                          ? t('common.active', 'សកម្ម')
                          : t('common.inactive', 'អសកម្ម')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(semester)}
                          aria-label={`${t('common.edit', 'កែសម្រួល')} ${semester.name_km}`}
                          className="rounded-lg p-2 text-blue-500 transition hover:bg-blue-50 hover:text-blue-700 dark:text-blue-400 dark:hover:bg-blue-500/10"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete?.(semester)}
                          disabled={protectedRow}
                          title={
                            protectedRow
                              ? t('academic.semesters.protected_delete', 'ឆមាសនេះមិនអាចលុបបានទេ')
                              : t('common.delete', 'លុប')
                          }
                          aria-label={`${t('common.delete', 'លុប')} ${semester.name_km}`}
                          className="rounded-lg p-2 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-rose-500 dark:text-rose-400 dark:hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <span>
          {t('academic.semesters.showing', 'បង្ហាញ')} {rangeStart}–{rangeEnd} {t('academic.semesters.of', 'ក្នុងចំណោម')} {totalCount} {t('sidebar.academic.semesters', 'ឆមាសសិក្សា')}
        </span>
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            disabled={currentPage === 1}
            aria-label={t('common.previous_page', 'ទំព័រមុន')}
            className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-9 rounded-lg bg-blue-600 px-3 py-2 text-center font-bold text-white">
            {currentPage}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
            disabled={currentPage === pageCount}
            aria-label={t('common.next_page', 'ទំព័របន្ទាប់')}
            className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </section>
  );
};

export default SemesterTable;