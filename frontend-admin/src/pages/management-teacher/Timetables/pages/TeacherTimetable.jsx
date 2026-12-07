// Timetables/pages/TeacherTimetable.jsx
import React, { useState, useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import { useTeacherTimetable } from '../utils/useTeacherTimetable';
import { DAYS, DAY_MAP } from '../utils/timetableConstants';
import { exportTimetableToCsv, exportTimetableToPdf } from '../utils/timetableExport';
import TimetableHeader from '../components/ui/TimetableHeader';
import DayScheduleCard from '../components/ui/DayScheduleCard';
import InsertTimetableModal from '../modals/InsertTimetableModal';
import DeleteConfirmModal from '../modals/DeleteConfirmModal';

const TeacherTimetable = () => {
  const {
    teachers,
    classrooms,
    subjects,
    loadingOptions,
    optionsError,
    selectedTeacher,
    setSelectedTeacher,
    loadingTeachers,
    schedule,
    loadingSchedule,
    addScheduleSlot,
    deleteScheduleSlot,
    refreshSchedule,
  } = useTeacherTimetable();

  // State សម្រាប់ Insert Modal
  const [isInsertOpen, setIsInsertOpen] = useState(false);
  const [defaultDay, setDefaultDay] = useState('monday');
  const [submittingTime, setSubmittingTime] = useState(false);

  // State សម្រាប់ Delete Modal
  const [slotToDelete, setSlotToDelete] = useState(null);
  const [deletingTime, setDeletingTime] = useState(false);

  // រកព័ត៌មានគ្រូដែលកំពុងជ្រើសរើស
  const currentTeacher = useMemo(
    () => teachers.find((t) => String(t.id) === String(selectedTeacher)) || null,
    [teachers, selectedTeacher]
  );

  const scheduleSummary = useMemo(() => {
    const scheduledDays = new Set();
    const subjects = new Set();
    const rooms = new Set();

    schedule.forEach((slot) => {
      const rawDay = slot.day ?? slot.day_of_week;
      const normalizedDay =
        DAY_MAP[rawDay?.toString().toLowerCase()] || DAY_MAP[rawDay] || rawDay;

      if (DAYS.some((day) => day.key === normalizedDay)) {
        scheduledDays.add(normalizedDay);
      }

      const subject = slot.subject_name || slot.subject;
      const room = slot.room_name || slot.room;
      if (subject) subjects.add(String(subject));
      if (room) rooms.add(String(room));
    });

    return {
      totalSlots: schedule.length,
      activeDays: scheduledDays.size,
      subjectCount: subjects.size,
      roomCount: rooms.size,
    };
  }, [schedule]);

  // បើក Modal បន្ថែមម៉ោង
  const handleOpenInsert = (dayKey = 'monday') => {
    setDefaultDay(dayKey || 'monday');
    setIsInsertOpen(true);
  };

  // បញ្ចូលម៉ោងថ្មី (Insert)
  const handleInsertTimetable = async (payload) => {
    try {
      setSubmittingTime(true);
      await addScheduleSlot(payload);
      await refreshSchedule();
      setIsInsertOpen(false);
    } catch (err) {
      console.error('Failed to insert timetable:', err);
      throw err;
    } finally {
      setSubmittingTime(false);
    }
  };

  // បញ្ជាក់ការលុបម៉ោង (Delete)
  const handleConfirmDelete = async () => {
    if (!slotToDelete) return;

    try {
      setDeletingTime(true);
      const slotId = slotToDelete.id ?? slotToDelete._id;
      await deleteScheduleSlot(slotId);
      await refreshSchedule();
      setSlotToDelete(null);
    } catch (err) {
      console.error('Failed to delete timetable slot:', err);
    } finally {
      setDeletingTime(false);
    }
  };

  const deleteItemLabel = slotToDelete
    ? [
        slotToDelete.subject_name || slotToDelete.subject || 'ម៉ោងបង្រៀន',
        slotToDelete.start_time && slotToDelete.end_time
          ? `(${slotToDelete.start_time} - ${slotToDelete.end_time})`
          : '',
        slotToDelete.class_name || slotToDelete.class
          ? `- ${slotToDelete.class_name || slotToDelete.class}`
          : '',
      ]
        .filter(Boolean)
        .join(' ')
    : '';

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200 p-4 md:p-0">
      {/* Header Component */}
      <TimetableHeader
        teachers={teachers}
        selectedTeacher={selectedTeacher}
        setSelectedTeacher={setSelectedTeacher}
        loadingTeachers={loadingTeachers}
        summary={scheduleSummary}
        onAddTimetable={() => handleOpenInsert('monday')}
        onExport={() =>
          exportTimetableToCsv({
            teacher: currentTeacher,
            schedule,
          })
        }
        onExportPdf={() =>
          exportTimetableToPdf({
            teacher: currentTeacher,
            schedule,
          })
        }
      />

      {/* Timetable Grid */}
      <div className="relative">
        {loadingSchedule ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <p className="text-sm text-slate-500">កំពុងទាញយកកាលវិភាគ...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {DAYS.map((day) => {
              const daySlots = schedule.filter((s) => {
                const rawDay = s.day ?? s.day_of_week;
                const normDay =
                  DAY_MAP[rawDay?.toString().toLowerCase()] || DAY_MAP[rawDay] || rawDay;
                return normDay === day.key;
              });

              return (
                <DayScheduleCard
                  key={day.key}
                  dayKey={day.key}
                  dayLabel={day.label}
                  daySlots={daySlots}
                  onAddSlot={() => handleOpenInsert(day.key)}
                  onDeleteSlot={(slot) => setSlotToDelete(slot)}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Modal បញ្ចូលម៉ោងថ្មី */}
      <InsertTimetableModal
        isOpen={isInsertOpen}
        onClose={() => setIsInsertOpen(false)}
        onSubmit={handleInsertTimetable}
        teachers={teachers}
        classrooms={classrooms}
        subjects={subjects}
        loadingOptions={loadingOptions}
        optionsError={optionsError}
        teacherId={selectedTeacher}
        defaultDay={defaultDay}
        submitting={submittingTime}
      />

      {/* Modal បញ្ជាក់ការលុបម៉ោង */}
      <DeleteConfirmModal
        isOpen={Boolean(slotToDelete)}
        onClose={() => setSlotToDelete(null)}
        onConfirm={handleConfirmDelete}
        itemInfo={deleteItemLabel}
        deleting={deletingTime}
      />
    </div>
  );
};

export default TeacherTimetable;