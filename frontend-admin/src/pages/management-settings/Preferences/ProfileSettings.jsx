import React, { useState, useEffect } from 'react';
import { User, Lock, Save, RefreshCw, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { settingsService } from '../../../services';

const ProfileSettings = ({ initialProfile, showMsg, inputClass, labelClass, cardClass, cardHeadClass, cardIconClass, cardTitleClass, saveBtnClass }) => {
  const [profile, setProfile] = useState({ name: '', email: '', phone: '' });
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '', new_password_confirmation: '' });
  const [showPwd, setShowPwd] = useState({ current: false, new: false, confirm: false });
  
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (initialProfile) setProfile(initialProfile);
  }, [initialProfile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await settingsService.updateProfile(profile);
      showMsg('បានធ្វើបច្ចុប្បន្នភាព Profile ដោយជោគជ័យ!');
    } catch {
      showMsg('បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាព Profile!', true);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.new_password_confirmation) {
      return showMsg('ពាក្យសម្ងាត់ផ្ទៀងផ្ទាត់មិនត្រូវគ្នាទេ!', true);
    }
    if (passwords.new_password.length < 8) {
      return showMsg('ពាក្យសម្ងាត់ថ្មីត្រូវមានយ៉ាងតិច ៨ តួអក្សរ!', true);
    }
    
    setSavingPwd(true);
    try {
      await settingsService.changePassword(passwords);
      showMsg('បានផ្លាស់ប្តូរពាក្យសម្ងាត់ដោយជោគជ័យ!');
      setPasswords({ current_password: '', new_password: '', new_password_confirmation: '' });
    } catch {
      showMsg('បរាជ័យក្នុងការផ្លាស់ប្តូរពាក្យសម្ងាត់!', true);
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSaveProfile} className={cardClass}>
        <div className={cardHeadClass}>
          <h3 className={cardTitleClass}>
            <span className={`${cardIconClass} bg-blue-50 dark:bg-blue-500/10 border-blue-100 dark:border-blue-500/20 text-blue-500`}>
              <User className="w-3.5 h-3.5" />
            </span>
            ព័ត៌មានគណនីផ្ទាល់ខ្លួន
          </h3>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>ឈ្មោះ</label>
            <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>អ៊ីមែល</label>
            <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className={`${inputClass} font-mono`} />
          </div>
          <div>
            <label className={labelClass}>លេខទូរស័ព្ទ</label>
            <input type="tel" value={profile.phone || ''} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className={`${inputClass} font-mono`} />
          </div>
        </div>
        <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button type="submit" disabled={savingProfile} className={`${saveBtnClass} bg-blue-600 hover:bg-blue-700`}>
            {savingProfile ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            រក្សាទុក Profile
          </button>
        </div>
      </form>

      <form onSubmit={handleChangePassword} className={cardClass}>
        <div className={cardHeadClass}>
          <h3 className={cardTitleClass}>
            <span className={`${cardIconClass} bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20 text-emerald-500`}>
              <Lock className="w-3.5 h-3.5" />
            </span>
            ប្តូរពាក្យសម្ងាត់
          </h3>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { key: 'current_password', label: 'ពាក្យសម្ងាត់បច្ចុប្បន្ន', showKey: 'current' },
            { key: 'new_password', label: 'ពាក្យសម្ងាត់ថ្មី', showKey: 'new' },
            { key: 'new_password_confirmation', label: 'ផ្ទៀងផ្ទាត់ពាក្យសម្ងាត់ថ្មី', showKey: 'confirm' },
          ].map((f) => (
            <div key={f.key}>
              <label className={labelClass}>{f.label}</label>
              <div className="relative">
                <input
                  type={showPwd[f.showKey] ? 'text' : 'password'}
                  required
                  value={passwords[f.key]}
                  onChange={(e) => setPasswords({ ...passwords, [f.key]: e.target.value })}
                  className={`${inputClass} pr-10`}
                />
                <button type="button" onClick={() => setShowPwd((p) => ({ ...p, [f.showKey]: !p[f.showKey] }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPwd[f.showKey] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button type="submit" disabled={savingPwd} className={`${saveBtnClass} bg-emerald-600 hover:bg-emerald-700`}>
            {savingPwd ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            ប្តូរពាក្យសម្ងាត់
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileSettings;