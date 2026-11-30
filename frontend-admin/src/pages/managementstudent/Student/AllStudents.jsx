import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  FileText,
  Calendar,
  User,
  Mail,
  ChevronLeft,
  ChevronRight,
  X,
  Monitor,
  Smartphone
} from 'lucide-react';
import * as XLSX from 'xlsx';
import API from '../../../services/api';
import { useApp } from '../../../context/AppContext';
import InputStudent from './InputStudent';
import EditStudent from './EditStudent';
import DeleteStudent from './DeleteStudent';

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

// មុខងារជំនួយសម្រាប់ពិនិត្យអក្សរខ្មែរ និងប្តូរឈ្មោះបើបញ្ចូលខុស
const getStudentNames = (student) => {
  let nameKm = student.full_name_km || student.name_kh || student.name || student.kh_name || '';
  let nameEn = student.full_name_en || student.name_en || student.en_name || '';

  const isKhmer = (text) => /[\u1780-\u17FF]/.test(text || '');

  if (isKhmer(nameEn) && !isKhmer(nameKm)) {
    const temp = nameKm;
    nameKm = nameEn;
    nameEn = temp;
  }

  return {
    nameKm: nameKm || '—',
    nameEn: nameEn || ''
  };
};

// មុខងារជំនួយសម្រាប់ពិនិត្យភេទសិស្ស
const isFemaleGender = (gender) => {
  const val = String(gender ?? '').trim().toLowerCase();
  return val === 'f' || val === 'female' || val === 'ស្រី';
};

const isMaleGender = (gender) => {
  const val = String(gender ?? '').trim().toLowerCase();
  return val === 'm' || val === 'male' || val === 'ប្រុស';
};

// ==========================================
// School Logo Component (with fallback)
// ==========================================
const SchoolLogo = ({ size = 'w-12 h-12' }) => {
  const [broken, setBroken] = useState(false);

  if (broken) {
    return (
      <div className={`${size} rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0`}>
        <Users className="w-6 h-6 text-white" />
      </div>
    );
  }

  return (
    <img
      src="/images/school-logo.png"
      alt="វិទ្យាល័យ ហ៊ុន សែន ស្នួល"
      className={`${size} rounded-2xl object-cover shadow-lg shrink-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700`}
      onError={() => setBroken(true)}
    />
  );
};

// ==========================================
// Student Avatar Component (with fallback)
// ==========================================
const getStudentPhotoUrl = (photo) => {
  if (!photo || typeof photo !== 'string') return null;
  if (photo.startsWith('http://') || photo.startsWith('https://')) return photo;

  try {
    const apiOrigin = new URL(API.defaults.baseURL, window.location.origin).origin;
    return `${apiOrigin}/${photo.replace(/^\/+/, '')}`;
  } catch {
    return photo.startsWith('/') ? photo : `/storage/${photo}`;
  }
};

const StudentAvatar = ({ student, nameKm, size = 'md' }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const sizeMap = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };
  const cls = sizeMap[size] || sizeMap.md;

  // Try API fields first, then per-code file convention
  const apiPhoto = student.photo || student.avatar || student.profile_image || student.image || student.photo_url || student.profile_picture || student.user?.avatar || student.user?.photo || student.user?.profile_image;
  const code = student.student_code || student.code;
  const filePhoto = code ? `/images/students/${code}.jpg` : null;
  const normalizedPhoto = getStudentPhotoUrl(apiPhoto);
  const src = normalizedPhoto && failedSrc !== normalizedPhoto
    ? normalizedPhoto
    : (filePhoto && failedSrc !== filePhoto ? filePhoto : null);

  const initials = (nameKm || '?').trim().charAt(0).toUpperCase();

  return (
    <div className={`${cls} rounded-full overflow-hidden shrink-0 ring-2 ring-white dark:ring-slate-700 shadow-sm bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center`}>
      {src ? (
        <img
          src={src}
          alt={nameKm}
          className="w-full h-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span className="text-white font-bold">{initials}</span>
      )}
    </div>
  );
};

const AllStudents = () => {
  const { lang } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [allStudents, setAllStudents] = useState([]);
  const [students, setStudents] = useState([]);
  const [classrooms, setClassrooms] = useState(defaultClassrooms);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassroom, setSelectedClassroom] = useState('');
  const [selectedGender, setSelectedGender] = useState(() => searchParams.get('gender') || '');
  const [selectedStream, setSelectedStream] = useState(() => searchParams.get('stream') || '');
  const [selectedGradeLevel, setSelectedGradeLevel] = useState(() => searchParams.get('grade_level') || '');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [viewMode, setViewMode] = useState('standard');

  // Pagination States
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal States
  const [isInputOpen, setIsInputOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

  // PDF Export State
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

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

  // Fetch Students from API
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (selectedClassroom) params.classroom_id = selectedClassroom;
      if (selectedGradeLevel) params.grade_level = selectedGradeLevel;
      if (selectedGender) params.gender = selectedGender;
      if (selectedStream) params.stream = selectedStream;

      const response = await API.get('/admin/students', { params });
      const list = response.data?.data || (Array.isArray(response.data) ? response.data : []);
      setAllStudents(list);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (lang === 'KH' ? 'បរាជ័យក្នុងការទាញយកទិន្នន័យសិស្ស' : 'Failed to load students.')
      );
      setAllStudents([]);
    } finally {
      setLoading(false);
    }
  }, [selectedClassroom, selectedGradeLevel, selectedGender, selectedStream, lang]);

  // Apply dashboard deep-link filters when a dashboard statistic is selected.
  useEffect(() => {
    const gender = searchParams.get('gender') || '';
    const stream = searchParams.get('stream') || '';
    const gradeLevel = searchParams.get('grade_level') || '';
    setSelectedGender(gender === 'male' ? 'M' : gender === 'female' ? 'F' : gender);
    setSelectedStream(stream === 'social_science' ? 'social' : stream);
    setSelectedGradeLevel(gradeLevel);
  }, [searchParams]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Apply Search & Filters reliably on fetched students
  useEffect(() => {
    let filtered = [...allStudents];

    const q = searchTerm.trim().toLowerCase();
    if (q) {
      filtered = filtered.filter((s) => {
        const { nameKm, nameEn } = getStudentNames(s);
        const code = String(s.student_code || s.code || '').toLowerCase();
        const email = String(s.user?.email || s.email || '').toLowerCase();
        const phone = String(s.parent_phone || s.phone || '').toLowerCase();
        return (
          nameKm.toLowerCase().includes(q) ||
          nameEn.toLowerCase().includes(q) ||
          code.includes(q) ||
          email.includes(q) ||
          phone.includes(q)
        );
      });
    }

    if (selectedClassroom) {
      filtered = filtered.filter((s) => {
        const cid = s.classroom_id ?? s.classroom?.id ?? '';
        return String(cid) === String(selectedClassroom);
      });
    }

    if (selectedGradeLevel) {
      filtered = filtered.filter((s) => {
        const gradeLevel = s.classroom?.grade_level ?? s.grade_level;
        return String(gradeLevel ?? '') === String(selectedGradeLevel);
      });
    }

    if (selectedGender === 'F') {
      filtered = filtered.filter((s) => isFemaleGender(s.gender));
    } else if (selectedGender === 'M') {
      filtered = filtered.filter(
        (s) => isMaleGender(s.gender) || (!isFemaleGender(s.gender) && s.gender)
      );
    }

    if (selectedStream) {
      filtered = filtered.filter((s) => {
        const studentStream = String(s.stream || '').toLowerCase();
        const streamVal = !studentStream || studentStream === 'none'
          ? String(s.classroom?.stream || 'none').toLowerCase()
          : studentStream;
        const normalizedStream = ['social', 'social_science', 'social-science'].includes(streamVal)
          ? 'social'
          : streamVal === 'science'
            ? 'science'
            : streamVal;
        return normalizedStream === selectedStream.toLowerCase();
      });
    }

    if (selectedStatus) {
      filtered = filtered.filter((s) => {
        const statusVal = String(s.status || 'active').toLowerCase();
        return statusVal === selectedStatus.toLowerCase();
      });
    }

    setStudents(filtered);
    setCurrentPage(1); // Reset to page 1 when filters change
  }, [
    allStudents,
    searchTerm,
    selectedClassroom,
    selectedGradeLevel,
    selectedGender,
    selectedStream,
    selectedStatus,
  ]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedClassroom('');
    setSelectedGradeLevel('');
    setSelectedGender('');
    setSelectedStream('');
    setSelectedStatus('');
    setItemsPerPage(50);
    setCurrentPage(1);
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    searchTerm.trim() ||
      selectedClassroom ||
      selectedGradeLevel ||
      selectedGender ||
      selectedStream ||
      selectedStatus
  );

  const handleSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3500);
    fetchStudents();
  };

  const femaleCount = students.filter((s) => isFemaleGender(s.gender)).length;
  const maleCount = students.filter((s) => !isFemaleGender(s.gender)).length;

  // ==========================================
  // Pagination Logic
  // ==========================================
  const totalPages = Math.ceil(students.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = itemsPerPage === Infinity
    ? students
    : students.slice(indexOfFirstItem, indexOfLastItem);

  // ==========================================
  // 1. Export Excel
  // ==========================================
  const handleExportExcel = () => {
    if (students.length === 0) return;

    const exportData = students.map((s, index) => {
      const { nameKm, nameEn } = getStudentNames(s);
      const formattedDob = s.dob ? (String(s.dob).includes('T') ? String(s.dob).split('T')[0] : String(s.dob)) : '';
      const orderNum = s.order_number || index + 1;

      return {
        'ល.រ': orderNum,
        'អត្តលេខ': s.student_code || s.code || '',
        'ឈ្មោះជាភាសាខ្មែរ': nameKm === '—' ? '' : nameKm,
        'ឈ្មោះឡាតាំង': nameEn,
        'ភេទ': isFemaleGender(s.gender) ? 'ស្រី' : 'ប្រុស',
        'ថ្ងៃខែឆ្នាំកំណើត': formattedDob,
        'ឈ្មោះឪពុក': s.father_name || '',
        'មុខរបរឪពុក': s.father_occupation || '',
        'ឈ្មោះម្តាយ': s.mother_name || '',
        'មុខរបរម្តាយ': s.mother_occupation || '',
        'ទីលំនៅបច្ចុប្បន្ន': s.current_address || '',
        'អនុវិទ្យាល័យ/បឋមភូមិ': s.lower_secondary_type || '',
        'ថ្នាក់រៀន': s.classroom?.name || 'មិនទាន់ចាត់ថ្នាក់',
        'ផ្នែកសិក្សា': s.stream === 'social' ? 'សង្គម' : 'វិទ្យាសាស្ត្រ',
        'លេខបន្ទប់': s.room_number || '',
        'លេខតុ': s.desk_number || '',
        'លេខទូរស័ព្ទអាណាព្យាបាល': s.parent_phone || s.phone || '',
        'អ៊ីមែល': s.user?.email || s.email || '',
        'ផ្សេងៗ': s.remarks || '',
        'ស្ថានភាព': s.status === 'suspended' ? 'ផ្អាក' : 'សកម្ម',
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    worksheet['!cols'] = [
      { wch: 6 }, { wch: 14 }, { wch: 22 }, { wch: 20 }, { wch: 8 },
      { wch: 16 }, { wch: 18 }, { wch: 16 }, { wch: 18 }, { wch: 16 },
      { wch: 20 }, { wch: 22 }, { wch: 12 }, { wch: 14 }, { wch: 10 },
      { wch: 10 }, { wch: 22 }, { wch: 26 }, { wch: 16 }, { wch: 12 },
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
  // 2. Export PDF with Custom Modal
  // ==========================================
  const executeExportPDF = (pageSize, pageOrientation) => {
    setIsPdfModalOpen(false);

    const className = selectedClassroom
      ? classrooms.find((c) => String(c.id) === String(selectedClassroom))?.name || ''
      : (lang === 'KH' ? 'គ្រប់ថ្នាក់ទាំងអស់' : 'All Classes');

    const printWindow = window.open('', '_blank', 'width=1150,height=820');
    if (!printWindow) {
      alert(lang === 'KH' ? 'សូមអនុញ្ញាត Pop-up ដើម្បីទាញយក PDF!' : 'Please allow pop-ups to export PDF.');
      return;
    }

    // មុខងារកាត់យកតែ ថ្ងៃ-ខែ-ឆ្នាំ
    const formatDate = (dateString) => {
      if (!dateString) return '—';
      const str = String(dateString);
      if (str.includes('T')) return str.split('T')[0];
      return str;
    };

    // Absolute URL of school logo for PDF (print window is at about:blank)
    const logoUrl = `${window.location.origin}/images/school-logo.png`;

    const rowsHtml = students
      .map((s, idx) => {
        const { nameKm, nameEn } = getStudentNames(s);
        const formattedDob = formatDate(s.dob || s.date_of_birth);
        const orderNum = s.order_number || idx + 1;

        return `
        <tr>
          <td style="text-align:center; font-weight:700;">${orderNum}</td>
          <td style="text-align:center; font-family:monospace;">${s.student_code || s.code || '—'}</td>
          <td style="text-align:left; font-weight:700;">${nameKm}</td>
          <td style="text-align:left;">${nameEn || '—'}</td>
          <td style="text-align:center;">${isFemaleGender(s.gender) ? 'ស្រី' : 'ប្រុស'}</td>
          <td style="text-align:center; font-size:10px;">${formattedDob}</td>
          <td style="text-align:left;">${s.father_name || '—'}</td>
          <td style="text-align:left;">${s.father_occupation || s.father_job || '—'}</td>
          <td style="text-align:left;">${s.mother_name || '—'}</td>
          <td style="text-align:left;">${s.mother_occupation || s.mother_job || '—'}</td>
          <td style="text-align:left;">${s.current_address || s.place_of_birth || s.address || '—'}</td>
          <td style="text-align:left;">${s.lower_secondary_type || '—'}</td>
          <td style="text-align:center; font-family:monospace;">${s.parent_phone || s.phone || '—'}</td>
        </tr>
      `;
      })
      .join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="km">
      <head>
        <meta charset="UTF-8" />
        <title>បញ្ជីរាយនាមសិស្ស - វិទ្យាល័យ ហ៊ុន សែន ស្នួល</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Battambang:wght@400;700&family=Kantumruy+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">

        <style>
          @page { size: ${pageSize} ${pageOrientation}; margin: 10mm; }

          body {
            font-family: 'Kantumruy Pro', 'Battambang', 'Khmer OS Siemreap', sans-serif;
            color: #000;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
          }
          .top-letterhead {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-top: 5px;
            margin-bottom: 20px;
            padding-right: 20px;
          }
          .left-header {
            text-align: left;
            font-size: 12px;
            font-weight: 700;
            line-height: 1.8;
          }
          .right-header {
            text-align: center;
            font-size: 12px;
            font-weight: 700;
            line-height: 1.8;
            padding-right: 30px;
          }
          .school-logo {
            width: 70px;
            height: 70px;
            object-fit: contain;
            margin: 0 auto 6px;
            display: block;
          }
          .star-line {
            font-size: 13px;
            line-height: 1.4;
            margin-top: 2px;
            font-weight: bold;
          }
          .doc-title {
            text-align: center;
            margin-top: 10px;
            margin-bottom: 15px;
          }
          .doc-title h2 {
            font-size: 16px;
            font-weight: 700;
            margin: 0 0 5px 0;
            color: #000;
          }
          .doc-subtitle {
            font-size: 12px;
            color: #000;
            line-height: 1.6;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 9.5px;
            margin-top: 10px;
            table-layout: fixed;
          }
          th, td {
            border: 1px solid #000;
            padding: 4px 3px;
            line-height: 1.4;
            word-wrap: break-word;
            overflow: hidden;
          }
          th {
            background-color: #fff;
            color: #000;
            font-weight: 700;
            text-align: center;
          }
          .footer-sign {
            display: flex;
            justify-content: space-between;
            margin-top: 20px;
            margin-bottom: 4px;
            font-size: 12px;
            padding: 0 30px;
            line-height: 1.8;
          }
          .sign-box {
            text-align: center;
            min-width: 200px;
          }
          .sign-role {
            font-weight: 700;
            font-size: 12.5px;
            margin-top: 4px;
            color: #000;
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
          <div class="right-header">
            <img src="${logoUrl}" alt="School Logo" class="school-logo" />
            <div>ព្រះរាជាណាចក្រកម្ពុជា</div>
            <div>ជាតិ សាសនា ព្រះមហាក្សត្រ</div>
            <div class="star-line">***</div>
          </div>
        </div>

        <div class="doc-title">
          <h2>បញ្ជីរាយនាមសិស្ស</h2>
          <div class="doc-subtitle">ថ្នាក់៖ <strong>${className}</strong></div>
          <div class="doc-subtitle">ឆ្នាំសិក្សា ២០២៣-២០២៤</div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width:4%;">ល.រ</th>
              <th style="width:8%;">អត្តលេខ</th>
              <th style="width:12%;">ឈ្មោះសិស្ស</th>
              <th style="width:10%;">ឈ្មោះឡាតាំង</th>
              <th style="width:4%;">ភេទ</th>
              <th style="width:9%;">ថ្ងៃខែឆ្នាំកំណើត</th>
              <th style="width:10%;">ឈ្មោះឪពុក</th>
              <th style="width:7%;">មុខរបរ</th>
              <th style="width:10%;">ឈ្មោះម្តាយ</th>
              <th style="width:7%;">មុខរបរ</th>
              <th style="width:8%;">ទីលំនៅ</th>
              <th style="width:7%;">បឋមភូមិ</th>
              <th style="width:8%;">លេខទូរស័ព្ទ</th>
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
            }, 2000);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200 pb-8">
      {/* ===== Top Header ===== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="hidden sm:flex shrink-0">
            <SchoolLogo size="w-12 h-12" />
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-[26px] font-bold text-slate-900 dark:text-white tracking-tight">
                {lang === 'KH' ? 'ការគ្រប់គ្រងសិស្ស' : 'Student Management'}
              </h1>
              <span className="inline-flex items-center gap-1.5 text-xs bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300 px-3 py-1 rounded-full font-semibold border border-blue-200/70 dark:border-blue-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                {lang === 'KH' ? `សរុប ${students.length} នាក់` : `Total ${students.length}`}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-xl">
              {lang === 'KH'
                ? 'គ្រប់គ្រងបញ្ជីឈ្មោះសិស្ស បន្ថែមសិស្សថ្មី កែប្រែព័ត៌មាន និងចាត់ថ្នាក់រៀន'
                : 'Manage student records, enrollment, class assignments, and personal details.'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={students.length === 0 || loading}
            className="group flex items-center gap-2 bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 disabled:opacity-50 disabled:cursor-not-allowed px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95"
          >
            <FileSpreadsheet className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
            <span>{lang === 'KH' ? 'Excel' : 'Excel'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPdfModalOpen(true)}
            disabled={students.length === 0 || loading}
            className="group flex items-center gap-2 bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 disabled:opacity-50 disabled:cursor-not-allowed px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95"
          >
            <FileText className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
            <span>{lang === 'KH' ? 'PDF' : 'PDF'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsInputOpen(true)}
            className="group flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-blue-500/25 active:scale-95"
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
            {lang === 'KH' ? 'បន្ថែមសិស្សថ្មី' : 'Add New Student'}
          </button>
        </div>
      </div>

      {/* ===== Mini Stats Cards ===== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: lang === 'KH' ? 'សិស្សសរុប' : 'Total Students', value: students.length, icon: Users, color: 'blue' },
          { label: lang === 'KH' ? 'សិស្សស្រី' : 'Female Students', value: femaleCount, icon: UserCheck, color: 'pink' },
          { label: lang === 'KH' ? 'សិស្សប្រុស' : 'Male Students', value: maleCount, icon: Users, color: 'indigo' },
          { label: lang === 'KH' ? 'ថ្នាក់រៀនសរុប' : 'Total Classes', value: classrooms.length, icon: School, color: 'emerald' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          const colorMap = {
            blue: { bg: 'bg-blue-50 dark:bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400' },
            pink: { bg: 'bg-pink-50 dark:bg-pink-500/10', text: 'text-pink-600 dark:text-pink-400' },
            indigo: { bg: 'bg-indigo-50 dark:bg-indigo-500/10', text: 'text-indigo-600 dark:text-indigo-400' },
            emerald: { bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400' },
          };
          const c = colorMap[stat.color];
          return (
            <div
              key={i}
              className="group relative bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 overflow-hidden"
            >
              <div className="flex items-start justify-between gap-3 relative">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
                    {stat.label}
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mt-1 tabular-nums">
                    {stat.value}
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-5 h-5 ${c.text}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ===== Notifications ===== */}
      {success && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 rounded-xl text-sm flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
          <span className="font-medium">{success}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/20 rounded-xl text-sm flex items-center gap-3 animate-fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* ===== Main Content Area ===== */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">

        {/* Search & Filter Bar */}
        <div className="p-3.5 sm:p-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 to-white dark:from-slate-900/30 dark:to-transparent">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">

            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative w-full sm:w-64 md:w-72 lg:w-[280px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder={lang === 'KH' ? 'ស្វែងរកតាមឈ្មោះ អត្តលេខ...' : 'Search by name, ID...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                />
              </div>

              <div className="flex items-center gap-2.5 overflow-x-auto pb-1 xl:pb-0 scrollbar-hide w-full sm:w-auto">
                <div className="relative shrink-0 w-auto min-w-[120px]">
                  <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={selectedClassroom}
                    onChange={(e) => setSelectedClassroom(e.target.value)}
                    className="w-full pl-9 pr-8 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer appearance-none transition-all"
                  >
                    <option value="">{lang === 'KH' ? 'គ្រប់ថ្នាក់' : 'All Classes'}</option>
                    {classrooms.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="relative shrink-0 w-auto min-w-[120px]">
                  <select
                    value={selectedGradeLevel}
                    onChange={(e) => setSelectedGradeLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer appearance-none transition-all"
                  >
                    <option value="">{lang === 'KH' ? 'គ្រប់កម្រិតថ្នាក់' : 'All Grades'}</option>
                    {[7, 8, 9, 10, 11, 12].map((grade) => (
                      <option key={grade} value={grade}>{lang === 'KH' ? `ថ្នាក់ទី ${grade}` : `Grade ${grade}`}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="relative shrink-0 w-auto min-w-[110px]">
                  <select
                    value={selectedGender}
                    onChange={(e) => setSelectedGender(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer appearance-none transition-all"
                  >
                    <option value="">{lang === 'KH' ? 'គ្រប់ភេទ' : 'All Genders'}</option>
                    <option value="M">{lang === 'KH' ? 'ប្រុស' : 'Male'}</option>
                    <option value="F">{lang === 'KH' ? 'ស្រី' : 'Female'}</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="relative shrink-0 w-auto min-w-[120px]">
                  <select
                    value={selectedStream}
                    onChange={(e) => setSelectedStream(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer appearance-none transition-all"
                  >
                    <option value="">{lang === 'KH' ? 'គ្រប់ផ្នែក' : 'All Streams'}</option>
                    <option value="science">{lang === 'KH' ? 'វិទ្យាសាស្ត្រ' : 'Science'}</option>
                    <option value="social">{lang === 'KH' ? 'សង្គម' : 'Social'}</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="relative shrink-0 w-auto min-w-[130px]">
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer appearance-none transition-all"
                  >
                    <option value="">{lang === 'KH' ? 'គ្រប់ស្ថានភាព' : 'All Status'}</option>
                    <option value="active">{lang === 'KH' ? 'សកម្ម' : 'Active'}</option>
                    <option value="suspended">{lang === 'KH' ? 'ផ្អាក' : 'Suspended'}</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 w-full xl:w-auto justify-end">
              <div className="relative w-full sm:w-36 shrink-0">
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(e.target.value === 'all' ? Infinity : Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer appearance-none transition-all"
                >
                  <option value={10}>បង្ហាញ 10</option>
                  <option value={50}>បង្ហាញ 50</option>
                  <option value={500}>បង្ហាញ 500</option>
                  <option value="all">បង្ហាញទាំងអស់</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-3 py-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 rounded-xl text-sm font-medium flex items-center justify-center gap-1.5 transition-all shrink-0 active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="hidden sm:inline">{lang === 'KH' ? 'សម្អាត' : 'Reset'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {lang === 'KH'
                ? `បង្ហាញ ${students.length} នាក់`
                : `Showing ${students.length} student${students.length !== 1 ? 's' : ''}`}
            </div>
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('standard')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'standard'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {lang === 'KH' ? 'ទិដ្ឋភាពទូទៅ' : 'Standard View'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('ministry')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'ministry'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {lang === 'KH' ? 'ទម្រង់ក្រសួង' : 'Ministry Sheet'}
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-24 text-center flex flex-col items-center justify-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 border-[3px] border-blue-500/20 rounded-full" />
              <div className="w-12 h-12 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin absolute inset-0" />
            </div>
            <p className="text-sm text-slate-500 font-medium">
              {lang === 'KH' ? 'កំពុងទាញយកទិន្នន័យ...' : 'Loading students...'}
            </p>
          </div>
        ) : students.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center justify-center gap-4 px-4">
            <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600 flex items-center justify-center">
              <Users className="w-9 h-9" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">
                {lang === 'KH' ? 'មិនមានទិន្នន័យសិស្សដែលត្រូវនឹងតម្រងឡើយ' : 'No Matching Students Found'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm mx-auto">
                {lang === 'KH'
                  ? 'សូមព្យាយាមផ្លាស់ប្តូរតម្រង ឬចុចប៊ូតុងសម្អាត។'
                  : 'Try changing your filters or click Reset.'}
              </p>
            </div>
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-all active:scale-95"
              >
                {lang === 'KH' ? 'សម្អាតតម្រង' : 'Reset Filters'}
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap font-khmer">
              <thead className="sticky top-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800 text-white text-[13px] sm:text-[13.5px] font-bold z-10">
                {viewMode === 'standard' ? (
                  <tr>
                    <th className="px-3.5 py-4 whitespace-nowrap text-center w-12">ល.រ</th>
                    <th className="px-5 py-4 whitespace-nowrap text-left">អត្តលេខ</th>
                    <th className="px-5 py-4 whitespace-nowrap text-left">ឈ្មោះសិស្ស</th>
                    <th className="px-5 py-4 whitespace-nowrap text-center">ភេទ</th>
                    <th className="px-5 py-4 whitespace-nowrap text-center">ថ្នាក់រៀន</th>
                    <th className="px-5 py-4 whitespace-nowrap text-center">ផ្នែកសិក្សា</th>
                    <th className="px-5 py-4 whitespace-nowrap text-center">ទូរស័ព្ទ / អាណាព្យាបាល</th>
                    <th className="px-5 py-4 whitespace-nowrap text-center">ស្ថានភាព</th>
                    <th className="px-5 py-4 whitespace-nowrap text-right">សកម្មភាព</th>
                  </tr>
                ) : (
                  <tr>
                    <th className="px-3.5 py-4 whitespace-nowrap text-center w-12">ល.រ</th>
                    <th className="px-4 py-4 whitespace-nowrap text-left">អត្តលេខ</th>
                    <th className="px-5 py-4 whitespace-nowrap text-left">គោត្តនាម និងនាម</th>
                    <th className="px-4 py-4 whitespace-nowrap text-center">ភេទ</th>
                    <th className="px-4 py-4 whitespace-nowrap text-center">ថ្ងៃខែឆ្នាំកំណើត</th>
                    <th className="px-5 py-4 whitespace-nowrap text-left">ឈ្មោះឪពុក &amp; មុខរបរ</th>
                    <th className="px-5 py-4 whitespace-nowrap text-left">ឈ្មោះម្តាយ &amp; មុខរបរ</th>
                    <th className="px-4 py-4 whitespace-nowrap text-left">ទីលំនៅបច្ចុប្បន្ន</th>
                    <th className="px-4 py-4 whitespace-nowrap text-left">បឋមភូមិ</th>
                    <th className="px-4 py-4 whitespace-nowrap text-center">ថ្នាក់</th>
                    <th className="px-5 py-4 whitespace-nowrap text-right">សកម្មភាព</th>
                  </tr>
                )}
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                {currentStudents.map((student, idx) => {
                  const { nameKm, nameEn } = getStudentNames(student);
                  const female = isFemaleGender(student.gender);
                  const globalIndex = indexOfFirstItem + idx;
                  const orderNum = student.order_number || globalIndex + 1;
                  const formattedDob = student.dob ? (String(student.dob).includes('T') ? String(student.dob).split('T')[0] : String(student.dob)) : '';

                  if (viewMode === 'ministry') {
                    return (
                      <tr key={student.id} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors group">
                        <td className="px-3.5 py-3 text-center font-mono font-bold text-slate-500">
                          {orderNum}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 text-left">
                          {student.student_code || student.code || '—'}
                        </td>
                        <td className="px-5 py-3 text-left">
                          <div className="flex items-center gap-3">
                            <StudentAvatar student={student} nameKm={nameKm} size="sm" />
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 dark:text-white leading-tight">
                                {nameKm}
                              </div>
                              {nameEn && (
                                <div className="text-xs text-slate-400 mt-0.5">
                                  {nameEn}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                            female
                              ? 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-500/10 dark:text-pink-400 dark:border-pink-500/20'
                              : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${female ? 'bg-pink-500' : 'bg-blue-500'}`} />
                            {female ? 'ស' : 'ប'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-xs text-slate-600 dark:text-slate-300">
                          {formattedDob || '—'}
                        </td>
                        <td className="px-5 py-3 text-left text-xs">
                          <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                            <User className="w-3.5 h-3.5 text-blue-500" />
                            {student.father_name || '—'}
                          </div>
                          {student.father_occupation && (
                            <div className="text-[11px] text-slate-400 pl-5">
                              {student.father_occupation}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3 text-left text-xs">
                          <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                            <Users className="w-3.5 h-3.5 text-pink-500" />
                            {student.mother_name || '—'}
                          </div>
                          {student.mother_occupation && (
                            <div className="text-[11px] text-slate-400 pl-5">
                              {student.mother_occupation}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-left text-xs text-slate-600 dark:text-slate-400">
                          {student.current_address || 'ស្នួល'}
                        </td>
                        <td className="px-4 py-3 text-left text-xs text-slate-500">
                          {student.lower_secondary_type || '—'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="font-bold text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-500/20">
                            {student.classroom?.name || '12A'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => setEditingStudent(student)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/20 transition-all active:scale-90"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingStudent(student)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/20 transition-all active:scale-90"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={student.id} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors group">
                      <td className="px-3.5 py-3 text-center font-mono font-bold text-slate-500">
                        {orderNum}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 text-left">
                        {student.student_code || student.code || '—'}
                      </td>
                      <td className="px-5 py-3 text-left">
                        <div className="flex items-start gap-3">
                          <StudentAvatar student={student} nameKm={nameKm} size="md" />
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 dark:text-white leading-tight">
                              {nameKm}
                            </div>
                            {nameEn && (
                              <div className="text-xs text-slate-500 mt-0.5">
                                {nameEn}
                              </div>
                            )}

                            <div className="flex flex-col gap-1 mt-1.5">
                              {formattedDob && (
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                                  <span>{formattedDob}</span>
                                </div>
                              )}

                              {student.father_name && (
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                  <User className="w-3.5 h-3.5 text-blue-500" />
                                  <span>ឪពុក៖ {student.father_name} ({student.father_occupation || 'កសិករ'})</span>
                                </div>
                              )}

                              {student.mother_name && (
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                  <Users className="w-3.5 h-3.5 text-pink-500" />
                                  <span>ម្តាយ៖ {student.mother_name} ({student.mother_occupation || 'មេផ្ទះ'})</span>
                                </div>
                              )}

                              {(student.user?.email || student.email) && (
                                <div className="flex items-center gap-1.5 text-[11px] text-blue-600 dark:text-blue-400 font-mono mt-0.5">
                                  <Mail className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                  <span className="truncate max-w-[200px]">{student.user?.email || student.email}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                          female
                            ? 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-500/10 dark:text-pink-400 dark:border-pink-500/20'
                            : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${female ? 'bg-pink-500' : 'bg-blue-500'}`} />
                          {female ? 'ស្រី' : 'ប្រុស'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-center">
                        {student.classroom?.name ? (
                          <span className="inline-flex items-center justify-center gap-1.5 font-medium">
                            <School className="w-4 h-4 text-amber-500" />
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
                      <td className="px-5 py-3 text-xs font-mono text-slate-500 text-center">
                        {student.parent_phone || student.phone || (student.father_name ? `ឪពុក: ${student.father_name}` : '—')}
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                          student.status === 'active' || !student.status
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                            : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            student.status === 'active' || !student.status ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                          }`} />
                          {student.status === 'suspended' ? 'ផ្អាក' : 'សកម្ម'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => setEditingStudent(student)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/20 transition-all active:scale-90"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingStudent(student)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/20 transition-all active:scale-90"
                            title="Delete"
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

        {/* Pagination Controls */}
        {!loading && students.length > 0 && itemsPerPage !== Infinity && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              បង្ហាញ {indexOfFirstItem + 1} ដល់ {Math.min(indexOfLastItem, students.length)} នៃ {students.length} នាក់
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(page => {
                  return page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1;
                })
                .map((page, index, array) => {
                  const prevPage = array[index - 1];
                  const showEllipsis = prevPage && page - prevPage > 1;

                  return (
                    <React.Fragment key={page}>
                      {showEllipsis && <span className="px-2 text-slate-400">...</span>}
                      <button
                        onClick={() => setCurrentPage(page)}
                        className={`min-w-[32px] h-8 rounded-lg text-xs font-semibold transition-all ${
                          currentPage === page
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {page}
                      </button>
                    </React.Fragment>
                  );
                })}

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ===== PDF Export Setup Modal ===== */}
      {isPdfModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#1e293b] rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scale-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                {lang === 'KH' ? 'ជ្រើសរើសទម្រង់ PDF' : 'PDF Export Options'}
              </h3>
              <button
                onClick={() => setIsPdfModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                {lang === 'KH'
                  ? 'សូមជ្រើសរើសទំហំក្រដាស និងទិសដៅដែលអ្នកចង់បានសម្រាប់ការបោះពុម្ព៖'
                  : 'Please select the paper size and orientation for printing:'}
              </p>

              <div className="grid grid-cols-2 gap-3">
                {/* A4 Portrait */}
                <button
                  onClick={() => executeExportPDF('A4', 'portrait')}
                  className="group flex flex-col items-center justify-center gap-3 p-4 border-2 border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl transition-all hover:bg-blue-50 dark:hover:bg-blue-500/10 active:scale-95"
                >
                  <div className="w-10 h-14 border-2 border-slate-300 dark:border-slate-600 rounded-sm group-hover:border-blue-500 transition-colors flex items-start justify-center pt-2">
                    <div className="w-6 h-0.5 bg-slate-300 dark:bg-slate-600 group-hover:bg-blue-500/50 rounded-full" />
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">A4</div>
                    <div className="text-xs text-slate-500">{lang === 'KH' ? 'បញ្ឈរ' : 'Portrait'}</div>
                  </div>
                </button>

                {/* A4 Landscape */}
                <button
                  onClick={() => executeExportPDF('A4', 'landscape')}
                  className="group flex flex-col items-center justify-center gap-3 p-4 border-2 border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl transition-all hover:bg-blue-50 dark:hover:bg-blue-500/10 active:scale-95"
                >
                  <div className="w-14 h-10 border-2 border-slate-300 dark:border-slate-600 rounded-sm group-hover:border-blue-500 transition-colors flex flex-col justify-center pl-2 gap-1">
                    <div className="w-8 h-0.5 bg-slate-300 dark:bg-slate-600 group-hover:bg-blue-500/50 rounded-full" />
                    <div className="w-6 h-0.5 bg-slate-300 dark:bg-slate-600 group-hover:bg-blue-500/50 rounded-full" />
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">A4</div>
                    <div className="text-xs text-slate-500">{lang === 'KH' ? 'ដេក' : 'Landscape'}</div>
                  </div>
                </button>

                {/* A5 Portrait */}
                <button
                  onClick={() => executeExportPDF('A5', 'portrait')}
                  className="group flex flex-col items-center justify-center gap-3 p-4 border-2 border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl transition-all hover:bg-blue-50 dark:hover:bg-blue-500/10 active:scale-95"
                >
                  <div className="w-8 h-11 border-2 border-slate-300 dark:border-slate-600 rounded-sm group-hover:border-blue-500 transition-colors flex items-start justify-center pt-2">
                    <div className="w-4 h-0.5 bg-slate-300 dark:bg-slate-600 group-hover:bg-blue-500/50 rounded-full" />
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">A5</div>
                    <div className="text-xs text-slate-500">{lang === 'KH' ? 'បញ្ឈរ' : 'Portrait'}</div>
                  </div>
                </button>

                {/* A5 Landscape */}
                <button
                  onClick={() => executeExportPDF('A5', 'landscape')}
                  className="group flex flex-col items-center justify-center gap-3 p-4 border-2 border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl transition-all hover:bg-blue-50 dark:hover:bg-blue-500/10 active:scale-95"
                >
                  <div className="w-11 h-8 border-2 border-slate-300 dark:border-slate-600 rounded-sm group-hover:border-blue-500 transition-colors flex flex-col justify-center pl-2 gap-1">
                    <div className="w-6 h-0.5 bg-slate-300 dark:bg-slate-600 group-hover:bg-blue-500/50 rounded-full" />
                    <div className="w-4 h-0.5 bg-slate-300 dark:bg-slate-600 group-hover:bg-blue-500/50 rounded-full" />
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400">A5</div>
                    <div className="text-xs text-slate-500">{lang === 'KH' ? 'ដេក' : 'Landscape'}</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setIsPdfModalOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white transition-colors"
              >
                {lang === 'KH' ? 'បោះបង់' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Other Modals */}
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
