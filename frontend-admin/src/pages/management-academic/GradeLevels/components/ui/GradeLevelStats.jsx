import React from 'react';
import { useTranslation } from 'react-i18next';
import { GraduationCap, Layers, Search } from 'lucide-react';

const GradeLevelStats = ({
  totalCount,
  lowerSecondaryCount,
  upperSecondaryCount,
  streamCount,
  search,
  onSearchChange,
}) => {
  const { t } = useTranslation();

  const stats = [
    { label: 'សរុបកម្រិតថ្នាក់', value: totalCount, icon: GraduationCap },
    { label: 'ថ្នាក់ទី 7–10', value: lowerSecondaryCount, icon: Layers },
    { label: 'ថ្នាក់ទី 11–12', value: upperSecondaryCount, icon: GraduationCap },
    { label: 'ផ្នែកសិក្សា', value: streamCount, icon: Layers },
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <article
            key={label}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {value}
              </p>
            </div>
            <Icon className="h-5 w-5 text-cyan-500" />
          </article>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
        <label className="relative block w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t('academic.grade_levels.search', 'ស្វែងរកកម្រិតថ្នាក់...')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </label>
      </section>
    </>
  );
};

export default GradeLevelStats;