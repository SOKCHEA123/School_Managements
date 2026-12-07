import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DEFAULT_CLASS_CAPACITY, GRADE_OPTIONS, SHIFT_OPTIONS } from '../shared/constants';

const INITIAL_FORM = {
  code: '',
  name: '',
  gradeLevel: GRADE_OPTIONS[0] || '',
  academicYear: '2026-2027',
  classroom: '',
  homeroomTeacher: '',
  shift: SHIFT_OPTIONS[0] || '',
  capacity: DEFAULT_CLASS_CAPACITY,
};

const ClassFormModal = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState(INITIAL_FORM);

  useEffect(() => {
    if (initialData) {
      setFormData({
        id: initialData.id,
        code: initialData.code || '',
        name: initialData.name || '',
        gradeLevel: initialData.gradeLevel || GRADE_OPTIONS[0] || '',
        academicYear: initialData.academicYear || '2026-2027',
        classroom: initialData.classroom || '',
        homeroomTeacher: initialData.homeroomTeacher || '',
        shift: initialData.shift || SHIFT_OPTIONS[0] || '',
        capacity: Number(initialData.capacity) || DEFAULT_CLASS_CAPACITY,
      });
    } else {
      setFormData(INITIAL_FORM);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      ...formData,
      capacity: Math.max(1, Number(formData.capacity) || DEFAULT_CLASS_CAPACITY),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#1e293b]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {initialData ? 'កែប្រែថ្នាក់រៀន' : 'បន្ថែមថ្នាក់រៀនថ្មី'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="បិទ"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              កូដថ្នាក់ *
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value)}
                placeholder="ឧ. CLS-01"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              ឈ្មោះថ្នាក់ / ក្រុម *
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="ឧ. ថ្នាក់ទី ១២A"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              កម្រិតថ្នាក់
              <select
                value={formData.gradeLevel}
                onChange={(e) => handleChange('gradeLevel', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {GRADE_OPTIONS.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              ឆ្នាំសិក្សា
              <input
                type="text"
                value={formData.academicYear}
                onChange={(e) => handleChange('academicYear', e.target.value)}
                placeholder="2026-2027"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              បន្ទប់រៀន
              <input
                type="text"
                value={formData.classroom}
                onChange={(e) => handleChange('classroom', e.target.value)}
                placeholder="ឧ. បន្ទប់ B-204"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              គ្រូប្រចាំថ្នាក់
              <input
                type="text"
                value={formData.homeroomTeacher}
                onChange={(e) => handleChange('homeroomTeacher', e.target.value)}
                placeholder="ឈ្មោះគ្រូប្រចាំថ្នាក់"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              វេនសិក្សា
              <select
                value={formData.shift}
                onChange={(e) => handleChange('shift', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {SHIFT_OPTIONS.map((shift) => (
                  <option key={shift} value={shift}>
                    {shift}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              ចំនួនសិស្សអតិបរមា
              <input
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) => handleChange('capacity', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              បោះបង់
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              {initialData ? 'រក្សាទុកការកែប្រែ' : 'រក្សាទុក'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClassFormModal;