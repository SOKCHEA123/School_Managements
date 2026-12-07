import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  UserCheck,
  Users,
  Phone,
  GraduationCap,
  School,
  Search,
  RotateCcw,
  X,
  List,
} from 'lucide-react';
import FilterSelect from '../../management&student/ui/FilterSelect';
import ModuleStatsCards from '../../management&student/ui/ModuleStatsCards';
import ModuleHeader from '../../management&student/ui/ModuleHeader';
import ModulePagination from '../../management&student/ui/ModulePagination';
import ParentsTable, { RELATIONSHIP_CONFIG } from '../tables/ParentsTable';
import ParentFormModal from '../modals/ParentFormModal';
import DeleteParentConfirm from '../modals/DeleteParentConfirm';
import StudentPdfExportModal from '../../management&student/ui/StudentPdfExportModal';
import { parentService } from '../../../../services';
import API from '../../../../services/api';
import { useApp } from '../../../../context/AppContext';
import { defaultClassrooms } from '../../management&student/utils/studentHelpers';
import { exportRowsToExcel, printKhmerDocument } from '../../management&student/utils/khmerDocExport';

const PAGE_SIZES = [10, 50, 500, 'all'];

const ParentsPage = ({ lang: langProp }) => {
  const { lang: contextLang } = useApp();
  const lang = langProp || contextLang || 'KH';
  const isKH = lang === 'KH';

  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState([]);
  const [classrooms, setClassrooms] = useState(defaultClassrooms);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassroom, setSelectedClassroom] = useState('');
  const [selectedRelationship, setSelectedRelationship] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingParent, setEditingParent] = useState(null);
  const [parentToDelete, setParentToDelete] = useState(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  const showMsg = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3500);
  };

  useEffect(() => {
    const fetchClassrooms = async () => {
      try {
        const res = await API.get('/admin/classrooms');
        const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
        if (list.length > 0) setClassrooms(list);
      } catch {
        // fallback to defaults
      }
    };
    fetchClassrooms();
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

  const fetchParents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await parentService.getParents();
      const list = res?.data || (Array.isArray(res) ? res : []);
      setParents(list);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isKH ? 'បរាជ័យក្នុងការទាញយកទិន្នន័យអាណាព្យាបាល' : 'Failed to load parents.')
      );
      setParents([]);
    } finally {
      setLoading(false);
    }
  }, [isKH]);

  useEffect(() => {
    fetchParents();
    fetchStudents();
  }, [fetchParents, fetchStudents]);

  const filteredParents = useMemo(() => {
    let list = [...parents];
    const q = searchTerm.trim().toLowerCase();

    if (q) {
      list = list.filter((p) => {
        const nameKm = String(p.name_km || '').toLowerCase();
        const nameEn = String(p.name_en || '').toLowerCase();
        const phone = String(p.phone || '').toLowerCase();
        const occupation = String(p.occupation || '').toLowerCase();
        const studentName = String(p.student_name || '').toLowerCase();
        return (
          nameKm.includes(q) ||
          nameEn.includes(q) ||
          phone.includes(q) ||
          occupation.includes(q) ||
          studentName.includes(q)
        );
      });
    }

    if (selectedClassroom) {
      list = list.filter((p) => {
        const classroom = classrooms.find((c) => String(c.id) === String(selectedClassroom));
        return classroom ? p.classroom === classroom.name : true;
      });
    }

    if (selectedRelationship) {
      list = list.filter(
        (p) => String(p.relationship || 'guardian').toLowerCase() === selectedRelationship
      );
    }

    if (selectedStatus) {
      list = list.filter((p) => String(p.status || 'active').toLowerCase() === selectedStatus);
    }

    return list;
  }, [parents, searchTerm, selectedClassroom, selectedRelationship, selectedStatus, classrooms]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedClassroom, selectedRelationship, selectedStatus, itemsPerPage]);

  const hasActiveFilters = Boolean(
    searchTerm.trim() || selectedClassroom || selectedRelationship || selectedStatus
  );

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedClassroom('');
    setSelectedRelationship('');
    setSelectedStatus('');
    setItemsPerPage(50);
    setCurrentPage(1);
  };

  const stats = useMemo(() => {
    const total = filteredParents.length;
    const mothers = filteredParents.filter((p) => p.relationship === 'mother').length;
    const fathers = filteredParents.filter((p) => p.relationship === 'father').length;
    const withPhone = filteredParents.filter((p) => Boolean(p.phone)).length;

    return [
      {
        label: isKH ? 'អាណាព្យាបាលសរុប' : 'Total Parents',
        value: total,
        icon: Users,
        bg: 'bg-violet-50 dark:bg-violet-500/10',
        text: 'text-violet-600 dark:text-violet-400',
      },
      {
        label: isKH ? 'ម្តាយ' : 'Mothers',
        value: mothers,
        icon: UserCheck,
        bg: 'bg-rose-50 dark:bg-rose-500/10',
        text: 'text-rose-600 dark:text-rose-400',
      },
      {
        label: isKH ? 'ឪពុក' : 'Fathers',
        value: fathers,
        icon: UserCheck,
        bg: 'bg-blue-50 dark:bg-blue-500/10',
        text: 'text-blue-600 dark:text-blue-400',
      },
      {
        label: isKH ? 'មានលេខទូរស័ព្ទ' : 'With Phone',
        value: withPhone,
        icon: Phone,
        bg: 'bg-emerald-50 dark:bg-emerald-500/10',
        text: 'text-emerald-600 dark:text-emerald-400',
      },
    ];
  }, [filteredParents, isKH]);

  const isAll = itemsPerPage === Infinity;
  const totalPages = isAll ? 1 : Math.max(1, Math.ceil(filteredParents.length / itemsPerPage));
  const indexOfLastItem = isAll ? filteredParents.length : currentPage * itemsPerPage;
  const indexOfFirstItem = isAll ? 0 : indexOfLastItem - itemsPerPage;
  const currentParents = isAll
    ? filteredParents
    : filteredParents.slice(indexOfFirstItem, indexOfLastItem);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      if (editingParent) {
        await parentService.updateParent(editingParent.id, payload);
        showMsg(isKH ? '✅ បានកែប្រែព័ត៌មានអាណាព្យាបាលដោយជោគជ័យ!' : '✅ Parent updated successfully!');
      } else {
        await parentService.createParent(payload);
        showMsg(isKH ? '✅ បន្ថែមអាណាព្យាបាលដោយជោគជ័យ!' : '✅ Parent added successfully!');
      }
      setIsFormOpen(false);
      setEditingParent(null);
      fetchParents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isKH ? 'បរាជ័យក្នុងការរក្សាទុកទិន្នន័យ' : 'Failed to save parent.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await parentService.deleteParent(id);
      showMsg(isKH ? '✅ បានលុបព័ត៌មានអាណាព្យាបាលរួចរាល់' : '✅ Parent deleted.');
      setParentToDelete(null);
      fetchParents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isKH ? 'បរាជ័យក្នុងការលុបទិន្នន័យ' : 'Failed to delete parent.')
      );
    } finally {
      setDeleting(false);
    }
  };

  const classroomOptions = classrooms.map((c) => ({ value: c.id, label: c.name }));
  const relationshipOptions = Object.entries(RELATIONSHIP_CONFIG).map(([value, cfg]) => ({
    value,
    label: isKH ? cfg.kh : cfg.en,
  }));
  const statusOptions = [
    { value: 'active', label: isKH ? 'សកម្ម' : 'Active' },
    { value: 'inactive', label: isKH ? 'អសកម្ម' : 'Inactive' },
  ];

  const handleExportExcel = () => {
    if (filteredParents.length === 0) return;
    exportRowsToExcel({
      fileName: `Parents_${new Date().toISOString().slice(0, 10)}.xlsx`,
      sheetName: 'Parents',
      columns: [
        { label: 'ល.រ', width: 6, value: (_row, index) => index + 1 },
        { label: 'ឈ្មោះខ្មែរ', key: 'name_km', width: 24 },
        { label: 'ឈ្មោះឡាតាំង', key: 'name_en', width: 22 },
        {
          label: 'តួនាទី',
          width: 12,
          value: (row) => {
            const cfg = RELATIONSHIP_CONFIG[row.relationship] || RELATIONSHIP_CONFIG.guardian;
            return isKH ? cfg.kh : cfg.en;
          },
        },
        { label: 'លេខទូរស័ព្ទ', key: 'phone', width: 16 },
        { label: 'មុខរបរ', key: 'occupation', width: 18 },
        { label: 'សិស្ស', key: 'student_name', width: 22 },
        { label: 'ថ្នាក់រៀន', key: 'classroom', width: 12 },
        { label: 'អាសយដ្ឋាន', key: 'address', width: 24 },
        {
          label: 'ស្ថានភាព',
          width: 12,
          value: (row) =>
            String(row.status || 'active') === 'inactive'
              ? isKH
                ? 'អសកម្ម'
                : 'Inactive'
              : isKH
                ? 'សកម្ម'
                : 'Active',
        },
      ],
      rows: filteredParents,
    });
  };

  const handleExportPdf = (pageSize = 'A4', orientation = 'portrait') => {
    if (filteredParents.length === 0) return;

    printKhmerDocument({
      lang,
      title: isKH ? 'បញ្ជីរាយនាមអាណាព្យាបាលសិស្ស' : 'Parents List',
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
        { label: 'ល.រ', width: 5 },
        { label: 'ឈ្មោះអាណាព្យាបាល', width: 18, align: 'left' },
        { label: 'តួនាទី', width: 9 },
        { label: 'លេខទូរស័ព្ទ', width: 12 },
        { label: 'មុខរបរ', width: 12, align: 'left' },
        { label: 'សិស្សក្នុងបន្ទុក', width: 18, align: 'left' },
        { label: 'ថ្នាក់', width: 8 },
        { label: 'អាសយដ្ឋាន', width: 18, align: 'left' },
      ],
      rows: filteredParents.map((parent, index) => {
        const cfg = RELATIONSHIP_CONFIG[parent.relationship] || RELATIONSHIP_CONFIG.guardian;
        return [
          index + 1,
          parent.name_km || '—',
          isKH ? cfg.kh : cfg.en,
          parent.phone || '—',
          parent.occupation || '—',
          parent.student_name || '—',
          parent.classroom || '—',
          parent.address || '—',
        ];
      }),
    });
  };

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      <ModuleHeader
        lang={lang}
        icon={UserCheck}
        theme="violet"
        titleKh="អាណាព្យាបាល"
        titleEn="Parents Management"
        subtitleKh="ព័ត៌មានទំនាក់ទំនងមាតាបិតា និងអាណាព្យាបាលសិស្ស"
        subtitleEn="Manage parent and guardian contact records linked to students."
        disabled={filteredParents.length === 0 || loading}
        onExportExcel={handleExportExcel}
        onOpenPdf={() => setIsPdfModalOpen(true)}
        onAdd={() => {
          setEditingParent(null);
          setIsFormOpen(true);
        }}
        addLabelKh="បន្ថែមអាណាព្យាបាល"
        addLabelEn="Add Parent"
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
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-violet-500 dark:text-violet-400 pointer-events-none" />
            <input
              type="text"
              placeholder={
                isKH
                  ? 'ស្វែងរកតាមឈ្មោះ, ទូរស័ព្ទ, មុខរបរ ឬឈ្មោះសិស្ស...'
                  : 'Search by name, phone, occupation, or student...'
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 text-[14px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500 transition-all"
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
              value={selectedRelationship}
              onChange={(e) => setSelectedRelationship(e.target.value)}
              options={relationshipOptions}
              placeholder={isKH ? 'គ្រប់តួនាទី' : 'All Roles'}
              icon={GraduationCap}
              iconColor="text-violet-500 dark:text-violet-400"
            />
            <FilterSelect
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              options={statusOptions}
              placeholder={isKH ? 'គ្រប់ស្ថានភាព' : 'All Status'}
              icon={UserCheck}
              iconColor="text-emerald-500 dark:text-emerald-400"
            />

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
            <Users className="w-4 h-4 text-violet-500 dark:text-violet-400" />
            <span>
              {isKH
                ? `បង្ហាញ ${filteredParents.length} នាក់`
                : `Showing ${filteredParents.length} parent${filteredParents.length !== 1 ? 's' : ''}`}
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
        <ParentsTable
          lang={lang}
          parents={currentParents}
          loading={loading}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
          onEditParent={(parent) => {
            setEditingParent(parent);
            setIsFormOpen(true);
          }}
          onDeleteParent={setParentToDelete}
        />

        {!loading && filteredParents.length > 0 && !isAll && (
          <ModulePagination
            lang={lang}
            total={filteredParents.length}
            currentPage={currentPage}
            totalPages={totalPages}
            indexOfFirstItem={indexOfFirstItem}
            indexOfLastItem={indexOfLastItem}
            setCurrentPage={setCurrentPage}
          />
        )}
      </div>

      <ParentFormModal
        isOpen={isFormOpen}
        parent={editingParent}
        students={students}
        submitting={submitting}
        onClose={() => {
          setIsFormOpen(false);
          setEditingParent(null);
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

      <DeleteParentConfirm
        parent={parentToDelete}
        deleting={deleting}
        onClose={() => setParentToDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default ParentsPage;
