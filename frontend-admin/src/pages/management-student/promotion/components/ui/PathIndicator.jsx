import React from 'react';
import { BookOpen, Award, School, Microscope, Target, GraduationCap } from 'lucide-react';

const PathIndicator = ({ currentGrade }) => {
  const paths = [
    {
      id: 'g7-9',
      grades: [7, 8],
      step: 'កម្រិតទី ១',
      route: '៧ ➔ ៩',
      desc: 'ថ្នាក់ទី ៧ ដល់ទី ៩ (កម្រិតមធ្យមសិក្សាបឋមភូមិ)',
      icon: BookOpen,
      activeClass: 'border-cyan-500 ring-2 ring-cyan-500/20 shadow-md',
      badgeClass: 'bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/20',
      iconBg: 'bg-cyan-50 dark:bg-cyan-500/10',
      iconText: 'text-cyan-600 dark:text-cyan-400'
    },
    {
      id: 'g9-diploma',
      grades: [9],
      step: 'កម្រិតទី ២',
      route: '៩ ➔ ឌីផ្លូម',
      desc: 'ថ្នាក់ទី ៩ ប្រឡងឌីផ្លូម (សញ្ញាបត្រមធ្យមសិក្សាបឋមភូមិ)',
      icon: Award,
      activeClass: 'border-teal-500 ring-2 ring-teal-500/20 shadow-md',
      badgeClass: 'bg-teal-50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-500/20',
      iconBg: 'bg-teal-50 dark:bg-teal-500/10',
      iconText: 'text-teal-600 dark:text-teal-400'
    },
    {
      id: 'g10',
      grades: [10],
      step: 'កម្រិតទី ៣',
      route: '១០ ➔ ១១',
      desc: 'ថ្នាក់ទី ១០ (កម្រិតមធ្យមសិក្សាទុតិយភូមិ)',
      icon: School,
      activeClass: 'border-blue-500 ring-2 ring-blue-500/20 shadow-md',
      badgeClass: 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20',
      iconBg: 'bg-blue-50 dark:bg-blue-500/10',
      iconText: 'text-blue-600 dark:text-blue-400'
    },
    {
      id: 'g11',
      grades: [11],
      step: 'កម្រិតទី ៤',
      route: '១១ ➔ ១២',
      desc: 'ថ្នាក់ទី ១១ មាន វិទ្យាសាស្ត្រ និង វិទ្យាសាស្ត្រសង្គម',
      icon: Microscope,
      activeClass: 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-md',
      badgeClass: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20',
      iconBg: 'bg-indigo-50 dark:bg-indigo-500/10',
      iconText: 'text-indigo-600 dark:text-indigo-400'
    },
    {
      id: 'g12',
      grades: [12],
      step: 'កម្រិតទី ៥',
      route: '១២ ➔ បាក់ឌុប',
      desc: 'ថ្នាក់ទី ១២ វិទ្យាសាស្ត្រ និង វិទ្យាសាស្ត្រសង្គម',
      icon: Target,
      activeClass: 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md',
      badgeClass: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20',
      iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
      iconText: 'text-emerald-600 dark:text-emerald-400'
    },
    {
      id: 'bac',
      grades: [13, 'graduated'],
      step: 'កម្រិតទី ៦',
      route: 'បាក់ឌុប',
      desc: 'ប្រឡងសញ្ញាបត្រមធ្យមសិក្សាទុតិយភូមិ (Bac II)',
      icon: GraduationCap,
      activeClass: 'border-purple-500 ring-2 ring-purple-500/20 shadow-md',
      badgeClass: 'bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20',
      iconBg: 'bg-purple-50 dark:bg-purple-500/10',
      iconText: 'text-purple-600 dark:text-purple-400'
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {paths.map((item) => {
        const isCurrent = item.grades.includes(Number(currentGrade));
        const Icon = item.icon;

        return (
          <div
            key={item.id}
            className={`bg-white dark:bg-[#1e293b] p-4 rounded-2xl border shadow-sm flex items-start justify-between gap-3 transition-all duration-200 ${
              isCurrent
                ? item.activeClass
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 opacity-70 hover:opacity-100'
            }`}
          >
            {/* ផ្នែកអក្សរ (ខាងឆ្វេង) */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-[13px] font-bold text-slate-800 dark:text-slate-200 truncate">
                  {item.step}
                </span>
                <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap ${isCurrent ? item.badgeClass : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                  {item.route}
                </span>
              </div>
              
              <p className="text-[12px] text-slate-500 dark:text-slate-400 leading-relaxed" title={item.desc}>
                {item.desc}
              </p>
            </div>

            {/* ផ្នែក Icon (ខាងស្តាំ) ដូច StatCards */}
            <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${item.iconBg} ${item.iconText}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PathIndicator;