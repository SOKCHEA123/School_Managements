import React from 'react';
import { Globe, Check, Languages, Calendar, Type } from 'lucide-react';

const LANGUAGE_OPTIONS = [
  {
    code: 'KH',
    label: 'ភាសាខ្មែរ (Khmer)',
    badgeText: 'លំនាំដើម',
    description: 'ប្រើប្រាស់ពុម្ពអក្សរខ្មែរ និងទម្រង់កាលបរិច្ឆេទជាតិ',
    flagUrl: 'https://flagcdn.com/w40/kh.png',
    flagAlt: 'Cambodia Flag',
    accentBg: 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/70 dark:border-emerald-500/20',
  },
  {
    code: 'EN',
    label: 'English',
    badgeText: 'International',
    description: 'International language interface and standard formatting',
    flagUrl: 'https://flagcdn.com/w40/us.png',
    flagAlt: 'United States Flag',
    accentBg: 'bg-sky-50 dark:bg-sky-500/10 border-sky-200/70 dark:border-sky-500/20',
  },
];

const LanguageSettings = ({
  lang,
  setLang,
  cardClass,
  cardHeadClass,
  cardIconClass,
  cardTitleClass,
}) => {
  const currentLang = lang || 'KH';

  return (
    <section className={cardClass}>
      {/* Card Header */}
      <div className={`${cardHeadClass} flex flex-wrap items-center justify-between gap-3`}>
        <h3 className={cardTitleClass}>
          <span
            className={`${cardIconClass} bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/70 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400`}
          >
            <Globe className="w-3.5 h-3.5" />
          </span>
          ការកំណត់ភាសាប្រព័ន្ធ
        </h3>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300">
          <Languages className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{currentLang === 'KH' ? 'ភាសាខ្មែរ (KH)' : 'English (EN)'}</span>
        </span>
      </div>

      {/* Language Options Grid */}
      <div className="p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LANGUAGE_OPTIONS.map((item) => {
            const active = currentLang === item.code;

            return (
              <button
                key={item.code}
                type="button"
                aria-pressed={active}
                onClick={() => setLang && setLang(item.code)}
                className={`group relative flex flex-col justify-between text-left p-4 sm:p-5 rounded-xl border transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                  active
                    ? 'border-blue-600 dark:border-blue-500 bg-blue-50/60 dark:bg-blue-500/10 shadow-sm ring-1 ring-blue-600/20 dark:ring-blue-400/20'
                    : 'border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50/70 dark:hover:bg-slate-800/50'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${item.accentBg}`}
                      >
                        <img
                          src={item.flagUrl}
                          alt={item.flagAlt}
                          className="w-6 h-4 rounded-[3px] object-cover shadow-2xs"
                        />
                      </span>

                      <div>
                        <div className="text-[14px] font-bold text-slate-800 dark:text-slate-100">
                          {item.label}
                        </div>
                        <span
                          className={`inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            item.code === 'KH'
                              ? 'bg-emerald-100/80 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-sky-100/80 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300'
                          }`}
                        >
                          {item.badgeText}
                        </span>
                      </div>
                    </div>

                    {active ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-semibold shrink-0 shadow-2xs">
                        <Check className="w-3 h-3 stroke-[2.75]" />
                        <span>កំពុងប្រើ</span>
                      </span>
                    ) : (
                      <span className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600 group-hover:border-blue-400 transition-colors shrink-0 mt-0.5" />
                    )}
                  </div>

                  <p className="text-[12.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Helpful Info Strip */}
        <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/50 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[12px] text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Type className="w-3.5 h-3.5 text-violet-500 dark:text-violet-400 shrink-0" />
            <span>ផ្លាស់ប្តូរពុម្ពអក្សរ និងស្លាកឈ្មោះមុខងារក្នុងប្រព័ន្ធ</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
            <span>
              ទម្រង់កាលបរិច្ឆេទ៖{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                {currentLang === 'KH' ? 'ខ្មែរ / DD-MM-YYYY' : 'English / MM-DD-YYYY'}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LanguageSettings;