import React from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, Pencil, Trash2, Layers } from 'lucide-react';

const STREAM_LABELS = {
  all: 'ទូទៅ / គ្រប់ផ្នែក',
  science: 'ផ្នែកវិទ្យាសាស្ត្រ',
  social_science: 'ផ្នែកសង្គម',
};

const SubjectTable = ({ subjects = [], onEdit, onDelete }) => {
  const { t } = useTranslation();

  if (subjects.length === 0) {
    return (
      <div className="rounded-xl border border-[#2d3357] bg-[#1e223c] p-12 text-center font-khmer">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#252a4a] text-slate-400">
          <BookOpen className="h-6 w-6" />
        </div>
        <p className="text-sm font-semibold text-slate-200">
          {t('academic.subjects.empty_title', 'មិនទាន់មានទិន្នន័យមុខវិជ្ជា')}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {t(
            'academic.subjects.empty_desc',
            'សូមចុចប៊ូតុង «បន្ថែមមុខវិជ្ជា» ដើម្បីបង្កើតមុខវិជ្ជាបង្រៀនថ្មី។'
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
                {t('academic.subjects.code', 'កូដមុខវិជ្ជា')}
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                {t('academic.subjects.name', 'ឈ្មោះមុខវិជ្ជា')}
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                {t('academic.subjects.grade_level', 'កម្រិតថ្នាក់')}
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                {t('academic.subjects.stream', 'ផ្នែកសិក្សា')}
              </th>
              <th className="px-4 py-3.5 text-center whitespace-nowrap">
                {t('academic.subjects.coefficient', 'មេគុណ')}
              </th>
              <th className="px-4 py-3.5 text-center whitespace-nowrap">
                {t('academic.subjects.hours_per_week', 'ម៉ោង / សប្តាហ៍')}
              </th>
              <th className="px-4 py-3.5 text-right whitespace-nowrap">
                {t('common.actions', 'សកម្មភាព')}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#2d3357]/70 text-[13px] text-slate-300">
            {subjects.map((subject) => {
              const displayName = subject.name_km || subject.name;
              const streamLabel =
                STREAM_LABELS[subject.stream] || STREAM_LABELS.all;

              return (
                <tr
                  key={subject.id}
                  className="transition-colors hover:bg-[#252a4a]/60"
                >
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-emerald-300 whitespace-nowrap">
                    {subject.code || `SUB-${subject.id}`}
                  </td>

                  <td className="px-4 py-3.5 font-semibold text-slate-100 whitespace-nowrap">
                    <div>
                      <div>{displayName}</div>
                      {subject.name_en && (
                        <div className="text-[11px] font-normal text-slate-400">
                          {subject.name_en}
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#252a4a] px-2.5 py-1 text-xs font-medium text-slate-200">
                      <Layers className="h-3.5 w-3.5 text-cyan-400" />
                      {subject.grade_level === 'all'
                        ? 'គ្រប់កម្រិត (៧–១២)'
                        : `ថ្នាក់ទី ${subject.grade_level ?? 12}`}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="rounded-md bg-blue-500/15 px-2.5 py-1 text-xs font-medium text-blue-300 ring-1 ring-inset ring-blue-400/20">
                      {streamLabel}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-center whitespace-nowrap">
                    <span className="inline-flex items-center justify-center rounded-lg bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-300 ring-1 ring-inset ring-amber-400/25 tabular-nums">
                      x{subject.coefficient ?? 2}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-center font-medium text-slate-200 tabular-nums whitespace-nowrap">
                    {subject.hours_per_week ?? 2} {t('academic.subjects.hour_unit', 'ម៉ោង')}
                  </td>

                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(subject)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-500/15 hover:text-blue-300 cursor-pointer"
                        title={t('common.edit', 'កែសម្រួល')}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(subject)}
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

export default SubjectTable;