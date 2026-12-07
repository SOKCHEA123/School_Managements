export const normalizeTransferRow = (row, idx = 0) => {
  const rawType = String(row?.type ?? row?.transfer_type ?? 'transfer_in').toLowerCase();
  const normalizedType =
    rawType === 'out' || rawType === 'transfer_out' || rawType === 'external'
      ? 'transfer_out'
      : 'transfer_in';

  return {
    id: row?.id ?? idx,
    code: row?.code ?? row?.student_code ?? row?.student?.student_code ?? `STU${row?.id ?? idx + 1}`,
    student_name:
      row?.student_name ??
      row?.name ??
      row?.student?.full_name_km ??
      row?.student?.full_name_en ??
      row?.student?.name ??
      '',
    type: normalizedType,
    school:
      row?.school ??
      row?.new_school ??
      row?.previous_school ??
      row?.to_school ??
      row?.from_school ??
      '',
    classroom:
      row?.classroom ??
      row?.class ??
      row?.classroom_name ??
      row?.class_name ??
      row?.student?.classroom?.name ??
      '',
    date: row?.date ?? row?.transfer_date ?? '',
  };
};