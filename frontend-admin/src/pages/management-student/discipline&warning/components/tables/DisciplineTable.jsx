import React from 'react';
import { CalendarDays, Trash2, UserRound } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';

const DisciplineTable = ({ disciplines = [], loading, onDeleteClick }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-primary-400 text-white">
            <tr>
              <th className="whitespace-nowrap px-5 py-4 font-semibold">សិស្ស</th>
              <th className="whitespace-nowrap px-5 py-4 font-semibold">ថ្នាក់</th>
              <th className="whitespace-nowrap px-5 py-4 font-semibold">បទល្មើស</th>
              <th className="whitespace-nowrap px-5 py-4 font-semibold">កម្រិត</th>
              <th className="whitespace-nowrap px-5 py-4 font-semibold">កាលបរិច្ឆេទ</th>
              <th className="whitespace-nowrap px-5 py-4 font-semibold">ស្ថានភាព</th>
              <th className="whitespace-nowrap px-5 py-4 text-right font-semibold">សកម្មភាព</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
            {loading ? (
              <tr>
                <td colSpan="7" className="px-5 py-8 text-center text-slate-500">កំពុងផ្ទុក...</td>
              </tr>
            ) : disciplines.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-5 py-8 text-center text-slate-500">
                  មិនមានកំណត់ត្រាវិន័យទេ
                </td>
              </tr>
            ) : (
              disciplines.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                      <UserRound className="h-4 w-4 text-blue-500" />
                      {item.student_name || 'មិនមានឈ្មោះ'}
                    </span>
                  </td>
                  <td className="px-5 py-3">{item.classroom || item.class || '-'}</td>
                  <td className="max-w-sm whitespace-normal px-5 py-3">{item.infraction || '-'}</td>
                  <td className="px-5 py-3">{item.severity || 'ស្រាល'}</td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4 text-slate-400" />
                      {item.date || '-'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteClick(item)}
                      aria-label={`លុបកំណត់ត្រារបស់ ${item.student_name || 'សិស្ស'}`}
                      className="rounded-lg p-2 text-rose-500 transition hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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

export default DisciplineTable;