import React from 'react';
import { useTranslation } from 'react-i18next';
import { SlidersHorizontal, Pencil, Trash2, Award } from 'lucide-react';

const LEVEL_GROUP_LABELS = {
  all: 'គ្រប់កម្រិត (៧–១២)',
  lower_secondary: 'មធ្យមសិក្សាបឋមភូមិ (ទី៧–៩)',
  upper_secondary: 'មធ្យមសិក្សាទុតិយភូមិ (ទី១០–១២)',
  diploma: 'ថ្នាក់ប្រឡងឌីប្លូម (ទី៩ & ១២)',
};

const GRADE_BADGE_STYLES = {
  A: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30',
  B: 'bg-cyan-500/15 text-cyan-300 ring-cyan-400/30',
  C: 'bg-blue-500/15 text-blue-300 ring-blue-400/30',
  D: 'bg-amber-500/15 text-amber-300 ring-amber-400/30',
  E: 'bg-orange-500/15 text-orange-300 ring-orange-400/30',
  F: 'bg-rose-500/15 text-rose-300 ring-rose-400/30',
};

const GradingTable = ({ rules = [], onEdit, onDelete }) => {
  const { t } = useTranslation();

  if (rules.length === 0) {
    return (
      <div className="rounded-xl border border-[#2d3357] bg-[#1e223c] p-12 text-center font-khmer">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#252a4a] text-slate-400">
          <SlidersHorizontal className="h-6 w-6" />
        </div>
        <p className="text-sm font-semibold text-slate-200">
          {t('academic.grading.empty_title', 'មិនទាន់មានលក្ខខណ្ឌនិទ្ទេស & ការវាយតម្លៃ')}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {t(
            'academic.grading.empty_desc',
            'សូមចុចប៊ូតុង «បន្ថែមនិទ្ទេស» ដើម្បីកំណត់ជួរពិន្ទុ និងការវាយតម្លៃ។'
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#2d3357] bg-[#1e223c] shadow-sm font-khmer">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#2d3357] bg-[#252a4a]/80 text-[12px] font-semibold uppercase tracking-wider text-slate-300">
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

          <tbody className="divide-y divide-[#2d3357]/70 text-[13px] text-slate-300">
            {rules.map((rule) => {
              const letter = (rule.grade || 'A').toUpperCase();
              const badgeStyle =
                GRADE_BADGE_STYLES[letter] ||
                'bg-blue-500/15 text-blue-300 ring-blue-400/30';
              const isActive = rule.is_active !== false;

              return (
                <tr
                  key={rule.id}
                  className="transition-colors hover:bg-[#252a4a]/60"
                >
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ring-1 ring-inset ${badgeStyle}`}
                    >
                      {letter}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 font-semibold text-slate-100 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-fuchsia-400 shrink-0" />
                      <span>{rule.label_km || rule.label}</span>
                    </div>
                  </td>

                  <td className="px-4 py-3.5 text-center font-mono text-xs font-semibold text-slate-200 tabular-nums whitespace-nowrap">
                    {rule.min_score} – {rule.max_score}
                  </td>

                  <td className="px-4 py-3.5 text-center font-semibold text-cyan-300 tabular-nums whitespace-nowrap">
                    {Number(rule.gpa_point ?? 4.0).toFixed(2)}
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="rounded-md bg-[#252a4a] px-2.5 py-1 text-xs font-medium text-slate-200">
                      {LEVEL_GROUP_LABELS[rule.level_group] ||
                        LEVEL_GROUP_LABELS.all}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isActive
                          ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/25'
                          : 'bg-slate-700/50 text-slate-400 ring-1 ring-slate-600/40'
                      }`}
                    >
                      {isActive
                        ? t('common.active', 'សកម្ម')
                        : t('common.inactive', 'ផ្អាក')}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(rule)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-500/15 hover:text-blue-300 cursor-pointer"
                        title={t('common.edit', 'កែសម្រួល')}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(rule)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                        title={t('common.delete', 'លុប')}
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
    </div>
  );
};

export default GradingTable;