import React from 'react';
import {
  SearchX,
  RotateCcw,
  Phone,
  MapPin,
  GraduationCap,
  School,
  Edit,
  Trash2,
} from 'lucide-react';

const RELATIONSHIP_CONFIG = {
  father: {
    kh: 'ឪពុក',
    en: 'Father',
    badge: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
  },
  mother: {
    kh: 'ម្តាយ',
    en: 'Mother',
    badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
  },
  guardian: {
    kh: 'អ្នកអភិបាល',
    en: 'Guardian',
    badge: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20',
  },
  other: {
    kh: 'ផ្សេងៗ',
    en: 'Other',
    badge: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
};

const STATUS_CONFIG = {
  active: {
    kh: 'សកម្ម',
    en: 'Active',
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    dot: 'bg-emerald-500 animate-pulse',
  },
  inactive: {
    kh: 'អសកម្ម',
    en: 'Inactive',
    badge:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
    dot: 'bg-slate-400',
  },
};

const getRelationship = (value) => RELATIONSHIP_CONFIG[String(value || '').toLowerCase()] || RELATIONSHIP_CONFIG.guardian;
const getStatus = (value) => STATUS_CONFIG[String(value || '').toLowerCase()] || STATUS_CONFIG.active;

const getInitials = (name = '') => {
  const trimmed = String(name).trim();
  if (!trimmed) return 'P';
  return trimmed.slice(0, 2);
};

const ParentsTable = ({
  lang = 'KH',
  parents = [],
  loading = false,
  hasActiveFilters = false,
  onResetFilters,
  onEditParent,
  onDeleteParent,
}) => {
  const isKH = lang === 'KH';

  if (loading) {
    return (
      <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
          {isKH ? 'កំពុងទាញយកទិន្នន័យអាណាព្យាបាលពី Server...' : 'Loading parents from database...'}
        </p>
      </div>
    );
  }

  if (parents.length === 0) {
    return (
      <div className="py-20 text-center flex flex-col items-center justify-center gap-4 px-4">
        <div className="w-16 h-16 rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
          <SearchX className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white">
            {isKH ? 'មិនមានទិន្នន័យអាណាព្យាបាលត្រូវនឹងតម្រងឡើយ' : 'No Matching Parents Found'}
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
            className="mt-2 flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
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
            <th className="px-5 py-4 text-left">{isKH ? 'ឈ្មោះអាណាព្យាបាល' : 'Parent Name'}</th>
            <th className="px-5 py-4 text-center">{isKH ? 'តួនាទី' : 'Relationship'}</th>
            <th className="px-5 py-4 text-center">{isKH ? 'លេខទូរស័ព្ទ' : 'Phone'}</th>
            <th className="px-5 py-4 text-center">{isKH ? 'មុខរបរ' : 'Occupation'}</th>
            <th className="px-5 py-4 text-left">{isKH ? 'សិស្សដែលក្នុងបន្ទុក' : 'Student'}</th>
            <th className="px-5 py-4 text-center">{isKH ? 'ថ្នាក់រៀន' : 'Classroom'}</th>
            <th className="px-5 py-4 text-left">{isKH ? 'អាសយដ្ឋាន' : 'Address'}</th>
            <th className="px-5 py-4 text-center">{isKH ? 'ស្ថានភាព' : 'Status'}</th>
            <th className="px-5 py-4 text-right">{isKH ? 'សកម្មភាព' : 'Actions'}</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
          {parents.map((parent) => {
            const relationship = getRelationship(parent.relationship);
            const status = getStatus(parent.status);

            return (
              <tr
                key={parent.id}
                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
              >
                <td className="px-5 py-3 text-left">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500/15 to-indigo-500/20 border border-violet-500/25 text-violet-600 dark:text-violet-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                      {getInitials(parent.name_km || parent.name_en)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-800 dark:text-white">
                        {parent.name_km || '—'}
                      </div>
                      {parent.name_en && (
                        <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                          {parent.name_en}
                        </div>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-5 py-3 text-center">
                  <span
                    className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border ${relationship.badge}`}
                  >
                    {isKH ? relationship.kh : relationship.en}
                  </span>
                </td>

                <td className="px-5 py-3 text-center">
                  <div className="flex items-center justify-center gap-1.5 font-mono text-[13px] text-slate-500 dark:text-slate-400">
                    <Phone className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400 shrink-0" />
                    {parent.phone || '—'}
                  </div>
                </td>

                <td className="px-5 py-3 text-center">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 text-[12px] font-medium">
                    {parent.occupation || '—'}
                  </span>
                </td>

                <td className="px-5 py-3 text-left">
                  {parent.student_name ? (
                    <div className="flex items-center gap-1.5 font-semibold text-[13px] text-slate-900 dark:text-white">
                      <GraduationCap className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{parent.student_name}</span>
                      {parent.student_code && (
                        <span className="font-mono text-[11px] font-medium text-blue-600 dark:text-blue-400">
                          ({parent.student_code})
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-400 text-[12px]">
                      {isKH ? 'មិនទាន់ភ្ជាប់សិស្ស' : 'Not linked'}
                    </span>
                  )}
                </td>

                <td className="px-5 py-3 text-center">
                  {parent.classroom ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-md text-[12px] border border-emerald-100 dark:border-emerald-500/20">
                      <School className="w-3.5 h-3.5" />
                      {parent.classroom}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[12px]">—</span>
                  )}
                </td>

                <td className="px-5 py-3 text-left">
                  <div className="inline-flex items-center gap-1.5 text-[13px] text-slate-500 dark:text-slate-400 max-w-[220px] truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{parent.address || '—'}</span>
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
                  <div className="flex items-center justify-end gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => onEditParent(parent)}
                      className="p-1.5 rounded-lg text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/20 transition-colors cursor-pointer"
                      title={isKH ? 'កែប្រែ' : 'Edit'}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteParent(parent)}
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

export { RELATIONSHIP_CONFIG, STATUS_CONFIG };
export default ParentsTable;
