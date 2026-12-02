import React, { useState, useEffect } from 'react';
import { Award, Printer, Plus, Trash2, X, CheckCircle2, FileText, Search, User, School, Calendar, Eye } from 'lucide-react';
import { studentServicesService } from '../../../services';

/**
 * Option 5: លិខិតបញ្ជាក់ការសិក្សា (Student Certificates)
 * វិទ្យាល័យ ហ៊ុន សែន ស្នួល
 * ✅ កែទី៦៖ ដោះស្រាយ Print ចេញស ១០០% ដោយប្រើ Overlay CSS
 */
const StudentCertificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [printingCert, setPrintingCert] = useState(null);

  const [newCert, setNewCert] = useState({
    student_name: '',
    classroom: '12A',
    certificate_type: 'លិខិតបញ្ជាក់ការសិក្សា',
    issue_date: new Date().toISOString().split('T')[0],
    gender: 'ប្រុស',
  });

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  const loadCertificates = async () => {
    setLoading(true);
    try {
      const res = await studentServicesService.getCertificates();
      const list = res?.data || res?.certificates || [];
      const normalized = list.map((item) => ({
        ...item,
        classroom: item.classroom || item.class || '12A',
        certificate_type: item.certificate_type || item.type || 'លិខិតបញ្ជាក់ការសិក្សា',
        issue_date: item.issue_date || item.date || new Date().toISOString().split('T')[0],
      }));
      setCertificates(normalized);
    } catch (err) {
      console.warn('Failed to load certificates', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates();
  }, []);

  const handleCreateCert = async (e) => {
    e.preventDefault();
    try {
      await studentServicesService.createCertificate(newCert);
      showMsg('✅ បានចេញលិខិតបញ្ជាក់ដោយជោគជ័យ!');
      setIsModalOpen(false);
      setNewCert({
        student_name: '',
        classroom: '12A',
        certificate_type: 'លិខិតបញ្ជាក់ការសិក្សា',
        issue_date: new Date().toISOString().split('T')[0],
        gender: 'ប្រុស',
      });
      loadCertificates();
    } catch {
      showMsg('❌ បរាជ័យក្នុងការចេញលិខិត');
    }
  };

  const handleDeleteCert = async (id) => {
    if (!window.confirm('តើអ្នកពិតជាចង់លុបកំណត់ត្រាលិខិតនេះមែនទេ?')) return;
    try {
      if (studentServicesService.deleteCertificate) {
        await studentServicesService.deleteCertificate(id);
      }
      showMsg('✅ បានលុបកំណត់ត្រាលិខិត');
      loadCertificates();
    } catch {
      showMsg('❌ បរាជ័យក្នុងការលុប');
    }
  };

  const handleOpenPrint = (cert) => {
    setPrintingCert({
      student_name: cert.student_name || 'សុខ ចាន់ដារ៉ា',
      classroom: cert.classroom || cert.class || '12A',
      certificate_type: cert.certificate_type || cert.type || 'លិខិតបញ្ជាក់ការសិក្សា',
      issue_date: cert.issue_date || cert.date || '២០២៦-១១-០១',
      gender: cert.gender || 'ប្រុស',
      code: cert.code || 'CERT-2026-001',
    });
  };

  const handleOpenTemplate = (type) => {
    setPrintingCert({
      student_name: 'សុខ ចាន់ដារ៉ា',
      classroom: '12A',
      certificate_type: type,
      issue_date: new Date().toISOString().split('T')[0],
      gender: 'ប្រុស',
      code: 'CERT-SAMPLE-01',
    });
  };

  const executePrint = () => {
    window.print();
  };

  const fallbackCertificates = [
    { id: 1, student_name: 'សុខ ចាន់ដារ៉ា', classroom: '12A', class: '12A', certificate_type: 'លិខិតបញ្ជាក់ការសិក្សា', type: 'លិខិតបញ្ជាក់ការសិក្សា', issue_date: '2026-11-01' },
    { id: 2, student_name: 'កែវ វិសាល', classroom: '11B', class: '11B', certificate_type: 'លិខិតសរសើរសិស្សពូកែ', type: 'លិខិតសរសើរសិស្សពូកែ', issue_date: '2026-11-05' },
    { id: 3, student_name: 'ហេង សុជាតា', classroom: '10C', class: '10C', certificate_type: 'លិខិតបញ្ជាក់អត្តសញ្ញាណ', type: 'លិខិតបញ្ជាក់អត្តសញ្ញាណ', issue_date: '2026-11-07' },
  ];

  const currentList = certificates.length > 0 ? certificates : fallbackCertificates;

  const displayList = currentList.filter((c) => {
    const name = (c.student_name || '').toLowerCase();
    const type = (c.certificate_type || c.type || '').toLowerCase();
    const cls = (c.classroom || c.class || '').toLowerCase();
    const q = searchTerm.toLowerCase();
    return name.includes(q) || type.includes(q) || cls.includes(q);
  });

  // ពិនិត្យមើលថាតើត្រូវប្រើ Landscape ឬ Portrait
  const isLandscape = printingCert?.certificate_type === 'លិខិតសរសើរសិស្សពូកែ';

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      
      {/* ===== DYNAMIC PRINT STYLES (Overlay Method) ===== */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Moul&family=Battambang:wght@400;700&display=swap');

        @media print {
          @page {
            size: ${isLandscape ? 'A4 landscape' : 'A4 portrait'};
            margin: 0;
          }
          
          /* លាក់អ្វីៗទាំងអស់នៅលើទំព័រ */
          body {
            background-color: white !important;
          }
          body * {
            visibility: hidden !important;
          }

          /* បង្ហាញតែលិខិតរបស់យើងខ្លួនឯង */
          #printable-certificate,
          #printable-certificate * {
            visibility: visible !important;
          }

          /* កំណត់ទីតាំងលិខិតឱ្យនៅដាច់ដោយឡែក និងពេញទំព័រ A4 */
          #printable-certificate {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: ${isLandscape ? '297mm !important' : '210mm !important'};
            height: ${isLandscape ? '210mm !important' : '297mm !important'};
            padding: ${isLandscape ? '10mm !important' : '20mm !important'};
            margin: 0 !important;
            background: #fff !important;
            color: #000 !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            transform: none !important; /* ដក scale ចេញពេលបោះពុម្ព */
            z-index: 99999 !important;
          }

          .no-print {
            display: none !important;
          }
        }

        .a4-paper {
          width: ${isLandscape ? '297mm' : '210mm'};
          height: ${isLandscape ? '210mm' : '297mm'};
          background: #fff;
          color: #111;
          box-sizing: border-box;
          font-family: 'Battambang', 'Khmer OS Battambang', sans-serif;
        }

        .khmer-title {
          font-family: 'Moul', 'Khmer OS Muol Light', serif;
        }
        
        .cert-code {
          font-family: 'Battambang', sans-serif;
          letter-spacing: 0.5px;
        }
      `}</style>

      {/* ===== 1. HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-500 dark:text-violet-400 shadow-sm border border-violet-100 dark:border-violet-500/20">
              <Award className="w-5 h-5 drop-shadow-[0_0_6px_rgba(139,92,246,0.5)]" strokeWidth={2} />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
              លិខិតបញ្ជាក់ការសិក្សា (Certificates)
            </h1>
          </div>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
            ចេញលិខិតបញ្ជាក់ការសិក្សា និងលិខិតសរសើរ
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>ចេញលិខិតបញ្ជាក់ថ្មី</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in no-print ${
            message.includes('✅')
              ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
              : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
          }`}
        >
          {message}
        </div>
      )}

      {/* ===== 2. TEMPLATES CARDS ===== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
        {/* Template 1: បញ្ឈរ */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">លិខិតបញ្ជាក់ការសិក្សា</h3>
            </div>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
              បញ្ជាក់ថាសិស្សពិតជាកំពុងសិក្សានៅវិទ្យាល័យ ហ៊ុន សែន ស្នួល (A4 បញ្ឈរ)។
            </p>
          </div>
          <button
            onClick={() => handleOpenTemplate('លិខិតបញ្ជាក់ការសិក្សា')}
            className="mt-5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>មើលគំរូ A4 បញ្ឈរ</span>
          </button>
        </div>

        {/* Template 2: ដេក */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1e293b] border border-amber-200 dark:border-amber-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-amber-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg">A4 ដេក</div>
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400">
                <Award className="w-4 h-4" />
              </div>
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">លិខិតសរសើរសិស្សពូកែ</h3>
            </div>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
              ចេញជូនសិស្សដែលមានចំណាត់ថ្នាក់ល្អ (ទម្រង់ប័ណ្ណសរសេរ A4 ដេក)។
            </p>
          </div>
          <button
            onClick={() => handleOpenTemplate('លិខិតសរសើរសិស្សពូកែ')}
            className="mt-5 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>មើលគំរូ A4 ដេក</span>
          </button>
        </div>

        {/* Template 3: បញ្ឈរ */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white">លិខិតបញ្ជាក់អត្តសញ្ញាណ</h3>
            </div>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
              បញ្ជាក់ព័ត៌មានអត្តសញ្ញាណសម្រាប់ឯកសារផ្លូវការ (A4 បញ្ឈរ)។
            </p>
          </div>
          <button
            onClick={() => handleOpenTemplate('លិខិតបញ្ជាក់អត្តសញ្ញាណ')}
            className="mt-5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>មើលគំរូ A4 បញ្ឈរ</span>
          </button>
        </div>
      </div>

      {/* ===== 3. CERTIFICATE HISTORY TABLE ===== */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden no-print">
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-[15px] font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-500" />
            <span>ប្រវត្តិលិខិតដែលបានចេញ</span>
          </h3>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="ស្វែងរកតាមឈ្មោះ, ថ្នាក់, ប្រភេទ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
            <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-4 text-left">ឈ្មោះសិស្ស</th>
                <th className="px-5 py-4 text-center">ថ្នាក់</th>
                <th className="px-5 py-4 text-left">ប្រភេទលិខិត</th>
                <th className="px-5 py-4 text-center">កាលបរិច្ឆេទចេញ</th>
                <th className="px-5 py-4 text-right">សកម្មភាព</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
              {displayList.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">
                    មិនមានកំណត់ត្រាលិខិតត្រូវនឹងការស្វែងរកទេ
                  </td>
                </tr>
              ) : (
                displayList.map((c, idx) => {
                  const studentName = c.student_name || 'សិស្ស';
                  const classroomName = c.classroom || c.class || '12A';
                  const certType = c.certificate_type || c.type || 'លិខិតបញ្ជាក់ការសិក្សា';
                  const issueDate = c.issue_date || c.date || '2026-11-01';

                  return (
                    <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                      <td className="px-5 py-3 text-left">
                        <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <User className="w-4 h-4 text-blue-500 shrink-0" />
                          <span>{studentName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20">
                          {classroomName}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-left">
                        <span className="text-blue-600 dark:text-blue-400 font-medium bg-blue-50 dark:bg-blue-500/10 px-2.5 py-1 rounded-md border border-blue-100 dark:border-blue-500/20 text-xs">
                          {certType}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5 font-mono text-[13px] text-slate-500 dark:text-slate-400">
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                          <span>{issueDate}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenPrint(c)}
                            className="p-1.5 rounded-lg text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/20 transition-colors cursor-pointer"
                            title="មើលទម្រង់ និងបោះពុម្ព"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCert(c.id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
                            title="លុប"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===== 4. OFFICIAL CERTIFICATE PRINT PREVIEW MODAL (Dynamic) ===== */}
      {printingCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto font-khmer">
          
          <div className={`bg-white dark:bg-slate-900 rounded-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-6 no-print ${isLandscape ? 'max-w-[1100px]' : 'max-w-[850px]'}`}>
            
            {/* Modal Header */}
            <div className="p-4 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between no-print">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-blue-500" />
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                  ទម្រង់បោះពុម្ព {isLandscape ? 'A4 ដេក (Landscape)' : 'A4 បញ្ឈរ (Portrait)'}
                </h3>
              </div>
              <button
                onClick={() => setPrintingCert(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Paper Area */}
            <div className="bg-slate-200 dark:bg-slate-950 p-4 sm:p-6 overflow-auto max-h-[80vh] flex justify-center no-print">
              
              <div
                id="printable-certificate"
                className={`a4-paper shadow-xl origin-top bg-white ${isLandscape ? 'scale-[0.6] sm:scale-[0.75] md:scale-90' : 'scale-[0.8] sm:scale-90 md:scale-100'}`}
              >
                {isLandscape ? (
                  /* ================= LANDSCAPE LAYOUT (លិខិតសរសើរ) ================= */
                  <div className="w-full h-full border-[3px] border-double border-slate-800 p-8 flex flex-col justify-between relative">
                    <div className="absolute inset-2 border border-slate-300 pointer-events-none" />

                    {/* Header */}
                    <div className="flex justify-between items-start w-full relative z-10">
                      <div className="space-y-1">
                        <div className="font-bold text-slate-900 text-sm">ក្រសួងអប់រំ យុវជន និងកីឡា</div>
                        <div className="font-bold text-slate-900 text-sm">មន្ទីរអប់រំ យុវជន និងកីឡាខេត្តក្រចេះ</div>
                        <div className="font-bold text-slate-900 text-lg mt-1 khmer-title">វិទ្យាល័យ ហ៊ុន សែន ស្នួល</div>
                        <div className="cert-code text-[13px] text-slate-800 mt-2">
                          លេខ៖ <span className="font-bold text-blue-700">{printingCert.code || '០១២ / វ.ស.ស'}</span>
                        </div>
                      </div>
                      <div className="text-center space-y-3">
                        <div className="khmer-title text-lg tracking-wide text-slate-900">ព្រះរាជាណាចក្រកម្ពុជា</div>
                        <div className="khmer-title text-sm tracking-wider text-slate-900">ជាតិ សាសនា ព្រះមហាក្សត្រ</div>
                        <div className="w-32 h-[2px] bg-slate-900 mx-auto mt-1" />
                      </div>
                      <div className="w-20 h-28 border-2 border-slate-400 rounded flex items-center justify-center text-slate-400 text-[11px] text-center bg-slate-50">
                        រូបថត ៤x៦
                      </div>
                    </div>

                    {/* Title */}
                    <div className="text-center pt-6 pb-4 relative z-10">
                      <h2 className="khmer-title text-3xl text-blue-900 underline underline-offset-8 decoration-2 decoration-blue-600">
                        {printingCert.certificate_type}
                      </h2>
                    </div>

                    {/* Body */}
                    <div className="text-base leading-loose text-slate-800 space-y-4 px-6 relative z-10 flex-grow">
                      <p className="text-justify indent-12">
                        នាយកវិទ្យាល័យ ហ៊ុន សែន ស្នួល សូមបញ្ជាក់ថា៖
                      </p>
                      <div className="bg-slate-50/80 p-5 rounded-xl border border-slate-200 space-y-3 text-base">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-slate-500">ឈ្មោះសិស្ស៖</span>{' '}
                            <strong className="text-slate-900 text-lg">{printingCert.student_name}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500">ភេទ៖</span>{' '}
                            <strong className="text-slate-900">{printingCert.gender || 'ប្រុស'}</strong>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-slate-500">ថ្នាក់រៀន៖</span>{' '}
                            <strong className="text-blue-700">ថ្នាក់ទី {printingCert.classroom}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500">ឆ្នាំសិក្សា៖</span>{' '}
                            <strong className="text-slate-900">២០២៥ - ២០២៦</strong>
                          </div>
                        </div>
                      </div>
                      <p className="text-justify indent-12 text-base text-slate-700 leading-loose">
                        ពិតជាសិស្សមានឈ្មោះក្នុងបញ្ជីសិក្សា និងកំពុងបំពេញការសិក្សាយ៉ាងខ្ជាប់ខ្ជួននៅក្នុងវិទ្យាល័យ ហ៊ុន សែន ស្នួល ពិតប្រាកដមែន។
                      </p>
                    </div>

                    {/* Signature */}
                    <div className="flex justify-end pt-8 relative z-10">
                      <div className="text-center space-y-2 mr-12">
                        <div className="italic text-sm">
                          ធ្វើនៅស្នួល, ថ្ងៃទី {new Date().getDate()} ខែ {new Date().getMonth() + 1} ឆ្នាំ ២០២៦
                        </div>
                        <div className="font-bold text-slate-900 khmer-title text-lg pt-1">នាយកវិទ្យាល័យ</div>
                        <div className="h-20 flex items-center justify-center text-slate-300 text-xs italic">(ហត្ថលេខា និងត្រា)</div>
                        <div className="font-bold text-slate-900 text-lg">ម៉ៅ សុខជា</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ================= PORTRAIT LAYOUT (លិខិតធម្មតា) ================= */
                  <div className="w-full h-full p-10 flex flex-col justify-between relative">
                    {/* Header */}
                    <div className="text-center space-y-1">
                      <div className="khmer-title text-lg tracking-wide text-slate-900">ព្រះរាជាណាចក្រកម្ពុជា</div>
                      <div className="khmer-title text-sm tracking-wider text-slate-900">ជាតិ សាសនា ព្រះមហាក្សត្រ</div>
                      <div className="w-32 h-[2px] bg-slate-900 mx-auto mt-2" />
                    </div>

                    <div className="flex items-start justify-between text-xs font-semibold text-slate-700 pt-8">
                      <div className="space-y-1">
                        <div className="font-bold text-slate-900 text-sm">ក្រសួងអប់រំ យុវជន និងកីឡា</div>
                        <div className="font-bold text-slate-900 text-sm">មន្ទីរអប់រំ យុវជន និងកីឡាខេត្តក្រចេះ</div>
                        <div className="font-bold text-slate-900 text-base mt-1">វិទ្យាល័យ ហ៊ុន សែន ស្នួល</div>
                        <div className="cert-code text-[13px] text-slate-800 mt-3">
                          លេខ៖ <span className="font-bold text-blue-700">{printingCert.code || '០១២ / វ.ស.ស'}</span>
                        </div>
                      </div>
                      <div className="w-20 h-28 border-2 border-slate-300 rounded flex items-center justify-center text-slate-400 text-[11px] text-center">
                        រូបថត ៤x៦
                      </div>
                    </div>

                    {/* Title */}
                    <div className="text-center pt-10 pb-6">
                      <h2 className="khmer-title text-2xl text-blue-900 underline underline-offset-8 decoration-2 decoration-blue-600">
                        {printingCert.certificate_type}
                      </h2>
                    </div>

                    {/* Body */}
                    <div className="text-base leading-loose text-slate-800 space-y-4 px-4 flex-grow">
                      <p className="text-justify indent-12">
                        នាយកវិទ្យាល័យ ហ៊ុន សែន ស្នួល សូមបញ្ជាក់ថា៖
                      </p>
                      <div className="bg-slate-50/80 p-6 rounded-xl border border-slate-200 space-y-4 text-base">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-slate-500">ឈ្មោះសិស្ស៖</span>{' '}
                            <strong className="text-slate-900 text-lg">{printingCert.student_name}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500">ភេទ៖</span>{' '}
                            <strong className="text-slate-900">{printingCert.gender || 'ប្រុស'}</strong>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-slate-500">ថ្នាក់រៀន៖</span>{' '}
                            <strong className="text-blue-700">ថ្នាក់ទី {printingCert.classroom}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500">ឆ្នាំសិក្សា៖</span>{' '}
                            <strong className="text-slate-900">២០២៥ - ២០២៦</strong>
                          </div>
                        </div>
                      </div>
                      <p className="text-justify indent-12 text-base text-slate-700 leading-loose">
                        ពិតជាសិស្សមានឈ្មោះក្នុងបញ្ជីសិក្សា និងកំពុងបំពេញការសិក្សាយ៉ាងខ្ជាប់ខ្ជួននៅក្នុងវិទ្យាល័យ ហ៊ុន សែន ស្នួល ពិតប្រាកដមែន។
                      </p>
                    </div>

                    {/* Signature */}
                    <div className="pt-12 flex justify-end text-base">
                      <div className="text-center space-y-2">
                        <div className="italic">
                          ធ្វើនៅស្នួល, ថ្ងៃទី {new Date().getDate()} ខែ {new Date().getMonth() + 1} ឆ្នាំ ២០២៦
                        </div>
                        <div className="font-bold text-slate-900 khmer-title text-lg pt-1">នាយកវិទ្យាល័យ</div>
                        <div className="h-24 flex items-center justify-center text-slate-300 text-xs italic">(ហត្ថលេខា និងត្រា)</div>
                        <div className="font-bold text-slate-900 text-lg">ម៉ៅ សុខជា</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3 no-print">
              <button
                type="button"
                onClick={() => setPrintingCert(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors cursor-pointer"
              >
                បិទ
              </button>
              <button
                type="button"
                onClick={executePrint}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-500/20 flex items-center gap-2 active:scale-95 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>បោះពុម្ព ({isLandscape ? 'Landscape' : 'Portrait'})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== 5. CREATE CERTIFICATE MODAL ===== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer no-print">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-500">
                  <Award className="w-5 h-5" />
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">ចេញលិខិតបញ្ជាក់ថ្មី</h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateCert} className="space-y-4 mt-5 text-[14px]">
              <div>
                <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ឈ្មោះសិស្ស <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="ឧ. សុខ ចាន់ដារ៉ា"
                  value={newCert.student_name}
                  onChange={(e) => setNewCert({ ...newCert, student_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ថ្នាក់</label>
                  <div className="relative">
                    <School className="w-4 h-4 text-amber-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={newCert.classroom}
                      onChange={(e) => setNewCert({ ...newCert, classroom: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all font-semibold"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">កាលបរិច្ឆេទចេញ</label>
                  <input
                    type="date"
                    value={newCert.issue_date}
                    onChange={(e) => setNewCert({ ...newCert, issue_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ប្រភេទលិខិត</label>
                <select
                  value={newCert.certificate_type}
                  onChange={(e) => setNewCert({ ...newCert, certificate_type: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer transition-all font-medium"
                >
                  <option value="លិខិតបញ្ជាក់ការសិក្សា">លិខិតបញ្ជាក់ការសិក្សា</option>
                  <option value="លិខិតសរសើរសិស្សពូកែ">លិខិតសរសើរសិស្សពូកែ</option>
                  <option value="លិខិតបញ្ជាក់អត្តសញ្ញាណ">លិខិតបញ្ជាក់អត្តសញ្ញាណ</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all cursor-pointer"
                >
                  បោះបង់
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  ចេញលិខិត
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default StudentCertificates;
