import React, { useCallback, useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { academicService } from '../../../services';

const DEFAULT_SHIFTS = [
  { id: 'morning', name: 'វេនពេលព្រឹក', time: '07:00 - 11:15', grades: '11 និង 12' },
  { id: 'afternoon', name: 'វេនពេលរសៀល', time: '13:00 - 17:15', grades: '10' },
];

export default function SectionsOption() {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSections = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await academicService.getSections();
      const rows = response?.shifts || response?.data || response;
      setSections(Array.isArray(rows) ? rows : []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load sections.');
      setSections([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSections(); }, [fetchSections]);
  const rows = sections.length ? sections : DEFAULT_SHIFTS;

  return (
    <section className="space-y-5 font-khmer">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1e293b]">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"><Layers className="h-5 w-5 text-orange-500" /> វេនសិក្សា និងបន្ទប់រៀន</h2>
      </div>
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}
      {loading ? <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">កំពុងផ្ទុក...</div> : <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{rows.map((section, index) => <article key={section.id || section.code || index} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#1e293b]"><h3 className="font-bold text-slate-900 dark:text-white">{section.name_km || section.name || section.shift || DEFAULT_SHIFTS[index % DEFAULT_SHIFTS.length].name}</h3><p className="mt-2 text-sm text-slate-500">{section.time || section.schedule || DEFAULT_SHIFTS[index % DEFAULT_SHIFTS.length].time}</p><p className="mt-3 text-xs text-slate-600 dark:text-slate-300">{section.grades || section.classrooms || DEFAULT_SHIFTS[index % DEFAULT_SHIFTS.length].grades}</p></article>)}</div>}
    </section>
  );
}
