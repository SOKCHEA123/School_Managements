import React from 'react';
import { Filter, GraduationCap, LayoutGrid, List, Search } from 'lucide-react';
import { GRADE_OPTIONS } from '../../shared/constants';

const ClassFilterBar = ({
  search,
  onSearchChange,
  gradeFilter,
  onGradeFilterChange,
  capacityFilter,
  onCapacityFilterChange,
  filteredCount,
  totalCount,
  itemsPerPage,
  onItemsPerPageChange,
  viewMode,
  onViewModeChange,
}) => {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* បន្ថែម max-w-md ឬបង្កើនទំហំឱ្យស្វែងរកតូចជាងមុនបន្តិច ដើម្បីទុកជំហរឱ្យ Filter */}
        <label className="relative block w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="ស្វែងរកថ្នាក់រៀន..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </label>

        {/* ប្តូរ flex-wrap ទៅជា flex-nowrap និងបន្ថែម overflow-x-auto បើចាំបាច់ */}
        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          <label className="flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Filter className="h-4 w-4 shrink-0 text-blue-500" />
            <span>កម្រិតថ្នាក់</span>
            <select
              value={gradeFilter}
              onChange={(event) => onGradeFilterChange(event.target.value)}
              className="whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="__all__">ទាំងអស់</option>
              {GRADE_OPTIONS.map((grade) => (
                <option key={grade} value={grade}>
                  {grade}
                </option>
              ))}
            </select>
          </label>

          <select
            aria-label="តម្រងសមត្ថភាពថ្នាក់"
            value={capacityFilter}
            onChange={(event) => onCapacityFilterChange(event.target.value)}
            className="whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="__all__">គ្រប់ស្ថានភាព</option>
            <option value="available">មានកន្លែង</option>
            <option value="full">ពេញ</option>
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <GraduationCap className="h-4 w-4 shrink-0 text-violet-500" />
          បង្ហាញ {filteredCount} ក្នុងចំណោម {totalCount} ក្រុមថ្នាក់
        </span>

        <div className="flex flex-nowrap items-center gap-2">
          <label className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <List className="h-4 w-4 shrink-0 text-indigo-500" />
            <select
              value={itemsPerPage === Infinity ? 'all' : itemsPerPage}
              onChange={(event) =>
                onItemsPerPageChange(event.target.value === 'all' ? Infinity : Number(event.target.value))
              }
              aria-label="ចំនួនក្រុមថ្នាក់ក្នុងមួយទំព័រ"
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
              onClick={() => onViewModeChange('table')}
              aria-pressed={viewMode === 'table'}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all ${
                viewMode === 'table'
                  ? 'border border-slate-200 bg-white text-blue-600 shadow-sm dark:border-slate-600 dark:bg-slate-700 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <List className="h-4 w-4" />
              តារាង
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('cards')}
              aria-pressed={viewMode === 'cards'}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all ${
                viewMode === 'cards'
                  ? 'border border-slate-200 bg-white text-blue-600 shadow-sm dark:border-slate-600 dark:bg-slate-700 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              }`}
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

export default ClassFilterBar;