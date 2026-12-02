import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Plus, Trash2, X, Search, Filter, Calendar, School } from 'lucide-react';
import { studentServicesService } from '../../../services';
import DeleteTransferStudent from './DeleteTransferStudent'; // 🔥 ហៅ Modal លុបមកប្រើ

/**
 * Option 3: ការផ្ទេរការសិក្សា (Student Transfer)
 */
const StudentTransfer = () => {
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  // State សម្រាប់គ្រប់គ្រង Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingTransfer, setDeletingTransfer] = useState(null); // 🔥 សម្រាប់ផ្ទុកទិន្នន័យដែលត្រូវលុប

  const [newTransfer, setNewTransfer] = useState({
    student_name: '',
    code: `STU${Date.now().toString().slice(-4)}`,
    type: 'transfer_in',
    school: '',
    classroom: '11A',
    date: new Date().toISOString().split('T')[0],
  });

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  const loadTransfers = async () => {
    setLoading(true);
    try {
      const res = await studentServicesService.getTransfers();
      setTransfers(res?.data || res?.transfers || []);
    } catch (err) {
      console.warn('Failed to load transfers', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransfers();
  }, []);

  const handleCreateTransfer = async (e) => {
    e.preventDefault();
    try {
      await studentServicesService.createTransfer(newTransfer);
      showMsg('✅ បានចុះឈ្មោះផ្ទេរការសិក្សាដោយជោគជ័យ!');
      setIsModalOpen(false);
      setNewTransfer({
        student_name: '',
        code: `STU${Date.now().toString().slice(-4)}`,
        type: 'transfer_in',
        school: '',
        classroom: '11A',
        date: new Date().toISOString().split('T')[0],
      });
      loadTransfers();
    } catch {
      showMsg('❌ បរាជ័យក្នុងការចុះឈ្មោះផ្ទេរ');
    }
  };

  const fallbackTransfers = [
    { id: 1, code: 'STU7590', student_name: 'ម៉ៅ វណ្ណដេត', type: 'transfer_in', school: 'វិទ្យាល័យ ព្រះមហាក្សត្រីយានី (ក្រចេះ)', classroom: '11A', date: '2026-11-01' },
    { id: 2, code: 'STU6820', student_name: 'ចាន់ ស្រីនាង', type: 'transfer_out', school: 'វិទ្យាល័យ ហ៊ុន សែន មិត្តភាព (ភ្នំពេញ)', classroom: '10B', date: '2026-10-25' },
    { id: 3, code: 'STU9142', student_name: 'រ័ត្ន បញ្ញា', type: 'transfer_in', school: 'វិទ្យាល័យ ហ៊ុន សែន ត្បូងឃ្មុំ', classroom: '12A', date: '2026-10-18' },
  ];

  const displayList = (transfers.length > 0 ? transfers : fallbackTransfers).filter((row) => {
    const name = row.student_name || row.name || '';
    const code = row.code || '';
    const school = row.school || '';
    const matchesSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      school.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || row.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-500 dark:text-amber-400 shadow-sm border border-amber-100 dark:border-amber-500/20">
              <ArrowRightLeft className="w-5 h-5 drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]" strokeWidth={2} />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
              ការផ្ទេរការសិក្សា
            </h1>
          </div>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
            កត់ត្រាសិស្សផ្ទេរចូលពីវិទ្យាល័យផ្សេង និងសិស្សផ្ទេរចេញ
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>ចុះឈ្មោះផ្ទេរការសិក្សា</span>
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
            placeholder="ស្វែងរកតាមឈ្មោះ, អត្តលេខ, សាលារៀន..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
            <Filter className="w-4 h-4 text-violet-500 dark:text-violet-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-4"
            >
              <option value="all">ប្រភេទទាំងអស់</option>
              <option value="transfer_in">ផ្ទេរចូល (In)</option>
              <option value="transfer_out">ផ្ទេរចេញ (Out)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
            <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-4 text-left">អត្តលេខ</th>
                <th className="px-5 py-4 text-left">ឈ្មោះសិស្ស</th>
                <th className="px-5 py-4 text-center">ប្រភេទ</th>
                <th className="px-5 py-4 text-left">សាលារៀនប្រភព / គោលដៅ</th>
                <th className="px-5 py-4 text-center">ថ្នាក់រៀន</th>
                <th className="px-5 py-4 text-center">កាលបរិច្ឆេទ</th>
                <th className="px-5 py-4 text-right">សកម្មភាព</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
              {displayList.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                  
                  <td className="px-5 py-3 font-mono text-[13px] font-semibold text-blue-600 dark:text-blue-400 text-left">
                    {row.code || `STU${row.id}`}
                  </td>
                  
                  <td className="px-5 py-3 text-left">
                    <div className="font-bold text-slate-800 dark:text-white">
                      {row.student_name || row.name}
                    </div>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                        row.type === 'transfer_in'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                          : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                      }`}
                    >
                      {row.type === 'transfer_in' ? 'ផ្ទេរចូល' : 'ផ្ទេរចេញ'}
                    </span>
                  </td>
                  
                  <td className="px-5 py-3 text-left">
                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                      <School className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate max-w-[250px]">{row.school}</span>
                    </div>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {row.classroom || row.class}
                    </span>
                  </td>
                  
                  <td className="px-5 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5 font-mono text-[13px] text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                      {row.date}
                    </div>
                  </td>
                  
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end opacity-60 group-hover:opacity-100 transition-opacity">
                      {/* 🔥 កែប៊ូតុងលុប ដើម្បីបើក Modal */}
                      <button
                        onClick={() => setDeletingTransfer(row)}
                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors"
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

      {/* Modal: បង្កើតការផ្ទេរថ្មី */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-md p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl transition-all">
            
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">ចុះឈ្មោះផ្ទេរការសិក្សា</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTransfer} className="space-y-4 mt-5 text-[14px]">
              <div>
                <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ឈ្មោះសិស្ស <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="ឧ. សុខ ចាន់ដារ៉ា"
                  value={newTransfer.student_name}
                  onChange={(e) => setNewTransfer({ ...newTransfer, student_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ប្រភេទ</label>
                  <select
                    value={newTransfer.type}
                    onChange={(e) => setNewTransfer({ ...newTransfer, type: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer appearance-none transition-all"
                  >
                    <option value="transfer_in">ផ្ទេរចូល (Transfer In)</option>
                    <option value="transfer_out">ផ្ទេរចេញ (Transfer Out)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ថ្នាក់រៀន</label>
                  <input
                    type="text"
                    value={newTransfer.classroom}
                    onChange={(e) => setNewTransfer({ ...newTransfer, classroom: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">សាលារៀនប្រភព ឬគោលដៅ <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="ឧ. វិទ្យាល័យ ព្រះមហាក្សត្រីយានី"
                  value={newTransfer.school}
                  onChange={(e) => setNewTransfer({ ...newTransfer, school: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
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
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  រក្សាទុក
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🔥 Modal: លុបការផ្ទេរ */}
      {deletingTransfer && (
        <DeleteTransferStudent
          transfer={deletingTransfer}
          onClose={() => setDeletingTransfer(null)}
          onSuccess={(msg) => {
            showMsg(msg);
            loadTransfers(); // ទាញយកទិន្នន័យឡើងវិញបន្ទាប់ពីលុបរួច
          }}
        />
      )}
    </div>
  );
};

export default StudentTransfer;
