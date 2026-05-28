import React from 'react';
import { useThemeStore } from '../../stores/useThemeStore';
import { Sun, Moon, Bell, Menu, Shield } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { cn } from '../../utils/cn';

export const Navbar = ({ onMobileNavToggle, title = 'EventSphere AI' }) => {
  const { theme, toggleTheme } = useThemeStore();
  const { user } = useAuthStore();

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-card-border bg-black/40 backdrop-blur-md px-6">
      <div className="flex items-center gap-4">
        {/* Mobile Navigation Burger Trigger */}
        <button
          onClick={onMobileNavToggle}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-card-border bg-card text-brand-muted hover:text-white md:hidden transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Dynamic page title */}
        <div>
          <h1 className="text-sm font-semibold tracking-wide text-white capitalize md:text-base">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Toggler */}
        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-card-border bg-card text-brand-muted hover:text-white transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </button>

        {/* Notification Indicator */}
        <button className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-card-border bg-card text-brand-muted hover:text-white transition-colors">
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-brand-cyan shadow-glow-cyan" />
        </button>

        {/* Visual Separator */}
        <span className="h-6 w-px bg-card-border/60" />

        {/* Simple User Badge */}
        <div className="flex items-center gap-2.5 select-none">
          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-brand-cyanGlow to-brand-purpleGlow border border-card-border flex items-center justify-center">
            <span className="text-xs font-bold text-white uppercase">{user?.name?.slice(0, 2) || 'US'}</span>
          </div>
          <div className="hidden lg:flex flex-col">
            <span className="text-xs font-medium text-white truncate max-w-[120px]">{user?.name || 'Guest User'}</span>
            <span className="text-[10px] text-brand-cyan/85 font-mono flex items-center gap-0.5">
              {user?.role || 'GUEST'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
