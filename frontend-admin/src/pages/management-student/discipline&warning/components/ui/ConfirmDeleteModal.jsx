import React from 'react';
import { Trash2 } from 'lucide-react';

const ConfirmDeleteModal = ({ 
  onClose, 
  onConfirm, 
  loading, 
  title, 
  children, 
  confirmText = 'យល់ព្រមលុប' 
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in">
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center transition-all">
        
        {/* រូបតំណាងពណ៌ក្រហម */}
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 flex items-center justify-center mx-auto mb-5 border border-rose-100 dark:border-rose-500/20 shadow-sm">
          <Trash2 className="w-8 h-8 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]" strokeWidth={1.8} />
        </div>
        
        {/* ចំណងជើង */}
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
          {title}
        </h2>
        
        {/* អត្ថបទពិពណ៌នា (ទទួលពី children) */}
        <div className="text-[14px] sm:text-[15px] text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
          {children}
        </div>

        <div className="flex justify-center gap-3">
          {/* ប៊ូតុងបោះបង់ */}
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            បោះបង់
          </button>
          
          {/* ប៊ូតុងយល់ព្រមលុប */}
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[14px] font-semibold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            {loading ? 'កំពុងលុប...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;