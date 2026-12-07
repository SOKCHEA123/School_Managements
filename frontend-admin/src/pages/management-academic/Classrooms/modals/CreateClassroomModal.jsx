import React from 'react';
import { X } from 'lucide-react';
import { GRADE_LEVELS, STREAMS } from '../utils/constants';

export default function CreateClassroomModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  form, 
  setForm, 
  error,
  isSubmitting,
  isEditMode
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-[#1e293b]">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 dark:text-white">
            {isEditMode ? 'កែប្រែបន្ទប់រៀន' : 'បង្កើតបន្ទប់រៀនថ្មី'}
          </h3>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer text-slate-500 hover:text-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && <div className="rounded-lg bg-rose-50 p-2 text-xs text-rose-600">{error}</div>}

        <label className="block text-sm text-slate-700 dark:text-slate-300">
          ឈ្មោះបន្ទប់
          <input 
            required 
            value={form.name} 
            onChange={(event) => setForm({ ...form, name: event.target.value })} 
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900" 
          />
        </label>

        <label className="block text-sm text-slate-700 dark:text-slate-300">
          លេខបន្ទប់
          <input 
            required 
            value={form.room_number} 
            onChange={(event) => setForm({ ...form, room_number: event.target.value })} 
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900" 
          />
        </label>

        <label className="block text-sm text-slate-700 dark:text-slate-300">
          កម្រិតថ្នាក់
          <select 
            value={form.grade_level} 
            onChange={(event) => setForm({ ...form, grade_level: event.target.value })} 
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
          >
            {GRADE_LEVELS.map((level) => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
        </label>

        <label className="block text-sm text-slate-700 dark:text-slate-300">
          ផ្នែក
          <select 
            value={form.stream} 
            onChange={(event) => setForm({ ...form, stream: event.target.value })} 
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
          >
            {STREAMS.map((stream) => (
              <option key={stream.value} value={stream.value}>{stream.label}</option>
            ))}
          </select>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button 
            type="button" 
            onClick={onClose} 
            disabled={isSubmitting}
            className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 cursor-pointer hover:bg-slate-200 disabled:opacity-50"
          >
            បោះបង់
          </button>
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white cursor-pointer hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក'}
          </button>
        </div>
      </form>
    </div>
  );
}