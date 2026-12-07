import React from 'react';
import { X } from 'lucide-react';

// បន្ថែម students និង classrooms ចូលក្នុង props
const CreateDisciplineModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  form, 
  setForm, 
  students = [], 
  classrooms = [],
  studentsLoading = false,
  studentsError = '',
  saving = false,
}) => {
  if (!isOpen) return null;

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleStudentChange = (e) => {
    const studentId = e.target.value;
    const selectedStudent = students.find((student) => String(student.id) === studentId);
    const classroomId = selectedStudent?.classroom_id || selectedStudent?.classroom?.id;
    const classroom =
      classrooms.find((item) => String(item.id) === String(classroomId)) ||
      selectedStudent?.classroom;
    const classroomName =
      typeof classroom === 'string'
        ? classroom
        : classroom?.name || selectedStudent?.classroom_name || '';

    setForm((current) => ({
      ...current,
      student_id: studentId,
      student_name:
        selectedStudent?.full_name_km ||
        selectedStudent?.student_name ||
        selectedStudent?.name ||
        selectedStudent?.full_name_en ||
        '',
      classroom: classroomName,
    }));
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/60 p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#1e293b]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">កត់ត្រាវិន័យថ្មី</h2>
          <button type="button" onClick={onClose} aria-label="បិទ" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* ប្តូរពី Input ទៅជា Select សម្រាប់ឈ្មោះសិស្ស */}
          <label className="space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            ឈ្មោះសិស្ស
            <select
              required 
              value={form.student_id || ''}
              onChange={handleStudentChange}
              disabled={studentsLoading || students.length === 0}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="">
                {studentsLoading ? 'កំពុងផ្ទុកបញ្ជីសិស្ស...' : '-- សូមជ្រើសរើសសិស្ស --'}
              </option>
              {students.map((student) => {
                const studentName =
                  student.full_name_km ||
                  student.student_name ||
                  student.name ||
                  student.full_name_en;
                return student.id && studentName ? (
                  <option key={student.id} value={String(student.id)}>{studentName}</option>
                ) : null;
              })}
            </select>
          </label>

          {/* ប្តូរពី Input ទៅជា Select សម្រាប់ថ្នាក់ */}
          <label className="space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            ថ្នាក់
            <select 
              value={form.classroom}
              onChange={(event) => updateForm('classroom', event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="">-- សូមជ្រើសរើសថ្នាក់ --</option>
              {classrooms.map((classroom) => (
                <option key={classroom.id || classroom.name} value={classroom.name || classroom.classroom}>
                  {classroom.name || classroom.classroom}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            កម្រិត
            <select value={form.severity} onChange={(event) => updateForm('severity', event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              <option value="ស្រាល">ស្រាល</option>
              <option value="មធ្យម">មធ្យម</option>
              <option value="ធ្ងន់">ធ្ងន់</option>
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            កាលបរិច្ឆេទ
            <input type="date" required value={form.date} onChange={(event) => updateForm('date', event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </label>
          <label className="space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            ស្ថានភាព
            <select value={form.status} onChange={(event) => updateForm('status', event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              <option value="warned">បានព្រមាន</option>
              <option value="resolved">បានដោះស្រាយ</option>
              <option value="suspended">ផ្អាក</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
          មូលហេតុ / បទល្មើស
          <textarea required rows="3" value={form.infraction} onChange={(event) => updateForm('infraction', event.target.value)} className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
        </label>

        {studentsError && (
          <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
            {studentsError}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">
            បោះបង់
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateDisciplineModal;