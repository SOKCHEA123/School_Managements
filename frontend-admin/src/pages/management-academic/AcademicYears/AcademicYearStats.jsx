import React from 'react';
import { GraduationCap, CheckCircle2, Clock3, Archive } from 'lucide-react';
import { isCurrentYear, getYearStatus } from './academicYearHelpers';

const AcademicYearStats = ({ years, today }) => {
  const stats = [
    {
      label: 'ឆ្នាំសិក្សាសរុប',
      value: years.length,
      icon: GraduationCap,
      bg: 'bg-violet-50 dark:bg-violet-500/10',
      text: 'text-violet-600 dark:text-violet-400',
    },
    {
      label: 'កំពុងដំណើរការ',
      value: years.filter(isCurrentYear).length,
      icon: CheckCircle2,
      bg: 'bg-emerald-50 dark:bg-emerald-500/10',
      text: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'មិនទាន់ចាប់ផ្តើម',
      value: years.filter((year) => getYearStatus(year, today) === 'upcoming').length,
      icon: Clock3,
      bg: 'bg-blue-50 dark:bg-blue-500/10',
      text: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: 'បានបញ្ចប់',
      value: years.filter((year) => getYearStatus(year, today) === 'completed').length,
      icon: Archive,
      bg: 'bg-amber-50 dark:bg-amber-500/10',
      text: 'text-amber-600 dark:text-amber-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map(({ label, value, icon: Icon, bg, text }) => (
        <article
          key={label}
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-[#1e293b]"
        >
          <div>
            <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400">{label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{value}</p>
          </div>
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${bg} ${text}`}>
            <Icon className="h-5 w-5" />
          </div>
        </article>
      ))}
    </div>
  );
};

export default AcademicYearStats;