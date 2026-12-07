import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pencil, Trash2, Award } from 'lucide-react';
import {
  LEVEL_GROUP_LABELS,
  GRADE_BADGE_STYLES,
} from '../../shared/constants/grading.constants';

const GradingTableRow = ({ rule, onEdit, onDelete }) => {
  const { t } = useTranslation();

  const letter = (rule.grade || 'A').toUpperCase();
  const badgeStyle =
    GRADE_BADGE_STYLES[letter] ||
    'bg-blue-50 text-blue-700 ring-blue-200';
  const isActive = rule.is_active !== false;

  return (
    <tr className="bg-white transition-colors hover:bg-blue-50/40">
      <td className="px-4 py-3.5 whitespace-nowrap">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold ring-1 ring-inset ${badgeStyle}`}
          >
            {letter}
          </span>
          <span className="font-bold text-gray-900">{letter}</span>
        </div>
      </td>

      <td className="px-4 py-3.5 font-medium text-gray-800 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 shrink-0 text-blue-600" />
          <span>{rule.label_km || rule.label}</span>
        </div>
      </td>

      <td className="px-4 py-3.5 text-center font-mono text-xs font-medium text-gray-700 tabular-nums whitespace-nowrap">
        {rule.min_score} – {rule.max_score}
      </td>

      <td className="px-4 py-3.5 text-center text-xs font-semibold text-gray-800 tabular-nums whitespace-nowrap">
        {Number(rule.gpa_point ?? 4.0).toFixed(2)}
      </td>

      <td className="px-4 py-3.5 text-xs text-gray-700 whitespace-nowrap">
        {LEVEL_GROUP_LABELS[rule.level_group] || LEVEL_GROUP_LABELS.all}
      </td>

      <td className="px-4 py-3.5 text-center whitespace-nowrap">
        <span
          className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-medium ${
            isActive
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-gray-200 bg-gray-100 text-gray-600'
          }`}
        >
          {isActive
            ? t('common.active', 'សកម្ម')
            : t('common.inactive', 'ផ្អាក')}
        </span>
      </td>

      <td className="px-4 py-3.5 text-right whitespace-nowrap">
        <div className="inline-flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onEdit(rule)}
            aria-label={`${t('common.edit', 'កែសម្រួល')} ${letter}`}
            className="cursor-pointer rounded-md p-1.5 text-blue-600 transition hover:bg-blue-50"
            title={t('common.edit', 'កែសម្រួល')}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(rule)}
            aria-label={`${t('common.delete', 'លុប')} ${letter}`}
            className="cursor-pointer rounded-md p-1.5 text-rose-600 transition hover:bg-rose-50"
            title={t('common.delete', 'លុប')}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default GradingTableRow;