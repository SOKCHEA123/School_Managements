import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FileText,
  Users,
  Clock,
  CheckCircle2,
  School,
  Search,
  RotateCcw,
  X,
  List,
  GraduationCap,
  RefreshCw,
} from 'lucide-react';
import FilterSelect from '../../management&student/ui/FilterSelect';
import ModuleStatsCards from '../../management&student/ui/ModuleStatsCards';
import ModuleHeader from '../../management&student/ui/ModuleHeader';
import ModulePagination from '../../management&student/ui/ModulePagination';
import EnrollmentsTable, { STATUS_CONFIG } from '../tables/EnrollmentsTable';
import EnrollmentFormModal from '../modals/EnrollmentFormModal';
import DeleteEnrollmentConfirm from '../modals/DeleteEnrollmentConfirm';
import StudentPdfExportModal from '../../management&student/ui/StudentPdfExportModal';
import { enrollmentService } from '../../../../services';
import API from '../../../../services/api';
import { useApp } from '../../../../context/AppContext';
import { defaultClassrooms } from '../../management&student/utils/studentHelpers';
import { exportRowsToExcel, printKhmerDocument } from '../../management&student/utils/khmerDocExport';

const PAGE_SIZES = [10, 50, 500, 'all'];

const EnrollmentsPage = ({ lang: langProp }) => {
  const { lang: contextLang } = useApp();
  const lang = langProp || contextLang || 'KH';
  const isKH = lang === 'KH';

  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [classrooms, setClassrooms] = useState(defaultClassrooms);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [approving, setApproving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassroom, setSelectedClassroom] = useState('');
  const [selectedGradeLevel, setSelectedGradeLevel] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEnrollment, setEditingEnrollment] = useState(null);
  const [enrollmentToDelete, setEnrollmentToDelete] = useState(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  const showMsg = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3500);
  };

  const fetchClassrooms = useCallback(async () => {
    try {
      const res = await API.get('/admin/classrooms');
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      if (list.length > 0) setClassrooms(list);
    } catch {
      // fallback to defaults
    }
  }, []);

  const fetchStudents = useCallback(async () => {
    try {
      const res = await API.get('/admin/students');
      const list = res.data?.data || (Array.isArray(res.data) ? res.data : []);
      setStudents(list);
    } catch {
      setStudents([]);
    }
  }, []);

  const fetchEnrollments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await enrollmentService.getEnrollments();
      const list = res?.data || (Array.isArray(res) ? res : []);
      setEnrollments(list);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isKH ? 'បរាជ័យក្នុងការទាញយកទិន្នន័យចុះឈ្មោះ' : 'Failed to load enrollments.')
      );
      setEnrollments([]);
    } finally {
      setLoading(false);
    }
  }, [isKH]);

  useEffect(() => {
    fetchClassrooms();
    fetchStudents();
    fetchEnrollments();
  }, [fetchClassrooms, fetchStudents, fetchEnrollments]);

  const filteredEnrollments = useMemo(() => {
    let list = [...enrollments];
    const q = searchTerm.trim().toLowerCase();

    if (q) {
      list = list.filter((row) => {
        const name = String(row.student_name || row.student_full_name_km || '').toLowerCase();
        const nameEn = String(row.student_name_en || row.student_full_name_en || '').toLowerCase();
        const code = String(row.student_code || row.student_saved_code || '').toLowerCase();
        const parent = String(row.parent_name || '').toLowerCase();
        const phone = String(row.parent_phone || '').toLowerCase();
        const school = String(row.previous_school || '').toLowerCase();
        return (
          name.includes(q) ||
          nameEn.includes(q) ||
          code.includes(q) ||
          parent.includes(q) ||
          phone.includes(q) ||
          school.includes(q)
        );
      });
    }

    if (selectedClassroom) {
      list = list.filter((row) => String(row.classroom_id || '') === String(selectedClassroom));
    }

    if (selectedGradeLevel) {
      list = list.filter(
        (row) =>
          String(row.grade_level || row.classroom_grade_level || '') === String(selectedGradeLevel)
      );
    }

    if (selectedGender) {
      list = list.filter((row) => {
        const value = String(row.gender || '').toLowerCase();
        const isFemale = value === 'f' || value === 'female';
        return selectedGender === 'F' ? isFemale : !isFemale;
      });
    }

    if (selectedStatus) {
      list = list.filter(
        (row) => String(row.status || 'pending').toLowerCase() === selectedStatus
      );
    }

    return list;
  }, [enrollments, searchTerm, selectedClassroom, selectedGradeLevel, selectedGender, selectedStatus]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedClassroom, selectedGradeLevel, selectedGender, selectedStatus, itemsPerPage]);

  const hasActiveFilters = Boolean(
    searchTerm.trim() ||
      selectedClassroom ||
      selectedGradeLevel ||
      selectedGender ||
      selectedStatus
  );

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedClassroom('');
    setSelectedGradeLevel('');
    setSelectedGender('');
    setSelectedStatus('');
    setItemsPerPage(50);
    setCurrentPage(1);
  };

  const stats = useMemo(() => {
    const total = filteredEnrollments.length;
    const pending = filteredEnrollments.filter((r) => String(r.status) === 'pending').length;
    const approved = filteredEnrollments.filter((r) => String(r.status) === 'approved').length;
    const female = filteredEnrollments.filter((r) =>
      ['f', 'female'].includes(String(r.gender || '').toLowerCase())
    ).length;

    return [
      {
        label: isKH ? 'ការចុះឈ្មោះសរុប' : 'Total Enrollments',
        value: total,
        icon: FileText,
        bg: 'bg-emerald-50 dark:bg-emerald-500/10',
        text: 'text-emerald-600 dark:text-emerald-400',
      },
      {
        label: isKH ? 'រង់ចាំអនុម័ត' : 'Pending',
        value: pending,
        icon: Clock,
        bg: 'bg-amber-50 dark:bg-amber-500/10',
        text: 'text-amber-600 dark:text-amber-400',
      },
      {
        label: isKH ? 'បានអនុម័ត' : 'Approved',
        value: approved,
        icon: CheckCircle2,
        bg: 'bg-blue-50 dark:bg-blue-500/10',
        text: 'text-blue-600 dark:text-blue-400',
      },
      {
        label: isKH ? 'សិស្សស្រី' : 'Female Students',
        value: female,
        icon: Users,
        bg: 'bg-rose-50 dark:bg-rose-500/10',
        text: 'text-rose-600 dark:text-rose-400',
      },
    ];
  }, [filteredEnrollments, isKH]);

  const isAll = itemsPerPage === Infinity;
  const totalPages = isAll ? 1 : Math.max(1, Math.ceil(filteredEnrollments.length / itemsPerPage));
  const indexOfLastItem = isAll ? filteredEnrollments.length : currentPage * itemsPerPage;
  const indexOfFirstItem = isAll ? 0 : indexOfLastItem - itemsPerPage;
  const currentEnrollments = isAll
    ? filteredEnrollments
    : filteredEnrollments.slice(indexOfFirstItem, indexOfLastItem);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      if (editingEnrollment) {
        await enrollmentService.updateEnrollment(editingEnrollment.id, payload);
        showMsg(isKH ? '✅ បានកែប្រែការចុះឈ្មោះដោយជោគជ័យ!' : '✅ Enrollment updated!');
      } else {
        await enrollmentService.createEnrollment(payload);
        showMsg(isKH ? '✅ បង្កើតការចុះឈ្មោះចូលរៀនដោយជោគជ័យ!' : '✅ Enrollment created!');
      }
      setIsFormOpen(false);
      setEditingEnrollment(null);
      fetchEnrollments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isKH ? 'បរាជ័យក្នុងការរក្សាទុកទិន្នន័យ' : 'Failed to save enrollment.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (row) => {
    setApproving(true);
    try {
      await enrollmentService.approveEnrollment(row.id, { classroom_id: row.classroom_id });
      showMsg(isKH ? '✅ បានអនុម័តការចុះឈ្មោះដោយជោគជ័យ!' : '✅ Enrollment approved!');
      fetchEnrollments();
      fetchStudents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isKH ? 'បរាជ័យក្នុងការអនុម័ត' : 'Failed to approve enrollment.')
      );
    } finally {
      setApproving(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await enrollmentService.deleteEnrollment(id);
      showMsg(isKH ? '✅ បានលុបការចុះឈ្មោះរួចរាល់' : '✅ Enrollment deleted.');
      setEnrollmentToDelete(null);
      fetchEnrollments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isKH ? 'បរាជ័យក្នុងការលុបទិន្នន័យ' : 'Failed to delete enrollment.')
      );
    } finally {
      setDeleting(false);
    }
  };

  const classroomOptions = classrooms.map((c) => ({ value: c.id, label: c.name }));
  const gradeOptions = [7, 8, 9, 10, 11, 12].map((grade) => ({
    value: grade,
    label: isKH ? `ថ្នាក់ទី ${grade}` : `Grade ${grade}`,
  }));
  const genderOptions = [
    { value: 'M', label: isKH ? 'ប្រុស' : 'Male' },
    { value: 'F', label: isKH ? 'ស្រី' : 'Female' },
  ];
  const statusOptions = Object.entries(STATUS_CONFIG).map(([value, cfg]) => ({
    value,
    label: isKH ? cfg.kh : cfg.en,
  }));

  const handleExportExcel = () => {
    if (filteredEnrollments.length === 0) return;
    exportRowsToExcel({
      fileName: `Enrollments_${new Date().toISOString().slice(0, 10)}.xlsx`,
      sheetName: 'Enrollments',
      columns: [
        { label: 'ល.រ', width: 6, value: (_row, index) => index + 1 },
        {
          label: 'អត្តលេខ',
          width: 14,
          value: (row) => row.student_code || row.student_saved_code || '',
        },
        {
          label: 'ឈ្មោះខ្មែរ',
          width: 22,
          value: (row) => row.student_name || row.student_full_name_km || '',
        },
        {
          label: 'ឈ្មោះឡាតាំង',
          width: 20,
          value: (row) => row.student_name_en || row.student_full_name_en || '',
        },
        {
          label: 'ភេទ',
          width: 8,
          value: (row) =>
            ['f', 'female'].includes(String(row.gender || '').toLowerCase())
              ? isKH
                ? 'ស្រី'
                : 'Female'
              : isKH
                ? 'ប្រុស'
                : 'Male',
        },
        { label: 'ថ្នាក់រៀន', width: 12, value: (row) => row.classroom_name || '' },
        {
          label: 'កម្រិត',
          width: 10,
          value: (row) => row.grade_level ?? row.classroom_grade_level ?? '',
        },
        { label: 'អាណាព្យាបាល', key: 'parent_name', width: 22 },
        { label: 'ទូរស័ព្ទ', key: 'parent_phone', width: 16 },
        { label: 'សាលាចាស់', key: 'previous_school', width: 22 },
        {
          label: 'កាលបរិច្ឆេទ',
          width: 14,
          value: (row) => (row.enrollment_date ? String(row.enrollment_date).split('T')[0] : ''),
        },
        {
          label: 'ស្ថានភាព',
          width: 12,
          value: (row) => {
            const cfg = STATUS_CONFIG[String(row.status || 'pending').toLowerCase()] || STATUS_CONFIG.pending;
            return isKH ? cfg.kh : cfg.en;
          },
        },
      ],
      rows: filteredEnrollments,
    });
  };

  const handleExportPdf = (pageSize = 'A4', orientation = 'landscape') => {
    if (filteredEnrollments.length === 0) return;

    printKhmerDocument({
      lang,
      title: isKH ? 'បញ្ជីរាយនាមសិស្សចុះឈ្មោះចូលរៀន' : 'Student Enrollment List',
      subtitleLines: [
        selectedClassroom
          ? `${isKH ? 'ថ្នាក់៖' : 'Class:'} ${
              classrooms.find((c) => String(c.id) === String(selectedClassroom))?.name || ''
            }`
          : isKH
            ? 'គ្រប់ថ្នាក់ទាំងអស់'
            : 'All Classes',
      ],
      pageSize,
      orientation,
      columns: [
        { label: 'ល.រ', width: 4 },
        { label: 'អត្តលេខ', width: 9 },
        { label: 'ឈ្មោះសិស្ស', width: 16, align: 'left' },
        { label: 'ភេទ', width: 6 },
        { label: 'ថ្នាក់', width: 7 },
        { label: 'កម្រិត', width: 6 },
        { label: 'អាណាព្យាបាល', width: 14, align: 'left' },
        { label: 'ទូរស័ព្ទ', width: 11 },
        { label: 'សាលាចាស់', width: 13, align: 'left' },
        { label: 'កាលបរិច្ឆេទ', width: 9 },
        { label: 'ស្ថានភាព', width: 8 },
      ],
      rows: filteredEnrollments.map((row, index) => {
        const cfg = STATUS_CONFIG[String(row.status || 'pending').toLowerCase()] || STATUS_CONFIG.pending;
        return [
          index + 1,
          row.student_code || row.student_saved_code || '—',
          row.student_name || row.student_full_name_km || '—',
          ['f', 'female'].includes(String(row.gender || '').toLowerCase()) ? 'ស្រី' : 'ប្រុស',
          row.classroom_name || '—',
          row.grade_level ?? row.classroom_grade_level ?? '—',
          row.parent_name || '—',
          row.parent_phone || '—',
          row.previous_school || '—',
          row.enrollment_date ? String(row.enrollment_date).split('T')[0] : '—',
          isKH ? cfg.kh : cfg.en,
        ];
      }),
    });
  };

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      <ModuleHeader
        lang={lang}
        icon={FileText}
        theme="emerald"
        titleKh="ការចុះឈ្មោះចូលរៀន"
        titleEn="Student Enrollment"
        subtitleKh="គ្រប់គ្រងការចុះឈ្មោះសិស្សថ្មី ឯកសារ និងការចាត់ថ្នាក់រៀន"
        subtitleEn="Manage new student registrations, documents, and classroom placement."
        disabled={filteredEnrollments.length === 0 || loading}
        onExportExcel={handleExportExcel}
        onOpenPdf={() => setIsPdfModalOpen(true)}
        onAdd={() => {
          setEditingEnrollment(null);
          setIsFormOpen(true);
        }}
        addLabelKh="ចុះឈ្មោះចូលរៀន"
        addLabelEn="New Enrollment"
      />

      <ModuleStatsCards stats={stats} lang={lang} />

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

      {/* Filter Bar */}
      <div className="bg-white dark:bg-[#1e293b] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500 dark:text-emerald-400 pointer-events-none" />
            <input
              type="text"
              placeholder={
                isKH
                  ? 'ស្វែងរកតាមឈ្មោះ, អត្តលេខ, អាណាព្យាបាល ឬសាលាចាស់...'
                  : 'Search by name, code, guardian, or previous school...'
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto">
            <FilterSelect
              value={selectedClassroom}
              onChange={(e) => setSelectedClassroom(e.target.value)}
              options={classroomOptions}
              placeholder={isKH ? 'គ្រប់ថ្នាក់' : 'All Classes'}
              icon={School}
              iconColor="text-amber-500 dark:text-amber-400"
            />
            <FilterSelect
              value={selectedGradeLevel}
              onChange={(e) => setSelectedGradeLevel(e.target.value)}
              options={gradeOptions}
              placeholder={isKH ? 'គ្រប់កម្រិតថ្នាក់' : 'All Grades'}
              icon={GraduationCap}
              iconColor="text-violet-500 dark:text-violet-400"
              minWidth="min-w-[155px]"
            />
            <FilterSelect
              value={selectedGender}
              onChange={(e) => setSelectedGender(e.target.value)}
              options={genderOptions}
              placeholder={isKH ? 'គ្រប់ភេទ' : 'All Genders'}
              icon={Users}
              iconColor="text-pink-500 dark:text-pink-400"
            />
            <FilterSelect
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              options={statusOptions}
              placeholder={isKH ? 'គ្រប់ស្ថានភាព' : 'All Status'}
              icon={Clock}
              iconColor="text-emerald-500 dark:text-emerald-400"
              minWidth="min-w-[150px]"
            />

            <button
              type="button"
              onClick={fetchEnrollments}
              className="p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-xl transition-all cursor-pointer"
              title={isKH ? 'ផ្ទុកឡើងវិញ' : 'Refresh'}
            >
              <RefreshCw className={`w-4 h-4 ${loading || approving ? 'animate-spin' : ''}`} />
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-[14px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                title={isKH ? 'សម្អាតតម្រង' : 'Reset Filters'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isKH ? 'សម្អាត' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-[13px] text-slate-500 dark:text-slate-400 font-medium">
            <FileText className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
            <span>
              {isKH
                ? `បង្ហាញ ${filteredEnrollments.length} កំណត់ត្រា`
                : `Showing ${filteredEnrollments.length} record${filteredEnrollments.length !== 1 ? 's' : ''}`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
            <List className="w-4 h-4 text-indigo-500 dark:text-indigo-400 pointer-events-none" />
            <select
              value={isAll ? 'all' : itemsPerPage}
              onChange={(e) =>
                setItemsPerPage(e.target.value === 'all' ? Infinity : Number(e.target.value))
              }
              className="text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-4"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size === 'all'
                    ? isKH
                      ? 'បង្ហាញទាំងអស់'
                      : 'Show All'
                    : isKH
                      ? `បង្ហាញ ${size}`
                      : `Show ${size}`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <EnrollmentsTable
          lang={lang}
          enrollments={currentEnrollments}
          loading={loading}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
          onEditEnrollment={(row) => {
            setEditingEnrollment(row);
            setIsFormOpen(true);
          }}
          onDeleteEnrollment={setEnrollmentToDelete}
          onApproveEnrollment={handleApprove}
        />

        {!loading && filteredEnrollments.length > 0 && !isAll && (
          <ModulePagination
            lang={lang}
            total={filteredEnrollments.length}
            currentPage={currentPage}
            totalPages={totalPages}
            indexOfFirstItem={indexOfFirstItem}
            indexOfLastItem={indexOfLastItem}
            setCurrentPage={setCurrentPage}
          />
        )}
      </div>

      <EnrollmentFormModal
        isOpen={isFormOpen}
        enrollment={editingEnrollment}
        students={students}
        classrooms={classrooms}
        submitting={submitting}
        lang={lang}
        onClose={() => {
          setIsFormOpen(false);
          setEditingEnrollment(null);
        }}
        onSubmit={handleSubmit}
      />

      <StudentPdfExportModal
        isOpen={isPdfModalOpen}
        lang={lang}
        onClose={() => setIsPdfModalOpen(false)}
        onExport={(pageSize, orientation) => {
          setIsPdfModalOpen(false);
          handleExportPdf(pageSize, orientation);
        }}
      />

      <DeleteEnrollmentConfirm
        enrollment={enrollmentToDelete}
        deleting={deleting}
        onClose={() => setEnrollmentToDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default EnrollmentsPage;
