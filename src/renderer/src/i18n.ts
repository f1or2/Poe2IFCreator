import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslation from './locales/en.json';
import ukTranslation from './locales/uk.json';

// Ресурси з перекладами
const resources = {
  en: { translation: enTranslation },
  uk: { translation: ukTranslation }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('app_language') || 'uk', // Читаємо збережену мову або ставимо uk
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;