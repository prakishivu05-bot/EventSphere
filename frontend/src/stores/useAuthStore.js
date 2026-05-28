import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('event_sphere_user')) || null,
  token: localStorage.getItem('event_sphere_token') || null,
  isAuthenticated: !!localStorage.getItem('event_sphere_token'),
  isLoading: false,

  login: (userData, token) => {
    localStorage.setItem('event_sphere_token', token);
    localStorage.setItem('event_sphere_user', JSON.stringify(userData));
    set({
      user: userData,
      token,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  logout: () => {
    localStorage.removeItem('event_sphere_token');
    localStorage.removeItem('event_sphere_user');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },

  setLoading: (loading) => set({ isLoading: loading }),
  
  setUser: (userData) => {
    localStorage.setItem('event_sphere_user', JSON.stringify(userData));
    set({ user: userData });
  },
}));
