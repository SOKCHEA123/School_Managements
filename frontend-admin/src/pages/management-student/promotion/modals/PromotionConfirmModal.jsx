import React from 'react';
import { GraduationCap, X, ArrowRight, AlertTriangle, RefreshCw } from 'lucide-react';
import { PASS_LABEL } from '../utils/constants';

const PromotionConfirmModal = ({
  isOpen, onClose, onConfirm, promoting,
  selectedCount, currentClassObj, targetClassObj, toClassId, selectedNotEligibleCount
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer">
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500"><GraduationCap className="w-5 h-5" /></span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">បញ្ជាក់ការដំឡើងថ្នាក់</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <p>
            តើអ្នកពិតជាចង់ដំណើរការឡើងថ្នាក់សម្រាប់សិស្សចំនួន{' '}
            <strong className="text-emerald-600 dark:text-emerald-400 text-base">{selectedCount} នាក់</strong> មែនទេ?
          </p>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
            <span className="text-blue-600 dark:text-blue-400">ពីថ្នាក់៖ {currentClassObj?.name}</span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
            <span className="text-emerald-600 dark:text-emerald-400">
              ទៅ៖ {toClassId === 'graduated' ? '🎓 បាក់ឌុប' : `ថ្នាក់ ${targetClassObj?.name}`}
            </span>
          </div>
          {selectedNotEligibleCount > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-xs font-semibold text-amber-700 dark:text-amber-400 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>ព្រមាន៖ មានសិស្ស {selectedNotEligibleCount} នាក់ ដែលមធ្យមភាគក្រោម {PASS_LABEL}។ សូមពិនិត្យឡើងវិញមុនបញ្ជាក់។</span>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} disabled={promoting}
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[14px] font-semibold cursor-pointer">
            បោះបង់
          </button>
          <button type="button" onClick={onConfirm} disabled={promoting}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[14px] font-bold shadow-sm hover:shadow-md active:scale-95 flex items-center gap-2 cursor-pointer">
            {promoting && <RefreshCw className="w-4 h-4 animate-spin" />}
            <span>យល់ព្រមដំឡើងថ្នាក់</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PromotionConfirmModal;