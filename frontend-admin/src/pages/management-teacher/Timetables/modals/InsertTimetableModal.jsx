// Timetables/modals/InsertTimetableModal.jsx
import React, { useState, useEffect } from 'react';
import {
  X,
  Clock,
  Calendar,
  BookOpen,
  DoorOpen,
  PlusCircle,
  UserCheck,
  ChevronDown,
  Layers,
} from 'lucide-react';

const DAYS_OF_WEEK = [
  { value: 'monday', label: 'ថ្ងៃចន្ទ' },
  { value: 'tuesday', label: 'ថ្ងៃអង្គារ' },
  { value: 'wednesday', label: 'ថ្ងៃពុធ' },
  { value: 'thursday', label: 'ថ្ងៃព្រហស្បតិ៍' },
  { value: 'friday', label: 'ថ្ងៃសុក្រ' },
  { value: 'saturday', label: 'ថ្ងៃសៅរ៍' },
];

const INITIAL_FORM = {
  teacher_id: '',
  classroom_id: '',
  day_of_week: 'monday',
  start_time: '07:00',
  end_time: '07:45',
  period: '',
  subject_id: '',
  room_number: '',
};

const InsertTimetableModal = ({
  isOpen,
  onClose,
  onSubmit,
  teachers = [],
  classrooms = [],
  subjects = [],
  loadingOptions = false,
  optionsError = '',
  teacherId = '',
  defaultDay = 'monday',
  defaultPeriod = '',
  submitting = false,
}) => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    const initialTeacherId =
      teacherId || (teachers.length > 0 ? String(teachers[0].id) : '');

    setFormData({
      teacher_id: initialTeacherId,
      classroom_id: '',
      day_of_week: defaultDay || 'monday',
      start_time: '07:00',
      end_time: '07:45',
      period: defaultPeriod || '',
      subject_id: '',
      room_number: '',
    });
    setError('');
  }, [isOpen, teacherId, teachers, defaultDay, defaultPeriod]);

  useEffect(() => {
    if (!isOpen) return;

    setFormData((prev) => ({
      ...prev,
      classroom_id:
        prev.classroom_id ||
        (classrooms[0]?.id ? String(classrooms[0].id) : ''),
      subject_id:
        prev.subject_id || (subjects[0]?.id ? String(subjects[0].id) : ''),
    }));
  }, [isOpen, classrooms, subjects]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.teacher_id) {
      setError('សូមជ្រើសរើសឈ្មោះគ្រូបង្រៀនជាមុនសិន!');
      return;
    }
    if (!formData.classroom_id) {
      setError('សូមជ្រើសរើសថ្នាក់រៀនជាមុនសិន!');
      return;
    }
    if (!formData.subject_id) {
      setError('សូមជ្រើសរើសមុខវិជ្ជាជាមុនសិន!');
      return;
    }
    if (!formData.start_time || !formData.end_time) {
      setError('សូមបញ្ចូលម៉ោងចាប់ផ្តើម និងម៉ោងបញ្ចប់!');
      return;
    }
    if (formData.start_time >= formData.end_time) {
      setError('ម៉ោងបញ្ចប់ត្រូវតែធំជាងម៉ោងចាប់ផ្តើម!');
      return;
    }
    try {
      await onSubmit({
        teacher_id: Number(formData.teacher_id),
        classroom_id: Number(formData.classroom_id),
        subject_id: Number(formData.subject_id),
        day_of_week: formData.day_of_week,
        start_time: formData.start_time,
        end_time: formData.end_time,
        period: formData.period.trim() || null,
        room_number: formData.room_number.trim() || null,
      });
    } catch (submitError) {
      const validationMessage = Object.values(
        submitError?.response?.data?.errors || {}
      )
        .flat()
        .find((message) => typeof message === 'string');

      setError(
        validationMessage ||
          submitError?.response?.data?.message ||
          'បរាជ័យក្នុងការរក្សាទុកកាលវិភាគ'
      );
    }
  };

  const inputClass =
    'w-full min-h-11 py-2 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition';

  const selectClass =
    'w-full min-h-11 py-2 pl-3.5 pr-9 rounded-xl text-sm focus:outline-none focus:ring-2 appearance-none cursor-pointer transition';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose?.();
      }}
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-50/80 dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shadow-emerald-600/25 shrink-0">
              <PlusCircle className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                បន្ថែមម៉ោងបង្រៀន
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                កំណត់ថ្ងៃ ពេលវេលា មុខវិជ្ជា និងបន្ទប់រៀន
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="បិទផ្ទាំង"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs font-semibold text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}
          {optionsError && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs font-semibold text-rose-600 dark:text-rose-300">
              {optionsError}
            </div>
          )}
          {!loadingOptions &&
            !optionsError &&
            (classrooms.length === 0 || subjects.length === 0) && (
              <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-xs font-semibold text-amber-700 dark:text-amber-300">
                សូមបង្កើតថ្នាក់រៀន និងមុខវិជ្ជាជាមុនសិន ទើបអាចរក្សាទុកកាលវិភាគបាន។
              </div>
            )}

          {/* ១. ជ្រើសរើសគ្រូបង្រៀន */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>គ្រូបង្រៀន</span>
                <span className="text-rose-500">*</span>
              </span>
            </label>
            <div className="relative">
              <select
                name="teacher_id"
                value={formData.teacher_id}
                onChange={handleChange}
                required
                className={`${selectClass} bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800/80 font-semibold text-slate-900 dark:text-white focus:border-blue-500 focus:ring-blue-500/20`}
              >
                <option value="">-- ជ្រើសរើសឈ្មោះគ្រូ --</option>
                {teachers.map((t) => {
                  const label = t.full_name_km || t.name || 'គ្មានឈ្មោះ';
                  const sub =
                    t.subject || t.department
                      ? ` (${t.subject || t.department})`
                      : '';
                  return (
                    <option key={t.id} value={t.id}>
                      {label}
                      {sub}
                    </option>
                  );
                })}
              </select>
              <ChevronDown className="w-4 h-4 text-blue-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* ២. ថ្ងៃបង្រៀន និង ម៉ោងទី */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  <span>ថ្ងៃបង្រៀន</span>
                  <span className="text-rose-500">*</span>
                </span>
              </label>
              <div className="relative">
                <select
                  name="day_of_week"
                  value={formData.day_of_week}
                  onChange={handleChange}
                  className={`${selectClass} bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 font-medium text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-500 focus:ring-indigo-500/15`}
                >
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-purple-500" />
                  <span>ម៉ោងទី (ស្រេចចិត្ត)</span>
                </span>
              </label>
              <input
                type="text"
                name="period"
                value={formData.period}
                onChange={handleChange}
                placeholder="ឧ. ម៉ោងទី ១"
                className={inputClass}
              />
            </div>
          </div>

          {/* ៣. ម៉ោងចាប់ផ្តើម - ម៉ោងបញ្ចប់ */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>ម៉ោងចាប់ផ្តើម</span>
                  <span className="text-rose-500">*</span>
                </span>
              </label>
              <input
                type="time"
                name="start_time"
                value={formData.start_time}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-rose-500" />
                  <span>ម៉ោងបញ្ចប់</span>
                  <span className="text-rose-500">*</span>
                </span>
              </label>
              <input
                type="time"
                name="end_time"
                value={formData.end_time}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
          </div>

          {/* ៤. ថ្នាក់ និងមុខវិជ្ជា */}
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                ថ្នាក់រៀន <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  name="classroom_id"
                  value={formData.classroom_id}
                  onChange={handleChange}
                  required
                  disabled={loadingOptions || classrooms.length === 0}
                  className={`${selectClass} bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 font-medium text-slate-900 dark:text-white focus:border-blue-500 focus:ring-blue-500/15 disabled:opacity-60`}
                >
                  <option value="">
                    {loadingOptions ? 'កំពុងទាញយកថ្នាក់...' : '-- ជ្រើសរើសថ្នាក់ --'}
                  </option>
                  {classrooms.map((classroom) => (
                    <option key={classroom.id} value={classroom.id}>
                      {classroom.name || `ថ្នាក់ ${classroom.grade_level}`}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                  <span>មុខវិជ្ជា</span>
                  <span className="text-rose-500">*</span>
                </span>
              </label>
              <div className="relative">
                <select
                  name="subject_id"
                  value={formData.subject_id}
                  onChange={handleChange}
                  required
                  disabled={loadingOptions || subjects.length === 0}
                  className={`${selectClass} bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 font-medium text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-indigo-500/15 disabled:opacity-60`}
                >
                  <option value="">
                    {loadingOptions ? 'កំពុងទាញយកមុខវិជ្ជា...' : '-- ជ្រើសរើសមុខវិជ្ជា --'}
                  </option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* ៥. បន្ទប់រៀន */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              <span className="inline-flex items-center gap-1.5">
                <DoorOpen className="w-3.5 h-3.5 text-amber-500" />
                <span>បន្ទប់</span>
              </span>
            </label>
            <input
              type="text"
              name="room_number"
              value={formData.room_number}
              onChange={handleChange}
              placeholder="ឧ. បន្ទប់ ១០២"
              className={inputClass}
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3.5 border-t border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition disabled:opacity-50"
            >
              បោះបង់
            </button>
            <button
              type="submit"
              disabled={
                submitting ||
                loadingOptions ||
                classrooms.length === 0 ||
                subjects.length === 0
              }
              className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-emerald-600/25 transition"
            >
              {submitting ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកម៉ោង'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InsertTimetableModal;