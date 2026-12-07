import React from 'react';
import { useTranslation } from 'react-i18next';
import EmptyGradeLevelsState from '../ui/EmptyGradeLevelsState';
import GradeLevelCard from './GradeLevelCard';

const GradeLevelTable = ({ gradeLevels = [], onEdit, onDelete }) => {
  const { t } = useTranslation();

  if (gradeLevels.length === 0) {
    return (
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
        <EmptyGradeLevelsState />
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
      <div className="p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {gradeLevels.map((item) => (
            <GradeLevelCard
              key={item.id}
              item={item}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-400">
        <span>
          {t('academic.grade_levels.showing', 'បង្ហាញ')} 1–{gradeLevels.length}{' '}
          {t('academic.grade_levels.of', 'ក្នុងចំណោម')} {gradeLevels.length}{' '}
          {t('sidebar.academic.grade_levels', 'កម្រិតថ្នាក់')}
        </span>
      </footer>
    </section>
  );
};

export default GradeLevelTable;