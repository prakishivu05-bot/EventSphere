import React from 'react';
import { useTranslation } from 'react-i18next';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useAuthStore } from '../stores/useAuthStore';
import { UserDashboard } from './dashboard/UserDashboard';
import { OrganizerDashboard } from './dashboard/OrganizerDashboard';
import { AdminDashboard } from './dashboard/AdminDashboard';
import { SEO } from '../components/seo/SEO';

export const Dashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();

  const renderDashboard = () => {
    switch (user?.role) {
      case 'ADMIN':
        return <AdminDashboard />;
      case 'ORGANIZER':
        return <OrganizerDashboard />;
      case 'STUDENT':
      case 'ATTENDEE':
      default:
        return <UserDashboard />;
    }
  };

  return (
    <PageWrapper className="h-full">
      <SEO title={`${t('nav.dashboard')} | EventSphere AI`} description={t('dashboard.overview')} />
      {renderDashboard()}
    </PageWrapper>
  );
};
