import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ProtectedRoute } from './ProtectedRoute';

const Landing = lazy(() => import('../pages/Landing').then((module) => ({ default: module.Landing })));
const Login = lazy(() => import('../pages/auth/Login').then((module) => ({ default: module.Login })));
const Register = lazy(() => import('../pages/auth/Register').then((module) => ({ default: module.Register })));
const Dashboard = lazy(() => import('../pages/Dashboard').then((module) => ({ default: module.Dashboard })));
const EventListing = lazy(() => import('../pages/events/EventListing').then((module) => ({ default: module.EventListing })));
const EventDetails = lazy(() => import('../pages/events/EventDetails').then((module) => ({ default: module.EventDetails })));
const CreateEvent = lazy(() => import('../pages/events/CreateEvent').then((module) => ({ default: module.CreateEvent })));
const EditEvent = lazy(() => import('../pages/events/EditEvent').then((module) => ({ default: module.EditEvent })));
const Checkout = lazy(() => import('../pages/events/Checkout').then((module) => ({ default: module.Checkout })));
const EnterpriseAnalytics = lazy(() => import('../pages/EnterpriseAnalytics').then((module) => ({ default: module.EnterpriseAnalytics })));
const ModerationCenter = lazy(() => import('../pages/ModerationCenter').then((module) => ({ default: module.ModerationCenter })));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })));
const LiveActivities = lazy(() => import('../pages/LiveActivities').then((module) => ({ default: module.LiveActivities })));
const Recommendations = lazy(() => import('../pages/Recommendations').then((module) => ({ default: module.Recommendations })));
const Notifications = lazy(() => import('../pages/Notifications').then((module) => ({ default: module.Notifications })));
const SearchPage = lazy(() => import('../pages/SearchPage').then((module) => ({ default: module.SearchPage })));
const OrganizerProfile = lazy(() => import('../pages/OrganizerProfile').then((module) => ({ default: module.OrganizerProfile })));

const RouteLoader = () => {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-sm font-bold text-brand-muted">
      {t('common.loading')}
    </div>
  );
};

export const AppRoutes = () => {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/live" element={<LiveActivities />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/organizer/:id" element={<OrganizerProfile />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Event Management Routes */}
        <Route path="/events" element={<EventListing />} />
        <Route path="/events/create" element={<CreateEvent />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/events/:id/edit" element={<EditEvent />} />
        <Route path="/checkout/:id" element={<Checkout />} />
        
        {/* Analytics & Reporting */}
        <Route path="/analytics" element={<EnterpriseAnalytics />} />
        <Route path="/moderation" element={<ModerationCenter />} />
        <Route path="/recommendations" element={<Recommendations />} />
        <Route path="/notifications" element={<Notifications />} />
        
        {/* Settings placeholder mappings */}
        <Route path="/settings" element={<Dashboard />} />
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};
