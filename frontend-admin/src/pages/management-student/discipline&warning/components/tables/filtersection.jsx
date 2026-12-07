import React from "react";
import {
  Search,
  Filter,
  CheckCircle2,
  School,
  RotateCcw,
} from "lucide-react";

const FilterSection = ({
  searchQuery = "",
  onSearchChange,
  onSearchSubmit,
  selectedSeverity = "all",
  onSeverityChange,
  selectedStatus = "all",
  onStatusChange,
  selectedClassroom = "all",
  onClassroomChange,
  classrooms = [],
  onResetFilters,
}) => {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(searchQuery);
    }
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedSeverity !== "all" ||
    selectedStatus !== "all" ||
    selectedClassroom !== "all";

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
      <form
        onSubmit={handleFormSubmit}
        className="flex flex-col xl:flex-row items-stretch xl:items-center gap-3"
      >
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="ស្វែងរកឈ្មោះសិស្ស, ថ្នាក់, បទល្មើស..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-[14px] text-slate-900 placeholder-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        {/* Search Button */}
        <button
          type="submit"
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[14px] font-medium text-white shadow-sm transition-colors hover:bg-blue-700 active:bg-blue-800"
        >
          <Search className="w-4 h-4" />
          <span>ស្វែងរក</span>
        </button>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* Severity Filter */}
          <div className="relative flex-1 sm:flex-initial">
            <Filter className="w-4 h-4 text-purple-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedSeverity}
              onChange={(e) => onSeverityChange?.(e.target.value)}
              aria-label="កម្រិត"
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-8 text-[14px] font-medium text-slate-700 hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:w-auto"
            >
              <option value="all">កម្រិតទាំងអស់</option>
              <option value="ស្រាល">ស្រាល</option>
              <option value="មធ្យម">មធ្យម</option>
              <option value="ធ្ងន់">ធ្ងន់</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative flex-1 sm:flex-initial">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedStatus}
              onChange={(e) => onStatusChange?.(e.target.value)}
              aria-label="ស្ថានភាព"
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-8 text-[14px] font-medium text-slate-700 hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:w-auto"
            >
              <option value="all">ស្ថានភាពទាំងអស់</option>
              <option value="warned">បានព្រមាន</option>
              <option value="resolved">បានដោះស្រាយ</option>
              <option value="suspended">បានផ្អាក</option>
            </select>
          </div>

          {/* Classroom Filter */}
          <div className="relative flex-1 sm:flex-initial">
            <School className="w-4 h-4 text-rose-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedClassroom}
              onChange={(e) => onClassroomChange?.(e.target.value)}
              aria-label="ថ្នាក់"
              className="w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-8 text-[14px] font-medium text-slate-700 hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:w-auto"
            >
              <option value="all">គ្រប់ថ្នាក់ទាំងអស់</option>
              {classrooms.map((classroom) => (
                <option key={classroom} value={classroom}>
                  {classroom}
                </option>
              ))}
            </select>
          </div>

          {/* Reset Button (shows when filter is active) */}
          {hasActiveFilters && onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              title="សម្អាតតម្រង"
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default FilterSection;