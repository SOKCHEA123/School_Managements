import React, { useState, useMemo } from 'react';
import { Search, Award, Users, CheckCircle, X, GraduationCap } from 'lucide-react';

// វចនានុក្រមភាសា
const TRANSLATIONS = {
  KH: {
    badge: 'តម្លាភាព និងលទ្ធផលសិក្សា',
    title: 'លទ្ធផលសិក្សាសិស្សានុសិស្ស ថ្នាក់ទី៧ ដល់ ទី១២',
    subtitle: 'របាយការណ៍ និងលទ្ធផលប្រឡងប្រចាំឆមាស និងប្រចាំឆ្នាំរបស់សិស្សានុសិស្សគ្រប់កម្រិតថ្នាក់។',
    searchPlaceholder: 'ស្វែងរកតាមឈ្មោះ ឬអត្តលេខសិស្ស...',
    allLevels: 'គ្រប់ថ្នាក់ទាំងអស់',
    resultCount: (count) => `បង្ហាញ ${count} នាក់`,
    resetFilter: 'សម្អាតតម្រង',
    tableHeaders: ['អត្តលេខ', 'ឈ្មោះសិស្ស', 'កម្រិតថ្នាក់', 'និទ្ទេសសរុប', 'មធ្យមភាគពិន្ទុ', 'ស្ថានភាព'],
    stats: [
      { label: 'សិស្សជាប់និទ្ទេស A', value: '៤៥ នាក់', icon: Award, isPrimary: true },
      { label: 'អត្រាជាប់សរុប', value: '៩៨.៥%', icon: CheckCircle, isPrimary: false },
      { label: 'សិស្សានុសិស្សសរុប', value: '១,២៥០ នាក់', icon: Users, isPrimary: true },
    ],
    statusPass: 'ជាប់',
    statusHonors: 'និទ្ទេសល្អប្រសើរ',
    scoreUnit: 'ពិន្ទុ',
    emptyTitle: 'រកមិនឃើញទិន្នន័យសិស្សទេ',
    emptyDesc: 'សូមសាកល្បងស្វែងរកពាក្យគន្លឹះផ្សេង ឬជ្រើសរើសកម្រិតថ្នាក់ផ្សេង។',
  },
  EN: {
    badge: 'Transparency & Academic Outcomes',
    title: 'Academic Results (Grade 7 – Grade 12)',
    subtitle: 'Student performance reports, semester, and annual exam outcomes across all grade levels.',
    searchPlaceholder: 'Search by student name or ID...',
    allLevels: 'All Grades',
    resultCount: (count) => `Showing ${count} ${count === 1 ? 'student' : 'students'}`,
    resetFilter: 'Reset filters',
    tableHeaders: ['Student ID', 'Full Name', 'Grade Level', 'Overall Grade', 'Average Score', 'Status'],
    stats: [
      { label: 'Grade A Students', value: '45 Students', icon: Award, isPrimary: true },
      { label: 'Overall Pass Rate', value: '98.5%', icon: CheckCircle, isPrimary: false },
      { label: 'Total Students', value: '1,250 Students', icon: Users, isPrimary: true },
    ],
    statusPass: 'Pass',
    statusHonors: 'Honors',
    scoreUnit: 'pts',
    emptyTitle: 'No matching student records found',
    emptyDesc: 'Try adjusting your search query or switching to another grade filter.',
  },
};

// ទិន្នន័យគំរូសិស្សពីថ្នាក់ទី ៧ ដល់ ១២
const STUDENTS_DATA = [
  { id: 'HS-701', name: 'សុខ ចាន់ឌី (Sok Chandy)', level: 'ថ្នាក់ទី៧', grade: 'A', avg: '91.0', honors: true },
  { id: 'HS-801', name: 'ហេង វិសាល (Heng Visal)', level: 'ថ្នាក់ទី៨', grade: 'B+', avg: '84.5', honors: false },
  { id: 'HS-901', name: 'តេង សុវណ្ណ (Teng Sovann)', level: 'ថ្នាក់ទី៩', grade: 'A', avg: '93.2', honors: true },
  { id: 'HS-101', name: 'ម៉ៅ សុខជា (Mao Sokchea)', level: 'ថ្នាក់ទី១០', grade: 'A', avg: '92.5', honors: true },
  { id: 'HS-111', name: 'សេង វុទ្ធី (Seng Vuthy)', level: 'ថ្នាក់ទី១១', grade: 'B', avg: '79.0', honors: false },
  { id: 'HS-121', name: 'កែវ ពិសិដ្ឋ (Keo Piseth)', level: 'ថ្នាក់ទី១២', grade: 'A-', avg: '88.4', honors: true },
];

const GRADE_LEVELS = [
  { id: 'all', khLabel: 'គ្រប់ថ្នាក់ទាំងអស់', enLabel: 'All Grades' },
  { id: 'ថ្នាក់ទី៧', khLabel: 'ថ្នាក់ទី ៧', enLabel: 'Grade 7' },
  { id: 'ថ្នាក់ទី៨', khLabel: 'ថ្នាក់ទី ៨', enLabel: 'Grade 8' },
  { id: 'ថ្នាក់ទី៩', khLabel: 'ថ្នាក់ទី ៩', enLabel: 'Grade 9' },
  { id: 'ថ្នាក់ទី១០', khLabel: 'ថ្នាក់ទី ១០', enLabel: 'Grade 10' },
  { id: 'ថ្នាក់ទី១១', khLabel: 'ថ្នាក់ទី ១១', enLabel: 'Grade 11' },
  { id: 'ថ្នាក់ទី១២', khLabel: 'ថ្នាក់ទី ១២', enLabel: 'Grade 12' },
];

const Results = ({ lang = 'KH' }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGradeLevel, setSelectedGradeLevel] = useState('all');

  const isKhmer = lang === 'KH';
  const t = TRANSLATIONS[isKhmer ? 'KH' : 'EN'];

  const filteredResults = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return STUDENTS_DATA.filter((student) => {
      const matchesSearch =
        !query ||
        student.name.toLowerCase().includes(query) ||
        student.id.toLowerCase().includes(query);
      const matchesLevel = selectedGradeLevel === 'all' || student.level === selectedGradeLevel;
      return matchesSearch && matchesLevel;
    });
  }, [searchTerm, selectedGradeLevel]);

  const hasActiveFilter = searchTerm.trim() !== '' || selectedGradeLevel !== 'all';

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedGradeLevel('all');
  };

  return (
    <section className="py-20 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/60 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 transition-colors duration-300 font-khmer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <header className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 text-xs font-semibold tracking-wider text-primary bg-primary/10 rounded-full border border-primary/20 shadow-2xs">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{t.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4">
            {t.title}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg leading-relaxed">
            {t.subtitle}
          </p>
        </header>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {t.stats.map((stat) => {
            const IconComponent = stat.icon;
            return (
              <div
                key={stat.label}
                className="group p-6 rounded-3xl bg-white dark:bg-gray-900/90 border border-gray-200/70 dark:border-gray-800 hover:border-primary/40 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-5"
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    stat.isPrimary
                      ? 'bg-primary/10 text-primary ring-1 ring-primary/20'
                      : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/20'
                  }`}
                >
                  <IconComponent className="w-7 h-7" />
                </div>
                <div className="min-w-0">
                  <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                    {stat.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white/80 dark:bg-gray-900/70 backdrop-blur-md p-4 sm:p-5 rounded-3xl border border-gray-200/70 dark:border-gray-800 shadow-sm mb-6">
          <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
            {/* Search Input */}
            <div className="relative w-full lg:w-80 shrink-0">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label={t.searchPlaceholder}
                className="w-full pl-10 pr-10 py-2.5 rounded-2xl border border-gray-200 dark:border-gray-700/80 bg-gray-50/70 dark:bg-gray-800/80 text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white dark:focus:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-primary hover:bg-primary/10 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Grade Level Filter Pills */}
            <div
              role="tablist"
              aria-label="Grade level filters"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 no-scrollbar"
            >
              {GRADE_LEVELS.map((lvl) => {
                const isActive = selectedGradeLevel === lvl.id;
                const label = isKhmer ? lvl.khLabel : lvl.enLabel;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedGradeLevel(lvl.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? 'bg-primary text-white shadow-sm shadow-primary/25'
                        : 'bg-gray-100/80 dark:bg-gray-800/80 text-gray-600 dark:text-gray-300 hover:bg-primary/10 hover:text-primary'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Result Summary & Reset */}
          <div className="flex items-center justify-between pt-3.5 mt-3.5 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
            <span>{t.resultCount(filteredResults.length)}</span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="font-semibold text-primary hover:underline cursor-pointer"
              >
                {t.resetFilter}
              </button>
            )}
          </div>
        </div>

        {/* Results Table */}
        <div className="overflow-hidden rounded-3xl border border-gray-200/80 dark:border-gray-800 shadow-lg shadow-slate-200/40 dark:shadow-none bg-white dark:bg-gray-900/90">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-primary/5 dark:bg-primary/10 text-gray-700 dark:text-gray-200 text-xs font-bold uppercase tracking-wider border-b border-primary/15">
                  {t.tableHeaders.map((header) => (
                    <th key={header} className="py-4 px-5 whitespace-nowrap">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800/80 text-sm">
                {filteredResults.length > 0 ? (
                  filteredResults.map((student) => {
                    const statusLabel = student.honors ? t.statusHonors : t.statusPass;
                    return (
                      <tr
                        key={student.id}
                        className="hover:bg-primary/5 transition-colors"
                      >
                        <td className="py-4 px-5 font-mono text-xs sm:text-sm font-semibold text-primary whitespace-nowrap">
                          {student.id}
                        </td>
                        <td className="py-4 px-5 font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                          {student.name}
                        </td>
                        <td className="py-4 px-5 whitespace-nowrap">
                          <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                            {student.level}
                          </span>
                        </td>
                        <td className="py-4 px-5 whitespace-nowrap">
                          <span className="inline-flex items-center justify-center min-w-9 h-7 px-2 rounded-lg text-xs font-extrabold bg-primary/10 text-primary ring-1 ring-primary/20">
                            {student.grade}
                          </span>
                        </td>
                        <td className="py-4 px-5 font-bold text-gray-800 dark:text-gray-200 tabular-nums whitespace-nowrap">
                          {student.avg}{' '}
                          <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                            {t.scoreUnit}
                          </span>
                        </td>
                        <td className="py-4 px-5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                              student.honors
                                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-500/25'
                                : 'bg-primary/10 text-primary ring-1 ring-primary/25'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                student.honors ? 'bg-emerald-500' : 'bg-primary'
                              }`}
                            />
                            {statusLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-16 px-6">
                      <div className="max-w-sm mx-auto">
                        <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
                          <Search className="w-5 h-5" />
                        </div>
                        <p className="font-semibold text-gray-800 dark:text-gray-200 mb-1">
                          {t.emptyTitle}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                          {t.emptyDesc}
                        </p>
                        {hasActiveFilter && (
                          <button
                            type="button"
                            onClick={handleResetFilters}
                            className="px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary/90 transition-colors cursor-pointer"
                          >
                            {t.resetFilter}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Results;