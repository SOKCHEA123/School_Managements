import React from 'react';
import { Trash2, X } from 'lucide-react';

const DeleteParentModal = ({ isOpen, parent, deleting = false, onClose, onConfirm }) => {
  if (!isOpen || !parent) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-khmer">
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-red-600" />
            <span>បញ្ជាក់ការលុប</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          តើអ្នកចង់លុបព័ត៌មានអាណាព្យាបាល{' '}
          <span className="font-bold text-slate-900 dark:text-white">{parent.name_km}</span>{' '}
          មែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយបានទេ។
        </p>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-medium cursor-pointer"
          >
            បោះបង់
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => onConfirm(parent.id)}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer"
          >
            {deleting ? 'កំពុងលុប...' : 'លុបចោល'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteParentModal;