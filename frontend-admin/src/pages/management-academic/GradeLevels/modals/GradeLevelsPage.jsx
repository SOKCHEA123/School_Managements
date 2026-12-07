import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GraduationCap, Plus } from 'lucide-react';
import { useGradeLevels } from '../utils/useGradeLevels';
import GradeLevelStats from '../components/ui/GradeLevelStats';
import GradeLevelTable from '../components/table/GradeLevelTable';
import GradeLevelFormModal from '../modals/GradeLevelFormModal';
import { GRADE_LEVEL_RANGE } from '../utils/gradeLevelForm';

const GradeLevelsPage = () => {
  const { t } = useTranslation();
  const {
    gradeLevels,
    isLoading,
    error,
    message,
    setMessage,
    saveGradeLevel,
    deleteGradeLevel,
  } = useGradeLevels();

  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGradeLevel, setEditingGradeLevel] = useState(null);

  const sortedGradeLevels = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = !query
      ? gradeLevels
      : gradeLevels.filter((item) =>
          [item.level, item.name_km, item.name_en, ...(item.streams || [])].some((value) =>
            String(value || '').toLowerCase().includes(query),
          ),
        );

    return [...list].sort((a, b) => Number(a.level) - Number(b.level));
  }, [gradeLevels, search]);

  const lowerSecondaryCount = useMemo(
    () => gradeLevels.filter((item) => Number(item.level) <= 10).length,
    [gradeLevels],
  );
  const upperSecondaryCount = useMemo(
    () => gradeLevels.filter((item) => Number(item.level) >= 11).length,
    [gradeLevels],
  );
  const streamCount = useMemo(
    () =>
      new Set(
        gradeLevels.flatMap((item) => item.streams || []).filter((stream) => stream !== 'none'),
      ).size,
    [gradeLevels],
  );

  const takenLevels = useMemo(() => gradeLevels.map((item) => Number(item.level)), [gradeLevels]);
  const nextAvailableLevel = GRADE_LEVEL_RANGE.find((level) => !takenLevels.includes(level));
  const allLevelsExist = nextAvailableLevel === undefined;

  const openCreateForm = () => {
    setEditingGradeLevel(null);
    setMessage('');
    setIsFormOpen(true);
  };

  const openEditForm = (item) => {
    setEditingGradeLevel(item);
    setMessage('');
    setIsFormOpen(true);
  };

  const handleSave = async (formData) => {
    await saveGradeLevel(formData, editingGradeLevel);
  };

  return (
    <section className="space-y-6 font-khmer">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-xl border border-cyan-100 bg-cyan-50 p-2.5 text-cyan-600 dark:border-cyan-500/20 dark:bg-cyan-500/10 dark:text-cyan-400">
              <GraduationCap className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {t('sidebar.academic.grade_levels', 'កម្រិតថ្នាក់')}
            </h1>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {t('academic.grade_levels.description', 'គ្រប់គ្រងកម្រិតថ្នាក់ និងផ្នែកសិក្សា')}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          disabled={allLevelsExist || isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {t('academic.grade_levels.create', 'បង្កើតកម្រិតថ្នាក់')}
        </button>
      </header>

      {(error || message) && (
        <div
          role={error ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-sm ${
            error
              ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300'
          }`}
        >
          {error || message}
        </div>
      )}

      <GradeLevelStats
        totalCount={gradeLevels.length}
        lowerSecondaryCount={lowerSecondaryCount}
        upperSecondaryCount={upperSecondaryCount}
        streamCount={streamCount}
        search={search}
        onSearchChange={setSearch}
      />

      {isLoading ? (
        <section className="rounded-2xl border border-slate-200 bg-white py-14 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#1e293b] dark:text-slate-400">
          {t('academic.grade_levels.loading', 'កំពុងទាញយកកម្រិតថ្នាក់...')}
        </section>
      ) : (
        <GradeLevelTable
          gradeLevels={sortedGradeLevels}
          onEdit={openEditForm}
          onDelete={deleteGradeLevel}
        />
      )}

      <GradeLevelFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleSave}
        initialData={editingGradeLevel}
        defaultLevel={nextAvailableLevel ?? 7}
        takenLevels={takenLevels}
      />
    </section>
  );
};

export default GradeLevelsPage;