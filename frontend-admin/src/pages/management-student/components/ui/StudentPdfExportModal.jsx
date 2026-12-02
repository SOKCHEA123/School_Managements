import React, { useEffect } from 'react';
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
} from 'lucide-react';

const COLOR_MAP = {
  blue: {
    hoverBorder: 'hover:border-blue-500 dark:hover:border-blue-500',
    hoverBg: 'hover:bg-blue-50/50 dark:hover:bg-blue-500/10',
    hoverShadow: 'hover:shadow-blue-500/10',
    paperHover: 'group-hover:border-blue-500',
    lineMain: 'group-hover:bg-blue-500',
    lineSub: 'group-hover:bg-blue-400/60',
    text: 'text-blue-600 dark:text-blue-400',
    hoverText: 'group-hover:text-blue-600 dark:group-hover:text-blue-400',
    chip: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
    iconBox: 'bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400',
    check: 'text-blue-500',
  },
  violet: {
    hoverBorder: 'hover:border-violet-500 dark:hover:border-violet-500',
    hoverBg: 'hover:bg-violet-50/50 dark:hover:bg-violet-500/10',
    hoverShadow: 'hover:shadow-violet-500/10',
    paperHover: 'group-hover:border-violet-500',
    lineMain: 'group-hover:bg-violet-500',
    lineSub: 'group-hover:bg-violet-400/60',
    text: 'text-violet-600 dark:text-violet-400',
    hoverText: 'group-hover:text-violet-600 dark:group-hover:text-violet-400',
    chip: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    iconBox: 'bg-violet-50 dark:bg-violet-500/10 text-violet-500 dark:text-violet-400',
    check: 'text-violet-500',
  },
  amber: {
    hoverBorder: 'hover:border-amber-500 dark:hover:border-amber-500',
    hoverBg: 'hover:bg-amber-50/50 dark:hover:bg-amber-500/10',
    hoverShadow: 'hover:shadow-amber-500/10',
    paperHover: 'group-hover:border-amber-500',
    lineMain: 'group-hover:bg-amber-500',
    lineSub: 'group-hover:bg-amber-400/60',
    text: 'text-amber-600 dark:text-amber-400',
    hoverText: 'group-hover:text-amber-600 dark:group-hover:text-amber-400',
    chip: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    iconBox: 'bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400',
    check: 'text-amber-500',
  },
  teal: {
    hoverBorder: 'hover:border-teal-500 dark:hover:border-teal-500',
    hoverBg: 'hover:bg-teal-50/50 dark:hover:bg-teal-500/10',
    hoverShadow: 'hover:shadow-teal-500/10',
    paperHover: 'group-hover:border-teal-500',
    lineMain: 'group-hover:bg-teal-500',
    lineSub: 'group-hover:bg-teal-400/60',
    text: 'text-teal-600 dark:text-teal-400',
    hoverText: 'group-hover:text-teal-600 dark:group-hover:text-teal-400',
    chip: 'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
    iconBox: 'bg-teal-50 dark:bg-teal-500/10 text-teal-500 dark:text-teal-400',
    check: 'text-teal-500',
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

const StudentPdfExportModal = ({
  isOpen,
  lang = 'KH',
  onClose,
  onExport,
  isExporting = false,
}) => {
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

  const handleSelectFormat = (size, orientation) => {
    if (isExporting) return;
    onExport?.(size, orientation);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
      onClick={() => !isExporting && onClose?.()}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#1e293b] rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in border border-slate-200/80 dark:border-slate-700/80"
      >
        {/* Header */}
        <div className="relative flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-rose-50/70 to-white dark:from-rose-500/10 dark:to-[#1e293b]">
          {/* Top accent bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-pink-500 to-orange-400" />

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 shadow-lg shadow-rose-500/30 flex items-center justify-center text-white">
              {isExporting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <FileText className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3
                id="pdf-modal-title"
                className="text-base sm:text-lg font-bold text-slate-800 dark:text-white"
              >
                {lang === 'KH'
                  ? isExporting
                    ? 'កំពុងបង្កើត PDF...'
                    : 'ជ្រើសរើសទម្រង់ PDF'
                  : isExporting
                    ? 'Exporting PDF...'
                    : 'Export to PDF'}
              </h3>
              <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <Printer className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400 shrink-0" />
                {lang === 'KH'
                  ? 'កំណត់ទំហំក្រដាស និងទិសដៅសម្រាប់បោះពុម្ព'
                  : 'Choose paper size and orientation for printing'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isExporting}
            onClick={() => onClose?.()}
            aria-label="Close modal"
            className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Grid Options */}
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {PAPER_FORMATS.map((item) => {
              const c = COLOR_MAP[item.color];
              const OrientationIcon =
                item.orientation === 'portrait' ? RectangleVertical : RectangleHorizontal;

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isExporting}
                  onClick={() => handleSelectFormat(item.size, item.orientation)}
                  className={`group relative flex flex-col items-center text-center p-5 rounded-2xl border-2 border-slate-200/90 dark:border-slate-700/80 bg-slate-50/40 dark:bg-slate-900/30 ${c.hoverBorder} ${c.hoverBg} hover:shadow-lg ${c.hoverShadow} transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none`}
                >
                  {/* Recommended Badge */}
                  {item.recommended && (
                    <span
                      className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${c.chip}`}
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      {lang === 'KH' ? 'ណែនាំ' : 'Popular'}
                    </span>
                  )}

                  {/* Orientation icon (top-left) */}
                  <span
                    className={`absolute top-3 left-3 w-6 h-6 rounded-lg flex items-center justify-center ${c.iconBox}`}
                  >
                    <OrientationIcon className="w-3.5 h-3.5" />
                  </span>

                  {/* Paper Visual Preview */}
                  <div className="h-16 flex items-center justify-center mb-3">
                    <div
                      className={`${item.boxClass} rounded-md border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-sm ${c.paperHover} group-hover:scale-105 group-hover:-rotate-1 transition-all duration-200 flex flex-col justify-center px-2 gap-1.5`}
                    >
                      {item.lines.map((lineWidth, idx) => (
                        <div
                          key={idx}
                          className={`${lineWidth} h-1 rounded-full ${
                            idx === 0
                              ? `bg-slate-400 dark:bg-slate-500 ${c.lineMain}`
                              : `bg-slate-200 dark:bg-slate-600 ${c.lineSub}`
                          } transition-colors`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Labels */}
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-base font-extrabold ${c.text}`}
                    >
                      {item.size}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      • {lang === 'KH' ? item.labelKh : item.labelEn}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5 line-clamp-1">
                    {lang === 'KH' ? item.descKh : item.descEn}
                  </p>

                  {/* Hover Indicator */}
                  <CheckCircle2
                    className={`w-4 h-4 ${c.check} absolute bottom-3 right-3 opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
            <Keyboard className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            {lang === 'KH' ? 'ចុច ESC ដើម្បីបិទ' : 'Press ESC to close'}
          </span>
          <button
            type="button"
            disabled={isExporting}
            onClick={() => onClose?.()}
            className="group ml-auto flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-500/10 border border-slate-200 dark:border-slate-700 hover:border-rose-200 dark:hover:border-rose-500/30 rounded-xl transition-all shadow-sm active:scale-95 disabled:opacity-50"
          >
            <X className="w-4 h-4 text-rose-500 dark:text-rose-400 transition-transform group-hover:rotate-90" />
            {lang === 'KH' ? 'បោះបង់' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentPdfExportModal;