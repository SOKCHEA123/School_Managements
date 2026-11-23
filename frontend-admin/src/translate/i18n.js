import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// ត្រូវប្រាកដថា Path ទៅកាន់ File JSON ទាំងពីរនេះត្រឹមត្រូវ (relatives to src/translate/)
import en from './locales/en/translation.json';
import km from './locales/km/translation.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      km: { translation: km },
    },
    lng: localStorage.getItem('admin_lang') === 'EN' ? 'en' : 'km', // Sync default ភាសា
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
