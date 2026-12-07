import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Filter,
  School,
  RotateCcw,
  ChevronDown,
  RefreshCw,
  GraduationCap,
  Clock,
} from 'lucide-react';

const selectWrapper =
  'flex items-center gap-1.5 px-3 py-2.5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm';

const DashboardHeader = ({
  academicYears,
  classrooms,
  gradeLevels,
  selectedYear,
  setSelectedYear,
  selectedTerm,
  setSelectedTerm,
  selectedClassroom,
  setSelectedClassroom,
  selectedGrade,
  setSelectedGrade,
  hasActiveFilter,
  onReset,
  onRefresh,
  refreshing,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      {/* Row 1: Title + Live Clock + Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400 shadow-sm border border-amber-100 dark:border-amber-500/20">
              <LayoutDashboard
                className="w-5 h-5 drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]"
                strokeWidth={2}
              />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
              ផ្ទាំងគ្រប់គ្រង
            </h1>
          </div>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
            សង្ខេបលទ្ធផលសិក្សា និងស្ថិតិទូទៅ · វិទ្យាល័យ ហ៊ុន សែន ស្នួល
          </p>
        </div>

        {/* Live Clock + Refresh */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-700 shadow-sm">
            <Clock className="w-4 h-4 text-indigo-500 dark:text-indigo-400 shrink-0" />
            <div className="text-right leading-tight">
              <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                ម៉ោងបច្ចុប្បន្ន
              </div>
              <div className="text-[13px] font-extrabold text-slate-800 dark:text-white tabular-nums">
                {now.toLocaleTimeString('km-KH')}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            title="ធ្វើបច្ចុប្បន្នភាពទិន្នន័យ"
            className="p-2.5 rounded-xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 shadow-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Row 2: Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Academic Year */}
        <div className={selectWrapper}>
          <Calendar className="w-4 h-4 text-blue-500 dark:text-blue-400 shrink-0" />
          <div className="relative flex items-center">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="text-[13.5px] font-medium bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-5"
            >
              <option value="" className="dark:bg-slate-800">គ្រប់ឆ្នាំសិក្សា</option>
              {academicYears.map((yr) => (
                <option key={yr.id} value={yr.id} className="dark:bg-slate-800">
                  {yr.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-0 pointer-events-none" />
          </div>
        </div>

        {/* Term */}
        <div className={selectWrapper}>
          <Filter className="w-4 h-4 text-violet-500 dark:text-violet-400 shrink-0" />
          <div className="relative flex items-center">
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="text-[13.5px] font-medium bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-5"
            >
              <option value="all" className="dark:bg-slate-800">ឆមាសទាំងអស់</option>
              <option value="1" className="dark:bg-slate-800">ឆមាសទី ១</option>
              <option value="2" className="dark:bg-slate-800">ឆមាសទី ២</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-0 pointer-events-none" />
          </div>
        </div>

        {/* Grade Level */}
        <div className={selectWrapper}>
          <GraduationCap className="w-4 h-4 text-fuchsia-500 dark:text-fuchsia-400 shrink-0" />
          <div className="relative flex items-center">
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="text-[13.5px] font-medium bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-5"
            >
              <option value="" className="dark:bg-slate-800">គ្រប់កម្រិត</option>
              {gradeLevels.map((g) => (
                <option key={g.value} value={g.value} className="dark:bg-slate-800">
                  {g.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-0 pointer-events-none" />
          </div>
        </div>

        {/* Classroom */}
        <div className={selectWrapper}>
          <School className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
          <div className="relative flex items-center">
            <select
              value={selectedClassroom}
              onChange={(e) => setSelectedClassroom(e.target.value)}
              className="text-[13.5px] font-medium bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-5"
            >
              <option value="" className="dark:bg-slate-800">គ្រប់ថ្នាក់ទាំងអស់</option>
              {classrooms.map((cls) => (
                <option key={cls.id} value={cls.id} className="dark:bg-slate-800">
                  ថ្នាក់ {cls.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-0 pointer-events-none" />
          </div>
        </div>

        {/* Reset */}
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onReset}
            className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20 rounded-xl text-[13.5px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>សម្អាត</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default DashboardHeader;