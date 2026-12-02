import React from 'react';
import {
  Users,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mars,
  Venus,
  FlaskConical,
  Globe,
  SearchX,
  RotateCcw,
} from 'lucide-react';
import StudentAvatar from '../../shared/StudentAvatar';
import { getStudentNames } from '../../shared/getStudentNames';
import { isFemaleGender } from '../../utils/studentHelpers';

const STATUS_CONFIG = {
  active: {
    label: 'សកម្ម',
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    dot: 'bg-emerald-500 animate-pulse',
  },
  suspended: {
    label: 'ផ្អាក',
    badge:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    dot: 'bg-amber-500',
  },
  transferred: {
    label: 'ផ្លាស់ចេញ',
    badge:
      'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/20',
    dot: 'bg-sky-500',
  },
  dropped: {
    label: 'បោះបង់',
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
    dot: 'bg-rose-500',
  },
};

const getStatus = (status) => STATUS_CONFIG[status] || STATUS_CONFIG.active;

const STREAM_CONFIG = {
  science: {
    label: 'វិទ្យាសាស្ត្រ',
    icon: FlaskConical,
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    iconColor: 'text-emerald-500 dark:text-emerald-400',
  },
  social: {
    label: 'សង្គម',
    icon: Globe,
    badge:
      'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20',
    iconColor: 'text-purple-500 dark:text-purple-400',
  },
};

const getStream = (stream) => (stream === 'social' ? STREAM_CONFIG.social : STREAM_CONFIG.science);

const StudentResults = ({
  lang,
  students,
  currentStudents,
  loading,
  viewMode,
  hasActiveFilters,
  onResetFilters,
  onEditStudent,
  onDeleteStudent,
  itemsPerPage,
  currentPage,
  totalPages,
  indexOfFirstItem,
  indexOfLastItem,
  setCurrentPage,
}) => (
  <>
    {loading ? (
      <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
          {lang === 'KH' ? 'កំពុងទាញយកទិន្នន័យពី Server...' : 'Loading students from database...'}
        </p>
      </div>
    ) : students.length === 0 ? (
      <div className="py-20 text-center flex flex-col items-center justify-center gap-4 px-4">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <SearchX className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white">
            {lang === 'KH' ? 'មិនមានទិន្នន័យសិស្សដែលត្រូវនឹងតម្រងឡើយ' : 'No Matching Students Found'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
            {lang === 'KH'
              ? 'សូមព្យាយាមផ្លាស់ប្តូរតម្រង ឬចុចប៊ូតុងសម្អាត។'
              : 'Try changing your filters or click Reset.'}
          </p>
        </div>
        {hasActiveFilters && (
          <button
            onClick={onResetFilters}
            className="mt-2 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {lang === 'KH' ? 'សម្អាតតម្រង' : 'Reset Filters'}
          </button>
        )}
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[14px] whitespace-nowrap font-khmer">
          {/* THEAD តាមស្ទាយ Students.jsx */}
          <thead className="bg-primary-400 dark:bg-slate-900/50 text-white dark:text-slate-300 text-[14px] sm:text-[15px] font-bold border-b border-slate-200 dark:border-slate-800">
            {viewMode === 'standard' ? (
              <tr>
                <th className="px-5 py-4 text-left">អត្តលេខ</th>
                <th className="px-5 py-4 text-left">ឈ្មោះសិស្ស</th>
                <th className="px-5 py-4 text-center">ភេទ</th>
                <th className="px-5 py-4 text-center">ថ្នាក់រៀន</th>
                <th className="px-5 py-4 text-center">ផ្នែកសិក្សា</th>
                <th className="px-5 py-4 text-center">ទូរស័ព្ទ</th>
                <th className="px-5 py-4 text-center">ស្ថានភាព</th>
                <th className="px-5 py-4 text-right">សកម្មភាព</th>
              </tr>
            ) : (
              <tr>
                <th className="px-2 py-3 text-center w-10">ល.រ</th>
                <th className="px-3 py-3 text-center">អត្តលេខ</th>
                <th className="px-3 py-3 text-left min-w-[140px]">ឈ្មោះជាភាសាខ្មែរ</th>
                <th className="px-3 py-3 text-left min-w-[140px]">ឈ្មោះឡាតាំង</th>
                <th className="px-2 py-3 text-center w-16">ភេទ</th>
                <th className="px-2 py-3 text-center min-w-[90px]">ថ្ងៃខែឆ្នាំកំណើត</th>
                <th className="px-3 py-3 text-left min-w-[110px]">ឈ្មោះឪពុក</th>
                <th className="px-2 py-3 text-left min-w-[90px]">មុខរបរឪពុក</th>
                <th className="px-3 py-3 text-left min-w-[110px]">ឈ្មោះម្តាយ</th>
                <th className="px-2 py-3 text-left min-w-[90px]">មុខរបរម្តាយ</th>
                <th className="px-3 py-3 text-left min-w-[130px]">ទីលំនៅបច្ចុប្បន្ន</th>
                <th className="px-2 py-3 text-left min-w-[100px]">អនុវិទ្យាល័យ/បឋមភូមិ</th>
                <th className="px-2 py-3 text-center min-w-[70px]">ថ្នាក់រៀន</th>
                <th className="px-2 py-3 text-center min-w-[90px]">ផ្នែកសិក្សា</th>
                <th className="px-2 py-3 text-center min-w-[60px]">លេខបន្ទប់</th>
                <th className="px-2 py-3 text-center min-w-[60px]">លេខតុ</th>
                <th className="px-2 py-3 text-center min-w-[120px]">លេខទូរស័ព្ទអាណាព្យាបាល</th>
                <th className="px-2 py-3 text-left min-w-[130px]">អ៊ីមែល</th>
                <th className="px-2 py-3 text-left min-w-[100px]">ផ្សេងៗ</th>
                <th className="px-2 py-3 text-center min-w-[70px]">ស្ថានភាព</th>
                <th className="px-2 py-3 text-center w-20">សកម្មភាព</th>
              </tr>
            )}
          </thead>

          <tbody
            className={`text-slate-700 dark:text-slate-300 ${
              viewMode === 'standard' ? 'divide-y divide-slate-100 dark:divide-slate-800/60' : ''
            }`}
          >
            {currentStudents.map((student, idx) => {
              const { nameKm, nameEn } = getStudentNames(student);
              const female = isFemaleGender(student.gender);
              const globalIndex = indexOfFirstItem + idx;
              const orderNum = student.order_number || globalIndex + 1;
              const formattedDob = student.dob
                ? String(student.dob).includes('T')
                  ? String(student.dob).split('T')[0]
                  : String(student.dob)
                : '';
              const status = getStatus(student.status);
              const stream = getStream(student.stream);
              const StreamIcon = stream.icon;

              // MINISTRY VIEW ROW
              if (viewMode === 'ministry') {
                return (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group even:bg-slate-50/40 dark:even:bg-slate-800/20"
                  >
                    <td className="px-2 py-2 text-center font-mono text-xs border border-slate-200 dark:border-slate-700">
                      {orderNum}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-center border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 font-semibold">
                      {student.student_code || student.code || '—'}
                    </td>
                    <td className="px-3 py-2 font-normal text-[13px] tracking-wide text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700">
                      {nameKm}
                    </td>
                    <td className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 text-slate-500">
                      {nameEn || '—'}
                    </td>
                    <td className="px-2 py-2 text-center text-xs border border-slate-200 dark:border-slate-700">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          female
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        {female ? <Venus className="w-3.5 h-3.5" /> : <Mars className="w-3.5 h-3.5" />}
                        {female ? 'ស្រី' : 'ប្រុស'}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-center font-mono text-xs border border-slate-200 dark:border-slate-700">
                      {formattedDob || '—'}
                    </td>
                    <td className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 font-normal">
                      {student.father_name || '—'}
                    </td>
                    <td className="px-2 py-2 text-xs border border-slate-200 dark:border-slate-700 text-slate-500">
                      {student.father_occupation || '—'}
                    </td>
                    <td className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 font-normal">
                      {student.mother_name || '—'}
                    </td>
                    <td className="px-2 py-2 text-xs border border-slate-200 dark:border-slate-700 text-slate-500">
                      {student.mother_occupation || '—'}
                    </td>
                    <td
                      className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 truncate max-w-[150px]"
                      title={student.current_address || ''}
                    >
                      {student.current_address || '—'}
                    </td>
                    <td
                      className="px-2 py-2 text-xs border border-slate-200 dark:border-slate-700 truncate max-w-[120px]"
                      title={student.lower_secondary_type || ''}
                    >
                      {student.lower_secondary_type || '—'}
                    </td>
                    <td className="px-2 py-2 text-center font-bold text-xs text-emerald-600 dark:text-emerald-400 border border-slate-200 dark:border-slate-700">
                      {student.classroom?.name || '—'}
                    </td>
                    <td className="px-2 py-2 text-center text-xs border border-slate-200 dark:border-slate-700">
                      <span className={`inline-flex items-center gap-1 font-medium ${stream.iconColor}`}>
                        <StreamIcon className="w-3.5 h-3.5" />
                        {stream.label}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-center font-mono text-xs border border-slate-200 dark:border-slate-700">
                      {student.room_number || '—'}
                    </td>
                    <td className="px-2 py-2 text-center font-mono text-xs border border-slate-200 dark:border-slate-700">
                      {student.desk_number || '—'}
                    </td>
                    <td className="px-2 py-2 text-center font-mono text-xs border border-slate-200 dark:border-slate-700">
                      {student.parent_phone || student.phone || '—'}
                    </td>
                    <td
                      className="px-2 py-2 text-xs border border-slate-200 dark:border-slate-700 truncate max-w-[130px] text-slate-500"
                      title={student.user?.email || student.email || ''}
                    >
                      {student.user?.email || student.email || '—'}
                    </td>
                    <td
                      className="px-2 py-2 text-xs border border-slate-200 dark:border-slate-700 truncate max-w-[100px]"
                      title={student.remarks || ''}
                    >
                      {student.remarks || '—'}
                    </td>
                    <td className="px-2 py-2 text-center text-xs border border-slate-200 dark:border-slate-700">
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold border ${status.badge}`}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-center border border-slate-200 dark:border-slate-700">
                      <div className="flex items-center justify-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => onEditStudent(student)}
                          className="p-1.5 rounded-lg text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/20 transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteStudent(student)}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }

              // STANDARD VIEW ROW
              return (
                <tr
                  key={student.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                >
                  <td className="px-5 py-3 font-mono text-[13px] font-semibold text-blue-600 dark:text-blue-400 text-left">
                    {student.student_code || student.code || '—'}
                  </td>
                  <td className="px-5 py-3 text-left">
                    <div className="flex items-center gap-2.5">
                      <StudentAvatar student={student} nameKm={nameKm} size="sm" />
                      <div className="min-w-0">
                        <div className="font-bold text-slate-800 dark:text-white">
                          {nameKm}
                        </div>
                        {nameEn && (
                          <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                            {nameEn}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[12px] font-medium border ${
                        female
                          ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                          : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                      }`}
                    >
                      {female ? 'ស្រី' : 'ប្រុស'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-center">
                    {student.classroom?.name ? (
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {student.classroom.name}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[12px]">មិនទាន់ចាត់ថ្នាក់</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium border ${stream.badge}`}
                    >
                      <StreamIcon className="w-3.5 h-3.5" />
                      {stream.label}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5 font-mono text-[13px] text-slate-500">
                      <Phone className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400 shrink-0" />
                      {student.parent_phone || student.phone || '—'}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium border ${status.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                      {status.label}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => onEditStudent(student)}
                        className="p-1.5 rounded-lg text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/20 transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteStudent(student)}
                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
                        title="Delete"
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
    )}

    {/* Pagination Controls */}
    {!loading && students.length > 0 && itemsPerPage !== Infinity && (
      <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/30">
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
          <Users className="w-4 h-4 text-blue-500 dark:text-blue-400" />
          <span>
            បង្ហាញ <span className="font-bold text-blue-600 dark:text-blue-400">{indexOfFirstItem + 1}</span> ដល់{' '}
            <span className="font-bold text-blue-600 dark:text-blue-400">
              {Math.min(indexOfLastItem, students.length)}
            </span>{' '}
            នៃ <span className="font-bold text-slate-800 dark:text-slate-200">{students.length}</span> នាក់
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-blue-500 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
            .map((page, index, array) => {
              const prevPage = array[index - 1];
              const showEllipsis = prevPage && page - prevPage > 1;

              return (
                <React.Fragment key={page}>
                  {showEllipsis && <span className="px-2 text-slate-400 font-bold">...</span>}
                  <button
                    onClick={() => setCurrentPage(page)}
                    className={`min-w-[34px] h-9 rounded-lg text-sm font-bold transition-all ${
                      currentPage === page
                        ? 'bg-blue-600 text-white shadow-sm border border-blue-600'
                        : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    {page}
                  </button>
                </React.Fragment>
              );
            })}

          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-blue-500 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    )}
  </>
);

export default StudentResults;