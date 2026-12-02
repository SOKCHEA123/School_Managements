const getClassGradeLevel = (classroom) => {
  const configuredLevel = Number(classroom?.grade_level);
  if (configuredLevel) return configuredLevel;

  const nameLevel = String(classroom?.name || '').match(/\d+/)?.[0];
  return Number(nameLevel || 0);
};

export const getStudentStreamOptions = (classroom) => {
  const gradeLevel = getClassGradeLevel(classroom);

  if (gradeLevel === 9) return [{ value: 'none', label: 'ឌីប្លូម' }];
  if (gradeLevel >= 11) {
    return [
      { value: 'science', label: 'វិទ្យាសាស្ត្រ' },
      { value: 'social', label: 'សង្គម' },
    ];
  }
  if (gradeLevel >= 7 && gradeLevel <= 10) return [{ value: 'none', label: 'ទូទៅ' }];

  return [
    { value: 'science', label: 'វិទ្យាសាស្ត្រ' },
    { value: 'social', label: 'សង្គម' },
  ];
};

export const getStreamForClassroom = (classroom, currentStream = '') => {
  const options = getStudentStreamOptions(classroom);
  const gradeLevel = getClassGradeLevel(classroom);

  if (gradeLevel === 9) return 'none';
  if (gradeLevel >= 7 && gradeLevel <= 10) return 'none';

  const normalizedStream = ['social', 'social_science', 'social-science'].includes(
    String(currentStream).toLowerCase()
  )
    ? 'social'
    : 'science';

  return options.some((option) => option.value === normalizedStream)
    ? normalizedStream
    : options[0].value;
};
