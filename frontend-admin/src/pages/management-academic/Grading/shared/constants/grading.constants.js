export const LEVEL_GROUPS = [
  { value: 'all', label: 'គ្រប់កម្រិត (៧–១២)' },
  { value: 'lower_secondary', label: 'មធ្យមសិក្សាបឋមភូមិ (ទី៧–៩)' },
  { value: 'upper_secondary', label: 'មធ្យមសិក្សាទុតិយភូមិ (ទី១០–១២)' },
  { value: 'diploma', label: 'ថ្នាក់ប្រឡងឌីប្លូម (ទី៩ & ១២)' },
];

export const LEVEL_GROUP_LABELS = {
  all: 'គ្រប់កម្រិត (៧–១២)',
  lower_secondary: 'មធ្យមសិក្សាបឋមភូមិ (ទី៧–៩)',
  upper_secondary: 'មធ្យមសិក្សាទុតិយភូមិ (ទី១០–១២)',
  diploma: 'ថ្នាក់ប្រឡងឌីប្លូម (ទី៩ & ១២)',
};

export const GRADE_BADGE_STYLES = {
  A: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30',
  B: 'bg-cyan-500/15 text-cyan-300 ring-cyan-400/30',
  C: 'bg-blue-500/15 text-blue-300 ring-blue-400/30',
  D: 'bg-amber-500/15 text-amber-300 ring-amber-400/30',
  E: 'bg-orange-500/15 text-orange-300 ring-orange-400/30',
  F: 'bg-rose-500/15 text-rose-300 ring-rose-400/30',
};

export const GROUP_FILTERS = [
  { id: 'all', label: 'គ្រប់កម្រិត' },
  { id: 'lower_secondary', label: 'បឋមភូមិ (៧–៩)' },
  { id: 'upper_secondary', label: 'ទុតិយភូមិ (១០–១២)' },
  { id: 'diploma', label: 'ឌីប្លូម' },
];

export const INITIAL_FORM = {
  grade: 'A',
  label_km: 'ល្អប្រសើរ',
  min_score: 85,
  max_score: 100,
  gpa_point: 4.0,
  level_group: 'all',
  is_active: true,
};

export const INITIAL_RULES = [
  {
    id: 'grd-1',
    grade: 'A',
    label_km: 'ល្អប្រសើរ (និទ្ទេស A)',
    min_score: 85,
    max_score: 100,
    gpa_point: 4.0,
    level_group: 'all',
    is_active: true,
  },
  {
    id: 'grd-2',
    grade: 'B',
    label_km: 'ល្អណាស់ (និទ្ទេស B)',
    min_score: 75,
    max_score: 84.99,
    gpa_point: 3.5,
    level_group: 'all',
    is_active: true,
  },
  {
    id: 'grd-3',
    grade: 'C',
    label_km: 'ល្អ (និទ្ទេស C)',
    min_score: 65,
    max_score: 74.99,
    gpa_point: 3.0,
    level_group: 'all',
    is_active: true,
  },
  {
    id: 'grd-4',
    grade: 'D',
    label_km: 'ល្អបង្គួរ (និទ្ទេស D)',
    min_score: 55,
    max_score: 64.99,
    gpa_point: 2.5,
    level_group: 'all',
    is_active: true,
  },
  {
    id: 'grd-5',
    grade: 'E',
    label_km: 'មធ្យម (និទ្ទេស E)',
    min_score: 50,
    max_score: 54.99,
    gpa_point: 2.0,
    level_group: 'all',
    is_active: true,
  },
  {
    id: 'grd-6',
    grade: 'F',
    label_km: 'មិនជាប់ / ត្រូវកែលម្អ',
    min_score: 0,
    max_score: 49.99,
    gpa_point: 0.0,
    level_group: 'all',
    is_active: true,
  },
];