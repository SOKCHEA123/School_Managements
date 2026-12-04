import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, Clock, Plus, X, Search, AlertCircle, Save, 
  User, BookOpen, Calendar, FileText, XCircle, Filter, Trash2
} from 'lucide-react';
import { attendanceService, teacherService } from '../../../services';

const TeacherAttendance = () => {
  const [teachers, setTeachers] = useState([]);
  const [teacherRecords, setTeacherRecords] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState(null); // State សម្រាប់ការលុប
  const [isDeleting, setIsDeleting] = useState(false);

  const [newAtt, setNewAtt] = useState({
    name: '',
    subject: 'គណិតវិទ្យា',
    shift: 'ព្រឹក',
    status: 'present',
    time: '07:00 AM',
  });

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [tRes, attRes] = await Promise.all([
        teacherService.getTeachers(),
        attendanceService.getTeacherAttendance(selectedDate),
      ]);
      setTeachers(tRes?.data || (Array.isArray(tRes) ? tRes : []));
      const records = attRes?.data || attRes?.records || [];
      if (records && records.length > 0) {
        setTeacherRecords(records);
      } else {
        setTeacherRecords([
          { id: 1, name: 'លោកគ្រូ សុខ ចាន់ដារ៉ា', subject: 'គណិតវិទ្យា', shift: 'ព្រឹក', time: '06:50 AM', status: 'present' },
          { id: 2, name: 'អ្នកគ្រូ កែវ វិសាល', subject: 'រូបវិទ្យា', shift: 'ព្រឹក', time: '07:10 AM', status: 'late' },
          { id: 3, name: 'លោកគ្រូ ហេង សម្បត្តិ', subject: 'គីមីវិទ្យា', shift: 'រសៀល', time: '01:00 PM', status: 'present' },
          { id: 4, name: 'អ្នកគ្រូ ចាន់ ស្រីនាង', subject: 'អក្សរសាស្ត្រខ្មែរ', shift: 'ព្រឹក', time: '--:--', status: 'permission' },
        ]);
      }
    } catch {
      setTeacherRecords([
        { id: 1, name: 'លោកគ្រូ សុខ ចាន់ដារ៉ា', subject: 'គណិតវិទ្យា', shift: 'ព្រឹក', time: '06:50 AM', status: 'present' },
        { id: 2, name: 'អ្នកគ្រូ កែវ វិសាល', subject: 'រូបវិទ្យា', shift: 'ព្រឹក', time: '07:10 AM', status: 'late' },
        { id: 3, name: 'លោកគ្រូ ហេង សម្បត្តិ', subject: 'គីមីវិទ្យា', shift: 'រសៀល', time: '01:00 PM', status: 'present' },
        { id: 4, name: 'អ្នកគ្រូ ចាន់ ស្រីនាង', subject: 'អក្សរសាស្ត្រខ្មែរ', shift: 'ព្រឹក', time: '--:--', status: 'permission' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      if (newAtt.teacher_id || newAtt.name) {
        await attendanceService.storeTeacherAttendance({
          teacher_id: newAtt.teacher_id || 1,
          date: selectedDate,
          status: newAtt.status,
          time: newAtt.time,
        });
      }
    } catch (err) {
      console.warn('Attendance recorded locally, API error:', err);
    }
    setTeacherRecords([
      ...teacherRecords,
      { id: Date.now(), ...newAtt },
    ]);
    setIsModalOpen(false);
    showMsg('✅ បានកត់ត្រាវត្តមានគ្រូបង្រៀនដោយជោគជ័យ!');
    setNewAtt({ name: '', subject: 'គណិតវិទ្យា', shift: 'ព្រឹក', status: 'present', time: '07:00 AM' });
  };

  // 🔥 មុខងារលុបវត្តមាន
  const confirmDelete = async () => {
    if (!deletingRecord) return;
    setIsDeleting(true);
    try {
      // បើអ្នកមាន API សម្រាប់ Delete សូមដោះ Comment ខាងក្រោមចេញ
      // await attendanceService.deleteTeacherAttendance(deletingRecord.id);
      
      // លុបចេញពី UI ភ្លាមៗ
      setTeacherRecords((prev) => prev.filter((item) => item.id !== deletingRecord.id));
      showMsg('✅ បានលុបកំណត់ត្រាវត្តមានដោយជោគជ័យ!');
      setDeletingRecord(null);
    } catch (err) {
      showMsg('❌ បរាជ័យក្នុងការលុបកំណត់ត្រា');
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = teacherRecords.filter((t) => {
    const name = t.name || '';
    const subject = t.subject || '';
    const matchesSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-6 h-6" strokeWidth={1.8} />
            </span>
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">
              វត្តមានគ្រូបង្រៀន (Teacher Attendance)
            </h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            កត់ត្រាម៉ោងមកដល់ និងការបង្រៀនប្រចាំថ្ងៃរបស់លោកគ្រូ-អ្នកគ្រូ
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="pl-9 pr-3 py-2.5 text-sm bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
            />
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-emerald-500/20 active:scale-95 flex items-center gap-2 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>កត់ត្រាវត្តមាន</span>
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in ${
          message.includes('✅')
            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
            : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
        }`}>
          {message}
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1e293b] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">មកទាន់ពេល</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {teacherRecords.filter((t) => t.status === 'present').length} <span className="text-sm font-medium text-slate-400">នាក់</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1e293b] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">មកយឺត</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
            {teacherRecords.filter((t) => t.status === 'late').length} <span className="text-sm font-medium text-slate-400">នាក់</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1e293b] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">សុំច្បាប់</span>
            <FileText className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            {teacherRecords.filter((t) => t.status === 'permission').length} <span className="text-sm font-medium text-slate-400">នាក់</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1e293b] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">អវត្តមាន</span>
            <XCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
            {teacherRecords.filter((t) => t.status === 'absent').length} <span className="text-sm font-medium text-slate-400">នាក់</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500 dark:text-emerald-400 pointer-events-none" />
          <input
            type="text"
            placeholder="ស្វែងរកតាមឈ្មោះ, មុខវិជ្ជា..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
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
              <option value="present">មកទាន់ពេល</option>
              <option value="late">មកយឺត</option>
              <option value="permission">សុំច្បាប់</option>
              <option value="absent">អវត្តមាន</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
            
            <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-4 text-left">ឈ្មោះគ្រូបង្រៀន</th>
                <th className="px-5 py-4 text-left">មុខវិជ្ជាឯកទេស</th>
                <th className="px-5 py-4 text-center">វេនបង្រៀន</th>
                <th className="px-5 py-4 text-center">ម៉ោងមកដល់</th>
                <th className="px-5 py-4 text-center">ស្ថានភាព</th>
                <th className="px-5 py-4 text-right">សកម្មភាព</th> {/* 🔥 បន្ថែមសកម្មភាព */}
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-500">កំពុងទាញយកទិន្នន័យ...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-500">មិនមានទិន្នន័យវត្តមានទេ</td>
                </tr>
              ) : (
                filtered.map((t, idx) => (
                  <tr key={t.id || idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                    
                    <td className="px-5 py-3 text-left">
                      <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <User className="w-4 h-4 text-blue-500 shrink-0" />
                        {t.name}
                      </div>
                    </td>
                    
                    <td className="px-5 py-3 text-left">
                      <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                        {t.subject || 'ទូទៅ'}
                      </span>
                    </td>
                    
                    <td className="px-5 py-3 text-center">
                      <span className={`inline-flex px-2.5 py-1 rounded-md text-[12px] font-medium ${
                        t.shift === 'ព្រឹក' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400'
                      }`}>
                        {t.shift || 'ព្រឹក'}
                      </span>
                    </td>
                    
                    <td className="px-5 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5 font-mono text-[13px] text-slate-500">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        {t.time || '07:00 AM'}
                      </div>
                    </td>
                    
                    <td className="px-5 py-3 text-center">
                      <span
                        className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                          t.status === 'present'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                            : t.status === 'late'
                            ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                            : t.status === 'permission'
                            ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                            : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                        }`}
                      >
                        {t.status === 'present' && <CheckCircle2 className="w-3 h-3" />}
                        {t.status === 'late' && <Clock className="w-3 h-3" />}
                        {t.status === 'permission' && <FileText className="w-3 h-3" />}
                        {t.status === 'absent' && <XCircle className="w-3 h-3" />}
                        {t.status === 'present' ? 'មកទាន់ពេល' : t.status === 'late' ? 'មកយឺត' : t.status === 'permission' ? 'សុំច្បាប់' : 'អវត្តមាន'}
                      </span>
                    </td>

                    {/* 🔥 ប៊ូតុងលុប */}
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => setDeletingRecord(t)}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
                          title="លុប"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal (Add New Attendance) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-md border border-slate-200 dark:border-slate-800 shadow-2xl transition-all">
            
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  កត់ត្រាវត្តមានគ្រូបង្រៀន
                </h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="p-6 space-y-4 text-[14px]">
              <div>
                <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ឈ្មោះគ្រូបង្រៀន <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <User className="w-4 h-4 text-blue-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    placeholder="លោកគ្រូ សុខ ចាន់ដារ៉ា"
                    value={newAtt.name}
                    onChange={(e) => setNewAtt({ ...newAtt, name: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">មុខវិជ្ជា</label>
                  <div className="relative">
                    <BookOpen className="w-4 h-4 text-amber-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={newAtt.subject}
                      onChange={(e) => setNewAtt({ ...newAtt, subject: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">វេនបង្រៀន</label>
                  <select
                    value={newAtt.shift}
                    onChange={(e) => setNewAtt({ ...newAtt, shift: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 cursor-pointer appearance-none transition-all"
                  >
                    <option value="ព្រឹក">ព្រឹក</option>
                    <option value="រសៀល">រសៀល</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ស្ថានភាព</label>
                  <select
                    value={newAtt.status}
                    onChange={(e) => setNewAtt({ ...newAtt, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 cursor-pointer appearance-none transition-all"
                  >
                    <option value="present">មកទាន់ពេល</option>
                    <option value="late">មកយឺត</option>
                    <option value="permission">សុំច្បាប់</option>
                    <option value="absent">អវត្តមាន</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ម៉ោងមកដល់</label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-indigo-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={newAtt.time}
                      onChange={(e) => setNewAtt({ ...newAtt, time: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-3 pt-5 mt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all cursor-pointer"
                >
                  បោះបង់
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all cursor-pointer flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  រក្សាទុក
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🔥 Modal: បញ្ជាក់ការលុបវត្តមាន */}
      {deletingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-sm shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center transition-all">
            
            <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 flex items-center justify-center mx-auto mb-5 border border-rose-100 dark:border-rose-500/20 shadow-sm">
              <Trash2 className="w-8 h-8 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]" strokeWidth={1.8} />
            </div>
            
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
              បញ្ជាក់ការលុបកំណត់ត្រា
            </h2>
            
            <p className="text-[14px] text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
              តើអ្នកពិតជាចង់លុបកំណត់ត្រាវត្តមានរបស់ <strong className="text-slate-900 dark:text-white font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">"{deletingRecord.name}"</strong> មែនទេ? 
              <br />
              <span className="text-rose-500 dark:text-rose-400 font-medium mt-1 inline-block">
                សកម្មភាពនេះមិនអាចត្រឡប់ក្រោយវិញបានឡើយ។
              </span>
            </p>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingRecord(null)}
                disabled={isDeleting}
                className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all cursor-pointer disabled:opacity-50"
              >
                បោះបង់
              </button>
              
              <button
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[14px] font-semibold transition-all shadow-sm active:scale-95 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                {isDeleting ? 'កំពុងលុប...' : 'យល់ព្រមលុប'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAttendance;