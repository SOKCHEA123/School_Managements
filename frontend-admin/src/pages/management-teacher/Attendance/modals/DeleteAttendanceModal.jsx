// modals/DeleteAttendanceModal.jsx
import React from 'react';
import { Trash2 } from 'lucide-react';

const DeleteAttendanceModal = ({ record, onClose, onConfirm, isDeleting }) => {
  if (!record) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in">
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center transition-all">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 flex items-center justify-center mx-auto mb-5 border border-rose-100 dark:border-rose-500/20 shadow-sm">
          <Trash2 className="w-8 h-8 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]" strokeWidth={1.8} />
        </div>
        
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
          បញ្ជាក់ការលុបកំណត់ត្រា
        </h2>
        
        <p className="text-[14px] text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
          តើអ្នកពិតជាចង់លុបកំណត់ត្រាវត្តមានរបស់ <strong className="text-slate-900 dark:text-white font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">"{record.name}"</strong> មែនទេ? 
          <br />
          <span className="text-rose-500 dark:text-rose-400 font-medium mt-1 inline-block">
            សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយវិញបានឡើយ។
          </span>
        </p>

        <div className="flex justify-center gap-3">
          <button
            type="button" onClick={onClose} disabled={isDeleting}
            className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            បោះបង់
          </button>
          
          <button
            type="button" onClick={onConfirm} disabled={isDeleting}
            className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[14px] font-semibold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            {isDeleting ? 'កំពុងលុប...' : 'យល់ព្រមលុប'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteAttendanceModal;