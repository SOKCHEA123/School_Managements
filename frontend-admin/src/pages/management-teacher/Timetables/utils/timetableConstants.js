// src/pages/management-teacher/Timetables/utils/timetableConstants.js

export const DAYS = [
  { key: 'monday', label: 'ច័ន្ទ (Mon)' },
  { key: 'tuesday', label: 'អង្គារ (Tue)' },
  { key: 'wednesday', label: 'ពុធ (Wed)' },
  { key: 'thursday', label: 'ព្រហស្បតិ៍ (Thu)' },
  { key: 'friday', label: 'សុក្រ (Fri)' },
  { key: 'saturday', label: 'សៅរ៍ (Sat)' },
];

export const DAY_MAP = {
  'ច័ន្ទ': 'monday',
  monday: 'monday',
  'អង្គារ': 'tuesday',
  tuesday: 'tuesday',
  'ពុធ': 'wednesday',
  wednesday: 'wednesday',
  'ព្រហស្បតិ៍': 'thursday',
  'ព្រហ': 'thursday',
  thursday: 'thursday',
  'សុក្រ': 'friday',
  friday: 'friday',
  'សៅរ៍': 'saturday',
  saturday: 'saturday',
};

export function normalizeDay(rawDay) {
  if (!rawDay) return '';
  const trimmed = String(rawDay).trim();
  const lower = trimmed.toLowerCase();
  return DAY_MAP[trimmed] || DAY_MAP[lower] || lower;
}

export function normalizeScheduleItem(item) {
  return {
    id: item.id ?? item._id ?? undefined,
    day: normalizeDay(item.day ?? item.day_of_week ?? item.weekday),
    time:
      item.time ??
      item.time_slot ??
      item.period ??
      (item.start_time && item.end_time ? `${item.start_time} - ${item.end_time}` : ''),
    subject: item.subject ?? item.subject_name ?? '',
    class: item.class ?? item.class_name ?? item.grade ?? '',
    room: item.room ?? item.room_name ?? item.classroom ?? '',
  };
}

export async function fetchTimetableSchedule({ endpoint, token, signal } = {}) {
  const url = endpoint || '/api/timetable';

  const headers = {
    Accept: 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method: 'GET',
    headers,
    signal,
  });

  if (!response.ok) {
    throw new Error(`មិនអាចទាញកាលវិភាគបានទេ (HTTP ${response.status})`);
  }

  const payload = await response.json();
  const rawList = Array.isArray(payload)
    ? payload
    : payload?.data ?? payload?.schedule ?? payload?.items ?? [];

  return rawList.map(normalizeScheduleItem);
}