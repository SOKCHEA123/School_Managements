import React, { useState, useEffect, useRef } from 'react';
import {
  Printer,
  X,
  ChevronDown,
  Check,
  UserSquare2,
  PenTool,
  RotateCcw,
  Frame,
} from 'lucide-react';

// ក្បាច់ជ្រុងរចនាបែបខ្មែរ (SVG) សម្រាប់ដាក់នៅជ្រុងទាំង ៤
const KhmerCornerOrnament = ({ strokeColor = '#b8860b', accentColor = '#d4af37', className = '' }) => (
  <svg
    viewBox="0 0 100 100"
    className={`w-20 h-20 pointer-events-none select-none ${className}`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* ស៊ុមជ្រុងខាងក្រៅ */}
    <path
      d="M4 96V16C4 9.37258 9.37258 4 16 4H96"
      stroke={strokeColor}
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    {/* ស៊ុមជ្រុងខាងក្នុង */}
    <path
      d="M12 88V20C12 15.5817 15.5817 12 20 12H88"
      stroke={accentColor}
      strokeWidth="1.5"
      strokeDasharray="4 2"
    />
    {/* ក្បាច់ភ្ញី / ក្រឡាជ្រុង */}
    <path
      d="M18 18C28 18 36 24 38 34C30 34 24 28 24 20"
      fill={accentColor}
      fillOpacity="0.28"
      stroke={strokeColor}
      strokeWidth="1.5"
    />
    <path
      d="M18 18C18 28 24 36 34 38C34 30 28 24 20 24"
      fill={accentColor}
      fillOpacity="0.28"
      stroke={strokeColor}
      strokeWidth="1.5"
    />
    {/* ផ្កាចាន់ / ពេជ្រតូចនៅជ្រុង */}
    <path
      d="M14 6L22 14L14 22L6 14L14 6Z"
      fill={accentColor}
      stroke={strokeColor}
      strokeWidth="1.2"
    />
    <circle cx="42" cy="14" r="2.5" fill={strokeColor} />
    <circle cx="14" cy="42" r="2.5" fill={strokeColor} />
  </svg>
);

const CertificatePrintModal = ({ printingCert, setPrintingCert, executePrint }) => {
  // State សម្រាប់ក្បាច់ស៊ុមខ្មែរ និង Filter សំខាន់ៗ
  const [borderStyle, setBorderStyle] = useState('khmer-gold');
  const [showBorderMenu, setShowBorderMenu] = useState(false);

  const [orientationOverride, setOrientationOverride] = useState('auto'); // 'auto' | 'landscape' | 'portrait'
  const [showPhoto, setShowPhoto] = useState(true);
  const [showSignatureBlock, setShowSignatureBlock] = useState(true);
  const [paperTone, setPaperTone] = useState('white'); // 'white' | 'ivory'

  const borderMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (borderMenuRef.current && !borderMenuRef.current.contains(e.target)) {
        setShowBorderMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!printingCert) return null;

  const defaultIsLandscape = printingCert?.certificate_type === 'លិខិតសរសើរសិស្សពូកែ';
  const isLandscape =
    orientationOverride === 'auto'
      ? defaultIsLandscape
      : orientationOverride === 'landscape';

  const handlePrintClick = () => {
    if (typeof executePrint === 'function') {
      executePrint(printingCert, {
        borderStyle,
        isLandscape,
        showPhoto,
        showSignatureBlock,
        paperTone,
      });
    } else {
      window.print();
    }
  };

  const today = new Date();
  const day = today.getDate();
  const month = today.getMonth() + 1;
  const year = today.getFullYear();

  // បញ្ជីស៊ុមរចនាបែបខ្មែរ
  const borderOptions = [
    {
      id: 'khmer-gold',
      name: 'ក្បាច់មាសរាជខ្មែរ',
      stroke: '#92400e',
      accent: '#d4af37',
      outerClass: 'border-[8px] border-[#b8860b] ring-2 ring-inset ring-[#f3e5ab]',
      innerClass: 'border border-[#d4af37]/70',
      swatchClass: 'border-[#b8860b] bg-amber-50',
    },
    {
      id: 'khmer-crimson',
      name: 'ក្បាច់ក្រហម-មាស',
      stroke: '#7f1d1d',
      accent: '#d4af37',
      outerClass: 'border-[8px] border-red-900 ring-2 ring-inset ring-[#d4af37]/60',
      innerClass: 'border border-red-800/40',
      swatchClass: 'border-red-900 bg-red-50',
    },
    {
      id: 'khmer-navy',
      name: 'ក្បាច់ខៀវ-មាស',
      stroke: '#1e3a8a',
      accent: '#eab308',
      outerClass: 'border-[8px] border-blue-950 ring-2 ring-inset ring-amber-300/70',
      innerClass: 'border border-blue-900/40',
      swatchClass: 'border-blue-950 bg-blue-50',
    },
    {
      id: 'khmer-dark',
      name: 'ក្បាច់ខ្មៅ-មាស',
      stroke: '#111827',
      accent: '#d4af37',
      outerClass: 'border-[8px] border-slate-900 ring-2 ring-inset ring-[#d4af37]',
      innerClass: 'border border-[#d4af37]/60',
      swatchClass: 'border-slate-900 bg-slate-100',
    },
    {
      id: 'khmer-simple',
      name: 'ស៊ុមខ្មែរសាមញ្ញ',
      stroke: '#475569',
      accent: '#94a3b8',
      outerClass: 'border-[6px] border-slate-500 ring-1 ring-inset ring-slate-300',
      innerClass: 'border border-slate-300',
      swatchClass: 'border-slate-500 bg-slate-50',
    },
  ];

  const currentBorder =
    borderOptions.find((b) => b.id === borderStyle) || borderOptions[0];

  const paperBgClass = paperTone === 'ivory' ? 'bg-[#fdfaf2]' : 'bg-white';

  const hasCustomFilter =
    borderStyle !== 'khmer-gold' ||
    orientationOverride !== 'auto' ||
    !showPhoto ||
    !showSignatureBlock ||
    paperTone !== 'white';

  const resetAll = () => {
    setBorderStyle('khmer-gold');
    setOrientationOverride('auto');
    setShowPhoto(true);
    setShowSignatureBlock(true);
    setPaperTone('white');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto font-khmer print-overlay">
      {/* ===== Print Styles ===== */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Moul&family=Battambang:wght@400;700&display=swap');

        .a4-paper {
          width: ${isLandscape ? '297mm' : '210mm'};
          min-height: ${isLandscape ? '210mm' : '297mm'};
          color: #111;
          box-sizing: border-box;
          font-family: 'Battambang', sans-serif;
        }
        .khmer-title { font-family: 'Moul', serif; }
        .cert-code { font-family: 'Battambang', sans-serif; letter-spacing: 0.5px; }

        @media print {
          @page { size: ${isLandscape ? 'A4 landscape' : 'A4 portrait'}; margin: 0; }
          html, body {
            width: ${isLandscape ? '297mm' : '210mm'};
            height: ${isLandscape ? '210mm' : '297mm'};
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            overflow: hidden !important;
          }
          body * { visibility: hidden !important; }
          .no-print { display: none !important; }
          .print-overlay {
            position: static !important;
            padding: 0 !important;
            background: transparent !important;
            backdrop-filter: none !important;
            overflow: visible !important;
          }
          #printable-certificate, #printable-certificate * {
            visibility: visible !important;
          }
          #printable-certificate {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: ${isLandscape ? '297mm' : '210mm'} !important;
            height: ${isLandscape ? '210mm' : '297mm'} !important;
            min-height: ${isLandscape ? '210mm' : '297mm'} !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            transform: scale(1) !important;
            overflow: hidden !important;
            z-index: 99999 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* ===== Modal Container ===== */}
      <div
        className={`bg-white dark:bg-slate-900 rounded-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-visible my-6 ${
          isLandscape ? 'max-w-[1140px]' : 'max-w-[880px]'
        }`}
      >
        {/* ===== Top Bar ===== */}
        <div className="px-4 py-3 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between rounded-t-2xl no-print">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/10 text-blue-600 flex items-center justify-center">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                ទម្រង់បោះពុម្ពវិញ្ញាបនបត្រ / លិខិតរដ្ឋបាល
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isLandscape ? 'A4 ដេក (297 × 210 mm)' : 'A4 បញ្ឈរ (210 × 297 mm)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPrintingCert(null)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ===== Clean Filter Option Bar ===== */}
        <div className="px-4 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 no-print z-40 relative">
          <div className="flex flex-wrap items-center gap-2">
            {/* 1. ជម្រើសស៊ុមខ្មែរ */}
            <div className="relative" ref={borderMenuRef}>
              <button
                type="button"
                onClick={() => setShowBorderMenu(!showBorderMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300/80 dark:border-amber-700/60 text-xs font-bold text-amber-950 dark:text-amber-200 hover:bg-amber-100/80 transition-colors cursor-pointer"
              >
                <Frame className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                <span>{currentBorder.name}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {showBorderMenu && (
                <div className="absolute left-0 mt-1.5 w-60 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl py-1.5 z-50">
                  {borderOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setBorderStyle(opt.id);
                        setShowBorderMenu(false);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-700/70 flex items-center justify-between cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`w-5 h-5 rounded border-2 ${opt.swatchClass}`} />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {opt.name}
                        </span>
                      </div>
                      {borderStyle === opt.id && (
                        <Check className="w-4 h-4 text-emerald-600" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 2. ទម្រង់ទំព័រ (Segmented Pill) */}
            <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {[
                { id: 'auto', label: 'ស្វ័យប្រវត្តិ' },
                { id: 'landscape', label: 'A4 ដេក' },
                { id: 'portrait', label: 'A4 បញ្ឈរ' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOrientationOverride(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    orientationOverride === tab.id
                      ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* 3. Toggle រូបថត */}
            <button
              type="button"
              onClick={() => setShowPhoto(!showPhoto)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                showPhoto
                  ? 'bg-blue-50/80 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
              }`}
            >
              <UserSquare2 className="w-3.5 h-3.5" />
              <span>រូបថត</span>
            </button>

            {/* 4. Toggle ហត្ថលេខា */}
            <button
              type="button"
              onClick={() => setShowSignatureBlock(!showSignatureBlock)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                showSignatureBlock
                  ? 'bg-blue-50/80 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>ហត្ថលេខា</span>
            </button>

            {/* 5. ពណ៌ក្រដាស */}
            <button
              type="button"
              onClick={() => setPaperTone(paperTone === 'white' ? 'ivory' : 'white')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <span
                className={`w-3 h-3 rounded-full border border-slate-400 ${
                  paperTone === 'ivory' ? 'bg-[#fdfaf2]' : 'bg-white'
                }`}
              />
              <span>{paperTone === 'ivory' ? 'ក្រដាសក្រែម' : 'ក្រដាសស'}</span>
            </button>
          </div>

          {hasCustomFilter && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>កំណត់ដើម</span>
            </button>
          )}
        </div>

        {/* ===== Paper Area ===== */}
        <div className="bg-slate-200 dark:bg-slate-950 p-4 sm:p-6 overflow-auto max-h-[78vh] flex justify-center">
          <div
            id="printable-certificate"
            className={`a4-paper ${paperBgClass} shadow-xl origin-top ${
              isLandscape
                ? 'scale-[0.55] sm:scale-[0.75] md:scale-90'
                : 'scale-[0.7] sm:scale-[0.85] md:scale-100'
            }`}
          >
            {isLandscape ? (
              /* ================= LANDSCAPE LAYOUT (លិខិតសរសើរ) ================= */
              <div
                className={`w-full h-full ${currentBorder.outerClass} p-2.5 relative ${paperBgClass}`}
              >
                <div
                  className={`w-full h-full ${currentBorder.innerClass} p-7 flex flex-col justify-between relative ${paperBgClass}`}
                >
                  {/* ក្បាច់ជ្រុងខ្មែរទាំង ៤ */}
                  <KhmerCornerOrnament
                    strokeColor={currentBorder.stroke}
                    accentColor={currentBorder.accent}
                    className="absolute top-1.5 left-1.5 z-10"
                  />
                  <KhmerCornerOrnament
                    strokeColor={currentBorder.stroke}
                    accentColor={currentBorder.accent}
                    className="absolute top-1.5 right-1.5 z-10 scale-x-[-1]"
                  />
                  <KhmerCornerOrnament
                    strokeColor={currentBorder.stroke}
                    accentColor={currentBorder.accent}
                    className="absolute bottom-1.5 left-1.5 z-10 scale-y-[-1]"
                  />
                  <KhmerCornerOrnament
                    strokeColor={currentBorder.stroke}
                    accentColor={currentBorder.accent}
                    className="absolute bottom-1.5 right-1.5 z-10 scale-[-1]"
                  />

                  {/* ក្បាលលិខិត (Logo & Medal) */}
                  <div className="flex justify-between items-start w-full relative z-20 px-4">
                    <div className="w-24 h-24 rounded-full border-2 border-blue-900 flex items-center justify-center bg-white shadow-sm overflow-hidden">
                      <img
                        src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Emblem_of_the_Ministry_of_Education%2C_Youth_and_Sport_%28Cambodia%29.svg/1200px-Emblem_of_the_Ministry_of_Education%2C_Youth_and_Sport_%28Cambodia%29.svg.png"
                        alt="MoEYS"
                        className="w-20 h-20 object-contain"
                      />
                    </div>

                    <div className="text-center space-y-1">
                      <h2 className="khmer-title text-lg text-blue-900">
                        ព្រះរាជាណាចក្រកម្ពុជា
                      </h2>
                      <h3 className="khmer-title text-sm text-blue-900">
                        ជាតិ សាសនា ព្រះមហាក្សត្រ
                      </h3>
                      <div className="w-24 h-[2px] bg-blue-900 mx-auto my-2" />
                      <p className="font-bold text-blue-900 text-sm">
                        ក្រសួងអប់រំ យុវជន និងកីឡា
                      </p>
                      <p className="font-bold text-blue-900 text-sm">
                        វិទ្យាល័យ ហ៊ុន សែន ស្នួល
                      </p>
                      <h1 className="khmer-title text-2xl text-blue-900 mt-4 tracking-wider">
                        {printingCert.certificate_type || 'សូមធ្វើការសរសើរចំពោះសិស្ស'}
                      </h1>
                    </div>

                    <div className="w-24 h-32 relative flex justify-center">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-300 to-yellow-600 border-4 border-yellow-200 flex items-center justify-center shadow-lg relative z-10">
                        <span className="text-4xl font-serif text-blue-900 font-bold italic">
                          F
                        </span>
                      </div>
                      <div
                        className="absolute top-16 w-16 h-16 bg-red-600 flex gap-2 -z-0"
                        style={{
                          clipPath:
                            'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)',
                        }}
                      />
                    </div>
                  </div>

                  {/* ឈ្មោះសិស្ស */}
                  <div className="text-center mt-2 relative z-20">
                    <h2 className="khmer-title text-4xl text-yellow-600 drop-shadow-sm">
                      {printingCert.student_name || 'សុខ ចាន់ដារ៉ា'}
                    </h2>
                  </div>

                  {/* ខ្លឹមសារលិខិត */}
                  <div className="text-center space-y-2 mt-4 text-[15px] leading-relaxed text-blue-950 relative z-20 px-12">
                    <p>
                      ភេទ{' '}
                      <span className="text-red-600 font-bold">
                        {printingCert.gender || 'ស្រី'}
                      </span>{' '}
                      កើតថ្ងៃទី២ ខែមករា ឆ្នាំ២០១៩ រៀននៅថ្នាក់ទី{' '}
                      <span className="text-blue-600 font-bold">
                        "{printingCert.classroom || '៣'}"
                      </span>
                    </p>
                    <p>
                      ដោយបានខិតខំរៀនសូត្រ ទទួលបានចំណាត់ថ្នាក់លេខ{' '}
                      <span className="text-red-600 font-bold">២១</span> និទ្ទេស{' '}
                      <span className="text-blue-600 font-bold">F</span> ប្រចាំឆ្នាំ។
                    </p>
                    <p className="font-bold">
                      លិខិតសរសើរនេះប្រគល់ជូនដោយក្តីរាប់អានពីសំណាក់គណៈគ្រប់គ្រងសាលា។
                    </p>
                  </div>

                  {/* ហត្ថលេខា និង រូបថត */}
                  <div className="flex justify-between items-end mt-4 px-12 relative z-20 min-h-[128px]">
                    {showSignatureBlock ? (
                      <div className="text-center space-y-2 w-1/3">
                        <p className="font-bold text-blue-900">បានឃើញ និងឯកភាព</p>
                        <p className="font-bold text-blue-900">នាយកសាលា</p>
                      </div>
                    ) : (
                      <div className="w-1/3" />
                    )}

                    {showPhoto && (
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-0">
                        <img
                          src="https://i.pravatar.cc/150?img=11"
                          alt="Student"
                          className="w-24 h-32 border-2 border-blue-900 object-cover bg-blue-100"
                        />
                      </div>
                    )}

                    {showSignatureBlock ? (
                      <div className="text-center space-y-1 w-1/3">
                        <p className="text-sm italic text-blue-900">
                          ថ្ងៃទី១០ ខែវិច្ឆិកា ឆ្នាំ២០២៦
                        </p>
                        <p className="font-bold text-blue-900">គ្រូបន្ទុកថ្នាក់</p>
                        <p className="font-bold text-blue-900 mt-8">សុខ ផាន់និត</p>
                      </div>
                    ) : (
                      <div className="w-1/3" />
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* ================= PORTRAIT LAYOUT (លិខិតធម្មតា) ================= */
              <div
                className={`w-full h-full ${currentBorder.outerClass} p-2.5 relative ${paperBgClass}`}
              >
                <div
                  className={`w-full h-full p-9 flex flex-col justify-between relative ${currentBorder.innerClass}`}
                >
                  {/* ក្បាច់ជ្រុងខ្មែរទាំង ៤ */}
                  <KhmerCornerOrnament
                    strokeColor={currentBorder.stroke}
                    accentColor={currentBorder.accent}
                    className="absolute top-1.5 left-1.5 z-10"
                  />
                  <KhmerCornerOrnament
                    strokeColor={currentBorder.stroke}
                    accentColor={currentBorder.accent}
                    className="absolute top-1.5 right-1.5 z-10 scale-x-[-1]"
                  />
                  <KhmerCornerOrnament
                    strokeColor={currentBorder.stroke}
                    accentColor={currentBorder.accent}
                    className="absolute bottom-1.5 left-1.5 z-10 scale-y-[-1]"
                  />
                  <KhmerCornerOrnament
                    strokeColor={currentBorder.stroke}
                    accentColor={currentBorder.accent}
                    className="absolute bottom-1.5 right-1.5 z-10 scale-[-1]"
                  />

                  <div className="text-center space-y-1 relative z-20">
                    <div className="khmer-title text-lg tracking-wide text-slate-900">
                      ព្រះរាជាណាចក្រកម្ពុជា
                    </div>
                    <div className="khmer-title text-sm tracking-wider text-slate-900">
                      ជាតិ សាសនា ព្រះមហាក្សត្រ
                    </div>
                    <div className="w-32 h-[2px] bg-slate-900 mx-auto mt-2" />
                  </div>

                  <div className="flex items-start justify-between text-xs font-semibold text-slate-700 pt-8 relative z-20 px-2">
                    <div className="space-y-1">
                      <div className="font-bold text-slate-900 text-sm">
                        ក្រសួងអប់រំ យុវជន និងកីឡា
                      </div>
                      <div className="font-bold text-slate-900 text-sm">
                        មន្ទីរអប់រំ យុវជន និងកីឡាខេត្តក្រចេះ
                      </div>
                      <div className="font-bold text-slate-900 text-base mt-1">
                        វិទ្យាល័យ ហ៊ុន សែន ស្នួល
                      </div>
                      <div className="cert-code text-[13px] text-slate-800 mt-3">
                        លេខ៖{' '}
                        <span className="font-bold text-blue-700">
                          {printingCert.code || '០១២ / វ.ស.ស'}
                        </span>
                      </div>
                    </div>

                    {showPhoto ? (
                      <div className="w-20 h-28 border-2 border-slate-300 rounded flex items-center justify-center text-slate-400 text-[11px] text-center bg-white/70">
                        រូបថត ៤x៦
                      </div>
                    ) : (
                      <div className="w-20 h-28" />
                    )}
                  </div>

                  <div className="text-center pt-10 pb-6 relative z-20">
                    <h2 className="khmer-title text-2xl text-blue-900 underline underline-offset-8 decoration-2 decoration-blue-600">
                      {printingCert.certificate_type}
                    </h2>
                  </div>

                  <div className="text-base leading-loose text-slate-800 space-y-4 px-6 flex-grow relative z-20">
                    <p className="text-justify indent-12">
                      នាយកវិទ្យាល័យ ហ៊ុន សែន ស្នួល សូមបញ្ជាក់ថា៖
                    </p>
                    <div className="bg-slate-50/80 p-6 rounded-xl border border-slate-200 space-y-4 text-base">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-slate-500">ឈ្មោះសិស្ស៖</span>{' '}
                          <strong className="text-slate-900 text-lg">
                            {printingCert.student_name}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500">ភេទ៖</span>{' '}
                          <strong className="text-slate-900">
                            {printingCert.gender || 'ប្រុស'}
                          </strong>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-slate-500">ថ្នាក់រៀន៖</span>{' '}
                          <strong className="text-blue-700">
                            ថ្នាក់ទី {printingCert.classroom}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500">ឆ្នាំសិក្សា៖</span>{' '}
                          <strong className="text-slate-900">
                            {printingCert.academic_year || '២០២៥ - ២០២៦'}
                          </strong>
                        </div>
                      </div>
                    </div>
                    <p className="text-justify indent-12 text-base text-slate-700 leading-loose">
                      ពិតជាសិស្សមានឈ្មោះក្នុងបញ្ជីសិក្សា និងកំពុងបំពេញការសិក្សាយ៉ាងខ្ជាប់ខ្ជួននៅក្នុងវិទ្យាល័យ ហ៊ុន សែន ស្នួល ពិតប្រាកដមែន។
                    </p>
                  </div>

                  {showSignatureBlock && (
                    <div className="pt-12 flex justify-end text-base relative z-20 px-4">
                      <div className="text-center space-y-2">
                        <div className="italic">
                          ធ្វើនៅស្នួល, ថ្ងៃទី {day} ខែ {month} ឆ្នាំ {year}
                        </div>
                        <div className="font-bold text-slate-900 khmer-title text-lg pt-1">
                          នាយកវិទ្យាល័យ
                        </div>
                        <div className="h-24 flex items-center justify-center text-slate-300 text-xs italic">
                          (ហត្ថលេខា និងត្រា)
                        </div>
                        <div className="font-bold text-slate-900 text-lg">
                          ម៉ៅ សុខជា
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===== Modal Actions ===== */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3 rounded-b-2xl no-print">
          <button
            type="button"
            onClick={() => setPrintingCert(null)}
            className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors cursor-pointer"
          >
            បិទ
          </button>
          <button
            type="button"
            onClick={handlePrintClick}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-500/20 flex items-center gap-2 active:scale-95 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>បោះពុម្ព ({isLandscape ? 'Landscape' : 'Portrait'})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CertificatePrintModal;