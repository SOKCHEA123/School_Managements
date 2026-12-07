import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Save, SlidersHorizontal } from 'lucide-react';
import ModalShell from '../components/ui/ModalShell';
import { LEVEL_GROUPS, INITIAL_FORM } from '../shared/constants/grading.constants';
import {
  validateGradingForm,
  normalizeGradingPayload,
} from '../utils/gradingValidation';

const GradingFormModal = ({ isOpen, onClose, onSubmit, initialData = null }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  const isEditMode = Boolean(initialData);

  useEffect(() => {
    if (isOpen) {
      setError('');
      if (initialData) {
        setFormData({
          grade: initialData.grade || 'A',
          label_km: initialData.label_km || initialData.label || '',
          min_score: initialData.min_score ?? 0,
          max_score: initialData.max_score ?? 100,
          gpa_point: initialData.gpa_point ?? 4.0,
          level_group: initialData.level_group || 'all',
          is_active: initialData.is_active !== false,
        });
      } else {
        setFormData(INITIAL_FORM);
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      if (type === 'checkbox') {
        return { ...prev, [name]: checked };
      }
      if (name === 'grade') {
        return { ...prev, grade: value.toUpperCase() };
      }
      if (name === 'min_score' || name === 'max_score' || name === 'gpa_point') {
        return { ...prev, [name]: Number(value) };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateGradingForm(formData, t);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      await onSubmit(normalizeGradingPayload(formData, initialData));
      onClose();
    } catch (submitError) {
      setError(
        submitError.response?.data?.message ||
          submitError.message ||
          t('academic.grading.save_error', 'មិនអាចរក្សាទុកលក្ខខណ្ឌនិទ្ទេសបានទេ។')
      );
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={SlidersHorizontal}
      title={
        isEditMode
          ? t('academic.grading.edit_title', 'កែសម្រួលនិទ្ទេស & ការវាយតម្លៃ')
          : t('academic.grading.add_title', 'បន្ថែមនិទ្ទេស & ការវាយតម្លៃ')
      }
      subtitle={t(
        'academic.grading.modal_subtitle',
        'កំណត់និទ្ទេស ជួរពិន្ទុ/មធ្យមភាគ និងពិន្ទុ GPA សម្រាប់គណនាលទ្ធផលសិក្សា'
      )}
    >
      <form onSubmit={handleSubmit} className="space-y-4 p-5 text-[13px]">
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              {t('academic.grading.grade_letter', 'និទ្ទេស (Grade)')} *
            </label>
            <input
              type="text"
              name="grade"
              maxLength={5}
              value={formData.grade}
              onChange={handleChange}
              placeholder="ឧ. A, B, C, D, E, F"
              className="w-full rounded-xl border border-[#2d3357] bg-[#252a4a] px-3.5 py-2 font-mono text-slate-100 placeholder:text-slate-500 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/25"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              {t('academic.grading.label_km', 'ការវាយតម្លៃ')} *
            </label>
            <input
              type="text"
              name="label_km"
              value={formData.label_km}
              onChange={handleChange}
              placeholder="ឧ. ល្អប្រសើរ / ល្អ / មធ្យម"
              className="w-full rounded-xl border border-[#2d3357] bg-[#252a4a] px-3.5 py-2 text-slate-100 placeholder:text-slate-500 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/25"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              {t('academic.grading.min_score', 'ពិន្ទុអប្បបរមា')}
            </label>
            <input
              type="number"
              name="min_score"
              step="0.01"
              value={formData.min_score}
              onChange={handleChange}
              className="w-full rounded-xl border border-[#2d3357] bg-[#252a4a] px-3.5 py-2 text-slate-100 tabular-nums focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/25"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              {t('academic.grading.max_score', 'ពិន្ទុអតិបរមា')}
            </label>
            <input
              type="number"
              name="max_score"
              step="0.01"
              value={formData.max_score}
              onChange={handleChange}
              className="w-full rounded-xl border border-[#2d3357] bg-[#252a4a] px-3.5 py-2 text-slate-100 tabular-nums focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/25"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              {t('academic.grading.gpa_point', 'ពិន្ទុ GPA')}
            </label>
            <input
              type="number"
              name="gpa_point"
              step="0.01"
              min={0}
              max={4}
              value={formData.gpa_point}
              onChange={handleChange}
              className="w-full rounded-xl border border-[#2d3357] bg-[#252a4a] px-3.5 py-2 text-slate-100 tabular-nums focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/25"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              {t('academic.grading.level_group', 'កម្រិតអនុវត្ត')}
            </label>
            <select
              name="level_group"
              value={formData.level_group}
              onChange={handleChange}
              className="w-full rounded-xl border border-[#2d3357] bg-[#252a4a] px-3.5 py-2 text-slate-100 focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/25"
            >
              {LEVEL_GROUPS.map((grp) => (
                <option key={grp.value} value={grp.value}>
                  {grp.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2.5 pt-1 text-xs font-semibold text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            name="is_active"
            checked={formData.is_active}
            onChange={handleChange}
            className="h-4 w-4 rounded border-[#2d3357] bg-[#252a4a] text-fuchsia-600 focus:ring-fuchsia-500"
          />
          <span>{t('academic.grading.active_rule', 'ដាក់ឱ្យប្រើប្រាស់លក្ខខណ្ឌនិទ្ទេសនេះ')}</span>
        </label>

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#2d3357] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#2d3357] bg-[#252a4a] px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-[#2d3357] hover:text-white cursor-pointer"
          >
            {t('common.cancel', 'បោះបង់')}
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-fuchsia-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-fuchsia-500 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {isEditMode
              ? t('common.save_changes', 'រក្សាទុកការកែប្រែ')
              : t('common.save', 'រក្សាទុក')}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export default GradingFormModal;