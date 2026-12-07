import React from 'react';
import { UserCheck, UserX, FileCheck, Users } from 'lucide-react';
import { cardClass } from '../../utils/chartPalette';

const AttendanceWidget = ({ attendance, loading }) => {
  const { present = 0, absent = 0, permission = 0, total = 0 } = attendance || {};
  const presentRate = total > 0 ? ((present / total) * 100).toFixed(1) : 0;

  const items = [
    { label: 'មានវត្តមាន', value: present, color: 'emerald', icon: UserCheck },
    { label: 'អវត្តមាន', value: absent, color: 'rose', icon: UserX },
    { label: 'ច្បាប់', value: permission, color: 'amber', icon: FileCheck },
  ];

  return (
    <div className={`${cardClass} p-5`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[15px] font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-500" />
          វត្តមានថ្ងៃនេះ
        </h3>
        <span className="text-[11px] font-semibold text-slate-400">
          {new Date().toLocaleDateString('km-KH')}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-[12px] mb-1.5">
          <span className="text-slate-500 dark:text-slate-400">អត្រាវត្តមាន</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {loading ? '—' : `${presentRate}%`}
          </span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-500"
            style={{ width: `${presentRate}%` }}
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-2">
        {items.map(({ label, value, color, icon: Icon }) => (
          <div
            key={label}
            className={`rounded-xl p-2.5 text-center border bg-${color}-50 dark:bg-${color}-500/10 border-${color}-100 dark:border-${color}-500/20`}
          >
            <Icon className={`w-3.5 h-3.5 mx-auto text-${color}-600 dark:text-${color}-400`} />
            <div className={`text-[15px] font-bold mt-1 tabular-nums text-${color}-700 dark:text-${color}-300`}>
              {loading ? '—' : value}
            </div>
            <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
              {label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendanceWidget;