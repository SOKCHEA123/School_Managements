import React, { useState, useEffect } from 'react';
import { Sun, Moon, Monitor, Palette, Check, Sparkles } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

const THEME_OPTIONS = [
  {
    id: 'light',
    label: 'ភ្លឺ (Light)',
    description: 'ផ្ទៃភ្លឺស្អាត សមស្របសម្រាប់ធ្វើការពេលថ្ងៃ',
    icon: Sun,
  },
  {
    id: 'dark',
    label: 'ងងឹត (Dark)',
    description: 'កាត់បន្ថយពន្លឺចាំងភ្នែក សមស្របពេលយប់',
    icon: Moon,
  },
  {
    id: 'system',
    label: 'តាមប្រព័ន្ធ (System)',
    description: 'កំណត់ស្វ័យប្រវត្តិតាមការកំណត់ឧបករណ៍',
    icon: Monitor,
  },
];

const ACCENT_COLORS = [
  { name: 'Blue', hex: '#2563eb' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Red', hex: '#dc2626' },
  { name: 'Violet', hex: '#7c3aed' },
  { name: 'Orange', hex: '#ea580c' },
  { name: 'Cyan', hex: '#0891b2' },
  { name: 'Pink', hex: '#db2777' },
  { name: 'Lime', hex: '#65a30d' },
];

const ThemeSettings = ({ cardClass, cardHeadClass, cardIconClass, cardTitleClass }) => {
  const { theme, setTheme } = useApp();
  const [themeChoice, setThemeChoice] = useState(theme || 'light');
  const [accentColor, setAccentColor] = useState('#2563eb');

  useEffect(() => {
    if (theme) {
      setThemeChoice(theme);
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent-color', accentColor);
  }, [accentColor]);

  const handleThemeChange = (choice) => {
    setThemeChoice(choice);
    if (setTheme) setTheme(choice);
  };

  const handleAccentChange = (color) => {
    setAccentColor(color);
    document.documentElement.style.setProperty('--accent-color', color);
  };

  return (
    <div className="space-y-6">
      {/* Theme Selection Card */}
      <section className={cardClass}>
        <div className={cardHeadClass}>
          <div className="flex items-center justify-between gap-2">
            <h3 className={cardTitleClass}>
              <span
                className={`${cardIconClass} bg-violet-50 dark:bg-violet-500/10 border-violet-200/70 dark:border-violet-500/20 text-violet-600 dark:text-violet-400`}
              >
                <Sun className="w-3.5 h-3.5" />
              </span>
              រូបរាងប្រព័ន្ធ (Theme)
            </h3>
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 capitalize">
              {themeChoice}
            </span>
          </div>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {THEME_OPTIONS.map((t) => {
            const Icon = t.icon;
            const active = themeChoice === t.id;

            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleThemeChange(t.id)}
                className={`group relative flex flex-col items-start text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                  active
                    ? 'border-blue-600 dark:border-blue-500 bg-blue-50/60 dark:bg-blue-500/10 shadow-sm ring-1 ring-blue-600/20 dark:ring-blue-400/20'
                    : 'border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50/70 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="w-full flex items-center justify-between mb-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-colors ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200/70 dark:border-slate-700 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  {active && (
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-white">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </span>
                  )}
                </div>

                <div className="text-[13.5px] font-bold text-slate-800 dark:text-slate-100">
                  {t.label}
                </div>
                <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400 mt-1">
                  {t.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Accent Color Card */}
      <section className={cardClass}>
        <div className={cardHeadClass}>
          <div className="flex items-center justify-between gap-2">
            <h3 className={cardTitleClass}>
              <span
                className={`${cardIconClass} bg-pink-50 dark:bg-pink-500/10 border-pink-200/70 dark:border-pink-500/20 text-pink-600 dark:text-pink-400`}
              >
                <Palette className="w-3.5 h-3.5" />
              </span>
              ពណ៌សំខាន់ (Accent Color)
            </h3>

            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: accentColor }}
              />
              <span className="text-[11px] font-mono font-medium uppercase text-slate-700 dark:text-slate-200">
                {accentColor}
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-5">
          <div className="flex flex-wrap items-center gap-3.5">
            {ACCENT_COLORS.map((c) => {
              const isSelected = accentColor.toLowerCase() === c.hex.toLowerCase();
              return (
                <button
                  key={c.hex}
                  type="button"
                  title={`${c.name} (${c.hex})`}
                  aria-label={`${c.name} ${c.hex}`}
                  aria-pressed={isSelected}
                  onClick={() => handleAccentChange(c.hex)}
                  className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-400 dark:focus-visible:ring-offset-slate-900 ${
                    isSelected
                      ? 'scale-110 ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 shadow-md'
                      : 'opacity-90 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                >
                  {isSelected && <Check className="w-4 h-4 text-white stroke-[2.75] drop-shadow-xs" />}
                </button>
              );
            })}

            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-0.5 hidden sm:block" />

            {/* Custom Color Picker */}
            <label
              title="ជ្រើសរើសពណ៌ផ្ទាល់ខ្លួន"
              className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-dashed border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500 bg-slate-50/70 dark:bg-slate-800/50 cursor-pointer transition-colors"
            >
              <input
                type="color"
                value={accentColor}
                onChange={(e) => handleAccentChange(e.target.value)}
                aria-label="ជ្រើសរើសពណ៌ផ្ទាល់ខ្លួន"
                className="sr-only"
              />
              <span
                className="w-5 h-5 rounded-full border border-black/10 dark:border-white/20 shrink-0"
                style={{ backgroundColor: accentColor }}
              />
              <span className="text-[12px] font-medium text-slate-600 dark:text-slate-300">
                Custom
              </span>
            </label>
          </div>

          {/* Subtle Live Preview Strip */}
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/50 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-[12px] font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" style={{ color: accentColor }} />
                <span>ឧទាហរណ៍បង្ហាញពណ៌សំខាន់ (Preview)</span>
              </div>
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                ពណ៌នេះនឹងប្រើសម្រាប់ Button, Link និង Highlight ក្នុងប្រព័ន្ធ
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <span
                className="text-[12px] font-medium px-2.5 py-1 rounded-md"
                style={{
                  backgroundColor: `${accentColor}18`,
                  color: accentColor,
                }}
              >
                Badge
              </span>
              <button
                type="button"
                onClick={() => handleAccentChange(accentColor)}
                className="text-[12px] font-semibold text-white px-3.5 py-1.5 rounded-lg shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: accentColor }}
              >
                Sample Button
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ThemeSettings;