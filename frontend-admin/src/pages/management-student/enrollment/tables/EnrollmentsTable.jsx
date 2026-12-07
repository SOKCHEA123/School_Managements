import React from 'react';
import {
  SearchX,
  RotateCcw,
  Phone,
  School,
  Edit,
  Trash2,
  CheckCircle2,
  FileText,
  CalendarDays,
  UserPlus,
} from 'lucide-react';

const STATUS_CONFIG = {
  pending: {
    kh: 'រង់ចាំ',
    en: 'Pending',
    badge:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    dot: 'bg-amber-500',
  },
  approved: {
    kh: 'បានអនុម័ត',
    en: 'Approved',
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    dot: 'bg-emerald-500 animate-pulse',
  },
  rejected: {
    kh: 'បដិសេធ',
    en: 'Rejected',
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
    dot: 'bg-rose-500',
  },
  cancelled: {
    kh: 'បោះបង់',
    en: 'Cancelled',
    badge:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
    dot: 'bg-slate-400',
  },
};

const getStatus = (value) => STATUS_CONFIG[String(value || '').toLowerCase()] || STATUS_CONFIG.pending;

const DOCUMENT_LABELS = {
  birth_certificate: 'សំបុត្រកំណើត',
  family_book: 'សៀវភៅគ្រួសារ',
  photo: 'រូបថត',
  transcript: 'សៀវភៅសិក្សា',
  id_card: 'អត្តសញ្ញាណប័ណ្ណ',
};

const EnrollmentsTable = ({
  lang = 'KH',
  enrollments = [],
  loading = false,
  hasActiveFilters = false,
  onResetFilters,
  onEditEnrollment,
  onDeleteEnrollment,
  onApproveEnrollment,
}) => {
  const isKH = lang === 'KH';

  if (loading) {
    return (
      <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
          {isKH
            ? 'កំពុងទាញយកទិន្នន័យចុះឈ្មោះពី Server...'
            : 'Loading enrollment records from database...'}
        </p>
      </div>
    );
  }

  if (enrollments.length === 0) {
    return (
      <div className="py-20 text-center flex flex-col items-center justify-center gap-4 px-4">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
          <SearchX className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white">
            {isKH ? 'មិនមានទិន្នន័យចុះឈ្មោះត្រូវនឹងតម្រងឡើយ' : 'No Matching Enrollments Found'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
            {isKH
              ? 'សូមព្យាយាមផ្លាស់ប្តូរតម្រង ឬចុចប៊ូតុងសម្អាត។'
              : 'Try changing your filters or click Reset.'}
          </p>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-2 flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isKH ? 'សម្អាតតម្រង' : 'Reset Filters'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
        <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
          <tr>
            <th className="px-5 py-4 text-left">{isKH ? 'អត្តលេខ' : 'Code'}</th>
            <th className="px-5 py-4 text-left">{isKH ? 'ឈ្មោះសិស្ស' : 'Student Name'}</th>
            <th className="px-5 py-4 text-center">{isKH ? 'ភេទ' : 'Gender'}</th>
            <th className="px-5 py-4 text-center">{isKH ? 'ថ្នាក់ចុះឈ្មោះ' : 'Class'}</th>
            <th className="px-5 py-4 text-center">{isKH ? 'កម្រិត' : 'Grade'}</th>
            <th className="px-5 py-4 text-left">{isKH ? 'អាណាព្យាបាល' : 'Guardian'}</th>
            <th className="px-5 py-4 text-left">{isKH ? 'សាលាចាស់' : 'Previous School'}</th>
            <th className="px-5 py-4 text-center">{isKH ? 'ឯកសារ' : 'Docs'}</th>
            <th className="px-5 py-4 text-center">{isKH ? 'កាលបរិច្ឆេទ' : 'Date'}</th>
            <th className="px-5 py-4 text-center">{isKH ? 'ស្ថានភាព' : 'Status'}</th>
            <th className="px-5 py-4 text-right">{isKH ? 'សកម្មភាព' : 'Actions'}</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
          {enrollments.map((row) => {
            const status = getStatus(row.status);
            const documents = row.documents && typeof row.documents === 'object' ? row.documents : {};
            const documentCount = Object.values(documents).filter(Boolean).length;
            const documentTitle = Object.entries(documents)
              .filter(([, value]) => value)
              .map(([key]) => DOCUMENT_LABELS[key] || key)
              .join(', ');
            const isFemale =
              String(row.gender || '').toLowerCase() === 'f' ||
              String(row.gender || '').toLowerCase() === 'female';
            const displayName = row.student_name || row.student_full_name_km || '—';
            const displayNameEn = row.student_name_en || row.student_full_name_en || '';
            const classroomName = row.classroom_name || '';

            return (
              <tr
                key={row.id}
                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
              >
                <td className="px-5 py-3 text-left">
                  <span className="font-mono text-[13px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {row.student_code || row.student_saved_code || '—'}
                  </span>
                </td>

                <td className="px-5 py-3 text-left">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                      {String(displayName).trim().charAt(0) || 'S'}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-800 dark:text-white">{displayName}</div>
                      {displayNameEn && (
                        <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                          {displayNameEn}
                        </div>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-5 py-3 text-center">
                  <span
                    className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                      isFemale
                        ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                        : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                    }`}
                  >
                    {isFemale ? (isKH ? 'ស្រី' : 'Female') : isKH ? 'ប្រុស' : 'Male'}
                  </span>
                </td>

                <td className="px-5 py-3 text-center">
                  {classroomName ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-md text-[12px] border border-emerald-100 dark:border-emerald-500/20">
                      <School className="w-3.5 h-3.5" />
                      {classroomName}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[12px]">
                      {isKH ? 'មិនទាន់ចាត់ថ្នាក់' : 'Unassigned'}
                    </span>
                  )}
                </td>

                <td className="px-5 py-3 text-center">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 text-[12px] font-medium">
                    {row.grade_level ?? row.classroom_grade_level ?? '—'}
                  </span>
                </td>

                <td className="px-5 py-3 text-left">
                  <div className="min-w-0">
                    <div className="font-semibold text-[13px] text-slate-800 dark:text-slate-200">
                      {row.parent_name || '—'}
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                      <Phone className="w-3 h-3 text-lime-600 dark:text-lime-400 shrink-0" />
                      {row.parent_phone || '—'}
                    </div>
                  </div>
                </td>

                <td className="px-5 py-3 text-left">
                  <span className="text-[13px] text-slate-500 dark:text-slate-400">
                    {row.previous_school || '—'}
                  </span>
                </td>

                <td className="px-5 py-3 text-center">
                  <span
                    title={documentTitle || '—'}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                      documentCount >= 4
                        ? 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/10 dark:text-teal-400 dark:border-teal-500/20'
                        : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {documentCount}/4
                  </span>
                </td>

                <td className="px-5 py-3 text-center">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[12px] text-slate-500 dark:text-slate-400">
                    <CalendarDays className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
                    {row.enrollment_date ? String(row.enrollment_date).split('T')[0] : '—'}
                  </div>
                </td>

                <td className="px-5 py-3 text-center">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium border ${status.badge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                    {isKH ? status.kh : status.en}
                  </span>
                </td>

                <td className="px-5 py-3 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {String(row.status || '') !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => onApproveEnrollment(row)}
                        className="p-1.5 rounded-lg text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/20 transition-colors cursor-pointer"
                        title={isKH ? 'អនុម័ត' : 'Approve'}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEditEnrollment(row)}
                      className="p-1.5 rounded-lg text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/20 transition-colors cursor-pointer"
                      title={isKH ? 'កែប្រែ' : 'Edit'}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEnrollment(row)}
                      className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
                      title={isKH ? 'លុប' : 'Delete'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export { STATUS_CONFIG, DOCUMENT_LABELS };
export const EnrollmentIcon = UserPlus;
export default EnrollmentsTable;
