// shared/AttendanceFilter.jsx
import React from 'react';
import { Search, Filter } from 'lucide-react';

const AttendanceFilter = ({ searchTerm, setSearchTerm, statusFilter, setStatusFilter }) => {
  return (
    <div className="bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
      <div className="relative flex-1 max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500 dark:text-emerald-400 pointer-events-none" />
        <input
          type="text"
          placeholder="ស្វែងរកតាមឈ្មោះ, មុខវិជ្ជា..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
        />
      </div>

      <div className="flex items-center gap-2.5 w-full sm:w-auto">
        <div className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
          <Filter className="w-4 h-4 text-violet-500 dark:text-violet-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-4"
          >
            <option value="all">ស្ថានភាពទាំងអស់</option>
            <option value="present">មកទាន់ពេល</option>
            <option value="late">មកយឺត</option>
            <option value="permission">សុំច្បាប់</option>
            <option value="absent">អវត្តមាន</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default AttendanceFilter;