import React from 'react';
import { Trash2, X, AlertCircle } from 'lucide-react';

const DeleteEnrollmentConfirm = ({ enrollment, deleting = false, onClose, onConfirm }) => {
  if (!enrollment) return null;

  const displayName =
    enrollment.student_name || enrollment.student_full_name_km || enrollment.student_code || '—';

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in"
    >
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-rose-600" />
            <span>បញ្ជាក់ការលុបការចុះឈ្មោះ</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <p className="text-[13px] text-rose-700 dark:text-rose-400 leading-relaxed">
            តើអ្នកចង់លុបកំណត់ត្រាចុះឈ្មោះរបស់{' '}
            <span className="font-bold">{displayName}</span> មែនទេ?
            សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយបានទេ។
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[13px] font-medium cursor-pointer"
          >
            បោះបង់
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => onConfirm(enrollment.id)}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white rounded-xl text-[13px] font-semibold shadow-sm cursor-pointer"
          >
            {deleting ? 'កំពុងលុប...' : 'លុបចោល'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteEnrollmentConfirm;
