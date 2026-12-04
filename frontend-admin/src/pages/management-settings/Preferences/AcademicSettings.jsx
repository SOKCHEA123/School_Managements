import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  Save,
  RefreshCw,
  Clock,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { settingsService } from '../../../services';

const AcademicSettings = ({
  initialData,
  showMsg,
  inputClass,
  labelClass,
  cardClass,
  cardHeadClass,
  cardIconClass,
  cardTitleClass,
  saveBtnClass,
}) => {
  const [academicSettings, setAcademicSettings] = useState({
    current_year: '',
    current_semester: '',
    grading_system: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setAcademicSettings((prev) => ({
        ...prev,
        ...Object.fromEntries(
          Object.entries(initialData).map(([k, v]) => [k, v ?? ''])
        ),
      }));
    }
  }, [initialData]);

  const handleChange = (field) => (e) => {
    setAcademicSettings((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updateAcademicSettings(academicSettings);
      showMsg('បានរក្សាទុកការកំណត់ការសិក្សាដោយជោគជ័យ!');
    } catch {
      showMsg('បរាជ័យក្នុងការរក្សាទុកការកំណត់!', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cardClass}>
      {/* Card Header */}
      <div className={`${cardHeadClass} flex flex-wrap items-center justify-between gap-3`}>
        <h3 className={cardTitleClass}>
          <span
            className={`${cardIconClass} bg-amber-50 dark:bg-amber-500/10 border-amber-200/70 dark:border-amber-500/20 text-amber-600 dark:text-amber-400`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
          </span>
          ការកំណត់កម្រិតសិក្សា និងឆមាស
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          {academicSettings.current_year && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20 text-[11.5px] font-semibold text-amber-700 dark:text-amber-300">
              <GraduationCap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{academicSettings.current_year}</span>
            </span>
          )}
          {academicSettings.current_semester && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/20 text-[11.5px] font-semibold text-indigo-700 dark:text-indigo-300">
              <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>{academicSettings.current_semester}</span>
            </span>
          )}
        </div>
      </div>

      {/* Form Body */}
      <div className="p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={`${labelClass} flex items-center gap-1.5`}>
              <GraduationCap className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>ឆ្នាំសិក្សាសកម្ម</span>
              <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={academicSettings.current_year}
              onChange={handleChange('current_year')}
              placeholder="ឧ. 2026-2027"
              className={`${inputClass} font-bold`}
            />
          </div>

          <div>
            <label className={`${labelClass} flex items-center gap-1.5`}>
              <Clock className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              <span>ឆមាសបច្ចុប្បន្ន</span>
              <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={academicSettings.current_semester}
              onChange={handleChange('current_semester')}
              placeholder="ឧ. ឆមាសទី ១"
              className={inputClass}
            />
          </div>
        </div>

        {/* Helpful Info Strip */}
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/50 px-4 py-3 flex items-center gap-2.5 text-[12px] text-slate-600 dark:text-slate-400">
          <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
          <span>
            ឆ្នាំសិក្សា និងឆមាសដែលបានកំណត់ នឹងត្រូវប្រើជាលំនាំដើមសម្រាប់ការស្រង់វត្តមាន ការបញ្ចូលពិន្ទុ និងរបាយការណ៍សិក្សា។
          </span>
        </div>
      </div>

      {/* Card Footer */}
      <div className="px-5 py-4 bg-slate-50/70 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800 rounded-b-xl flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className={`${saveBtnClass} inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-xl shadow-sm transition-all cursor-pointer`}
        >
          {saving ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{saving ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកការកំណត់'}</span>
        </button>
      </div>
    </form>
  );
};

export default AcademicSettings;