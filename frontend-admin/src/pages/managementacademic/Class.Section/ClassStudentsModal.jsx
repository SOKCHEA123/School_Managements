import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Users, Search, UserPlus, UserMinus } from 'lucide-react';

const AVAILABLE_STUDENTS = [
  { id: 'STU-001', name: 'សុខ ចាន់ឌី (Sok Chandy)', gender: 'ស្រី' },
  { id: 'STU-002', name: 'ហេង វិសាល (Heng Visal)', gender: 'ប្រុស' },
  { id: 'STU-003', name: 'តេង សុវណ្ណ (Teng Sovann)', gender: 'ប្រុស' },
  { id: 'STU-004', name: 'ម៉ៅ សុខជា (Mao Sokchea)', gender: 'ប្រុស' },
  { id: 'STU-005', name: 'សេង វុទ្ធី (Seng Vuthy)', gender: 'ប្រុស' },
  { id: 'STU-006', name: 'កែវ ពិសិដ្ឋ (Keo Piseth)', gender: 'ស្រី' },
];

const ClassStudentsModal = ({
  isOpen,
  onClose,
  classItem,
  onUpdateStudents,
}) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');

  const enrolledStudents = classItem?.students || [];

  const enrolledIds = useMemo(
    () => new Set(enrolledStudents.map((s) => s.id)),
    [enrolledStudents]
  );

  const filteredAvailable = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AVAILABLE_STUDENTS.filter((student) => {
      if (enrolledIds.has(student.id)) return false;
      if (!q) return true;
      return (
        student.name.toLowerCase().includes(q) ||
        student.id.toLowerCase().includes(q)
      );
    });
  }, [query, enrolledIds]);

  if (!isOpen || !classItem) return null;

  const handleAddStudent = (student) => {
    onUpdateStudents(classItem.id, [...enrolledStudents, student]);
  };

  const handleRemoveStudent = (studentId) => {
    onUpdateStudents(
      classItem.id,
      enrolledStudents.filter((s) => s.id !== studentId)
    );
  };

  return (
    <div
      // ប្តូរពណ៌ Overlay ពី slate-900 ទៅជាពណ៌ស្រាលជាងមុន ដើម្បីកុំឱ្យខ្មៅពេក
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-500/20 p-4 backdrop-blur-sm font-khmer"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-gradient-to-r from-white via-white to-blue-50/60 px-5 py-4">
          <div className="flex items-start gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100">
              <Users className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-slate-800">
                {classItem.name} ({classItem.code})
              </h3>
              <p className="text-xs text-slate-500">
                {t('academic.classes.enrolled_count', 'សិស្សក្នុងថ្នាក់')}:{' '}
                <span className="font-semibold text-blue-600 tabular-nums">
                  {enrolledStudents.length} / {classItem.capacity ?? 45}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 text-[13px] md:grid-cols-2">
          {/* Enrolled Students */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {t('academic.classes.students_in_class', 'សិស្សដែលបានចុះឈ្មោះ')} ({enrolledStudents.length})
              </h4>
            </div>

            <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {enrolledStudents.length > 0 ? (
                enrolledStudents.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm transition-colors hover:border-blue-200"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-800">
                        {student.name}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {student.id} • {student.gender}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveStudent(student.id)}
                      className="ml-2 rounded-lg p-1.5 text-rose-500 transition-colors duration-150 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-300/50 cursor-pointer"
                      title={t('academic.classes.remove_student', 'ដកចេញពីថ្នាក់')}
                    >
                      <UserMinus className="h-4 w-4" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="py-10 text-center text-xs text-slate-400">
                  {t('academic.classes.no_students_yet', 'មិនទាន់មានសិស្សក្នុងថ្នាក់នេះទេ។')}
                </p>
              )}
            </div>
          </div>

          {/* Available Students to Add */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              {t('academic.classes.add_student_to_class', 'បន្ថែមសិស្សចូលថ្នាក់')}
            </h4>

            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('academic.classes.search_student', 'ស្វែងរកឈ្មោះ ឬអត្តលេខ...')}
                className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 transition-colors duration-150 hover:border-slate-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {filteredAvailable.length > 0 ? (
                filteredAvailable.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm transition-colors hover:border-blue-200"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-800">
                        {student.name}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {student.id} • {student.gender}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddStudent(student)}
                      className="ml-2 inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600 ring-1 ring-inset ring-blue-100 transition-colors duration-150 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-400/40 cursor-pointer"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      {t('common.add', 'បន្ថែម')}
                    </button>
                  </div>
                ))
              ) : (
                <p className="py-8 text-center text-xs text-slate-400">
                  {t('academic.classes.no_available_students', 'គ្មានសិស្សដែលអាចបន្ថែមបន្ថែមទៀតទេ។')}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:ring-offset-2 cursor-pointer"
          >
            {t('common.done', 'រួចរាល់')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClassStudentsModal;