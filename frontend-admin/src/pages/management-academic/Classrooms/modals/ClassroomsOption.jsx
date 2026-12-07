import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen, ChevronLeft, ChevronRight, DoorOpen, FileSpreadsheet, FileText,
  Filter, FlaskConical, Layers, LayoutGrid, List, Plus, School, Search,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { academicService } from '../../../../services';
import ClassroomTable from '../components/tables/ClassroomTable';
import CreateClassroomModal from './CreateClassroomModal';
import { EMPTY_FORM, GRADE_LEVELS, STREAMS } from '../utils/constants';

const getStreamLabel = (stream) =>
  STREAMS.find((item) => item.value === stream)?.label || '—';

export default function ClassroomsOption() {
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('__all__');
  const [streamFilter, setStreamFilter] = useState('__all__');
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [viewMode, setViewMode] = useState('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const fetchClassrooms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await academicService.getClassrooms();
      const rows = Array.isArray(response) ? response : response?.data;
      setClassrooms(Array.isArray(rows) ? rows : []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load classrooms.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClassrooms();
  }, [fetchClassrooms]);

  const filteredClassrooms = useMemo(() => {
    const query = search.trim().toLowerCase();
    return classrooms.filter((classroom) => {
      const matchesSearch = !query || [
        classroom.name,
        classroom.room_number,
        classroom.grade_level,
        getStreamLabel(classroom.stream),
      ].some((value) => String(value || '').toLowerCase().includes(query));
      const matchesGrade =
        gradeFilter === '__all__' || String(classroom.grade_level) === gradeFilter;
      const matchesStream =
        streamFilter === '__all__' || classroom.stream === streamFilter;
      return matchesSearch && matchesGrade && matchesStream;
    });
  }, [classrooms, search, gradeFilter, streamFilter]);

  const pageCount = itemsPerPage === Infinity
    ? 1
    : Math.max(1, Math.ceil(filteredClassrooms.length / itemsPerPage));
  const activePage = Math.min(currentPage, pageCount);
  const pageClassrooms = itemsPerPage === Infinity
    ? filteredClassrooms
    : filteredClassrooms.slice((activePage - 1) * itemsPerPage, activePage * itemsPerPage);
  const rangeStart = filteredClassrooms.length === 0
    ? 0
    : (activePage - 1) * (itemsPerPage === Infinity ? filteredClassrooms.length : itemsPerPage) + 1;
  const rangeEnd = Math.min(
    itemsPerPage === Infinity ? filteredClassrooms.length : activePage * itemsPerPage,
    filteredClassrooms.length,
  );
  const gradeCount = new Set(
    classrooms.map((classroom) => String(classroom.grade_level || '')).filter(Boolean),
  ).size;
  const scienceCount = classrooms.filter((classroom) => classroom.stream === 'science').length;
  const socialScienceCount = classrooms.filter(
    (classroom) => classroom.stream === 'social_science',
  ).length;

  const resetPage = () => setCurrentPage(1);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (classroom) => {
    setEditingId(classroom.id);
    setForm({
      name: classroom.name || '',
      grade_level: String(classroom.grade_level || '12'),
      stream: classroom.stream || 'science',
      room_number: classroom.room_number || '',
    });
    setError('');
    setIsFormOpen(true);
  };

  const handleCloseModal = () => {
    if (saving) return;
    setIsFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    const payload = { ...form, grade_level: Number(form.grade_level) };

    try {
      if (editingId) {
        await academicService.updateClassroom(editingId, payload);
      } else {
        await academicService.createClassroom(payload);
      }
      setIsFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      resetPage();
      await fetchClassrooms();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save classroom.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (classroom) => {
    if (!window.confirm(`Delete classroom ${classroom.name || classroom.room_number}?`)) return;
    setError('');
    try {
      await academicService.deleteClassroom(classroom.id);
      resetPage();
      await fetchClassrooms();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete classroom.');
    }
  };

  const handleExportExcel = () => {
    const rows = filteredClassrooms.map((classroom) => ({
      'ឈ្មោះបន្ទប់': classroom.name || '',
      'លេខបន្ទប់': classroom.room_number || '',
      'កម្រិតថ្នាក់': classroom.grade_level || '',
      'ផ្នែក': getStreamLabel(classroom.stream),
    }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), 'Classrooms');
    XLSX.writeFile(workbook, 'classrooms.xlsx');
  };

  const handleExportPdf = () => {
    setError('');
    if (filteredClassrooms.length === 0) return;

    const escapeHtml = (value) =>
      String(value ?? '—').replace(/[&<>"']/g, (character) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      }[character]));
    const rows = filteredClassrooms.map((classroom) => `<tr>
      <td>${escapeHtml(classroom.name)}</td>
      <td>${escapeHtml(classroom.room_number)}</td>
      <td>${escapeHtml(classroom.grade_level)}</td>
      <td>${escapeHtml(getStreamLabel(classroom.stream))}</td>
    </tr>`).join('');
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      setError('សូមអនុញ្ញាត Pop-up ដើម្បីបង្កើត PDF។');
      return;
    }

    printWindow.document.write(`<!doctype html>
      <html lang="km">
        <head>
          <meta charset="utf-8" />
          <title>បញ្ជីបន្ទប់រៀន</title>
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
          <h1>បញ្ជីបន្ទប់រៀន</h1>
          <table>
            <thead><tr><th>ឈ្មោះបន្ទប់</th><th>លេខបន្ទប់</th><th>កម្រិតថ្នាក់</th><th>ផ្នែក</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </body>
      </html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const stats = [
    {
      label: 'បន្ទប់រៀនសរុប',
      value: classrooms.length,
      icon: School,
      color: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
    },
    {
      label: 'កម្រិតថ្នាក់',
      value: gradeCount,
      icon: Layers,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    },
    {
      label: 'វិទ្យាសាស្ត្រ',
      value: scienceCount,
      icon: FlaskConical,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
    },
    {
      label: 'សង្គម',
      value: socialScienceCount,
      icon: BookOpen,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    },
  ];

  return (
    <section className="space-y-6 font-khmer">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400">
              <School className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">បន្ទប់រៀន</h1>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            គ្រប់គ្រងបន្ទប់រៀន កម្រិតថ្នាក់ និងផ្នែកសិក្សា
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={loading || filteredClassrooms.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-500/30 dark:bg-[#1e293b] dark:text-emerald-400 dark:hover:bg-emerald-500/10"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Excel
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={loading || filteredClassrooms.length === 0}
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
            បង្កើតបន្ទប់ថ្មី
          </button>
        </div>
      </header>

      {error && !isFormOpen && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <article
            key={label}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{value}</p>
            </div>
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-5 w-5" />
            </span>
          </article>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetPage();
              }}
              placeholder="ស្វែងរកបន្ទប់រៀន..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Filter className="h-4 w-4 text-blue-500" />
              <span>កម្រិតថ្នាក់</span>
              <select
                value={gradeFilter}
                onChange={(event) => {
                  setGradeFilter(event.target.value);
                  resetPage();
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="__all__">ទាំងអស់</option>
                {GRADE_LEVELS.map((grade) => (
                  <option key={grade} value={String(grade)}>{grade}</option>
                ))}
              </select>
            </label>
            <select
              aria-label="តម្រងផ្នែកសិក្សា"
              value={streamFilter}
              onChange={(event) => {
                setStreamFilter(event.target.value);
                resetPage();
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="__all__">គ្រប់ផ្នែក</option>
              {STREAMS.map((stream) => (
                <option key={stream.value} value={stream.value}>{stream.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="inline-flex items-center gap-2">
            <DoorOpen className="h-4 w-4 text-violet-500" />
            បង្ហាញ {filteredClassrooms.length} ក្នុងចំណោម {classrooms.length} បន្ទប់រៀន
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {loading && <span>កំពុងធ្វើបច្ចុប្បន្នភាព...</span>}
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
              <List className="h-4 w-4 text-indigo-500" />
              <select
                value={itemsPerPage === Infinity ? 'all' : itemsPerPage}
                onChange={(event) => {
                  setItemsPerPage(event.target.value === 'all' ? Infinity : Number(event.target.value));
                  resetPage();
                }}
                aria-label="ចំនួនបន្ទប់ក្នុងមួយទំព័រ"
                className="bg-transparent text-slate-800 outline-none dark:text-white"
              >
                <option value="10">បង្ហាញ ១០</option>
                <option value="50">បង្ហាញ ៥០</option>
                <option value="500">បង្ហាញ ៥០០</option>
                <option value="all">បង្ហាញទាំងអស់</option>
              </select>
            </label>
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-pressed={viewMode === 'table'}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all ${viewMode === 'table' ? 'border border-slate-200 bg-white text-blue-600 shadow-sm dark:border-slate-600 dark:bg-slate-700 dark:text-blue-400' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'}`}
              >
                <List className="h-4 w-4" />
                តារាង
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-pressed={viewMode === 'cards'}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all ${viewMode === 'cards' ? 'border border-slate-200 bg-white text-blue-600 shadow-sm dark:border-slate-600 dark:bg-slate-700 dark:text-blue-400' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'}`}
              >
                <LayoutGrid className="h-4 w-4" />
                កាត
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
        {loading ? (
          <div className="px-5 py-14 text-center text-sm text-slate-500">កំពុងផ្ទុកបន្ទប់រៀន...</div>
        ) : pageClassrooms.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-500 dark:bg-blue-500/10 dark:text-blue-400">
              <School className="h-6 w-6" />
            </span>
            <p className="text-sm font-semibold text-slate-800 dark:text-white">
              {classrooms.length === 0 ? 'មិនទាន់មានបន្ទប់រៀនទេ' : 'មិនមានបន្ទប់ត្រូវនឹងការស្វែងរកទេ'}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {classrooms.length === 0
                ? 'សូមចុច «បង្កើតបន្ទប់ថ្មី» ដើម្បីបន្ថែមបន្ទប់រៀន។'
                : 'សូមកែប្រែពាក្យស្វែងរក ឬតម្រងរបស់អ្នក។'}
            </p>
          </div>
        ) : viewMode === 'table' ? (
          <ClassroomTable
            classrooms={pageClassrooms}
            onEdit={handleOpenEdit}
            onDelete={handleDelete}
          />
        ) : (
          <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
            {pageClassrooms.map((classroom) => (
              <article key={classroom.id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      លេខបន្ទប់ {classroom.room_number || '—'}
                    </p>
                    <h3 className="mt-1 truncate font-bold text-slate-900 dark:text-white">
                      {classroom.name || classroom.room_number || '—'}
                    </h3>
                  </div>
                  <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                    ថ្នាក់ទី {classroom.grade_level || '—'}
                  </span>
                </div>
                <p className="mt-4 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <Layers className="h-4 w-4 text-slate-400" />
                  {getStreamLabel(classroom.stream)}
                </p>
                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(classroom)}
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10"
                  >
                    កែប្រែ
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(classroom)}
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    លុប
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>បង្ហាញ {rangeStart} ដល់ {rangeEnd} ក្នុងចំណោម {filteredClassrooms.length} បន្ទប់រៀន</span>
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={activePage === 1}
              aria-label="ទំព័រមុន"
              className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-9 rounded-lg bg-blue-600 px-3 py-2 text-center font-bold text-white">{activePage}</span>
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
              disabled={activePage === pageCount}
              aria-label="ទំព័របន្ទាប់"
              className="rounded-lg border border-slate-200 p-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </footer>
      </section>

      <CreateClassroomModal
        isOpen={isFormOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        form={form}
        setForm={setForm}
        error={error}
        isSubmitting={saving}
        isEditMode={Boolean(editingId)}
      />
    </section>
  );
}
