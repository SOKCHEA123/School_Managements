import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  UserPlus,
  Edit3,
  AlertCircle,
  ChevronDown,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { getStudentStreamOptions, getStreamForClassroom } from '../../management&student/shared/studentAcademic';

const DOCUMENT_FIELDS = [
  { key: 'birth_certificate', kh: 'សំបុត្រកំណើត', en: 'Birth Certificate' },
  { key: 'family_book', kh: 'សៀវភៅគ្រួសារ', en: 'Family Book' },
  { key: 'photo', kh: 'រូបថត 4x6', en: 'Photo 4x6' },
  { key: 'transcript', kh: 'សៀវភៅសិក្សា / ព្រឹត្តិបត្រ', en: 'Transcript' },
];

const FieldLabel = ({ required = false, htmlFor, children }) => (
  <label
    htmlFor={htmlFor}
    className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
  >
    {children}
    {required && <span className="text-rose-500 ml-1">*</span>}
  </label>
);

const inputClass =
  'w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[14px] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all';
const selectClass = `${inputClass} appearance-none pr-9 cursor-pointer`;

const generateStudentCode = () => `STU${Date.now().toString().slice(-5)}${Math.floor(10 + Math.random() * 89)}`;

const normalizeDocuments = (documents) => {
  const result = {};
  DOCUMENT_FIELDS.forEach((field) => {
    result[field.key] = Boolean(documents && documents[field.key]);
  });
  return result;
};

const buildInitialForm = (enrollment, classrooms) => {
  const firstClassroom = classrooms[0];
  const initialClassroom =
    classrooms.find((c) => String(c.id) === String(enrollment?.classroom_id)) || firstClassroom;
  return {
    student_id: enrollment?.student_id ? String(enrollment.student_id) : '',
    student_code: enrollment?.student_code || generateStudentCode(),
    student_name: enrollment?.student_name || '',
    student_name_en: enrollment?.student_name_en || '',
    gender:
      String(enrollment?.gender || '').toLowerCase().startsWith('f') ? 'F' : 'M',
    dob: enrollment?.dob ? String(enrollment.dob).split('T')[0] : '',
    classroom_id: enrollment?.classroom_id
      ? String(enrollment.classroom_id)
      : firstClassroom
        ? String(firstClassroom.id)
        : '',
    grade_level: enrollment?.grade_level
      ? String(enrollment.grade_level)
      : firstClassroom?.grade_level
        ? String(firstClassroom.grade_level)
        : '',
    stream: getStreamForClassroom(initialClassroom, enrollment?.stream),
    academic_year: enrollment?.academic_year || '2026-2027',
    enrollment_date: enrollment?.enrollment_date
      ? String(enrollment.enrollment_date).split('T')[0]
      : new Date().toISOString().slice(0, 10),
    parent_name: enrollment?.parent_name || '',
    parent_phone: enrollment?.parent_phone || '',
    address: enrollment?.address || '',
    previous_school: enrollment?.previous_school || '',
    status: enrollment?.status || 'pending',
    remark: enrollment?.remark || '',
    documents: normalizeDocuments(enrollment?.documents),
  };
};

const EnrollmentFormModal = ({
  isOpen,
  enrollment,
  students = [],
  classrooms = [],
  submitting = false,
  lang = 'KH',
  onClose,
  onSubmit,
}) => {
  const isKH = lang === 'KH';
  const isEditing = Boolean(enrollment);
  const [formData, setFormData] = useState(() => buildInitialForm(enrollment, classrooms));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setFormData(buildInitialForm(enrollment, classrooms));
    setError('');
  }, [isOpen, enrollment, classrooms]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  const selectedClassroom = useMemo(
    () => classrooms.find((c) => String(c.id) === String(formData.classroom_id)),
    [classrooms, formData.classroom_id]
  );

  const streamOptions = useMemo(
    () => getStudentStreamOptions(selectedClassroom),
    [selectedClassroom]
  );

  if (!isOpen) return null;

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleClassroomChange = (e) => {
    const classroomId = e.target.value;
    const classroom = classrooms.find((c) => String(c.id) === String(classroomId));
    setFormData((prev) => ({
      ...prev,
      classroom_id: classroomId,
      grade_level: classroom?.grade_level ? String(classroom.grade_level) : prev.grade_level,
      stream: getStreamForClassroom(classroom, prev.stream),
    }));
  };

  const handleStudentSelect = (e) => {
    const studentId = e.target.value;
    const student = students.find((s) => String(s.id) === String(studentId));
    if (!student) {
      setFormData((prev) => ({ ...prev, student_id: '' }));
      return;
    }
    const classroom = classrooms.find(
      (c) => String(c.id) === String(student.classroom_id || student.classroom?.id)
    );

    setFormData((prev) => ({
      ...prev,
      student_id: studentId,
      student_code: student.student_code || student.code || prev.student_code,
      student_name: student.full_name_km || student.name || prev.student_name,
      student_name_en: student.full_name_en || prev.student_name_en,
      gender: String(student.gender || '').toLowerCase().startsWith('f') ? 'F' : 'M',
      dob: student.dob ? String(student.dob).split('T')[0] : prev.dob,
      classroom_id: classroom ? String(classroom.id) : prev.classroom_id,
      grade_level: classroom?.grade_level ? String(classroom.grade_level) : prev.grade_level,
      stream: student.stream || getStreamForClassroom(classroom, prev.stream),
      parent_name: student.father_name || student.mother_name || prev.parent_name,
      parent_phone: student.parent_phone || prev.parent_phone,
      address: student.current_address || prev.address,
      previous_school: student.lower_secondary_type || prev.previous_school,
    }));
  };

  const toggleDocument = (key) =>
    setFormData((prev) => ({
      ...prev,
      documents: { ...prev.documents, [key]: !prev.documents[key] },
    }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.student_name.trim()) {
      setError(isKH ? 'សូមបញ្ចូលឈ្មោះសិស្ស' : 'Please enter the student name.');
      return;
    }
    setError('');
    onSubmit({
      ...formData,
      student_id: formData.student_id ? Number(formData.student_id) : null,
      classroom_id: formData.classroom_id ? Number(formData.classroom_id) : null,
      grade_level: formData.grade_level ? Number(formData.grade_level) : null,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="enrollment-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in"
    >
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden transition-all">
        <div className="shrink-0 flex justify-between items-center px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {isEditing ? (
              <Edit3 className="w-5 h-5 text-amber-500" />
            ) : (
              <UserPlus className="w-5 h-5 text-emerald-500" />
            )}
            <div>
              <h3
                id="enrollment-form-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                {isEditing
                  ? isKH
                    ? 'កែប្រែការចុះឈ្មោះចូលរៀន'
                    : 'Edit Enrollment'
                  : isKH
                    ? 'ចុះឈ្មោះចូលរៀនថ្មី'
                    : 'New Enrollment'}
              </h3>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                {isKH
                  ? 'បំពេញព័ត៌មានសិស្ស អាណាព្យាបាល និងឯកសារចុះឈ្មោះ'
                  : 'Fill in student, guardian, and enrollment document details.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="បិទផ្ទាំង"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-5">
          {error && (
            <div className="mb-4 p-3.5 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/25 rounded-xl text-[13px] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span className="font-medium leading-relaxed">{error}</span>
            </div>
          )}

          <form id="enrollment-form" onSubmit={handleSubmit} className="space-y-5 text-[14px]">
            {/* Link existing student */}
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40">
              <FieldLabel htmlFor="enrollment-student-select">
                {isKH ? 'ភ្ជាប់ជាមួយសិស្សដែលមានស្រាប់ (ស្រេចចិត្ត)' : 'Link to Existing Student (optional)'}
              </FieldLabel>
              <div className="relative">
                <select
                  id="enrollment-student-select"
                  value={formData.student_id}
                  onChange={handleStudentSelect}
                  className={selectClass}
                >
                  <option value="">
                    {isKH ? '-- សិស្សថ្មី (មិនទាន់មានក្នុងប្រព័ន្ធ) --' : '-- New student (not in system) --'}
                  </option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {`${s.student_code ? `${s.student_code} - ` : ''}${s.full_name_km || s.name || ''}${
                        s.classroom?.name ? ` (${s.classroom.name})` : ''
                      }`}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel required htmlFor="enrollment-code">
                  {isKH ? 'អត្តលេខសិស្ស' : 'Student Code'}
                </FieldLabel>
                <input
                  id="enrollment-code"
                  type="text"
                  required
                  value={formData.student_code}
                  onChange={handleChange('student_code')}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <FieldLabel htmlFor="enrollment-date">
                  {isKH ? 'កាលបរិច្ឆេទចុះឈ្មោះ' : 'Enrollment Date'}
                </FieldLabel>
                <input
                  id="enrollment-date"
                  type="date"
                  value={formData.enrollment_date}
                  onChange={handleChange('enrollment_date')}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <FieldLabel required htmlFor="enrollment-name-km">
                {isKH ? 'ឈ្មោះខ្មែរ' : 'Khmer Name'}
              </FieldLabel>
              <input
                id="enrollment-name-km"
                type="text"
                required
                placeholder="ឧ. សុខ ដារ៉ា"
                value={formData.student_name}
                onChange={handleChange('student_name')}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="enrollment-name-en">{isKH ? 'ឈ្មោះឡាតាំង' : 'Latin Name'}</FieldLabel>
                <input
                  id="enrollment-name-en"
                  type="text"
                  placeholder="ឧ. Sok Dara"
                  value={formData.student_name_en}
                  onChange={handleChange('student_name_en')}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel required htmlFor="enrollment-gender">{isKH ? 'ភេទ' : 'Gender'}</FieldLabel>
                <div className="relative">
                  <select
                    id="enrollment-gender"
                    value={formData.gender}
                    onChange={handleChange('gender')}
                    className={selectClass}
                  >
                    <option value="M">{isKH ? 'ប្រុស' : 'Male'}</option>
                    <option value="F">{isKH ? 'ស្រី' : 'Female'}</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="enrollment-dob">
                  {isKH ? 'ថ្ងៃខែឆ្នាំកំណើត' : 'Date of Birth'}
                </FieldLabel>
                <input
                  id="enrollment-dob"
                  type="date"
                  value={formData.dob}
                  onChange={handleChange('dob')}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="enrollment-academic-year">
                  {isKH ? 'ឆ្នាំសិក្សា' : 'Academic Year'}
                </FieldLabel>
                <input
                  id="enrollment-academic-year"
                  type="text"
                  placeholder="2026-2027"
                  value={formData.academic_year}
                  onChange={handleChange('academic_year')}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <FieldLabel required htmlFor="enrollment-classroom">
                  {isKH ? 'ថ្នាក់រៀន' : 'Classroom'}
                </FieldLabel>
                <div className="relative">
                  <select
                    id="enrollment-classroom"
                    value={formData.classroom_id}
                    onChange={handleClassroomChange}
                    className={selectClass}
                  >
                    <option value="">-- {isKH ? 'ជ្រើសរើស' : 'Select'} --</option>
                    {classrooms.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
              <div>
                <FieldLabel htmlFor="enrollment-grade">{isKH ? 'កម្រិតថ្នាក់' : 'Grade'}</FieldLabel>
                <input
                  id="enrollment-grade"
                  type="number"
                  min="1"
                  max="12"
                  value={formData.grade_level}
                  onChange={handleChange('grade_level')}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="enrollment-stream">{isKH ? 'ផ្នែកសិក្សា' : 'Stream'}</FieldLabel>
                <div className="relative">
                  <select
                    id="enrollment-stream"
                    value={formData.stream}
                    onChange={handleChange('stream')}
                    className={selectClass}
                  >
                    {streamOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="enrollment-parent-name">
                  {isKH ? 'ឈ្មោះអាណាព្យាបាល' : 'Guardian Name'}
                </FieldLabel>
                <input
                  id="enrollment-parent-name"
                  type="text"
                  placeholder="ឧ. ព្រិន ព្រាល"
                  value={formData.parent_name}
                  onChange={handleChange('parent_name')}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="enrollment-parent-phone">
                  {isKH ? 'ទូរស័ព្ទអាណាព្យាបាល' : 'Guardian Phone'}
                </FieldLabel>
                <input
                  id="enrollment-parent-phone"
                  type="text"
                  placeholder="012 345 678"
                  value={formData.parent_phone}
                  onChange={handleChange('parent_phone')}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="enrollment-address">{isKH ? 'អាសយដ្ឋាន' : 'Address'}</FieldLabel>
                <input
                  id="enrollment-address"
                  type="text"
                  placeholder="ឧ. ភូមិស្នួល ស្រុកស្នួល"
                  value={formData.address}
                  onChange={handleChange('address')}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="enrollment-previous-school">
                  {isKH ? 'សាលាចាស់ / បឋមភូមិ' : 'Previous School'}
                </FieldLabel>
                <input
                  id="enrollment-previous-school"
                  type="text"
                  placeholder="ឧ. អនុ.វត្តថ្មី"
                  value={formData.previous_school}
                  onChange={handleChange('previous_school')}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="enrollment-status">{isKH ? 'ស្ថានភាព' : 'Status'}</FieldLabel>
              <div className="relative">
                <select
                  id="enrollment-status"
                  value={formData.status}
                  onChange={handleChange('status')}
                  className={selectClass}
                >
                  <option value="pending">{isKH ? 'រង់ចាំ' : 'Pending'}</option>
                  <option value="approved">{isKH ? 'បានអនុម័ត' : 'Approved'}</option>
                  <option value="rejected">{isKH ? 'បដិសេធ' : 'Rejected'}</option>
                  <option value="cancelled">{isKH ? 'បោះបង់' : 'Cancelled'}</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <span className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-teal-500" />
                {isKH ? 'ឯកសារចុះឈ្មោះ' : 'Enrollment Documents'}
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {DOCUMENT_FIELDS.map((field) => {
                  const active = Boolean(formData.documents[field.key]);
                  return (
                    <button
                      key={field.key}
                      type="button"
                      onClick={() => toggleDocument(field.key)}
                      aria-pressed={active}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-[13px] font-medium text-left transition-all cursor-pointer active:scale-[0.98] ${
                        active
                          ? 'bg-teal-50 dark:bg-teal-500/10 border-teal-300 dark:border-teal-500/30 text-teal-700 dark:text-teal-400'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-teal-500' : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                      <span className="truncate">{isKH ? field.kh : field.en}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="enrollment-remark">{isKH ? 'ចំណាំបន្ថែម' : 'Remark'}</FieldLabel>
              <textarea
                id="enrollment-remark"
                rows={2}
                placeholder={isKH ? 'ឧ. ផ្ទេរចូលពីសាលា...' : 'e.g. Transferred in from...'}
                value={formData.remark}
                onChange={handleChange('remark')}
                className={`${inputClass} resize-none`}
              />
            </div>
          </form>
        </div>

        <div className="shrink-0 flex justify-end gap-3 px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            {isKH ? 'បោះបង់' : 'Cancel'}
          </button>
          <button
            type="submit"
            form="enrollment-form"
            disabled={submitting}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting
              ? isKH
                ? 'កំពុងរក្សាទុក...'
                : 'Saving...'
              : isKH
                ? 'រក្សាទុក'
                : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};

export { DOCUMENT_FIELDS };
export default EnrollmentFormModal;
