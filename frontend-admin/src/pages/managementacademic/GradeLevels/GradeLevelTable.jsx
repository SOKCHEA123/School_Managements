import React from 'react';
import { useTranslation } from 'react-i18next';
import { Layers, Pencil, Trash2 } from 'lucide-react';

const STREAM_LABELS = {
  none: 'ទូទៅ',
  science: 'វិទ្យាសាស្ត្រ',
  social_science: 'សង្គមសាស្ត្រ',
};

const GradeLevelTable = ({ gradeLevels = [], onEdit, onDelete }) => {
  const { t } = useTranslation();

  if (gradeLevels.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#1e293b]">
        <Layers className="mx-auto mb-3 h-8 w-8 text-slate-400" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {t('academic.grade_levels.empty', 'រកមិនឃើញកម្រិតថ្នាក់')}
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
              <th className="px-5 py-3">{t('academic.grade_levels.level', 'កម្រិត')}</th>
              <th className="px-5 py-3">{t('academic.grade_levels.name_km', 'ឈ្មោះភាសាខ្មែរ')}</th>
              <th className="px-5 py-3">{t('academic.grade_levels.name_en', 'ឈ្មោះភាសាអង់គ្លេស')}</th>
              <th className="px-5 py-3">{t('academic.grade_levels.streams', 'ផ្នែកសិក្សា')}</th>
              <th className="px-5 py-3 text-right">{t('common.actions', 'សកម្មភាព')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {gradeLevels.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="px-5 py-4">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10 font-bold text-cyan-700 dark:text-cyan-300">
                    {item.level}
                  </span>
                </td>
                <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">{item.name_km}</td>
                <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{item.name_en}</td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {(Array.isArray(item.streams) ? item.streams : []).map((stream) => (
                      <span key={stream} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {STREAM_LABELS[stream] || stream}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="inline-flex gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      title={t('common.edit', 'កែសម្រួល')}
                      className="rounded-lg p-2 text-slate-400 hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-300 cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      title={t('common.delete', 'លុប')}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-300 cursor-pointer"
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
    </div>
  );
};

export default GradeLevelTable;
