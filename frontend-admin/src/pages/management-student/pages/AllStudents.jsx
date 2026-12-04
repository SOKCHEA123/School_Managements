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

const FONT_HEADER_TOP = 'Khmer M1';
const FONT_BODY_TABLE = 'Khmer OS Battambang';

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

    const selectedClassObj = selectedClassroom
      ? classrooms.find((c) => String(c.id) === String(selectedClassroom))
      : null;
    const classLabel = selectedClassObj?.name || 'គ្រប់ថ្នាក់ទាំងអស់';
    const safeFileClass = (selectedClassObj?.name || 'All').replace(/[\\/:*?"<>|]/g, '_');
    const dateStr = new Date().toISOString().slice(0, 10);

    const headers = [
      'ល.រ',
      'អត្តលេខ',
      'ឈ្មោះសិស្ស (ខ្មែរ)',
      'ឈ្មោះឡាតាំង',
      'ភេទ',
      'ថ្ងៃខែឆ្នាំកំណើត',
      'ថ្នាក់រៀន',
      'ផ្នែកសិក្សា',
      'ឈ្មោះឪពុក',
      'មុខរបរឪពុក',
      'ឈ្មោះម្តាយ',
      'មុខរបរម្តាយ',
      'ទីលំនៅបច្ចុប្បន្ន',
      'អនុវិទ្យាល័យ/បឋមភូមិ',
      'លេខទូរស័ព្ទអាណាព្យាបាល',
      'ស្ថានភាព',
    ];

    const colCount = headers.length; // 16 columns (A -> P)

    const dataRows = students.map((s, index) => {
      const { nameKm, nameEn } = getStudentNames(s);
      const formattedDob = s.dob
        ? String(s.dob).includes('T')
          ? String(s.dob).split('T')[0]
          : String(s.dob)
        : '';

      return [
        index + 1,
        s.student_code || s.code || '',
        nameKm === '—' ? '' : nameKm,
        nameEn || '',
        isFemaleGender(s.gender) ? 'ស្រី' : 'ប្រុស',
        formattedDob,
        s.classroom?.name || 'មិនទាន់ចាត់ថ្នាក់',
        s.stream === 'social' ? 'សង្គម' : 'វិទ្យាសាស្ត្រ',
        s.father_name || '',
        s.father_occupation || '',
        s.mother_name || '',
        s.mother_occupation || '',
        s.current_address || '',
        s.lower_secondary_type || '',
        s.parent_phone || s.phone || '',
        s.status === 'suspended' ? 'ផ្អាក' : 'សកម្ម',
      ];
    });

    const makeRow = (values) => {
      const row = new Array(colCount).fill('');
      values.forEach((val, i) => {
        if (i < colCount) row[i] = val;
      });
      return row;
    };

    // ក្បាលលើ (Khmer M1) + ចន្លោះ + តារាងខាងក្រោម (Khmer OS Battambang)
    const sheetRows = [
      makeRow(['ក្រសួងអប់រំ យុវជន និងកីឡា', '', '', '', '', '', '', '', '', '', 'ព្រះរាជាណាចក្រកម្ពុជា']),
      makeRow(['មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្តក្រចេះ', '', '', '', '', '', '', '', '', '', 'ជាតិ សាសនា ព្រះមហាក្សត្រ']),
      makeRow(['វិទ្យាល័យ ហ៊ុន សែន ស្នួល', '', '', '', '', '', '', '', '', '', '***']),
      makeRow([]),
      makeRow(['បញ្ជីរាយនាមសិស្ស']),
      makeRow([`ថ្នាក់៖ ${classLabel}   |   ឆ្នាំសិក្សា៖ ២០២៥-២០២៦   |   សរុប៖ ${students.length} នាក់ (ស្រី៖ ${femaleCount} នាក់ / ប្រុស៖ ${maleCount} នាក់)`]),
      makeRow([]),
      headers,
      ...dataRows,
      makeRow([]),
      makeRow(['', '', '', '', '', '', '', '', '', '', '', '', `ធ្វើនៅ វិទ្យាល័យ ហ៊ុន សែន ស្នួល ថ្ងៃទី ${dateStr}`]),
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(sheetRows);

    const headerRowIndex = 7; // ជួរទី 8 (0-based index 7)
    const dataStartRowIndex = headerRowIndex + 1; // ជួរទី 9 (0-based index 8)
    const dataEndRowIndex = dataStartRowIndex + dataRows.length - 1;
    const centeredCols = new Set([0, 1, 4, 5, 6, 7, 14, 15]);

    const thinBorder = {
      top: { style: 'thin', color: { rgb: '334155' } },
      bottom: { style: 'thin', color: { rgb: '334155' } },
      left: { style: 'thin', color: { rgb: '334155' } },
      right: { style: 'thin', color: { rgb: '334155' } },
    };

    for (let r = 0; r < sheetRows.length; r++) {
      for (let c = 0; c < colCount; c++) {
        const cellRef = XLSX.utils.encode_cell({ r, c });
        if (!worksheet[cellRef]) continue;

        const isTopHeaderBlock = r <= 5;
        const isTableHeaderRow = r === headerRowIndex;
        const isTableDataRow = r >= dataStartRowIndex && r <= dataEndRowIndex;

        if (isTopHeaderBlock) {
          const isMainTitle = r === 4;
          const isSubTitle = r === 5;
          const isRightKingdomBlock = c >= 10;

          worksheet[cellRef].s = {
            font: {
              name: FONT_HEADER_TOP,
              sz: isMainTitle ? 15 : isSubTitle ? 11 : 11.5,
              bold: r <= 2 || isMainTitle,
              color: { rgb: '0F172A' },
            },
            alignment: {
              horizontal: isMainTitle || isSubTitle || isRightKingdomBlock ? 'center' : 'left',
              vertical: 'center',
              wrapText: true,
            },
          };
        } else if (isTableHeaderRow) {
          worksheet[cellRef].s = {
            font: {
              name: FONT_BODY_TABLE,
              sz: 10.5,
              bold: true,
              color: { rgb: '0F172A' },
            },
            fill: {
              patternType: 'solid',
              fgColor: { rgb: 'E2E8F0' },
            },
            border: thinBorder,
            alignment: {
              horizontal: 'center',
              vertical: 'center',
              wrapText: true,
            },
          };
        } else if (isTableDataRow) {
          worksheet[cellRef].s = {
            font: {
              name: FONT_BODY_TABLE,
              sz: 10,
              bold: false,
              color: { rgb: '1E293B' },
            },
            fill: {
              patternType: 'solid',
              fgColor: { rgb: r % 2 === 1 ? 'FFFFFF' : 'F8FAFC' },
            },
            border: thinBorder,
            alignment: {
              horizontal: centeredCols.has(c) ? 'center' : 'left',
              vertical: 'center',
              wrapText: true,
            },
          };
        } else {
          worksheet[cellRef].s = {
            font: {
              name: FONT_BODY_TABLE,
              sz: 10.5,
              color: { rgb: '0F172A' },
            },
            alignment: {
              vertical: 'center',
              wrapText: true,
            },
          };
        }
      }
    }

    // Merge cells សម្រាប់ក្បាលលើ និងចំណងជើង
    worksheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 5 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: 5 } },
      { s: { r: 0, c: 10 }, e: { r: 0, c: 15 } },
      { s: { r: 1, c: 10 }, e: { r: 1, c: 15 } },
      { s: { r: 2, c: 10 }, e: { r: 2, c: 15 } },
      { s: { r: 4, c: 0 }, e: { r: 4, c: 15 } },
      { s: { r: 5, c: 0 }, e: { r: 5, c: 15 } },
    ];

    // ទទឹង Column ស្ដង់ដារ
    worksheet['!cols'] = [
      { wch: 7 },
      { wch: 15 },
      { wch: 24 },
      { wch: 22 },
      { wch: 8 },
      { wch: 16 },
      { wch: 14 },
      { wch: 14 },
      { wch: 20 },
      { wch: 18 },
      { wch: 20 },
      { wch: 18 },
      { wch: 24 },
      { wch: 22 },
      { wch: 20 },
      { wch: 12 },
    ];

    // កម្ពស់ជួរ (Row Heights)
    worksheet['!rows'] = [
      { hpt: 24 },
      { hpt: 24 },
      { hpt: 24 },
      { hpt: 10 },
      { hpt: 30 },
      { hpt: 22 },
      { hpt: 10 },
      { hpt: 28 },
      ...dataRows.map(() => ({ hpt: 22 })),
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'បញ្ជីសិស្ស');

    XLSX.writeFile(workbook, `បញ្ជីសិស្ស_${safeFileClass}_${dateStr}.xlsx`);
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