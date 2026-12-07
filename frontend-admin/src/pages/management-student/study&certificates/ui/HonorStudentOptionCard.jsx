import React from 'react';
import { Award, Eye } from 'lucide-react';

const HonorStudentOptionCard = ({ onPreview }) => {
  return (
    <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-amber-200/80 dark:border-amber-800/50 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden">
      <span className="absolute top-0 right-0 bg-amber-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-bl-xl">
        A4 ដេក
      </span>

      <div>
        <div className="flex items-center gap-2.5 mb-2 pr-12">
          <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Award className="w-4 h-4" />
          </div>
          <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
            លិខិតសរសើរសិស្សពូកែ
          </h4>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-5">
          ចេញជូនសិស្សដែលមានចំណាត់ថ្នាក់ល្អ (ទម្រង់ប័ណ្ណសរសើរ A4 ដេក)។
        </p>
      </div>

      <button
        type="button"
        onClick={() => onPreview('លិខិតសរសើរសិស្សពូកែ')}
        className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
      >
        <Eye className="w-4 h-4" />
        <span>មើលគំរូ A4 ដេក</span>
      </button>
    </div>
  );
};

export default HonorStudentOptionCard;