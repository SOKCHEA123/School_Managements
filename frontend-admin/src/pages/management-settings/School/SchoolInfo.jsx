import React, { useState, useEffect } from 'react';
import {
  Building,
  Save,
  RefreshCw,
  Hash,
  UserCheck,
  MapPin,
  Globe,
  School,
  Landmark,
  Compass,
} from 'lucide-react';
import { settingsService } from '../../../services'; // កែ Path

const SchoolInfo = ({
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
  const [schoolInfo, setSchoolInfo] = useState({
    name_km: '',
    name_en: '',
    code: '',
    principal_name: '',
    province: '',
    district: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setSchoolInfo((prev) => ({
        ...prev,
        ...Object.fromEntries(
          Object.entries(initialData).map(([k, v]) => [k, v ?? ''])
        ),
      }));
    }
  }, [initialData]);

  const handleChange = (field) => (e) => {
    setSchoolInfo((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updateSchoolInfo(schoolInfo);
      showMsg('បានធ្វើបច្ចុប្បន្នភាពព័ត៌មានវិទ្យាល័យដោយជោគជ័យ!');
    } catch {
      showMsg('បរាជ័យក្នុងការរក្សាទុកព័ត៌មាន!', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cardClass}>
      {/* Card Header */}
      <div className={`${cardHeadClass} flex flex-wrap items-center justify-between gap-3`}>
        <div>
          <h3 className={cardTitleClass}>
            <span
              className={`${cardIconClass} bg-blue-50 dark:bg-blue-500/10 border-blue-200/70 dark:border-blue-500/20 text-blue-600 dark:text-blue-400`}
            >
              <Building className="w-3.5 h-3.5" />
            </span>
            ព័ត៌មានទូទៅរបស់វិទ្យាល័យ
          </h3>
        </div>

        {schoolInfo.code && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-violet-50 dark:bg-violet-500/10 border border-violet-200/70 dark:border-violet-500/20 text-[11.5px] font-mono font-semibold text-violet-700 dark:text-violet-300">
            <Hash className="w-3 h-3 text-violet-500 dark:text-violet-400" />
            {schoolInfo.code}
          </span>
        )}
      </div>

      {/* Form Content */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* Section 1: School Identity */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <span className="w-6 h-6 rounded-md bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/20 inline-flex items-center justify-center">
              <School className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            </span>
            <span>អត្តសញ្ញាណ និងការគ្រប់គ្រង</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={`${labelClass} flex items-center gap-1.5`}>
                <Building className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
                <span>ឈ្មោះវិទ្យាល័យជាភាសាខ្មែរ</span>
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={schoolInfo.name_km}
                onChange={handleChange('name_km')}
                placeholder="ឧ. វិទ្យាល័យ ហ៊ុន សែន ស្នួល"
                className={`${inputClass} font-semibold`}
              />
            </div>

            <div>
              <label className={`${labelClass} flex items-center gap-1.5`}>
                <Globe className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
                <span>ឈ្មោះជាភាសាអង់គ្លេស</span>
              </label>
              <input
                type="text"
                value={schoolInfo.name_en}
                onChange={handleChange('name_en')}
                placeholder="e.g. Hun Sen Snoul High School"
                className={inputClass}
              />
            </div>

            <div>
              <label className={`${labelClass} flex items-center gap-1.5`}>
                <Hash className="w-3.5 h-3.5 text-violet-500 dark:text-violet-400" />
                <span>លេខកូដសាលា</span>
              </label>
              <input
                type="text"
                value={schoolInfo.code}
                onChange={handleChange('code')}
                placeholder="ឧ. 10050101"
                className={`${inputClass} font-mono tracking-wide`}
              />
            </div>

            <div>
              <label className={`${labelClass} flex items-center gap-1.5`}>
                <UserCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                <span>លោកនាយកវិទ្យាល័យ</span>
              </label>
              <input
                type="text"
                value={schoolInfo.principal_name}
                onChange={handleChange('principal_name')}
                placeholder="បញ្ចូលគោត្តនាម និងនាមនាយកសាលា"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-100 dark:border-slate-800" />

        {/* Section 2: Location */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            <span className="w-6 h-6 rounded-md bg-rose-50 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20 inline-flex items-center justify-center">
              <MapPin className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            </span>
            <span>ទីតាំងភូមិសាស្ត្រ</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={`${labelClass} flex items-center gap-1.5`}>
                <Landmark className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                <span>ខេត្ត / ក្រុង</span>
              </label>
              <input
                type="text"
                value={schoolInfo.province}
                onChange={handleChange('province')}
                placeholder="ឧ. ខេត្តក្រចេះ"
                className={inputClass}
              />
            </div>

            <div>
              <label className={`${labelClass} flex items-center gap-1.5`}>
                <Compass className="w-3.5 h-3.5 text-teal-500 dark:text-teal-400" />
                <span>ស្រុក / ខណ្ឌ</span>
              </label>
              <input
                type="text"
                value={schoolInfo.district}
                onChange={handleChange('district')}
                placeholder="ឧ. ស្រុកស្នួល"
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div className="px-5 py-4 bg-slate-50/70 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800 rounded-b-xl flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-slate-500 dark:text-slate-400">
          ព័ត៌មាននេះនឹងបង្ហាញនៅលើក្បាលរបាយការណ៍ វិញ្ញាបនបត្រ និងតារាងពិន្ទុ។
        </p>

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
          <span>{saving ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកព័ត៌មាន'}</span>
        </button>
      </div>
    </form>
  );
};

export default SchoolInfo;