// Timetables/components/ui/DayScheduleCard.jsx
import React from 'react';
import { Clock, School, BookOpen } from 'lucide-react';

const DayScheduleCard = ({ dayLabel, daySlots }) => {
  return (
    <div className="bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Day Header */}
      <div className="px-4 py-3 bg-primary-400 dark:bg-slate-900/50 border-b border-blue-500 dark:border-slate-800 flex items-center justify-between">
        <span className="font-bold text-sm text-white dark:text-slate-200">{dayLabel}</span>
        <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/20 dark:bg-slate-700 text-white dark:text-slate-300 font-semibold">
          {daySlots.length} ម៉ោង
        </span>
      </div>

      {/* Slots */}
      <div className="p-4 space-y-3">
        {daySlots.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center justify-center gap-2">
            <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-blue-400" strokeWidth={1.7} />
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">គ្មានម៉ោងបង្រៀន</span>
          </div>
        ) : (
          daySlots.map((slot, sIdx) => (
            <div
              key={sIdx}
              className="group relative p-3 pl-4 rounded-xl bg-white dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/30 dark:hover:bg-blue-500/5 hover:shadow-sm transition-all space-y-2 overflow-hidden"
            >
              <span className="absolute inset-y-0 left-0 w-1 bg-blue-400 opacity-70 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-sm text-slate-800 dark:text-white leading-tight">
                  {slot.subject || slot.subject_name}
                </span>
                <span className="shrink-0 px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20">
                  {slot.class || slot.class_name}
                </span>
              </div>
              
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  <span className="font-mono">
                    {slot.time ||
                      (slot.start_time && slot.end_time
                        ? `${slot.start_time} - ${slot.end_time}`
                        : '')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <School className="w-3.5 h-3.5 text-blue-400" />
                  <span>បន្ទប់ {slot.room || slot.room_number}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DayScheduleCard;