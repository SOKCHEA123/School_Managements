import React from 'react';
import { TrendingUp, TrendingDown, Minus, Users, GraduationCap, Award, ClipboardCheck, Percent } from 'lucide-react';
import { cardClass } from '../../utils/chartPalette';

// បង្ហាញ % ផ្លាស់ប្តូរ
const ComparisonBadge = ({ change }) => {
  if (change === null || change === undefined) return null;
  const Icon = change > 0 ? TrendingUp : change < 0 ? TrendingDown : Minus;
  const color = change > 0
    ? 'text-emerald-600 dark:text-emerald-400'
    : change < 0
    ? 'text-rose-600 dark:text-rose-400'
    : 'text-slate-400';

  return (
    <span className={`inline-flex items-center gap-0.5 text-[10.5px] font-semibold ${color}`}>
      <Icon className="w-3 h-3" />
      {change > 0 ? '+' : ''}{change}%
    </span>
  );
};

const Skeleton = () => (
  <span className="inline-block w-14 h-7 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
);

const KpiCards = ({ kpiCards, loading, comparison }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {kpiCards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <button
            key={idx}
            type="button"
            onClick={card.onClick}
            className={`${cardClass} group p-4 text-left hover:shadow-md hover:border-blue-300 dark:hover:border-blue-500/40 transition-all duration-200 cursor-pointer`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                  {card.label}
                </div>
                <div className={`text-2xl font-bold mt-1.5 tabular-nums ${card.valueClass}`}>
                  {loading ? <Skeleton /> : card.value}
                </div>
                <div className={`text-[11.5px] font-semibold mt-1.5 truncate ${card.footerClass}`}>
                  {card.footer}
                </div>
                <ComparisonBadge change={comparison?.[card.key]} />
              </div>
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${card.badgeClass}`}
              >
                <Icon className="w-5 h-5" strokeWidth={2} />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default KpiCards;