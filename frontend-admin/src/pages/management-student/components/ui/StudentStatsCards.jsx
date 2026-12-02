import React from 'react';
import { Users, UserCheck, School } from 'lucide-react';

const StudentStatsCards = ({ lang, students, femaleCount, maleCount, classrooms }) => {
  const stats = [
    {
      label: lang === 'KH' ? 'សិស្សសរុប' : 'Total Students',
      value: students.length,
      icon: Users,
      bg: 'bg-blue-50 dark:bg-blue-500/10',
      text: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: lang === 'KH' ? 'សិស្សស្រី' : 'Female Students',
      value: femaleCount,
      icon: UserCheck,
      bg: 'bg-rose-50 dark:bg-rose-500/10',
      text: 'text-rose-600 dark:text-rose-400',
    },
    {
      label: lang === 'KH' ? 'សិស្សប្រុស' : 'Male Students',
      value: maleCount,
      icon: Users,
      bg: 'bg-indigo-50 dark:bg-indigo-500/10',
      text: 'text-indigo-600 dark:text-indigo-400',
    },
    {
      label: lang === 'KH' ? 'ថ្នាក់រៀនសរុប' : 'Total Classes',
      value: classrooms.length,
      icon: School,
      bg: 'bg-violet-50 dark:bg-violet-500/10',
      text: 'text-violet-600 dark:text-violet-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <div
            key={i}
            className="bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between transition-colors duration-200"
          >
            <div>
              <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
                {stat.label}
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {stat.value}
              </div>
            </div>
            <div
              className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.text} flex items-center justify-center shrink-0`}
            >
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StudentStatsCards;
