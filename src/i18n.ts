/**
 * i18n.ts — i18next configuration
 * Supports: Bahasa Indonesia (id) [Default] and English (en)
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslation from './locales/en/translation.json';
import idTranslation from './locales/id/translation.json';
import { readItem } from './lib/safeStorage.ts';

const resources = {
  en: { translation: enTranslation },
  id: { translation: idTranslation },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    // Bahasa Indonesia unless the learner picked English in their profile
    lng: readItem('jumble_lang') === 'en' ? 'en' : 'id',
    fallbackLng: 'en',
    interpolation: {
      // React already escapes values
      escapeValue: false,
    },
  });

// Keep <html lang> in step with the interface language for screen readers
document.documentElement.lang = i18n.language;
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
});

export default i18n;
