import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SEO } from '../components/seo/SEO';

export const NotFoundPage = () => {
  const { t } = useTranslation();
  return (
    <main id="main-content" className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <SEO title={`${t('errors.notFoundTitle')} | EventSphere AI`} description={t('errors.notFoundDescription')} />
      <section className="max-w-lg text-center">
        <h1 className="text-4xl font-black text-white">404</h1>
        <p className="mt-3 text-xl font-bold text-white">{t('errors.notFoundTitle')}</p>
        <p className="mt-2 text-brand-muted">{t('errors.notFoundDescription')}</p>
        <Link className="mt-6 inline-flex rounded-lg bg-brand-cyan px-4 py-2 text-sm font-black text-black" to="/">
          {t('errors.goHome')}
        </Link>
      </section>
    </main>
  );
};
