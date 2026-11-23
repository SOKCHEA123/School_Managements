import React, { useState } from 'react';
import { X, UserPlus, AlertCircle, KeyRound, Mail, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import API from '../../services/api';

const fallbackClassrooms = [
  { id: 1, name: '12A' },
  { id: 2, name: '12B' },
  { id: 3, name: '11A' },
  { id: 4, name: '11B' },
  { id: 5, name: '10A' },
  { id: 6, name: '10B' },
];

const InputStudent = ({ classrooms, onClose, onSuccess }) => {
  const activeClassrooms = classrooms && classrooms.length > 0 ? classrooms : fallbackClassrooms;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    student_code: `STU${Date.now().toString().slice(-4)}`,
    full_name_km: '',
    full_name_en: '',
    gender: 'M',
    dob: '',
    classroom_id: activeClassrooms[0]?.id || 1,
    stream: 'science',
    parent_phone: '',
    status: 'active',
    email: '',
    password: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await API.post('/admin/students', formData);
      onSuccess('បានបញ្ចូលសិស្សថ្មីដោយជោគជ័យ!');
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'បរាជ័យក្នុងការរក្សាទុកទិន្នន័យសិស្ស');
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Style រួមសម្រាប់ Input និង Select (កែឱ្យស៊ីគ្នានឹង EditStudent)
  const inputClass = "w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[14px] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all";
  const labelClass = "block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in">
      {/* 🔥 ប្តូរពណ៌ផ្ទៃខាងក្រោយ Modal ទៅជា slate ដូច EditStudent */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-xl shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto custom-scrollbar transition-all">
        
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#1e293b]/95 backdrop-blur-md flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-sm">
              <UserPlus className="w-5 h-5 drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">បញ្ចូលសិស្សថ្មី</h2>
              <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">បំពេញព័ត៌មានលម្អិតដើម្បីចុះឈ្មោះសិស្ស</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20 rounded-xl text-[13px] flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 drop-shadow-sm" strokeWidth={2} />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            
            {/* Basic Info Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>អត្តលេខសិស្ស <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  value={formData.student_code}
                  onChange={(e) => setFormData({ ...formData, student_code: e.target.value })}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label className={labelClass}>ភេទ <span className="text-rose-500">*</span></label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className={`${inputClass} cursor-pointer appearance-none`}
                >
                  <option value="M">ប្រុស (Male)</option>
                  <option value="F">ស្រី (Female)</option>
                </select>
              </div>
            </div>

            {/* Basic Info Row 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>ឈ្មោះខ្មែរ <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="ឧ. សុខ ដារ៉ា"
                  value={formData.full_name_km}
                  onChange={(e) => setFormData({ ...formData, full_name_km: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>ឈ្មោះឡាតាំង</label>
                <input
                  type="text"
                  placeholder="Sok Dara"
                  value={formData.full_name_en}
                  onChange={(e) => setFormData({ ...formData, full_name_en: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Academic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>ថ្នាក់រៀន <span className="text-rose-500">*</span></label>
                <select
                  value={formData.classroom_id}
                  onChange={(e) => setFormData({ ...formData, classroom_id: e.target.value })}
                  className={`${inputClass} cursor-pointer appearance-none`}
                >
                  <option value="">-- ជ្រើសរើស --</option>
                  {activeClassrooms.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>ផ្នែកសិក្សា</label>
                <select
                  value={formData.stream}
                  onChange={(e) => setFormData({ ...formData, stream: e.target.value })}
                  className={`${inputClass} cursor-pointer appearance-none`}
                >
                  <option value="science">វិទ្យាសាស្ត្រ</option>
                  <option value="social">សង្គម</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>ថ្ងៃខែឆ្នាំកំណើត</label>
                <input
                  type="date"
                  value={formData.dob}
                  onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Contact Info */}
            <div>
              <label className={labelClass}>ទូរស័ព្ទអាណាព្យាបាល</label>
              <input
                type="text"
                placeholder="012 345 678"
                value={formData.parent_phone}
                onChange={(e) => setFormData({ ...formData, parent_phone: e.target.value })}
                className={inputClass}
              />
            </div>

            {/* Student Portal Credentials */}
            <div className="p-4 sm:p-5 bg-gradient-to-br from-blue-50/80 to-indigo-50/50 dark:from-blue-950/40 dark:to-slate-900/60 border border-blue-200/80 dark:border-blue-800/60 rounded-2xl space-y-4 mt-1 shadow-sm">
              <div className="flex items-start sm:items-center justify-between gap-2 border-b border-blue-200/60 dark:border-blue-800/40 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
                    <KeyRound className="w-4 h-4 drop-shadow-sm" />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      គណនីចូលប្រើសម្រាប់សិស្ស
                    </h3>
                    <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                      សម្រាប់សិស្ស Login ចូលមើលពិន្ទុ
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-semibold px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" /> Portal
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Login Email */}
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">អ៊ីមែល (Email)</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-cyan-500 dark:text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      placeholder="student@school.edu"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={`${inputClass} pl-9 bg-white dark:bg-slate-900`}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                    ទុកទទេ ប្រព័ន្ធនឹងបង្កើតជូនដោយស្វ័យប្រវត្តិ
                  </p>
                </div>

                {/* Login Password */}
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ពាក្យសម្ងាត់ (Password)</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-amber-500 dark:text-amber-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="12345678"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className={`${inputClass} pl-9 pr-9 font-mono bg-white dark:bg-slate-900`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                    លំនាំដើម៖ <code className="text-blue-600 dark:text-blue-400 font-mono font-semibold bg-blue-50 dark:bg-blue-900/30 px-1 py-0.5 rounded">12345678</code>
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 mt-4 pt-5 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all cursor-pointer"
              >
                បោះបង់
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold transition-all shadow-sm hover:shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    កំពុងរក្សាទុក...
                  </>
                ) : (
                  'រក្សាទុកសិស្ស'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InputStudent;