import React, { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Plus, Trash2, X } from 'lucide-react';
import { academicService } from '../../../services';

const EMPTY_FORM = { name: '', start_date: '', end_date: '', is_current: false };

export default function AcademicYearsOption() {
  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchYears = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await academicService.getAcademicYears();
      const rows = Array.isArray(response) ? response : response?.data;
      setYears(Array.isArray(rows) ? rows : []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load academic years.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchYears(); }, [fetchYears]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await academicService.createAcademicYear(form);
      setIsFormOpen(false);
      setForm(EMPTY_FORM);
      await fetchYears();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not create academic year.');
    }
  };

  const handleDelete = async (year) => {
    if (!window.confirm(`Delete academic year ${year.name || year.year}?`)) return;
    setError('');
    try {
      await academicService.deleteAcademicYear(year.id);
      await fetchYears();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete academic year.');
    }
  };

  return (
    <section className="space-y-5 font-khmer">
      <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1e293b]">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"><CalendarDays className="h-5 w-5 text-violet-500" /> បញ្ជីឆ្នាំសិក្សា</h2>
        <button type="button" onClick={() => setIsFormOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-700 cursor-pointer"><Plus className="h-4 w-4" /> បង្កើតឆ្នាំថ្មី</button>
      </div>
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? <div className="rounded-xl border bg-white p-8 text-center text-slate-500 md:col-span-2 lg:col-span-3">កំពុងផ្ទុក...</div> : years.length === 0 ? <div className="rounded-xl border bg-white p-8 text-center text-slate-500 md:col-span-2 lg:col-span-3">មិនទាន់មានឆ្នាំសិក្សាទេ</div> : years.map((year) => <article key={year.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#1e293b]"><div className="flex items-center justify-between"><h3 className="font-bold text-slate-900 dark:text-white">{year.name || year.year}</h3><span className={`rounded-md px-2 py-1 text-[10px] font-semibold ${year.is_current ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{year.is_current ? 'កំពុងដំណើរការ' : 'បិទ'}</span></div><p className="mt-3 text-xs text-slate-500">{year.start_date || '—'} ដល់ {year.end_date || '—'}</p><div className="mt-4 flex justify-end border-t pt-3"><button type="button" onClick={() => handleDelete(year)} aria-label="Delete academic year" className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="h-4 w-4" /></button></div></article>)}
      </div>
      {isFormOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"><form onSubmit={handleSubmit} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-[#1e293b]">
        <div className="flex items-center justify-between"><h3 className="font-bold text-slate-900 dark:text-white">បង្កើតឆ្នាំសិក្សា</h3><button type="button" onClick={() => setIsFormOpen(false)} aria-label="Close" className="cursor-pointer"><X className="h-5 w-5" /></button></div>
        <label className="block text-sm">ឈ្មោះឆ្នាំសិក្សា<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="2026-2027" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" /></label>
        <label className="block text-sm">ថ្ងៃចាប់ផ្តើម<input required type="date" value={form.start_date} onChange={(event) => setForm({ ...form, start_date: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" /></label>
        <label className="block text-sm">ថ្ងៃបញ្ចប់<input required type="date" value={form.end_date} onChange={(event) => setForm({ ...form, end_date: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_current} onChange={(event) => setForm({ ...form, is_current: event.target.checked })} /> កំណត់ជាឆ្នាំសិក្សាបច្ចុប្បន្ន</label>
        <div className="flex justify-end gap-2"><button type="button" onClick={() => setIsFormOpen(false)} className="rounded-lg bg-slate-100 px-4 py-2 cursor-pointer">បោះបង់</button><button type="submit" className="rounded-lg bg-violet-600 px-4 py-2 text-white cursor-pointer">រក្សាទុក</button></div>
      </form></div>}
    </section>
  );
}
