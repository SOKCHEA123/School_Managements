import { Atom, BookOpen, Globe, Sparkles } from 'lucide-react';

export const STREAM_CONFIG_MAP = {
  none: {
    key: 'academic.grade_levels.general',
    fallback: 'ទូទៅ',
    Icon: BookOpen,
    badgeClass:
      'bg-slate-100 text-slate-700 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-500/30',
    iconClass: 'text-slate-500 dark:text-slate-400',
  },
  science: {
    key: 'academic.grade_levels.science',
    fallback: 'វិទ្យាសាស្ត្រ',
    Icon: Atom,
    badgeClass:
      'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/25',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
  },
  social_science: {
    key: 'academic.grade_levels.social_science',
    fallback: 'សង្គមសាស្ត្រ',
    Icon: Globe,
    badgeClass:
      'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/25',
    iconClass: 'text-violet-600 dark:text-violet-400',
  },
};

export const getStreamMeta = (stream, t) => {
  const mapped = STREAM_CONFIG_MAP[stream];
  if (!mapped) {
    return {
      label: stream,
      Icon: Sparkles,
      badgeClass:
        'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/20',
      iconClass: 'text-blue-600 dark:text-blue-400',
    };
  }

  return {
    label: t(mapped.key, mapped.fallback),
    Icon: mapped.Icon,
    badgeClass: mapped.badgeClass,
    iconClass: mapped.iconClass,
  };
};