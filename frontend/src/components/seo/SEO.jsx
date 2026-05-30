import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const setMeta = (name, content, attr = 'name') => {
  if (!content) return;
  let element = document.head.querySelector(`meta[${attr}="${name}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attr, name);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

export const SEO = ({ title, description, image = '/icons/icon-512.svg', type = 'website', jsonLd }) => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const pageTitle = title || t('seo.defaultTitle');
  const pageDescription = description || t('seo.defaultDescription');
  const canonical = `${window.location.origin}${location.pathname}`;

  useEffect(() => {
    document.title = pageTitle;
    setMeta('description', pageDescription);
    setMeta('og:title', pageTitle, 'property');
    setMeta('og:description', pageDescription, 'property');
    setMeta('og:type', type, 'property');
    setMeta('og:url', canonical, 'property');
    setMeta('og:image', new URL(image, window.location.origin).href, 'property');
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', pageTitle);
    setMeta('twitter:description', pageDescription);
    setMeta('twitter:image', new URL(image, window.location.origin).href);

    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonical;

    let script = document.head.querySelector('script[data-seo-json-ld="true"]');
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        script.dataset.seoJsonLd = 'true';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify({ inLanguage: i18n.language, ...jsonLd });
    } else if (script) {
      script.remove();
    }
  }, [canonical, image, i18n.language, jsonLd, pageDescription, pageTitle, type]);

  return null;
};
