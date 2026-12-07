// Timetables/components/ui/TimetableHeader.jsx
import React, { useState, useMemo, useEffect } from 'react';
import { CalendarDays, Plus, Download, FileText } from 'lucide-react';
import { extractUniqueValues, filterTeachersList } from '../../utils/teacherFilterUtils';
import TimetableSummaryCards from './TimetableSummaryCards';
import TimetableFilterBar from './TimetableFilterBar';

const TimetableHeader = ({
  teachers = [],
  selectedTeacher,
  setSelectedTeacher,
  loadingTeachers,
  schedule = [],
  selectedDay = 'all',
  setSelectedDay,
  selectedRoom = 'all',
  setSelectedRoom,
  summary = { totalSlots: 0, activeDays: 0, subjectCount: 0, roomCount: 0 },
  onAddTimetable,
  onExport,
  onExportPdf,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedGender, setSelectedGender] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedShift, setSelectedShift] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const [localDay, setLocalDay] = useState('all');
  const [localRoom, setLocalRoom] = useState('all');

  const activeDay = setSelectedDay ? selectedDay : localDay;
  const handleDayChange = (val) => {
    if (setSelectedDay) setSelectedDay(val);
    else setLocalDay(val);
  };

  const activeRoom = setSelectedRoom ? selectedRoom : localRoom;
  const handleRoomChange = (val) => {
    if (setSelectedRoom) setSelectedRoom(val);
    else setLocalRoom(val);
  };

  useEffect(() => {
    handleDayChange('all');
    handleRoomChange('all');
  }, [selectedTeacher]);

  const subjects = useMemo(
    () =>
      extractUniqueValues(teachers, [
        (t) => t.subject,
        (t) => t.department,
        (t) => t.subject_name,
      ]),
    [teachers]
  );

  const levels = useMemo(
    () =>
      extractUniqueValues(teachers, [
        (t) => t.level,
        (t) => t.grade_level,
        (t) => t.role,
      ]),
    [teachers]
  );

  const shifts = useMemo(
    () =>
      extractUniqueValues(teachers, [
        (t) => t.shift,
        (t) => t.session,
        (t) => t.time_shift,
      ]),
    [teachers]
  );

  const statuses = useMemo(
    () => extractUniqueValues(teachers, [(t) => t.status]),
    [teachers]
  );

  const rooms = useMemo(
    () =>
      extractUniqueValues(schedule, [
        (s) => s.room,
        (s) => s.room_name,
        (s) => s.classroom,
      ]),
    [schedule]
  );

  const hasGenderData = useMemo(
    () => teachers.some((t) => t.gender !== undefined || t.sex !== undefined),
    [teachers]
  );

  const filteredTeachers = useMemo(
    () =>
      filterTeachersList(teachers, {
        searchQuery,
        selectedSubject,
        selectedGender,
        selectedLevel,
        selectedShift,
        selectedStatus,
      }),
    [
      teachers,
      searchQuery,
      selectedSubject,
      selectedGender,
      selectedLevel,
      selectedShift,
      selectedStatus,
    ]
  );

  const isFiltered =
    searchQuery.trim() !== '' ||
    selectedSubject !== 'all' ||
    selectedGender !== 'all' ||
    selectedLevel !== 'all' ||
    selectedShift !== 'all' ||
    selectedStatus !== 'all' ||
    activeDay !== 'all' ||
    activeRoom !== 'all';

  const handleReset = () => {
    setSearchQuery('');
    setSelectedSubject('all');
    setSelectedGender('all');
    setSelectedLevel('all');
    setSelectedShift('all');
    setSelectedStatus('all');
    handleDayChange('all');
    handleRoomChange('all');
  };

  const handleExportCsv = () => {
    if (typeof onExport === 'function') {
      onExport(filteredTeachers);
      return;
    }

    const rows = filteredTeachers.length > 0 ? filteredTeachers : teachers;
    if (!rows.length) return;

    const headers = ['ID', 'Code', 'Name', 'Subject', 'Level', 'Shift', 'Status'];
    const csvLines = [
      headers.join(','),
      ...rows.map((t) =>
        [
          t.id ?? '',
          t.teacher_code ?? t.code ?? '',
          t.full_name_km ?? t.name ?? '',
          t.subject ?? t.department ?? t.subject_name ?? '',
          t.level ?? t.grade_level ?? t.role ?? '',
          t.shift ?? t.session ?? t.time_shift ?? '',
          t.status ?? '',
        ]
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];

    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'teacher-timetables.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    if (typeof onExportPdf === 'function') {
      onExportPdf(filteredTeachers);
      return;
    }
    window.print();
  };

  return (
    <div className="flex flex-col gap-4">
      {/* ចំណងជើង + ប៊ូតុងសកម្មភាព */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="p-2.5 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/25 shrink-0">
            <CalendarDays className="w-5 h-5 text-white" strokeWidth={2} />
          </span>
          <div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white leading-tight">
              កាលវិភាគគ្រូបង្រៀន
            </h1>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
              កាលវិភាគបង្រៀនប្រចាំសប្តាហ៍របស់លោកគ្រូ-អ្នកគ្រូម្នាក់ៗ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto print:hidden">
          {onAddTimetable && (
            <button
              type="button"
              onClick={onAddTimetable}
              className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm shadow-emerald-600/20 transition-all active:scale-95 shrink-0"
            >
              <Plus className="w-4 h-4 text-white" strokeWidth={2.4} />
              <span>បន្ថែមកាលវិភាគ</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportCsv}
            className="h-9 px-3 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all active:scale-95 shrink-0"
          >
            <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            className="h-9 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm shadow-rose-600/20 transition-all active:scale-95 shrink-0"
          >
            <FileText className="w-4 h-4 text-white" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* កាតសង្ខេប */}
      <TimetableSummaryCards summary={summary} />

      {/* របារ Filter */}
      <TimetableFilterBar
        loadingTeachers={loadingTeachers}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedSubject={selectedSubject}
        setSelectedSubject={setSelectedSubject}
        subjects={subjects}
        selectedLevel={selectedLevel}
        setSelectedLevel={setSelectedLevel}
        levels={levels}
        selectedGender={selectedGender}
        setSelectedGender={setSelectedGender}
        hasGenderData={hasGenderData}
        selectedShift={selectedShift}
        setSelectedShift={setSelectedShift}
        shifts={shifts}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        statuses={statuses}
        activeDay={activeDay}
        onDayChange={handleDayChange}
        activeRoom={activeRoom}
        onRoomChange={handleRoomChange}
        rooms={rooms}
        selectedTeacher={selectedTeacher}
        setSelectedTeacher={setSelectedTeacher}
        filteredTeachers={filteredTeachers}
        isFiltered={isFiltered}
        onReset={handleReset}
      />
    </div>
  );
};

export default TimetableHeader;