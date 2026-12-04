import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Layers, Save, X } from 'lucide-react';

const createDefaultForm = (level) => ({
  level,
  name_km: `ថ្នាក់ទី ${level}`,
  name_en: `Grade ${level}`,
  streams: level >= 11 ? ['science', 'social_science'] : ['none'],
});

const GradeLevelFormModal = ({ isOpen, onClose, onSubmit, initialData = null, defaultLevel = 7, takenLevels = [] }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(() => createDefaultForm(defaultLevel));
  const [error, setError] = useState('');
  const isEditMode = Boolean(initialData);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setFormData(
      initialData
        ? {
            level: Number(initialData.level),
            name_km: initialData.name_km || '',
            name_en: initialData.name_en || '',
            streams: Array.isArray(initialData.streams) ? initialData.streams : ['none'],
          }
        : createDefaultForm(defaultLevel)
    );
  }, [isOpen, initialData, defaultLevel]);

  if (!isOpen) return null;

  const handleLevelChange = (event) => {
    const level = Number(event.target.value);
    setFormData((current) => {
      const previousDefaults = createDefaultForm(current.level);
      return {
        ...current,
        level,
        name_km: current.name_km === previousDefaults.name_km
          ? `ថ្នាក់ទី ${level}`
          : current.name_km,
        name_en: current.name_en === previousDefaults.name_en
          ? `Grade ${level}`
          : current.name_en,
        streams: level >= 11
          ? current.streams.includes('none') ? ['science', 'social_science'] : current.streams
          : ['none'],
      };
    });
  };

  const handleStreamChange = (event) => {
    const { value, checked } = event.target;
    setFormData((current) => ({
      ...current,
      streams: checked
        ? [...new Set([...current.streams.filter((stream) => stream !== 'none'), value])]
        : current.streams.filter((stream) => stream !== value),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!formData.streams.length) {
      setError(t('academic.grade_levels.stream_required', 'សូមជ្រើសរើសផ្នែកសិក្សាយ៉ាងតិចមួយ។'));
      return;
    }

    try {
      await onSubmit({
        ...formData,
        level: Number(formData.level),
        name_km: formData.name_km.trim(),
        name_en: formData.name_en.trim(),
      });
      onClose();
    } catch (submitError) {
      const validationMessage = Object.values(submitError.response?.data?.errors || {})
        .flat()
        .find(Boolean);
      setError(
        validationMessage ||
          submitError.response?.data?.message ||
          submitError.message ||
          t('academic.grade_levels.save_error', 'មិនអាចរក្សាទុកកម្រិតថ្នាក់បានទេ។')
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#1e293b]" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <Layers className="h-4 w-4" />
            </span>
            <h3 className="font-bold text-slate-900 dark:text-white">
              {isEditMode
                ? t('academic.grade_levels.edit', 'កែសម្រួលកម្រិតថ្នាក់')
                : t('academic.grade_levels.create', 'បង្កើតកម្រិតថ្នាក់')}
            </h3>
          </div>
          <button type="button" onClick={onClose} aria-label={t('common.close', 'បិទ')} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-300" role="alert">{error}</div>}

          <div>
            <label htmlFor="grade-level" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t('academic.grade_levels.level', 'កម្រិតថ្នាក់')} (7–12)
            </label>
            <select id="grade-level" required value={formData.level} onChange={handleLevelChange} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              {[7, 8, 9, 10, 11, 12]
                .filter((level) => level === formData.level || !takenLevels.includes(level))
                .map((level) => <option key={level} value={level}>{level}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="grade-level-name-km" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t('academic.grade_levels.name_km', 'ឈ្មោះភាសាខ្មែរ')}
            </label>
            <input id="grade-level-name-km" required maxLength={100} value={formData.name_km} onChange={(event) => setFormData((current) => ({ ...current, name_km: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </div>

          <div>
            <label htmlFor="grade-level-name-en" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t('academic.grade_levels.name_en', 'ឈ្មោះភាសាអង់គ្លេស')}
            </label>
            <input id="grade-level-name-en" required maxLength={100} value={formData.name_en} onChange={(event) => setFormData((current) => ({ ...current, name_en: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </div>

          <fieldset>
            <legend className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t('academic.grade_levels.streams', 'ផ្នែកសិក្សា')}
            </legend>
            {formData.level >= 11 ? (
              <div className="flex flex-wrap gap-4">
                {[
                  ['science', t('academic.grade_levels.science', 'វិទ្យាសាស្ត្រ')],
                  ['social_science', t('academic.grade_levels.social_science', 'សង្គមសាស្ត្រ')],
                ].map(([value, label]) => (
                  <label key={value} className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <input type="checkbox" value={value} checked={formData.streams.includes(value)} onChange={handleStreamChange} className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500" />
                    {label}
                  </label>
                ))}
              </div>
            ) : (
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                {t('academic.grade_levels.general', 'ទូទៅ')}
              </p>
            )}
          </fieldset>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 dark:border-slate-700">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer">
              {t('common.cancel', 'បោះបង់')}
            </button>
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700 cursor-pointer">
              <Save className="h-4 w-4" />{t('common.save', 'រក្សាទុក')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GradeLevelFormModal;
