import React, { useState, useEffect } from 'react';
import { ShieldAlert, Plus, Trash2, X, Search, Filter, AlertTriangle, Calendar, User, School } from 'lucide-react';
import { studentServicesService } from '../../../services';
import DeleteDiscipline from './DeleteDiscipline'; // 1. Import Modal លុបកំណត់ត្រាវិន័យ

/**
 * Option 4: វិន័យ & ការព្រមាន (Student Discipline)
 */
const StudentDiscipline = () => {
  const [disciplines, setDisciplines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingDiscipline, setDeletingDiscipline] = useState(null); // 2. State សម្រាប់ផ្ទុកទិន្នន័យដែលត្រូវលុប
  const [newDiscipline, setNewDiscipline] = useState({
    student_name: '',
    classroom: '12A',
    infraction: '',
    severity: 'ស្រាល',
    date: new Date().toISOString().split('T')[0],
  });

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  const loadDisciplines = async () => {
    setLoading(true);
    try {
      const res = await studentServicesService.getDisciplines();
      setDisciplines(res?.data || res?.disciplines || []);
    } catch (err) {
      console.warn('Failed to load disciplines', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDisciplines();
  }, []);

  const handleCreateDiscipline = async (e) => {
    e.preventDefault();
    try {
      await studentServicesService.createDiscipline(newDiscipline);
      showMsg('✅ បានកត់ត្រាកំហុសវិន័យដោយជោគជ័យ!');
      setIsModalOpen(false);
      setNewDiscipline({
        student_name: '',
        classroom: '12A',
        infraction: '',
        severity: 'ស្រាល',
        date: new Date().toISOString().split('T')[0],
      });
      loadDisciplines();
    } catch {
      showMsg('❌ បរាជ័យក្នុងការកត់ត្រាវិន័យ');
    }
  };

  const fallbackDisciplines = [
    { id: 1, student_name: 'សុខ ចាន់ដារ៉ា', classroom: '12A', infraction: 'គេចសាលាម៉ោងទី ៣', severity: 'ស្រាល', date: '2026-11-05', status: 'warned' },
    { id: 2, student_name: 'កែវ វិសាល', classroom: '11B', infraction: 'មិនពាក់ឯកសណ្ឋានសាលា', severity: 'ស្រាល', date: '2026-11-06', status: 'resolved' },
    { id: 3, student_name: 'ជា សុភ័ក្ត្រ', classroom: '10A', infraction: 'ឈ្លោះប្រកែកគ្នាក្នុងម៉ោងសម្រាក', severity: 'មធ្យម', date: '2026-11-02', status: 'warned' },
  ];

  const displayList = (disciplines.length > 0 ? disciplines : fallbackDisciplines).filter((item) => {
    const name = item.student_name || '';
    const infraction = item.infraction || '';
    const matchesSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      infraction.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = severityFilter === 'all' || item.severity === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 shadow-sm border border-rose-100 dark:border-rose-500/20">
              <ShieldAlert className="w-5 h-5 drop-shadow-[0_0_6px_rgba(244,63,94,0.5)]" strokeWidth={2} />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
              វិន័យ & ការព្រមាន
            </h1>
          </div>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
            កត់ត្រាករណីល្មើសវិន័យសាលា ការអញ្ជើញអាណាព្យាបាល និងកិច្ចសន្យាកែលម្អ
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>កត់ត្រាកំហុសវិន័យ</span>
        </button>
      </div>

      {/* Alert Messages */}
      {message && (
        <div
          className={`p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in ${
            message.includes('✅')
              ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
              : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
          }`}
        >
          {message}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-blue-500 dark:text-blue-400 pointer-events-none" />
          <input
            type="text"
            placeholder="ស្វែងរកតាមឈ្មោះសិស្ស, បទល្មើស..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
            <Filter className="w-4 h-4 text-violet-500 dark:text-violet-400" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-4"
            >
              <option value="all">កម្រិតទាំងអស់</option>
              <option value="ស្រាល">ស្រាល</option>
              <option value="មធ្យម">មធ្យម</option>
              <option value="ធ្ងន់">ធ្ងន់</option>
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
                <th className="px-5 py-4 text-center">ថ្នាក់</th>
                <th className="px-5 py-4 text-left">ប្រភេទបទល្មើស</th>
                <th className="px-5 py-4 text-center">កម្រិតធ្ងន់ធ្ងរ</th>
                <th className="px-5 py-4 text-center">កាលបរិច្ឆេទ</th>
                <th className="px-5 py-4 text-center">ស្ថានភាព</th>
                <th className="px-5 py-4 text-right">សកម្មភាព</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
              {displayList.map((d, idx) => (
                <tr key={d.id || idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                  
                  <td className="px-5 py-3 text-left">
                    <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-500 shrink-0" />
                      {d.student_name}
                    </div>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {d.classroom}
                    </span>
                  </td>
                  
                  <td className="px-5 py-3 text-left">
                    <span className="text-rose-600 dark:text-rose-400 font-medium bg-rose-50 dark:bg-rose-500/10 px-2.5 py-1 rounded-md border border-rose-100 dark:border-rose-500/20">
                      {d.infraction}
                    </span>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                        d.severity === 'ធ្ងន់'
                          ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                          : d.severity === 'មធ្យម'
                          ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                          : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                      }`}
                    >
                      {d.severity === 'ធ្ងន់' ? <AlertTriangle className="w-3 h-3 mr-1" /> : null}
                      {d.severity}
                    </span>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5 font-mono text-[13px] text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                      {d.date}
                    </div>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                        d.status === 'resolved'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                          : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${d.status === 'resolved' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      {d.status === 'resolved' ? 'ដោះស្រាយរួច' : 'បានព្រមាន'}
                    </span>
                  </td>
                  
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end opacity-60 group-hover:opacity-100 transition-opacity">
                      {/* 3. ប្តូរ onClick ទៅកាន់ setDeletingDiscipline(d) */}
                      <button
                        onClick={() => setDeletingDiscipline(d)}
                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
                        title="លុប"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Discipline */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-md p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl transition-all">
            
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-500" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">កត់ត្រាកំហុសវិន័យ</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateDiscipline} className="space-y-4 mt-5 text-[14px]">
           
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ថ្នាក់</label>
                  <div className="relative">
                    <School className="w-4 h-4 text-amber-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={newDiscipline.classroom}
                      onChange={(e) => setNewDiscipline({ ...newDiscipline, classroom: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">កម្រិតធ្ងន់ធ្ងរ</label>
                  <select
                    value={newDiscipline.severity}
                    onChange={(e) => setNewDiscipline({ ...newDiscipline, severity: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 cursor-pointer appearance-none transition-all"
                  >
                    <option value="ស្រាល">ស្រាល</option>
                    <option value="មធ្យម">មធ្យម</option>
                    <option value="ធ្ងន់">ធ្ងន់</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">បទល្មើស <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="ឧ. គេចសាលាម៉ោងទី ៣"
                  value={newDiscipline.infraction}
                  onChange={(e) => setNewDiscipline({ ...newDiscipline, infraction: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 transition-all"
                />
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
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  រក្សាទុក
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Modal លុបកំណត់ត្រាវិន័យ */}
      {deletingDiscipline && (
        <DeleteDiscipline
          discipline={deletingDiscipline}
          onClose={() => setDeletingDiscipline(null)}
          onSuccess={(msg) => {
            showMsg(msg);
            loadDisciplines(); // ទាញយកទិន្នន័យឡើងវិញ
          }}
        />
      )}
    </div>
  );
};

export default StudentDiscipline;
