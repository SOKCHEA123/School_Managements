import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BookOpen, FileSpreadsheet, FileText, Plus,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import SubjectFilterToolbar from '../components/SubjectFilterToolbar';
import SubjectStats from '../components/SubjectStats';
import SubjectTable from '../components/tables/SubjectTable';
import SubjectFormModal from '../modals/SubjectFormModal';
import { STREAM_LABELS } from '../utils/constants';

const INITIAL_SUBJECTS = [
  {
    id: 1,
    code: 'MATH12',
    name_km: 'គណិតវិទ្យា',
    name_en: 'Mathematics',
    grade_level: 12,
    stream: 'science',
    coefficient: 5,
    hours_per_week: 6,
  },
];

const SubjectsPage = () => {
  const { t } = useTranslation();
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('__all__');
  const [streamFilter, setStreamFilter] = useState('__all__');
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [viewMode, setViewMode] = useState('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState('');

  const filteredSubjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return subjects.filter((subject) => {
      const matchesSearch = !query
        || [subject.code, subject.name, subject.name_km, subject.name_en]
          .some((value) => String(value || '').toLowerCase().includes(query));
      const matchesGrade = gradeFilter === '__all__'
        || String(subject.grade_level) === gradeFilter;
      const matchesStream = streamFilter === '__all__'
        || subject.stream === streamFilter;
      return matchesSearch && matchesGrade && matchesStream;
    });
  }, [subjects, search, gradeFilter, streamFilter]);

  const pageCount = itemsPerPage === Infinity
    ? 1
    : Math.max(1, Math.ceil(filteredSubjects.length / itemsPerPage));
  const activePage = Math.min(currentPage, pageCount);
  const pageSubjects = itemsPerPage === Infinity
    ? filteredSubjects
    : filteredSubjects.slice((activePage - 1) * itemsPerPage, activePage * itemsPerPage);
  const rangeStart = filteredSubjects.length === 0
    ? 0
    : (activePage - 1) * (itemsPerPage === Infinity ? filteredSubjects.length : itemsPerPage) + 1;
  const rangeEnd = Math.min(
    itemsPerPage === Infinity ? filteredSubjects.length : activePage * itemsPerPage,
    filteredSubjects.length,
  );

  const handleOpenAdd = () => {
    setEditingSubject(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (subject) => {
    setEditingSubject(subject);
    setIsModalOpen(true);
  };

  const handleDelete = (subject) => {
    setSubjects((prev) => prev.filter((item) => item.id !== subject.id));
  };

  const handleSubmitForm = (data) => {
    if (editingSubject) {
      setSubjects((prev) =>
        prev.map((item) =>
          item.id === editingSubject.id ? { ...item, ...data } : item
        )
      );
    } else {
      setSubjects((prev) => [
        ...prev,
        {
          ...data,
          id: Date.now(),
        },
      ]);
    }
    setCurrentPage(1);
  };

  const escapeHtml = (value) => String(value ?? '—').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));

  const handleExportExcel = () => {
    const rows = filteredSubjects.map((subject) => ({
      [t('academic.subjects.code', 'កូដមុខវិជ្ជា')]: subject.code || '',
      [t('academic.subjects.name_km', 'ឈ្មោះមុខវិជ្ជា (ខ្មែរ)')]: subject.name_km || subject.name || '',
      [t('academic.subjects.name_en', 'ឈ្មោះមុខវិជ្ជា (English)')]: subject.name_en || '',
      [t('academic.subjects.grade_level', 'កម្រិតថ្នាក់')]: String(subject.grade_level) === 'all'
        ? t('academic.subjects.all_grades', 'គ្រប់កម្រិត (៧–១២)')
        : subject.grade_level,
      [t('academic.subjects.stream', 'ផ្នែកសិក្សា')]: STREAM_LABELS[subject.stream] || STREAM_LABELS.all,
      [t('academic.subjects.coefficient', 'មេគុណ')]: subject.coefficient ?? 2,
      [t('academic.subjects.hours_per_week', 'ម៉ោង / សប្តាហ៍')]: subject.hours_per_week ?? 2,
    }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), 'Subjects');
    XLSX.writeFile(workbook, 'subjects.xlsx');
  };

  const handleExportPdf = () => {
    if (filteredSubjects.length === 0) return;

    const rows = filteredSubjects.map((subject) => `
      <tr>
        <td>${escapeHtml(subject.code)}</td>
        <td>${escapeHtml(subject.name_km || subject.name)}</td>
        <td>${escapeHtml(subject.name_en)}</td>
        <td>${escapeHtml(String(subject.grade_level) === 'all' ? 'គ្រប់កម្រិត (៧–១២)' : `ថ្នាក់ទី ${subject.grade_level ?? 12}`)}</td>
        <td>${escapeHtml(STREAM_LABELS[subject.stream] || STREAM_LABELS.all)}</td>
        <td>${escapeHtml(subject.coefficient ?? 2)}</td>
        <td>${escapeHtml(subject.hours_per_week ?? 2)}</td>
      </tr>
    `).join('');
    const printWindow = window.open('', '_blank', 'width=1000,height=700');
    if (!printWindow) {
      setError(t('academic.subjects.popup_error', 'សូមអនុញ្ញាត Pop-up ដើម្បីបង្កើត PDF។'));
      return;
    }

    printWindow.document.write(`<!doctype html>
      <html lang="km">
        <head>
          <meta charset="utf-8" />
          <title>${escapeHtml(t('sidebar.academic.subjects', 'មុខវិជ្ជា'))}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #0f172a; padding: 24px; }
            h1 { font-size: 20px; margin: 0 0 18px; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
            th { background: #3b82f6; color: #fff; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(t('sidebar.academic.subjects', 'មុខវិជ្ជា'))}</h1>
          <table>
            <thead>
              <tr>
                <th>${escapeHtml(t('academic.subjects.code', 'កូដមុខវិជ្ជា'))}</th>
                <th>${escapeHtml(t('academic.subjects.name_km', 'ឈ្មោះមុខវិជ្ជា (ខ្មែរ)'))}</th>
                <th>${escapeHtml(t('academic.subjects.name_en', 'ឈ្មោះមុខវិជ្ជា (English)'))}</th>
                <th>${escapeHtml(t('academic.subjects.grade_level', 'កម្រិតថ្នាក់'))}</th>
                <th>${escapeHtml(t('academic.subjects.stream', 'ផ្នែកសិក្សា'))}</th>
                <th>${escapeHtml(t('academic.subjects.coefficient', 'មេគុណ'))}</th>
                <th>${escapeHtml(t('academic.subjects.hours_per_week', 'ម៉ោង / សប្តាហ៍'))}</th>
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
    <div className="space-y-6 font-khmer transition-colors duration-200">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-xl border border-violet-100 bg-violet-50 p-2.5 text-violet-600 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400">
              <BookOpen className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {t('sidebar.academic.subjects', 'គ្រប់គ្រងមុខវិជ្ជា')}
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {t('academic.subjects.subtitle', 'គ្រប់គ្រងមុខវិជ្ជាតាមកម្រិតថ្នាក់ និងផ្នែកសិក្សា')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={filteredSubjects.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-500/30 dark:bg-[#1e293b] dark:text-emerald-400 dark:hover:bg-emerald-500/10"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={filteredSubjects.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-[#1e293b] dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <FileText className="h-4 w-4" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            {t('academic.subjects.add_title', 'បន្ថែមមុខវិជ្ជា')}
          </button>
        </div>
      </header>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="shrink-0 underline">
            {t('common.dismiss', 'បិទ')}
          </button>
        </div>
      )}

      <SubjectStats subjects={subjects} />

      <SubjectFilterToolbar
        search={search}
        setSearch={setSearch}
        gradeFilter={gradeFilter}
        setGradeFilter={setGradeFilter}
        streamFilter={streamFilter}
        setStreamFilter={setStreamFilter}
        filteredCount={filteredSubjects.length}
        totalCount={subjects.length}
        loading={false}
        itemsPerPage={itemsPerPage}
        setItemsPerPage={setItemsPerPage}
        setCurrentPage={setCurrentPage}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      <SubjectTable
        subjects={pageSubjects}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
        viewMode={viewMode}
        totalCount={filteredSubjects.length}
        allCount={subjects.length}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        currentPage={activePage}
        pageCount={pageCount}
        setCurrentPage={setCurrentPage}
      />

      <SubjectFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingSubject(null);
        }}
        onSubmit={handleSubmitForm}
        initialData={editingSubject}
      />
    </div>
  );
};

export default SubjectsPage;