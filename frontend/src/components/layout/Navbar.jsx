import React from 'react';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../../stores/useThemeStore';
import { Sun, Moon, Bell, Menu } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { useNavigate } from 'react-router-dom';
import { LanguageSwitcher } from './LanguageSwitcher';

export const Navbar = ({ onMobileNavToggle, title }) => {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useThemeStore();
  const { user } = useAuthStore();
  const { getUnreadCount } = useNotificationStore();
  const navigate = useNavigate();
  const unreadCount = getUnreadCount();

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-card-border bg-black/40 backdrop-blur-md px-6">
      <div className="flex items-center gap-4">
        {/* Mobile Navigation Burger Trigger */}
        <button
          onClick={onMobileNavToggle}
          aria-label={t('common.openMenu')}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-card-border bg-card text-brand-muted hover:text-white md:hidden transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Dynamic page title */}
        <div>
          <h1 className="text-sm font-semibold tracking-wide text-white capitalize md:text-base">
            {title || t('app.name')}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <LanguageSwitcher compact />

        {/* Theme Toggler */}
        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-card-border bg-card text-brand-muted hover:text-white transition-colors"
          aria-label={t('common.toggleTheme')}
        >
          {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </button>

        {/* Notification Indicator */}
        <button 
          onClick={() => navigate('/notifications')}
          aria-label={t('common.openNotifications')}
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-card-border bg-card text-brand-muted hover:text-white transition-colors"
        >
          <Bell className="h-4.5 w-4.5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white border border-black animate-bounce shadow-lg shadow-red-500/30">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Visual Separator */}
        <span className="h-6 w-px bg-card-border/60" />

        {/* Simple User Badge */}
        <div className="flex items-center gap-2.5 select-none">
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-brand-cyanGlow to-brand-purpleGlow border border-card-border flex items-center justify-center">
            <span className="text-xs font-bold text-white uppercase">{user?.name?.slice(0, 2) || 'US'}</span>
          </div>
          <div className="hidden lg:flex flex-col">
            <span className="text-xs font-medium text-white truncate max-w-[120px]">{user?.name || t('common.guestUser')}</span>
            <span className="text-[10px] text-brand-cyan/85 font-mono">
              {user?.role || 'GUEST'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
