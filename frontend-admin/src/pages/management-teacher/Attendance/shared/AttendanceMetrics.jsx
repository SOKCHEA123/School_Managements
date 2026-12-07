// shared/AttendanceMetrics.jsx
import React from 'react';
import { CheckCircle2, Clock, FileText, XCircle } from 'lucide-react';

const AttendanceMetrics = ({ records }) => {
  const metrics = [
    { label: 'មកទាន់ពេល', status: 'present', icon: CheckCircle2, color: 'emerald' },
    { label: 'មកយឺត', status: 'late', icon: Clock, color: 'blue' },
    { label: 'សុំច្បាប់', status: 'permission', icon: FileText, color: 'amber' },
    { label: 'អវត្តមាន', status: 'absent', icon: XCircle, color: 'rose' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {metrics.map((m) => {
        const Icon = m.icon;
        const count = records.filter((t) => t.status === m.status).length;
        return (
          <div key={m.status} className="bg-white dark:bg-[#1e293b] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{m.label}</span>
              <Icon className={`w-4 h-4 text-${m.color}-500`} />
            </div>
            <div className={`text-2xl font-black text-${m.color}-600 dark:text-${m.color}-400`}>
              {count} <span className="text-sm font-medium text-slate-400">នាក់</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AttendanceMetrics;