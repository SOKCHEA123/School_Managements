import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  GRADE_BADGE_STYLES,
  LEVEL_GROUP_LABELS,
} from '../../shared/constants/grading.constants';
import GradingTableRow from './GradingTableRow';

const GradingTable = ({
  rules = [],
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
    <div className="px-5 py-12 text-center font-khmer text-sm text-gray-500">
      <SlidersHorizontal className="mx-auto mb-3 h-6 w-6 text-gray-400" />
      <p className="font-semibold text-gray-800">
        {allCount === 0
          ? t('academic.grading.empty_title', 'មិនទាន់មានលក្ខខណ្ឌនិទ្ទេស & ការវាយតម្លៃ')
          : t('academic.grading.no_filter_results', 'មិនមាននិទ្ទេសត្រូវនឹងការស្វែងរកទេ')}
      </p>
      {allCount === 0 && (
        <p className="mt-1 text-xs text-gray-500">
          {t(
            'academic.grading.empty_desc',
            'សូមចុចប៊ូតុង «បន្ថែមនិទ្ទេស» ដើម្បីកំណត់ជួរពិន្ទុ និងការវាយតម្លៃ។'
          )}
        </p>
      )}
    </div>
  );

  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white font-khmer shadow-xs">
      {viewMode === 'cards' ? (
        <div className="p-5">
          {loading ? (
            <div className="py-12 text-center text-sm text-gray-500">
              <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-blue-600" />
              {t('common.loading', 'កំពុងទាញយក...')}
            </div>
          ) : rules.length === 0 ? (
            emptyState
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {rules.map((rule) => {
                const letter = (rule.grade || 'A').toUpperCase();
                const badgeStyle = GRADE_BADGE_STYLES[letter] || GRADE_BADGE_STYLES.A;
                const isActive = rule.is_active !== false;

                return (
                  <article
                    key={rule.id}
                    className="rounded-xl border border-gray-200 bg-white p-5 shadow-2xs transition hover:border-blue-300"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold ring-1 ring-inset ${badgeStyle}`}
                        >
                          {letter}
                        </span>
                        <div className="min-w-0">
                          <h2 className="truncate text-sm font-bold text-gray-900">
                            {rule.label_km || rule.label}
                          </h2>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {rule.min_score} – {rule.max_score}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          isActive
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-gray-200 bg-gray-100 text-gray-600'
                        }`}
                      >
                        {isActive ? t('common.active', 'សកម្ម') : t('common.inactive', 'ផ្អាក')}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-2.5 py-1 font-medium text-gray-700">
                        <Award className="h-3.5 w-3.5 text-blue-600" />
                        GPA {Number(rule.gpa_point ?? 0).toFixed(2)}
                      </span>
                      <span className="rounded-md bg-gray-100 px-2.5 py-1 font-medium text-gray-700">
                        {LEVEL_GROUP_LABELS[rule.level_group] || LEVEL_GROUP_LABELS.all}
                      </span>
                    </div>

                    <div className="mt-4 flex justify-end gap-1.5 border-t border-gray-100 pt-3">
                      <button
                        type="button"
                        onClick={() => onEdit(rule)}
                        aria-label={`${t('common.edit', 'កែសម្រួល')} ${letter}`}
                        className="cursor-pointer rounded-md p-1.5 text-blue-600 transition hover:bg-blue-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(rule)}
                        aria-label={`${t('common.delete', 'លុប')} ${letter}`}
                        className="cursor-pointer rounded-md p-1.5 text-rose-600 transition hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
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
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="bg-blue-600 text-[13px] font-semibold text-white">
                <th className="px-4 py-3.5 whitespace-nowrap">
                  {t('academic.grading.grade_letter', 'និទ្ទេស')}
                </th>
                <th className="px-4 py-3.5 whitespace-nowrap">
                  {t('academic.grading.label_km', 'ការវាយតម្លៃ')}
                </th>
                <th className="px-4 py-3.5 text-center whitespace-nowrap">
                  {t('academic.grading.score_range', 'ជួរពិន្ទុ / មធ្យមភាគ')}
                </th>
                <th className="px-4 py-3.5 text-center whitespace-nowrap">
                  {t('academic.grading.gpa_point', 'ពិន្ទុ GPA')}
                </th>
                <th className="px-4 py-3.5 whitespace-nowrap">
                  {t('academic.grading.level_group', 'កម្រិតអនុវត្ត')}
                </th>
                <th className="px-4 py-3.5 text-center whitespace-nowrap">
                  {t('academic.grading.status', 'ស្ថានភាព')}
                </th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">
                  {t('common.actions', 'សកម្មភាព')}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 text-[13px] text-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-gray-500">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-blue-600" />
                    {t('common.loading', 'កំពុងទាញយក...')}
                  </td>
                </tr>
              ) : rules.length === 0 ? (
                <tr>
                  <td colSpan={7}>{emptyState}</td>
                </tr>
              ) : (
                rules.map((rule) => (
                  <GradingTableRow
                    key={rule.id}
                    rule={rule}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <footer className="flex flex-col gap-3 border-t border-gray-200 bg-white px-5 py-3.5 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">
        <span>
          បង្ហាញ {rangeStart} ដល់ {rangeEnd} ក្នុងចំណោម {totalCount} និទ្ទេស
        </span>
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            disabled={currentPage === 1 || loading}
            aria-label={t('common.previous_page', 'ទំព័រមុន')}
            className="cursor-pointer rounded-md border border-gray-200 bg-white p-2 text-gray-500 transition hover:bg-gray-50 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-8 rounded-md bg-blue-600 px-3 py-1.5 text-center text-xs font-bold text-white">
            {currentPage}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
            disabled={currentPage === pageCount || loading}
            aria-label={t('common.next_page', 'ទំព័របន្ទាប់')}
            className="cursor-pointer rounded-md border border-gray-200 bg-white p-2 text-gray-500 transition hover:bg-gray-50 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </section>
  );
};

export default GradingTable;