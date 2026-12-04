import React, { useState } from 'react';
import { Mail, Send, MessageSquare, Bell, Save, RefreshCw, CheckCircle2 } from 'lucide-react';
import { settingsService } from '../../../services';

const TOGGLE_STYLES = {
  blue: 'peer-checked:bg-blue-600 peer-focus-visible:ring-blue-500/40',
  sky: 'peer-checked:bg-sky-600 peer-focus-visible:ring-sky-500/40',
  amber: 'peer-checked:bg-amber-500 peer-focus-visible:ring-amber-500/40',
};

const Toggle = ({ checked, onChange, color = 'blue', label = 'Toggle notification' }) => (
  <label className="relative inline-flex items-center cursor-pointer select-none">
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      aria-label={label}
      className="sr-only peer"
    />
    <div
      className={`w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus-visible:ring-2 rounded-full transition-colors duration-200 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:shadow-xs after:transition-transform after:duration-200 peer-checked:after:translate-x-5 ${
        TOGGLE_STYLES[color] || TOGGLE_STYLES.blue
      }`}
    />
  </label>
);

const StatusBadge = ({ enabled }) => (
  <span
    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
      enabled
        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-500/20'
        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200/70 dark:border-slate-700'
    }`}
  >
    {enabled ? 'កំពុងដំណើរការ' : 'បានបិទ'}
  </span>
);

const EVENT_ITEMS = [
  {
    key: 'notify_on_attendance',
    label: 'អវត្តមានសិស្ស',
    description: 'ជូនដំណឹងទៅអាណាព្យាបាលនៅពេលសិស្សអវត្តមាន ឬមកយឺត',
  },
  {
    key: 'notify_on_grade',
    label: 'ពិន្ទុចេញថ្មី',
    description: 'ជូនដំណឹងនៅពេលប្រកាសលទ្ធផលប្រឡង ឬពិន្ទុប្រចាំខែ',
  },
  {
    key: 'notify_on_payment',
    label: 'ការបង់ថ្លៃសិក្សា',
    description: 'ជូនដំណឹងបញ្ជាក់ការទូទាត់ ឬរំលឹកកាលបរិច្ឆេទបង់ប្រាក់',
  },
];

const NotificationSettings = ({
  showMsg,
  inputClass,
  labelClass,
  cardClass,
  cardHeadClass,
  cardIconClass,
  cardTitleClass,
  saveBtnClass,
}) => {
  const [notifications, setNotifications] = useState({
    email_enabled: true,
    email_from: 'noreply@snoulhighschool.edu.kh',
    telegram_enabled: false,
    telegram_bot_token: '',
    telegram_chat_id: '',
    sms_enabled: false,
    sms_provider: 'cellcard',
    sms_api_key: '',
    notify_on_attendance: true,
    notify_on_grade: true,
    notify_on_payment: true,
  });

  const [saving, setSaving] = useState(false);
  const [testingChannel, setTestingChannel] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updateNotificationSettings?.(notifications);
      showMsg('បានរក្សាទុកការកំណត់ជូនដំណឹង!');
    } catch {
      showMsg('បរាជ័យ!', true);
    } finally {
      setSaving(false);
    }
  };

  const handleTestNotification = async (channel) => {
    setTestingChannel(channel);
    try {
      await settingsService.testNotification?.(channel, notifications);
      showMsg(`បានផ្ញើសារសាកល្បងតាម ${channel.toUpperCase()} ដោយជោគជ័យ!`);
    } catch {
      showMsg(`បរាជ័យក្នុងការផ្ញើតាម ${channel.toUpperCase()}!`, true);
    } finally {
      setTestingChannel(null);
    }
  };

  const renderTestButton = (channel, colorClass) => {
    const isTesting = testingChannel === channel;
    return (
      <button
        type="button"
        disabled={isTesting}
        onClick={() => handleTestNotification(channel)}
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-[12.5px] font-semibold transition-all cursor-pointer disabled:opacity-60 ${colorClass}`}
      >
        {isTesting ? (
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Send className="w-3.5 h-3.5" />
        )}
        <span>{isTesting ? 'កំពុងផ្ញើសាកល្បង...' : 'ផ្ញើសារសាកល្បង'}</span>
      </button>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Email */}
      <section className={cardClass}>
        <div className={`${cardHeadClass} flex items-center justify-between gap-3`}>
          <h3 className={cardTitleClass}>
            <span
              className={`${cardIconClass} bg-blue-50 dark:bg-blue-500/10 border-blue-200/70 dark:border-blue-500/20 text-blue-600 dark:text-blue-400`}
            >
              <Mail className="w-3.5 h-3.5" />
            </span>
            ការជូនដំណឹងតាម Email
          </h3>
          <div className="flex items-center gap-3">
            <StatusBadge enabled={notifications.email_enabled} />
            <Toggle
              checked={notifications.email_enabled}
              onChange={(e) =>
                setNotifications({ ...notifications, email_enabled: e.target.checked })
              }
              color="blue"
              label="បើកឬបិទការជូនដំណឹងតាម Email"
            />
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className={labelClass}>Email អ្នកផ្ញើ (From)</label>
            <input
              type="email"
              value={notifications.email_from}
              onChange={(e) =>
                setNotifications({ ...notifications, email_from: e.target.value })
              }
              className={inputClass}
              placeholder="noreply@school.edu.kh"
            />
          </div>

          <div className="pt-1 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
              សាកល្បងផ្ញើអ៊ីមែលទៅកាន់អាសយដ្ឋានកំណត់
            </span>
            {renderTestButton(
              'email',
              'border-blue-200 dark:border-blue-500/30 bg-blue-50/60 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-500/20'
            )}
          </div>
        </div>
      </section>

      {/* Telegram */}
      <section className={cardClass}>
        <div className={`${cardHeadClass} flex items-center justify-between gap-3`}>
          <h3 className={cardTitleClass}>
            <span
              className={`${cardIconClass} bg-sky-50 dark:bg-sky-500/10 border-sky-200/70 dark:border-sky-500/20 text-sky-600 dark:text-sky-400`}
            >
              <Send className="w-3.5 h-3.5" />
            </span>
            ការជូនដំណឹងតាម Telegram Bot
          </h3>
          <div className="flex items-center gap-3">
            <StatusBadge enabled={notifications.telegram_enabled} />
            <Toggle
              checked={notifications.telegram_enabled}
              onChange={(e) =>
                setNotifications({ ...notifications, telegram_enabled: e.target.checked })
              }
              color="sky"
              label="បើកឬបិទការជូនដំណឹងតាម Telegram Bot"
            />
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Bot Token</label>
              <input
                type="password"
                value={notifications.telegram_bot_token}
                onChange={(e) =>
                  setNotifications({ ...notifications, telegram_bot_token: e.target.value })
                }
                className={`${inputClass} font-mono`}
                placeholder="1234567890:ABC-DEF..."
              />
            </div>
            <div>
              <label className={labelClass}>Chat ID / Channel ID</label>
              <input
                type="text"
                value={notifications.telegram_chat_id}
                onChange={(e) =>
                  setNotifications({ ...notifications, telegram_chat_id: e.target.value })
                }
                className={`${inputClass} font-mono`}
                placeholder="-1001234567890"
              />
            </div>
          </div>

          <div className="pt-1 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
              ត្រូវប្រាកដថា Bot ត្រូវបានបញ្ចូលទៅក្នុង Group/Channel រួចហើយ
            </span>
            {renderTestButton(
              'telegram',
              'border-sky-200 dark:border-sky-500/30 bg-sky-50/60 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-100/70 dark:hover:bg-sky-500/20'
            )}
          </div>
        </div>
      </section>

      {/* SMS */}
      <section className={cardClass}>
        <div className={`${cardHeadClass} flex items-center justify-between gap-3`}>
          <h3 className={cardTitleClass}>
            <span
              className={`${cardIconClass} bg-amber-50 dark:bg-amber-500/10 border-amber-200/70 dark:border-amber-500/20 text-amber-600 dark:text-amber-400`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
            </span>
            ការជូនដំណឹងតាម SMS
          </h3>
          <div className="flex items-center gap-3">
            <StatusBadge enabled={notifications.sms_enabled} />
            <Toggle
              checked={notifications.sms_enabled}
              onChange={(e) =>
                setNotifications({ ...notifications, sms_enabled: e.target.checked })
              }
              color="amber"
              label="បើកឬបិទការជូនដំណឹងតាម SMS"
            />
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>SMS Provider</label>
              <select
                value={notifications.sms_provider}
                onChange={(e) =>
                  setNotifications({ ...notifications, sms_provider: e.target.value })
                }
                className={inputClass}
              >
                <option value="cellcard">Cellcard</option>
                <option value="smart">Smart Axiata</option>
                <option value="metfone">Metfone</option>
                <option value="twilio">Twilio</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>API Key</label>
              <input
                type="password"
                value={notifications.sms_api_key}
                onChange={(e) =>
                  setNotifications({ ...notifications, sms_api_key: e.target.value })
                }
                className={`${inputClass} font-mono`}
                placeholder="••••••••••••••••"
              />
            </div>
          </div>

          <div className="pt-1 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
              ការផ្ញើសារ SMS អាចគិតថ្លៃតាមកញ្ចប់សេវាកម្មរបស់ Provider
            </span>
            {renderTestButton(
              'sms',
              'border-amber-200 dark:border-amber-500/30 bg-amber-50/60 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-100/70 dark:hover:bg-amber-500/20'
            )}
          </div>
        </div>
      </section>

      {/* Events */}
      <section className={cardClass}>
        <div className={`${cardHeadClass} flex items-center justify-between`}>
          <h3 className={cardTitleClass}>
            <span
              className={`${cardIconClass} bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200/70 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400`}
            >
              <Bell className="w-3.5 h-3.5" />
            </span>
            ព្រឹត្តិការណ៍ដែលត្រូវជូនដំណឹង
          </h3>
          <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
            ជ្រើសរើសករណីផ្ញើដំណឹង
          </span>
        </div>

        <div className="p-5 space-y-2.5">
          {EVENT_ITEMS.map((ev) => {
            const checked = Boolean(notifications[ev.key]);
            return (
              <label
                key={ev.key}
                className={`flex items-center justify-between gap-4 p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  checked
                    ? 'border-blue-200/80 dark:border-blue-500/20 bg-blue-50/40 dark:bg-blue-500/5'
                    : 'border-slate-200/70 dark:border-slate-800 hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-slate-800 dark:text-slate-100">
                      {ev.label}
                    </span>
                    {checked && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-[12px] text-slate-500 dark:text-slate-400">
                    {ev.description}
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    setNotifications({ ...notifications, [ev.key]: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-blue-600 cursor-pointer shrink-0"
                />
              </label>
            );
          })}
        </div>
      </section>

      {/* Submit Action */}
      <div className="flex items-center justify-end pt-1">
        <button
          type="submit"
          disabled={saving}
          className={`${saveBtnClass} inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-xl shadow-sm transition-all cursor-pointer`}
        >
          {saving ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{saving ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកការកំណត់ជូនដំណឹង'}</span>
        </button>
      </div>
    </form>
  );
};

export default NotificationSettings;