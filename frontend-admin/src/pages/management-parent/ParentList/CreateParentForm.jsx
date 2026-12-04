import React, { useEffect, useState } from 'react';

const DEFAULT_FORM = {
  name_km: '',
  name_en: '',
  phone: '',
  occupation: '',
  student_name: '',
  classroom: '12A',
  address: 'ស្រុកស្នួល ក្រចេះ',
};

const CreateParentForm = ({ initialData, isEditing = false, submitting = false, onSubmit, onCancel }) => {
  const [parentForm, setParentForm] = useState(DEFAULT_FORM);

  useEffect(() => {
    if (initialData) {
      setParentForm({
        name_km: initialData.name_km || '',
        name_en: initialData.name_en || '',
        phone: initialData.phone || '',
        occupation: initialData.occupation || '',
        student_name: initialData.student_name || '',
        classroom: initialData.classroom || '12A',
        address: initialData.address || 'ស្រុកស្នួល ក្រចេះ',
      });
    } else {
      setParentForm(DEFAULT_FORM);
    }
  }, [initialData]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(parentForm);
  };

  return (
    <form onSubmit={handleFormSubmit} className="flex flex-col gap-4 text-xs">
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          ឈ្មោះខ្មែរ *
        </label>
        <input
          type="text"
          required
          value={parentForm.name_km}
          onChange={(e) => setParentForm({ ...parentForm, name_km: e.target.value })}
          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            ឈ្មោះឡាតាំង
          </label>
          <input
            type="text"
            value={parentForm.name_en}
            onChange={(e) => setParentForm({ ...parentForm, name_en: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            លេខទូរស័ព្ទ *
          </label>
          <input
            type="text"
            required
            value={parentForm.phone}
            onChange={(e) => setParentForm({ ...parentForm, phone: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            មុខរបរ
          </label>
          <input
            type="text"
            value={parentForm.occupation}
            onChange={(e) => setParentForm({ ...parentForm, occupation: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            អាណាព្យាបាលរបស់សិស្ស
          </label>
          <input
            type="text"
            value={parentForm.student_name}
            onChange={(e) => setParentForm({ ...parentForm, student_name: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          អាសយដ្ឋាន
        </label>
        <input
          type="text"
          value={parentForm.address}
          onChange={(e) => setParentForm({ ...parentForm, address: e.target.value })}
          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
        />
      </div>

      <div className="flex justify-end gap-3 mt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-medium cursor-pointer"
        >
          បោះបង់
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl text-sm font-semibold shadow-sm cursor-pointer"
        >
          {submitting ? 'កំពុងរក្សាទុក...' : isEditing ? 'ធ្វើបច្ចុប្បន្នភាព' : 'រក្សាទុក'}
        </button>
      </div>
    </form>
  );
};

export default CreateParentForm;