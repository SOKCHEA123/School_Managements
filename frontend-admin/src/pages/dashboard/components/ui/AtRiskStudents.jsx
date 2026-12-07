import React from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import { cardClass } from '../../utils/chartPalette';

const AtRiskStudents = ({ students = [], loading }) => {
  return (
    <div className={`${cardClass} p-5 border-l-4 border-rose-500`}>
      <div className="flex items-center gap-2 mb-3">
        <span className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-500 border border-rose-100 dark:border-rose-500/20">
          <AlertTriangle className="w-4 h-4" />
        </span>
        <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">
          សិស្សត្រូវការយកចិត្តទុកដាក់
        </h3>
        <span className="ml-auto text-[11px] font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20">
          {students.length}
        </span>
      </div>

      {loading ? (
        <div className="space-y-2 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-slate-200 dark:bg-slate-700 rounded-lg" />
          ))}
        </div>
      ) : students.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">
          គ្មានសិស្សហានិភ័យទេ 🎉
        </div>
      ) : (
        <ul className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {students.slice(0, 8).map((stu) => (
            <li
              key={stu.student_id}
              className="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-bold text-slate-800 dark:text-slate-100 truncate">
                  {stu.name}
                </div>
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  ថ្នាក់ {stu.classroom} · មធ្យមភាគ {stu.average}%
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20 tabular-nums shrink-0">
                {stu.average}%
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AtRiskStudents;