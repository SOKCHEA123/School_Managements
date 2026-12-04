import React from 'react';

const AnnouncementHistoryItem = ({ log }) => {
  return (
    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#252d52] border border-slate-200/60 dark:border-[#353d6b] space-y-1">
      <div className="font-bold text-xs text-slate-900 dark:text-white">{log.title}</div>
      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span>{log.target}</span>
        <span className="font-mono">{log.date}</span>
      </div>
    </div>
  );
};

export default AnnouncementHistoryItem;