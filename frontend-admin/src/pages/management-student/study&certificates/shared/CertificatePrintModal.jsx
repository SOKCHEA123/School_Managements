import React, { useState, useEffect, useRef } from 'react';
import {
  Printer, X, ChevronDown, Check, UserSquare2, PenTool, RotateCcw, Frame, Upload
} from 'lucide-react';

// 👇 សូមប្រាកដថាឈ្មោះ File រូបភាពស៊ុបត្រូវនឹង folder របស់អ្នក
import frame1 from '../picture/ស៊ុបទី១.png'; 
import frame2 from '../picture/ស៊ុបទី២.png'; 
import frame3 from '../picture/ស៊ុបទី៣.png'; 
import frame4 from '../picture/ស៊ុបទី៤.png'; 

const getGenderLabel = (value) => {
  const gender = String(value || '').toLowerCase();
  return gender === 'f' || gender === 'female' || gender === 'ស្រី' ? 'ស្រី' : 'ប្រុស';
};

const getHomeroomTeacherName = (classroom) => {
  const teacher = classroom?.homeroomTeacher || classroom?.homeroom_teacher;
  return teacher?.full_name_km || teacher?.name || teacher?.full_name_en || '';
};

const getTeacherDisplayName = (teacher) =>
  teacher?.full_name_km || teacher?.name || teacher?.full_name_en || '';

const CertificatePrintModal = ({
  printingCert,
  setPrintingCert,
  executePrint,
  students = [],
  classrooms = [],
  teachers = [],
  studentsLoading = false,
}) => {
  const [borderStyle, setBorderStyle] = useState('frame1');
  const [showBorderMenu, setShowBorderMenu] = useState(false);

  const [orientationOverride, setOrientationOverride] = useState('auto');
  const [showPhoto, setShowPhoto] = useState(true);
  const [showSignatureBlock, setShowSignatureBlock] = useState(true);
  const [showHomeroomTeacher, setShowHomeroomTeacher] = useState(true);
  const [paperTone, setPaperTone] = useState('white');
  const [uploadError, setUploadError] = useState('');
  const [customBorderImage, setCustomBorderImage] = useState('');

  const borderMenuRef = useRef(null);
  const customBorderInputRef = useRef(null);
  const studentPhotoInputRef = useRef(null);
  const teacherSignatureInputRef = useRef(null);

  const handleStudentSelect = (event) => {
    const studentId = event.target.value;
    const student = students.find((item) => String(item.id) === String(studentId));
    const classroomId = student?.classroom_id || student?.classroom?.id;
    const classroom =
      classrooms.find((item) => String(item.id) === String(classroomId)) || student?.classroom;

    setPrintingCert((currentCert) => (
      currentCert
        ? {
            ...currentCert,
            student_id: studentId,
            student_name: student?.full_name_km || student?.name || student?.full_name_en || '',
            classroom: classroom?.name || '',
            gender: getGenderLabel(student?.gender),
            student_photo: student?.photo || '',
            homeroom_teacher_name: getHomeroomTeacherName(classroom),
          }
        : currentCert
    ));
  };

  const handleDirectorSelect = (event) => {
    const teacherName = event.target.value;
    setPrintingCert((currentCert) => (
      currentCert ? { ...currentCert, teacher_name: teacherName } : currentCert
    ));
  };

  const handleImageUpload = (field) => (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('សូមជ្រើសរើសឯកសាររូបភាព។');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('រូបភាពត្រូវមានទំហំមិនលើស ៥ MB។');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setUploadError('មិនអាចអានឯកសាររូបភាពបានទេ។');
        return;
      }

      setPrintingCert((currentCert) => (
        currentCert ? { ...currentCert, [field]: reader.result } : currentCert
      ));
      if (field === 'student_photo') {
        setShowPhoto(true);
      } else {
        setShowSignatureBlock(true);
      }
      setUploadError('');
    };
    reader.onerror = () => setUploadError('មិនអាចអានឯកសាររូបភាពបានទេ។');
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleFrameUpload = (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('សូមជ្រើសរើសឯកសាររូបភាពស៊ុម។');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('រូបភាពស៊ុមត្រូវមានទំហំមិនលើស ៥ MB។');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setUploadError('មិនអាចអានឯកសាររូបភាពស៊ុមបានទេ។');
        return;
      }

      setCustomBorderImage(reader.result);
      setBorderStyle('custom');
      setUploadError('');
    };
    reader.onerror = () => setUploadError('មិនអាចអានឯកសាររូបភាពស៊ុមបានទេ។');
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleClearImage = (field) => {
    setPrintingCert((currentCert) => (
      currentCert ? { ...currentCert, [field]: '' } : currentCert
    ));
    setUploadError('');
  };

  const handleClearCustomBorder = () => {
    setCustomBorderImage('');
    if (borderStyle === 'custom') {
      setBorderStyle('frame1');
    }
    setUploadError('');
  };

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
  const isLandscape = orientationOverride === 'auto' ? defaultIsLandscape : orientationOverride === 'landscape';

  // 🔥 រង់ចាំ Font Load ចប់សិនទើប Print
  const handlePrintClick = () => {
    document.fonts.ready.then(() => {
      if (typeof executePrint === 'function') {
        executePrint(printingCert, {
          borderStyle,
          isLandscape,
          showPhoto,
          showSignatureBlock,
          showHomeroomTeacher,
          paperTone,
        });
      } else {
        window.print();
      }
    });
  };

  const today = new Date();
  const certificateDate = printingCert.issue_date
    ? new Date(`${printingCert.issue_date}T00:00:00`)
    : today;
  const dateToDisplay = Number.isNaN(certificateDate.getTime()) ? today : certificateDate;
  const day = dateToDisplay.getDate();
  const month = dateToDisplay.getMonth() + 1;
  const year = dateToDisplay.getFullYear();

  const borderOptions = [
    { id: 'frame1', name: '១. ស៊ុមទី១', image: frame1, color: 'border-amber-500' }, 
    { id: 'frame2', name: '២. ស៊ុមទី២', image: frame2, color: 'border-rose-400' },
    { id: 'frame3', name: '៣. ស៊ុមទី៣ (បៃតង)', image: frame3, color: 'border-yellow-500' },
    { id: 'frame4', name: '៤. ស៊ុមទី៤', image: frame4, color: 'border-[#78350f]' },
    ...(customBorderImage
      ? [{ id: 'custom', name: 'ស៊ុមដែលបានបញ្ចូល', image: customBorderImage, color: 'border-blue-500' }]
      : []),
  ];

  const currentBorder = borderOptions.find((b) => b.id === borderStyle) || borderOptions[0];
  const hasSelectedDirector = teachers.some(
    (teacher) => getTeacherDisplayName(teacher) === printingCert.teacher_name
  );
  const paperBgClass = paperTone === 'ivory' ? 'bg-[#fdfaf2]' : 'bg-white';
  const innerPaddingStyle = { padding: isLandscape ? '22mm' : '38mm' };

  const hasCustomFilter =
    borderStyle !== 'frame1' ||
    orientationOverride !== 'auto' ||
    !showPhoto ||
    !showSignatureBlock ||
    !showHomeroomTeacher ||
    paperTone !== 'white';

  const resetAll = () => {
    setBorderStyle('frame1');
    setCustomBorderImage('');
    setOrientationOverride('auto');
    setShowPhoto(true);
    setShowSignatureBlock(true);
    setShowHomeroomTeacher(true);
    setPaperTone('white');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 bg-slate-900/70 backdrop-blur-sm overflow-hidden font-khmer print-overlay">
      
      {/* ===== Print Styles & Font Config ===== */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Moul&family=Battambang:wght@400;700&display=swap');
        
        /* ប្រើ !important ដើម្បីធានាថា Tailwind មិន Override Font */
        .a4-paper { 
          width: ${isLandscape ? '297mm' : '210mm'}; 
          min-height: ${isLandscape ? '210mm' : '297mm'}; 
          color: #111; 
          box-sizing: border-box; 
          font-family: 'Battambang', 'Kantumruy Pro', sans-serif !important; 
        }
        .khmer-title { 
          font-family: 'Moul', 'Battambang', 'Khmer OS Muol Light', serif !important; 
          line-height: 1.5; 
          letter-spacing: 0.01em; 
        }
        .certificate-copy { 
          font-family: 'Battambang', 'Kantumruy Pro', sans-serif !important; 
          line-height: 1.85; 
        }
        .cert-code { 
          font-family: 'Battambang', 'Kantumruy Pro', sans-serif !important; 
          letter-spacing: 0.2px; 
        }

        @media print {
          @page { size: ${isLandscape ? 'A4 landscape' : 'A4 portrait'}; margin: 0; }
          html, body { 
            width: ${isLandscape ? '297mm' : '210mm'}; 
            height: ${isLandscape ? '210mm' : '297mm'}; 
            margin: 0 !important; padding: 0 !important; 
            background: #fff !important; overflow: hidden !important; 
          }
          body * { visibility: hidden !important; }
          .no-print { display: none !important; }
          .print-overlay { 
            position: static !important; padding: 0 !important; 
            background: transparent !important; backdrop-filter: none !important; 
            overflow: visible !important; 
          }
          #printable-certificate, #printable-certificate * { visibility: visible !important; }
          #printable-certificate { 
            position: fixed !important; left: 0 !important; top: 0 !important; 
            width: ${isLandscape ? '297mm' : '210mm'} !important; 
            height: ${isLandscape ? '210mm' : '297mm'} !important; 
            min-height: ${isLandscape ? '210mm' : '297mm'} !important; 
            padding: 0 !important; margin: 0 !important; box-shadow: none !important; 
            border-radius: 0 !important; transform: scale(1) !important; 
            overflow: hidden !important; z-index: 99999 !important; 
            -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; 
          }
        }
      `}</style>

      {/* ===== Modal Container ===== */}
      <div className="bg-white dark:bg-slate-900 w-full h-full max-w-none max-h-screen border-0 shadow-2xl overflow-hidden flex flex-col">
        
        {/* ===== Top Bar ===== */}
        <div className="shrink-0 px-4 py-3 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between no-print">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600/10 text-blue-600 flex items-center justify-center"><Printer className="w-4 h-4" /></div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">ទម្រង់បោះពុម្ពវិញ្ញាបនបត្រ / លិខិតរដ្ឋបាល</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{isLandscape ? 'A4 ដេក (297 × 210 mm)' : 'A4 បញ្ឈរ (210 × 297 mm)'}</p>
            </div>
          </div>
          <button type="button" onClick={() => setPrintingCert(null)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        {/* ===== Filter Option Bar ===== */}
        <div className="px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-col gap-3 no-print z-40 relative">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex h-10 items-center gap-2 px-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
              <UserSquare2 className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
              <select
                aria-label="ជ្រើសរើសសិស្ស"
                value={printingCert.student_id || ''}
                onChange={handleStudentSelect}
                disabled={studentsLoading}
                className="max-w-[190px] min-w-[120px] bg-transparent text-sm font-semibold text-blue-700 dark:text-blue-300 focus:outline-none cursor-pointer"
              >
                <option value="">
                  {studentsLoading ? 'កំពុងផ្ទុក...' : 'ជ្រើសឈ្មោះសិស្ស'}
                </option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.full_name_km || student.name || student.full_name_en || 'គ្មានឈ្មោះ'}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative" ref={borderMenuRef}>
              <button
                type="button"
                onClick={() => setShowBorderMenu(!showBorderMenu)}
                className="inline-flex h-10 items-center gap-2 px-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 text-sm font-bold text-amber-950 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors cursor-pointer"
              >
                <Frame className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                <img
                  src={currentBorder.image}
                  alt=""
                  className="w-8 h-6 rounded border border-amber-300 object-contain bg-white"
                />
                <span>{currentBorder.name}</span>
                <ChevronDown className="w-4 h-4 opacity-70" />
              </button>

              {showBorderMenu && (
                <div className="absolute left-0 mt-1.5 w-64 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl py-1.5 z-50">
                  {borderOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => { setBorderStyle(opt.id); setShowBorderMenu(false); }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/70 flex items-center justify-between cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={opt.image}
                          alt=""
                          className={`w-12 h-8 rounded border ${opt.color} object-contain bg-white`}
                        />
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{opt.name}</span>
                      </div>
                      {borderStyle === opt.id && <Check className="w-4 h-4 text-emerald-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <input
              ref={customBorderInputRef}
              type="file"
              accept="image/*"
              onChange={handleFrameUpload}
              className="sr-only"
              aria-label="បញ្ចូលរូបភាពស៊ុម"
            />
            <button
              type="button"
              onClick={() => customBorderInputRef.current?.click()}
              className="inline-flex h-10 items-center gap-2 px-3.5 rounded-xl border border-amber-200 dark:border-amber-800 text-sm font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors cursor-pointer"
              title="បញ្ចូលរូបភាពស៊ុម"
            >
              <Upload className="w-4 h-4" />
              <span>{customBorderImage ? 'ប្តូរស៊ុម' : 'បញ្ចូលស៊ុម'}</span>
            </button>
            {customBorderImage && (
              <button
                type="button"
                onClick={handleClearCustomBorder}
                className="inline-flex h-10 items-center gap-1.5 px-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                title="លុបស៊ុមដែលបានបញ្ចូល"
              >
                <X className="w-4 h-4" />
                <span>លុបស៊ុម</span>
              </button>
            )}

            <div className="inline-flex h-10 items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {[{ id: 'auto', label: 'ស្វ័យប្រវត្តិ' }, { id: 'landscape', label: 'A4 ដេក' }, { id: 'portrait', label: 'A4 បញ្ឈរ' }].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOrientationOverride(tab.id)}
                  className={`h-8 px-3 rounded-lg text-sm font-semibold transition-all cursor-pointer ${orientationOverride === tab.id ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {hasCustomFilter && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex h-10 items-center gap-1.5 px-3.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer sm:ml-auto"
              >
                <RotateCcw className="w-4 h-4" />
                <span>កំណត់ដើម</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
            <button
              type="button"
              onClick={() => setShowPhoto(!showPhoto)}
              className={`inline-flex h-10 items-center gap-2 px-3.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${showPhoto ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}
            >
              <UserSquare2 className="w-4 h-4" />
              <span>{showPhoto ? 'បង្ហាញរូបថត' : 'លាក់រូបថត'}</span>
            </button>

            <input ref={studentPhotoInputRef} type="file" accept="image/*" onChange={handleImageUpload('student_photo')} className="sr-only" aria-label="បញ្ចូលរូបថតសិស្ស" />
            <button
              type="button"
              onClick={() => studentPhotoInputRef.current?.click()}
              className="inline-flex h-10 items-center gap-2 px-3.5 rounded-xl text-sm font-semibold border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors cursor-pointer"
              title="បញ្ចូលរូបថតសិស្ស"
            >
              <Upload className="w-4 h-4" />
              <span>{printingCert.student_photo ? 'ប្តូររូបថត' : 'បញ្ចូលរូបថត'}</span>
            </button>
            {printingCert.student_photo && (
              <button
                type="button"
                onClick={() => handleClearImage('student_photo')}
                className="inline-flex h-10 items-center gap-1.5 px-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                title="លុបរូបថតសិស្ស"
              >
                <X className="w-4 h-4" />
                <span>លុបរូបថត</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowSignatureBlock(!showSignatureBlock)}
              className={`inline-flex h-10 items-center gap-2 px-3.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${showSignatureBlock ? 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}
            >
              <PenTool className="w-4 h-4" />
              <span>{showSignatureBlock ? 'បង្ហាញហត្ថលេខា' : 'លាក់ហត្ថលេខា'}</span>
            </button>

            <input ref={teacherSignatureInputRef} type="file" accept="image/*" onChange={handleImageUpload('teacher_signature')} className="sr-only" aria-label="បញ្ចូលរូបហត្ថលេខា" />
            <button
              type="button"
              onClick={() => teacherSignatureInputRef.current?.click()}
              className="inline-flex h-10 items-center gap-2 px-3.5 rounded-xl text-sm font-semibold border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors cursor-pointer"
              title="បញ្ចូលរូបហត្ថលេខា"
            >
              <Upload className="w-4 h-4" />
              <span>{printingCert.teacher_signature ? 'ប្តូរហត្ថលេខា' : 'បញ្ចូលហត្ថលេខា'}</span>
            </button>
            {printingCert.teacher_signature && (
              <button
                type="button"
                onClick={() => handleClearImage('teacher_signature')}
                className="inline-flex h-10 items-center gap-1.5 px-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                title="លុបរូបហត្ថលេខា"
              >
                <X className="w-4 h-4" />
                <span>លុបហត្ថលេខា</span>
              </button>
            )}

            <label className="inline-flex h-10 items-center gap-2 rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/70 dark:bg-violet-950/20 px-3">
              <PenTool className="w-4 h-4 shrink-0 text-violet-700 dark:text-violet-300" />
              <span className="text-sm font-semibold text-violet-800 dark:text-violet-200">នាយក</span>
              <select
                value={printingCert.teacher_name || ''}
                onChange={handleDirectorSelect}
                aria-label="ជ្រើសរើសឈ្មោះនាយក"
                className="max-w-[200px] bg-transparent text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
              >
                <option value="">ជ្រើសរើសឈ្មោះនាយក</option>
                {printingCert.teacher_name && !hasSelectedDirector && (
                  <option value={printingCert.teacher_name}>
                    ឈ្មោះបច្ចុប្បន្ន៖ {printingCert.teacher_name}
                  </option>
                )}
                {teachers.map((teacher) => {
                  const name = getTeacherDisplayName(teacher);
                  return name ? (
                    <option key={teacher.id || name} value={name}>{name}</option>
                  ) : null;
                })}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setShowHomeroomTeacher(!showHomeroomTeacher)}
              className={`inline-flex h-10 items-center gap-2 px-3.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${showHomeroomTeacher ? 'bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}
              aria-pressed={showHomeroomTeacher}
            >
              <UserSquare2 className="w-4 h-4" />
              <span>{showHomeroomTeacher ? 'បង្ហាញគ្រូបន្ទប់' : 'លាក់គ្រូបន្ទប់'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPaperTone(paperTone === 'white' ? 'ivory' : 'white')}
              className="inline-flex h-10 items-center gap-2 px-3.5 rounded-xl text-sm font-semibold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <span className={`w-3.5 h-3.5 rounded-full border border-slate-400 ${paperTone === 'ivory' ? 'bg-[#fdfaf2]' : 'bg-white'}`} />
              <span>{paperTone === 'ivory' ? 'ក្រដាសក្រែម' : 'ក្រដាសស'}</span>
            </button>

            {uploadError && (
              <p role="alert" className="basis-full text-sm text-rose-600 dark:text-rose-400">
                {uploadError}
              </p>
            )}
          </div>
        </div>

        {/* ===== Paper Area ===== */}
        <div className="bg-slate-200 dark:bg-slate-950 p-4 sm:p-6 overflow-auto min-h-0 flex-1 flex justify-center">
          
          <div id="printable-certificate" className={`a4-paper ${paperBgClass} shrink-0 shadow-xl origin-top relative ${isLandscape ? 'scale-[0.55] sm:scale-[0.75] md:scale-90' : 'scale-[0.7] sm:scale-[0.85] md:scale-100'}`}>
            
            {/* ១. រូបភាពស៊ុម ដាក់នៅខាងក្រោយគេ (z-0) */}
            <img src={currentBorder.image} alt="Border Background" className="absolute inset-0 w-full h-full object-fill z-0 pointer-events-none" />
            
            {/* ២. ផ្ទៃអត្ថបទ (z-10) */}
            <div style={innerPaddingStyle} className="relative z-10 w-full h-full flex flex-col justify-between">
              
              {isLandscape ? (
                /* ================= LANDSCAPE LAYOUT ================= */
                <>
                  <div className="flex justify-between items-start gap-4 relative z-20">
                    <div className="flex items-start gap-3 text-blue-950" style={{ width: '40%' }}>
                      <div className="certificate-copy text-xs leading-relaxed">
                        <p className="font-bold">ក្រសួងអប់រំ យុវជន និងកីឡា</p>
                        <p>មន្ទីរអប់រំ យុវជន និងកីឡាខេត្តក្រចេះ</p>
                        <p className="font-bold">វិទ្យាល័យ ហ៊ុន សែន ស្នួល</p>
                        <p>លេខ៖ {printingCert.code || '................'}</p>
                      </div>
                    </div>

                    <div className="absolute left-1/2 -translate-x-1/2 text-center text-blue-900">
                      <h2 className="khmer-title text-base">ព្រះរាជាណាចក្រកម្ពុជា</h2>
                      <h3 className="khmer-title text-xs">ជាតិ សាសនា ព្រះមហាក្សត្រ</h3>
                      <div className="w-24 h-[2px] bg-blue-900 mx-auto my-1" />
                    </div>
                  </div>

                  <div className="text-center relative z-20">
                    <h1 className="khmer-title text-2xl text-red-700 font-bold">
                      {printingCert.certificate_type || 'លិខិតបញ្ជាក់ការសិក្សា'}
                    </h1>
                    <p className="font-bold text-blue-950 text-sm mt-1">សូមបញ្ជាក់ថា</p>
                  </div>

                  <div className="certificate-copy text-center space-y-1.5 text-blue-950 relative z-20">
                    <p className="text-sm">សិស្សឈ្មោះ</p>
                    <h2 className="khmer-title text-2xl text-blue-800">{printingCert.student_name || 'ឈ្មោះសិស្ស'}</h2>
                    <div className="flex justify-center gap-8 text-sm">
                      <p>ភេទ៖ <span className="font-bold text-red-700">{printingCert.gender || '................'}</span></p>
                      <p>ថ្នាក់ទី៖ <span className="font-bold">{printingCert.classroom || '................'}</span></p>
                      <p>ឆ្នាំសិក្សា៖ <span className="font-bold">{printingCert.academic_year || '................'}</span></p>
                    </div>
                    {showHomeroomTeacher && (
                      <p className="text-sm">
                        គ្រូបន្ទប់៖ <span className="font-bold">{printingCert.homeroom_teacher_name || '................'}</span>
                      </p>
                    )}
                    <p className="text-sm leading-relaxed">
                      សិស្សខាងលើបានចុះឈ្មោះសិក្សានៅវិទ្យាល័យ ហ៊ុន សែន ស្នួល តាមកម្មវិធីសិក្សារបស់ក្រសួងអប់រំ យុវជន និងកីឡា។
                    </p>
                    <p className="text-sm leading-relaxed">
                      ព័ត៌មានក្នុងលិខិតនេះយោងតាមបញ្ជីរដ្ឋបាល និងឯកសារដែលសាលាបានរក្សាទុក។
                    </p>
                    <p className="font-bold text-sm">
                      លិខិតនេះចេញជូនតាមការស្នើសុំរបស់សាមីខ្លួន ដើម្បីប្រើប្រាស់ជាភស្តុតាងតាមការចាំបាច់។
                    </p>
                  </div>

                  {showPhoto && (
                    <div className="absolute left-1/2 -translate-x-1/2 z-20" style={{ bottom: '30mm' }}>
                      {printingCert.student_photo ? (
                        <img src={printingCert.student_photo} alt="រូបថតសិស្ស" className="w-20 h-28 border-2 border-blue-900 object-cover bg-white shadow-sm" />
                      ) : (
                        <div className="w-20 h-28 border-2 border-blue-900 bg-white/80 flex items-center justify-center text-xs text-slate-500">រូបថត</div>
                      )}
                    </div>
                  )}

                  {showSignatureBlock && (
                    <div className="flex justify-end relative z-20">
                      <div className="text-center" style={{ minWidth: '35%' }}>
                        <p className="text-xs italic text-blue-900">ធ្វើនៅស្នួល, ថ្ងៃទី {day} ខែ {month} ឆ្នាំ {year}</p>
                        <p className="font-bold text-blue-900 text-sm mt-1">នាយកវិទ្យាល័យ</p>
                        <div className="h-10 flex items-center justify-center">
                          {printingCert.teacher_signature ? (
                            <img src={printingCert.teacher_signature} alt="ហត្ថលេខា" className="h-full object-contain mix-blend-multiply" />
                          ) : (
                            <span className="text-slate-300 text-[10px] italic">(ហត្ថលេខា និងត្រា)</span>
                          )}
                        </div>
                        <p className="font-bold text-blue-900 text-sm">{printingCert.teacher_name || 'នាយកវិទ្យាល័យ'}</p>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* ================= PORTRAIT LAYOUT ================= */
                <>
                  <div className="text-center space-y-1 relative z-20">
                    <div className="khmer-title text-lg tracking-wide text-slate-900">ព្រះរាជាណាចក្រកម្ពុជា</div>
                    <div className="khmer-title text-sm tracking-wider text-slate-900">ជាតិ សាសនា ព្រះមហាក្សត្រ</div>
                    <div className="w-32 h-[2px] bg-slate-900 mx-auto mt-2" />
                  </div>

                  <div className="flex items-start justify-between text-xs font-semibold text-slate-700 pt-6 relative z-20 px-2">
                    <div className="space-y-1">
                      <div className="font-bold text-slate-900 text-sm">ក្រសួងអប់រំ យុវជន និងកីឡា</div>
                      <div className="font-bold text-slate-900 text-sm">មន្ទីរអប់រំ យុវជន និងកីឡាខេត្តក្រចេះ</div>
                      <div className="font-bold text-slate-900 text-base mt-1">វិទ្យាល័យ ហ៊ុន សែន ស្នួល</div>
                      <div className="cert-code text-[13px] text-slate-800 mt-3">លេខ៖ <span className="font-bold text-blue-700">{printingCert.code || '០១២ / វ.ស.ស'}</span></div>
                    </div>

                    {showPhoto ? (
                      <div className="w-20 h-28 border-2 border-slate-300 rounded flex items-center justify-center text-slate-400 text-[11px] text-center bg-white/70 overflow-hidden">
                        {printingCert.student_photo ? (
                          <img src={printingCert.student_photo} alt="Student" className="w-full h-full object-cover" />
                        ) : (
                          <span>រូបថត ៤x៦</span>
                        )}
                      </div>
                    ) : <div className="w-20 h-28" />}
                  </div>

                  <div className="text-center pt-8 pb-4 relative z-20">
                    <h2 className="khmer-title text-2xl text-blue-900 underline underline-offset-8 decoration-2 decoration-blue-600">{printingCert.certificate_type}</h2>
                  </div>

                  <div className="text-base leading-loose text-slate-800 space-y-3 px-4 flex-grow relative z-20">
                    <p className="text-justify indent-12">នាយកវិទ្យាល័យ ហ៊ុន សែន ស្នួល សូមបញ្ជាក់ថា៖</p>
                    <div className="bg-white/80 p-5 rounded-xl border border-slate-200 space-y-3 text-base shadow-sm">
                      <div className="grid grid-cols-2 gap-4">
                        <div><span className="text-slate-500">ឈ្មោះសិស្ស៖</span> <strong className="text-slate-900 text-lg">{printingCert.student_name}</strong></div>
                        <div><span className="text-slate-500">ភេទ៖</span> <strong className="text-slate-900">{printingCert.gender || 'ប្រុស'}</strong></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div><span className="text-slate-500">ថ្នាក់រៀន៖</span> <strong className="text-blue-700">ថ្នាក់ទី {printingCert.classroom}</strong></div>
                        <div><span className="text-slate-500">ឆ្នាំសិក្សា៖</span> <strong className="text-slate-900">{printingCert.academic_year || '២០២៥ - ២០២៦'}</strong></div>
                      </div>
                      {showHomeroomTeacher && (
                        <div>
                          <span className="text-slate-500">គ្រូបន្ទប់៖</span>{' '}
                          <strong className="text-slate-900">{printingCert.homeroom_teacher_name || '................'}</strong>
                        </div>
                      )}
                    </div>
                    <p className="text-justify indent-12 text-base text-slate-700 leading-loose mt-4">
                      ពិតជាសិស្សមានឈ្មោះក្នុងបញ្ជីសិក្សា និងកំពុងបំពេញការសិក្សាយ៉ាងខ្ជាប់ខ្ជួននៅក្នុងវិទ្យាល័យ ហ៊ុន សែន ស្នួល ពិតប្រាកដមែន។
                    </p>
                  </div>

                  {showSignatureBlock && (
                    <div className="pt-8 flex justify-end text-base relative z-20 px-4">
                      <div className="text-center space-y-2 flex flex-col items-center">
                        <div className="italic">ធ្វើនៅស្នួល, ថ្ងៃទី {day} ខែ {month} ឆ្នាំ {year}</div>
                        <div className="font-bold text-slate-900 khmer-title text-lg pt-1">នាយកវិទ្យាល័យ</div>
                        <div className="h-20 flex items-center justify-center">
                          {printingCert.teacher_signature ? (
                            <img src={printingCert.teacher_signature} alt="Signature" className="h-full object-contain mix-blend-multiply" />
                          ) : (
                            <span className="text-slate-300 text-xs italic">(ហត្ថលេខា និងត្រា)</span>
                          )}
                        </div>
                        <div className="font-bold text-slate-900 text-lg">{printingCert.teacher_name || 'ម៉ៅ សុខជា'}</div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* ===== Modal Actions ===== */}
        <div className="shrink-0 p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3 no-print">
          <button type="button" onClick={() => setPrintingCert(null)} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors cursor-pointer">បិទ</button>
          <button type="button" onClick={handlePrintClick} className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-500/20 flex items-center gap-2 active:scale-95 transition-all cursor-pointer">
            <Printer className="w-4 h-4" /><span>បោះពុម្ព ({isLandscape ? 'Landscape' : 'Portrait'})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CertificatePrintModal;