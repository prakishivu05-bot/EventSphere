import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import hi from './locales/hi.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import ar from './locales/ar.json';

export const supportedLanguages = [
  { code: 'en', labelKey: 'language.english', nativeName: 'English', dir: 'ltr' },
  { code: 'hi', labelKey: 'language.hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'es', labelKey: 'language.spanish', nativeName: 'Espanol', dir: 'ltr' },
  { code: 'fr', labelKey: 'language.french', nativeName: 'Francais', dir: 'ltr' },
  { code: 'ar', labelKey: 'language.arabic', nativeName: 'العربية', dir: 'rtl' },
];

const resources = {
  en: { translation: en },
  hi: { translation: hi },
  es: { translation: es },
  fr: { translation: fr },
  ar: { translation: ar },
};

export const getLanguageDirection = (language = i18n.language) =>
  supportedLanguages.find((item) => item.code === language)?.dir || 'ltr';

export const persistLanguageSideEffects = (language) => {
  const dir = getLanguageDirection(language);
  localStorage.setItem('eventsphere_locale', language);
  document.documentElement.lang = language;
  document.documentElement.dir = dir;
  document.body.dir = dir;
};

const initialLanguage = localStorage.getItem('eventsphere_locale') || 'en';

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  returnNull: false,
});

persistLanguageSideEffects(initialLanguage);

i18n.on('languageChanged', persistLanguageSideEffects);

export default i18n;
