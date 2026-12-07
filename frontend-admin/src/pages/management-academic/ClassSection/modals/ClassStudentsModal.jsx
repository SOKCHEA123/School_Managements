import React, { useState } from 'react';
import { UserPlus, Users, X } from 'lucide-react';
import { getCapacity, getStudentCount } from '../shared/constants';

const ClassStudentsModal = ({ isOpen, onClose, classData, onUpdateStudents }) => {
  const [studentName, setStudentName] = useState('');

  if (!isOpen || !classData) return null;

  const students = Array.isArray(classData.students) ? classData.students : [];
  const count = getStudentCount(classData);
  const capacity = getCapacity(classData);

  const handleAddStudent = (event) => {
    event.preventDefault();
    const trimmed = studentName.trim();
    if (!trimmed) return;

    const updatedStudents = [
      ...students,
      { id: `stu-${Date.now()}`, name: trimmed },
    ];
    onUpdateStudents?.(classData.id, updatedStudents);
    setStudentName('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#1e293b]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="rounded-xl bg-violet-50 p-2 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                គ្រប់គ្រងសិស្ស — {classData.name || 'ថ្នាក់រៀន'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ចំនួនសិស្ស៖ {count} / {capacity} នាក់
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="បិទ"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {onUpdateStudents && (
          <form onSubmit={handleAddStudent} className="mt-4 flex gap-2">
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="បញ្ចូលឈ្មោះសិស្ស..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              <UserPlus className="h-4 w-4" />
              បន្ថែម
            </button>
          </form>
        )}

        <div className="mt-4 max-h-60 overflow-y-auto rounded-xl border border-slate-100 dark:border-slate-800">
          {students.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              មិនទាន់មានបញ្ជីសិស្សក្នុងថ្នាក់នេះនៅឡើយទេ។
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
              {students.map((student, index) => (
                <li
                  key={student.id || index}
                  className="flex items-center justify-between px-4 py-2.5 text-slate-700 dark:text-slate-200"
                >
                  <span>
                    {index + 1}. {student.name || student}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            បិទ
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClassStudentsModal;