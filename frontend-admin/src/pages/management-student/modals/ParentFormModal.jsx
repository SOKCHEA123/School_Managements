import React, { useEffect, useState } from 'react';
import { X, UserPlus, Edit3, AlertCircle, ChevronDown } from 'lucide-react';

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
  'w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[14px] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all';
const selectClass = `${inputClass} appearance-none pr-9 cursor-pointer`;

const buildInitialForm = (parent) => ({
  name_km: parent?.name_km || '',
  name_en: parent?.name_en || '',
  relationship: parent?.relationship || 'guardian',
  phone: parent?.phone || '',
  occupation: parent?.occupation || '',
  address: parent?.address || '',
  status: parent?.status || 'active',
  student_id: parent?.student_id ? String(parent.student_id) : '',
});

const ParentFormModal = ({ isOpen, parent, students = [], submitting = false, onClose, onSubmit }) => {
  const [formData, setFormData] = useState(() => buildInitialForm(parent));
  const [error, setError] = useState('');
  const isEditing = Boolean(parent);

  useEffect(() => {
    if (!isOpen) return;
    setFormData(buildInitialForm(parent));
    setError('');
  }, [isOpen, parent]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (field) => (e) =>
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name_km.trim()) {
      setError('សូមបញ្ចូលឈ្មោះអាណាព្យាបាលជាភាសាខ្មែរ');
      return;
    }
    setError('');
    onSubmit({
      ...formData,
      student_id: formData.student_id ? Number(formData.student_id) : null,
    });
  };

  const studentOptions = students.map((s) => ({
    value: String(s.id),
    label: `${s.student_code ? `${s.student_code} - ` : ''}${s.full_name_km || s.name || ''}${
      s.classroom?.name ? ` (${s.classroom.name})` : ''
    }`,
  }));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in"
    >
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-lg max-h-[92vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden transition-all">
        <div className="shrink-0 flex justify-between items-center px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {isEditing ? (
              <Edit3 className="w-5 h-5 text-amber-500" />
            ) : (
              <UserPlus className="w-5 h-5 text-violet-500" />
            )}
            <h3 id="parent-form-title" className="text-lg font-bold text-slate-900 dark:text-white">
              {isEditing ? 'កែប្រែព័ត៌មានអាណាព្យាបាល' : 'បន្ថែមអាណាព្យាបាលថ្មី'}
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

        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-5">
          {error && (
            <div className="mb-4 p-3.5 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/25 rounded-xl text-[13px] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span className="font-medium leading-relaxed">{error}</span>
            </div>
          )}

          <form id="parent-form" onSubmit={handleSubmit} className="space-y-4 text-[14px]">
            <div>
              <FieldLabel required htmlFor="parent-name-km">
                ឈ្មោះខ្មែរ
              </FieldLabel>
              <input
                id="parent-name-km"
                type="text"
                required
                placeholder="ឧ. សុខ សម្បត្តិ"
                value={formData.name_km}
                onChange={handleChange('name_km')}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="parent-name-en">ឈ្មោះឡាតាំង</FieldLabel>
                <input
                  id="parent-name-en"
                  type="text"
                  placeholder="ឧ. Sok Sambath"
                  value={formData.name_en}
                  onChange={handleChange('name_en')}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="parent-relationship">តួនាទី</FieldLabel>
                <div className="relative">
                  <select
                    id="parent-relationship"
                    value={formData.relationship}
                    onChange={handleChange('relationship')}
                    className={selectClass}
                  >
                    <option value="father">ឪពុក</option>
                    <option value="mother">ម្តាយ</option>
                    <option value="guardian">អ្នកអភិបាល</option>
                    <option value="other">ផ្សេងៗ</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="parent-phone">លេខទូរស័ព្ទ</FieldLabel>
                <input
                  id="parent-phone"
                  type="text"
                  placeholder="012 345 678"
                  value={formData.phone}
                  onChange={handleChange('phone')}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <FieldLabel htmlFor="parent-occupation">មុខរបរ</FieldLabel>
                <input
                  id="parent-occupation"
                  type="text"
                  placeholder="ឧ. កសិករ"
                  value={formData.occupation}
                  onChange={handleChange('occupation')}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="parent-student">សិស្សដែលក្នុងបន្ទុក</FieldLabel>
              <div className="relative">
                <select
                  id="parent-student"
                  value={formData.student_id}
                  onChange={handleChange('student_id')}
                  className={selectClass}
                >
                  <option value="">-- មិនទាន់ភ្ជាប់សិស្ស --</option>
                  {studentOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="parent-address">អាសយដ្ឋាន</FieldLabel>
              <input
                id="parent-address"
                type="text"
                placeholder="ឧ. ភូមិស្នួល ស្រុកស្នួល"
                value={formData.address}
                onChange={handleChange('address')}
                className={inputClass}
              />
            </div>

            <div>
              <FieldLabel htmlFor="parent-status">ស្ថានភាព</FieldLabel>
              <div className="relative">
                <select
                  id="parent-status"
                  value={formData.status}
                  onChange={handleChange('status')}
                  className={selectClass}
                >
                  <option value="active">សកម្ម</option>
                  <option value="inactive">អសកម្ម</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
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
            បោះបង់
          </button>
          <button
            type="submit"
            form="parent-form"
            disabled={submitting}
            className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParentFormModal;
