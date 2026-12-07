import React from 'react';
import { CalendarDays, Megaphone } from 'lucide-react';

const AnnouncementHistoryItem = ({ log }) => {
  const audience = log.audience || log.target || log.target_group || 'អាណាព្យាបាលទាំងអស់';
  const date = String(log.published_at || log.created_at || log.date || '').slice(0, 10);
  const status = String(log.status || 'published').toLowerCase();
  
  const statusLabels = {
    draft: 'សេចក្តីព្រាង',
    sent: 'បានផ្ញើ',
    published: 'បានផ្សាយ',
  };
  const statusLabel = statusLabels[status] || 'បានផ្សាយ';

  return (
    <article className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 transition hover:border-blue-200 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-blue-800 dark:hover:bg-slate-800/70">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
          <Megaphone className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h4 className="line-clamp-2 text-sm font-bold text-slate-900 dark:text-white">
              {log.title || 'គ្មានចំណងជើង'}
            </h4>
            <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${
              status === 'draft'
                ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
            }`}>
              {statusLabel}
            </span>
          </div>
          {log.content && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {log.content}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2 py-1 font-medium dark:bg-slate-800">
              <Megaphone className="h-3 w-3 text-violet-500" />
              {audience}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono">
              <CalendarDays className="h-3.5 w-3.5" />
              {date || '-'}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};

export default AnnouncementHistoryItem;