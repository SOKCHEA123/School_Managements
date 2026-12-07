import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Users,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  School,
  UserCheck,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import API from '../../../../services/api';
import { useApp } from '../../../../context/AppContext';
import InputStudent from '../modals/InputStudent';
import EditStudent from '../modals/EditStudent';
import DeleteStudent from '../modals/DeleteStudent';

const defaultClassrooms = [
  { id: 7, name: '7A', grade_level: 7, stream: 'none' },
  { id: 8, name: '7B', grade_level: 7, stream: 'none' },
  { id: 9, name: '8A', grade_level: 8, stream: 'none' },
  { id: 10, name: '8B', grade_level: 8, stream: 'none' },
  { id: 11, name: '9A', grade_level: 9, stream: 'none' },
  { id: 12, name: '9B', grade_level: 9, stream: 'none' },
  { id: 13, name: '10A', grade_level: 10, stream: 'none' },
  { id: 14, name: '10B', grade_level: 10, stream: 'none' },
  { id: 15, name: '11A', grade_level: 11, stream: 'science' },
  { id: 16, name: '11B', grade_level: 11, stream: 'social_science' },
  { id: 17, name: '12A', grade_level: 12, stream: 'science' },
  { id: 18, name: '12B', grade_level: 12, stream: 'social_science' },
];

const Students = () => {
  const { lang } = useApp();
  const isKH = lang === 'KH';

  const [students, setStudents] = useState([]);
  const [classrooms, setClassrooms] = useState(defaultClassrooms);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedClassroom, setSelectedClassroom] = useState('');

  // Modal States
  const [isInputOpen, setIsInputOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

  // Debounce search input (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch Classrooms
  useEffect(() => {
    let isMounted = true;
    const fetchClassrooms = async () => {
      try {
        const res = await API.get('/admin/classrooms');
        const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
        if (isMounted && list.length > 0) {
          setClassrooms(list);
        }
      } catch {
        console.warn('Using default classrooms fallback');
      }
    };
    fetchClassrooms();
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch Students
  const fetchStudents = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (debouncedSearch) params.search = debouncedSearch;
        if (selectedClassroom) params.classroom_id = selectedClassroom;

        const response = await API.get('/admin/students', { params, signal });
        const list = response.data?.data || (Array.isArray(response.data) ? response.data : []);
        setStudents(list);
      } catch (err) {
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
        setError(
          err.response?.data?.message ||
            (isKH ? 'បរាជ័យក្នុងការទាញយកទិន្នន័យសិស្ស' : 'Failed to load students.')
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [debouncedSearch, selectedClassroom, isKH]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchStudents(controller.signal);
    return () => controller.abort();
  }, [fetchStudents]);

  // Handle Success Message (Auto hide after 3.5s)
  const handleSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3500);
    fetchStudents();
  };

  // Quick Stats Calculations
  const { femaleCount, maleCount } = useMemo(() => {
    let female = 0;
    let male = 0;
    for (const s of students) {
      const g = (s.gender || '').toLowerCase();
      if (g === 'f' || g === 'female') female += 1;
      else if (g === 'm' || g === 'male') male += 1;
    }
    return { femaleCount: female, maleCount: male };
  }, [students]);

  const renderStreamBadge = (stream) => {
    const normalized = (stream || '').toLowerCase();
    if (normalized === 'social' || normalized === 'social_science') {
      return (
        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20">
          {isKH ? 'សង្គម' : 'Social Science'}
        </span>
      );
    }
    if (normalized === 'science') {
      return (
        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
          {isKH ? 'វិទ្យាសាស្ត្រ' : 'Science'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700">
        {isKH ? 'ទូទៅ' : 'General'}
      </span>
    );
  };

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 shadow-sm border border-blue-100 dark:border-blue-500/20">
              <Users className="w-5 h-5 drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]" strokeWidth={2} />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-2">
              {isKH ? 'ការគ្រប់គ្រងសិស្ស' : 'Student Management'}
              <span className="text-[11px] bg-blue-500/15 text-blue-600 dark:text-blue-400 px-2.5 py-0.5 rounded-full font-semibold border border-blue-500/20 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {isKH ? `សរុប ${students.length} នាក់` : `Total ${students.length}`}
              </span>
            </h1>
          </div>
          <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
            {isKH
              ? 'គ្រប់គ្រងបញ្ជីឈ្មោះសិស្ស បន្ថែមសិស្សថ្មី កែប្រែព័ត៌មាន និងចាត់ថ្នាក់រៀន'
              : 'Manage student records, enrollment, class assignments, and personal details.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsInputOpen(true)}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>{isKH ? 'បន្ថែមសិស្សថ្មី' : 'Add New Student'}</span>
        </button>
      </div>

      {/* Mini Stats Cards (matching Dashboard) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1e293b] p-4.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isKH ? 'សិស្សសរុប' : 'Total Students'}
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {students.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1e293b] p-4.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isKH ? 'សិស្សស្រី' : 'Female Students'}
            </div>
            <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">
              {femaleCount}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1e293b] p-4.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isKH ? 'សិស្សប្រុស' : 'Male Students'}
            </div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
              {maleCount}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1e293b] p-4.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isKH ? 'ថ្នាក់រៀនសរុប' : 'Total Classes'}
            </div>
            <div className="text-2xl font-bold text-violet-600 dark:text-violet-400 mt-1">
              {classrooms.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
            <School className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Alert Messages */}
      {success && (
        <div className="p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-blue-500 dark:text-blue-400 pointer-events-none" />
          <input
            type="text"
            placeholder={
              isKH
                ? 'ស្វែងរកតាមឈ្មោះខ្មែរ ឈ្មោះឡាតាំង ឬអត្តលេខ...'
                : 'Search by student name or code...'
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
            <Filter className="w-4 h-4 text-violet-500 dark:text-violet-400" />
            <select
              value={selectedClassroom}
              onChange={(e) => setSelectedClassroom(e.target.value)}
              className="text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-4"
            >
              <option value="">{isKH ? 'គ្រប់ថ្នាក់ទាំងអស់' : 'All Classes'}</option>
              {classrooms.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          {(searchTerm || selectedClassroom) && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedClassroom('');
              }}
              className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-[14px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              title={isKH ? 'សម្អាតតម្រង' : 'Reset Filters'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isKH ? 'សម្អាត' : 'Reset'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Students Table Card */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden transition-all duration-200">
        {loading ? (
          <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-9 h-9 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {isKH ? 'កំពុងទាញយកទិន្នន័យពី Server...' : 'Loading students from database...'}
            </p>
          </div>
        ) : students.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center justify-center gap-4 px-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">
                {isKH ? 'មិនទាន់មានទិន្នន័យសិស្សឡើយ' : 'No Students Found'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                {isKH
                  ? 'មិនមានទិន្នន័យស្របតាមលក្ខខណ្ឌស្វែងរក ឬមិនទាន់បានបញ្ចូលសិស្សនៅឡើយ។'
                  : 'No student matches your current filter or no records exist.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsInputOpen(true)}
              className="mt-2 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {isKH ? 'បន្ថែមសិស្សដំបូង' : 'Add First Student'}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
              <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-4 text-left">{isKH ? 'អត្តលេខ' : 'Code'}</th>
                  <th className="px-5 py-4 text-left">
                    {isKH ? 'ឈ្មោះសិស្ស (ខ្មែរ / ឡាតាំង)' : 'Student Name (KM / EN)'}
                  </th>
                  <th className="px-5 py-4 text-center">{isKH ? 'ភេទ' : 'Gender'}</th>
                  <th className="px-5 py-4 text-center">{isKH ? 'ថ្នាក់រៀន' : 'Classroom'}</th>
                  <th className="px-5 py-4 text-center">{isKH ? 'ផ្នែកសិក្សា' : 'Stream'}</th>
                  <th className="px-5 py-4 text-center">{isKH ? 'ទូរស័ព្ទអាណាព្យាបាល' : 'Parent Phone'}</th>
                  <th className="px-5 py-4 text-center">{isKH ? 'ស្ថានភាព' : 'Status'}</th>
                  <th className="px-5 py-4 text-right">{isKH ? 'សកម្មភាព' : 'Actions'}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                {students.map((student) => {
                  const isFemale =
                    student.gender === 'F' || (student.gender || '').toLowerCase() === 'female';
                  const isActive = student.status === 'active' || !student.status;

                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Student Code */}
                      <td className="px-5 py-3 text-left">
                        <span className="font-mono font-bold text-[13px] text-blue-600 dark:text-blue-400">
                          {student.student_code}
                        </span>
                      </td>

                      {/* Name KM & EN */}
                      <td className="px-5 py-3 text-left">
                        <div className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <UserCheck className="w-4 h-4 text-blue-500 shrink-0" />
                          <div>
                            <div>{student.full_name_km}</div>
                            <div className="text-[12px] text-slate-400 font-normal">
                              {student.full_name_en || '—'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Gender */}
                      <td className="px-5 py-3 text-center">
                        <span
                          className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                            isFemale
                              ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                              : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                          }`}
                        >
                          {isFemale ? (isKH ? 'ស្រី' : 'Female') : isKH ? 'ប្រុស' : 'Male'}
                        </span>
                      </td>

                      {/* Classroom */}
                      <td className="px-5 py-3 text-center">
                        {student.classroom?.name ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-md text-[12px] border border-emerald-100 dark:border-emerald-500/20">
                            <School className="w-3.5 h-3.5" />
                            {student.classroom.name}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[12px]">
                            {isKH ? 'មិនទាន់ចាត់ថ្នាក់' : 'Unassigned'}
                          </span>
                        )}
                      </td>

                      {/* Stream */}
                      <td className="px-5 py-3 text-center">
                        {renderStreamBadge(student.stream || student.classroom?.stream)}
                      </td>

                      {/* Parent Phone */}
                      <td className="px-5 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5 font-mono text-[13px] text-slate-500">
                          {student.parent_phone || '—'}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-3 text-center">
                        <span
                          className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                              : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {student.status === 'suspended'
                            ? isKH
                              ? 'ផ្អាក'
                              : 'Suspended'
                            : isKH
                            ? 'សកម្ម'
                            : 'Active'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => setEditingStudent(student)}
                            className="p-1.5 rounded-lg text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/20 transition-colors cursor-pointer"
                            title={isKH ? 'កែប្រែ' : 'Edit Student'}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingStudent(student)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
                            title={isKH ? 'លុប' : 'Delete Student'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {isInputOpen && (
        <InputStudent
          classrooms={classrooms}
          onClose={() => setIsInputOpen(false)}
          onSuccess={handleSuccess}
        />
      )}
      {editingStudent && (
        <EditStudent
          student={editingStudent}
          classrooms={classrooms}
          onClose={() => setEditingStudent(null)}
          onSuccess={handleSuccess}
        />
      )}
      {deletingStudent && (
        <DeleteStudent
          student={deletingStudent}
          onClose={() => setDeletingStudent(null)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
};

export default Students;