import API from '../api';

export const settingsService = {
  // ============================================================
  // ===== GENERAL SETTINGS =====
  // ============================================================
  getSettings: async (params = {}) => {
    const res = await API.get('/admin/settings', { params });
    return res.data;
  },
  updateSettings: async (data) => {
    const res = await API.post('/admin/settings', data);
    return res.data;
  },

  // ============================================================
  // ===== SCHOOL INFO =====
  // ============================================================
  getSchoolInfo: async () => {
    const res = await API.get('/admin/settings/school-info');
    return res.data;
  },
  updateSchoolInfo: async (data) => {
    const res = await API.put('/admin/settings/school-info', data);
    return res.data;
  },

  // ============================================================
  // ===== BRANDING =====
  // ============================================================
  getBranding: async () => {
    const res = await API.get('/admin/settings/branding');
    return res.data;
  },
  updateBranding: async (data) => {
    const res = await API.put('/admin/settings/branding', data);
    return res.data;
  },
  uploadLogo: async (file) => {
    const fd = new FormData();
    fd.append('logo', file);
    const res = await API.post('/admin/settings/branding/logo', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  removeLogo: async () => {
    const res = await API.delete('/admin/settings/branding/logo');
    return res.data;
  },

  // ============================================================
  // ===== LANGUAGE =====
  // ============================================================
  getLanguage: async () => {
    const res = await API.get('/admin/settings/language');
    return res.data;
  },
  updateLanguage: async (data) => {
    const res = await API.put('/admin/settings/language', data);
    return res.data;
  },

  // ============================================================
  // ===== ACADEMIC SETTINGS =====
  // ============================================================
  getAcademicSettings: async () => {
    const res = await API.get('/admin/settings/academic');
    return res.data;
  },
  updateAcademicSettings: async (data) => {
    const res = await API.put('/admin/settings/academic', data);
    return res.data;
  },

  // ============================================================
  // ===== BACKUP (ENHANCED) =====
  // ============================================================
  triggerBackup: async () => {
    const res = await API.post('/admin/settings/backup');
    return res.data;
  },
  getBackupHistory: async () => {
    const res = await API.get('/admin/settings/backup/history');
    return res.data;
  },
  /** ទាញយក backup file (returns Blob) */
  downloadBackup: async (file) => {
    const res = await API.get(`/admin/settings/backup/download/${file}`, {
      responseType: 'blob',
    });
    return res.data;
  },
  /** Restore ពី backup file ដែលមានស្រាប់ */
  restoreBackup: async (file) => {
    const res = await API.post(`/admin/settings/backup/restore/${file}`);
    return res.data;
  },
  /** Restore ពី file upload ដែល user ជ្រើស */
  restoreFromUpload: async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await API.post('/admin/settings/backup/restore-upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  /** លុប backup file */
  deleteBackup: async (file) => {
    const res = await API.delete(`/admin/settings/backup/${file}`);
    return res.data;
  },

  // ============================================================
  // ===== SECURITY =====
  // ============================================================
  getSecuritySettings: async () => {
    const res = await API.get('/admin/settings/security');
    return res.data;
  },
  updateSecuritySettings: async (data) => {
    const res = await API.put('/admin/settings/security', data);
    return res.data;
  },
  /** ប្រវត្តិ Login */
  getLoginHistory: async (params = {}) => {
    const res = await API.get('/admin/settings/security/login-history', { params });
    return res.data;
  },
  /** Sessions សកម្ម */
  getActiveSessions: async () => {
    const res = await API.get('/admin/settings/security/sessions');
    return res.data;
  },
  revokeSession: async (id) => {
    const res = await API.delete(`/admin/settings/security/sessions/${id}`);
    return res.data;
  },
  revokeAllSessions: async () => {
    const res = await API.delete('/admin/settings/security/sessions');
    return res.data;
  },
  /** 2FA: បង្កើត secret + QR */
  enable2FA: async (method) => {
    const res = await API.post('/admin/settings/security/2fa/enable', { method });
    return res.data;
  },
  /** 2FA: ផ្ទៀងផ្ទាត់ code */
  verify2FA: async (code) => {
    const res = await API.post('/admin/settings/security/2fa/verify', { code });
    return res.data;
  },
  /** 2FA: បិទ */
  disable2FA: async () => {
    const res = await API.post('/admin/settings/security/2fa/disable');
    return res.data;
  },

  // ============================================================
  // ===== NOTIFICATIONS =====
  // ============================================================
  getNotificationSettings: async () => {
    const res = await API.get('/admin/settings/notifications');
    return res.data;
  },
  updateNotificationSettings: async (data) => {
    const res = await API.put('/admin/settings/notifications', data);
    return res.data;
  },
  /** សាកល្បងផ្ញើ: channel = 'email' | 'telegram' | 'sms' */
  testNotification: async (channel, data) => {
    const res = await API.post(`/admin/settings/notifications/test/${channel}`, data);
    return res.data;
  },
  /** ប្រវត្តិការផ្ញើ */
  getNotificationLogs: async (params = {}) => {
    const res = await API.get('/admin/settings/notifications/logs', { params });
    return res.data;
  },

  // ============================================================
  // ===== THEME / APPEARANCE =====
  // ============================================================
  getTheme: async () => {
    const res = await API.get('/admin/settings/theme');
    return res.data;
  },
  updateTheme: async (data) => {
    const res = await API.put('/admin/settings/theme', data);
    return res.data;
  },

  // ============================================================
  // ===== PROFILE =====
  // ============================================================
  getProfile: async () => {
    const res = await API.get('/admin/settings/profile');
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await API.put('/admin/settings/profile', data);
    return res.data;
  },
  uploadAvatar: async (file) => {
    const fd = new FormData();
    fd.append('avatar', file);
    const res = await API.post('/admin/settings/profile/avatar', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  changePassword: async (data) => {
    const res = await API.put('/admin/settings/password', data);
    return res.data;
  },

  // ============================================================
  // ===== DANGER ZONE =====
  // ============================================================
  /** សម្អាត cache ខាង server */
  clearCache: async () => {
    const res = await API.post('/admin/settings/cache/clear');
    return res.data;
  },
  /** Reset data ទាំងអស់ (ត្រូវផ្ញើ confirm: 'RESET') */
  resetData: async () => {
    const res = await API.post('/admin/settings/reset', { confirm: 'RESET' });
    return res.data;
  },
  /** លុបគណនី admin */
  deleteAccount: async (password) => {
    const res = await API.post('/admin/settings/account/delete', { password });
    return res.data;
  },

  // ============================================================
  // ===== AUDIT LOGS =====
  // ============================================================
  getAuditLogs: async (params = {}) => {
    const res = await API.get('/admin/settings/audit-logs', { params });
    return res.data;
  },
};

export default settingsService;