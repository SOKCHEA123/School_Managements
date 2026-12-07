import React from 'react';
import {
  Search, Filter, ArrowDownUp, SlidersHorizontal, ChevronDown,
  UserCheck, ListChecks, RefreshCw, UserX, Download, X
} from 'lucide-react';
import { PASS_LABEL, RE_EXAM_LABEL, RE_EXAM_MAX_LABEL } from '../../utils/constants';

const FilterBar = ({
  // Class selectors
  classrooms, fromClassId, setFromClassId, toClassId, setToClassId, currentGrade, availableTargetClasses,
  // Filters & Sorting
  searchQuery, setSearchQuery, filterStatus, setFilterStatus,
  filterGender, setFilterGender, filterStream, setFilterStream, sortBy, setSortBy,
  // Data & Options
  students, availableStreams, showOptionsMenu, setShowOptionsMenu, activeFilterCount, resetAllFilters,
  // Actions
  handleSelectEligibleOnly, handleToggleSelectAll, isAllFilteredSelected,
  handleInvertSelection, handleClearSelection, handleExportCSV
}) => {
  // ពិនិត្យថាតើមានស្ទ្រីមពី API ដែរឬទេ (សម្រាប់ថ្នាក់ទី ១០-១២)
  const hasStreams = availableStreams && availableStreams.length > 0;

  return (
    <>
      {/* Row 1: Class Selectors + Search + Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* ជ្រើសរើសថ្នាក់បច្ចុប្បន្ន */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            ថ្នាក់បច្ចុប្បន្ន <span className="text-rose-500">*</span>
          </label>
          <select
            value={fromClassId}
            onChange={(e) => setFromClassId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none cursor-pointer font-medium"
          >
            {classrooms.map((c) => (
              <option key={c.id} value={c.id}>
                ថ្នាក់ទី {c.grade_level} ({c.name}) {c.stream ? `- ${c.stream}` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* ជ្រើសរើសថ្នាក់បន្ទាប់ */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            ថ្នាក់បន្ទាប់ <span className="text-rose-500">*</span>
          </label>
          <select
            value={toClassId}
            onChange={(e) => setToClassId(e.target.value)}
            disabled={availableTargetClasses.length === 0}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none cursor-pointer font-medium disabled:opacity-80"
          >
            {availableTargetClasses.length === 0 ? (
              <option value="graduated">🎓 បញ្ចប់ការសិក្សា (ឬ ប្រឡងចេញ)</option>
            ) : (
              <>
                <option value="">-- ជ្រើសរើសថ្នាក់ថ្មី --</option>
                {availableTargetClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    ថ្នាក់ទី {c.grade_level} ({c.name}) {c.stream ? `- ${c.stream}` : ''}
                  </option>
                ))}
              </>
            )}
          </select>
        </div>

        {/* ស្វែងរកសិស្ស */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            ស្វែងរកសិស្ស
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-blue-500 dark:text-blue-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="ឈ្មោះ ឬ អត្តលេខ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Filter ចម្រាញ់តាមលទ្ធផល (ចំណុចសំខាន់) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            ចម្រាញ់តាមលទ្ធផល
          </label>
          <div className="relative">
            <Filter className="w-4 h-4 text-violet-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none cursor-pointer font-medium"
            >
              <option value="all">បង្ហាញទាំងអស់ ({students.length} នាក់)</option>
              <option value="eligible">ជាប់ឡើងថ្នាក់ (≥ {PASS_LABEL} ពិន្ទុ)</option>
              <option value="re_exam">ត្រូវប្រឡងសង ({RE_EXAM_LABEL} - {RE_EXAM_MAX_LABEL} ពិន្ទុ)</option>
              <option value="retained">ត្រួតថ្នាក់ (&lt; {RE_EXAM_LABEL} ពិន្ទុ)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Row 2: Gender + Stream + Sort + Options */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${hasStreams ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-4`}>
        {/* ជ្រើសរើសភេទ */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            ភេទ
          </label>
          <select
            value={filterGender}
            onChange={(e) => setFilterGender(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500 outline-none cursor-pointer font-medium"
          >
            <option value="all">ទាំងអស់</option>
            <option value="male">ប្រុស</option>
            <option value="female">ស្រី</option>
          </select>
        </div>

        {/* បង្ហាញ Filter ស្ទ្រីម លុះត្រាតែមានទិន្នន័យពី API (សម្រាប់វិទ្យាល័យ) */}
        {hasStreams && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              ស្ទ្រីម / ផ្នែក
            </label>
            <select
              value={filterStream}
              onChange={(e) => setFilterStream(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none cursor-pointer font-medium"
            >
              <option value="all">ទាំងអស់</option>
              {availableStreams.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
        )}

        {/* តម្រៀបតាម */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            តម្រៀបតាម
          </label>
          <div className="relative">
            <ArrowDownUp className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none cursor-pointer font-medium"
            >
              <option value="name_asc">ឈ្មោះ (ក-ខ)</option>
              <option value="name_desc">ឈ្មោះ (ខ-ក)</option>
              <option value="score_desc">ពិន្ទុ (ខ្ពស់-ទាប)</option>
              <option value="score_asc">ពិន្ទុ (ទាប-ខ្ពស់)</option>
              <option value="code_asc">អត្តលេខ</option>
            </select>
          </div>
        </div>

        {/* សកម្មភាពរហ័ស */}
        <div className="relative">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            សកម្មភាពរហ័ស
          </label>
          <button
            type="button"
            onClick={() => setShowOptionsMenu(!showOptionsMenu)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none cursor-pointer flex items-center justify-between gap-2"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-emerald-500" />
              <span>ជម្រើសរហ័ស</span>
            </span>
            <ChevronDown className={`w-4 h-4 transition-transform ${showOptionsMenu ? 'rotate-180' : ''}`} />
          </button>

          {/* Options Menu Dropdown */}
          {showOptionsMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowOptionsMenu(false)} />
              <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-20 overflow-hidden">
                <button onClick={() => { handleSelectEligibleOnly(); setShowOptionsMenu(false); }} className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-700">
                  <UserCheck className="w-4 h-4 text-emerald-500" /> ជ្រើសតែសិស្សជាប់
                </button>
                <button onClick={() => { handleToggleSelectAll(); setShowOptionsMenu(false); }} className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-700">
                  <ListChecks className="w-4 h-4 text-blue-500" /> {isAllFilteredSelected ? 'ដោះការជ្រើសរើស' : 'ជ្រើសទាំងអស់ដែលចម្រាញ់'}
                </button>
                <button onClick={() => { handleInvertSelection(); setShowOptionsMenu(false); }} className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-700">
                  <RefreshCw className="w-4 h-4 text-violet-500" /> បញ្ច្រាសការជ្រើសរើស
                </button>
                <button onClick={() => { handleClearSelection(); setShowOptionsMenu(false); }} className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-700">
                  <UserX className="w-4 h-4 text-rose-500" /> សម្អាតការជ្រើសរើស
                </button>
                <button onClick={() => { handleExportCSV(); setShowOptionsMenu(false); }} className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-700">
                  <Download className="w-4 h-4 text-amber-500" /> ទាញយក CSV
                </button>
                {activeFilterCount > 0 && (
                  <button onClick={() => { resetAllFilters(); setShowOptionsMenu(false); }} className="w-full px-4 py-2.5 text-left text-sm hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center gap-2.5">
                    <X className="w-4 h-4" /> សម្អាត Filter ទាំងអស់ ({activeFilterCount})
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default FilterBar;