export const filterGradingRules = (rulesList, searchTerm, selectedGroup) => {
  const q = searchTerm.trim().toLowerCase();

  return rulesList.filter((rule) => {
    const matchesGroup =
      selectedGroup === 'all' ||
      rule.level_group === selectedGroup ||
      rule.level_group === 'all';

    const matchesQuery =
      !q ||
      (rule.grade || '').toLowerCase().includes(q) ||
      (rule.label_km || rule.label || '').toLowerCase().includes(q);

    return matchesGroup && matchesQuery;
  });
};

export const validateRulePayload = (payload, rulesList, t) => {
  const minScore = Number(payload.min_score);
  const maxScore = Number(payload.max_score);
  const gpaPoint = Number(payload.gpa_point);

  if (
    !Number.isFinite(minScore) ||
    !Number.isFinite(maxScore) ||
    minScore < 0 ||
    maxScore > 100 ||
    minScore > maxScore
  ) {
    return t(
      'academic.grading.validation_range',
      'ពិន្ទុត្រូវស្ថិតនៅចន្លោះ 0 ដល់ 100 ហើយពិន្ទុអប្បបរមាត្រូវតិចជាងពិន្ទុអតិបរមា។'
    );
  }

  if (!Number.isFinite(gpaPoint) || gpaPoint < 0 || gpaPoint > 4) {
    return t(
      'academic.grading.validation_gpa',
      'ពិន្ទុ GPA ត្រូវស្ថិតនៅចន្លោះ 0 ដល់ 4។'
    );
  }

  const rulesToCheck = rulesList.filter((rule) => rule.id !== payload.id);
  const overlaps = rulesToCheck.some((rule) => {
    const sameGroup = rule.level_group === payload.level_group;
    const sameGrade =
      (rule.grade || '').toUpperCase() === (payload.grade || '').toUpperCase();
    const overlappingRange =
      minScore <= Number(rule.max_score) && maxScore >= Number(rule.min_score);

    return sameGroup && (sameGrade || overlappingRange);
  });

  if (overlaps) {
    return t(
      'academic.grading.validation_overlap',
      'និទ្ទេស ឬជួរពិន្ទុនេះជាន់គ្នានឹងលក្ខខណ្ឌដែលមានរួចហើយក្នុងកម្រិតដូចគ្នា។'
    );
  }

  return '';
};