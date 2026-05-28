import React, { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';
import { Sidebar } from '../components/layout/Sidebar';
import { Navbar } from '../components/layout/Navbar';
import { MobileNav } from '../components/layout/MobileNav';

export const ProtectedRoute = () => {
  const { isAuthenticated } = useAuthStore();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      {/* Collapsible Sidebar */}
      <Sidebar />

      {/* Mobile Drawer Drawer */}
      <MobileNav isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />

      {/* Main Layout Area */}
      <div className="flex flex-1 flex-col overflow-hidden relative">
        {/* Background neon blobs */}
        <div className="absolute top-1/4 left-1/3 -z-10 h-72 w-72 rounded-full bg-brand-cyan/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 -z-10 h-96 w-96 rounded-full bg-brand-purple/5 blur-3xl" />

        {/* Global Nav Bar */}
        <Navbar onMobileNavToggle={() => setIsMobileNavOpen(true)} />

        {/* Dynamic Nested Route Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
