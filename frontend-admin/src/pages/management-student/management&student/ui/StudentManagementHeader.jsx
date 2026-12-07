import React from 'react';
import { Plus, FileSpreadsheet, FileText, Users } from 'lucide-react';

const StudentManagementHeader = ({
  lang,
  students,
  loading,
  onExportExcel,
  onOpenPdf,
  onAddStudent,
}) => {
  const disabled = students.length === 0 || loading;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 shadow-sm border border-blue-100 dark:border-blue-500/20">
            <Users
              className="w-5 h-5 drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]"
              strokeWidth={2}
            />
          </span>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
            {lang === 'KH' ? 'ការគ្រប់គ្រងសិស្ស' : 'Student Management'}
          </h1>
        </div>
        <p className="text-[14px] text-slate-500 dark:text-slate-400 mt-2">
          {lang === 'KH'
            ? 'គ្រប់គ្រងបញ្ជីឈ្មោះសិស្ស បន្ថែមសិស្សថ្មី កែប្រែព័ត៌មាន និងចាត់ថ្នាក់រៀន'
            : 'Manage student records, enrollment, class assignments, and personal details.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onExportExcel}
          disabled={disabled}
          className="px-3.5 py-2.5 bg-white dark:bg-[#1e293b] border border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-[14px] font-semibold shadow-sm active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
          title="Excel"
        >
          <FileSpreadsheet className="w-4 h-4" strokeWidth={2} />
          <span className="hidden sm:inline">Excel</span>
        </button>

        <button
          type="button"
          onClick={onOpenPdf}
          disabled={disabled}
          className="px-3.5 py-2.5 bg-white dark:bg-[#1e293b] border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-[14px] font-semibold shadow-sm active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
          title="PDF"
        >
          <FileText className="w-4 h-4" strokeWidth={2} />
          <span className="hidden sm:inline">PDF</span>
        </button>

        <button
          type="button"
          onClick={onAddStudent}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          <span>{lang === 'KH' ? 'បន្ថែមសិស្សថ្មី' : 'Add New Student'}</span>
        </button>
      </div>
    </div>
  );
};

export default StudentManagementHeader;
