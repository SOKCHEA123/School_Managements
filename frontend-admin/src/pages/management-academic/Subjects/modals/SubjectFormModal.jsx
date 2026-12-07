// modals/SubjectFormModal.jsx
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Save, BookOpen } from 'lucide-react';
import { GRADE_OPTIONS, STREAM_OPTIONS } from '../utils/constants';

const INITIAL_FORM = {
  code: '',
  name_km: '',
  name_en: '',
  grade_level: 12,
  stream: 'all',
  coefficient: 2,
  hours_per_week: 2,
};

const SubjectFormModal = ({ isOpen, onClose, onSubmit, initialData = null }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  const isEditMode = Boolean(initialData);

  useEffect(() => {
    if (isOpen) {
      setError('');
      if (initialData) {
        setFormData({
          code: initialData.code || '',
          name_km: initialData.name_km || initialData.name || '',
          name_en: initialData.name_en || '',
          grade_level: initialData.grade_level ?? 12,
          stream: initialData.stream || 'all',
          coefficient: initialData.coefficient ?? 2,
          hours_per_week: initialData.hours_per_week ?? 2,
        });
      } else {
        setFormData(INITIAL_FORM);
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (name === 'code') {
        return { ...prev, code: value.toUpperCase() };
      }
      if (name === 'coefficient' || name === 'hours_per_week') {
        return { ...prev, [name]: Math.max(1, Number(value) || 1) };
      }
      if (name === 'grade_level') {
        return {
          ...prev,
          grade_level: value === 'all' ? 'all' : Number(value),
        };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.name_km.trim()) {
      setError(
        t(
          'academic.subjects.validation_required',
          'សូមបំពេញកូដមុខវិជ្ជា និងឈ្មោះមុខវិជ្ជា។'
        )
      );
      return;
    }

    onSubmit({
      ...initialData,
      ...formData,
      code: formData.code.trim().toUpperCase(),
      name_km: formData.name_km.trim(),
      name: formData.name_km.trim(),
      name_en: formData.name_en.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs font-khmer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-primary-50/60 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100 text-primary-700 ring-1 ring-inset ring-primary-200">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {isEditMode
                  ? t('academic.subjects.edit_title', 'កែសម្រួលមុខវិជ្ជា')
                  : t('academic.subjects.add_title', 'បន្ថែមមុខវិជ្ជាថ្មី')}
              </h3>
              <p className="text-xs text-slate-500">
                {t(
                  'academic.subjects.modal_subtitle',
                  'កំណត់ឈ្មោះមុខវិជ្ជា កម្រិតថ្នាក់ មេគុណ និងចំនួនម៉ោងបង្រៀន'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5 text-[13px]">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t('academic.subjects.code', 'កូដមុខវិជ្ជា')} *
              </label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="ឧ. MATH12"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t('academic.subjects.name_km', 'ឈ្មោះមុខវិជ្ជា (ខ្មែរ)')} *
              </label>
              <input
                type="text"
                name="name_km"
                value={formData.name_km}
                onChange={handleChange}
                placeholder="ឧ. គណិតវិទ្យា"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t('academic.subjects.name_en', 'ឈ្មោះមុខវិជ្ជា (English)')}
              </label>
              <input
                type="text"
                name="name_en"
                value={formData.name_en}
                onChange={handleChange}
                placeholder="e.g. Mathematics"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t('academic.subjects.grade_level', 'កម្រិតថ្នាក់')}
              </label>
              <select
                name="grade_level"
                value={formData.grade_level}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                {GRADE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t('academic.subjects.stream', 'ផ្នែកសិក្សា')}
              </label>
              <select
                name="stream"
                value={formData.stream}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                {STREAM_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t('academic.subjects.coefficient', 'មេគុណ')}
                </label>
                <input
                  type="number"
                  name="coefficient"
                  min={1}
                  max={10}
                  value={formData.coefficient}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-slate-900 tabular-nums focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t('academic.subjects.hours_per_week', 'ម៉ោង/សប្តាហ៍')}
                </label>
                <input
                  type="number"
                  name="hours_per_week"
                  min={1}
                  max={20}
                  value={formData.hours_per_week}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-slate-900 tabular-nums focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              {t('common.cancel', 'បោះបង់')}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-700 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {isEditMode
                ? t('common.save_changes', 'រក្សាទុកការកែប្រែ')
                : t('common.save', 'រក្សាទុក')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubjectFormModal;