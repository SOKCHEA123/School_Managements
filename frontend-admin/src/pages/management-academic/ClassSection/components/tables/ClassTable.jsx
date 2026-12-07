import React from 'react';
import { Pencil, Trash2, Users } from 'lucide-react';
import { getCapacity, getStudentCount } from '../../shared/constants';

const ClassTable = ({ classes, onEdit, onDelete, onManageStudents }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
          <tr>
            <th className="px-4 py-3.5">កូដថ្នាក់</th>
            <th className="px-4 py-3.5">ឈ្មោះថ្នាក់ / ក្រុម</th>
            <th className="px-4 py-3.5">កម្រិតថ្នាក់</th>
            <th className="px-4 py-3.5">ឆ្នាំសិក្សា</th>
            <th className="px-4 py-3.5">បន្ទប់រៀន</th>
            <th className="px-4 py-3.5">គ្រូប្រចាំថ្នាក់</th>
            <th className="px-4 py-3.5">វេនសិក្សា</th>
            <th className="px-4 py-3.5">សិស្ស</th>
            <th className="px-4 py-3.5 text-right">សកម្មភាព</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {classes.map((classItem) => {
            const count = getStudentCount(classItem);
            const capacity = getCapacity(classItem);
            const isFull = count >= capacity;

            return (
              <tr
                key={classItem.id}
                className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <td className="px-4 py-3.5 font-medium text-slate-700 dark:text-slate-200">
                  {classItem.code || '—'}
                </td>
                <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                  {classItem.name || '—'}
                </td>
                <td className="px-4 py-3.5">
                  <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                    {classItem.gradeLevel || '—'}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                  {classItem.academicYear || '—'}
                </td>
                <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                  {classItem.classroom || '—'}
                </td>
                <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                  {classItem.homeroomTeacher || '—'}
                </td>
                <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                  {classItem.shift || '—'}
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                      isFull
                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                    }`}
                  >
                    {count} / {capacity}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onManageStudents(classItem)}
                      title="គ្រប់គ្រងសិស្ស"
                      className="rounded-lg p-2 text-violet-600 transition hover:bg-violet-50 dark:text-violet-400 dark:hover:bg-violet-500/10"
                    >
                      <Users className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(classItem)}
                      title="កែប្រែ"
                      className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(classItem)}
                      title="លុប"
                      className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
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

export default ClassTable;