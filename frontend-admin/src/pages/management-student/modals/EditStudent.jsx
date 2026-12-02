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
  Hash,
  Contact,
  Mars,
  Venus,
  User,
  Languages,
  School,
  BookOpen,
  CalendarDays,
  Briefcase,
  MapPin,
  Building2,
  Camera,
  Activity,
  Save,
  Loader2,
} from 'lucide-react';
import API from '../../../services/api';
import { getStudentStreamOptions, getStreamForClassroom } from '../shared/studentAcademic';

const fallbackClassrooms = [
  { id: 1, name: '12A' },
  { id: 2, name: '12B' },
  { id: 3, name: '11A' },
  { id: 4, name: '11B' },
  { id: 5, name: '10A' },
  { id: 6, name: '10B' },
];

// ពណ៌ icon (class ពេញលេញ ដើម្បីឱ្យ Tailwind ស្កេនឃើញ)
const ICON_COLORS = {
  violet: 'text-violet-500 dark:text-violet-400',
  blue: 'text-blue-500 dark:text-blue-400',
  pink: 'text-pink-500 dark:text-pink-400',
  indigo: 'text-indigo-500 dark:text-indigo-400',
  sky: 'text-sky-500 dark:text-sky-400',
  amber: 'text-amber-500 dark:text-amber-400',
  teal: 'text-teal-500 dark:text-teal-400',
  emerald: 'text-emerald-500 dark:text-emerald-400',
  orange: 'text-orange-500 dark:text-orange-400',
  rose: 'text-rose-500 dark:text-rose-400',
  lime: 'text-lime-600 dark:text-lime-400',
  cyan: 'text-cyan-500 dark:text-cyan-400',
};

// ពណ៌ icon ស្ថានភាព (ត្រូវនឹង StudentResults)
const STATUS_ICON_COLOR = {
  active: 'emerald',
  suspended: 'amber',
  transferred: 'sky',
  dropped: 'rose',
};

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

const FieldLabel = ({ icon: Icon, color = 'blue', required = false, htmlFor, children }) => (
  <label
    htmlFor={htmlFor}
    className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
  >
    {Icon && <Icon className={`w-3.5 h-3.5 shrink-0 ${ICON_COLORS[color]}`} />}
    <span>{children}</span>
    {required && <span className="text-rose-500">*</span>}
  </label>
);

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
    setPhotoPreview(
      getPhotoUrl(
        student?.photo ||
          student?.avatar ||
          student?.profile_image ||
          student?.image ||
          student?.photo_url ||
          student?.user?.avatar
      )
    );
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

  // សម្អាតតែ blob URL (រូបដែលទើបជ្រើស) មិនប៉ះ URL ពី server
  useEffect(() => {
    return () => {
      if (photoPreview && photoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(photoPreview);
      }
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
  const sectionCardClass =
    'p-4 sm:p-5 bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-4';

  const isFemale = formData.gender === 'F';
  const GenderIcon = isFemale ? Venus : Mars;
  const statusColor = STATUS_ICON_COLOR[formData.status] || 'emerald';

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
        <div className="relative shrink-0 bg-white/95 dark:bg-[#1e293b]/95 backdrop-blur-md flex items-center justify-between px-5 py-4 sm:px-6 border-b border-slate-100 dark:border-slate-800">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500" />
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-orange-500/30">
              <Edit3 className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <div>
              <h2
                id="edit-student-title"
                className="text-lg font-bold text-slate-900 dark:text-white leading-snug"
              >
                កែប្រែព័ត៌មានសិស្ស
              </h2>
              <p className="flex items-center gap-1.5 text-[12.5px] text-slate-500 dark:text-slate-400">
                <Contact className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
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
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" strokeWidth={2} />
              <span className="font-medium leading-relaxed">{error}</span>
            </div>
          )}

          <form id="edit-student-form" onSubmit={handleSubmit} className="space-y-5">
            {/* Photo */}
            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/25">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Student preview" className="w-full h-full object-cover" />
                  ) : (
                    <Users className="w-7 h-7" />
                  )}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-sm">
                  <Camera className="w-3.5 h-3.5 text-violet-500 dark:text-violet-400" />
                </span>
              </div>
              <div className="min-w-0">
                <FieldLabel icon={Camera} color="violet" htmlFor="edit-student-photo">
                  រូបថតសិស្ស
                </FieldLabel>
                <input
                  id="edit-student-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                />
                <p className="mt-1 text-xs text-slate-500">JPEG, PNG ឬ WebP (អតិបរមា 5 MB)</p>
              </div>
            </div>

            {/* 1. ព័ត៌មានមូលដ្ឋាន និងការសិក្សា */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[13px] font-bold text-blue-600 dark:text-blue-400">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-sky-500 shadow-md shadow-blue-500/25 flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-white" />
                </span>
                <span>ព័ត៌មានមូលដ្ឋាន និងការសិក្សា</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <FieldLabel icon={Hash} color="violet">លេខរៀង (ល.រ)</FieldLabel>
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
                  <FieldLabel icon={Contact} color="amber" required>អត្តលេខសិស្ស</FieldLabel>
                  <input
                    type="text"
                    required
                    value={formData.student_code}
                    onChange={handleChange('student_code')}
                    className={`${inputClass} font-mono`}
                  />
                </div>

                <div>
                  <FieldLabel icon={GenderIcon} color={isFemale ? 'pink' : 'blue'} required>
                    ភេទ
                  </FieldLabel>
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
                  <FieldLabel icon={User} color="emerald" required>ឈ្មោះខ្មែរ</FieldLabel>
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
                  <FieldLabel icon={Languages} color="sky">ឈ្មោះឡាតាំង</FieldLabel>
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
                  <FieldLabel icon={School} color="blue" required>ថ្នាក់រៀន</FieldLabel>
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
                  <FieldLabel icon={BookOpen} color="teal">ផ្នែកសិក្សា</FieldLabel>
                  <div className="relative">
                    <select
                      value={formData.stream}
                      onChange={handleChange('stream')}
                      className={selectClass}
                    >
                      {getStudentStreamOptions(
                        activeClassrooms.find((item) => String(item.id) === String(formData.classroom_id))
                      ).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <FieldLabel icon={CalendarDays} color="orange">ថ្ងៃខែឆ្នាំកំណើត</FieldLabel>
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
                  <FieldLabel icon={Activity} color={statusColor}>ស្ថានភាព</FieldLabel>
                  <div className="relative">
                    <select
                      value={formData.status}
                      onChange={handleChange('status')}
                      className={selectClass}
                    >
                      <option value="active">សកម្ម (Active)</option>
                      <option value="suspended">ផ្អាក (Suspended)</option>
                      <option value="transferred">ផ្លាស់ចេញ (Transferred)</option>
                      <option value="dropped">បោះបង់ (Dropped out)</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <FieldLabel icon={Phone} color="lime">ទូរស័ព្ទអាណាព្យាបាល</FieldLabel>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-lime-600 dark:text-lime-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
              <div className="flex items-center gap-2 text-[13.5px] font-bold text-slate-800 dark:text-white pb-2 border-b border-slate-200/70 dark:border-slate-800">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 shadow-md shadow-indigo-500/25 flex items-center justify-center">
                  <Users className="w-4 h-4 text-white" />
                </span>
                <span>ព័ត៌មានអាណាព្យាបាល និងទីកន្លែង</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel icon={User} color="blue">ឈ្មោះឪពុក</FieldLabel>
                  <input
                    type="text"
                    placeholder="ឧ. ព្រិន ព្រាល"
                    value={formData.father_name}
                    onChange={handleChange('father_name')}
                    className={`${inputClass} bg-white dark:bg-slate-900`}
                  />
                </div>
                <div>
                  <FieldLabel icon={Briefcase} color="blue">មុខរបរឪពុក</FieldLabel>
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
                  <FieldLabel icon={User} color="pink">ឈ្មោះម្តាយ</FieldLabel>
                  <input
                    type="text"
                    placeholder="ឧ. រី ណែត"
                    value={formData.mother_name}
                    onChange={handleChange('mother_name')}
                    className={`${inputClass} bg-white dark:bg-slate-900`}
                  />
                </div>
                <div>
                  <FieldLabel icon={Briefcase} color="pink">មុខរបរម្តាយ</FieldLabel>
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
                  <FieldLabel icon={MapPin} color="rose">ទីលំនៅបច្ចុប្បន្ន / ស្រុក</FieldLabel>
                  <input
                    type="text"
                    placeholder="ឧ. ស្នួល"
                    value={formData.current_address}
                    onChange={handleChange('current_address')}
                    className={`${inputClass} bg-white dark:bg-slate-900`}
                  />
                </div>
                <div>
                  <FieldLabel icon={Building2} color="amber">អនុវិទ្យាល័យ / បឋមភូមិ</FieldLabel>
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
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/30 shrink-0">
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

                <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold px-2.5 py-1 rounded-full border border-emerald-200/80 dark:border-emerald-500/30 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Portal
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Email */}
                <div>
                  <FieldLabel icon={Mail} color="cyan">អ៊ីមែល (Email)</FieldLabel>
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
                  <FieldLabel icon={Lock} color="amber">ប្តូរពាក្យសម្ងាត់ (Password)</FieldLabel>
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
                      className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors cursor-pointer ${
                        showPassword
                          ? 'text-blue-500 dark:text-blue-400'
                          : 'text-slate-400 hover:text-blue-500 dark:hover:text-blue-400'
                      }`}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
            className="group flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-500/10 text-slate-700 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400 rounded-xl text-[14px] font-semibold transition-all disabled:opacity-50 cursor-pointer"
          >
            <X className="w-4 h-4 text-rose-500 dark:text-rose-400 transition-transform group-hover:rotate-90" />
            បោះបង់
          </button>

          <button
            type="submit"
            form="edit-student-form"
            disabled={loading}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-[14px] font-semibold transition-all shadow-lg shadow-blue-500/25 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>កំពុងកែប្រែ...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4 text-white" />
                <span>រក្សាទុកការកែប្រែ</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditStudent;