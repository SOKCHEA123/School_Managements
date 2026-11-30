import React from 'react';
import { MessageSquare } from 'lucide-react';
import AnnouncementHistoryItem from './AnnouncementHistoryItem';

const SentMessagesHistory = ({ logs = [] }) => {
  return (
    <div className="bg-white dark:bg-[#1e293b] p-6 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <MessageSquare className="w-4 h-4 text-violet-500" />
        <span>ប្រវត្តិសារដែលបានផ្ញើ</span>
      </h3>

      <div className="space-y-3">
        {logs.map((log) => (
          <AnnouncementHistoryItem key={log.id} log={log} />
        ))}
      </div>
    </div>
  );
};

export default SentMessagesHistory;