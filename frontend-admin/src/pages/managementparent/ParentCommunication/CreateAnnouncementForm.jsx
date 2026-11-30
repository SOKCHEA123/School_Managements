import React, { useState } from 'react';
import { Send } from 'lucide-react';

const CreateAnnouncementForm = ({ onSendSuccess }) => {
  const [targetGroup, setTargetGroup] = useState('all');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const targetLabels = {
    all: 'សិស្សទាំងអស់',
    grade12: 'អាណាព្យាបាលថ្នាក់ទី ១២',
    grade11: 'អាណាព្យាបាលថ្នាក់ទី ១១',
    grade10: 'អាណាព្យាបាលថ្នាក់ទី ១០',
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newLog = {
      id: Date.now(),
      title,
      target: targetLabels[targetGroup] || targetGroup,
      content,
      date: new Date().toISOString().slice(0, 10),
      status: 'sent',
    };

    setTitle('');
    setContent('');

    if (onSendSuccess) {
      onSendSuccess(newLog);
    }
  };

  return (
    <div className="lg:col-span-2 bg-white dark:bg-[#1e293b] p-6 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Send className="w-4 h-4 text-blue-500" />
        <span>បង្កើតសារជូនដំណឹងថ្មី</span>
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block text-slate-700 dark:text-slate-300 mb-1">ផ្ញើទៅកាន់ក្រុមគោលដៅ</label>
          <select
            value={targetGroup}
            onChange={(e) => setTargetGroup(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
          >
            <option value="all">អាណាព្យាបាលទាំងអស់ (All Parents)</option>
            <option value="grade12">អាណាព្យាបាលថ្នាក់ទី ១២</option>
            <option value="grade11">អាណាព្យាបាលថ្នាក់ទី ១១</option>
            <option value="grade10">អាណាព្យាបាលថ្នាក់ទី ១០</option>
          </select>
        </div>

        <div>
          <label className="block text-slate-700 dark:text-slate-300 mb-1">ចំណងជើងសេចក្តីជូនដំណឹង *</label>
          <input
            type="text"
            required
            placeholder="ឧ. កិច្ចប្រជុំអាណាព្យាបាលសិស្ស..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-slate-700 dark:text-slate-300 mb-1">ខ្លឹមសារសារ *</label>
          <textarea
            required
            rows={5}
            placeholder="សរសេរខ្លឹមសារលម្អិតនៅទីនេះ..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
          />
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer transition-all"
        >
          <Send className="w-3.5 h-3.5" />
          <span>ផ្ញើសេចក្តីជូនដំណឹង</span>
        </button>
      </form>
    </div>
  );
};

export default CreateAnnouncementForm;