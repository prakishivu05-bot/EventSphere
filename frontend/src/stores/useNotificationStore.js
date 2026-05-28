import { create } from 'zustand';

let idCounter = 0;

export const useNotificationStore = create((set, get) => ({
  notifications: [],

  addNotification: ({ title, message, type = 'info', duration = 4000 }) => {
    const id = ++idCounter;
    const notification = { id, title, message, type, createdAt: new Date() };
    set(state => ({ notifications: [...state.notifications, notification] }));
    if (duration > 0) {
      setTimeout(() => get().removeNotification(id), duration);
    }
    return id;
  },

  removeNotification: (id) => {
    set(state => ({ notifications: state.notifications.filter(n => n.id !== id) }));
  },

  clearAll: () => set({ notifications: [] }),

  success: (title, message, duration) =>
    get().addNotification({ title, message, type: 'success', duration }),
  error: (title, message, duration) =>
    get().addNotification({ title, message, type: 'error', duration: duration ?? 6000 }),
  info: (title, message, duration) =>
    get().addNotification({ title, message, type: 'info', duration }),
  warning: (title, message, duration) =>
    get().addNotification({ title, message, type: 'warning', duration }),
}));
