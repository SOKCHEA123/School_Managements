import React from 'react';
import { Award, CheckCircle2, GraduationCap, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const GradingStats = ({ rules = [] }) => {
  const { t } = useTranslation();
  const activeRules = rules.filter((rule) => rule.is_active !== false);
  const gradeCount = new Set(rules.map((rule) => (rule.grade || '').toUpperCase())).size;
  const highestGpa = rules.reduce(
    (highest, rule) => Math.max(highest, Number(rule.gpa_point) || 0),
    0
  );

  const stats = [
    {
      label: t('academic.grading.total_rules', 'និទ្ទេសសរុប'),
      value: rules.length,
      icon: SlidersHorizontal,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: t('academic.grading.active_rules', 'លក្ខខណ្ឌសកម្ម'),
      value: activeRules.length,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: t('academic.grading.grade_count', 'កម្រិតនិទ្ទេស'),
      value: gradeCount,
      icon: GraduationCap,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: t('academic.grading.highest_gpa', 'GPA ខ្ពស់បំផុត'),
      value: highestGpa.toFixed(2),
      icon: Award,
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 font-khmer lg:grid-cols-4">
      {stats.map(({ label, value, icon: Icon, color }) => (
        <article
          key={label}
          className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-xs"
        >
          <div>
            <p className="text-xs font-medium text-gray-500">{label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900">{value}</p>
          </div>
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}>
            <Icon className="h-5 w-5" />
          </span>
        </article>
      ))}
    </div>
  );
};

export default GradingStats;