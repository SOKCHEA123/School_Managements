import React from 'react';
import { ClipboardEdit, UserPlus, FileBarChart, FilePlus, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cardClass } from '../../utils/chartPalette';

const actions = [
  { label: 'បញ្ចូលពិន្ទុ', icon: ClipboardEdit, path: '/exams?tab=enter-scores', color: 'blue' },
  { label: 'ចុះឈ្មោះសិស្ស', icon: UserPlus, path: '/students/new', color: 'emerald' },
  { label: 'របាយការណ៍', icon: FileBarChart, path: '/reports', color: 'violet' },
  { label: 'ថ្នាក់រៀន', icon: BookOpen, path: '/classes', color: 'amber' },
];

const colorMap = {
  blue: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-500/20 hover:bg-blue-100 dark:hover:bg-blue-500/20',
  emerald: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/20',
  violet: 'bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-100 dark:border-violet-500/20 hover:bg-violet-100 dark:hover:bg-violet-500/20',
  amber: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/20',
};

const QuickActions = () => {
  const navigate = useNavigate();
  return (
    <div className={`${cardClass} p-5`}>
      <h3 className="text-[15px] font-bold text-slate-900 dark:text-white mb-3">
        សកម្មភាពរហ័ស
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {actions.map(({ label, icon: Icon, path, color }) => (
          <button
            key={label}
            type="button"
            onClick={() => navigate(path)}
            className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition-all active:scale-95 ${colorMap[color]}`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[11.5px] font-semibold text-center leading-tight">
              {label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;