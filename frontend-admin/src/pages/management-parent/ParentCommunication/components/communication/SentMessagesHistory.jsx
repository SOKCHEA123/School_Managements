import React from 'react';
import { Inbox, Loader2, MessageSquare } from 'lucide-react';
import AnnouncementHistoryItem from './AnnouncementHistoryItem';

const SentMessagesHistory = ({ logs = [], loading = false }) => {
  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <span className="rounded-lg bg-violet-50 p-2 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
            <MessageSquare className="h-4 w-4" />
          </span>
          <span>ប្រវត្តិសារ</span>
        </h3>
        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
          {logs.length}
        </span>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-2 py-12 text-sm text-slate-400 dark:text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
          <span>កំពុងផ្ទុកប្រវត្តិសារ...</span>
        </div>
      ) : logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 py-12 text-slate-400 dark:border-slate-700 dark:text-slate-500">
          <Inbox className="h-8 w-8" />
          <p className="text-sm">មិនមានប្រវត្តិសារដែលត្រូវនឹងការស្វែងរកទេ</p>
        </div>
      ) : (
        <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
          {logs.map((log) => (
            <AnnouncementHistoryItem key={log.id} log={log} />
          ))}
        </div>
      )}
    </section>
  );
};

export default SentMessagesHistory;