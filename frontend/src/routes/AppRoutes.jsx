import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Landing } from '../pages/Landing';
import { Login } from '../pages/auth/Login';
import { Register } from '../pages/auth/Register';
import { Dashboard } from '../pages/Dashboard';
import { EventListing } from '../pages/events/EventListing';
import { EventDetails } from '../pages/events/EventDetails';
import { CreateEvent } from '../pages/events/CreateEvent';
import { EditEvent } from '../pages/events/EditEvent';
import { AnalyticsView } from '../pages/AnalyticsView';
import { ProtectedRoute } from './ProtectedRoute';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Event Management Routes */}
        <Route path="/events" element={<EventListing />} />
        <Route path="/events/create" element={<CreateEvent />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/events/:id/edit" element={<EditEvent />} />
        
        {/* Analytics & Reporting */}
        <Route path="/analytics" element={<AnalyticsView />} />
        
        {/* Settings placeholder mappings */}
        <Route path="/settings" element={<Dashboard />} />
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

