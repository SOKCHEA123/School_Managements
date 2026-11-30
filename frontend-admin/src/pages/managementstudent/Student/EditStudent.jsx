import React, { useState, useEffect } from 'react';
import {
  X,
  Edit3,
  AlertCircle,
  KeyRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Users,
  GraduationCap,
  Phone,
  ChevronDown,
} from 'lucide-react';
import API from '../../../services/api';
import { getStudentStreamOptions, getStreamForClassroom } from './studentAcademic';

const fallbackClassrooms = [
  { id: 1, name: '12A' },
  { id: 2, name: '12B' },
  { id: 3, name: '11A' },
  { id: 4, name: '11B' },
  { id: 5, name: '10A' },
  { id: 6, name: '10B' },
];

const getPhotoUrl = (photo) => {
  if (!photo) return '';
  if (photo.startsWith('http://') || photo.startsWith('https://') || photo.startsWith('/')) return photo;
  return `/storage/${photo}`;
};

const buildInitialFormData = (student, activeClassrooms) => ({
  student_code: student?.student_code || '',
  order_number: student?.order_number ?? '',
  full_name_km: student?.full_name_km || '',
  full_name_en: student?.full_name_en || '',
  gender: student?.gender || 'M',
  dob: student?.dob
    ? student.dob.includes('T')
      ? student.dob.split('T')[0]
      : student.dob
    : '',
  classroom_id: student?.classroom_id || activeClassrooms[0]?.id || 1,
  stream: getStreamForClassroom(
    activeClassrooms.find((item) => String(item.id) === String(student?.classroom_id)) || activeClassrooms[0],
    student?.stream
  ),
  father_name: student?.father_name || '',
  father_occupation: student?.father_occupation || 'កសិករ',
  mother_name: student?.mother_name || '',
  mother_occupation: student?.mother_occupation || 'កសិករ',
  current_address: student?.current_address || 'ស្នួល',
  lower_secondary_type: student?.lower_secondary_type || 'អនុ.វត្តថ្មី',
  room_number: student?.room_number || '1',
  desk_number: student?.desk_number || '',
  remarks: student?.remarks || '',
  parent_phone: student?.parent_phone || '',
  status: student?.status || 'active',
  email: student?.user?.email || student?.email || '',
  password: '',
});

const EditStudent = ({ student, classrooms, onClose, onSuccess }) => {
  const activeClassrooms =
    classrooms && classrooms.length > 0 ? classrooms : fallbackClassrooms;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [formData, setFormData] = useState(() =>
    buildInitialFormData(student, activeClassrooms)
  );

  useEffect(() => {
    setFormData(buildInitialFormData(student, activeClassrooms));
    setPhotoFile(null);
    setPhotoPreview(getPhotoUrl(student?.photo || student?.avatar || student?.profile_image || student?.image || student?.photo_url || student?.user?.avatar));
    setError('');
    setShowPassword(false);
  }, [student, classrooms]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, loading]);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleClassroomChange = (e) => {
    const classroomId = e.target.value;
    const classroom = activeClassrooms.find((item) => String(item.id) === String(classroomId));
    setFormData((prev) => ({
      ...prev,
      classroom_id: classroomId,
      stream: getStreamForClassroom(classroom, prev.stream),
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([key, value]) => payload.append(key, value ?? ''));
      payload.append('_method', 'PUT');
      if (photoFile) payload.append('photo', photoFile);
      await API.post(`/admin/students/${student.id}`, payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onSuccess('បានកែប្រែទិន្នន័យសិស្សដោយជោគជ័យ!');
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || 'បរាជ័យក្នុងការកែប្រែទិន្នន័យសិស្ស'
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-xl text-[14px] text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 dark:focus:border-blue-400 transition-all';
  const selectClass = `${inputClass} appearance-none pr-9 cursor-pointer`;
  const labelClass =
    'block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5';
  const sectionCardClass =
    'p-4 sm:p-5 bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-4';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-student-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/65 backdrop-blur-sm font-khmer animate-fade-in"
    >
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-200/90 dark:border-slate-800 max-h-[92vh] flex flex-col overflow-hidden transition-all">
        {/* Header */}
        <div className="shrink-0 bg-white/95 dark:bg-[#1e293b]/95 backdrop-blur-md flex items-center justify-between px-5 py-4 sm:px-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/25">
              <Edit3 className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <div>
              <h2
                id="edit-student-title"
                className="text-lg font-bold text-slate-900 dark:text-white leading-snug"
              >
                កែប្រែព័ត៌មានសិស្ស
              </h2>
              <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                អត្តលេខ៖{' '}
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                  {student.student_code}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="បិទផ្ទាំង"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scrollbar space-y-5">
          {error && (
            <div className="p-3.5 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/25 rounded-xl text-[13px] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
              <span className="font-medium leading-relaxed">{error}</span>
            </div>
          )}

          <form id="edit-student-form" onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
              <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                {photoPreview ? <img src={photoPreview} alt="Student preview" className="w-full h-full object-cover" /> : <Users className="w-7 h-7" />}
              </div>
              <div className="min-w-0">
                <label htmlFor="edit-student-photo" className={labelClass}>រូបថតសិស្ស</label>
                <input id="edit-student-photo" type="file" accept="image/*" onChange={handlePhotoChange} className="block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-700 hover:file:bg-blue-100" />
                <p className="mt-1 text-xs text-slate-500">JPEG, PNG ឬ WebP (អតិបរមា 5 MB)</p>
              </div>
            </div>
            {/* 1. ព័ត៌មានមូលដ្ឋាន និងការសិក្សា */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[13px] font-bold text-blue-600 dark:text-blue-400">
                <GraduationCap className="w-4 h-4" />
                <span>ព័ត៌មានមូលដ្ឋាន និងការសិក្សា</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>លេខរៀង (ល.រ)</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="ឧ. 1"
                    value={formData.order_number}
                    onChange={handleChange('order_number')}
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    អត្តលេខសិស្ស <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.student_code}
                    onChange={handleChange('student_code')}
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    ភេទ <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={formData.gender}
                      onChange={handleChange('gender')}
                      className={selectClass}
                    >
                      <option value="M">ប្រុស (Male / ប)</option>
                      <option value="F">ស្រី (Female / ស)</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    ឈ្មោះខ្មែរ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ឧ. សុខ ដារ៉ា"
                    value={formData.full_name_km}
                    onChange={handleChange('full_name_km')}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>ឈ្មោះឡាតាំង</label>
                  <input
                    type="text"
                    placeholder="ឧ. Sok Dara"
                    value={formData.full_name_en}
                    onChange={handleChange('full_name_en')}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>
                    ថ្នាក់រៀន <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      required
                      value={formData.classroom_id}
                      onChange={handleClassroomChange}
                      className={selectClass}
                    >
                      <option value="">-- ជ្រើសរើសថ្នាក់ --</option>
                      {activeClassrooms.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>ផ្នែកសិក្សា</label>
                  <div className="relative">
                    <select
                      value={formData.stream}
                      onChange={handleChange('stream')}
                      className={selectClass}
                    >
                      {getStudentStreamOptions(activeClassrooms.find((item) => String(item.id) === String(formData.classroom_id))).map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>ថ្ងៃខែឆ្នាំកំណើត</label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={handleChange('dob')}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>ស្ថានភាព</label>
                  <div className="relative">
                    <select
                      value={formData.status}
                      onChange={handleChange('status')}
                      className={selectClass}
                    >
                      <option value="active">សកម្ម (Active)</option>
                      <option value="suspended">ផ្អាក (Suspended)</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>ទូរស័ព្ទអាណាព្យាបាល</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="012 345 678"
                      value={formData.parent_phone}
                      onChange={handleChange('parent_phone')}
                      className={`${inputClass} pl-10 font-mono`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. ព័ត៌មានអាណាព្យាបាល & ទីកន្លែង */}
            <div className={sectionCardClass}>
              <div className="flex items-center gap-2 text-[13.5px] font-bold text-slate-800 dark:text-white pb-1 border-b border-slate-200/70 dark:border-slate-800">
                <Users className="w-4 h-4 text-indigo-500" />
                <span>ព័ត៌មានអាណាព្យាបាល និងទីកន្លែង</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>ឈ្មោះឪពុក</label>
                  <input
                    type="text"
                    placeholder="ឧ. ព្រិន ព្រាល"
                    value={formData.father_name}
                    onChange={handleChange('father_name')}
                    className={`${inputClass} bg-white dark:bg-slate-900`}
                  />
                </div>
                <div>
                  <label className={labelClass}>មុខរបរឪពុក</label>
                  <input
                    type="text"
                    placeholder="ឧ. កសិករ"
                    value={formData.father_occupation}
                    onChange={handleChange('father_occupation')}
                    className={`${inputClass} bg-white dark:bg-slate-900`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>ឈ្មោះម្តាយ</label>
                  <input
                    type="text"
                    placeholder="ឧ. រី ណែត"
                    value={formData.mother_name}
                    onChange={handleChange('mother_name')}
                    className={`${inputClass} bg-white dark:bg-slate-900`}
                  />
                </div>
                <div>
                  <label className={labelClass}>មុខរបរម្តាយ</label>
                  <input
                    type="text"
                    placeholder="ឧ. កសិករ"
                    value={formData.mother_occupation}
                    onChange={handleChange('mother_occupation')}
                    className={`${inputClass} bg-white dark:bg-slate-900`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>ទីលំនៅបច្ចុប្បន្ន / ស្រុក</label>
                  <input
                    type="text"
                    placeholder="ឧ. ស្នួល"
                    value={formData.current_address}
                    onChange={handleChange('current_address')}
                    className={`${inputClass} bg-white dark:bg-slate-900`}
                  />
                </div>
                <div>
                  <label className={labelClass}>អនុវិទ្យាល័យ / បឋមភូមិ</label>
                  <input
                    type="text"
                    placeholder="ឧ. អនុ.វត្តថ្មី"
                    value={formData.lower_secondary_type}
                    onChange={handleChange('lower_secondary_type')}
                    className={`${inputClass} bg-white dark:bg-slate-900`}
                  />
                </div>
              </div>
            </div>

            {/* 3. គណនីចូលប្រើសម្រាប់សិស្ស */}
            <div className="p-4 sm:p-5 bg-gradient-to-br from-blue-50/90 via-indigo-50/50 to-slate-50 dark:from-blue-950/45 dark:via-slate-900/70 dark:to-slate-900/80 border border-blue-200/80 dark:border-blue-800/60 rounded-2xl space-y-4">
              <div className="flex items-start sm:items-center justify-between gap-2 pb-3 border-b border-blue-200/60 dark:border-blue-800/40">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-500/25 shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-bold text-slate-900 dark:text-white">
                      គណនីចូលប្រើសម្រាប់សិស្ស
                    </h3>
                    <p className="text-[12px] text-slate-500 dark:text-slate-400">
                      ប្រើសម្រាប់សិស្ស Login ចូលមើលពិន្ទុ និងព័ត៌មានផ្ទាល់ខ្លួន
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-[11px] bg-white/90 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-semibold px-2.5 py-1 rounded-full border border-blue-200/80 dark:border-blue-700/60 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Portal
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Email */}
                <div>
                  <label className="block text-[12.5px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    អ៊ីមែល (Email)
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-cyan-500 dark:text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      placeholder="student@gmail.com"
                      value={formData.email}
                      onChange={handleChange('email')}
                      className={`${inputClass} pl-10 bg-white dark:bg-slate-900`}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-[12.5px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    ប្តូរពាក្យសម្ងាត់ (Password)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-amber-500 dark:text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="ទុកទទេបើមិនចង់ប្តូរ"
                      value={formData.password}
                      onChange={handleChange('password')}
                      className={`${inputClass} pl-10 pr-10 font-mono bg-white dark:bg-slate-900`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'លាក់ពាក្យសម្ងាត់' : 'បង្ហាញពាក្យសម្ងាត់'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-1.5">
                    ទុកទទេ ប្រសិនបើមិនចង់ផ្លាស់ប្តូរពាក្យសម្ងាត់
                  </p>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Sticky Footer */}
        <div className="shrink-0 flex items-center justify-end gap-3 px-5 py-4 sm:px-6 bg-white/95 dark:bg-[#1e293b]/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all disabled:opacity-50 cursor-pointer"
          >
            បោះបង់
          </button>

          <button
            type="submit"
            form="edit-student-form"
            disabled={loading}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold transition-all shadow-sm hover:shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                <span>កំពុងកែប្រែ...</span>
              </>
            ) : (
              <span>រក្សាទុកការកែប្រែ</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditStudent;
