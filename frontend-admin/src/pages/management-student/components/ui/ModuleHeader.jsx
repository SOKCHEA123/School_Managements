import React, { useState, useCallback } from 'react';
import { Plus, FileSpreadsheet, FileText, Loader2 } from 'lucide-react';

const THEMES = {
  blue: {
    iconBox: 'bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 border-blue-100 dark:border-blue-500/20',
    glow: 'drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]',
    addBtn: 'bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-500',
  },
  violet: {
    iconBox: 'bg-violet-50 dark:bg-violet-500/10 text-violet-500 dark:text-violet-400 border-violet-100 dark:border-violet-500/20',
    glow: 'drop-shadow-[0_0_6px_rgba(139,92,246,0.5)]',
    addBtn: 'bg-violet-600 hover:bg-violet-700 focus-visible:ring-violet-500',
  },
  emerald: {
    iconBox: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border-emerald-100 dark:border-emerald-500/20',
    glow: 'drop-shadow-[0_0_6px_rgba(16,185,129,0.5)]',
    addBtn: 'bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500',
  },
  amber: {
    iconBox: 'bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400 border-amber-100 dark:border-amber-500/20',
    glow: 'drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]',
    addBtn: 'bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-500',
  },
};

const ModuleHeader = ({
  lang = 'KH',
  icon: Icon,
  titleKh,
  titleEn,
  subtitleKh,
  subtitleEn,
  theme = 'blue',
  disabled = false,
  onExportExcel,
  onOpenPdf,
  onAdd,
  addLabelKh,
  addLabelEn,
}) => {
  const isKH = lang === 'KH';
  const t = THEMES[theme] || THEMES.blue;
  const [exporting, setExporting] = useState(false);

  // គាំទ្រទាំង sync និង async handler + ការពារចុចជាន់គ្នា
  const handleExcelClick = useCallback(async () => {
    if (exporting || disabled || !onExportExcel) return;
    setExporting(true);
    try {
      await onExportExcel();
    } finally {
      setExporting(false);
    }
  }, [exporting, disabled, onExportExcel]);

  const excelLabel = isKH ? 'នាំចេញជា Excel' : 'Export to Excel';
  const pdfLabel = isKH ? 'នាំចេញជា PDF' : 'Export to PDF';

  const baseBtn =
    'px-3.5 py-2.5 bg-white dark:bg-[#1e293b] border disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-[14px] font-semibold shadow-sm active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all focus:outline-none focus-visible:ring-2';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          <span className={`p-2.5 rounded-xl shadow-sm border ${t.iconBox}`}>
            {Icon && <Icon className={`w-5 h-5 ${t.glow}`} strokeWidth={2} />}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
            {isKH ? titleKh : titleEn}
          </h1>
        </div>
        <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
          {isKH ? subtitleKh : subtitleEn}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {onExportExcel && (
          <button
            type="button"
            onClick={handleExcelClick}
            disabled={disabled || exporting}
            aria-busy={exporting}
            aria-label={excelLabel}
            title={excelLabel}
            className={`${baseBtn} border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 focus-visible:ring-emerald-500`}
          >
            {exporting ? (
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
            ) : (
              <FileSpreadsheet className="w-4 h-4" strokeWidth={2} />
            )}
            <span className="hidden sm:inline">Excel</span>
          </button>
        )}

        {onOpenPdf && (
          <button
            type="button"
            onClick={onOpenPdf}
            disabled={disabled || exporting}
            aria-label={pdfLabel}
            title={pdfLabel}
            className={`${baseBtn} border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 focus-visible:ring-rose-500`}
          >
            <FileText className="w-4 h-4" strokeWidth={2} />
            <span className="hidden sm:inline">PDF</span>
          </button>
        )}

        {onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className={`px-5 py-2.5 ${t.addBtn} text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0f172a]`}
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>{isKH ? addLabelKh : addLabelEn}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default ModuleHeader;