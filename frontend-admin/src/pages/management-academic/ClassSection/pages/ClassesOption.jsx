import React, { useMemo, useState } from 'react';
import { FileSpreadsheet, FileText, Layers, Plus } from 'lucide-react';
import * as XLSX from 'xlsx';
import ClassTable from '../components/tables/ClassTable';
import ClassStatsGrid from '../components/ui/ClassStatsGrid';
import ClassFilterBar from '../components/ui/ClassFilterBar';
import ClassCardGrid from '../components/ui/ClassCardGrid';
import ClassPagination from '../components/ui/ClassPagination';
import ClassFormModal from '../modals/ClassFormModal';
import ClassStudentsModal from '../modals/ClassStudentsModal';
import ConfirmDeleteModal from '../modals/ConfirmDeleteModal';
import { getCapacity, getStudentCount } from '../shared/constants';

const ClassesOption = () => {
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('__all__');
  const [capacityFilter, setCapacityFilter] = useState('__all__');
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [viewMode, setViewMode] = useState('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [deletingClass, setDeletingClass] = useState(null);
  const [managingClass, setManagingClass] = useState(null);

  const filteredClasses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return classes.filter((classItem) => {
      const matchesSearch =
        !query ||
        [
          classItem.code,
          classItem.name,
          classItem.gradeLevel,
          classItem.academicYear,
          classItem.classroom,
          classItem.homeroomTeacher,
          classItem.shift,
        ].some((value) => String(value || '').toLowerCase().includes(query));

      const matchesGrade =
        gradeFilter === '__all__' || classItem.gradeLevel === gradeFilter;

      const isFull = getStudentCount(classItem) >= getCapacity(classItem);
      const matchesCapacity =
        capacityFilter === '__all__' ||
        (capacityFilter === 'full' ? isFull : !isFull);

      return matchesSearch && matchesGrade && matchesCapacity;
    });
  }, [classes, search, gradeFilter, capacityFilter]);

  const pageCount =
    itemsPerPage === Infinity
      ? 1
      : Math.max(1, Math.ceil(filteredClasses.length / itemsPerPage));
  const activePage = Math.min(currentPage, pageCount);
  const pageClasses =
    itemsPerPage === Infinity
      ? filteredClasses
      : filteredClasses.slice((activePage - 1) * itemsPerPage, activePage * itemsPerPage);

  const rangeStart =
    filteredClasses.length === 0
      ? 0
      : (activePage - 1) * (itemsPerPage === Infinity ? filteredClasses.length : itemsPerPage) + 1;
  const rangeEnd = Math.min(
    itemsPerPage === Infinity ? filteredClasses.length : activePage * itemsPerPage,
    filteredClasses.length
  );

  const totalStudents = classes.reduce(
    (total, classItem) => total + getStudentCount(classItem),
    0
  );
  const availableClasses = classes.filter(
    (classItem) => getStudentCount(classItem) < getCapacity(classItem)
  ).length;
  const fullClasses = classes.length - availableClasses;

  const activeManagingClass = useMemo(
    () => classes.find((item) => item.id === managingClass?.id) || managingClass,
    [classes, managingClass]
  );

  const resetPage = () => setCurrentPage(1);

  const handleOpenCreate = () => {
    setEditingClass(null);
    setIsFormOpen(true);
  };

  const handleSubmit = (formData) => {
    if (formData.id) {
      setClasses((previous) =>
        previous.map((classItem) =>
          classItem.id === formData.id ? { ...classItem, ...formData } : classItem
        )
      );
    } else {
      setClasses((previous) => [
        { ...formData, id: `cls-${Date.now()}`, students: [] },
        ...previous,
      ]);
    }
    resetPage();
    setEditingClass(null);
    setIsFormOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deletingClass) return;
    setClasses((previous) =>
      previous.filter((classItem) => classItem.id !== deletingClass.id)
    );
    setDeletingClass(null);
    resetPage();
  };

  const handleUpdateStudents = (classId, updatedStudents) => {
    setClasses((previous) =>
      previous.map((classItem) =>
        classItem.id === classId
          ? { ...classItem, students: updatedStudents, studentCount: updatedStudents.length }
          : classItem
      )
    );
  };

  const handleExportExcel = () => {
    const rows = filteredClasses.map((classItem) => ({
      កូដថ្នាក់: classItem.code || '',
      'ឈ្មោះថ្នាក់ / ក្រុម': classItem.name || '',
      កម្រិតថ្នាក់: classItem.gradeLevel || '',
      ឆ្នាំសិក្សា: classItem.academicYear || '',
      បន្ទប់រៀន: classItem.classroom || '',
      គ្រូប្រចាំថ្នាក់: classItem.homeroomTeacher || '',
      វេនសិក្សា: classItem.shift || '',
      ចំនួនសិស្ស: getStudentCount(classItem),
      ចំនួនអតិបរមា: getCapacity(classItem),
    }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), 'Classes');
    XLSX.writeFile(workbook, 'classes.xlsx');
  };

  const handleExportPdf = () => {
    setError('');
    if (filteredClasses.length === 0) return;

    const escapeHtml = (value) =>
      String(value ?? '—').replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      }[character]));

    const rows = filteredClasses
      .map(
        (classItem) => `<tr>
          <td>${escapeHtml(classItem.code)}</td>
          <td>${escapeHtml(classItem.name)}</td>
          <td>${escapeHtml(classItem.gradeLevel)}</td>
          <td>${escapeHtml(classItem.academicYear)}</td>
          <td>${escapeHtml(classItem.classroom)}</td>
          <td>${escapeHtml(classItem.homeroomTeacher)}</td>
          <td>${getStudentCount(classItem)} / ${getCapacity(classItem)}</td>
        </tr>`
      )
      .join('');

    const printWindow = window.open('', '_blank', 'width=1000,height=700');
    if (!printWindow) {
      setError('សូមអនុញ្ញាត Pop-up ដើម្បីបង្កើត PDF។');
      return;
    }

    printWindow.document.write(`<!doctype html>
      <html lang="km">
        <head>
          <meta charset="utf-8" />
          <title>បញ្ជីថ្នាក់រៀន</title>
          <style>
            body { font-family: Arial, sans-serif; color: #0f172a; padding: 24px; }
            h1 { font-size: 20px; margin: 0 0 18px; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #cbd5e1; padding: 9px 10px; text-align: left; }
            th { background: #3b82f6; color: #fff; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <h1>បញ្ជីថ្នាក់រៀន / ក្រុមថ្នាក់</h1>
          <table>
            <thead>
              <tr>
                <th>កូដថ្នាក់</th>
                <th>ឈ្មោះថ្នាក់</th>
                <th>កម្រិតថ្នាក់</th>
                <th>ឆ្នាំសិក្សា</th>
                <th>បន្ទប់រៀន</th>
                <th>គ្រូប្រចាំថ្នាក់</th>
                <th>សិស្ស</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <section className="space-y-6 font-khmer">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400">
              <Layers className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              ថ្នាក់រៀន / ក្រុមថ្នាក់
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            គ្រប់គ្រងព័ត៌មានថ្នាក់រៀន ក្រុមថ្នាក់ និងសិស្សក្នុងថ្នាក់
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={filteredClasses.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-500/30 dark:bg-[#1e293b] dark:text-emerald-400 dark:hover:bg-emerald-500/10"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Excel
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={filteredClasses.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-[#1e293b] dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <FileText className="h-4 w-4" />
            PDF
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            បន្ថែមថ្នាក់រៀន
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <ClassStatsGrid
        totalClasses={classes.length}
        totalStudents={totalStudents}
        availableClasses={availableClasses}
        fullClasses={fullClasses}
      />

      <ClassFilterBar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          resetPage();
        }}
        gradeFilter={gradeFilter}
        onGradeFilterChange={(value) => {
          setGradeFilter(value);
          resetPage();
        }}
        capacityFilter={capacityFilter}
        onCapacityFilterChange={(value) => {
          setCapacityFilter(value);
          resetPage();
        }}
        filteredCount={filteredClasses.length}
        totalCount={classes.length}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={(value) => {
          setItemsPerPage(value);
          resetPage();
        }}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
        {pageClasses.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-500 dark:bg-blue-500/10 dark:text-blue-400">
              <Layers className="h-6 w-6" />
            </span>
            <p className="text-sm font-semibold text-slate-800 dark:text-white">
              {classes.length === 0
                ? 'មិនទាន់មានទិន្នន័យថ្នាក់រៀន'
                : 'មិនមានថ្នាក់ត្រូវនឹងការស្វែងរកទេ'}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {classes.length === 0
                ? 'សូមចុច «បន្ថែមថ្នាក់រៀន» ដើម្បីបង្កើតក្រុមថ្នាក់ថ្មី។'
                : 'សូមកែប្រែពាក្យស្វែងរក ឬតម្រងរបស់អ្នក។'}
            </p>
          </div>
        ) : viewMode === 'table' ? (
          <ClassTable
            classes={pageClasses}
            onEdit={(classItem) => {
              setEditingClass(classItem);
              setIsFormOpen(true);
            }}
            onDelete={setDeletingClass}
            onManageStudents={setManagingClass}
          />
        ) : (
          <ClassCardGrid
            classes={pageClasses}
            onEdit={(classItem) => {
              setEditingClass(classItem);
              setIsFormOpen(true);
            }}
            onDelete={setDeletingClass}
            onManageStudents={setManagingClass}
          />
        )}

        <ClassPagination
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          totalFiltered={filteredClasses.length}
          activePage={activePage}
          pageCount={pageCount}
          onPageChange={setCurrentPage}
        />
      </section>

      <ClassFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingClass(null);
        }}
        onSubmit={handleSubmit}
        initialData={editingClass}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingClass)}
        onClose={() => setDeletingClass(null)}
        onConfirm={handleConfirmDelete}
        title="លុបថ្នាក់រៀន"
        message={`តើអ្នកប្រាកដជាចង់លុបថ្នាក់ "${deletingClass?.name || ''}" នេះមែនទេ?`}
      />

      <ClassStudentsModal
        isOpen={Boolean(managingClass)}
        onClose={() => setManagingClass(null)}
        classData={activeManagingClass}
        onUpdateStudents={handleUpdateStudents}
      />
    </section>
  );
};

export default ClassesOption;