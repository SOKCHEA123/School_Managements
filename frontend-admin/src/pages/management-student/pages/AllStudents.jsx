import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as XLSX from 'xlsx';
import API from '../../../services/api';
import { useApp } from '../../../context/AppContext';
import InputStudent from '../modals/InputStudent';
import EditStudent from '../modals/EditStudent';
import DeleteStudent from '../modals/DeleteStudent';
import StudentManagementHeader from '../components/ui/StudentManagementHeader';
import StudentStatsCards from '../components/ui/StudentStatsCards';
import StudentFilters from '../components/ui/StudentFilters';
import StudentResults from '../components/tables/StudentResults';
import StudentPdfExportModal from '../components/ui/StudentPdfExportModal';
import { defaultClassrooms, isFemaleGender, isMaleGender } from '../utils/studentHelpers';
import { getStudentNames } from '../shared/getStudentNames';

const AllStudents = () => {
  const { lang } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [allStudents, setAllStudents] = useState([]);
  const [students, setStudents] = useState([]);
  const [classrooms, setClassrooms] = useState(defaultClassrooms);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassroom, setSelectedClassroom] = useState('');
  const [selectedGender, setSelectedGender] = useState(() => searchParams.get('gender') || '');
  const [selectedStream, setSelectedStream] = useState(() => searchParams.get('stream') || '');
  const [selectedGradeLevel, setSelectedGradeLevel] = useState(() => searchParams.get('grade_level') || '');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [viewMode, setViewMode] = useState('standard');

  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);

  const [isInputOpen, setIsInputOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);

  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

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
    setCurrentPage(1);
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

  const totalPages = Math.ceil(students.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = itemsPerPage === Infinity
    ? students
    : students.slice(indexOfFirstItem, indexOfLastItem);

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

    const formatDate = (dateString) => {
      if (!dateString) return '—';
      const str = String(dateString);
      if (str.includes('T')) return str.split('T')[0];
      return str;
    };

    const logoUrl = `${window.location.origin}/images/school-logo.png`;

    const rowsHtml = students
      .map((s, idx) => {
        const { nameKm, nameEn } = getStudentNames(s);
        const formattedDob = formatDate(s.dob || s.date_of_birth);
        const orderNum = s.order_number || idx + 1;

        return `
        <tr>
          <td style="text-align:center; font-weight:400;">${orderNum}</td>
          <td style="text-align:center; font-family:monospace;">${s.student_code || s.code || '—'}</td>
          <td style="text-align:left; font-weight:400; letter-spacing: 0.5px;">${nameKm}</td>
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
            font-family: 'Khmer OS Battambang', 'Battambang', 'Kantumruy Pro', sans-serif;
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
            <div>ធ្វើនៅ វិទ្យាល័យ ហុន សែន ស្នួល</div>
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
    <div className="space-y-6 font-khmer transition-colors duration-200">
      {/* ===== Top Header ===== */}
      <StudentManagementHeader
        lang={lang}
        students={students}
        loading={loading}
        onExportExcel={handleExportExcel}
        onOpenPdf={() => setIsPdfModalOpen(true)}
        onAddStudent={() => setIsInputOpen(true)}
      />

      {/* ===== Mini Stats Cards ===== */}
      <StudentStatsCards
        lang={lang}
        students={students}
        femaleCount={femaleCount}
        maleCount={maleCount}
        classrooms={classrooms}
      />

      {/* ===== Notifications — emoji ដូច StudentTransfer ===== */}
      {success && (
        <div className="p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
          ✅ {success}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20">
          ❌ {error}
        </div>
      )}

      {/* ===== Filter and Search Bar ===== */}
      <StudentFilters
        lang={lang}
        students={students}
        classrooms={classrooms}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        selectedClassroom={selectedClassroom}
        setSelectedClassroom={setSelectedClassroom}
        selectedGradeLevel={selectedGradeLevel}
        setSelectedGradeLevel={setSelectedGradeLevel}
        selectedGender={selectedGender}
        setSelectedGender={setSelectedGender}
        selectedStream={selectedStream}
        setSelectedStream={setSelectedStream}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        itemsPerPage={itemsPerPage}
        setItemsPerPage={setItemsPerPage}
        setCurrentPage={setCurrentPage}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      {/* ===== Main Table Card ===== */}
      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <StudentResults
          lang={lang}
          students={students}
          currentStudents={currentStudents}
          loading={loading}
          viewMode={viewMode}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
          onEditStudent={setEditingStudent}
          onDeleteStudent={setDeletingStudent}
          itemsPerPage={itemsPerPage}
          currentPage={currentPage}
          totalPages={totalPages}
          indexOfFirstItem={indexOfFirstItem}
          indexOfLastItem={indexOfLastItem}
          setCurrentPage={setCurrentPage}
        />
      </div>

      {/* ===== PDF Export Setup Modal ===== */}
      <StudentPdfExportModal
        isOpen={isPdfModalOpen}
        lang={lang}
        onClose={() => setIsPdfModalOpen(false)}
        onExport={executeExportPDF}
      />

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