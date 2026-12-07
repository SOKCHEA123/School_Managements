export const EMPTY_FORM = { name: '', start_date: '', end_date: '', is_current: false };

export const getDateValue = (value) => String(value || '').slice(0, 10);

export const isCurrentYear = (year) =>
  year.is_current === true ||
  year.is_current === 1 ||
  year.is_current === '1' ||
  year.is_current === 'true';

export const getYearStatus = (year, today) => {
  if (isCurrentYear(year)) return 'current';
  const startDate = getDateValue(year.start_date);
  const endDate = getDateValue(year.end_date);
  if (startDate && startDate > today) return 'upcoming';
  if (endDate && endDate < today) return 'completed';
  return 'inactive';
};

export const statusLabels = {
  current: 'កំពុងដំណើរការ',
  upcoming: 'មិនទាន់ចាប់ផ្តើម',
  completed: 'បានបញ្ចប់',
  inactive: 'មិនសកម្ម',
};

export const statusClasses = {
  current: 'bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20',
  upcoming: 'bg-blue-50 text-blue-700 ring-blue-600/10 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/20',
  completed: 'bg-slate-100 text-slate-600 ring-slate-500/10 dark:bg-slate-700/60 dark:text-slate-300 dark:ring-slate-500/20',
  inactive: 'bg-amber-50 text-amber-700 ring-amber-600/10 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20',
};

export const statColorClasses = {
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
};