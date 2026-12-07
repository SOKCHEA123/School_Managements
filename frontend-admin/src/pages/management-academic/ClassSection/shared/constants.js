export const GRADE_OPTIONS = [
  'ថ្នាក់ទី ៧',
  'ថ្នាក់ទី ៨',
  'ថ្នាក់ទី ៩',
  'ថ្នាក់ទី ១០',
  'ថ្នាក់ទី ១១',
  'ថ្នាក់ទី ១២',
];

export const SHIFT_OPTIONS = [
  'វេនព្រឹក',
  'វេនរសៀល',
  'ពេញម៉ោង',
];

export const DEFAULT_CLASS_CAPACITY = 45;

export const getStudentCount = (classItem) =>
  Array.isArray(classItem?.students)
    ? classItem.students.length
    : Number(classItem?.studentCount) || 0;

export const getCapacity = (classItem) =>
  Number(classItem?.capacity) || DEFAULT_CLASS_CAPACITY;