import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, Search, Users } from 'lucide-react';
import { communicationService } from '../../../../services/communication';
import CreateAnnouncementForm from '../components/communication/CreateAnnouncementForm';
import SentMessagesHistory from '../components/communication/SentMessagesHistory';

const ParentCommunicationPage = () => {
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('__all__');

  const showMsg = useCallback((msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  }, []);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await communicationService.getAnnouncements();
      const list = res?.data || (Array.isArray(res) ? res : []);
      setRecentLogs(Array.isArray(list) ? list : []);
    } catch {
      setRecentLogs([]);
      showMsg('❌ បរាជ័យក្នុងការទាញយកប្រវត្តិសារ');
    } finally {
      setLoading(false);
    }
  }, [showMsg]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleSendSuccess = (newLog) => {
    // បើ API ត្រឡប់ Object ថ្មីមក យើងដាក់វានៅលើគេ
    if (newLog && newLog.id) {
      setRecentLogs((prev) => [newLog, ...prev]);
    } else {
      // បើទិន្នន័យត្រឡប់មកមិនពេញលេញ គ្រាន់តែទាញយកថ្មីពី API ម្តងទៀតដើម្បីឱ្យប្រាកដ
      fetchLogs(); 
    }
    showMsg('✅ បានផ្ញើសារជូនដំណឹងទៅកាន់អាណាព្យាបាលដោយជោគជ័យ!');
  };

  const handleSendError = (errorMsg) => {
    showMsg(errorMsg);
  };

  const filteredLogs = useMemo(() => {
    const query = historySearch.trim().toLowerCase();
    return recentLogs.filter((log) => {
      const audience = String(log.target_group || log.target || log.audience || 'all').toLowerCase();
      const matchesAudience = audienceFilter === '__all__' || audience === audienceFilter;
      const searchableText = [
        log.title,
        log.content,
        log.message,
        log.status,
        audience,
      ].map((value) => String(value || '').toLowerCase());
      const matchesSearch = !query || searchableText.some((value) => value.includes(query));
      return matchesAudience && matchesSearch;
    });
  }, [recentLogs, historySearch, audienceFilter]);

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200">
      <header className="flex items-center gap-3">
        <span className="rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-blue-600 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400">
          <Bell className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            ការទំនាក់ទំនងអាណាព្យាបាល
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            ផ្ញើសារជូនដំណឹង និងមើលប្រវត្តិសារដែលបានផ្ញើ
          </p>
        </div>
      </header>

      {message && (
        <div
          role="status"
          className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300"
        >
          {message}
        </div>
      )}

      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#1e293b] sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={historySearch}
            onChange={(event) => setHistorySearch(event.target.value)}
            placeholder="ស្វែងរកក្នុងប្រវត្តិសារ..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <Users className="h-4 w-4 text-blue-500" />
          <span>ក្រុមអ្នកទទួល</span>
          <select
            value={audienceFilter}
            onChange={(event) => setAudienceFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="__all__">ទាំងអស់</option>
            <option value="all">សិស្សទាំងអស់</option>
            <option value="grade12">អាណាព្យាបាលថ្នាក់ទី ១២</option>
            <option value="grade11">អាណាព្យាបាលថ្នាក់ទី ១១</option>
            <option value="grade10">អាណាព្យាបាលថ្នាក់ទី ១០</option>
          </select>
        </label>
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <CreateAnnouncementForm
          onSendSuccess={handleSendSuccess}
          onError={handleSendError}
        />
        <SentMessagesHistory
          logs={filteredLogs}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default ParentCommunicationPage;