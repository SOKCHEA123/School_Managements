import React from "react";
import { FileText, Clock, CheckCircle2, ShieldAlert } from "lucide-react";

const StatisticsCard = ({ stats = {} }) => {
  const {
    total = 0,
    warned = 0,
    resolved = 0,
    suspended = 0,
  } = stats;

  const cards = [
    {
      id: "total",
      label: "កំណត់ត្រាសរុប",
      value: total,
      icon: FileText,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-50",
    },
    {
      id: "warned",
      label: "បានព្រមាន",
      value: warned,
      icon: Clock,
      iconColor: "text-amber-500",
      iconBg: "bg-amber-50",
    },
    {
      id: "resolved",
      label: "បានដោះស្រាយ",
      value: resolved,
      icon: CheckCircle2,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-50",
    },
    {
      id: "suspended",
      label: "បានផ្អាក",
      value: suspended,
      icon: ShieldAlert,
      iconColor: "text-rose-500",
      iconBg: "bg-rose-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const IconComponent = card.icon;
        return (
          <div
            key={card.id}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm transition hover:border-slate-300 dark:border-slate-800 dark:bg-[#1e293b] dark:hover:border-slate-700"
          >
            <div>
              <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                {card.value}
              </p>
            </div>

            <div
              className={`w-11 h-11 rounded-xl ${card.iconBg} flex items-center justify-center shrink-0`}
            >
              <IconComponent className={`w-5 h-5 ${card.iconColor}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatisticsCard;