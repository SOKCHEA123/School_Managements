import React from 'react';
import { useTranslation } from 'react-i18next';
import { FolderSearch } from 'lucide-react';

const EmptyGradeLevelsState = () => {
  const { t } = useTranslation();

  return (
    <div className="px-6 py-14 text-center">
      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 text-blue-500 ring-1 ring-inset ring-blue-500/15 dark:from-blue-500/15 dark:to-cyan-500/10 dark:text-blue-400 dark:ring-blue-400/20">
        <FolderSearch className="h-7 w-7" />
      </div>
      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
        {t('academic.grade_levels.empty', 'រកមិនឃើញកម្រិតថ្នាក់')}
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {t(
          'academic.grade_levels.empty_hint',
          'សូមបន្ថែមកម្រិតថ្នាក់ថ្មី ឬកែប្រែពាក្យស្វែងរករបស់អ្នក។'
        )}
      </p>
    </div>
  );
};

export default EmptyGradeLevelsState;