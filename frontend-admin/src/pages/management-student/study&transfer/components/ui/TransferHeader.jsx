import React from 'react';
import { ArrowRightLeft, Plus, FileSpreadsheet, FileDown } from 'lucide-react';

const TransferHeader = ({
  onOpenCreateModal,
  onExportExcel,
  onExportPdf,
  disabled = false,
}) => {
  const handlePdfClick = () => {
    if (onExportPdf) {
      onExportPdf();
    } else {
      window.print();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400 shadow-sm border border-amber-100 dark:border-amber-500/20">
            <ArrowRightLeft
              className="w-5 h-5 drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]"
              strokeWidth={2}
            />
          </span>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
            ការផ្ទេរការសិក្សា
          </h1>
        </div>
        <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
          កត់ត្រាសិស្សផ្ទេរចូលពីវិទ្យាល័យផ្សេង និងសិស្សផ្ទេរចេញ
        </p>
      </div>

      {/* ក្រុមប៊ូតុងសកម្មភាពខាងស្តាំ */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onExportExcel}
          disabled={disabled || !onExportExcel}
          className="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/25 rounded-xl text-[14px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all whitespace-nowrap"
        >
          <FileSpreadsheet className="w-4 h-4" strokeWidth={2.2} />
          <span>Export Excel</span>
        </button>

        <button
          type="button"
          onClick={handlePdfClick}
          disabled={disabled}
          className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/25 rounded-xl text-[14px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all whitespace-nowrap"
        >
          <FileDown className="w-4 h-4" strokeWidth={2.2} />
          <span>PDF</span>
        </button>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all whitespace-nowrap"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>ចុះឈ្មោះផ្ទេរការសិក្សា</span>
        </button>
      </div>
    </div>
  );
};

export default TransferHeader;