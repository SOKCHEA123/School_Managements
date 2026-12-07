import React, { useState, useEffect } from 'react';
import { FolderOpen, FileCheck, AlertCircle, Upload, CheckCircle2, Search, Filter, User, School, FileText } from 'lucide-react';
import { studentServicesService } from '../../../../services';

/**
 * Option 6: សំណុំឯកសារសិស្ស (Student Documents)
 */
const StudentDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const res = await studentServicesService.getDocuments();
      setDocuments(res?.data || res?.documents || []);
    } catch (err) {
      console.warn('Failed to load documents', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const fallbackDocuments = [
    { id: 1, student_name: 'សុខ ចាន់ដារ៉ា', classroom: '12A', birth_certificate: true, residence_book: true, diploma: true, status: 'complete' },
    { id: 2, student_name: 'កែវ វិសាល', classroom: '11B', birth_certificate: true, residence_book: false, diploma: true, status: 'pending' },
    { id: 3, student_name: 'ម៉ៅ វណ្ណដេត', classroom: '11A', birth_certificate: true, residence_book: true, diploma: true, status: 'complete' },
    { id: 4, student_name: 'ចាន់ ស្រីនាង', classroom: '10B', birth_certificate: true, residence_book: true, diploma: false, status: 'pending' },
    { id: 5, student_name: 'រ័ត្ន បញ្ញា', classroom: '12A', birth_certificate: false, residence_book: true, diploma: true, status: 'missing' },
  ];

  const displayList = (documents.length > 0 ? documents : fallbackDocuments).filter((doc) => {
    const name = doc.student_name || '';
    const classroom = doc.classroom || '';
    const matchesSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      classroom.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-500/10 text-teal-500 dark:text-teal-400 shadow-sm border border-teal-100 dark:border-teal-500/20">
              <FolderOpen className="w-5 h-5 drop-shadow-[0_0_6px_rgba(20,184,166,0.5)]" strokeWidth={2} />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
              សំណុំឯកសារសិស្ស
            </h1>
          </div>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
            គ្រប់គ្រងសំបុត្រកំណើត សៀវភៅស្នាក់នៅ និងសញ្ញាបត្របឋម/ឌីប្លូមរបស់សិស្ស
          </p>
        </div>

        <button
          onClick={() => showMsg('✅ បានទាញយករបាយការណ៍ស្ថានភាពឯកសាររួចរាល់')}
          className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          <FileCheck className="w-4 h-4" strokeWidth={2.5} />
          <span>ផ្ទៀងផ្ទាត់ឯកសារសរុប</span>
        </button>
      </div>

      {/* Alert Messages */}
      {message && (
        <div className="p-4 rounded-xl text-[13px] font-semibold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {message}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* សំបុត្រកំណើត */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-500 dark:text-slate-400">សំបុត្រកំណើតដែលបានផ្ទៀងផ្ទាត់</span>
            <span className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
            </span>
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-3">
            842 <span className="text-sm font-medium text-slate-400">/ 850 ច្បាប់</span>
          </div>
          <div className="text-[12px] text-emerald-600/80 dark:text-emerald-500/80 mt-1 font-medium flex items-center gap-1">
            <FileText className="w-3 h-3" /> 99.0% នៃសិស្សទាំងអស់
          </div>
        </div>

        {/* សញ្ញាបត្រ */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-500 dark:text-slate-400">សញ្ញាបត្របឋមសិក្សា / ឌីប្លូម</span>
            <span className="p-2 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20">
              <FileCheck className="w-4 h-4" strokeWidth={2} />
            </span>
          </div>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-3">
            830 <span className="text-sm font-medium text-slate-400">ច្បាប់</span>
          </div>
          <div className="text-[12px] text-blue-600/80 dark:text-blue-500/80 mt-1 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> 97.6% បានផ្ទៀងផ្ទាត់
          </div>
        </div>

        {/* ឯកសារនៅខ្វះ */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-500 dark:text-slate-400">ឯកសារនៅខ្វះ (Pending)</span>
            <span className="p-2 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-100 dark:border-rose-500/20">
              <AlertCircle className="w-4 h-4" strokeWidth={2} />
            </span>
          </div>
          <div className="text-2xl font-black text-rose-500 mt-3">
            8 <span className="text-sm font-medium text-slate-400">សំណុំរឿង</span>
          </div>
          <div className="text-[12px] text-rose-500/80 mt-1 font-medium">
            ទាមទារការជូនដំណឹងទៅអាណាព្យាបាល
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-teal-500 dark:text-teal-400 pointer-events-none" />
          <input
            type="text"
            placeholder="ស្វែងរកតាមឈ្មោះសិស្ស, ថ្នាក់..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
            <Filter className="w-4 h-4 text-violet-500 dark:text-violet-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-4"
            >
              <option value="all">ស្ថានភាពទាំងអស់</option>
              <option value="complete">គ្រប់គ្រាន់ (Complete)</option>
              <option value="pending">ខ្វះខ្លះ (Pending)</option>
              <option value="missing">មិនទាន់មាន (Missing)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
            
            {/* 🔥 THEAD ដែលមានពណ៌ដូច AllStudents */}
            <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-4 text-left">ឈ្មោះសិស្ស</th>
                <th className="px-5 py-4 text-center">ថ្នាក់រៀន</th>
                <th className="px-5 py-4 text-center">សំបុត្រកំណើត</th>
                <th className="px-5 py-4 text-center">សៀវភៅស្នាក់នៅ</th>
                <th className="px-5 py-4 text-center">សញ្ញាបត្រ</th>
                <th className="px-5 py-4 text-center">ស្ថានភាព</th>
                <th className="px-5 py-4 text-right">សកម្មភាព</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
              {displayList.map((doc, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                  
                  <td className="px-5 py-3 text-left">
                    <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-500 shrink-0" />
                      {doc.student_name}
                    </div>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                      <School className="w-3.5 h-3.5 text-amber-500" />
                      {doc.classroom}
                    </div>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    {doc.birth_certificate ? (
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                        ✓ មាន
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20">
                        ✗ ខ្វះ
                      </span>
                    )}
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    {doc.residence_book ? (
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                        ✓ មាន
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20">
                        ✗ ខ្វះ
                      </span>
                    )}
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    {doc.diploma ? (
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                        ✓ មាន
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20">
                        ✗ ខ្វះ
                      </span>
                    )}
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                        doc.status === 'complete'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                          : doc.status === 'pending'
                          ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                          : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                      }`}
                    >
                      {doc.status === 'complete' ? 'គ្រប់គ្រាន់' : doc.status === 'pending' ? 'នៅខ្វះខ្លះ' : 'មិនទាន់មាន'}
                    </span>
                  </td>
                  
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end opacity-60 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => showMsg(`បានបើកផ្ទាំងផ្ទុកឡើងឯកសារសម្រាប់ ${doc.student_name}`)}
                        className="px-2.5 py-1.5 rounded-lg text-teal-600 bg-teal-50 hover:bg-teal-100 dark:text-teal-400 dark:bg-teal-500/10 dark:hover:bg-teal-500/20 border border-teal-200 dark:border-teal-500/20 transition-colors flex items-center gap-1.5 text-[12px] font-semibold"
                        title="ផ្ទុកឡើង"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>ផ្ទុកឡើង</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentDocuments;
