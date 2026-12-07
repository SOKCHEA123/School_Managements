import React from 'react';
import { useTranslation } from 'react-i18next';
import { STREAM_OPTIONS } from '../../utils/gradeLevelForm';

const GradeLevelStreamField = ({ level, streams = [], onChange }) => {
  const { t } = useTranslation();

  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
        {t('academic.grade_levels.streams', 'ផ្នែកសិក្សា')}
      </legend>
      {level >= 11 ? (
        <div className="flex flex-wrap gap-4">
          {STREAM_OPTIONS.map(({ value, key, fallback }) => (
            <label
              key={value}
              className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"
            >
              <input
                type="checkbox"
                value={value}
                checked={streams.includes(value)}
                onChange={onChange}
                className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
              />
              {t(key, fallback)}
            </label>
          ))}
        </div>
      ) : (
        <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
          {t('academic.grade_levels.general', 'ទូទៅ')}
        </p>
      )}
    </fieldset>
  );
};

export default GradeLevelStreamField;