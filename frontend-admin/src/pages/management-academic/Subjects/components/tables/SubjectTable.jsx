import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  BookOpen, ChevronLeft, ChevronRight, GraduationCap, Layers, Loader2,
  Pencil, Trash2,
} from 'lucide-react';
import { STREAM_LABELS } from '../../utils/constants';

const SubjectTable = ({
  subjects = [],
  onEdit,
  onDelete,
  loading = false,
  viewMode = 'table',
  totalCount = 0,
  allCount = 0,
  rangeStart = 0,
  rangeEnd = 0,
  currentPage = 1,
  pageCount = 1,
  setCurrentPage = () => {},
}) => {
  const { t } = useTranslation();
  const emptyState = (
    <div className="px-5 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
      <BookOpen className="mx-auto mb-3 h-6 w-6 text-slate-400" />
      {allCount === 0
        ? t('academic.subjects.empty_title', 'មិនទាន់មានទិន្នន័យមុខវិជ្ជា')
        : t('academic.subjects.no_filter_results', 'មិនមានមុខវិជ្ជាត្រូវនឹងការស្វែងរកទេ')}
    </div>
  );
  const gradeLabel = (grade) =>
    String(grade) === 'all'
      ? t('academic.subjects.all_grades', 'គ្រប់កម្រិត (៧–១២)')
      : t('academic.subjects.grade_value', 'ថ្នាក់ទី {{grade}}', { grade: grade ?? 12 });

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white font-khmer shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
      {viewMode === 'cards' ? (
        <div className="p-5">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-blue-500" />
              {t('common.loading', 'កំពុងទាញយក...')}
            </div>
          ) : subjects.length === 0 ? emptyState : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {subjects.map((subject) => (
                <article
                  key={subject.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md dark:border-slate-800 dark:bg-[#1e293b] dark:hover:border-blue-800"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="rounded-xl bg-violet-50 p-2.5 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
                        <BookOpen className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-bold text-slate-900 dark:text-white">
                          {subject.name_km || subject.name}
                        </h2>
                        <p className="mt-0.5 truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                          {subject.code || `SUB-${subject.id}`}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                      {gradeLabel(subject.grade_level)}
                    </span>
                  </div>
                  {subject.name_en && (
                    <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">{subject.name_en}</p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-lg bg-violet-50 px-2.5 py-1 font-medium text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                      {STREAM_LABELS[subject.stream] || STREAM_LABELS.all}
                    </span>
                    <span className="rounded-lg bg-amber-50 px-2.5 py-1 font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                      x{subject.coefficient ?? 2}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {subject.hours_per_week ?? 2} {t('academic.subjects.hour_unit', 'ម៉ោង')}
                    </span>
                  </div>
                  <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => onDelete(subject)}
                      aria-label={`${t('common.delete', 'លុប')} ${subject.name_km || subject.name || ''}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t('common.delete', 'លុប')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(subject)}
                      aria-label={`${t('common.edit', 'កែសម្រួល')} ${subject.name_km || subject.name || ''}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-600 dark:hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      {t('common.edit', 'កែសម្រួល')}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] border-collapse text-left text-sm">
            {/* 👇 កែត្រង់នេះឱ្យធំ font ជាងមុន (text-sm / 14px) */}
            <thead className="bg-primary-400 text-sm font-bold tracking-normal text-white">
              <tr>
                <th className="px-5 py-4 whitespace-nowrap">{t('academic.subjects.code', 'កូដមុខវិជ្ជា')}</th>
                <th className="px-5 py-4 whitespace-nowrap">{t('academic.subjects.name', 'ឈ្មោះមុខវិជ្ជា')}</th>
                <th className="px-5 py-4 whitespace-nowrap">{t('academic.subjects.grade_level', 'កម្រិតថ្នាក់')}</th>
                <th className="px-5 py-4 whitespace-nowrap">{t('academic.subjects.stream', 'ផ្នែកសិក្សា')}</th>
                <th className="px-5 py-4 text-center whitespace-nowrap">{t('academic.subjects.coefficient', 'មេគុណ')}</th>
                <th className="px-5 py-4 text-center whitespace-nowrap">{t('academic.subjects.hours_per_week', 'ម៉ោង / សប្តាហ៍')}</th>
                <th className="px-5 py-4 text-right whitespace-nowrap">{t('common.actions', 'សកម្មភាព')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-blue-500" />
                    {t('common.loading', 'កំពុងទាញយក...')}
                  </td>
                </tr>
              ) : subjects.length === 0 ? (
                <tr><td colSpan={7}>{emptyState}</td></tr>
              ) : subjects.map((subject) => (
                <tr key={subject.id} className="transition-colors hover:bg-blue-50/40 dark:hover:bg-slate-800/50">
                  <td className="px-5 py-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {subject.code || `SUB-${subject.id}`}
                  </td>
                  <td className="px-5 py-4 font-bold text-slate-900 dark:text-white">
                    <div>{subject.name_km || subject.name}</div>
                    {subject.name_en && (
                      <div className="mt-0.5 text-xs font-normal text-slate-500 dark:text-slate-400">
                        {subject.name_en}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      <Layers className="h-3.5 w-3.5 text-blue-500" />
                      {gradeLabel(subject.grade_level)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                      {STREAM_LABELS[subject.stream] || STREAM_LABELS.all}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-center">
                    <span className="inline-flex rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                      x{subject.coefficient ?? 2}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-center font-medium tabular-nums">
                    {subject.hours_per_week ?? 2} {t('academic.subjects.hour_unit', 'ម៉ោង')}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(subject)}
                        aria-label={`${t('common.edit', 'កែសម្រួល')} ${subject.name_km || subject.name || ''}`}
                        className="rounded-lg p-2 text-blue-500 transition hover:bg-blue-50 hover:text-blue-700 dark:text-blue-400 dark:hover:bg-blue-500/10"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(subject)}
                        aria-label={`${t('common.delete', 'លុប')} ${subject.name_km || subject.name || ''}`}
                        className="rounded-lg p-2 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <span>
          បង្ហាញ {rangeStart}–{rangeEnd} ក្នុងចំណោម {totalCount} មុខវិជ្ជា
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

export default SubjectTable;