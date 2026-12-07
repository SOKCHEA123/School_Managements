import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ClassPagination = ({
  rangeStart,
  rangeEnd,
  totalFiltered,
  activePage,
  pageCount,
  onPageChange,
}) => {
  return (
    <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
      <span>
        បង្ហាញ {rangeStart} ដល់ {rangeEnd} ក្នុងចំណោម {totalFiltered} ក្រុមថ្នាក់
      </span>
      <div className="flex items-center justify-end gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, activePage - 1))}
          disabled={activePage === 1}
          aria-label="ទំព័រមុន"
          className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="min-w-9 rounded-lg bg-blue-600 px-3 py-2 text-center font-bold text-white">
          {activePage}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(pageCount, activePage + 1))}
          disabled={activePage === pageCount}
          aria-label="ទំព័របន្ទាប់"
          className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </footer>
  );
};

export default ClassPagination;