import React, { useEffect, useState, useCallback } from 'react';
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
  ChevronDown,
  FileSpreadsheet,
  FileText
} from 'lucide-react';
import * as XLSX from 'xlsx';
import API from '../../services/api';
import { useApp } from '../../context/AppContext';
import InputStudent from './InputStudent';
import EditStudent from './EditStudent';
import DeleteStudent from './DeleteStudent';

const defaultClassrooms = [
  { id: 1, name: '12A' },
  { id: 2, name: '12B' },
  { id: 3, name: '11A' },
  { id: 4, name: '11B' },
  { id: 5, name: '10A' },
  { id: 6, name: '10B' },
];

const AllStudents = () => {
  const { lang } = useApp();
  const [students, setStudents] = useState([]);
  const [classrooms, setClassrooms] = useState(defaultClassrooms);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassroom, setSelectedClassroom] = useState('');

  // Modal States
  const [isInputOpen, setIsInputOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

  // Fetch Classrooms
  useEffect(() => {
    const fetchClassrooms = async () => {
      try {
        const res = await API.get('/admin/classrooms');
        const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        if (list && list.length > 0) {
          setClassrooms(list);
        }
      } catch (err) {
        console.warn('Using default classrooms fallback');
      }
    };
    fetchClassrooms();
  }, []);

  // Fetch Students
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (selectedClassroom) params.classroom_id = selectedClassroom;

      const response = await API.get('/admin/students', { params });
      const list = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      setStudents(list);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (lang === 'KH' ? 'បរាជ័យក្នុងការទាញយកទិន្នន័យសិស្ស' : 'Failed to load students.')
      );
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedClassroom, lang]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Handle Success Message
  const handleSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3500);
    fetchStudents();
  };

  // Quick Stats Calculations
  const femaleCount = students.filter((s) => s.gender === 'F' || s.gender === 'female').length;
  const maleCount = students.filter((s) => s.gender === 'M' || s.gender === 'male').length;

  // ==========================================
  // 1. មុខងារ Export ទៅជា Excel (.xlsx)
  // ==========================================
  const handleExportExcel = () => {
    if (students.length === 0) return;

    const exportData = students.map((s, index) => ({
      'ល.រ': index + 1,
      'អត្តលេខ': s.student_code || '',
      'ឈ្មោះភាសាខ្មែរ': s.full_name_km || '',
      'ឈ្មោះឡាតាំង': s.full_name_en || '',
      'ភេទ': s.gender === 'F' || s.gender === 'female' ? 'ស្រី' : 'ប្រុស',
      'ថ្នាក់រៀន': s.classroom?.name || 'មិនទាន់ចាត់ថ្នាក់',
      'ផ្នែកសិក្សា': s.stream === 'social' ? 'សង្គម' : 'វិទ្យាសាស្ត្រ',
      'អ៊ីមែល': s.user?.email || s.email || '',
      'លេខទូរស័ព្ទអាណាព្យាបាល': s.parent_phone || '',
      'ស្ថានភាព': s.status === 'suspended' ? 'ផ្អាក' : 'សកម្ម',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    worksheet['!cols'] = [
      { wch: 6 },
      { wch: 15 },
      { wch: 25 },
      { wch: 25 },
      { wch: 10 },
      { wch: 15 },
      { wch: 15 },
      { wch: 25 },
      { wch: 18 },
      { wch: 12 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');

    const className = selectedClassroom
      ? classrooms.find((c) => String(c.id) === String(selectedClassroom))?.name || 'Filtered'
      : 'All';
    const dateStr = new Date().toISOString().slice(0, 10);

    XLSX.writeFile(workbook, `Students_${className}_${dateStr}.xlsx`);
  };

  // ==========================================
  // 2. មុខងារ Export ទៅជា PDF (អក្សរចលនាខ្មែរ មិនទទឹមគ្នា)
  // ==========================================
  const handleExportPDF = () => {
    if (students.length === 0) return;

    const className = selectedClassroom
      ? classrooms.find((c) => String(c.id) === String(selectedClassroom))?.name || ''
      : (lang === 'KH' ? 'គ្រប់ថ្នាក់ទាំងអស់' : 'All Classes');

    const printWindow = window.open('', '_blank', 'width=1150,height=820');
    if (!printWindow) {
      alert(lang === 'KH' ? 'សូមអនុញ្ញាត Pop-up ដើម្បីទាញយក PDF!' : 'Please allow pop-ups to export PDF.');
      return;
    }

    const rowsHtml = students
      .map(
        (s, idx) => `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td style="font-family:monospace; font-weight:bold;">${s.student_code || '—'}</td>
          <td>
            <div style="font-weight:700;">${s.full_name_km || ''}</div>
            <div style="font-size:11px; color:#64748b;">${s.full_name_en || ''}</div>
          </td>
          <td style="text-align:center;">${s.gender === 'F' || s.gender === 'female' ? 'ស្រី' : 'ប្រុស'}</td>
          <td style="text-align:center;">${s.classroom?.name || '—'}</td>
          <td style="text-align:center;">${s.stream === 'social' ? 'សង្គម' : 'វិទ្យាសាស្ត្រ'}</td>
          <td>${s.parent_phone || '—'}</td>
          <td style="text-align:center;">${s.status === 'suspended' ? 'ផ្អាក' : 'សកម្ម'}</td>
        </tr>
      `
      )
      .join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="km">
      <head>
        <meta charset="UTF-8" />
        <title>បញ្ជីរាយនាមសិស្ស - វិទ្យាល័យ ហ៊ុន សែន ស្នួល</title>
        <link href="https://fonts.googleapis.com/css2?family=Battambang:wght@400;700&family=Kantumruy+Pro:wght@500;600;700&display=swap" rel="stylesheet">
        <style>
          @page { size: A4 landscape; margin: 10mm 12mm; }
          body {
            font-family: 'Kantumruy Pro', 'Battambang', 'Khmer OS Siemreap', sans-serif;
            color: #1e293b;
            margin: 0;
            padding: 0;
          }
          .top-letterhead {
            display: grid;
            grid-template-columns: 1fr auto 1fr;
            align-items: start;
            margin-top: -2px;
            margin-bottom: 12px;
          }
          .left-header {
            text-align: left;
            font-size: 13px;
            font-weight: 700;
            line-height: 1.85;
          }
          .left-header > div {
            margin-bottom: 3px;
          }
          .center-header {
            text-align: center;
            font-size: 13.5px;
            font-weight: 700;
            line-height: 1.95;
          }
          .kingdom-line {
            margin-bottom: 4px;
          }
          .motto {
            font-size: 13px;
            letter-spacing: 0.3px;
            margin-bottom: 4px;
          }
          .star-line {
            font-size: 12px;
            line-height: 1.4;
            margin-top: 2px;
          }
          .doc-title {
            text-align: center;
            margin-top: 4px;
            margin-bottom: 10px;
          }
          .doc-title h2 {
            font-size: 17.5px;
            font-weight: 700;
            margin: 0 0 4px 0;
            line-height: 1.6;
            color: #0f172a;
          }
          .doc-subtitle {
            font-size: 13px;
            color: #334155;
            line-height: 1.6;
          }
          .meta {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            margin-top: 6px;
            margin-bottom: 8px;
            padding: 6px 10px;
            background: #f8fafc;
            border: 1px solid #cbd5e1;
            border-radius: 5px;
            line-height: 1.5;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
            margin-top: 4px;
            margin-bottom: 14px;
          }
          th, td {
            border: 1px solid #94a3b8;
            padding: 6px 8px;
            line-height: 1.5;
          }
          th {
            background-color: #1e293b;
            color: #ffffff;
            font-weight: 700;
          }
          tr:nth-child(even) {
            background-color: #f8fafc;
          }
          .footer-sign {
            display: flex;
            justify-content: space-between;
            margin-top: 14px;
            margin-bottom: 4px;
            font-size: 12.5px;
            padding: 0 24px;
            line-height: 1.75;
          }
          .sign-box {
            text-align: center;
            min-width: 210px;
          }
          .sign-role {
            font-weight: 700;
            font-size: 13px;
            margin-top: 4px;
            color: #0f172a;
          }
        </style>
      </head>
      <body>
        <div class="top-letterhead">
          <div class="left-header">
            <div>ក្រសួងអប់រំ យុវជន និងកីឡា</div>
            <div>មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្តក្រចេះ</div>
            <div>វិទ្យាល័យ ហ៊ុន សែន ស្នួល</div>
          </div>
          <div class="center-header">
            <div class="kingdom-line">ព្រះរាជាណាចក្រកម្ពុជា</div>
            <div class="motto">ជាតិ សាសនា ព្រះមហាក្សត្រ</div>
            <div class="star-line">***</div>
          </div>
          <div></div>
        </div>

        <div class="doc-title">
          <h2>បញ្ជីរាយនាមសិស្ស</h2>
          <div class="doc-subtitle">ថ្នាក់៖ <strong>${className}</strong></div>
        </div>

        <div class="meta">
          <span>សិស្សសរុប៖ <strong>${students.length} នាក់</strong> (ស្រី៖ <strong>${femaleCount} នាក់</strong> / ប្រុស៖ <strong>${maleCount} នាក់</strong>)</span>
          <span>កាលបរិច្ឆេទបោះពុម្ព៖ ${new Date().toLocaleDateString('km-KH')}</span>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width:45px;">ល.រ</th>
              <th>អត្តលេខ</th>
              <th>ឈ្មោះសិស្ស</th>
              <th>ភេទ</th>
              <th>ថ្នាក់រៀន</th>
              <th>ផ្នែកសិក្សា</th>
              <th>លេខទូរស័ព្ទ</th>
              <th>ស្ថានភាព</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="footer-sign">
          <div class="sign-box">
            <div>បានឃើញ និងឯកភាព</div>
            <div class="sign-role">នាយកសាលា</div>
          </div>
          <div class="sign-box">
            <div>ធ្វើនៅ វិទ្យាល័យ ហ៊ុន សែន ស្នួល</div>
            <div>កាលបរិច្ឆេទ៖ ${new Date().toLocaleDateString('km-KH')}</div>
            <div class="sign-role">អ្នករៀបចំបញ្ជី</div>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
              window.close();
            }, 500);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            {lang === 'KH' ? 'ការគ្រប់គ្រងសិស្ស' : 'Student Management'}
            <span className="text-xs bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 px-2.5 py-1 rounded-md font-medium border border-slate-200 dark:border-slate-700">
              {lang === 'KH' ? `សរុប ${students.length} នាក់` : `Total ${students.length}`}
            </span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'KH'
              ? 'គ្រប់គ្រងបញ្ជីឈ្មោះសិស្ស បន្ថែមសិស្សថ្មី កែប្រែព័ត៌មាន និងចាត់ថ្នាក់រៀន'
              : 'Manage student records, enrollment, class assignments, and personal details.'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={students.length === 0 || loading}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{lang === 'KH' ? 'ទាញយក Excel' : 'Export Excel'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPDF}
            disabled={students.length === 0 || loading}
            className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95"
          >
            <FileText className="w-4 h-4" />
            <span>{lang === 'KH' ? 'ទាញយក PDF' : 'Export PDF'}</span>
          </button>

          <button
            onClick={() => setIsInputOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95"
          >
            <Plus className="w-4 h-4" />
            {lang === 'KH' ? 'បន្ថែមសិស្សថ្មី' : 'Add New Student'}
          </button>
        </div>
      </div>

      {/* Mini Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#1e293b] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {lang === 'KH' ? 'សិស្សសរុប' : 'Total Students'}
            </div>
            <div className="text-2xl font-black text-slate-800 dark:text-white mt-1">
              {students.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-blue-500 dark:text-blue-400" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1e293b] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {lang === 'KH' ? 'សិស្សស្រី' : 'Female Students'}
            </div>
            <div className="text-2xl font-black text-slate-800 dark:text-white mt-1">
              {femaleCount}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-pink-50 dark:bg-pink-500/10 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5 text-pink-500 dark:text-pink-400" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1e293b] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {lang === 'KH' ? 'សិស្សប្រុស' : 'Male Students'}
            </div>
            <div className="text-2xl font-black text-slate-800 dark:text-white mt-1">
              {maleCount}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#1e293b] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {lang === 'KH' ? 'ថ្នាក់រៀនសរុប' : 'Total Classes'}
            </div>
            <div className="text-2xl font-black text-slate-800 dark:text-white mt-1">
              {classrooms.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
            <School className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Notifications */}
      {success && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 rounded-xl text-sm flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
          <span className="font-medium">{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20 rounded-xl text-sm flex items-center gap-3 animate-fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Main Content Area */}
      <div className="bg-white dark:bg-[#1e293b] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        
        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-3 items-stretch md:items-center bg-slate-50/50 dark:bg-slate-900/20">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-blue-500 dark:text-blue-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={
                lang === 'KH'
                  ? 'ស្វែងរកតាមឈ្មោះ ឬអត្តលេខ...'
                  : 'Search by name or ID...'
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          <div className="relative min-w-[200px]">
            <Filter className="w-4 h-4 text-violet-500 dark:text-violet-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedClassroom}
              onChange={(e) => setSelectedClassroom(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer appearance-none transition-all"
            >
              <option value="">{lang === 'KH' ? 'គ្រប់ថ្នាក់ទាំងអស់' : 'All Classes'}</option>
              {classrooms.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {(searchTerm || selectedClassroom) && (
            <button
              type="button"
              onClick={() => { setSearchTerm(''); setSelectedClassroom(''); }}
              className="px-3 py-2 bg-slate-200/60 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-all"
            >
              <RotateCcw className="w-4 h-4 text-rose-500 dark:text-rose-400" />
              <span className="hidden sm:inline">{lang === 'KH' ? 'សម្អាត' : 'Reset'}</span>
            </button>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-slate-500 font-medium">
              {lang === 'KH' ? 'កំពុងទាញយកទិន្នន័យ...' : 'Loading students...'}
            </p>
          </div>
        ) : students.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center justify-center gap-4 px-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">
                {lang === 'KH' ? 'មិនទាន់មានទិន្នន័យសិស្សឡើយ' : 'No Students Found'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {lang === 'KH' ? 'សូមព្យាយាមស្វែងរកម្តងទៀត ឬបន្ថែមសិស្សថ្មី។' : 'Try adjusting your search or add a new student.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap font-khmer">
              <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-4 whitespace-nowrap text-left">អត្តលេខ</th>
                  <th className="px-5 py-4 whitespace-nowrap text-left">ឈ្មោះសិស្ស</th>
                  <th className="px-5 py-4 whitespace-nowrap text-center">ភេទ</th>
                  <th className="px-5 py-4 whitespace-nowrap text-center">ថ្នាក់រៀន</th>
                  <th className="px-5 py-4 whitespace-nowrap text-center">ផ្នែកសិក្សា</th>
                  <th className="px-5 py-4 whitespace-nowrap text-left">ទូរស័ព្ទ</th>
                  <th className="px-5 py-4 whitespace-nowrap text-center">ស្ថានភាព</th>
                  <th className="px-5 py-4 whitespace-nowrap text-right">សកម្មភាព</th>
                </tr>
              </thead>
              
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 text-left">
                      {student.student_code}
                    </td>
                    
                    <td className="px-5 py-3 text-left">
                      <div className="font-bold text-slate-800 dark:text-white leading-tight">
                        {student.full_name_km}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {student.full_name_en || '—'}
                      </div>
                      {(student.user?.email || student.email) && (
                        <div className="text-[11px] text-blue-600 dark:text-blue-400 font-mono mt-1 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block shrink-0"></span>
                          <span className="truncate max-w-[180px]">{student.user?.email || student.email}</span>
                        </div>
                      )}
                    </td>
                    
                    <td className="px-5 py-3 text-center">
                      <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md text-xs font-medium border ${
                        student.gender === 'F' || student.gender === 'female'
                          ? 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-500/10 dark:text-pink-400 dark:border-pink-500/20'
                          : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                      }`}>
                        {student.gender === 'F' || student.gender === 'female' ? 'ស្រី' : 'ប្រុស'}
                      </span>
                    </td>
                    
                    <td className="px-5 py-3 text-center">
                      {student.classroom?.name ? (
                        <span className="inline-flex items-center justify-center gap-1.5 font-medium">
                          <School className="w-3.5 h-3.5 text-amber-500" />
                          {student.classroom.name}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs italic">មិនទាន់ចាត់ថ្នាក់</span>
                      )}
                    </td>
                    
                    <td className="px-5 py-3 text-center">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        {student.stream === 'social' ? 'សង្គម' : 'វិទ្យាសាស្ត្រ'}
                      </span>
                    </td>
                    
                    <td className="px-5 py-3 text-xs font-mono text-slate-500 text-left">
                      {student.parent_phone || '—'}
                    </td>
                    
                    <td className="px-5 py-3 text-center">
                      <span className={`inline-flex items-center justify-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border ${
                        student.status === 'active' || !student.status
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                          : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          student.status === 'active' || !student.status ? 'bg-emerald-500' : 'bg-slate-400'
                        }`} />
                        {student.status === 'suspended' ? 'ផ្អាក' : 'សកម្ម'}
                      </span>
                    </td>
                    
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => setEditingStudent(student)}
                          className="p-1.5 rounded-lg text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/20 transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingStudent(student)}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors"
                          title="Delete"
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

      {/* Modals */}
      {isInputOpen && (
        <InputStudent classrooms={classrooms} onClose={() => setIsInputOpen(false)} onSuccess={handleSuccess} />
      )}
      {editingStudent && (
        <EditStudent student={editingStudent} classrooms={classrooms} onClose={() => setEditingStudent(null)} onSuccess={handleSuccess} />
      )}
      {deletingStudent && (
        <DeleteStudent student={deletingStudent} onClose={() => setDeletingStudent(null)} onSuccess={handleSuccess} />
      )}
    </div>
  );
};

export default AllStudents;