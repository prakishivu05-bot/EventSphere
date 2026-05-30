import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, LayoutDashboard, Calendar, Settings, LogOut, Layers, BarChart3, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../stores/useAuthStore';
import { cn } from '../../utils/cn';

export const MobileNav = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/login');
  };

  const navItems = [
    { name: t('nav.dashboard'), path: '/dashboard', icon: LayoutDashboard },
    { name: t('nav.events'), path: '/events', icon: Calendar },
    { name: t('nav.analytics'), path: '/analytics', icon: BarChart3 },
    ...(user?.role === 'ADMIN' ? [{ name: t('nav.moderation'), path: '/moderation', icon: Shield }] : []),
    { name: t('nav.settings'), path: '/settings', icon: Settings },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Sliding panel */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed bottom-0 left-0 top-0 w-72 bg-card border-r border-card-border p-6 flex flex-col justify-between"
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-6 border-b border-card-border/40">
                <div className="flex items-center gap-2 select-none">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-cyan to-brand-purple text-white">
                    <Layers className="h-4 w-4" />
                  </div>
                  <span className="text-md font-bold tracking-wider text-white">
                    EventSphere<span className="text-brand-cyan">AI</span>
                  </span>
                </div>
                <button
                  onClick={onClose}
                  aria-label={t('common.close')}
                  className="rounded-lg p-1.5 text-brand-muted hover:bg-white/5 hover:text-white transition-all"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Navigation Items */}
              <nav className="mt-8 space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all relative border border-transparent',
                          isActive
                            ? 'bg-white/5 border-white/10 text-white shadow-glass-inset'
                            : 'text-brand-muted hover:bg-white/5 hover:text-white'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon className={cn('h-5 w-5', isActive ? 'text-brand-cyan' : 'text-brand-muted')} />
                          <span>{item.name}</span>
                          {isActive && (
                            <span className="absolute left-0 top-1/4 bottom-1/4 w-1 rounded-r bg-brand-cyan shadow-glow-cyan" />
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            {/* User details and signout */}
            <div className="pt-6 border-t border-card-border/40 space-y-4">
              <div className="flex items-center gap-3 bg-white/5 border border-white/5 p-3 rounded-xl">
                <div className="h-9 w-9 rounded-full bg-zinc-800 flex items-center justify-center border border-card-border/80">
                  <span className="text-sm font-bold text-white uppercase">{user?.name?.slice(0, 2) || 'US'}</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium text-white truncate">{user?.name || t('common.userProfile')}</span>
                  <span className="text-xs text-brand-muted truncate">{user?.role || t('common.guest')}</span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 px-4 py-3 text-sm font-medium text-rose-500 hover:bg-rose-500 hover:text-white transition-all duration-200"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>{t('nav.logout')}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
