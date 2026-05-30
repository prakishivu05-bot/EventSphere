import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../stores/useAuthStore';
import { cn } from '../../utils/cn';
import { 
  LayoutDashboard, 
  Calendar, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  Shield,
  Layers,
  Sparkles
} from 'lucide-react';

export const Sidebar = () => {
  const { t } = useTranslation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: t('nav.dashboard'), path: '/dashboard', icon: LayoutDashboard },
    { name: t('nav.events'), path: '/events', icon: Calendar },
    { name: t('nav.analytics'), path: '/analytics', icon: Sparkles },
    ...(user?.role === 'ADMIN' ? [{ name: t('nav.moderation'), path: '/moderation', icon: Shield }] : []),
    { name: t('nav.settings'), path: '/settings', icon: Settings },
  ];

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col h-screen border-r border-card-border bg-black/40 backdrop-blur-md transition-all duration-300 relative z-30',
        isCollapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Brand Logo Header */}
      <div className="flex items-center justify-between p-6 border-b border-card-border/40 h-16">
        <div className="flex items-center gap-3 overflow-hidden select-none">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-cyan to-brand-purple text-white shadow-glow-cyan/20">
            <Layers className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <span className="text-md font-bold tracking-wider bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              EventSphere<span className="text-brand-cyan font-black">AI</span>
            </span>
          )}
        </div>
      </div>

      {/* Collapse Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        aria-label={isCollapsed ? t('common.openMenu') : t('common.close')}
        className="absolute -right-3 top-10 flex h-6 w-6 items-center justify-center rounded-full border border-card-border bg-card text-brand-muted hover:text-white transition-colors"
      >
        {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>

      {/* Navigation Menus */}
      <nav className="flex-1 space-y-1.5 px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative',
                  isActive
                    ? 'bg-white/5 border border-white/10 text-white shadow-glass-inset'
                    : 'text-brand-muted hover:bg-white/5 hover:text-white border border-transparent'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={cn('h-5 w-5 transition-transform group-hover:scale-105', isActive ? 'text-brand-cyan' : 'text-brand-muted')} />
                  {!isCollapsed && <span>{item.name}</span>}
                  
                  {/* Glowing side accent line for active tab */}
                  {isActive && (
                    <span className="absolute left-0 top-1/4 bottom-1/4 w-1 rounded-r bg-brand-cyan shadow-glow-cyan" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Session Info Card */}
      <div className="p-4 border-t border-card-border/40">
        <div className={cn(
          "flex items-center gap-3 rounded-xl bg-white/5 border border-white/5 p-3 relative",
          isCollapsed ? "justify-center" : "justify-between"
        )}>
          {!isCollapsed ? (
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="h-9 w-9 rounded-full bg-zinc-800 flex items-center justify-center border border-card-border/80">
                <span className="text-sm font-bold text-white uppercase">{user?.name?.slice(0, 2) || 'US'}</span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-white truncate">{user?.name || t('common.userProfile')}</span>
                <span className="text-xs text-brand-muted truncate flex items-center gap-1">
                  <Shield className="h-3 w-3 text-brand-cyan" />
                  {user?.role || t('common.guest')}
                </span>
              </div>
            </div>
          ) : (
            <div className="h-9 w-9 rounded-full bg-zinc-800 flex items-center justify-center border border-card-border/80">
              <span className="text-sm font-bold text-white uppercase">{user?.name?.slice(0, 2) || 'US'}</span>
            </div>
          )}

          {!isCollapsed && (
            <button
              onClick={handleLogout}
              className="text-brand-muted hover:text-rose-500 rounded-lg p-1.5 transition-colors"
              title={t('nav.logout')}
              aria-label={t('nav.logout')}
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
        
        {isCollapsed && (
          <button
            onClick={handleLogout}
            className="w-full flex justify-center text-brand-muted hover:text-rose-500 rounded-lg p-2.5 mt-2 bg-white/5 transition-colors border border-white/5"
            title={t('nav.logout')}
            aria-label={t('nav.logout')}
          >
            <LogOut className="h-5 w-5" />
          </button>
        )}
      </div>
    </aside>
  );
};
