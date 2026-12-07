export const SCORE_SCALE = 50;
export const PASS_MIN = SCORE_SCALE * 0.5;
export const RE_EXAM_MIN = SCORE_SCALE * 0.4;

export const PASS_LABEL = PASS_MIN.toFixed(1);
export const RE_EXAM_LABEL = RE_EXAM_MIN.toFixed(1);
export const RE_EXAM_MAX_LABEL = (PASS_MIN - 0.01).toFixed(2);

export const LETTER_GRADES = [
  { letter: 'A', min: 0.9, label: 'ល្អប្រសើរ', chip: 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30' },
  { letter: 'B', min: 0.8, label: 'ល្អ', chip: 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30' },
  { letter: 'C', min: 0.7, label: 'មធ្យម', chip: 'bg-cyan-100 text-cyan-700 border-cyan-300 dark:bg-cyan-500/20 dark:text-cyan-400 dark:border-cyan-500/30' },
  { letter: 'D', min: 0.6, label: 'ខ្សោយបន្តិច', chip: 'bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30' },
  { letter: 'E', min: 0.5, label: 'ខ្សោយ', chip: 'bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-500/30' },
  { letter: 'F', min: 0, label: 'ធ្លាក់', chip: 'bg-rose-100 text-rose-700 border-rose-300 dark:bg-rose-500/20 dark:text-rose-400 dark:border-rose-500/30' },
];

export const DEFAULT_HIGH_SCHOOL_CLASSES = [
  { id: 1, name: '10A', grade_level: 10, stream: 'ថ្នាក់ទូទៅ' },
  { id: 2, name: '10B', grade_level: 10, stream: 'ថ្នាក់ទូទៅ' },
  { id: 3, name: '11A', grade_level: 11, stream: 'វិទ្យាសាស្ត្រ' },
  { id: 4, name: '11B', grade_level: 11, stream: 'វិទ្យាសាស្ត្រសង្គម' },
  { id: 5, name: '12A', grade_level: 12, stream: 'វិទ្យាសាស្ត្រ' },
  { id: 6, name: '12B', grade_level: 12, stream: 'វិទ្យាសាស្ត្រសង្គម' },
];