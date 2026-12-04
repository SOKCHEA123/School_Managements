import React from 'react';
import { ChevronDown } from 'lucide-react';

const FilterSelect = ({
  value,
  onChange,
  options = [],
  placeholder,
  icon: Icon,
  iconColor = 'text-violet-500 dark:text-violet-400',
  minWidth = 'min-w-[140px]',
}) => (
  <div
    className={`relative shrink-0 w-auto ${minWidth} flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl`}
  >
    {Icon && <Icon className={`w-4 h-4 ${iconColor} pointer-events-none shrink-0`} />}
    <select
      value={value}
      onChange={onChange}
      className="w-full text-[14px] bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer appearance-none pr-5"
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
  </div>
);

export default FilterSelect;
