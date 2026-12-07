// Timetables/components/ui/TimetableSummaryCards.jsx
import React from 'react';
import { Clock, CalendarDays, BookOpen, School } from 'lucide-react';

const TimetableSummaryCards = ({
  summary = { totalSlots: 0, activeDays: 0, subjectCount: 0, roomCount: 0 },
}) => {
  const items = [
    {
      label: 'ម៉ោងបង្រៀន',
      value: summary.totalSlots,
      Icon: Clock,
      iconClass: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
    },
    {
      label: 'ថ្ងៃមានម៉ោង',
      value: summary.activeDays,
      Icon: CalendarDays,
      iconClass: 'bg-rose-50 text-rose-500 dark:bg-rose-500/10 dark:text-rose-400',
    },
    {
      label: 'មុខវិជ្ជា',
      value: summary.subjectCount,
      Icon: BookOpen,
      iconClass: 'bg-indigo-50 text-indigo-500 dark:bg-indigo-500/10 dark:text-indigo-400',
    },
    {
      label: 'បន្ទប់រៀន',
      value: summary.roomCount,
      Icon: School,
      iconClass: 'bg-purple-50 text-purple-500 dark:bg-purple-500/10 dark:text-purple-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map(({ label, value, Icon, iconClass }) => (
        <div
          key={label}
          className="min-w-0 bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm px-5 py-4 flex items-center justify-between gap-3.5"
        >
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 truncate">
              {label}
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
              {value}
            </p>
          </div>
          <span
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${iconClass}`}
          >
            <Icon className="w-6 h-6" strokeWidth={2} />
          </span>
        </div>
      ))}
    </div>
  );
};

export default TimetableSummaryCards;