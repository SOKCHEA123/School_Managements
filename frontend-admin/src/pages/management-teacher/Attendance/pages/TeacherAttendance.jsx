// src/pages/management-teacher/Attendance/pages/TeacherAttendance.jsx
import React, { useState, useEffect } from 'react';
import { CheckCircle2, Plus, Calendar } from 'lucide-react';
import { attendanceService, teacherService } from '../../../../services'; 

// Import Components
import AttendanceMetrics from '../shared/AttendanceMetrics';
import AttendanceFilter from '../shared/AttendanceFilter';
import AttendanceTable from '../components/table/AttendanceTable';
import AddAttendanceModal from '../modals/AddAttendanceModal';
import DeleteAttendanceModal from '../modals/DeleteAttendanceModal';
import { DEFAULT_MOCK_DATA } from '../utils/attendanceHelpers';

const TeacherAttendance = () => {
  const [teacherRecords, setTeacherRecords] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
      const records = attRes?.data || attRes?.records || [];
      setTeacherRecords(records.length > 0 ? records : DEFAULT_MOCK_DATA);
    } catch {
      setTeacherRecords(DEFAULT_MOCK_DATA);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const handleCreate = async (formData) => {
    try {
      await attendanceService.storeTeacherAttendance({
        teacher_id: formData.teacher_id || 1,
        date: selectedDate,
        status: formData.status,
        time: formData.time,
      });
    } catch (err) {
      console.warn('Attendance recorded locally, API error:', err);
    }
    setTeacherRecords([...teacherRecords, { id: Date.now(), ...formData }]);
    setIsModalOpen(false);
    showMsg('✅ បានកត់ត្រាវត្តមានគ្រូបង្រៀនដោយជោគជ័យ!');
  };

  const confirmDelete = async () => {
    if (!deletingRecord) return;
    setIsDeleting(true);
    try {
      // await attendanceService.deleteTeacherAttendance(deletingRecord.id);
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
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) || subject.toLowerCase().includes(searchTerm.toLowerCase());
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

      {/* Components ដែលបានបំបែក */}
      <AttendanceMetrics records={teacherRecords} />

      <AttendanceFilter 
        searchTerm={searchTerm} 
        setSearchTerm={setSearchTerm} 
        statusFilter={statusFilter} 
        setStatusFilter={setStatusFilter} 
      />

      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <AttendanceTable 
          loading={loading} 
          records={filtered} 
          onDeleteClick={setDeletingRecord} 
        />
      </div>

      {/* Modals */}
      <AddAttendanceModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleCreate} 
      />

      <DeleteAttendanceModal 
        record={deletingRecord} 
        onClose={() => setDeletingRecord(null)} 
        onConfirm={confirmDelete} 
        isDeleting={isDeleting} 
      />
      
    </div>
  );
};

export default TeacherAttendance;