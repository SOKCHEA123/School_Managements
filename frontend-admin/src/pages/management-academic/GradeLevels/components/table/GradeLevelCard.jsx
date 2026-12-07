import React from 'react';
import { useTranslation } from 'react-i18next';
import { GraduationCap, Layers, Pencil, Trash2 } from 'lucide-react';
import StreamBadge from '../ui/StreamBadge';

const GradeLevelCard = ({ item, onEdit, onDelete }) => {
  const { t } = useTranslation();
  const streams = Array.isArray(item.streams) ? item.streams : [];
  const isUpperSecondary = Number(item.level) >= 11;

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-50/50 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/5 dark:border-slate-800 dark:from-[#1e293b] dark:to-[#182232] dark:hover:border-blue-500/40 dark:hover:shadow-black/25">
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1 ${
          isUpperSecondary
            ? 'bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400'
            : 'bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500'
        }`}
      />

      <div>
        <div className="flex items-start justify-between gap-3 pt-1">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-md shadow-blue-500/20 transition-transform duration-200 group-hover:scale-105">
              <GraduationCap className="h-4 w-4 opacity-85" />
              <span className="ml-0.5 font-mono text-sm font-extrabold leading-none">
                {item.level}
              </span>
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                {item.name_km}
              </h2>
              <p className="mt-0.5 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                {item.name_en}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200/70 bg-slate-50/90 p-3.5 dark:border-slate-700/60 dark:bg-slate-900/60">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <Layers className="h-3 w-3" />
              </span>
              {t('academic.grade_levels.streams', 'ផ្នែកសិក្សា')}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-200/70 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              {streams.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {streams.length > 0 ? (
              streams.map((stream) => <StreamBadge key={stream} stream={stream} />)
            ) : (
              <span className="text-xs text-slate-400">—</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onDelete?.(item)}
          aria-label={`${t('common.delete', 'លុប')} ${item.name_km}`}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-600 hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5 transition-transform group-hover:-rotate-6" />
          {t('common.delete', 'លុប')}
        </button>
        <button
          type="button"
          onClick={() => onEdit?.(item)}
          aria-label={`${t('common.edit', 'កែសម្រួល')} ${item.name_km}`}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/80 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:border-blue-600 hover:bg-blue-600 hover:text-white dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-600 dark:hover:text-white"
        >
          <Pencil className="h-3.5 w-3.5" />
          {t('common.edit', 'កែសម្រួល')}
        </button>
      </div>
    </article>
  );
};

export default GradeLevelCard;