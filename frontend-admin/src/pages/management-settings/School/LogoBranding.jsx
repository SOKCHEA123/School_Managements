import React from 'react';
import { Palette, Upload } from 'lucide-react';

const LogoBranding = ({ showMsg, cardClass, cardHeadClass, cardIconClass, cardTitleClass }) => {
  return (
    <div className={cardClass}>
      <div className={cardHeadClass}>
        <h3 className={cardTitleClass}>
          <span className={`${cardIconClass} bg-violet-50 dark:bg-violet-500/10 border-violet-100 dark:border-violet-500/20 text-violet-500 dark:text-violet-400`}>
            <Palette className="w-3.5 h-3.5" />
          </span>
          Logo & ស្លាកសញ្ញាវិទ្យាល័យ
        </h3>
      </div>
      <div className="p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-28 h-28 rounded-2xl bg-slate-50 dark:bg-slate-900 p-3 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
          <img src="/Logo.png" alt="Logo" className="w-full h-full object-contain" />
        </div>
        <div className="space-y-3 text-center sm:text-left">
          <div className="text-[14px] font-bold text-slate-800 dark:text-white">រូប Logo ផ្លូវការរបស់វិទ្យាល័យ</div>
          <p className="text-[13px] text-slate-500 dark:text-slate-400">ទំហំណែនាំ 512x512px ជាទម្រង់ PNG តម្លាភាព</p>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-[14px] font-semibold transition-all active:scale-95 cursor-pointer">
            <Upload className="w-4 h-4" />
            ផ្លាស់ប្តូរ Logo ថ្មី
            <input type="file" accept="image/*" className="hidden" onChange={() => showMsg('រូបភាព Logo ត្រូវបានធ្វើបច្ចុប្បន្នភាព!')} />
          </label>
        </div>
      </div>
    </div>
  );
};

export default LogoBranding;