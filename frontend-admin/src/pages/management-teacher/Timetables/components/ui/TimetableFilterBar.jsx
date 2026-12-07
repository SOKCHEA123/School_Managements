// Timetables/components/ui/TimetableFilterBar.jsx
import React from 'react';
import {
  Search,
  BookOpen,
  GraduationCap,
  Users,
  SunMedium,
  Activity,
  Calendar,
  DoorOpen,
  User,
  ChevronDown,
  RotateCcw,
  X,
} from 'lucide-react';
import { DAYS } from '../../utils/timetableConstants';

const SelectBox = ({
  value,
  onChange,
  disabled = false,
  Icon,
  iconClass = 'text-slate-400',
  selectClass = '',
  children,
}) => (
  <div className="relative min-w-[130px] sm:w-[150px]">
    <Icon
      className={`w-4 h-4 ${iconClass} absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none`}
    />
    <select
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`w-full h-10 pl-9 pr-8 rounded-xl text-sm focus:outline-none focus:ring-2 transition cursor-pointer appearance-none truncate disabled:opacity-60 ${selectClass}`}
    >
      {children}
    </select>
    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
  </div>
);

const TimetableFilterBar = ({
  loadingTeachers,
  searchQuery,
  setSearchQuery,
  selectedSubject,
  setSelectedSubject,
  subjects = [],
  selectedLevel,
  setSelectedLevel,
  levels = [],
  selectedGender,
  setSelectedGender,
  hasGenderData = false,
  selectedShift,
  setSelectedShift,
  shifts = [],
  selectedStatus,
  setSelectedStatus,
  statuses = [],
  activeDay,
  onDayChange,
  activeRoom,
  onRoomChange,
  rooms = [],
  selectedTeacher,
  setSelectedTeacher,
  filteredTeachers = [],
  isFiltered,
  onReset,
}) => {
  const defaultSelectClass =
    'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium text-slate-700 dark:text-slate-200 focus:border-blue-500 focus:ring-blue-500/15';

  return (
    <div className="bg-white dark:bg-[#1e293b] p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        {/* Search */}
        <div className="relative flex-1 min-w-[165px] sm:max-w-[195px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ស្វែងរកឈ្មោះ ឬកូដ..."
            disabled={loadingTeachers}
            className="w-full h-10 pl-9 pr-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="លុបពាក្យស្វែងរក"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter មុខវិជ្ជា */}
        {subjects.length > 0 && (
          <SelectBox
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            disabled={loadingTeachers}
            Icon={BookOpen}
            iconClass="text-indigo-500"
            selectClass={defaultSelectClass}
          >
            <option value="all">គ្រប់មុខវិជ្ជា</option>
            {subjects.map((sub, i) => (
              <option key={i} value={sub}>
                {sub}
              </option>
            ))}
          </SelectBox>
        )}

        {/* Filter កម្រិត */}
        {levels.length > 0 && (
          <SelectBox
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            disabled={loadingTeachers}
            Icon={GraduationCap}
            iconClass="text-purple-500"
            selectClass={defaultSelectClass}
          >
            <option value="all">គ្រប់កម្រិត</option>
            {levels.map((lvl, i) => (
              <option key={i} value={lvl}>
                {lvl}
              </option>
            ))}
          </SelectBox>
        )}

        {/* Filter ភេទ */}
        {hasGenderData && (
          <SelectBox
            value={selectedGender}
            onChange={(e) => setSelectedGender(e.target.value)}
            disabled={loadingTeachers}
            Icon={Users}
            iconClass="text-teal-600"
            selectClass={defaultSelectClass}
          >
            <option value="all">គ្រប់ភេទ</option>
            <option value="male">លោកគ្រូ (ប្រុស)</option>
            <option value="female">អ្នកគ្រូ (ស្រី)</option>
          </SelectBox>
        )}

        {/* Filter វេនបង្រៀន */}
        {shifts.length > 0 && (
          <SelectBox
            value={selectedShift}
            onChange={(e) => setSelectedShift(e.target.value)}
            disabled={loadingTeachers}
            Icon={SunMedium}
            iconClass="text-amber-500"
            selectClass={defaultSelectClass}
          >
            <option value="all">គ្រប់វេន</option>
            {shifts.map((sh, i) => (
              <option key={i} value={sh}>
                {sh}
              </option>
            ))}
          </SelectBox>
        )}

        {/* Filter ស្ថានភាព */}
        {statuses.length > 0 && (
          <SelectBox
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            disabled={loadingTeachers}
            Icon={Activity}
            iconClass="text-emerald-600"
            selectClass={defaultSelectClass}
          >
            <option value="all">គ្រប់ស្ថានភាព</option>
            {statuses.map((st, i) => (
              <option key={i} value={st}>
                {st}
              </option>
            ))}
          </SelectBox>
        )}

        {/* Filter ថ្ងៃបង្រៀន */}
        <SelectBox
          value={activeDay}
          onChange={(e) => onDayChange(e.target.value)}
          Icon={Calendar}
          iconClass="text-rose-500"
          selectClass={defaultSelectClass}
        >
          <option value="all">គ្រប់ថ្ងៃ</option>
          {DAYS.map((d) => (
            <option key={d.key} value={d.key}>
              {d.label}
            </option>
          ))}
        </SelectBox>

        {/* Filter បន្ទប់រៀន */}
        {rooms.length > 0 && (
          <SelectBox
            value={activeRoom}
            onChange={(e) => onRoomChange(e.target.value)}
            Icon={DoorOpen}
            iconClass="text-cyan-600"
            selectClass={defaultSelectClass}
          >
            <option value="all">គ្រប់បន្ទប់</option>
            {rooms.map((rm, i) => (
              <option key={i} value={rm}>
                {rm}
              </option>
            ))}
          </SelectBox>
        )}

        {/* ជ្រើសរើសគ្រូ */}
        <div className="relative flex-1 min-w-[175px] sm:max-w-[215px]">
          <User className="w-4 h-4 text-blue-600 dark:text-blue-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={selectedTeacher}
            onChange={(e) => setSelectedTeacher(e.target.value)}
            disabled={loadingTeachers || filteredTeachers.length === 0}
            className="w-full h-10 pl-9 pr-8 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-xl text-sm font-semibold text-blue-900 dark:text-blue-100 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition cursor-pointer appearance-none disabled:opacity-60 truncate"
          >
            {loadingTeachers && <option value="">កំពុងទាញយក...</option>}
            {!loadingTeachers && filteredTeachers.length === 0 && (
              <option value="">រកមិនឃើញគ្រូ</option>
            )}
            {!loadingTeachers &&
              filteredTeachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name_km || t.name || 'គ្មានឈ្មោះ'}
                </option>
              ))}
          </select>
          <ChevronDown className="w-4 h-4 text-blue-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* ចំនួនសរុប + ប៊ូតុងសម្អាត */}
        <div className="flex items-center gap-2 ml-auto pl-1">
          {!loadingTeachers && (
            <span className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
              <span>សរុប៖</span>
              <strong className="text-blue-600 dark:text-blue-400 font-bold">
                {filteredTeachers.length}
              </strong>
              <span>នាក់</span>
            </span>
          )}

          {isFiltered && (
            <button
              type="button"
              onClick={onReset}
              className="h-8 px-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-xs font-semibold inline-flex items-center gap-1 transition active:scale-95 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>សម្អាត</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimetableFilterBar;