import React from 'react';
import { useTranslation } from 'react-i18next';
import { DoorOpen, Edit, Layers, Trash2 } from 'lucide-react';
import { STREAMS } from '../../utils/constants';

const getStreamLabel = (stream) =>
  STREAMS.find((item) => item.value === stream)?.label || '—';

export default function ClassroomTable({ classrooms = [], onDelete, onEdit }) {
  const { t } = useTranslation();

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] border-collapse text-left text-sm">
        <thead className="bg-blue-500 text-xs font-bold text-white">
          <tr>
            <th className="px-5 py-4">{t('academic.classrooms.name', 'ឈ្មោះបន្ទប់')}</th>
            <th className="px-5 py-4">{t('academic.classrooms.room_number', 'លេខបន្ទប់')}</th>
            <th className="px-5 py-4">{t('academic.classrooms.grade_level', 'កម្រិតថ្នាក់')}</th>
            <th className="px-5 py-4">{t('academic.classrooms.stream', 'ផ្នែក')}</th>
            <th className="px-5 py-4 text-right">{t('common.actions', 'សកម្មភាព')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
          {classrooms.map((classroom) => (
            <tr key={classroom.id} className="transition-colors hover:bg-blue-50/40 dark:hover:bg-slate-800/50">
              <td className="px-5 py-4 font-bold text-slate-900 dark:text-white">
                <span className="inline-flex items-center gap-2">
                  <DoorOpen className="h-4 w-4 text-blue-500" />
                  {classroom.name || classroom.room_number || '—'}
                </span>
              </td>
              <td className="px-5 py-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                {classroom.room_number || '—'}
              </td>
              <td className="px-5 py-4">
                <span className="inline-flex items-center gap-2">
                  <Layers className="h-4 w-4 text-slate-400" />
                  {classroom.grade_level ? `ថ្នាក់ទី ${classroom.grade_level}` : '—'}
                </span>
              </td>
              <td className="px-5 py-4">{getStreamLabel(classroom.stream)}</td>
              <td className="px-5 py-3.5 text-right">
                <div className="inline-flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(classroom)}
                    aria-label={`កែប្រែបន្ទប់ ${classroom.name || classroom.room_number || ''}`}
                    className="rounded-lg p-2 text-blue-500 transition hover:bg-blue-50 hover:text-blue-700 dark:text-blue-400 dark:hover:bg-blue-500/10 cursor-pointer"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(classroom)}
                    aria-label={`លុបបន្ទប់ ${classroom.name || classroom.room_number || ''}`}
                    className="rounded-lg p-2 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
