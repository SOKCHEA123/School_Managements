import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Save, X } from 'lucide-react';

const SemesterFormModal = ({ isOpen, initialData, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name_km: '',
    name_en: '',
    start_date: '',
    end_date: '',
    is_active: true,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setFormData({
      name_km: initialData?.name_km || '',
      name_en: initialData?.name_en || '',
      start_date: initialData?.start_date || '',
      end_date: initialData?.end_date || '',
      is_active: initialData?.is_active !== false,
    });
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (
      formData.start_date &&
      formData.end_date &&
      formData.start_date > formData.end_date
    ) {
      setError(t('academic.semesters.invalid_dates', 'ថ្ងៃចាប់ផ្តើមត្រូវមុន ឬស្មើថ្ងៃបញ្ចប់។'));
      return;
    }

    try {
      await onSubmit({
        name_km: formData.name_km.trim(),
        name_en: formData.name_en.trim(),
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        is_active: formData.is_active,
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
          t('academic.semesters.save_error', 'មិនអាចរក្សាទុកទិន្នន័យឆមាសបានទេ។')
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#1e293b]" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-violet-50 p-2.5 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
              <CalendarDays className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">
                {t('academic.semesters.edit_title', 'កែសម្រួលឆមាស')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{initialData?.code}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label={t('common.close', 'បិទ')} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300" role="alert">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="semester-name-km" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t('academic.semesters.name_km', 'ឈ្មោះភាសាខ្មែរ')}
            </label>
            <input id="semester-name-km" required maxLength={100} value={formData.name_km} onChange={(event) => setFormData((current) => ({ ...current, name_km: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </div>

          <div>
            <label htmlFor="semester-name-en" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t('academic.semesters.name_en', 'ឈ្មោះភាសាអង់គ្លេស')}
            </label>
            <input id="semester-name-en" required maxLength={100} value={formData.name_en} onChange={(event) => setFormData((current) => ({ ...current, name_en: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="semester-start-date" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('academic.semesters.start_date', 'ថ្ងៃចាប់ផ្តើម')}
              </label>
              <input id="semester-start-date" type="date" value={formData.start_date} onChange={(event) => setFormData((current) => ({ ...current, start_date: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            </div>
            <div>
              <label htmlFor="semester-end-date" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('academic.semesters.end_date', 'ថ្ងៃបញ្ចប់')}
              </label>
              <input id="semester-end-date" type="date" value={formData.end_date} onChange={(event) => setFormData((current) => ({ ...current, end_date: event.target.value }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={formData.is_active} onChange={(event) => setFormData((current) => ({ ...current, is_active: event.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer" />
            {t('common.active', 'ដាក់ឱ្យសកម្ម')}
          </label>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button type="button" onClick={onClose} className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer">
              {t('common.cancel', 'បោះបង់')}
            </button>
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 cursor-pointer">
              <Save className="h-4 w-4" />{t('common.save', 'រក្សាទុក')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SemesterFormModal;