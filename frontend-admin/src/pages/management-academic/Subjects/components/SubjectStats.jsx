import React from 'react';
import { BookOpen, FlaskConical, GraduationCap, Globe } from 'lucide-react';

const SubjectStats = ({ subjects = [] }) => {
  const stats = [
    {
      label: 'មុខវិជ្ជាសរុប',
      value: subjects.length,
      icon: BookOpen,
      color: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
    },
    {
      label: 'មុខវិជ្ជាគ្រប់កម្រិត',
      value: subjects.filter((subject) => String(subject.grade_level) === 'all').length,
      icon: GraduationCap,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    },
    {
      label: 'វិទ្យាសាស្ត្រ',
      value: subjects.filter((subject) => subject.stream === 'science').length,
      icon: FlaskConical,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
    },
    {
      label: 'សង្គម',
      value: subjects.filter((subject) => subject.stream === 'social').length,
      icon: Globe,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map(({ label, value, icon: Icon, color }) => (
        <article
          key={label}
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-[#1e293b]"
        >
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{value}</p>
          </div>
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}>
            <Icon className="h-5 w-5" />
          </span>
        </article>
      ))}
    </div>
  );
};

export default SubjectStats;
