import i18n from '../i18n';

export const localeMap = {
  en: 'en-US',
  hi: 'hi-IN',
  es: 'es-ES',
  fr: 'fr-FR',
  ar: 'ar-SA',
};

export const currencyMap = {
  en: 'USD',
  hi: 'INR',
  es: 'EUR',
  fr: 'EUR',
  ar: 'SAR',
};

export const getActiveLocale = () => localeMap[i18n.language] || 'en-US';

export const formatDate = (value, options = { year: 'numeric', month: 'short', day: 'numeric' }) =>
  new Intl.DateTimeFormat(getActiveLocale(), options).format(new Date(value));

export const formatNumber = (value, options = {}) =>
  new Intl.NumberFormat(getActiveLocale(), options).format(Number(value || 0));

export const formatCurrency = (value, currency = currencyMap[i18n.language] || 'USD') =>
  new Intl.NumberFormat(getActiveLocale(), {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
