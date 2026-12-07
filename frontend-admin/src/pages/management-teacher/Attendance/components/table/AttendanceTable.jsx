// components/AttendanceTable.jsx
import React from 'react';
import { User, BookOpen, Clock, CheckCircle2, FileText, XCircle, Trash2 } from 'lucide-react';
import { getStatusConfig } from '../../utils/attendanceHelpers';

const AttendanceTable = ({ loading, records, onDeleteClick }) => {
  if (loading) {
    return <div className="text-center py-10 text-slate-500">កំពុងទាញយកទិន្នន័យ...</div>;
  }

  if (records.length === 0) {
    return <div className="text-center py-10 text-slate-500">មិនមានទិន្នន័យវត្តមានទេ</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
        <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
          <tr>
            <th className="px-5 py-4 text-left">ឈ្មោះគ្រូបង្រៀន</th>
            <th className="px-5 py-4 text-left">មុខវិជ្ជាឯកទេស</th>
            <th className="px-5 py-4 text-center">វេនបង្រៀន</th>
            <th className="px-5 py-4 text-center">ម៉ោងមកដល់</th>
            <th className="px-5 py-4 text-center">ស្ថានភាព</th>
            <th className="px-5 py-4 text-right">សកម្មភាព</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
          {records.map((t, idx) => {
            const statusConf = getStatusConfig(t.status);
            return (
              <tr key={t.id || idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                <td className="px-5 py-3 text-left">
                  <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-500 shrink-0" />
                    {t.name}
                  </div>
                </td>
                <td className="px-5 py-3 text-left">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                    {t.subject || 'ទូទៅ'}
                  </span>
                </td>
                <td className="px-5 py-3 text-center">
                  <span className={`inline-flex px-2.5 py-1 rounded-md text-[12px] font-medium ${
                    t.shift === 'ព្រឹក' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400'
                  }`}>
                    {t.shift || 'ព្រឹក'}
                  </span>
                </td>
                <td className="px-5 py-3 text-center">
                  <div className="flex items-center justify-center gap-1.5 font-mono text-[13px] text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    {t.time || '07:00 AM'}
                  </div>
                </td>
                <td className="px-5 py-3 text-center">
                  <span className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium border bg-${statusConf.color}-50 text-${statusConf.color}-700 border-${statusConf.color}-200 dark:bg-${statusConf.color}-500/10 dark:text-${statusConf.color}-400 dark:border-${statusConf.color}-500/20`}>
                    {/* Note: For dynamic tailwind classes to work properly, you might need to use full class names in the helper config instead of interpolation */}
                    {statusConf.label}
                  </span>
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="flex items-center justify-end opacity-60 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onDeleteClick(t)}
                      className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
                      title="លុប"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AttendanceTable;