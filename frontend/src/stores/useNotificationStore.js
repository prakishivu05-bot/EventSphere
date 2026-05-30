import { create } from 'zustand';

let idCounter = Date.now();

const INITIAL_INBOX = [
  {
    id: 'notif-1',
    title: 'Ticket Confirmed! 🎟️',
    message: 'Your ticket for TechNova Summit 2026 is confirmed. Find your QR code on the dashboard.',
    category: 'events', // 'events' | 'payments' | 'system'
    isRead: false,
    createdAt: new Date(Date.now() - 2 * 3600000), // 2h ago
  },
  {
    id: 'notif-2',
    title: 'Event Reminder (24h) ⏰',
    message: 'Global Tech Summit 2026 starts in 24 hours. Review the agenda and location details.',
    category: 'events',
    isRead: false,
    createdAt: new Date(Date.now() - 24 * 3600000), // 1d ago
  },
  {
    id: 'notif-3',
    title: 'Check-in Success ✅',
    message: 'You have successfully checked in at AI Developers Conference 2026. Enjoy the sessions!',
    category: 'events',
    isRead: true,
    createdAt: new Date(Date.now() - 3 * 86400000), // 3d ago
  },
  {
    id: 'notif-4',
    title: 'New Reply to Your Review 💬',
    message: 'The organizer of Rust Microservices Workshop replied to your review: "Thanks for attending!"',
    category: 'system',
    isRead: false,
    createdAt: new Date(Date.now() - 4 * 3600000), // 4h ago
  },
  {
    id: 'notif-5',
    title: 'Price Drop Alert! 📉',
    message: 'Flash Sale: Neon Dreams Music Festival tickets have dropped from $150 to $120 for the next 24 hours!',
    category: 'payments',
    isRead: false,
    createdAt: new Date(Date.now() - 12 * 3600000), // 12h ago
  },
];

export const useNotificationStore = create((set, get) => ({
  // Transient Toasts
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

  // Persistent Inbox
  inbox: JSON.parse(localStorage.getItem('event_sphere_inbox')) || INITIAL_INBOX,

  saveInboxToStorage: (inbox) => {
    localStorage.setItem('event_sphere_inbox', JSON.stringify(inbox));
  },

  addInboxNotification: ({ title, message, category = 'system' }) => {
    const newNotif = {
      id: `notif-${Math.random().toString(36).substring(7)}`,
      title,
      message,
      category,
      isRead: false,
      createdAt: new Date(),
    };
    const updated = [newNotif, ...get().inbox];
    set({ inbox: updated });
    get().saveInboxToStorage(updated);
    
    // Also trigger a transient toast popup so user gets immediate visual feedback!
    get().info(title, message);
  },

  markAsRead: (id) => {
    const updated = get().inbox.map(n => n.id === id ? { ...n, isRead: true } : n);
    set({ inbox: updated });
    get().saveInboxToStorage(updated);
  },

  markAllAsRead: () => {
    const updated = get().inbox.map(n => ({ ...n, isRead: true }));
    set({ inbox: updated });
    get().saveInboxToStorage(updated);
  },

  dismissInboxNotification: (id) => {
    const updated = get().inbox.filter(n => n.id !== id);
    set({ inbox: updated });
    get().saveInboxToStorage(updated);
  },

  getUnreadCount: () => {
    return get().inbox.filter(n => !n.isRead).length;
  },
}));
