import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Users,
  Pencil,
  Trash2,
  DoorOpen,
  Calendar,
  Layers,
  GraduationCap,
} from 'lucide-react';

const ClassTable = ({
  classes = [],
  onEdit,
  onDelete,
  onManageStudents,
}) => {
  const { t } = useTranslation();

  if (classes.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center font-khmer shadow-sm">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-500 ring-1 ring-inset ring-blue-100">
          <Layers className="h-6 w-6" />
        </div>
        <p className="text-sm font-semibold text-slate-800">
          {t('academic.classes.empty_title', 'មិនទាន់មានទិន្នន័យថ្នាក់រៀន')}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {t(
            'academic.classes.empty_desc',
            'សូមចុចប៊ូតុង «បន្ថែមថ្នាក់រៀន» ដើម្បីបង្កើតក្រុមថ្នាក់ថ្មី។'
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm font-khmer">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[12px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3.5 whitespace-nowrap">
                {t('academic.classes.code', 'កូដថ្នាក់')}
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                {t('academic.classes.name', 'ឈ្មោះថ្នាក់ / ក្រុម')}
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                {t('academic.classes.grade_level', 'កម្រិតថ្នាក់')}
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                {t('academic.classes.academic_year', 'ឆ្នាំសិក្សា')}
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                {t('academic.classes.classroom', 'បន្ទប់រៀន')}
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                {t('academic.classes.homeroom_teacher', 'គ្រូប្រចាំថ្នាក់')}
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                {t('academic.classes.students_count', 'ចំនួនសិស្ស')}
              </th>
              <th className="px-4 py-3.5 text-right whitespace-nowrap">
                {t('common.actions', 'សកម្មភាព')}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-[13px] text-slate-700">
            {classes.map((item) => {
              const studentCount = Array.isArray(item.students)
                ? item.students.length
                : item.studentCount ?? 0;
              const maxCapacity = item.capacity ?? 45;
              const isFull = studentCount >= maxCapacity;

              return (
                <tr
                  key={item.id}
                  className="transition-colors duration-150 hover:bg-slate-50/80"
                >
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-blue-600 whitespace-nowrap">
                    {item.code}
                  </td>

                  <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span>{item.name}</span>
                      {item.shift && (
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600 ring-1 ring-inset ring-blue-100">
                          {item.shift}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      <Layers className="h-3.5 w-3.5 text-blue-500" />
                      {item.gradeLevel}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                      {item.academicYear}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <DoorOpen className="h-3.5 w-3.5 text-emerald-500" />
                      {item.classroom || '-'}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <GraduationCap className="h-3.5 w-3.5 text-amber-500" />
                      {item.homeroomTeacher || '-'}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onManageStudents(item)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-blue-400/30 cursor-pointer ${
                        isFull
                          ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200 hover:bg-amber-100'
                          : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 hover:bg-emerald-100'
                      }`}
                      title={t('academic.classes.manage_students', 'គ្រប់គ្រងសិស្សក្នុងថ្នាក់')}
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span className="tabular-nums">
                        {studentCount} / {maxCapacity}
                      </span>
                    </button>
                  </td>

                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onManageStudents(item)}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400/30 cursor-pointer"
                        title={t('academic.classes.students_list', 'បញ្ជីសិស្ស')}
                      >
                        <Users className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors duration-150 hover:bg-blue-50 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400/30 cursor-pointer"
                        title={t('common.edit', 'កែសម្រួល')}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors duration-150 hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-300/40 cursor-pointer"
                        title={t('common.delete', 'លុប')}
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
    </div>
  );
};

export default ClassTable;