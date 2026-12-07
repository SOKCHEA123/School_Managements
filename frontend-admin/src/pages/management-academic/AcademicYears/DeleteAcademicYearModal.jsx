import React from 'react';
import { AlertTriangle } from 'lucide-react';

const DeleteAcademicYearModal = ({ isOpen, onClose, onConfirm, year, deleting }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#1e293b]">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 rounded-full bg-rose-100 p-3 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">លុបឆ្នាំសិក្សា?</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            តើអ្នកប្រាកដជាចង់លុបឆ្នាំសិក្សា <strong>{year?.name || year?.year}</strong> នេះមែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយវិញបានទេ។
          </p>
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="flex-1 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
          >
            បោះបង់
          </button>
          <button
            type="button"
            onClick={() => onConfirm(year?.id)}
            disabled={deleting}
            className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {deleting ? 'កំពុងលុប...' : 'លុប'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteAcademicYearModal;