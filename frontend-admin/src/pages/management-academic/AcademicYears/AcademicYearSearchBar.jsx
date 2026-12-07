import React from 'react';
import { CheckCircle2, GraduationCap, LayoutGrid, List, Search } from 'lucide-react';
import { statusLabels } from './academicYearHelpers';

const AcademicYearSearchBar = ({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  visibleCount,
  totalCount,
  loading,
  itemsPerPage,
  setItemsPerPage,
  setCurrentPage,
  viewMode,
  setViewMode,
}) => {
  const viewTabClass = (active) =>
    `flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all ${
      active
        ? 'border border-slate-200 bg-white text-blue-600 shadow-sm dark:border-slate-600 dark:bg-slate-700 dark:text-blue-400'
        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
    }`;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ស្វែងរកឆ្នាំសិក្សា..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </label>
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <span>ស្ថានភាព</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="__all__">ទាំងអស់</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span className="inline-flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-violet-500" />
          បង្ហាញ {visibleCount} ក្នុងចំណោម {totalCount} ឆ្នាំសិក្សា
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {loading && <span>កំពុងធ្វើបច្ចុប្បន្នភាព...</span>}
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <List className="h-4 w-4 text-indigo-500" />
            <select
              value={itemsPerPage === Infinity ? 'all' : itemsPerPage}
              onChange={(event) => {
                setItemsPerPage(event.target.value === 'all' ? Infinity : Number(event.target.value));
                setCurrentPage(1);
              }}
              aria-label="ចំនួនឆ្នាំសិក្សាក្នុងមួយទំព័រ"
              className="bg-transparent text-slate-800 outline-none dark:text-white"
            >
              <option value="10">បង្ហាញ ១០</option>
              <option value="50">បង្ហាញ ៥០</option>
              <option value="500">បង្ហាញ ៥០០</option>
              <option value="all">បង្ហាញទាំងអស់</option>
            </select>
          </label>
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800/80">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-pressed={viewMode === 'table'}
              className={viewTabClass(viewMode === 'table')}
            >
              <List className="h-4 w-4" />
              តារាង
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-pressed={viewMode === 'cards'}
              className={viewTabClass(viewMode === 'cards')}
            >
              <LayoutGrid className="h-4 w-4" />
              កាត
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AcademicYearSearchBar;