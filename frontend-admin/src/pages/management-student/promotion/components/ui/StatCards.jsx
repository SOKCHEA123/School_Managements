import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, TrendingUp } from 'lucide-react';
import { PASS_LABEL, RE_EXAM_LABEL, RE_EXAM_MAX_LABEL } from '../../utils/constants';

const StatCards = ({ stats, filterStatus, setFilterStatus }) => {
  const cards = [
    {
      id: 'eligible',
      label: `គ្រប់លក្ខខណ្ឌឡើងថ្នាក់ (≥ ${PASS_LABEL})`,
      value: stats.eligible,
      subValue: `/ ${stats.total} នាក់`,
      pct: stats.pct,
      icon: CheckCircle2,
      bg: 'bg-emerald-50 dark:bg-emerald-500/10',
      text: 'text-emerald-600 dark:text-emerald-400',
      activeClass: 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md',
      hoverClass: 'hover:border-emerald-300',
    },
    {
      id: 're_exam',
      label: `ត្រូវប្រឡងសង (${RE_EXAM_LABEL} - ${RE_EXAM_MAX_LABEL})`,
      value: stats.reExam,
      subValue: 'នាក់',
      pct: null,
      icon: AlertTriangle,
      bg: 'bg-amber-50 dark:bg-amber-500/10',
      text: 'text-amber-500',
      activeClass: 'border-amber-500 ring-2 ring-amber-500/20 shadow-md',
      hoverClass: 'hover:border-amber-300',
    },
    {
      id: 'retained',
      label: `សិស្សត្រួតថ្នាក់ (< ${RE_EXAM_LABEL})`,
      value: stats.retained,
      subValue: 'នាក់',
      pct: null,
      icon: XCircle,
      bg: 'bg-rose-50 dark:bg-rose-500/10',
      text: 'text-rose-500',
      activeClass: 'border-rose-500 ring-2 ring-rose-500/20 shadow-md',
      hoverClass: 'hover:border-rose-300',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = filterStatus === card.id;

        return (
          <button
            key={card.id}
            type="button"
            onClick={() => setFilterStatus(isActive ? 'all' : card.id)}
            className={`bg-white dark:bg-[#1e293b] p-4 rounded-2xl border shadow-sm flex items-center justify-between transition-all duration-200 cursor-pointer text-left ${
              isActive 
                ? card.activeClass 
                : `border-slate-200 dark:border-slate-800 ${card.hoverClass}`
            }`}
          >
            <div>
              <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums flex items-baseline gap-1.5">
                {card.value} 
                <span className="text-sm font-medium text-slate-400">{card.subValue}</span>
              </div>
              
              {/* បង្ហាញ % សម្រាប់តែប្រអប់ទី១ (Eligible) */}
              {card.pct && (
                <div className={`text-[12px] ${card.text} mt-1 font-medium flex items-center gap-1`}>
                  <TrendingUp className="w-3.5 h-3.5" /> {card.pct}% នៃសិស្សក្នុងថ្នាក់នេះ
                </div>
              )}
            </div>

            {/* រចនាបថ Icon ពីកូដទី២ */}
            <div className={`w-10 h-10 rounded-xl ${card.bg} ${card.text} flex items-center justify-center shrink-0`}>
              <Icon className="w-5 h-5" />
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default StatCards;