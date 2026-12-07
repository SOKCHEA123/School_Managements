import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Archive, CalendarDays, CheckCircle2, Clock3, FileSpreadsheet, FileText,
  GraduationCap, LayoutGrid, List, Search, X,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { academicService } from '../../../services';
import SemesterFormModal from './SemesterFormModal';
import SemesterTable from './SemesterTable';
import DeleteConfirmModal from './DeleteConfirmModal';


const escapeHtml = (value) => String(value ?? '—').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[character]));

const formatDate = (date) => (date ? String(date).slice(0, 10) : '—');

const SemestersOption = ({ onChanged }) => {
  const { t } = useTranslation();
  const [semesters, setSemesters] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [viewMode, setViewMode] = useState('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingSemester, setEditingSemester] = useState(null);
  const [deletingSemester, setDeletingSemester] = useState(null);

  const fetchSemesters = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await academicService.getSemesters();
      const rows = Array.isArray(response) ? response : response?.data;
      setSemesters(Array.isArray(rows) ? rows : []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          t('academic.semesters.load_error', 'មិនអាចទាញយកទិន្នន័យឆមាសបានទេ។')
      );
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchSemesters();
  }, [fetchSemesters]);

  const filteredSemesters = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return semesters.filter((semester) => {
      const matchesSearch = !query ||
        [semester.code, semester.name_km, semester.name_en]
          .some((value) => String(value || '').toLowerCase().includes(query));
      const matchesStatus = statusFilter === 'all' ||
        (statusFilter === 'active' ? Boolean(semester.is_active) : !semester.is_active);
      return matchesSearch && matchesStatus;
    });
  }, [semesters, searchTerm, statusFilter]);

  const pageCount = itemsPerPage === Infinity
    ? 1
    : Math.max(1, Math.ceil(filteredSemesters.length / itemsPerPage));
  const activePage = Math.min(currentPage, pageCount);
  const pageSemesters = itemsPerPage === Infinity
    ? filteredSemesters
    : filteredSemesters.slice((activePage - 1) * itemsPerPage, activePage * itemsPerPage);
  const rangeStart = filteredSemesters.length === 0
    ? 0
    : (activePage - 1) * (itemsPerPage === Infinity ? filteredSemesters.length : itemsPerPage) + 1;
  const rangeEnd = Math.min(
    itemsPerPage === Infinity ? filteredSemesters.length : activePage * itemsPerPage,
    filteredSemesters.length,
  );

  const activeCount = semesters.filter((semester) => Boolean(semester.is_active)).length;
  const inactiveCount = semesters.length - activeCount;
  const datedCount = semesters.filter((semester) => semester.start_date && semester.end_date).length;
  const stats = [
    {
      label: t('academic.semesters.total', 'ឆមាសសរុប'),
      value: semesters.length,
      icon: GraduationCap,
      bg: 'bg-violet-50 dark:bg-violet-500/10',
      text: 'text-violet-600 dark:text-violet-400',
    },
    {
      label: t('common.active', 'សកម្ម'),
      value: activeCount,
      icon: CheckCircle2,
      bg: 'bg-emerald-50 dark:bg-emerald-500/10',
      text: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: t('common.inactive', 'អសកម្ម'),
      value: inactiveCount,
      icon: Clock3,
      bg: 'bg-blue-50 dark:bg-blue-500/10',
      text: 'text-blue-600 dark:text-blue-400',
    },
    {
      label: t('academic.semesters.with_dates', 'បានកំណត់កាលបរិច្ឆេទ'),
      value: datedCount,
      icon: Archive,
      bg: 'bg-amber-50 dark:bg-amber-500/10',
      text: 'text-amber-600 dark:text-amber-400',
    },
  ];

  const handleSave = async (payload) => {
    if (!editingSemester) return;
    await academicService.updateSemester(editingSemester.id, payload);
    setEditingSemester(null);
    await fetchSemesters();
    onChanged?.();
  };

  // ✅ NEW: delete handler
  const handleDeleteConfirm = async (semester) => {
    await academicService.deleteSemester(semester.id);
    await fetchSemesters();
    onChanged?.();
  };

  const handleExportExcel = () => {
    const rows = filteredSemesters.map((semester) => ({
      [t('academic.semesters.code', 'កូដ')]: semester.code || '',
      [t('academic.semesters.name_km', 'ឈ្មោះភាសាខ្មែរ')]: semester.name_km || '',
      [t('academic.semesters.name_en', 'ឈ្មោះភាសាអង់គ្លេស')]: semester.name_en || '',
      [t('academic.semesters.start_date', 'ថ្ងៃចាប់ផ្តើម')]: formatDate(semester.start_date),
      [t('academic.semesters.end_date', 'ថ្ងៃបញ្ចប់')]: formatDate(semester.end_date),
      [t('common.status', 'ស្ថានភាព')]: semester.is_active
        ? t('common.active', 'សកម្ម')
        : t('common.inactive', 'អសកម្ម'),
    }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), 'Semesters');
    XLSX.writeFile(workbook, 'semesters.xlsx');
  };

  const handleExportPdf = () => {
    if (filteredSemesters.length === 0) return;

    const rows = filteredSemesters.map((semester) => `
      <tr>
        <td>${escapeHtml(semester.code)}</td>
        <td>${escapeHtml(semester.name_km)}</td>
        <td>${escapeHtml(semester.name_en)}</td>
        <td>${escapeHtml(formatDate(semester.start_date))} – ${escapeHtml(formatDate(semester.end_date))}</td>
        <td>${escapeHtml(semester.is_active
          ? t('common.active', 'សកម្ម')
          : t('common.inactive', 'អសកម្ម'))}</td>
      </tr>
    `).join('');
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      setError(t('academic.semesters.popup_error', 'សូមអនុញ្ញាត Pop-up ដើម្បីបង្កើត PDF។'));
      return;
    }

    printWindow.document.write(`<!doctype html>
      <html lang="km">
        <head>
          <meta charset="utf-8" />
          <title>${escapeHtml(t('sidebar.academic.semesters', 'ឆមាសសិក្សា'))}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #0f172a; padding: 24px; }
            h1 { font-size: 20px; margin: 0 0 18px; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #cbd5e1; padding: 10px 12px; text-align: left; }
            th { background: #3b82f6; color: #fff; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(t('sidebar.academic.semesters', 'ឆមាសសិក្សា'))}</h1>
          <table>
            <thead>
              <tr>
                <th>${escapeHtml(t('academic.semesters.code', 'កូដ'))}</th>
                <th>${escapeHtml(t('academic.semesters.name_km', 'ឈ្មោះភាសាខ្មែរ'))}</th>
                <th>${escapeHtml(t('academic.semesters.name_en', 'ឈ្មោះភាសាអង់គ្លេស'))}</th>
                <th>${escapeHtml(t('academic.semesters.dates', 'កាលបរិច្ឆេទ'))}</th>
                <th>${escapeHtml(t('common.status', 'ស្ថានភាព'))}</th>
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
              <CalendarDays className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {t('sidebar.academic.semesters', 'ឆមាសសិក្សា')}
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {t('academic.semesters.subtitle', 'កំណត់ឈ្មោះ កាលបរិច្ឆេទ និងស្ថានភាពឆមាស')}
            <span className="ml-1 text-xs text-slate-400 dark:text-slate-500">
              · {t(
                'academic.semesters.fixed_codes_notice',
                'ប្រព័ន្ធពិន្ទុប្រើកូដ semester_1 និង semester_2 ដូច្នេះអាចកែព័ត៌មានឆមាសទាំងពីរនេះបាន។'
              )}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={isLoading || filteredSemesters.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-500/30 dark:bg-[#1e293b] dark:text-emerald-400 dark:hover:bg-emerald-500/10"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isLoading || filteredSemesters.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-[#1e293b] dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <FileText className="h-4 w-4" />
            <span>PDF</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300" role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchSemesters} className="shrink-0 underline">
            {t('common.retry', 'ព្យាយាមម្ដងទៀត')}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, bg, text }) => (
          <article
            key={label}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-[#1e293b]"
          >
            <div>
              <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400">{label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{value}</p>
            </div>
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${bg} ${text}`}>
              <Icon className="h-5 w-5" />
            </div>
          </article>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setCurrentPage(1);
              }}
              placeholder={t('academic.semesters.search', 'ស្វែងរកឆមាស...')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setCurrentPage(1);
                }}
                aria-label={t('common.clear_search', 'សម្អាតការស្វែងរក')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>{t('common.status', 'ស្ថានភាព')}</span>
            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="all">{t('common.all', 'ទាំងអស់')}</option>
              <option value="active">{t('common.active', 'សកម្ម')}</option>
              <option value="inactive">{t('common.inactive', 'អសកម្ម')}</option>
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="inline-flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-violet-500" />
            {t('academic.semesters.showing', 'បង្ហាញ')} {filteredSemesters.length} {t('academic.semesters.of', 'ក្នុងចំណោម')} {semesters.length} {t('sidebar.academic.semesters', 'ឆមាសសិក្សា')}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {isLoading && <span>{t('common.loading', 'កំពុងទាញយក...')}</span>}
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <List className="h-4 w-4 text-indigo-500" />
              <select
                value={itemsPerPage === Infinity ? 'all' : itemsPerPage}
                onChange={(event) => {
                  setItemsPerPage(event.target.value === 'all' ? Infinity : Number(event.target.value));
                  setCurrentPage(1);
                }}
                aria-label={t('common.items_per_page', 'ចំនួនក្នុងមួយទំព័រ')}
                className="bg-transparent text-slate-800 outline-none dark:text-white"
              >
                <option value="10">{t('common.show', 'បង្ហាញ')} ១០</option>
                <option value="50">{t('common.show', 'បង្ហាញ')} ៥០</option>
                <option value="500">{t('common.show', 'បង្ហាញ')} ៥០០</option>
                <option value="all">{t('common.show_all', 'បង្ហាញទាំងអស់')}</option>
              </select>
            </label>
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-pressed={viewMode === 'table'}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all ${
                  viewMode === 'table'
                    ? 'border border-slate-200 bg-white text-blue-600 shadow-sm dark:border-slate-600 dark:bg-slate-700 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <List className="h-4 w-4" />
                {t('common.table', 'តារាង')}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-pressed={viewMode === 'cards'}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all ${
                  viewMode === 'cards'
                    ? 'border border-slate-200 bg-white text-blue-600 shadow-sm dark:border-slate-600 dark:bg-slate-700 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
                {t('common.cards', 'កាត')}
              </button>
            </div>
          </div>
        </div>
      </section>

      <SemesterTable
        semesters={pageSemesters}
        onEdit={setEditingSemester}
        onDelete={setDeletingSemester}
        loading={isLoading}
        viewMode={viewMode}
        totalCount={filteredSemesters.length}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
        currentPage={activePage}
        pageCount={pageCount}
        setCurrentPage={setCurrentPage}
      />

      <SemesterFormModal
        isOpen={Boolean(editingSemester)}
        initialData={editingSemester}
        onClose={() => setEditingSemester(null)}
        onSubmit={handleSave}
      />

      {/* ✅ NEW: delete confirmation modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingSemester)}
        item={deletingSemester}
        onClose={() => setDeletingSemester(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
};

export default SemestersOption;