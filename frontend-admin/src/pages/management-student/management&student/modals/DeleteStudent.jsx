import React, { useState, useEffect } from 'react';
import { Trash2, AlertTriangle, AlertCircle } from 'lucide-react';
import API from '../../../../services/api';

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in"
    >
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center transition-all">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 flex items-center justify-center mx-auto mb-5 border border-rose-100 dark:border-rose-500/20 shadow-sm">
          <Trash2 className="w-8 h-8 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]" strokeWidth={1.8} />
        </div>

        <h2
          id="delete-student-title"
          className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2"
        >
          បញ្ជាក់ការលុបទិន្នន័យសិស្ស
        </h2>

        <p className="text-[14px] sm:text-[15px] text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
          តើអ្នកពិតជាចង់លុបទិន្នន័យសិស្ស{' '}
          <strong className="text-slate-900 dark:text-white font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
            "{student?.full_name_km || 'មិនមានឈ្មោះ'}"
          </strong>{' '}
          {student?.student_code ? `(អត្តលេខ: ${student.student_code})` : ''} មែនទេ?
          <br className="hidden sm:block" />
          <span className="text-rose-500 dark:text-rose-400 font-medium mt-1 inline-block">
            <AlertTriangle className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
            សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយវិញបានឡើយ។
          </span>
        </p>

        {error && (
          <div className="mb-5 p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/25 rounded-xl text-[13px] flex items-start gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <span className="font-medium leading-relaxed">{error}</span>
          </div>
        )}

        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            បោះបង់
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[14px] font-semibold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            {loading ? 'កំពុងលុប...' : 'យល់ព្រមលុប'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteStudent;
