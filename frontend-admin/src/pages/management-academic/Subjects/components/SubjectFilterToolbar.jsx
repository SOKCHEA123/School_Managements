import React from 'react';
import {
  CheckCircle2, GraduationCap, LayoutGrid, List, Search, X,
} from 'lucide-react';
import { GRADE_OPTIONS, STREAM_OPTIONS } from '../utils/constants';

const SubjectFilterToolbar = ({
  search,
  setSearch,
  gradeFilter,
  setGradeFilter,
  streamFilter,
  setStreamFilter,
  filteredCount,
  totalCount,
  loading,
  itemsPerPage,
  setItemsPerPage,
  setCurrentPage,
  viewMode,
  setViewMode,
}) => {
  const viewButtonClass = (active) =>
    `flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-semibold transition-all cursor-pointer ${
      active
        ? 'border border-slate-200 bg-white text-blue-600 shadow-sm dark:border-slate-600 dark:bg-slate-700 dark:text-blue-400'
        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
    }`;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
      {/* ជួរទី ១៖ ស្វែងរក + កម្រិតថ្នាក់ + ផ្នែក (ដាក់តែមួយជួរលើ desktop) */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:flex-nowrap">
        <label className="relative block w-full lg:w-72 xl:w-80 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="ស្វែងរកមុខវិជ្ជា..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-9 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCurrentPage(1);
              }}
              aria-label="សម្អាតការស្វែងរក"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>

        <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap shrink-0">
          <label className="flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-slate-600 dark:text-slate-300">
            <GraduationCap className="h-4 w-4 shrink-0 text-violet-500" />
            <span>កម្រិតថ្នាក់</span>
            <select
              value={gradeFilter}
              onChange={(event) => {
                setGradeFilter(event.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="__all__">ទាំងអស់</option>
              {GRADE_OPTIONS.map((grade) => (
                <option key={grade.value} value={String(grade.value)}>
                  {grade.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-slate-600 dark:text-slate-300">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
            <span>ផ្នែក</span>
            <select
              value={streamFilter}
              onChange={(event) => {
                setStreamFilter(event.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="__all__">ទាំងអស់</option>
              {STREAM_OPTIONS.filter((stream) => stream.value !== 'all').map((stream) => (
                <option key={stream.value} value={stream.value}>
                  {stream.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* ជួរទី ២៖ ចំនួនបង្ហាញ + Page Size + View Mode */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <GraduationCap className="h-4 w-4 text-violet-500" />
          បង្ហាញ {filteredCount} ក្នុងចំណោម {totalCount} មុខវិជ្ជា
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {loading && <span className="whitespace-nowrap">កំពុងទាញយក...</span>}

          <label className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900">
            <List className="h-4 w-4 text-indigo-500" />
            <select
              value={itemsPerPage === Infinity ? 'all' : itemsPerPage}
              onChange={(event) => {
                setItemsPerPage(
                  event.target.value === 'all' ? Infinity : Number(event.target.value)
                );
                setCurrentPage(1);
              }}
              aria-label="ចំនួនមុខវិជ្ជាក្នុងមួយទំព័រ"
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
              className={viewButtonClass(viewMode === 'table')}
            >
              <List className="h-4 w-4" />
              តារាង
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-pressed={viewMode === 'cards'}
              className={viewButtonClass(viewMode === 'cards')}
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

export default SubjectFilterToolbar;