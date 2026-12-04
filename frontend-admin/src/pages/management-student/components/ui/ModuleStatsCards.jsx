import React from 'react';

const GRID_COLS = {
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
  5: 'lg:grid-cols-5',
};

const ModuleStatsCards = ({ stats = [], columns = 4 }) => (
  <div className={`grid grid-cols-2 ${GRID_COLS[columns] || 'lg:grid-cols-4'} gap-4`}>
    {stats.map((stat) => {
      const Icon = stat.icon;
      return (
        <div
          key={stat.label}
          className="bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between transition-colors duration-200"
        >
          <div>
            <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
              {stat.label}
            </div>
            <div
              className={`text-2xl font-bold mt-1 tabular-nums ${
                stat.valueClass || 'text-slate-900 dark:text-white'
              }`}
            >
              {stat.value}
            </div>
          </div>
          <div
            className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.text} flex items-center justify-center shrink-0`}
          >
            {Icon && <Icon className="w-5 h-5" />}
          </div>
        </div>
      );
    })}
  </div>
);

export default ModuleStatsCards;
