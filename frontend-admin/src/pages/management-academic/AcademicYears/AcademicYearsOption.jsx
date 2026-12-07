import React, { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays, ChevronLeft, ChevronRight, Edit, FileSpreadsheet, FileText,
  Loader2, Plus, Trash2,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { academicService } from '../../../services';
import {
  EMPTY_FORM, getDateValue, getYearStatus, isCurrentYear, statusClasses, statusLabels,
} from './academicYearHelpers';
import AcademicYearCard from './AcademicYearCard';
import AcademicYearStats from './AcademicYearStats';
import AcademicYearSearchBar from './AcademicYearSearchBar';
import CreateEditAcademicYearModal from './CreateEditAcademicYearModal';
import DeleteAcademicYearModal from './DeleteAcademicYearModal';

export default function AcademicYearsOption() {
  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Search & Filter
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('__all__');
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [viewMode, setViewMode] = useState('table');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingYear, setEditingYear] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // Delete Modal State
  const [yearToDelete, setYearToDelete] = useState(null);

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3500);
  };

  const fetchYears = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await academicService.getAcademicYears();
      const rows = Array.isArray(response) ? response : response?.data;
      setYears(Array.isArray(rows) ? rows : []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load academic years.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchYears(); }, [fetchYears]);

  const handleOpenCreate = () => {
    setEditingYear(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (year) => {
    setEditingYear(year);
    setForm({
      name: year.name || year.year || '',
      start_date: getDateValue(year.start_date),
      end_date: getDateValue(year.end_date),
      is_current: isCurrentYear(year),
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingYear(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editingYear) {
        // សន្មតថា API មាន method updateAcademicYear
        await academicService.updateAcademicYear(editingYear.id, form);
        showMsg('✅ បានកែប្រែឆ្នាំសិក្សាដោយជោគជ័យ!');
      } else {
        await academicService.createAcademicYear(form);
        showMsg('✅ បានបង្កើតឆ្នាំសិក្សាថ្មីដោយជោគជ័យ!');
      }
      setCurrentPage(1);
      handleCloseModal();
      await fetchYears();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save academic year.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async (id) => {
    setDeleting(true);
    setError('');
    try {
      await academicService.deleteAcademicYear(id);
      showMsg('✅ បានលុបឆ្នាំសិក្សារួចរាល់!');
      setYearToDelete(null);
      setCurrentPage(1);
      await fetchYears();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete academic year.');
    } finally {
      setDeleting(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const visibleYears = years.filter((year) => {
    const status = getYearStatus(year, today);
    const query = search.trim().toLowerCase();
    const matchesSearch = !query ||
      [year.name, year.year, year.start_date, year.end_date]
        .some((value) => String(value || '').toLowerCase().includes(query));
    return matchesSearch && (statusFilter === '__all__' || status === statusFilter);
  });
  const pageCount = itemsPerPage === Infinity
    ? 1
    : Math.max(1, Math.ceil(visibleYears.length / itemsPerPage));
  const activePage = Math.min(currentPage, pageCount);
  const pageYears = itemsPerPage === Infinity
    ? visibleYears
    : visibleYears.slice((activePage - 1) * itemsPerPage, activePage * itemsPerPage);
  const rangeStart = visibleYears.length === 0
    ? 0
    : (activePage - 1) * (itemsPerPage === Infinity ? visibleYears.length : itemsPerPage) + 1;
  const rangeEnd = Math.min(
    itemsPerPage === Infinity ? visibleYears.length : activePage * itemsPerPage,
    visibleYears.length,
  );

  const handleExportExcel = () => {
    const rows = visibleYears.map((year) => {
      const status = getYearStatus(year, today);
      return {
        'ឆ្នាំសិក្សា': year.name || year.year || '',
        'ថ្ងៃចាប់ផ្តើម': getDateValue(year.start_date),
        'ថ្ងៃបញ្ចប់': getDateValue(year.end_date),
        'ស្ថានភាព': statusLabels[status],
      };
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), 'Academic Years');
    XLSX.writeFile(workbook, 'academic-years.xlsx');
  };

  const handleExportPdf = () => {
    if (visibleYears.length === 0) return;

    const escapeHtml = (value) =>
      String(value ?? '—').replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      }[character]));
    const rows = visibleYears.map((year) => {
      const status = getYearStatus(year, today);
      return `<tr>
        <td>${escapeHtml(year.name || year.year)}</td>
        <td>${escapeHtml(getDateValue(year.start_date))}</td>
        <td>${escapeHtml(getDateValue(year.end_date))}</td>
        <td>${escapeHtml(statusLabels[status])}</td>
      </tr>`;
    }).join('');
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      setError('សូមអនុញ្ញាត Pop-up ដើម្បីបង្កើត PDF។');
      return;
    }

    printWindow.document.write(`<!doctype html>
      <html lang="km">
        <head>
          <meta charset="utf-8" />
          <title>បញ្ជីឆ្នាំសិក្សា</title>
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
          <h1>បញ្ជីឆ្នាំសិក្សា</h1>
          <table>
            <thead><tr><th>ឆ្នាំសិក្សា</th><th>ថ្ងៃចាប់ផ្តើម</th><th>ថ្ងៃបញ្ចប់</th><th>ស្ថានភាព</th></tr></thead>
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
            <span className="rounded-xl border border-violet-100 bg-violet-50 p-2.5 text-violet-600 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400">
              <CalendarDays className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">គ្រប់គ្រងឆ្នាំសិក្សា</h1>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            គ្រប់គ្រងឆ្នាំសិក្សា កាលបរិច្ឆេទ និងស្ថានភាពដំណើរការ
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={loading || visibleYears.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-500/30 dark:bg-[#1e293b] dark:text-emerald-400 dark:hover:bg-emerald-500/10"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={loading || visibleYears.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-[#1e293b] dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <FileText className="h-4 w-4" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            បង្កើតឆ្នាំថ្មី
          </button>
        </div>
      </header>

      {(error || message) && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
            message.includes('✅')
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300'
          }`}
        >
          {message || error}
        </div>
      )}

      <AcademicYearStats years={years} today={today} />

      <AcademicYearSearchBar
        search={search}
        setSearch={(value) => {
          setSearch(value);
          setCurrentPage(1);
        }}
        statusFilter={statusFilter}
        setStatusFilter={(value) => {
          setStatusFilter(value);
          setCurrentPage(1);
        }}
        visibleCount={visibleYears.length}
        totalCount={years.length}
        loading={loading}
        itemsPerPage={itemsPerPage}
        setItemsPerPage={setItemsPerPage}
        setCurrentPage={setCurrentPage}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
        {viewMode === 'cards' ? (
          <div className="p-5">
            {loading ? (
              <div className="py-12 text-center text-sm text-slate-500">
                <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-blue-500" />
                កំពុងទាញយកឆ្នាំសិក្សា...
              </div>
            ) : visibleYears.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                {years.length === 0 ? 'មិនទាន់មានឆ្នាំសិក្សាទេ' : 'មិនមានឆ្នាំសិក្សាត្រូវនឹងការស្វែងរកទេ'}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {pageYears.map((year) => (
                  <AcademicYearCard
                    key={year.id}
                    year={year}
                    today={today}
                    onEdit={handleOpenEdit}
                    onDelete={setYearToDelete}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead className="bg-blue-500 text-xs font-bold text-white">
                <tr>
                  <th className="px-5 py-4">ឆ្នាំសិក្សា</th>
                  <th className="px-5 py-4">ថ្ងៃចាប់ផ្តើម</th>
                  <th className="px-5 py-4">ថ្ងៃបញ្ចប់</th>
                  <th className="px-5 py-4">ស្ថានភាព</th>
                  <th className="px-5 py-4 text-right">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">
                      <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-blue-500" />
                      កំពុងទាញយកឆ្នាំសិក្សា...
                    </td>
                  </tr>
                ) : visibleYears.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">
                      {years.length === 0 ? 'មិនទាន់មានឆ្នាំសិក្សាទេ' : 'មិនមានឆ្នាំសិក្សាត្រូវនឹងការស្វែងរកទេ'}
                    </td>
                  </tr>
                ) : (
                  pageYears.map((year) => {
                    const status = getYearStatus(year, today);
                    return (
                      <tr key={year.id} className="transition-colors hover:bg-blue-50/40 dark:hover:bg-slate-800/50">
                        <td className="px-5 py-4 font-bold text-slate-900 dark:text-white">
                          <span className="inline-flex items-center gap-2">
                            <CalendarDays className="h-4 w-4 text-blue-500" />
                            {year.name || year.year}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                          {getDateValue(year.start_date) || '—'}
                        </td>
                        <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                          {getDateValue(year.end_date) || '—'}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${statusClasses[status]}`}>
                            {statusLabels[status]}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(year)}
                              aria-label={`កែប្រែឆ្នាំសិក្សា ${year.name || year.year}`}
                              className="rounded-lg p-2 text-blue-500 transition hover:bg-blue-50 hover:text-blue-700 dark:text-blue-400 dark:hover:bg-blue-500/10 cursor-pointer"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setYearToDelete(year)}
                              aria-label={`លុបឆ្នាំសិក្សា ${year.name || year.year}`}
                              className="rounded-lg p-2 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
        <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>
            បង្ហាញ {rangeStart}
            {' '}ដល់ {rangeEnd}
            {' '}ក្នុងចំណោម {visibleYears.length} ឆ្នាំសិក្សា
          </span>
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={activePage === 1}
              aria-label="ទំព័រមុន"
              className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-9 rounded-lg bg-blue-600 px-3 py-2 text-center font-bold text-white">
              {activePage}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
              disabled={activePage === pageCount}
              aria-label="ទំព័របន្ទាប់"
              className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </footer>
      </section>

      <CreateEditAcademicYearModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        saving={saving}
        form={form}
        setForm={setForm}
        editingYear={editingYear}
      />

      <DeleteAcademicYearModal
        isOpen={Boolean(yearToDelete)}
        onClose={() => setYearToDelete(null)}
        onConfirm={handleConfirmDelete}
        year={yearToDelete}
        deleting={deleting}
      />
    </section>
  );
}