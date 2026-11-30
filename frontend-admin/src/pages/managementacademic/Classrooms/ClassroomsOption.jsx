import React, { useCallback, useEffect, useState } from 'react';
import { Plus, School, Trash2, X } from 'lucide-react';
import { academicService } from '../../../services';

const EMPTY_FORM = { name: '', grade_level: 12, stream: 'science', room_number: '101' };

export default function ClassroomsOption() {
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchClassrooms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await academicService.getClassrooms();
      const rows = Array.isArray(response) ? response : response?.data;
      setClassrooms(Array.isArray(rows) ? rows : []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load classrooms.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchClassrooms(); }, [fetchClassrooms]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await academicService.createClassroom({ ...form, grade_level: Number(form.grade_level) });
      setIsFormOpen(false);
      setForm(EMPTY_FORM);
      await fetchClassrooms();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not create classroom.');
    }
  };

  const handleDelete = async (classroom) => {
    if (!window.confirm(`Delete classroom ${classroom.name || classroom.room_number}?`)) return;
    setError('');
    try {
      await academicService.deleteClassroom(classroom.id);
      await fetchClassrooms();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete classroom.');
    }
  };

  return (
    <section className="space-y-5 font-khmer">
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1e293b]">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"><School className="h-5 w-5 text-blue-500" /> បញ្ជីបន្ទប់រៀន</h2>
        <button type="button" onClick={() => setIsFormOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"><Plus className="h-4 w-4" /> បង្កើតបន្ទប់ថ្មី</button>
      </div>
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1e293b]">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-900 dark:text-slate-400"><tr><th className="p-4">ឈ្មោះបន្ទប់</th><th className="p-4">កម្រិតថ្នាក់</th><th className="p-4">ផ្នែក</th><th className="p-4">សកម្មភាព</th></tr></thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? <tr><td colSpan="4" className="p-8 text-center text-slate-500">កំពុងផ្ទុក...</td></tr> : classrooms.length === 0 ? <tr><td colSpan="4" className="p-8 text-center text-slate-500">មិនទាន់មានបន្ទប់រៀនទេ</td></tr> : classrooms.map((classroom) => (
              <tr key={classroom.id}><td className="p-4 font-semibold text-slate-900 dark:text-white">{classroom.name || classroom.room_number}</td><td className="p-4">{classroom.grade_level || '—'}</td><td className="p-4">{classroom.stream || '—'}</td><td className="p-4"><button type="button" onClick={() => handleDelete(classroom)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer" aria-label="Delete classroom"><Trash2 className="h-4 w-4" /></button></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {isFormOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"><form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-[#1e293b]">
        <div className="flex items-center justify-between"><h3 className="font-bold text-slate-900 dark:text-white">បង្កើតបន្ទប់រៀនថ្មី</h3><button type="button" onClick={() => setIsFormOpen(false)} aria-label="Close" className="cursor-pointer"><X className="h-5 w-5" /></button></div>
        <label className="block text-sm">ឈ្មោះបន្ទប់<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" /></label>
        <label className="block text-sm">លេខបន្ទប់<input required value={form.room_number} onChange={(event) => setForm({ ...form, room_number: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" /></label>
        <label className="block text-sm">កម្រិតថ្នាក់<select value={form.grade_level} onChange={(event) => setForm({ ...form, grade_level: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900">{[7, 8, 9, 10, 11, 12].map((level) => <option key={level} value={level}>{level}</option>)}</select></label>
        <label className="block text-sm">ផ្នែក<select value={form.stream} onChange={(event) => setForm({ ...form, stream: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"><option value="science">វិទ្យាសាស្ត្រ</option><option value="social_science">សង្គម</option></select></label>
        <div className="flex justify-end gap-2"><button type="button" onClick={() => setIsFormOpen(false)} className="rounded-lg bg-slate-100 px-4 py-2 cursor-pointer">បោះបង់</button><button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-white cursor-pointer">រក្សាទុក</button></div>
      </form></div>}
    </section>
  );
}
