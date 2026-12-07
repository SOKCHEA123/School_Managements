import { SCORE_SCALE, LETTER_GRADES, PASS_MIN, RE_EXAM_MIN } from './constants';

export const getLetterGrade = (score) => {
  const pct = score / SCORE_SCALE;
  return LETTER_GRADES.find((g) => pct >= g.min) || LETTER_GRADES[LETTER_GRADES.length - 1];
};

export const getPromotionStatus = (score) => {
  if (score >= PASS_MIN) return 'eligible';
  if (score >= RE_EXAM_MIN) return 're_exam';
  return 'retained';
};

export const isHighSchoolClass = (c) => {
  const grade = Number(c.grade_level || (c.name ? c.name.match(/\d+/)?.[0] : 0));
  return grade >= 10 && grade <= 12;
};