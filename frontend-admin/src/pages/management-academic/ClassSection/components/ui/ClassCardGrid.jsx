import React from 'react';
import { DoorOpen, GraduationCap, Users } from 'lucide-react';
import { getCapacity, getStudentCount } from '../../shared/constants';

const ClassCardGrid = ({ classes, onEdit, onDelete, onManageStudents }) => {
  return (
    <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
      {classes.map((classItem) => (
        <article
          key={classItem.id}
          className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {classItem.code || '—'}
              </p>
              <h3 className="mt-1 truncate font-bold text-slate-900 dark:text-white">
                {classItem.name || '—'}
              </h3>
            </div>
            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              {classItem.gradeLevel || '—'}
            </span>
          </div>

          <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <p className="flex items-center gap-2">
              <DoorOpen className="h-4 w-4 text-slate-400" />
              {classItem.classroom || 'មិនទាន់កំណត់បន្ទប់'}
            </p>
            <p className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-slate-400" />
              {classItem.homeroomTeacher || 'មិនទាន់កំណត់គ្រូ'}
            </p>
            <p className="flex items-center gap-2">
              <Users className="h-4 w-4 text-slate-400" />
              {getStudentCount(classItem)} / {getCapacity(classItem)} នាក់
            </p>
          </div>

          <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
            <button
              type="button"
              onClick={() => onManageStudents(classItem)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-violet-600 hover:bg-violet-50 dark:text-violet-400 dark:hover:bg-violet-500/10"
            >
              គ្រប់គ្រងសិស្ស
            </button>
            <button
              type="button"
              onClick={() => onEdit(classItem)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10"
            >
              កែប្រែ
            </button>
            <button
              type="button"
              onClick={() => onDelete(classItem)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              លុប
            </button>
          </div>
        </article>
      ))}
    </div>
  );
};

export default ClassCardGrid;