import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Building, Globe, Database, User, Palette, CalendarDays, 
  Settings as GearIcon, Bell, Shield, AlertTriangle, Sun
} from 'lucide-react';
import { settingsService } from '../../../services';
import { useApp } from '../../../context/AppContext';// កែ Path

// Import Components
import SchoolInfo from '../School/SchoolInfo';
import LogoBranding from '../School/LogoBranding';
import LanguageSettings from '../Preferences/LanguageSettings';
import AcademicSettings from '../Preferences/AcademicSettings';
import ProfileSettings from '../Preferences/ProfileSettings';
import DatabaseBackup from '../Data/DatabaseBackup';
import ThemeSettings from '../Preferences/ThemeSettings';
import NotificationSettings from '../Preferences/NotificationSettings';
import SecuritySettings from '../Preferences/SecuritySettings';
import DangerZone from '../Data/DangerZone';

const Settings = ({ defaultTab }) => {
  const { lang, setLang } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || defaultTab || 'info';

  const [loading, setLoading] = useState(true);
  const [savedMsg, setSavedMsg] = useState({ text: '', type: '' });
  const [initialData, setInitialData] = useState({});

  const showMsg = (text, isError = false) => {
    setSavedMsg({ text, type: isError ? 'error' : 'success' });
    setTimeout(() => setSavedMsg({ text: '', type: '' }), 3500);
  };

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const [infoRes, bRes, profRes, acadRes] = await Promise.all([
          settingsService.getSchoolInfo(),
          settingsService.getBackupHistory(),
          settingsService.getProfile(),
          settingsService.getAcademicSettings?.(),
        ]);
        
        setInitialData({
          schoolInfo: infoRes,
          backupHistory: bRes?.history || [],
          profile: profRes,
          academic: acadRes
        });
      } catch {
        // Ignore
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  // Utility Classes
  const inputClass = "w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-[14px] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all";
  const labelClass = "block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5";
  const cardClass = "bg-white dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-200";
  const cardHeadClass = "p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20";
  const cardIconClass = "p-1.5 rounded-lg border shrink-0";
  const cardTitleClass = "text-[14px] font-bold text-slate-900 dark:text-white flex items-center gap-2";
  const saveBtnClass = "flex items-center gap-2 px-5 py-2.5 text-white rounded-xl text-[14px] font-semibold shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

  const commonProps = { showMsg, inputClass, labelClass, cardClass, cardHeadClass, cardIconClass, cardTitleClass, saveBtnClass };

  const tabs = [
    { id: 'info', label: 'ព័ត៌មានវិទ្យាល័យ', icon: Building },
    { id: 'branding', label: 'Logo & ស្លាកសញ្ញា', icon: Palette },
    { id: 'language', label: 'ភាសា', icon: Globe },
    { id: 'academic', label: 'ការកំណត់ការសិក្សា', icon: CalendarDays },
    { id: 'theme', label: 'រូបរាង & Theme', icon: Sun },
    { id: 'notifications', label: 'ការជូនដំណឹង', icon: Bell },
    { id: 'security', label: 'សុវត្ថិភាព', icon: Shield },
    { id: 'backup', label: 'ការបម្រុងទុក', icon: Database },
    { id: 'profile', label: 'គណនី Profile', icon: User },
    { id: 'danger', label: 'Danger Zone', icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6 font-khmer transition-colors duration-200 min-h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 shadow-sm border border-blue-100 dark:border-blue-500/20">
              <GearIcon className="w-5 h-5 drop-shadow-[0_0_6px_rgba(59,130,246,0.5)]" strokeWidth={2} />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
              ការកំណត់ប្រព័ន្ធ
            </h1>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-[#1e293b] p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            const isDanger = tab.id === 'danger';
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSearchParams({ tab: tab.id })}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-200 shrink-0 cursor-pointer ${
                  isActive
                    ? isDanger
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-blue-600 text-white shadow-sm'
                    : isDanger
                      ? 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Alerts */}
      {savedMsg.text && (
        <div className={`p-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 animate-fade-in border ${
          savedMsg.type === 'success'
            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
            : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20'
        }`}>
          <span>{savedMsg.type === 'success' ? '✅' : '❌'}</span>
          <span>{savedMsg.text}</span>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
          <div className="w-9 h-9 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">កំពុងទាញយកទិន្នន័យ...</p>
        </div>
      ) : (
        <>
          {currentTab === 'info' && <SchoolInfo initialData={initialData.schoolInfo} {...commonProps} />}
          {currentTab === 'branding' && <LogoBranding {...commonProps} />}
          {currentTab === 'language' && <LanguageSettings lang={lang} setLang={setLang} {...commonProps} />}
          {currentTab === 'academic' && <AcademicSettings initialData={initialData.academic} {...commonProps} />}
          {currentTab === 'theme' && <ThemeSettings {...commonProps} />}
          {currentTab === 'notifications' && <NotificationSettings {...commonProps} />}
          {currentTab === 'security' && <SecuritySettings {...commonProps} />}
          {currentTab === 'backup' && <DatabaseBackup initialHistory={initialData.backupHistory} {...commonProps} />}
          {currentTab === 'profile' && <ProfileSettings initialProfile={initialData.profile} {...commonProps} />}
          {currentTab === 'danger' && <DangerZone {...commonProps} />}
        </>
      )}
    </div>
  );
};

export default Settings;