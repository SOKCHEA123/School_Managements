import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Layers, Plus, Search, X } from 'lucide-react';
import { academicService } from '../../../services';
import GradeLevelFormModal from './GradeLevelFormModal';
import GradeLevelTable from './GradeLevelTable';

const GradeLevelsOption = ({ onChanged }) => {
  const { t } = useTranslation();
  const [gradeLevels, setGradeLevels] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGradeLevel, setEditingGradeLevel] = useState(null);
  const missingLevel = [7, 8, 9, 10, 11, 12].find(
    (level) => !gradeLevels.some((item) => Number(item.level) === level)
  );

  const fetchGradeLevels = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await academicService.getGradeLevels();
      const rows = Array.isArray(response) ? response : response?.data;
      setGradeLevels(Array.isArray(rows) ? rows : []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          t('academic.grade_levels.load_error', 'មិនអាចទាញយកកម្រិតថ្នាក់បានទេ។')
      );
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchGradeLevels();
  }, [fetchGradeLevels]);

  const filteredGradeLevels = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return gradeLevels.filter((item) =>
      !query ||
      String(item.level).includes(query) ||
      (item.name_km || '').toLowerCase().includes(query) ||
      (item.name_en || '').toLowerCase().includes(query)
    );
  }, [gradeLevels, searchTerm]);

  const openCreateForm = () => {
    setEditingGradeLevel(null);
    setIsFormOpen(true);
  };

  const openEditForm = (gradeLevel) => {
    setEditingGradeLevel(gradeLevel);
    setIsFormOpen(true);
  };

  const handleSave = async (payload) => {
    if (editingGradeLevel) {
      await academicService.updateGradeLevel(editingGradeLevel.id, payload);
    } else {
      await academicService.createGradeLevel(payload);
    }

    await fetchGradeLevels();
    onChanged?.();
  };

  const handleDelete = async (gradeLevel) => {
    const confirmed = window.confirm(
      t(
        'academic.grade_levels.confirm_delete',
        `លុបកម្រិតថ្នាក់ ${gradeLevel.name_km || gradeLevel.level} មែនទេ?`
      )
    );
    if (!confirmed) return;

    setError('');
    try {
      await academicService.deleteGradeLevel(gradeLevel.id);
      await fetchGradeLevels();
      onChanged?.();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          t('academic.grade_levels.delete_error', 'មិនអាចលុបកម្រិតថ្នាក់នេះបានទេ។')
      );
    }
  };

  return (
    <div className="space-y-5 font-khmer">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#1e293b] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
            <Layers className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t('sidebar.academic.grade_levels', 'កម្រិតថ្នាក់')}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t('academic.grade_levels.subtitle', 'គ្រប់គ្រងឈ្មោះ និងផ្នែកសិក្សារបស់កម្រិតថ្នាក់')} ({gradeLevels.length})
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          disabled={!missingLevel}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {missingLevel
            ? t('academic.grade_levels.add', 'បន្ថែមកម្រិតថ្នាក់')
            : t('academic.grade_levels.all_configured', 'បានកំណត់កម្រិត 7–12 រួចហើយ')}
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#1e293b] sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={t('academic.grade_levels.search', 'ស្វែងរកកម្រិតថ្នាក់...')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-9 text-sm text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
          <button type="button" onClick={fetchGradeLevels} className="shrink-0 font-semibold underline cursor-pointer">
            {t('common.retry', 'ព្យាយាមម្ដងទៀត')}
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#1e293b] dark:text-slate-400">
          {t('common.loading', 'កំពុងទាញយក...')}
        </div>
      ) : (
        <GradeLevelTable
          gradeLevels={filteredGradeLevels}
          onEdit={openEditForm}
          onDelete={handleDelete}
        />
      )}

      <GradeLevelFormModal
        isOpen={isFormOpen}
        defaultLevel={missingLevel || 7}
        takenLevels={gradeLevels.map((item) => Number(item.level))}
        initialData={editingGradeLevel}
        onClose={() => {
          setIsFormOpen(false);
          setEditingGradeLevel(null);
        }}
        onSubmit={handleSave}
      />
    </div>
  );
};

export default GradeLevelsOption;
