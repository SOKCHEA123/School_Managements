import React from 'react';
import { Search, X } from 'lucide-react';

const ParentSearchBar = ({ searchTerm, onSearchChange }) => {
  return (
    <div className="bg-white dark:bg-[#1e293b] p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-3 transition-colors duration-200">
      <div className="relative flex-1 group">
        <Search className="w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          placeholder="ស្វែងរកតាមឈ្មោះអាណាព្យាបាល លេខទូរស័ព្ទ ឬឈ្មោះកូន..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-9 py-2.5 bg-slate-50/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-700/90 hover:border-slate-300 dark:hover:border-slate-600 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-150"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            title="សម្អាតពាក្យស្វែងរក"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ParentSearchBar;