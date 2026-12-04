import React, { useState, useRef, useEffect } from 'react';
import { Database, Upload, Download, RefreshCw, Trash2 } from 'lucide-react';
import { settingsService } from '../../../services';

const DatabaseBackup = ({ initialHistory, showMsg, cardClass, cardHeadClass, cardIconClass, cardTitleClass, saveBtnClass }) => {
  const [backupHistory, setBackupHistory] = useState([]);
  const [savingSection, setSavingSection] = useState('');
  const restoreInputRef = useRef(null);

  useEffect(() => {
    if (initialHistory) setBackupHistory(initialHistory);
  }, [initialHistory]);

  const handleBackup = async () => {
    setSavingSection('backup');
    try {
      const res = await settingsService.triggerBackup();
      showMsg(res?.message || 'បានបង្កើតការបម្រុងទុក Database ដោយជោគជ័យ!');
      const hRes = await settingsService.getBackupHistory();
      if (hRes?.history) setBackupHistory(hRes.history);
    } catch {
      showMsg('បរាជ័យក្នុងការបង្កើតការបម្រុងទុក!', true);
    } finally {
      setSavingSection('');
    }
  };

  const handleDownloadBackup = async (file) => {
    try {
      const blob = await settingsService.downloadBackup(file);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      showMsg('បានទាញយក Backup ដោយជោគជ័យ!');
    } catch {
      showMsg('បរាជ័យក្នុងការទាញយក Backup!', true);
    }
  };

  const handleRestoreBackup = async (file) => {
    if (!window.confirm(`⚠️ តើអ្នកប្រាកដជាចង់ RESTORE ពី ${file}?\n\nទិន្នន័យបច្ចុប្បន្នទាំងអស់នឹងត្រូវជំនួស!`)) return;
    setSavingSection('restore');
    try {
      await settingsService.restoreBackup(file);
      showMsg('បាន RESTORE ដោយជោគជ័យ! សូម refresh ទំព័រ។');
    } catch {
      showMsg('បរាជ័យក្នុងការ RESTORE!', true);
    } finally {
      setSavingSection('');
    }
  };

  const handleUploadRestore = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!window.confirm(`⚠️ RESTORE ពី file "${file.name}"?`)) return;
    setSavingSection('restore');
    try {
      await settingsService.restoreFromUpload(file);
      showMsg('បាន RESTORE ពី file ដោយជោគជ័យ!');
    } catch {
      showMsg('បរាជ័យក្នុងការ RESTORE!', true);
    } finally {
      setSavingSection('');
      if (restoreInputRef.current) restoreInputRef.current.value = '';
    }
  };

  const handleDeleteBackup = async (file) => {
    if (!window.confirm(`លុប Backup "${file}"?`)) return;
    try {
      await settingsService.deleteBackup(file);
      setBackupHistory((prev) => prev.filter((b) => (b.file || b.filename) !== file));
      showMsg('បានលុប Backup ដោយជោគជ័យ!');
    } catch {
      showMsg('បរាជ័យក្នុងការលុប Backup!', true);
    }
  };

  return (
    <div className={cardClass}>
      <div className={`${cardHeadClass} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div>
          <h3 className={cardTitleClass}>
            <span className={`${cardIconClass} bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20 text-emerald-500`}>
              <Database className="w-3.5 h-3.5" />
            </span>
            ការបម្រុងទុកទិន្នន័យ
          </h3>
          <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1.5">ទាញយក បង្កើត ឬ RESTORE Backup</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <label className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[13px] font-semibold cursor-pointer transition-all active:scale-95">
            <Upload className="w-4 h-4" /> Restore ពី File
            <input ref={restoreInputRef} type="file" accept=".sql,.gz,.zip" className="hidden" onChange={handleUploadRestore} />
          </label>
          <button onClick={handleBackup} disabled={savingSection === 'backup'} className={`${saveBtnClass} bg-emerald-600 hover:bg-emerald-700`}>
            {savingSection === 'backup' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            បង្កើត Backup ឥឡូវនេះ
          </button>
        </div>
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
        {(backupHistory.length > 0 ? backupHistory : [
          { file: 'backup-2026-11-10-230000.sql.gz', size: '14.2 MB', status: 'success' },
          { file: 'backup-2026-11-09-230000.sql.gz', size: '14.1 MB', status: 'success' },
        ]).map((b, idx) => {
          const filename = b.file || b.filename;
          return (
            <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono font-bold text-[13px] text-blue-600 dark:text-blue-400 truncate">{filename}</div>
                  <div className="text-slate-500 dark:text-slate-400 text-[12px] mt-0.5">ទំហំ: {b.size}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-emerald-700 dark:text-emerald-400 font-medium bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-2.5 py-1 rounded-md text-[12px]">
                  {b.status === 'success' ? 'ជោគជ័យ' : b.status}
                </span>
                <button onClick={() => handleDownloadBackup(filename)} className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors" title="Download">
                  <Download className="w-4 h-4" />
                </button>
                <button onClick={() => handleRestoreBackup(filename)} disabled={savingSection === 'restore'} className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors" title="Restore">
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button onClick={() => handleDeleteBackup(filename)} className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors" title="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DatabaseBackup;