import React from 'react';
import { Search, Filter, CheckCircle2, Users, RotateCcw } from 'lucide-react';

const TransferFilters = ({
  searchTerm = '',
  onSearchChange = () => {},
  onSearchSubmit,
  typeFilter = 'all',
  onTypeFilterChange = () => {},
  statusFilter = 'all',
  onStatusFilterChange,
  genderFilter = 'all',
  onGenderFilterChange,
  onReset,
}) => {
  const hasActiveFilters =
    searchTerm !== '' ||
    typeFilter !== 'all' ||
    statusFilter !== 'all' ||
    genderFilter !== 'all';

  const handleSearchTrigger = (e) => {
    if (e) e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(searchTerm);
    } else if (onSearchChange) {
      onSearchChange(searchTerm);
    }
  };

  return (
    <div className="w-full overflow-hidden bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col xl:flex-row gap-3 items-stretch xl:items-center justify-between">
      {/* ផ្នែកខាងឆ្វេង៖ Search Input + ប៊ូតុងស្វែងរក */}
      <form
        onSubmit={handleSearchTrigger}
        className="flex items-center gap-2 w-full xl:flex-1 min-w-0"
      >
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-500 dark:text-blue-400 pointer-events-none" />
          <input
            type="text"
            placeholder="ស្វែងរកឈ្មោះ, អត្តលេខ, សាលារៀន..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
          />
        </div>

        <button
          type="submit"
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-[14px] font-medium text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-sm transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Search className="w-4 h-4" />
          <span>ស្វែងរក</span>
        </button>
      </form>

      {/* ផ្នែកខាងស្តាំ៖ ក្រុម Filter តម្រៀបស្មើជួរគ្នា */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
        {/* ប្រភេទផ្ទេរ */}
        {onTypeFilterChange && (
          <div className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shrink-0">
            <Filter className="w-4 h-4 text-violet-500 dark:text-violet-400 shrink-0" />
            <select
              value={typeFilter}
              onChange={(e) => onTypeFilterChange(e.target.value)}
              className="text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer pr-1 whitespace-nowrap"
            >
              <option value="all" className="dark:bg-slate-900">ប្រភេទទាំងអស់</option>
              <option value="transfer_in" className="dark:bg-slate-900">ផ្ទេរចូល (In)</option>
              <option value="transfer_out" className="dark:bg-slate-900">ផ្ទេរចេញ (Out)</option>
            </select>
          </div>
        )}

        {/* ស្ថានភាព */}
        {onStatusFilterChange && (
          <div className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer pr-1 whitespace-nowrap"
            >
              <option value="all" className="dark:bg-slate-900">ស្ថានភាពទាំងអស់</option>
              <option value="pending" className="dark:bg-slate-900">រង់ចាំអនុម័ត</option>
              <option value="approved" className="dark:bg-slate-900">បានអនុម័ត</option>
            </select>
          </div>
        )}

        {/* សិស្ស / ភេទ */}
        {onGenderFilterChange && (
          <div className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shrink-0">
            <Users className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0" />
            <select
              value={genderFilter}
              onChange={(e) => onGenderFilterChange(e.target.value)}
              className="text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer pr-1 whitespace-nowrap"
            >
              <option value="all" className="dark:bg-slate-900">សិស្សទាំងអស់</option>
              <option value="female" className="dark:bg-slate-900">សិស្សស្រី</option>
              <option value="male" className="dark:bg-slate-900">សិស្សប្រុស</option>
            </select>
          </div>
        )}

        {/* ប៊ូតុងសម្អាត */}
        {onReset && hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-2.5 text-[14px] font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-900/50 rounded-xl transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>សម្អាត</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default TransferFilters;