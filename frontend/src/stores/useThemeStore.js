import { create } from 'zustand';

export const useThemeStore = create((set) => ({
  theme: localStorage.getItem('event_sphere_theme') || 'dark',

  toggleTheme: () => {
    set((state) => {
      const newTheme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('event_sphere_theme', newTheme);
      
      const root = window.document.documentElement;
      if (newTheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      
      return { theme: newTheme };
    });
  },

  initTheme: () => {
    const theme = localStorage.getItem('event_sphere_theme') || 'dark';
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    set({ theme });
  },
}));
