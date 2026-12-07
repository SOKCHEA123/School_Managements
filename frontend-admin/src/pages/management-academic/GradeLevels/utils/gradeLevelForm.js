export const GRADE_LEVEL_RANGE = [7, 8, 9, 10, 11, 12];

export const STREAM_OPTIONS = [
  { value: 'science', key: 'academic.grade_levels.science', fallback: 'វិទ្យាសាស្ត្រ' },
  {
    value: 'social_science',
    key: 'academic.grade_levels.social_science',
    fallback: 'សង្គមសាស្ត្រ',
  },
];

export const createDefaultForm = (level) => ({
  level,
  name_km: `ថ្នាក់ទី ${level}`,
  name_en: `Grade ${level}`,
  streams: level >= 11 ? ['science', 'social_science'] : ['none'],
});

export const extractSubmitErrorMessage = (submitError, fallbackMessage) => {
  const validationMessage = Object.values(submitError?.response?.data?.errors || {})
    .flat()
    .find(Boolean);

  return (
    validationMessage ||
    submitError?.response?.data?.message ||
    submitError?.message ||
    fallbackMessage
  );
};