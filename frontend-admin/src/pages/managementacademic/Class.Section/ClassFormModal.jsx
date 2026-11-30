import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Save, Layers, AlertCircle, ChevronDown } from 'lucide-react';

const GRADE_OPTIONS = [
  'ថ្នាក់ទី៧',
  'ថ្នាក់ទី៨',
  'ថ្នាក់ទី៩',
  'ថ្នាក់ទី១០',
  'ថ្នាក់ទី១១',
  'ថ្នាក់ទី១២',
];

const YEAR_OPTIONS = ['2025-2026', '2026-2027', '2027-2028'];

const SHIFT_OPTIONS = ['វេនព្រឹក', 'វេនរសៀល', 'ពេញម៉ោង'];

const INITIAL_FORM = {
  code: '',
  name: '',
  gradeLevel: 'ថ្នាក់ទី៧',
  academicYear: '2026-2027',
  classroom: '',
  homeroomTeacher: '',
  shift: 'វេនព្រឹក',
  capacity: 45,
};

/* ---------- Shared styles (Light Theme) ---------- */
const inputBase =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[13px] text-slate-800 ' +
  'placeholder:text-slate-400 transition-colors duration-150 ' +
  'hover:border-slate-300 ' +
  'focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10';

const selectBase = `${inputBase} cursor-pointer appearance-none pr-10`;

/* ---------- Small building blocks ---------- */
const Field = ({ label, required, hint, children }) => (
  <div className="min-w-0">
    <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700">
      {label}
      {required && <span className="text-blue-500">*</span>}
    </label>
    {children}
    {hint && <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">{hint}</p>}
  </div>
);

const SelectWrap = ({ children }) => (
  <div className="relative">
    {children}
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
  </div>
);

const SectionTitle = ({ children }) => (
  <div className="flex items-center gap-3">
    <span className="text-[11.5px] font-bold tracking-wide text-slate-500">{children}</span>
    <span className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent" />
  </div>
);

const ClassFormModal = ({ isOpen, onClose, onSubmit, initialData = null }) => {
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
          name: initialData.name || '',
          gradeLevel: initialData.gradeLevel || 'ថ្នាក់ទី៧',
          academicYear: initialData.academicYear || '2026-2027',
          classroom: initialData.classroom || '',
          homeroomTeacher: initialData.homeroomTeacher || '',
          shift: initialData.shift || 'វេនព្រឹក',
          capacity: initialData.capacity ?? 45,
        });
      } else {
        setFormData(INITIAL_FORM);
      }
    }
  }, [isOpen, initialData]);

  /* Close on Escape */
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'capacity' ? Math.max(1, Number(value) || 0) : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.name.trim()) {
      setError(
        t(
          'academic.classes.validation_required',
          'សូមបំពេញកូដថ្នាក់ និងឈ្មោះថ្នាក់/ក្រុមថ្នាក់។'
        )
      );
      return;
    }

    onSubmit({
      ...initialData,
      ...formData,
      code: formData.code.trim().toUpperCase(),
      name: formData.name.trim(),
      classroom: formData.classroom.trim(),
      homeroomTeacher: formData.homeroomTeacher.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-500/20 p-4 backdrop-blur-sm font-khmer"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-800 shadow-xl shadow-slate-200/50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ---------- Header ---------- */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-gradient-to-r from-white via-white to-blue-50/60 px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-100">
              <Layers className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold leading-tight text-slate-900">
                {isEditMode
                  ? t('academic.classes.edit_title', 'កែសម្រួលថ្នាក់រៀន / ក្រុមថ្នាក់')
                  : t('academic.classes.add_title', 'បន្ថែមថ្នាក់រៀន / ក្រុមថ្នាក់')}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {t(
                  'academic.classes.modal_subtitle',
                  'កំណត់ព័ត៌មានក្រុមថ្នាក់ កម្រិតថ្នាក់ បន្ទប់ និងគ្រូប្រចាំថ្នាក់'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ---------- Form ---------- */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            {error && (
              <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                <p className="text-xs font-medium leading-relaxed text-rose-700">{error}</p>
              </div>
            )}

            {/* Section: Class info */}
            <div className="space-y-4">
              <SectionTitle>
                {t('academic.classes.section_info', 'ព័ត៌មានថ្នាក់រៀន')}
              </SectionTitle>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label={t('academic.classes.code', 'កូដថ្នាក់')} required>
                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleChange}
                    placeholder="ឧ. G12-A"
                    className={inputBase}
                  />
                </Field>

                <Field label={t('academic.classes.name', 'ឈ្មោះថ្នាក់ / ក្រុម')} required>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="ឧ. ថ្នាក់ទី១២ ក (12A)"
                    className={inputBase}
                  />
                </Field>

                <Field label={t('academic.classes.grade_level', 'កម្រិតថ្នាក់')}>
                  <SelectWrap>
                    <select
                      name="gradeLevel"
                      value={formData.gradeLevel}
                      onChange={handleChange}
                      className={selectBase}
                    >
                      {GRADE_OPTIONS.map((grade) => (
                        <option key={grade} value={grade}>
                          {grade}
                        </option>
                      ))}
                    </select>
                  </SelectWrap>
                </Field>

                <Field label={t('academic.classes.academic_year', 'ឆ្នាំសិក្សា')}>
                  <SelectWrap>
                    <select
                      name="academicYear"
                      value={formData.academicYear}
                      onChange={handleChange}
                      className={selectBase}
                    >
                      {YEAR_OPTIONS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </SelectWrap>
                </Field>
              </div>
            </div>

            {/* Section: Additional settings */}
            <div className="space-y-4">
              <SectionTitle>
                {t('academic.classes.section_settings', 'ការកំណត់បន្ថែម')}
              </SectionTitle>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label={t('academic.classes.classroom', 'បន្ទប់រៀន')}>
                  <input
                    type="text"
                    name="classroom"
                    value={formData.classroom}
                    onChange={handleChange}
                    placeholder="ឧ. បន្ទប់ ១០១ (អគារ A)"
                    className={inputBase}
                  />
                </Field>

                <Field label={t('academic.classes.homeroom_teacher', 'គ្រូប្រចាំថ្នាក់')}>
                  <input
                    type="text"
                    name="homeroomTeacher"
                    value={formData.homeroomTeacher}
                    onChange={handleChange}
                    placeholder="ឧ. លោកគ្រូ សុខ វិបុល"
                    className={inputBase}
                  />
                </Field>

                <Field label={t('academic.classes.shift', 'វេនសិក្សា')}>
                  <SelectWrap>
                    <select
                      name="shift"
                      value={formData.shift}
                      onChange={handleChange}
                      className={selectBase}
                    >
                      {SHIFT_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </SelectWrap>
                </Field>

                <Field
                  label={t('academic.classes.capacity', 'ចំនួនសិស្សអតិបរមា')}
                  hint={t('academic.classes.capacity_hint', 'ចំនួនសិស្សអាចចុះឈ្មោះបានចាប់ពី ១ ដល់ ១០០ នាក់')}
                >
                  <input
                    type="number"
                    name="capacity"
                    min={1}
                    max={100}
                    value={formData.capacity}
                    onChange={handleChange}
                    className={`${inputBase} tabular-nums`}
                  />
                </Field>
              </div>
            </div>
          </div>

          {/* ---------- Footer ---------- */}
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
            <p className="text-[11px] text-slate-500">
              <span className="text-blue-500">*</span>{' '}
              {t('common.required_field', 'ត្រូវបំពេញ')}
            </p>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400/30 cursor-pointer"
              >
                {t('common.cancel', 'បោះបង់')}
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors duration-150 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:ring-offset-2 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                {isEditMode
                  ? t('common.save_changes', 'រក្សាទុកការកែប្រែ')
                  : t('common.save', 'រក្សាទុក')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClassFormModal;