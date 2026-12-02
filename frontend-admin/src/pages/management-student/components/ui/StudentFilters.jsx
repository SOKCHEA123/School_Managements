import React from 'react';
import {
  Search,
  Filter,
  ChevronDown,
  RotateCcw,
  Monitor,
  FileSpreadsheet,
  CalendarDays,
  School,
  GraduationCap,
  Users,
  BookOpen,
  Activity,
  List,
  X,
} from 'lucide-react';

const FilterSelect = ({
  value,
  onChange,
  options,
  placeholder,
  icon: Icon,
  iconColor = 'text-violet-500 dark:text-violet-400',
  minWidth = 'min-w-[130px]',
}) => (
  <div
    className={`relative shrink-0 w-auto ${minWidth} flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl`}
  >
    {Icon && <Icon className={`w-4 h-4 ${iconColor} pointer-events-none shrink-0`} />}
    <select
      value={value}
      onChange={onChange}
      className="w-full text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-5"
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
  </div>
);

const StudentFilters = ({
  lang = 'KH',
  students = [],
  classrooms = [],
  academicYears = [],
  searchTerm = '',
  setSearchTerm,
  selectedClassroom = '',
  setSelectedClassroom,
  selectedGradeLevel = '',
  setSelectedGradeLevel,
  selectedGender = '',
  setSelectedGender,
  selectedStream = '',
  setSelectedStream,
  selectedStatus = '',
  setSelectedStatus,
  selectedAcademicYear = '',
  setSelectedAcademicYear,
  itemsPerPage,
  setItemsPerPage,
  setCurrentPage,
  hasActiveFilters,
  onResetFilters,
  viewMode,
  setViewMode,
  onExport,
}) => {
  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setCurrentPage?.(1);
  };

  const femaleCount = students.filter((s) => {
    const g = String(s.gender || '').toLowerCase();
    return g === 'f' || g === 'female';
  }).length;

  const yearOptions =
    academicYears.length > 0
      ? academicYears.map((y) =>
          typeof y === 'string' ? { value: y, label: y } : { value: y.id, label: y.name }
        )
      : [
          { value: '2026-2027', label: '2026-2027' },
          { value: '2025-2026', label: '2025-2026' },
          { value: '2024-2025', label: '2024-2025' },
        ];

  const classroomOptions = classrooms.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const gradeOptions = [7, 8, 9, 10, 11, 12].map((grade) => ({
    value: grade,
    label: lang === 'KH' ? `ថ្នាក់ទី ${grade}` : `Grade ${grade}`,
  }));

  const genderOptions = [
    { value: 'M', label: lang === 'KH' ? 'ប្រុស' : 'Male' },
    { value: 'F', label: lang === 'KH' ? 'ស្រី' : 'Female' },
  ];

  const streamOptions = [
    { value: 'science', label: lang === 'KH' ? 'វិទ្យាសាស្ត្រ' : 'Science' },
    { value: 'social', label: lang === 'KH' ? 'សង្គម' : 'Social' },
  ];

  const statusOptions = [
    { value: 'active', label: lang === 'KH' ? 'សកម្ម' : 'Active' },
    { value: 'suspended', label: lang === 'KH' ? 'ផ្អាក' : 'Suspended' },
    { value: 'transferred', label: lang === 'KH' ? 'ផ្លាស់ចេញ' : 'Transferred' },
    { value: 'dropped', label: lang === 'KH' ? 'បោះបង់' : 'Dropped out' },
  ];

  const pageSizeOptions = [
    { value: 10, label: lang === 'KH' ? 'បង្ហាញ 10' : 'Show 10' },
    { value: 50, label: lang === 'KH' ? 'បង្ហាញ 50' : 'Show 50' },
    { value: 500, label: lang === 'KH' ? 'បង្ហាញ 500' : 'Show 500' },
    { value: 'all', label: lang === 'KH' ? 'បង្ហាញទាំងអស់' : 'Show All' },
  ];

  const viewTabClass = (active, activeColor) =>
    `flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-all duration-200 cursor-pointer ${
      active
        ? `bg-white dark:bg-slate-700 ${activeColor} shadow-sm border border-slate-200 dark:border-slate-600`
        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
    }`;

  return (
    <div className="bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
      {/* Search + Filters */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-blue-500 dark:text-blue-400 pointer-events-none" />
          <input
            type="text"
            placeholder={
              lang === 'KH' ? 'ស្វែងរកតាមឈ្មោះ, អត្តលេខ, ទូរស័ព្ទ...' : 'Search by name, ID, phone...'
            }
            value={searchTerm}
            onChange={handleFilterChange(setSearchTerm)}
            className="w-full pl-9 pr-9 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setCurrentPage?.(1);
              }}
              aria-label="Clear search"
              className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto">
          {setSelectedAcademicYear && (
            <FilterSelect
              value={selectedAcademicYear}
              onChange={handleFilterChange(setSelectedAcademicYear)}
              options={yearOptions}
              placeholder={lang === 'KH' ? 'គ្រប់ឆ្នាំសិក្សា' : 'All Years'}
              icon={CalendarDays}
              iconColor="text-indigo-500 dark:text-indigo-400"
              minWidth="min-w-[150px]"
            />
          )}

          <FilterSelect
            value={selectedClassroom}
            onChange={handleFilterChange(setSelectedClassroom)}
            options={classroomOptions}
            placeholder={lang === 'KH' ? 'គ្រប់ថ្នាក់' : 'All Classes'}
            icon={School}
            iconColor="text-amber-500 dark:text-amber-400"
            minWidth="min-w-[140px]"
          />

          <FilterSelect
            value={selectedGradeLevel}
            onChange={handleFilterChange(setSelectedGradeLevel)}
            options={gradeOptions}
            placeholder={lang === 'KH' ? 'គ្រប់កម្រិតថ្នាក់' : 'All Grades'}
            icon={GraduationCap}
            iconColor="text-violet-500 dark:text-violet-400"
            minWidth="min-w-[155px]"
          />

          <FilterSelect
            value={selectedGender}
            onChange={handleFilterChange(setSelectedGender)}
            options={genderOptions}
            placeholder={lang === 'KH' ? 'គ្រប់ភេទ' : 'All Genders'}
            icon={Users}
            iconColor="text-pink-500 dark:text-pink-400"
            minWidth="min-w-[135px]"
          />

          <FilterSelect
            value={selectedStream}
            onChange={handleFilterChange(setSelectedStream)}
            options={streamOptions}
            placeholder={lang === 'KH' ? 'គ្រប់ផ្នែក' : 'All Streams'}
            icon={BookOpen}
            iconColor="text-teal-500 dark:text-teal-400"
            minWidth="min-w-[140px]"
          />

          <FilterSelect
            value={selectedStatus}
            onChange={handleFilterChange(setSelectedStatus)}
            options={statusOptions}
            placeholder={lang === 'KH' ? 'គ្រប់ស្ថានភាព' : 'All Status'}
            icon={Activity}
            iconColor="text-emerald-500 dark:text-emerald-400"
            minWidth="min-w-[150px]"
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-[14px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              title={lang === 'KH' ? 'សម្អាតតម្រង' : 'Reset Filters'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'KH' ? 'សម្អាត' : 'Reset'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary + Page Size + View Mode */}
      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-[13px] text-slate-500 dark:text-slate-400 font-medium">
          <Users className="w-4 h-4 text-blue-500 dark:text-blue-400" />
          <span>
            {lang === 'KH'
              ? `បង្ហាញ ${students.length} នាក់ (ស្រី ${femaleCount} នាក់)`
              : `Showing ${students.length} student${students.length !== 1 ? 's' : ''} (${femaleCount} Female)`}
          </span>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{lang === 'KH' ? 'នាំចេញ Excel' : 'Export Excel'}</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
            <List className="w-4 h-4 text-indigo-500 dark:text-indigo-400 pointer-events-none" />
            <select
              value={itemsPerPage === Infinity ? 'all' : itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(e.target.value === 'all' ? Infinity : Number(e.target.value));
                setCurrentPage?.(1);
              }}
              className="text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-4"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/70 dark:border-slate-700/60">
            <button
              type="button"
              onClick={() => setViewMode?.('standard')}
              className={viewTabClass(viewMode === 'standard', 'text-blue-600 dark:text-blue-400')}
            >
              <Monitor className="w-4 h-4" />
              {lang === 'KH' ? 'ទិដ្ឋភាពទូទៅ' : 'Standard'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode?.('ministry')}
              className={viewTabClass(viewMode === 'ministry', 'text-emerald-600 dark:text-emerald-400')}
            >
              <FileSpreadsheet className="w-4 h-4" />
              {lang === 'KH' ? 'ទម្រង់ក្រសួង' : 'Ministry Sheet'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentFilters;
