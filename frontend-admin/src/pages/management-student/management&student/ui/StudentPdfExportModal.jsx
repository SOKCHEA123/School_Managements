import React, { useEffect, useState } from 'react';
import {
  FileText,
  X,
  CheckCircle2,
  Sparkles,
  Loader2,
  RectangleVertical,
  RectangleHorizontal,
  Printer,
  Keyboard,
  Download,
} from 'lucide-react';

const COLOR_MAP = {
  blue: {
    text: 'text-blue-600 dark:text-blue-400',
    chip: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
    iconBox: 'bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400',
    check: 'text-blue-500',
    selectedCard:
      'border-blue-500 bg-blue-50/70 dark:bg-blue-500/10 ring-4 ring-blue-500/15 dark:ring-blue-500/25',
    selectedLine: 'bg-blue-500',
    selectedSubLine: 'bg-blue-300',
    selectedPaper: 'border-blue-400 dark:border-blue-500',
    badge: 'bg-blue-500 text-white',
  },
  violet: {
    text: 'text-violet-600 dark:text-violet-400',
    chip: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    iconBox: 'bg-violet-50 dark:bg-violet-500/10 text-violet-500 dark:text-violet-400',
    check: 'text-violet-500',
    selectedCard:
      'border-violet-500 bg-violet-50/70 dark:bg-violet-500/10 ring-4 ring-violet-500/15 dark:ring-violet-500/25',
    selectedLine: 'bg-violet-500',
    selectedSubLine: 'bg-violet-300',
    selectedPaper: 'border-violet-400 dark:border-violet-500',
    badge: 'bg-violet-500 text-white',
  },
  amber: {
    text: 'text-amber-600 dark:text-amber-400',
    chip: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    iconBox: 'bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400',
    check: 'text-amber-500',
    selectedCard:
      'border-amber-500 bg-amber-50/70 dark:bg-amber-500/10 ring-4 ring-amber-500/15 dark:ring-amber-500/25',
    selectedLine: 'bg-amber-500',
    selectedSubLine: 'bg-amber-300',
    selectedPaper: 'border-amber-400 dark:border-amber-500',
    badge: 'bg-amber-500 text-white',
  },
  teal: {
    text: 'text-teal-600 dark:text-teal-400',
    chip: 'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
    iconBox: 'bg-teal-50 dark:bg-teal-500/10 text-teal-500 dark:text-teal-400',
    check: 'text-teal-500',
    selectedCard:
      'border-teal-500 bg-teal-50/70 dark:bg-teal-500/10 ring-4 ring-teal-500/15 dark:ring-teal-500/25',
    selectedLine: 'bg-teal-500',
    selectedSubLine: 'bg-teal-300',
    selectedPaper: 'border-teal-400 dark:border-teal-500',
    badge: 'bg-teal-500 text-white',
  },
};

const PAPER_FORMATS = [
  {
    id: 'a4-portrait',
    size: 'A4',
    orientation: 'portrait',
    labelKh: 'បញ្ឈរ (Portrait)',
    labelEn: 'Portrait',
    descKh: 'សមស្របសម្រាប់បញ្ជីឈ្មោះទូទៅ',
    descEn: 'Best for standard lists',
    recommended: true,
    color: 'blue',
    boxClass: 'w-11 h-14',
    lines: ['w-7', 'w-5', 'w-6'],
  },
  {
    id: 'a4-landscape',
    size: 'A4',
    orientation: 'landscape',
    labelKh: 'ដេក (Landscape)',
    labelEn: 'Landscape',
    descKh: 'សមស្របសម្រាប់តារាងក្រសួង ឬជួរឈរច្រើន',
    descEn: 'Best for ministry sheets & wide tables',
    recommended: false,
    color: 'violet',
    boxClass: 'w-14 h-11',
    lines: ['w-10', 'w-8', 'w-9'],
  },
  {
    id: 'a5-portrait',
    size: 'A5',
    orientation: 'portrait',
    labelKh: 'បញ្ឈរ (Portrait)',
    labelEn: 'Portrait',
    descKh: 'ទំហំតូចល្មម (ពាក់កណ្តាល A4)',
    descEn: 'Compact size (half A4)',
    recommended: false,
    color: 'amber',
    boxClass: 'w-9 h-12',
    lines: ['w-5', 'w-4'],
  },
  {
    id: 'a5-landscape',
    size: 'A5',
    orientation: 'landscape',
    labelKh: 'ដេក (Landscape)',
    labelEn: 'Landscape',
    descKh: 'ទំហំតូចបែបដេក',
    descEn: 'Compact wide layout',
    recommended: false,
    color: 'teal',
    boxClass: 'w-12 h-9',
    lines: ['w-8', 'w-6'],
  },
];

const DEFAULT_FORMAT_ID = 'a4-portrait';

const StudentPdfExportModal = ({
  isOpen,
  lang = 'KH',
  onClose,
  onExport,
  isExporting = false,
}) => {
  const [selectedId, setSelectedId] = useState(DEFAULT_FORMAT_ID);

  // រាល់ពេលបើក modal ឡើងវិញ ត្រឡប់ទៅទម្រង់លំនាំដើម
  useEffect(() => {
    if (isOpen) setSelectedId(DEFAULT_FORMAT_ID);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isExporting) {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isExporting, onClose]);

  if (!isOpen) return null;

  const selectedFormat =
    PAPER_FORMATS.find((item) => item.id === selectedId) || PAPER_FORMATS[0];

  const handleConfirm = () => {
    if (isExporting) return;
    onExport?.(selectedFormat.size, selectedFormat.orientation);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
      onClick={() => !isExporting && onClose?.()}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800 animate-scale-in"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {isExporting ? (
              <Loader2 className="w-5 h-5 text-rose-500 animate-spin" />
            ) : (
              <FileText className="w-5 h-5 text-rose-500" />
            )}
            <div>
              <h3
                id="pdf-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                {lang === 'KH'
                  ? isExporting
                    ? 'កំពុងបង្កើត PDF...'
                    : 'បញ្ចេញជាឯកសារ PDF'
                  : isExporting
                    ? 'Exporting PDF...'
                    : 'Export to PDF'}
              </h3>
              <p className="flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                <Printer className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400 shrink-0" />
                {lang === 'KH'
                  ? 'ជ្រើសទម្រង់ក្រដាស រួចចុចបញ្ចេញ'
                  : 'Pick a paper format, then export'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isExporting}
            onClick={() => onClose?.()}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grid Options */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {PAPER_FORMATS.map((item) => {
              const c = COLOR_MAP[item.color];
              const isSelected = item.id === selectedId;
              const OrientationIcon =
                item.orientation === 'portrait' ? RectangleVertical : RectangleHorizontal;

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isExporting}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(item.id)}
                  className={`group relative flex flex-col items-center text-center p-5 rounded-2xl border-2 transition-all duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${
                    isSelected
                      ? `${c.selectedCard} shadow-md`
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-900/30 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-900/60'
                  }`}
                >
                  {/* Recommended Badge */}
                  {item.recommended && !isSelected && (
                    <span
                      className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${c.chip}`}
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      {lang === 'KH' ? 'ណែនាំ' : 'Popular'}
                    </span>
                  )}

                  {/* Selected Badge */}
                  {isSelected && (
                    <span
                      className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${c.badge}`}
                    >
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      {lang === 'KH' ? 'បានជ្រើស' : 'Selected'}
                    </span>
                  )}

                  {/* Orientation icon (top-left) */}
                  <span
                    className={`absolute top-3 left-3 w-6 h-6 rounded-lg flex items-center justify-center ${c.iconBox}`}
                  >
                    <OrientationIcon className="w-3.5 h-3.5" />
                  </span>

                  {/* Paper Visual Preview */}
                  <div className="h-16 flex items-center justify-center mb-3 mt-1">
                    <div
                      className={`${item.boxClass} rounded-md border-2 bg-white dark:bg-slate-800 shadow-sm transition-all duration-200 flex flex-col justify-center px-2 gap-1.5 ${
                        isSelected
                          ? `${c.selectedPaper} scale-105`
                          : 'border-slate-300 dark:border-slate-600 group-hover:scale-105'
                      }`}
                    >
                      {item.lines.map((lineWidth, idx) => (
                        <div
                          key={idx}
                          className={`${lineWidth} h-1 rounded-full transition-colors ${
                            isSelected
                              ? idx === 0
                                ? c.selectedLine
                                : c.selectedSubLine
                              : idx === 0
                                ? 'bg-slate-400 dark:bg-slate-500'
                                : 'bg-slate-200 dark:bg-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Labels */}
                  <div className="flex items-center gap-1.5">
                    <span className={`text-base font-extrabold ${c.text}`}>{item.size}</span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      • {lang === 'KH' ? item.labelKh : item.labelEn}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5 line-clamp-1">
                    {lang === 'KH' ? item.descKh : item.descEn}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-6 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[12px] text-slate-400 dark:text-slate-500">
            <Keyboard className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            {lang === 'KH' ? 'ចុច ESC ដើម្បីបិទ' : 'Press ESC to close'}
          </span>

          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              disabled={isExporting}
              onClick={() => onClose?.()}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              {lang === 'KH' ? 'បោះបង់' : 'Cancel'}
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={handleConfirm}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {lang === 'KH' ? 'កំពុងបង្កើត...' : 'Exporting...'}
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  {lang === 'KH'
                    ? `បញ្ចេញ ${selectedFormat.size} ${selectedFormat.orientation === 'portrait' ? 'បញ្ឈរ' : 'ដេក'}`
                    : `Export ${selectedFormat.size} ${selectedFormat.orientation}`}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentPdfExportModal;
