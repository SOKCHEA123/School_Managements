import React from 'react';
import { useTranslation } from 'react-i18next';
import GradeLevelStreamField from './GradeLevelStreamField';

const GradeLevelFormFields = ({
  formData,
  availableLevels,
  onLevelChange,
  onFieldChange,
  onStreamChange,
}) => {
  const { t } = useTranslation();

  return (
    <>
      <div>
        <label
          htmlFor="grade-level"
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          {t('academic.grade_levels.level', 'កម្រិតថ្នាក់')} (7–12)
        </label>
        <select
          id="grade-level"
          required
          value={formData.level}
          onChange={onLevelChange}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          {availableLevels.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="grade-level-name-km"
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          {t('academic.grade_levels.name_km', 'ឈ្មោះភាសាខ្មែរ')}
        </label>
        <input
          id="grade-level-name-km"
          required
          maxLength={100}
          value={formData.name_km}
          onChange={onFieldChange('name_km')}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
      </div>

      <div>
        <label
          htmlFor="grade-level-name-en"
          className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          {t('academic.grade_levels.name_en', 'ឈ្មោះភាសាអង់គ្លេស')}
        </label>
        <input
          id="grade-level-name-en"
          required
          maxLength={100}
          value={formData.name_en}
          onChange={onFieldChange('name_en')}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
      </div>

      <GradeLevelStreamField
        level={formData.level}
        streams={formData.streams}
        onChange={onStreamChange}
      />
    </>
  );
};

export default GradeLevelFormFields;