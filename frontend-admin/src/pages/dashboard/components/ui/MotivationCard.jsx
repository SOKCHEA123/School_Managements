import React from 'react';
import { GraduationCap, Star } from 'lucide-react';
import { cardClass } from '../../utils/chartPalette';

const MotivationCard = () => {
  return (
    <div className={`${cardClass} p-5 flex items-center justify-between gap-4`}>
      <div className="space-y-1.5 min-w-0">
        <h4 className="text-[14.5px] font-bold text-slate-900 dark:text-white">
          បន្តការខិតខំប្រឹងប្រែង!
        </h4>
        <p className="text-[12.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
          ការខិតខំប្រឹងប្រែងជាប្រចាំថ្ងៃនេះ នឹងនាំទៅរកអនាគតដ៏ភ្លឺស្វាង។
        </p>
        <div className="flex items-center gap-1 pt-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
          ))}
        </div>
      </div>
      <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20 flex items-center justify-center shrink-0">
        <GraduationCap className="w-7 h-7" />
      </div>
    </div>
  );
};

export default MotivationCard;
