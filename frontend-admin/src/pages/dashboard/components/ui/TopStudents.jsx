import React from 'react';
import { Trophy } from 'lucide-react';
import { cardClass, rankBadgeStyles } from '../../utils/chartPalette';

const TopStudents = ({ topStudents = [] }) => {
  return (
    <div className={`${cardClass} p-5 lg:col-span-3 flex flex-col`}>
      <div className="flex items-center gap-2 mb-3">
        <span className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-500 border border-amber-100 dark:border-amber-500/20">
          <Trophy className="w-4 h-4" />
        </span>
        <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
          សិស្សពូកែប្រចាំសាលា
        </h3>
      </div>
      <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800/60">
        {topStudents.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            មិនទាន់មានទិន្នន័យពិន្ទុសិស្សនៅឡើយ
          </div>
        ) : (
          topStudents.map((stu, idx) => (
            <div
              key={stu.student_id || idx}
              className="py-2.5 flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                    rankBadgeStyles[idx] || rankBadgeStyles[3]
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-slate-800 dark:text-slate-100 truncate">
                    {stu.name}
                  </div>
                  {stu.student_code && (
                    <div className="text-[11px] font-mono font-semibold text-blue-600 dark:text-blue-400 truncate">
                      {stu.student_code}
                    </div>
                  )}
                </div>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[12px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 tabular-nums shrink-0">
                {stu.average}%
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TopStudents;
