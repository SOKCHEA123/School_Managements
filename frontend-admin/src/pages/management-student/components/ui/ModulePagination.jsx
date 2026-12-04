import React from 'react';
import { ChevronLeft, ChevronRight, Users } from 'lucide-react';

const ModulePagination = ({
  total,
  currentPage,
  totalPages,
  indexOfFirstItem,
  indexOfLastItem,
  setCurrentPage,
  lang = 'KH',
}) => {
  if (total === 0) return null;

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1
  );

  return (
    <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/30">
      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
        <Users className="w-4 h-4 text-blue-500 dark:text-blue-400" />
        <span>
          {lang === 'KH' ? (
            <>
              បង្ហាញ{' '}
              <span className="font-bold text-blue-600 dark:text-blue-400">
                {indexOfFirstItem + 1}
              </span>{' '}
              ដល់{' '}
              <span className="font-bold text-blue-600 dark:text-blue-400">
                {Math.min(indexOfLastItem, total)}
              </span>{' '}
              នៃ <span className="font-bold text-slate-800 dark:text-slate-200">{total}</span> នាក់
            </>
          ) : (
            <>
              Showing{' '}
              <span className="font-bold text-blue-600 dark:text-blue-400">
                {indexOfFirstItem + 1}
              </span>{' '}
              to{' '}
              <span className="font-bold text-blue-600 dark:text-blue-400">
                {Math.min(indexOfLastItem, total)}
              </span>{' '}
              of <span className="font-bold text-slate-800 dark:text-slate-200">{total}</span>
            </>
          )}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-blue-500 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {pageNumbers.map((page, index, array) => {
          const prevPage = array[index - 1];
          const showEllipsis = prevPage && page - prevPage > 1;

          return (
            <React.Fragment key={page}>
              {showEllipsis && <span className="px-2 text-slate-400 font-bold">...</span>}
              <button
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`min-w-[34px] h-9 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                  currentPage === page
                    ? 'bg-blue-600 text-white shadow-sm border border-blue-600'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                {page}
              </button>
            </React.Fragment>
          );
        })}

        <button
          type="button"
          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-blue-500 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ModulePagination;
