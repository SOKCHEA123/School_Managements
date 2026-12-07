import React, { useState, useEffect } from 'react';
import {
  X,
  UserPlus,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
  ChevronDown,
  Users,
} from 'lucide-react';
import API from '../../../../services/api';
import { getStudentStreamOptions, getStreamForClassroom } from '../shared/studentAcademic';

const fallbackClassrooms = [
  { id: 7, name: '7A', grade_level: 7, stream: 'none' },
  { id: 8, name: '7B', grade_level: 7, stream: 'none' },
  { id: 9, name: '8A', grade_level: 8, stream: 'none' },
  { id: 10, name: '8B', grade_level: 8, stream: 'none' },
  { id: 11, name: '9A', grade_level: 9, stream: 'none' },
  { id: 12, name: '9B', grade_level: 9, stream: 'none' },
  { id: 13, name: '10A', grade_level: 10, stream: 'none' },
  { id: 14, name: '10B', grade_level: 10, stream: 'none' },
  { id: 15, name: '11A', grade_level: 11, stream: 'science' },
  { id: 16, name: '11B', grade_level: 11, stream: 'social_science' },
  { id: 17, name: '12A', grade_level: 12, stream: 'science' },
  { id: 18, name: '12B', grade_level: 12, stream: 'social_science' },
];

const generateStudentCode = () => {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const suffix = Date.now().toString().slice(-2);
  return `STU${suffix}${randomDigits}`;
};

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
  'w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[14px] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all';
const selectClass = `${inputClass} appearance-none pr-9 cursor-pointer`;

const InputStudent = ({ classrooms, onClose, onSuccess }) => {
  const activeClassrooms =
    classrooms && classrooms.length > 0 ? classrooms : fallbackClassrooms;
  const initialClassroom = activeClassrooms[0];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  const [formData, setFormData] = useState({
    student_code: generateStudentCode(),
    order_number: '',
    full_name_km: '',
    full_name_en: '',
    gender: 'M',
    dob: '',
    classroom_id: initialClassroom?.id || 1,
    stream: getStreamForClassroom(initialClassroom),
    father_name: '',
    father_occupation: 'កសិករ',
    mother_name: '',
    mother_occupation: 'កសិករ',
    current_address: 'ស្នួល',
    lower_secondary_type: 'អនុ.វត្តថ្មី',
    room_number: '1',
    desk_number: '',
    remarks: '',
    parent_phone: '',
    status: 'active',
    email: '',
    password: '',
  });

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, loading]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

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

  const handleRegenerateCode = () => {
    setFormData((prev) => ({ ...prev, student_code: generateStudentCode() }));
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
      if (photoFile) payload.append('photo', photoFile);
      await API.post('/admin/students', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onSuccess('បានបញ្ចូលសិស្សថ្មីដោយជោគជ័យ!');
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || 'បរាជ័យក្នុងការរក្សាទុកទិន្នន័យសិស្ស'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="input-student-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in"
    >
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-lg max-h-[92vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden transition-all">
        {/* Header */}
        <div className="shrink-0 flex justify-between items-center px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-blue-500" />
            <h3
              id="input-student-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              បញ្ចូលសិស្សថ្មី
            </h3>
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-5 space-y-4">
          {error && (
            <div className="p-3.5 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/25 rounded-xl text-[13px] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span className="font-medium leading-relaxed">{error}</span>
            </div>
          )}

          <form id="input-student-form" onSubmit={handleSubmit} className="space-y-4 text-[14px]">
            {/* Photo */}
            <div className="flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 flex items-center justify-center shrink-0">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Student preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Users className="w-6 h-6" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <FieldLabel htmlFor="new-student-photo">រូបថតសិស្ស</FieldLabel>
                <input
                  id="new-student-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="block w-full text-[13px] text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:font-semibold file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                />
              </div>
            </div>

            {/* Code / Order / Gender */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel required htmlFor="new-student-code">អត្តលេខសិស្ស</FieldLabel>
                <div className="relative flex items-center">
                  <input
                    id="new-student-code"
                    type="text"
                    required
                    value={formData.student_code}
                    onChange={handleChange('student_code')}
                    className={`${inputClass} font-mono pr-9`}
                  />
                  <button
                    type="button"
                    onClick={handleRegenerateCode}
                    title="បង្កើតអត្តលេខថ្មី"
                    className="group absolute right-2.5 p-1 rounded-lg text-blue-500 dark:text-blue-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 transition-transform duration-500 group-hover:rotate-180" />
                  </button>
                </div>
              </div>

              <div>
                <FieldLabel htmlFor="new-student-order">លេខរៀង (ល.រ)</FieldLabel>
                <input
                  id="new-student-order"
                  type="number"
                  min="1"
                  placeholder="ឧ. 1"
                  value={formData.order_number}
                  onChange={handleChange('order_number')}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            <div>
              <FieldLabel required htmlFor="new-student-name-km">ឈ្មោះខ្មែរ</FieldLabel>
              <input
                id="new-student-name-km"
                type="text"
                required
                placeholder="ឧ. សុខ ដារ៉ា"
                value={formData.full_name_km}
                onChange={handleChange('full_name_km')}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="new-student-name-en">ឈ្មោះឡាតាំង</FieldLabel>
                <input
                  id="new-student-name-en"
                  type="text"
                  placeholder="ឧ. Sok Dara"
                  value={formData.full_name_en}
                  onChange={handleChange('full_name_en')}
                  className={inputClass}
                />
              </div>

              <div>
                <FieldLabel required htmlFor="new-student-gender">ភេទ</FieldLabel>
                <div className="relative">
                  <select
                    id="new-student-gender"
                    value={formData.gender}
                    onChange={handleChange('gender')}
                    className={selectClass}
                  >
                    <option value="M">ប្រុស</option>
                    <option value="F">ស្រី</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel required htmlFor="new-student-classroom">ថ្នាក់រៀន</FieldLabel>
                <div className="relative">
                  <select
                    id="new-student-classroom"
                    required
                    value={formData.classroom_id}
                    onChange={handleClassroomChange}
                    className={selectClass}
                  >
                    <option value="">-- ជ្រើសរើស --</option>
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
                <FieldLabel htmlFor="new-student-stream">ផ្នែកសិក្សា</FieldLabel>
                <div className="relative">
                  <select
                    id="new-student-stream"
                    value={formData.stream}
                    onChange={handleChange('stream')}
                    className={selectClass}
                  >
                    {getStudentStreamOptions(
                      activeClassrooms.find(
                        (item) => String(item.id) === String(formData.classroom_id)
                      )
                    ).map((option) => (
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
                <FieldLabel htmlFor="new-student-dob">ថ្ងៃខែឆ្នាំកំណើត</FieldLabel>
                <input
                  id="new-student-dob"
                  type="date"
                  value={formData.dob}
                  onChange={handleChange('dob')}
                  className={inputClass}
                />
              </div>

              <div>
                <FieldLabel htmlFor="new-student-phone">ទូរស័ព្ទអាណាព្យាបាល</FieldLabel>
                <input
                  id="new-student-phone"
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
                <FieldLabel htmlFor="new-student-father">ឈ្មោះឪពុក</FieldLabel>
                <input
                  id="new-student-father"
                  type="text"
                  placeholder="ឧ. ព្រិន ព្រាល"
                  value={formData.father_name}
                  onChange={handleChange('father_name')}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="new-student-mother">ឈ្មោះម្តាយ</FieldLabel>
                <input
                  id="new-student-mother"
                  type="text"
                  placeholder="ឧ. រី ណែត"
                  value={formData.mother_name}
                  onChange={handleChange('mother_name')}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="new-student-address">ទីលំនៅបច្ចុប្បន្ន</FieldLabel>
                <input
                  id="new-student-address"
                  type="text"
                  placeholder="ឧ. ស្នួល"
                  value={formData.current_address}
                  onChange={handleChange('current_address')}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="new-student-lower">អនុវិទ្យាល័យ / បឋមភូមិ</FieldLabel>
                <input
                  id="new-student-lower"
                  type="text"
                  placeholder="ឧ. អនុ.វត្តថ្មី"
                  value={formData.lower_secondary_type}
                  onChange={handleChange('lower_secondary_type')}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Account */}
            <div className="pt-4 mt-1 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <p className="text-[13px] font-semibold text-slate-700 dark:text-slate-300">
                គណនីចូលប្រើសម្រាប់សិស្ស
              </p>

              <div>
                <FieldLabel htmlFor="new-student-email">អ៊ីមែល (Email)</FieldLabel>
                <input
                  id="new-student-email"
                  type="email"
                  placeholder="student@school.edu"
                  value={formData.email}
                  onChange={handleChange('email')}
                  className={inputClass}
                />
                <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-1.5">
                  ទុកទទេ ប្រព័ន្ធនឹងបង្កើតជូនដោយស្វ័យប្រវត្តិ
                </p>
              </div>

              <div>
                <FieldLabel htmlFor="new-student-password">ពាក្យសម្ងាត់ (Password)</FieldLabel>
                <div className="relative">
                  <input
                    id="new-student-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="12345678"
                    value={formData.password}
                    onChange={handleChange('password')}
                    className={`${inputClass} pr-10 font-mono`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'លាក់ពាក្យសម្ងាត់' : 'បង្ហាញពាក្យសម្ងាត់'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-1.5">
                  លំនាំដើម៖ <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">12345678</span>
                </p>
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="shrink-0 flex justify-end gap-3 px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            បោះបង់
          </button>

          <button
            type="submit"
            form="input-student-form"
            disabled={loading}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InputStudent;
