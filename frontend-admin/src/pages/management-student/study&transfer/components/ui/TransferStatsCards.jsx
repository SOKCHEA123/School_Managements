import React from 'react';
import { FileText, Clock, CheckCircle2, Users } from 'lucide-react';

const TransferStatsCards = ({
  totalCount = 0,
  pendingCount = 0,
  approvedCount = 0,
  femaleCount = 0,
  statusFilter = 'all',
  genderFilter = 'all',
  onSelectStatus,
  onSelectGender,
  onResetAll,
}) => {
  const cards = [
    {
      id: 'total',
      label: 'ការចុះឈ្មោះសរុប',
      value: totalCount,
      icon: FileText,
      iconBg: 'bg-emerald-50 dark:bg-emerald-950/50',
      iconColor: 'text-emerald-500 dark:text-emerald-400',
      onClick: () => onResetAll?.(),
    },
    {
      id: 'pending',
      label: 'រង់ចាំអនុម័ត',
      value: pendingCount,
      icon: Clock,
      iconBg: 'bg-amber-50 dark:bg-amber-950/50',
      iconColor: 'text-amber-500 dark:text-amber-400',
      onClick: () =>
        onSelectStatus?.(statusFilter === 'pending' ? 'all' : 'pending'),
    },
    {
      id: 'approved',
      label: 'បានអនុម័ត',
      value: approvedCount,
      icon: CheckCircle2,
      iconBg: 'bg-blue-50 dark:bg-blue-950/50',
      iconColor: 'text-blue-500 dark:text-blue-400',
      onClick: () =>
        onSelectStatus?.(statusFilter === 'approved' ? 'all' : 'approved'),
    },
    {
      id: 'female',
      label: 'សិស្សស្រី',
      value: femaleCount,
      icon: Users,
      iconBg: 'bg-rose-50 dark:bg-rose-950/50',
      iconColor: 'text-rose-500 dark:text-rose-400',
      onClick: () =>
        onSelectGender?.(genderFilter === 'female' ? 'all' : 'female'),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            className="text-left bg-white dark:bg-[#1e293b] px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm transition-all flex items-center justify-between cursor-pointer"
          >
            <div>
              <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">
                {card.value}
              </p>
            </div>
            <div
              className={`w-11 h-11 rounded-xl ${card.iconBg} flex items-center justify-center shrink-0`}
            >
              <Icon className={`w-5 h-5 ${card.iconColor}`} />
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default TransferStatsCards;