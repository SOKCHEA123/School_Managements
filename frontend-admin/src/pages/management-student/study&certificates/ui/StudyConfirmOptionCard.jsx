import React from 'react';
import { FileText, Eye } from 'lucide-react';

const StudyConfirmOptionCard = ({ onPreview }) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
          <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
            លិខិតបញ្ជាក់ការសិក្សា
          </h4>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-5">
          បញ្ជាក់ថាសិស្សពិតជាកំពុងសិក្សានៅវិទ្យាល័យ ហ៊ុន សែន ស្នួល (A4 បញ្ឈរ)។
        </p>
      </div>

      <button
        type="button"
        onClick={() => onPreview('លិខិតបញ្ជាក់ការសិក្សា')}
        className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
      >
        <Eye className="w-4 h-4" />
        <span>មើលគំរូ A4 បញ្ឈរ</span>
      </button>
    </div>
  );
};

export default StudyConfirmOptionCard;