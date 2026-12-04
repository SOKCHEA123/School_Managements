import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Search, X } from 'lucide-react';
import { academicService } from '../../../services';
import SemesterFormModal from './SemesterFormModal';
import SemesterTable from './SemesterTable';

const SemestersOption = ({ onChanged }) => {
  const { t } = useTranslation();
  const [semesters, setSemesters] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingSemester, setEditingSemester] = useState(null);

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
    return semesters.filter((semester) =>
      !query ||
      (semester.code || '').toLowerCase().includes(query) ||
      (semester.name_km || '').toLowerCase().includes(query) ||
      (semester.name_en || '').toLowerCase().includes(query)
    );
  }, [semesters, searchTerm]);

  const handleSave = async (payload) => {
    if (!editingSemester) return;
    await academicService.updateSemester(editingSemester.id, payload);
    setEditingSemester(null);
    await fetchSemesters();
    onChanged?.();
  };

  return (
    <div className="space-y-5 font-khmer">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#1e293b] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <CalendarDays className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t('sidebar.academic.semesters', 'ឆមាសសិក្សា')}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t('academic.semesters.subtitle', 'កំណត់ឈ្មោះ កាលបរិច្ឆេទ និងស្ថានភាពឆមាស')} ({semesters.length})
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-800 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-200">
        {t(
          'academic.semesters.fixed_codes_notice',
          'ប្រព័ន្ធពិន្ទុប្រើកូដ semester_1 និង semester_2 ដូច្នេះអាចកែព័ត៌មានឆមាសទាំងពីរនេះបាន។'
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#1e293b]">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={t('academic.semesters.search', 'ស្វែងរកឆមាស...')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-9 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label={t('common.clear_search', 'សម្អាតការស្វែងរក')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300" role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchSemesters} className="shrink-0 font-semibold underline cursor-pointer">
            {t('common.retry', 'ព្យាយាមម្ដងទៀត')}
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#1e293b] dark:text-slate-400">
          {t('common.loading', 'កំពុងទាញយក...')}
        </div>
      ) : (
        <SemesterTable semesters={filteredSemesters} onEdit={setEditingSemester} />
      )}

      <SemesterFormModal
        isOpen={Boolean(editingSemester)}
        initialData={editingSemester}
        onClose={() => setEditingSemester(null)}
        onSubmit={handleSave}
      />
    </div>
  );
};

export default SemestersOption;
