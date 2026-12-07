import React, { useEffect, useMemo, useState } from 'react';
import { BriefcaseBusiness, Mail, Phone, Search, Users } from 'lucide-react';
import { staffService } from '../../../services';

const StaffOption = () => {
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadStaff = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await staffService.getStaff({
          role: 'ACADEMIC_STAFF',
          per_page: 100,
        });
        const records = response?.data?.data ?? response?.data;

        if (!Array.isArray(records)) {
          throw new Error('Unexpected staff response format.');
        }

        if (active) setStaff(records);
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              'មិនអាចទាញយកបញ្ជីបុគ្គលិកបានទេ។ សូមព្យាយាមម្ដងទៀត។',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadStaff();
    return () => {
      active = false;
    };
  }, []);

  const filteredStaff = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return staff;

    return staff.filter((person) =>
      [person.name, person.position, person.email, person.phone]
        .some((value) => String(value || '').toLowerCase().includes(query)),
    );
  }, [search, staff]);

  const activeCount = staff.filter((person) => person.is_active).length;

  return (
    <section className="space-y-6 font-khmer">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded-xl border border-indigo-100 bg-indigo-50 p-2.5 text-indigo-600 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-400">
              <Users className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">បុគ្គលិក</h1>
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            គ្រប់គ្រងបញ្ជីបុគ្គលិក និងព័ត៌មានទំនាក់ទំនង
          </p>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <article className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">បុគ្គលិកសរុប</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {staff.length}
            </p>
          </div>
          <Users className="h-5 w-5 text-indigo-500" />
        </article>
        <article className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">កំពុងបម្រើការងារ</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {activeCount}
            </p>
          </div>
          <BriefcaseBusiness className="h-5 w-5 text-emerald-500" />
        </article>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
        <div className="border-b border-slate-100 p-4 dark:border-slate-800">
          <label className="relative block w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ស្វែងរកបុគ្គលិក..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </label>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">កំពុងទាញយកបញ្ជីបុគ្គលិក...</div>
        ) : filteredStaff.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            {search ? 'មិនមានបុគ្គលិកត្រូវនឹងការស្វែងរកទេ' : 'មិនទាន់មានទិន្នន័យបុគ្គលិកទេ'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 dark:bg-slate-900/50 dark:text-slate-300">
                <tr>
                  <th className="px-5 py-3">ឈ្មោះបុគ្គលិក</th>
                  <th className="px-5 py-3">តួនាទី</th>
                  <th className="px-5 py-3">លេខទូរស័ព្ទ</th>
                  <th className="px-5 py-3">អ៊ីមែល</th>
                  <th className="px-5 py-3">ស្ថានភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                {filteredStaff.map((person) => (
                  <tr key={person.id}>
                    <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">{person.name}</td>
                    <td className="px-5 py-4">{person.position || '—'}</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {person.phone || '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        {person.email || '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        person.is_active
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                      }`}>
                        {person.is_active ? 'សកម្ម' : 'អសកម្ម'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          បង្ហាញ {filteredStaff.length} ក្នុងចំណោម {staff.length} នាក់
        </div>
      </section>
    </section>
  );
};

export default StaffOption;
