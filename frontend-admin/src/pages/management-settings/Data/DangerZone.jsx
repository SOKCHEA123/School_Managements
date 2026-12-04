import React, { useState } from 'react';
import { AlertTriangle, RefreshCw, Trash2 } from 'lucide-react';
import { settingsService } from '../../../services';

const DangerZone = ({ showMsg, inputClass, cardClass }) => {
  const [dangerConfirm, setDangerConfirm] = useState('');

  const handleClearCache = async () => {
    try {
      await settingsService.clearCache?.();
      localStorage.clear();
      sessionStorage.clear();
      showMsg('បានសម្អាត Cache ដោយជោគជ័យ!');
    } catch {
      showMsg('បរាជ័យ!', true);
    }
  };

  const handleResetData = async () => {
    if (dangerConfirm !== 'RESET') {
      return showMsg('សូមវាយ "RESET" ដើម្បីបញ្ជាក់!', true);
    }
    try {
      await settingsService.resetData?.();
      showMsg('បាន Reset ទិន្នន័យ! សូម refresh។');
      setDangerConfirm('');
    } catch {
      showMsg('បរាជ័យ!', true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border-2 border-rose-200 dark:border-rose-500/30">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-[15px] font-bold text-rose-700 dark:text-rose-400">តំបន់គ្រោះថ្នាក់</h3>
            <p className="text-[13px] text-rose-600/80 dark:text-rose-400/80 mt-1">សកម្មភាពនៅក្នុងតំបន់នេះមិនអាចត្រឡប់វិញបានទេ។ សូមប្រុងប្រយ័ត្ន!</p>
          </div>
        </div>
      </div>

      <div className={cardClass}>
        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-[13.5px] font-bold text-slate-800 dark:text-white">សម្អាត Cache</div>
            <p className="text-[12.5px] text-slate-500 mt-1">លុបទិន្នន័យបណ្តោះអាសន្ន និង Session ក្នុង browser</p>
          </div>
          <button onClick={handleClearCache} className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[13px] font-semibold transition-all active:scale-95 shrink-0 flex items-center gap-2">
            <RefreshCw className="w-4 h-4" /> សម្អាត
          </button>
        </div>
      </div>

      <div className={cardClass}>
        <div className="p-5 space-y-3">
          <div>
            <div className="text-[13.5px] font-bold text-rose-700 dark:text-rose-400">Reset ទិន្នន័យទាំងអស់</div>
            <p className="text-[12.5px] text-slate-500 mt-1">លុបទិន្នន័យទាំងអស់ (សិស្ស, ពិន្ទុ, វិញ្ញាសា...)។ សូមវាយ <code className="bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400 px-1.5 py-0.5 rounded font-mono text-[12px]">RESET</code> ដើម្បីបញ្ជាក់</p>
          </div>
          <div className="flex gap-2">
            <input value={dangerConfirm} onChange={(e) => setDangerConfirm(e.target.value)} placeholder="វាយ RESET" className={inputClass} />
            <button onClick={handleResetData} disabled={dangerConfirm !== 'RESET'} className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[13px] font-semibold transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 flex items-center gap-2">
              <Trash2 className="w-4 h-4" /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DangerZone;