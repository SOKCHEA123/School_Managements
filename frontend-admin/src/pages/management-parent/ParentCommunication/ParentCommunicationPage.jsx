import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import CreateAnnouncementForm from './CreateAnnouncementForm';
import SentMessagesHistory from './SentMessagesHistory';

const INITIAL_LOGS = [
  { id: 1, title: 'ជូនដំណឹងអំពីការប្រឡងឆមាសទី ១', target: 'សិស្សទាំងអស់', date: '2026-11-10', status: 'sent' },
  { id: 2, title: 'កិច្ចប្រជុំអាណាព្យាបាលសិស្សថ្នាក់ទី ១២', target: 'អាណាព្យាបាលថ្នាក់ទី ១២', date: '2026-11-05', status: 'sent' },
  { id: 3, title: 'ការបង់ថ្លៃសិក្សាឆមាសថ្មី', target: 'សិស្សមិនទាន់ទូទាត់', date: '2026-10-28', status: 'sent' },
];

const ParentCommunicationPage = () => {
  const [recentLogs, setRecentLogs] = useState(INITIAL_LOGS);
  const [message, setMessage] = useState('');

  const handleSendSuccess = (newLog) => {
    setRecentLogs((prev) => [newLog, ...prev]);
    setMessage('✅ បានផ្ញើសារជូនដំណឹងទៅកាន់អាណាព្យាបាលដោយជោគជ័យ!');
    setTimeout(() => setMessage(''), 4000);
  };

  return (
    <div className="space-y-6 font-khmer">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-violet-500/10 text-violet-500">
            <Bell className="w-5 h-5" />
          </span>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">
            ទំនាក់ទំនងអាណាព្យាបាល (Parent Communication)
          </h1>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          ផ្ញើសារជូនដំណឹង សេចក្តីប្រកាសបន្ទាន់ និងព័ត៌មានសិក្សាទៅកាន់អាណាព្យាបាល
        </p>
      </div>

      {message && (
        <div className="p-4 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
          {message}
        </div>
      )}

      {/* Broadcast Form & History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <CreateAnnouncementForm onSendSuccess={handleSendSuccess} />
        <SentMessagesHistory logs={recentLogs} />
      </div>
    </div>
  );
};

export default ParentCommunicationPage;