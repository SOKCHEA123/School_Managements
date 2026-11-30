import React, { useState, useEffect } from 'react';
import { Trash2, AlertTriangle, AlertCircle, X } from 'lucide-react';
import API from '../../../services/api';

const DeleteStudent = ({ student, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, loading]);

  const handleDelete = async () => {
    setLoading(true);
    setError('');
    try {
      await API.delete(`/admin/students/${student.id}`);
      onSuccess('បានលុបទិន្នន័យសិស្សដោយជោគជ័យ!');
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || 'បរាជ័យក្នុងការលុបទិន្នន័យសិស្ស'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-student-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm font-khmer animate-fade-in"
    >
      <div className="relative bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-md shadow-2xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-7 text-center transition-all">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          aria-label="បិទផ្ទាំង"
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Danger Icon */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500/15 to-red-500/10 dark:from-rose-500/20 dark:to-red-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4 border border-rose-200/70 dark:border-rose-500/25 shadow-sm">
          <Trash2 className="w-8 h-8" strokeWidth={1.9} />
        </div>

        {/* Title */}
        <h2
          id="delete-student-title"
          className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2"
        >
          បញ្ជាក់ការលុបទិន្នន័យសិស្ស
        </h2>

        {/* Description */}
        <p className="text-[13.5px] sm:text-[14px] text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
          តើអ្នកពិតជាចង់លុបទិន្នន័យសិស្សខាងក្រោមនេះមែនទេ?
        </p>

        {/* Student Info Card */}
        <div className="mb-5 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-center">
          <div className="text-[15px] font-bold text-slate-900 dark:text-white">
            {student?.full_name_km || 'មិនមានឈ្មោះ'}
          </div>
          {student?.full_name_en && (
            <div className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              {student.full_name_en}
            </div>
          )}
          {student?.student_code && (
            <div className="mt-1.5 inline-block text-[12px] font-mono font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-200/60 dark:border-rose-500/20">
              អត្តលេខ៖ {student.student_code}
            </div>
          )}
        </div>

        {/* Warning Note */}
        <div className="mb-6 flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-rose-600 dark:text-rose-400">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយវិញបានឡើយ។</span>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/25 rounded-xl text-[13px] flex items-start gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="font-medium leading-relaxed">{error}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all disabled:opacity-50 cursor-pointer"
          >
            បោះបង់
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[14px] font-semibold transition-all shadow-sm hover:shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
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
                <span>កំពុងលុប...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>យល់ព្រមលុប</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteStudent;