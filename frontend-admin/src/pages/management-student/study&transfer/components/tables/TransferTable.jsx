import React from 'react';
import { School, Calendar, Trash2 } from 'lucide-react';

const TransferTable = ({ loading, rows, onDeleteClick }) => {
  return (
    <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
          <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-5 py-4 text-left">អត្តលេខ</th>
              <th className="px-5 py-4 text-left">ឈ្មោះសិស្ស</th>
              <th className="px-5 py-4 text-center">ប្រភេទ</th>
              <th className="px-5 py-4 text-left">សាលារៀនប្រភព / គោលដៅ</th>
              <th className="px-5 py-4 text-center">ថ្នាក់រៀន</th>
              <th className="px-5 py-4 text-center">កាលបរិច្ឆេទ</th>
              <th className="px-5 py-4 text-right">សកម្មភាព</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
            {loading ? (
              <tr>
                <td colSpan="7" className="px-5 py-8 text-center text-slate-400">
                  កំពុងទាញយកទិន្នន័យ...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-5 py-8 text-center text-slate-400">
                  មិនមានទិន្នន័យផ្ទេរការសិក្សាពី API ទេ
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                >
                  <td className="px-5 py-3 font-mono text-[13px] font-semibold text-blue-600 dark:text-blue-400 text-left">
                    {row.code}
                  </td>

                  <td className="px-5 py-3 text-left">
                    <div className="font-bold text-slate-800 dark:text-white">
                      {row.student_name}
                    </div>
                  </td>

                  <td className="px-5 py-3 text-center">
                    <span
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                        row.type === 'transfer_in'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                          : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                      }`}
                    >
                      {row.type === 'transfer_in' ? 'ផ្ទេរចូល' : 'ផ្ទេរចេញ'}
                    </span>
                  </td>

                  <td className="px-5 py-3 text-left">
                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                      <School className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate max-w-[250px]">{row.school}</span>
                    </div>
                  </td>

                  <td className="px-5 py-3 text-center">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {row.classroom}
                    </span>
                  </td>

                  <td className="px-5 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5 font-mono text-[13px] text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                      {row.date}
                    </div>
                  </td>

                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end opacity-60 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onDeleteClick(row)}
                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors"
                        title="លុប"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransferTable;