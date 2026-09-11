import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslation from './locales/en.json';

// Ресурси з перекладами
const resources = {
  en: { translation: enTranslation },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // Мова за замовчуванням)
    fallbackLng: 'en', // Якщо якогось перекладу немає, братиметься англійська
    interpolation: {
      escapeValue: false 
    }
  });

export default i18n;