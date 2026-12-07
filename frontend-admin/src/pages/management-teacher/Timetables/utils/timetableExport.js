// Timetables/utils/timetableExport.js
import { DAYS, DAY_MAP } from './timetableConstants';

const normalizeDayKey = (rawDay) => {
  if (!rawDay) return '';
  const lower = String(rawDay).toLowerCase().trim();
  return DAY_MAP[lower] || DAY_MAP[rawDay] || rawDay;
};

const getDayLabel = (dayKey) => {
  const found = DAYS.find((d) => d.key === dayKey);
  return found ? found.label : dayKey;
};

const formatSlotTime = (slot) => {
  if (slot.start_time && slot.end_time) {
    return `${slot.start_time} - ${slot.end_time}`;
  }
  return slot.time || slot.period || '';
};

const formatSlotSubject = (slot) =>
  slot.subject_name || slot.subject || slot.subject_title || '';

const formatSlotClass = (slot) =>
  slot.class_name || slot.class || slot.grade || '';

const formatSlotRoom = (slot) =>
  slot.room || slot.room_name || '';

/**
 * Export កាលវិភាគគ្រូជា file CSV (បើកបានជាមួយ Excel ដោយមិនខូចអក្សរខ្មែរ)
 */
export function exportTimetableToCsv({
  teacher,
  schedule = [],
  filename = 'teacher-timetable.csv',
}) {
  const teacherName = teacher?.full_name_km || teacher?.name || 'គ្រូបង្រៀន';
  const teacherCode = teacher?.teacher_code || teacher?.code || '';
  const teacherSubject = teacher?.subject || teacher?.department || '';

  const rows = [
    ['គ្រូបង្រៀន', teacherName, 'កូដ', teacherCode, 'ជំនាញ', teacherSubject],
    [],
    ['ថ្ងៃ', 'ម៉ោងទី', 'ពេលវេលា', 'មុខវិជ្ជា', 'ថ្នាក់', 'បន្ទប់'],
  ];

  const sortedSchedule = [...schedule].sort((a, b) => {
    const dayA = normalizeDayKey(a.day ?? a.day_of_week);
    const dayB = normalizeDayKey(b.day ?? b.day_of_week);
    const idxA = DAYS.findIndex((d) => d.key === dayA);
    const idxB = DAYS.findIndex((d) => d.key === dayB);
    if (idxA !== idxB) return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    return String(a.start_time || '').localeCompare(String(b.start_time || ''));
  });

  for (const slot of sortedSchedule) {
    const dayKey = normalizeDayKey(slot.day ?? slot.day_of_week);
    rows.push([
      getDayLabel(dayKey),
      slot.period || '',
      formatSlotTime(slot),
      formatSlotSubject(slot),
      formatSlotClass(slot),
      formatSlotRoom(slot),
    ]);
  }

  const csvContent = rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = `${teacherName.replace(/\s+/g, '_')}_timetable.csv`;

  link.href = url;
  link.setAttribute('download', filename || safeName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * បើកបង្អួច PDF / Print ដែលរៀបចំតារាងកាលវិភាគស្អាត និងគាំទ្រអក្សរខ្មែរពេញលេញ
 */
export function exportTimetableToPdf({ teacher, schedule = [] }) {
  const teacherName = teacher?.full_name_km || teacher?.name || 'គ្រូបង្រៀន';
  const teacherCode = teacher?.teacher_code || teacher?.code || '-';
  const teacherSubject = teacher?.subject || teacher?.department || '-';

  const sectionsHtml = DAYS.map((day) => {
    const daySlots = schedule.filter((s) => {
      const normDay = normalizeDayKey(s.day ?? s.day_of_week);
      return normDay === day.key;
    });

    if (!daySlots.length) {
      return `
        <div class="day-card">
          <div class="day-title">${day.label}</div>
          <div class="empty">គ្មានម៉ោងបង្រៀន</div>
        </div>
      `;
    }

    const itemsHtml = daySlots
      .map(
        (slot) => `
          <div class="slot-item">
            <div class="slot-time">${formatSlotTime(slot) || slot.period || ''}</div>
            <div class="slot-subject">${formatSlotSubject(slot)}</div>
            <div class="slot-meta">
              ${formatSlotClass(slot) ? `<span>ថ្នាក់៖ ${formatSlotClass(slot)}</span>` : ''}
              ${formatSlotRoom(slot) ? `<span>បន្ទប់៖ ${formatSlotRoom(slot)}</span>` : ''}
            </div>
          </div>
        `
      )
      .join('');

    return `
      <div class="day-card">
        <div class="day-title">${day.label}</div>
        <div class="slots">${itemsHtml}</div>
      </div>
    `;
  }).join('');

  const printWindow = window.open('', '_blank', 'width=960,height=720');
  if (!printWindow) {
    window.print();
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="km">
      <head>
        <meta charset="UTF-8" />
        <title>កាលវិភាគ - ${teacherName}</title>
        <style>
          @page { size: A4 landscape; margin: 12mm; }
          * { box-sizing: border-box; }
          body {
            font-family: "Khmer OS Battambang", "Noto Sans Khmer", Arial, sans-serif;
            color: #0f172a;
            margin: 0;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 10px;
            margin-bottom: 14px;
          }
          .title { font-size: 20px; font-weight: 700; margin: 0 0 4px; }
          .sub { font-size: 13px; color: #475569; margin: 0; }
          .meta { text-align: right; font-size: 13px; line-height: 1.6; }
          .grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 10px;
          }
          .day-card {
            border: 1px solid #cbd5e1;
            border-radius: 10px;
            padding: 10px;
            break-inside: avoid;
          }
          .day-title {
            font-weight: 700;
            font-size: 14px;
            color: #1d4ed8;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 5px;
            margin-bottom: 8px;
          }
          .empty { font-size: 12px; color: #94a3b8; font-style: italic; }
          .slots { display: flex; flex-direction: column; gap: 6px; }
          .slot-item {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 7px;
            padding: 6px 8px;
          }
          .slot-time { font-size: 11px; font-weight: 700; color: #0f766e; }
          .slot-subject { font-size: 13px; font-weight: 700; margin-top: 2px; }
          .slot-meta { font-size: 11px; color: #475569; display: flex; gap: 10px; margin-top: 2px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="title">កាលវិភាគបង្រៀនប្រចាំសប្តាហ៍</h1>
            <p class="sub">លោកគ្រូ / អ្នកគ្រូ៖ <strong>${teacherName}</strong></p>
          </div>
          <div class="meta">
            <div>កូដគ្រូ៖ <strong>${teacherCode}</strong></div>
            <div>មុខវិជ្ជា / ជំនាញ៖ <strong>${teacherSubject}</strong></div>
          </div>
        </div>
        <div class="grid">${sectionsHtml}</div>
        <script>
          window.onload = function () {
            window.print();
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}