export const validateGradingForm = (formData, t) => {
  if (!formData.grade.trim() || !formData.label_km.trim()) {
    return t(
      'academic.grading.validation_required',
      'សូមបំពេញនិទ្ទេស និងឈ្មោះការវាយតម្លៃ។'
    );
  }

  if (
    formData.min_score < 0 ||
    formData.max_score > 100 ||
    formData.min_score > formData.max_score
  ) {
    return t(
      'academic.grading.validation_range',
      'ពិន្ទុអប្បបរមា មិនអាចធំជាងពិន្ទុអតិបរមាបានទេ។'
    );
  }

  if (formData.gpa_point < 0 || formData.gpa_point > 4) {
    return t(
      'academic.grading.validation_gpa',
      'ពិន្ទុ GPA ត្រូវស្ថិតនៅចន្លោះ 0 ដល់ 4។'
    );
  }

  return '';
};

export const normalizeGradingPayload = (formData, initialData = null) => ({
  ...initialData,
  ...formData,
  grade: formData.grade.trim().toUpperCase(),
  label_km: formData.label_km.trim(),
});