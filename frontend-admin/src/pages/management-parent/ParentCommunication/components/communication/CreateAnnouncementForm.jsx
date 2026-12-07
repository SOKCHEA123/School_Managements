import React, { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';
// ⚠️ ពិនិត្យ Path ទៅកាន់ services ម្តងទៀត (រាប់តាមកម្រិត Folder)
import { communicationService } from '../../../../../services/communication';

const CreateAnnouncementForm = ({ onSendSuccess, onError }) => {
  const [targetGroup, setTargetGroup] = useState('all');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const targetLabels = {
    all: 'សិស្សទាំងអស់',
    grade12: 'អាណាព្យាបាលថ្នាក់ទី ១២',
    grade11: 'អាណាព្យាបាលថ្នាក់ទី ១១',
    grade10: 'អាណាព្យាបាលថ្នាក់ទី ១០',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        title,
        content,
        target: targetGroup, 
        status: 'sent', 
      };

      const response = await communicationService.createAnnouncement(payload);
      
      setTitle('');
      setContent('');
      
      if (onSendSuccess) {
        onSendSuccess(response?.data || response);
      }
    } catch (error) {
      console.error("Error sending announcement:", error);
      if (onError) {
        onError('❌ បរាជ័យក្នុងការផ្ញើសារ។ សូមព្យាយាមម្តងទៀត។');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="xl:col-span-2 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#1e293b]">
      <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
        <span className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
          <Send className="h-4 w-4" />
        </span>
        <span>បង្កើតសារជូនដំណឹងថ្មី</span>
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4 text-sm">
        <div>
          <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-300">ផ្ញើទៅកាន់ក្រុមគោលដៅ</label>
          <select
            value={targetGroup}
            onChange={(e) => setTargetGroup(e.target.value)}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white disabled:opacity-50"
          >
            <option value="all">អាណាព្យាបាលទាំងអស់ (All Parents)</option>
            <option value="grade12">អាណាព្យាបាលថ្នាក់ទី ១២</option>
            <option value="grade11">អាណាព្យាបាលថ្នាក់ទី ១១</option>
            <option value="grade10">អាណាព្យាបាលថ្នាក់ទី ១០</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-300">ចំណងជើងសេចក្តីជូនដំណឹង *</label>
          <input
            type="text"
            required
            disabled={isSubmitting}
            placeholder="ឧ. កិច្ចប្រជុំអាណាព្យាបាលសិស្ស..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white disabled:opacity-50"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-medium text-slate-700 dark:text-slate-300">ខ្លឹមសារសារ *</label>
          <textarea
            required
            rows={5}
            disabled={isSubmitting}
            placeholder="សរសេរខ្លឹមសារលម្អិតនៅទីនេះ..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white disabled:opacity-50"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-70 disabled:active:scale-100"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>កំពុងផ្ញើ...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>ផ្ញើសេចក្តីជូនដំណឹង</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default CreateAnnouncementForm;