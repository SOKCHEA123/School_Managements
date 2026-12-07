import React from 'react';
import { Award, ShieldCheck, GraduationCap } from 'lucide-react';
import { PASS_LABEL, RE_EXAM_LABEL, RE_EXAM_MAX_LABEL, SCORE_SCALE, LETTER_GRADES } from '../../utils/constants';

const Guidelines = () => {
  return (
    <div className="bg-white dark:bg-[#1e293b] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      {/* ចំណងជើង */}
      <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500">
          <Award className="w-4 h-4" />
        </div>
        <span>គោលការណ៍វាយតម្លៃឡើងថ្នាក់កម្រិតមធ្យមសិក្សា (ថ្នាក់ទី ៧ - ១២)</span>
      </h3>

      {/* ព័ត៌មានលម្អិត */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
        {/* ប្រអប់ទី១ */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 flex gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1.5">
              ១. លក្ខខណ្ឌឡើងថ្នាក់ (ទី ៧ ដល់ ទី ១១)
            </span>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-[13px]">
              មធ្យមភាគចាប់ពី <strong className="text-emerald-600 dark:text-emerald-400 font-mono">{PASS_LABEL}</strong> ឡើងទៅ (លើ {SCORE_SCALE}) គឺជាប់ដោយផ្ទាល់។
              ចន្លោះ <strong className="text-amber-500 font-mono">{RE_EXAM_LABEL} - {RE_EXAM_MAX_LABEL}</strong> ត្រូវប្រឡងសង។
              ក្រោម <strong className="text-rose-500 font-mono">{RE_EXAM_LABEL}</strong> ត្រូវត្រួតថ្នាក់។
            </p>
          </div>
        </div>

        {/* ប្រអប់ទី២ */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 flex gap-3">
          <GraduationCap className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1.5">
              ២. ថ្នាក់ទី ១២ (ប្រឡងសញ្ញាបត្របាក់ឌុប)
            </span>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-[13px]">
              សិស្សថ្នាក់ទី ១២ ដែលមានពិន្ទុគ្រប់លក្ខខណ្ឌ នឹងទទួលបាន <strong className="text-purple-600 dark:text-purple-400">«សិទ្ធិប្រឡងបាក់ឌុប»</strong>។
              ការបញ្ចប់ការសិក្សាពិតប្រាកដ គឺត្រូវរង់ចាំលទ្ធផលប្រឡងសញ្ញាបត្រជាតិ។
            </p>
          </div>
        </div>
      </div>

      {/* និទ្ទេស */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">និទ្ទេស (Letter Grade)</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {LETTER_GRADES.map((g) => (
            <span key={g.letter} className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border shadow-sm ${g.chip}`}>
              <span className="font-black text-base">{g.letter}</span>
              <span>≥{(g.min * 100).toFixed(0)}% · {g.label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Guidelines;