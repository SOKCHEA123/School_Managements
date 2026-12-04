import React, { useState } from 'react';
import { Shield, Key, Mail, Smartphone, ShieldCheck, Save, RefreshCw, Laptop, LogOut, MapPin, Clock, History, CheckCircle2 } from 'lucide-react';
import { settingsService } from '../../../services';

const SecuritySettings = ({ showMsg, inputClass, labelClass, cardClass, cardHeadClass, cardIconClass, cardTitleClass, saveBtnClass }) => {
  const [security, setSecurity] = useState({
    two_factor_enabled: false, two_factor_method: 'email',
    session_timeout_minutes: 60, force_logout_on_password_change: true, ip_whitelist: '',
  });
  const [saving, setSaving] = useState(false);

  // Mock data សម្រាប់ Session និង History (អ្នកអាចទាញពី API ពិត)
  const [activeSessions, setActiveSessions] = useState([
    { id: 1, device: 'Chrome on Windows', ip: '192.168.1.5', last_active: 'ម្សិលមិញ', is_current: true },
    { id: 2, device: 'Safari on iPhone', ip: '10.0.0.12', last_active: '២ ម៉ោងមុន', is_current: false },
  ]);
  const [loginHistory] = useState([
    { device: 'Chrome on Windows', ip: '192.168.1.5', time: '2026-11-11 08:30', status: 'success' },
    { device: 'Safari on iPhone', ip: '10.0.0.12', time: '2026-11-10 19:15', status: 'success' },
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updateSecuritySettings?.(security);
      showMsg('បានរក្សាទុកការកំណត់សុវត្ថិភាព!');
    } catch {
      showMsg('បរាជ័យក្នុងការរក្សាទុក!', true);
    } finally {
      setSaving(false);
    }
  };

  const handleRevokeSession = (id) => {
    if (!window.confirm('បញ្ចប់ Session នេះ?')) return;
    setActiveSessions((prev) => prev.filter((s) => s.id !== id));
    showMsg('បានបញ្ចប់ Session!');
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className={cardClass}>
        <div className={cardHeadClass}>
          <h3 className={cardTitleClass}>
            <span className={`${cardIconClass} bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20 text-emerald-500`}>
              <Shield className="w-3.5 h-3.5" />
            </span>
            សុវត្ថិភាពគណនី
          </h3>
        </div>
        <div className="p-5 space-y-5">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-[13.5px] font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Key className="w-4 h-4" /> ការផ្ទៀងផ្ទាត់ពីរជាន់ (2FA)
              </div>
              <p className="text-[12px] text-slate-500 mt-1">បន្ថែមស្រទាប់សុវត្ថិភាពមួយបន្ថែមទៀត</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={security.two_factor_enabled} onChange={(e) => setSecurity({ ...security, two_factor_enabled: e.target.checked })} className="sr-only peer" />
              <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-checked:bg-emerald-600 rounded-full transition-all after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Session Timeout (នាទី)</label>
              <input type="number" min="5" max="1440" value={security.session_timeout_minutes} onChange={(e) => setSecurity({ ...security, session_timeout_minutes: parseInt(e.target.value) || 60 })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>IP Whitelist (ដកឃ្លា ឬ ក្បៀស)</label>
              <input type="text" value={security.ip_whitelist} onChange={(e) => setSecurity({ ...security, ip_whitelist: e.target.value })} className={`${inputClass} font-mono`} placeholder="192.168.1.1, 10.0.0.0/24" />
            </div>
          </div>
        </div>
        <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button type="submit" disabled={saving} className={`${saveBtnClass} bg-emerald-600 hover:bg-emerald-700`}>
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            រក្សាទុក
          </button>
        </div>
      </form>

      {/* Active Sessions */}
      <div className={cardClass}>
        <div className={cardHeadClass}>
          <h3 className={cardTitleClass}><Laptop className="w-4 h-4" /> Active Sessions</h3>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
          {activeSessions.map((s) => (
            <div key={s.id} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Laptop className="w-4 h-4 text-slate-500" />
                <div>
                  <div className="text-[13px] font-semibold text-slate-800 dark:text-white">
                    {s.device} {s.is_current && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded ml-1">បច្ចុប្បន្ន</span>}
                  </div>
                  <div className="text-[11.5px] text-slate-500 flex items-center gap-2 mt-0.5">
                    <MapPin className="w-3 h-3" /> {s.ip} <Clock className="w-3 h-3 ml-1" /> {s.last_active}
                  </div>
                </div>
              </div>
              {!s.is_current && (
                <button onClick={() => handleRevokeSession(s.id)} className="text-[12px] font-semibold text-rose-600 hover:text-rose-700 px-2 py-1">
                  បញ្ចប់
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Login History */}
      <div className={cardClass}>
        <div className={cardHeadClass}>
          <h3 className={cardTitleClass}><History className="w-4 h-4" /> ប្រវត្តិ Login</h3>
        </div>
        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
          {loginHistory.map((h, i) => (
            <div key={i} className="p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <div>
                  <div className="text-[12.5px] font-medium text-slate-700 dark:text-slate-300">{h.device}</div>
                  <div className="text-[11px] text-slate-500 font-mono">{h.ip} · {h.time}</div>
                </div>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">{h.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SecuritySettings;