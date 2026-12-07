// Timetables/utils/teacherFilterUtils.js
import { DAY_MAP } from './timetableConstants';

export function normalizeDayKey(rawDay) {
  if (!rawDay) return '';
  const str = String(rawDay).trim();
  const lower = str.toLowerCase();
  return DAY_MAP[lower] || DAY_MAP[str] || str;
}

export function extractUniqueValues(items = [], getters = []) {
  const unique = new Set();
  for (const item of items) {
    for (const getter of getters) {
      const val = getter(item);
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        unique.add(String(val).trim());
        break;
      }
    }
  }
  return Array.from(unique);
}

export function filterTeachersList(
  teachers = [],
  {
    searchQuery = '',
    selectedSubject = 'all',
    selectedGender = 'all',
    selectedLevel = 'all',
    selectedShift = 'all',
    selectedStatus = 'all',
    selectedType = 'all',
    selectedCampus = 'all',
  } = {}
) {
  const query = searchQuery.trim().toLowerCase();

  return teachers.filter((t) => {
    const name = (t.full_name_km || t.name || '').toLowerCase();
    const code = (t.teacher_code || t.code || '').toLowerCase();
    const phone = String(t.phone || t.phone_number || '').toLowerCase();
    const matchesSearch =
      !query ||
      name.includes(query) ||
      code.includes(query) ||
      phone.includes(query);

    const sub = t.subject || t.department || t.subject_name || '';
    const matchesSubject = selectedSubject === 'all' || sub === selectedSubject;

    const rawGender = String(t.gender ?? t.sex ?? '').trim().toLowerCase();
    const matchesGender =
      selectedGender === 'all' ||
      (selectedGender === 'male' &&
        ['male', 'm', 'ប្រុស', 'លោកគ្រូ', '1'].includes(rawGender)) ||
      (selectedGender === 'female' &&
        ['female', 'f', 'ស្រី', 'អ្នកគ្រូ', '2', '0'].includes(rawGender));

    const level = t.level || t.grade_level || t.role || '';
    const matchesLevel = selectedLevel === 'all' || level === selectedLevel;

    const shift = t.shift || t.session || t.time_shift || '';
    const matchesShift = selectedShift === 'all' || shift === selectedShift;

    const status = String(t.status || '');
    const matchesStatus = selectedStatus === 'all' || status === selectedStatus;

    const type =
      t.teacher_type || t.employment_type || t.contract_type || t.type || '';
    const matchesType = selectedType === 'all' || type === selectedType;

    const campus =
      t.campus || t.branch || t.building || t.campus_name || '';
    const matchesCampus = selectedCampus === 'all' || campus === selectedCampus;

    return (
      matchesSearch &&
      matchesSubject &&
      matchesGender &&
      matchesLevel &&
      matchesShift &&
      matchesStatus &&
      matchesType &&
      matchesCampus
    );
  });
}

export function filterScheduleSlots(
  schedule = [],
  {
    selectedDay = 'all',
    selectedRoom = 'all',
    searchSubject = '',
  } = {}
) {
  const query = searchSubject.trim().toLowerCase();

  return schedule.filter((s) => {
    const rawDay = s.day ?? s.day_of_week;
    const normDay = normalizeDayKey(rawDay);
    const matchesDay = selectedDay === 'all' || normDay === selectedDay;

    const roomVal = s.room || s.room_name || s.classroom || '';
    const matchesRoom = selectedRoom === 'all' || roomVal === selectedRoom;

    const subjectVal = String(
      s.subject_name || s.subject || s.class_name || ''
    ).toLowerCase();
    const matchesSubject = !query || subjectVal.includes(query);

    return matchesDay && matchesRoom && matchesSubject;
  });
}