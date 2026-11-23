import React, { useEffect, useState } from 'react';
import {
  Users,
  UserCheck,
  Plus,
  Search,
  Phone,
  Mail,
  GraduationCap,
  School,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  X,
  Filter,
} from 'lucide-react';
import { teacherService, academicService } from '../../services';
import { useApp } from '../../context/AppContext';
import Delete from './Delect';  // 🔥 1. Import Modal លុប

const TeacherList = () => {
  const { lang } = useApp();
  const [teachers, setTeachers] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('all');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  
  // 🔥 2. State សម្រាប់ផ្ទុកទិន្នន័យគ្រូដែលត្រូវលុប
  const [deletingTeacher, setDeletingTeacher] = useState(null);

  const [formData, setFormData] = useState({
    teacher_code: `TCH${Date.now().toString().slice(-4)}`,
    full_name_km: '',
    full_name_en: '',
    gender: 'male',
    phone: '',
    email: '',
    classroom_id: '',
  });

  const showMsg = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3500);
  };

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const [tRes, cRes] = await Promise.all([
        teacherService.getTeachers(),
        academicService.getClassrooms(),
      ]);
      setTeachers(tRes?.data || (Array.isArray(tRes) ? tRes : []));
      setClassrooms(cRes?.data || (Array.isArray(cRes) ? cRes : []));
    } catch {
      setError('មិនអាចទាញយកទិន្នន័យគ្រូបង្រៀនបានទេ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingTeacher) {
        await teacherService.updateTeacher(editingTeacher.id, formData);
        if (formData.classroom_id) {
          await teacherService.assignHomeroom(editingTeacher.id, formData.classroom_id);
        }
        showMsg('✅ បានកែប្រែទិន្នន័យគ្រូបង្រៀនដោយជោគជ័យ!');
      } else {
        await teacherService.createTeacher(formData);
        showMsg('✅ បានបន្ថែមគ្រូបង្រៀនដោយជោគជ័យ!');
      }
      setIsModalOpen(false);
      setEditingTeacher(null);
      setFormData({
        teacher_code: `TCH${Date.now().toString().slice(-4)}`,
        full_name_km: '',
        full_name_en: '',
        gender: 'male',
        phone: '',
        email: '',
        classroom_id: '',
      });
      fetchTeachers();
    } catch (err) {
      setError(err.response?.data?.message || 'បរាជ័យក្នុងការរក្សាទុក');
    }
  };

  const handleEdit = (t) => {
    setEditingTeacher(t);
    setFormData({
      teacher_code: t.teacher_code || '',
      full_name_km: t.full_name_km || '',
      full_name_en: t.full_name_en || '',
      gender: t.gender || 'male',
      phone: t.phone || '',
      email: t.user?.email || '',
      classroom_id: t.homeroom_classroom?.id || t.classroom_id || '',
    });
    setIsModalOpen(true);
  };

  // 🔥 3. ប្តូរ Function លុប ទៅជាការបើក Modal ជំនួសឱ្យ window.confirm
  const handleOpenDelete = (t) => {
    setDeletingTeacher(t);
  };

  // 🔥 4. បង្កើត Function សម្រាប់ហៅ API លុបពិតប្រាកដ (ហៅពី Modal)
  const executeDelete = async () => {
    if (!deletingTeacher) return;
    try {
      await teacherService.deleteTeacher(deletingTeacher.id);
      showMsg('✅ បានលុបគ្រូបង្រៀនដោយជោគជ័យ');
      setDeletingTeacher(null); // បិទ Modal
      fetchTeachers(); // ទាញយកទិន្នន័យថ្មី
    } catch {
      setError('បរាជ័យក្នុងការលុប');
      setDeletingTeacher(null);
    }
  };

  const filteredTeachers = teachers.filter((t) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      t.full_name_km?.toLowerCase().includes(q) ||
      t.full_name_en?.toLowerCase().includes(q) ||
      t.teacher_code?.toLowerCase().includes(q) ||
      t.phone?.includes(q);
    const matchesGender = genderFilter === 'all' || t.gender === genderFilter;
    return matchesSearch && matchesGender;
  });

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 shadow-sm border border-blue-100 dark:border-blue-500/20">
              <GraduationCap className="w-5 h-5 drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]" strokeWidth={2} />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-2">
              {lang === 'KH' ? 'ការគ្រប់គ្រងគ្រូបង្រៀន' : 'Teacher Management'}
              <span className="text-[11px] bg-blue-500/15 text-blue-600 dark:text-blue-400 px-2.5 py-0.5 rounded-full font-semibold border border-blue-500/20">
                {lang === 'KH' ? `សរុប ${teachers.length} នាក់` : `Total ${teachers.length}`}
              </span>
            </h1>
          </div>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
            គ្រប់គ្រងបញ្ជីឈ្មោះគ្រូបង្រៀន បន្ទុកថ្នាក់ និងព័ត៌មានទំនាក់ទំនង
          </p>
        </div>

        <button
          onClick={() => {
            setEditingTeacher(null);
            setFormData({
              teacher_code: `TCH${Date.now().toString().slice(-4)}`,
              full_name_km: '',
              full_name_en: '',
              gender: 'male',
              phone: '',
              email: '',
              classroom_id: '',
            });
            setIsModalOpen(true);
          }}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>បន្ថែមគ្រូថ្មី</span>
        </button>
      </div>

      {/* Alert Messages */}
      {success && (
        <div className="p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
          <CheckCircle2 className="w-5 h-5" />
          {success}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-blue-500 dark:text-blue-400 pointer-events-none" />
          <input
            type="text"
            placeholder="ស្វែងរកតាមឈ្មោះគ្រូ, អត្តលេខ, ឬលេខទូរស័ព្ទ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
            <Filter className="w-4 h-4 text-violet-500 dark:text-violet-400" />
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-4"
            >
              <option value="all">ភេទទាំងអស់</option>
              <option value="male">ប្រុស</option>
              <option value="female">ស្រី</option>
            </select>
          </div>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-[14px] flex items-center gap-1.5 cursor-pointer transition-colors hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>សម្អាត</span>
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-20 text-center text-slate-400 text-sm animate-pulse">កំពុងទាញយកទិន្នន័យ...</div>
        ) : filteredTeachers.length === 0 ? (
          <div className="py-20 text-center text-slate-400 text-sm">មិនមានទិន្នន័យគ្រូបង្រៀនឡើយ</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
              
              <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-4 text-left">អត្តលេខ</th>
                  <th className="px-5 py-4 text-left">ឈ្មោះគ្រូបង្រៀន</th>
                  <th className="px-5 py-4 text-center">ភេទ</th>
                  <th className="px-5 py-4 text-center">បន្ទុកថ្នាក់</th>
                  <th className="px-5 py-4 text-center">លេខទូរស័ព្ទ</th>
                  <th className="px-5 py-4 text-left">អ៊ីមែលគណនី</th>
                  <th className="px-5 py-4 text-right">សកម្មភាព</th>
                </tr>
              </thead>
              
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                {filteredTeachers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                    
                    <td className="px-5 py-3 text-left">
                      <span className="font-mono font-bold text-[13px] text-blue-600 dark:text-blue-400">
                        {t.teacher_code}
                      </span>
                    </td>
                    
                    <td className="px-5 py-3 text-left">
                      <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-blue-500 shrink-0" />
                        <div>
                          <div>{t.full_name_km}</div>
                          <div className="text-[12px] text-slate-400 font-normal">{t.full_name_en || '—'}</div>
                        </div>
                      </div>
                    </td>
                    
                    <td className="px-5 py-3 text-center">
                      <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                        t.gender === 'female'
                          ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                          : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                      }`}>
                        {t.gender === 'female' ? 'ស្រី' : 'ប្រុស'}
                      </span>
                    </td>
                    
                    <td className="px-5 py-3 text-center">
                      {t.homeroom_classroom?.name ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-md text-[12px] border border-emerald-100 dark:border-emerald-500/20">
                          <School className="w-3.5 h-3.5" />
                          {t.homeroom_classroom.name}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[12px]">គ្មានបន្ទុកថ្នាក់</span>
                      )}
                    </td>
                    
                    <td className="px-5 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5 font-mono text-[13px] text-slate-500">
                        <Phone className="w-3.5 h-3.5 text-indigo-400" />
                        {t.phone || '—'}
                      </div>
                    </td>
                    
                    <td className="px-5 py-3 text-left">
                      <div className="flex items-center gap-1.5 text-[13px] text-slate-500">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {t.user?.email || '—'}
                      </div>
                    </td>
                    
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(t)}
                          className="p-1.5 rounded-lg text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/20 transition-colors cursor-pointer"
                          title="កែប្រែ"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {/* 🔥 5. ប្តូរ onClick ទៅ handleOpenDelete */}
                        <button
                          onClick={() => handleOpenDelete(t)}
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
        )}
      </div>

      {/* Modal Add/Edit Teacher */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm font-khmer animate-fade-in">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl w-full max-w-lg p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-2xl transition-all">
            
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {editingTeacher ? 'កែប្រែព័ត៌មានគ្រូបង្រៀន' : 'បន្ថែមគ្រូបង្រៀនថ្មី'}
                </h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4 mt-5 text-[14px]">
              <div>
                <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">អត្តលេខគ្រូ <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  value={formData.teacher_code}
                  onChange={(e) => setFormData({ ...formData, teacher_code: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ឈ្មោះខ្មែរ <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.full_name_km}
                    onChange={(e) => setFormData({ ...formData, full_name_km: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ឈ្មោះឡាតាំង</label>
                  <input
                    type="text"
                    value={formData.full_name_en}
                    onChange={(e) => setFormData({ ...formData, full_name_en: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">ភេទ</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer appearance-none transition-all"
                  >
                    <option value="male">ប្រុស</option>
                    <option value="female">ស្រី</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">បន្ទុកថ្នាក់ (Homeroom)</label>
                  <select
                    value={formData.classroom_id}
                    onChange={(e) => setFormData({ ...formData, classroom_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer appearance-none transition-all"
                  >
                    <option value="">-- គ្មានបន្ទុកថ្នាក់ --</option>
                    {classrooms.map((c) => (
                      <option key={c.id} value={c.id}>{c.name || `ថ្នាក់ ${c.grade_level}`}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">លេខទូរស័ព្ទ</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-indigo-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">អ៊ីមែលគណនី</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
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
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  {editingTeacher ? 'ធ្វើបច្ចុប្បន្នភាព' : 'រក្សាទុក'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🔥 6. Modal លុបគ្រូបង្រៀន */}
      {deletingTeacher && (
        <Delete
          student={deletingTeacher} // បញ្ជូនទិន្នន័យគ្រូទៅឱ្យ Modal
          onClose={() => setDeletingTeacher(null)}
          onSuccess={() => executeDelete()} // ពេលចុចលុប វានឹងហៅ API
        />
      )}
    </div>
  );
};

export default TeacherList;