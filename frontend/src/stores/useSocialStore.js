import { create } from 'zustand';
import axiosInstance from '../api/axiosInstance';

// Fallback data when backend is unreachable
const FALLBACK_ACTIVITIES = [
  { id: 'act-1', text: 'Sarah Connor just registered for AI Developers Conference 2026', time: '10m ago' },
  { id: 'act-2', text: 'Bruce Wayne bookmarked Rust Microservices Workshop', time: '45m ago' },
  { id: 'act-3', text: 'Diana Prince followed UI/UX Pro', time: '2h ago' },
  { id: 'act-4', text: 'Alex Mercer left a 5★ review on TechNova Summit', time: '5h ago' },
];

const FALLBACK_ATTENDEES = {
  'user-1': { id: 'user-1', name: 'Sarah Connor', avatar: 'SC', bio: 'AI researcher and survivalist.', interests: ['AI & ML', 'Security'], mutualEvents: 2 },
  'user-2': { id: 'user-2', name: 'Bruce Wayne', avatar: 'BW', bio: 'Tech investor. Interested in low latency systems.', interests: ['Systems', 'Security', 'Business'], mutualEvents: 1 },
  'user-3': { id: 'user-3', name: 'Diana Prince', avatar: 'DP', bio: 'Cultural anthropologist. Passionate about UX design.', interests: ['Design', 'Art'], mutualEvents: 3 },
  'user-4': { id: 'user-4', name: 'Hal Jordan', avatar: 'HJ', bio: 'DevOps engineer flying high in the cloud.', interests: ['Systems', 'Technology'], mutualEvents: 1 },
};

const DEFAULT_CHAT_MESSAGES = [
  { id: 'm-1', sender: 'Sarah Connor', text: 'Hello developers! Anyone here yet?', time: '5m ago', isMe: false },
  { id: 'm-2', sender: 'Diana Prince', text: 'Yes, just joined! The virtual lobby is amazing.', time: '3m ago', isMe: false },
];

const CHAT_RESPONSES = [
  "Hey! Is anyone attending in-person? Would love to connect.",
  "Yes! I'll be there. Let's grab coffee at the break.",
  "Agreed, looking forward to the hands-on session.",
  "The slides for the last session were amazing, by the way.",
  "Does anyone know if the recordings will be sent out after?",
  "Yes, the organizer said they will email slides + video next week!",
  "Great, thanks!",
  "Let's create a study group for this topic afterward."
];

export const useSocialStore = create((set, get) => ({
  // --- State ---
  following: JSON.parse(localStorage.getItem('event_sphere_following')) || [],
  activities: FALLBACK_ACTIVITIES,
  attendees: FALLBACK_ATTENDEES,
  chatMessages: {},
  pinnedMessages: {},
  typingUsers: {},
  chatPollingIntervals: {},
  isLoadingActivities: false,
  isLoadingAttendees: false,
  isLoadingChat: false,
  profileCache: {},

  // ──────────────────────────────────────────────
  // FOLLOW / UNFOLLOW
  // ──────────────────────────────────────────────
  follow: async (id) => {
    // Optimistic local update
    const updated = Array.from(new Set([...get().following, id]));
    localStorage.setItem('event_sphere_following', JSON.stringify(updated));
    set({ following: updated });

    try {
      const res = await axiosInstance.post(`/community/follow/${id}`);
      await get().fetchActivities();
      return res.data?.data || res.data;
    } catch (err) {
      // Backend may reject (already following, not found, etc.) — keep local state for offline-first UX
      console.warn('[Social] Follow API error (local state kept):', err.message);
      return null;
    }
  },

  unfollow: async (id) => {
    const updated = get().following.filter(f => f !== id);
    localStorage.setItem('event_sphere_following', JSON.stringify(updated));
    set({ following: updated });

    try {
      const res = await axiosInstance.delete(`/community/follow/${id}`);
      await get().fetchActivities();
      return res.data?.data || res.data;
    } catch (err) {
      console.warn('[Social] Unfollow API error (local state kept):', err.message);
      return null;
    }
  },

  isFollowing: (id) => {
    return get().following.includes(id);
  },

  // ──────────────────────────────────────────────
  // ACTIVITY FEED
  // ──────────────────────────────────────────────
  fetchActivities: async () => {
    set({ isLoadingActivities: true });
    try {
      const res = await axiosInstance.get('/community/feed');
      const data = res.data?.data || res.data;
      if (Array.isArray(data) && data.length > 0) {
        set({ activities: data, isLoadingActivities: false });
      } else {
        set({ isLoadingActivities: false });
      }
    } catch (err) {
      console.warn('[Social] Feed API unavailable, using fallback:', err.message);
      set({ isLoadingActivities: false });
    }
  },

  // ──────────────────────────────────────────────
  // ATTENDEES ("Who's Going?")
  // ──────────────────────────────────────────────
  fetchAttendees: async (eventId) => {
    set({ isLoadingAttendees: true });
    try {
      const res = await axiosInstance.get(`/events/${eventId}/attendees`);
      const data = res.data?.data || res.data;
      if (Array.isArray(data) && data.length > 0) {
        const attendeesMap = {};
        data.forEach(att => {
          attendeesMap[att.id] = {
            id: att.id,
            name: att.name,
            avatar: att.avatarUrl || att.name?.slice(0, 2).toUpperCase() || '??',
            bio: att.bio || '',
            interests: att.interests || [],
            mutualInterests: att.mutualInterests || [],
            mutualEvents: att.mutualEventCount || att.mutualEvents || 0,
          };
        });
        set({ attendees: attendeesMap, isLoadingAttendees: false });
      } else {
        set({ isLoadingAttendees: false });
      }
    } catch (err) {
      console.warn('[Social] Attendees API unavailable, using fallback:', err.message);
      set({ isLoadingAttendees: false });
    }
  },

  // ──────────────────────────────────────────────
  // ORGANIZER / USER PROFILE
  // ──────────────────────────────────────────────
  fetchUserProfile: async (userId) => {
    try {
      const res = await axiosInstance.get(`/community/profile/${userId}`);
      const profile = res.data?.data || res.data;
      set(state => ({
        profileCache: { ...state.profileCache, [userId]: profile }
      }));
      return profile;
    } catch (err) {
      console.warn('[Social] Profile API unavailable:', err.message);
      return null;
    }
  },

  // ──────────────────────────────────────────────
  // PROFILE UPDATE
  // ──────────────────────────────────────────────
  updateProfile: async (profileData) => {
    try {
      const res = await axiosInstance.put('/community/profile', profileData);
      const updated = res.data?.data || res.data;
      return updated;
    } catch (err) {
      console.warn('[Social] Profile update failed:', err.message);
      throw err;
    }
  },

  // ──────────────────────────────────────────────
  // EVENT CHAT — API-backed with long-poll fallback
  // ──────────────────────────────────────────────
  fetchChatMessages: async (eventId) => {
    set({ isLoadingChat: true });
    try {
      const res = await axiosInstance.get(`/chat/${eventId}`);
      const data = res.data?.data || res.data;
      const messages = data.messages || [];
      const pinned = data.pinned || [];
      const typing = data.typing || [];

      set(state => ({
        chatMessages: { ...state.chatMessages, [eventId]: messages },
        pinnedMessages: { ...state.pinnedMessages, [eventId]: pinned },
        typingUsers: { ...state.typingUsers, [eventId]: typing },
        isLoadingChat: false,
      }));
      return messages;
    } catch (err) {
      console.warn('[Social] Chat API unavailable, using local defaults:', err.message);
      // Seed with default messages if not already present
      const existing = get().chatMessages[eventId];
      if (!existing) {
        set(state => ({
          chatMessages: { ...state.chatMessages, [eventId]: DEFAULT_CHAT_MESSAGES },
          isLoadingChat: false,
        }));
      } else {
        set({ isLoadingChat: false });
      }
      return get().chatMessages[eventId] || DEFAULT_CHAT_MESSAGES;
    }
  },

  sendChatMessage: async (eventId, senderName, text, options = {}) => {
    const newMessage = {
      id: `msg-${Math.random().toString(36).substring(7)}`,
      sender: senderName,
      text,
      time: 'Just now',
      isMe: true,
      isAnnouncement: !!options.isAnnouncement,
    };

    // Optimistic update
    const currentMessages = get().chatMessages[eventId] || DEFAULT_CHAT_MESSAGES;
    set(state => ({
      chatMessages: {
        ...state.chatMessages,
        [eventId]: [...currentMessages, newMessage]
      }
    }));

    try {
      const res = await axiosInstance.post(`/chat/${eventId}`, { text, isAnnouncement: !!options.isAnnouncement });
      const serverMsg = res.data?.data || res.data;
      // Replace optimistic message with server-confirmed one
      set(state => ({
        chatMessages: {
          ...state.chatMessages,
          [eventId]: state.chatMessages[eventId].map(msg =>
            msg.id === newMessage.id ? { ...serverMsg, isMe: true } : msg
          )
        }
      }));
    } catch (err) {
      console.warn('[Social] Send message API failed, simulating reply:', err.message);
      // Simulate response in offline mode
      setTimeout(() => {
        const responseText = CHAT_RESPONSES[Math.floor(Math.random() * CHAT_RESPONSES.length)];
        const responders = ['Bruce Wayne', 'Sarah Connor', 'Diana Prince', 'Hal Jordan'];
        const responder = responders[Math.floor(Math.random() * responders.length)];

        const replyMessage = {
          id: `msg-${Math.random().toString(36).substring(7)}`,
          sender: responder,
          text: responseText,
          time: 'Just now',
          isMe: false,
        };
        set(state => ({
          chatMessages: {
            ...state.chatMessages,
            [eventId]: [...(state.chatMessages[eventId] || []), replyMessage]
          }
        }));
      }, 1500);
    }
  },

  sendTypingStatus: async (eventId, isTyping) => {
    try {
      await axiosInstance.post(`/chat/${eventId}/typing`, { isTyping });
    } catch (err) {
      // Silent fail for typing heartbeats
    }
  },

  togglePinMessage: async (eventId, messageId) => {
    try {
      const res = await axiosInstance.put(`/chat/${eventId}/pin/${messageId}`);
      const data = res.data?.data || res.data;
      // Refresh chat to reflect pin state
      await get().fetchChatMessages(eventId);
      return data;
    } catch (err) {
      console.warn('[Social] Pin toggle failed:', err.message);
      throw err;
    }
  },

  // Start polling for new chat messages (simulate real-time)
  startChatPolling: (eventId) => {
    // Don't start if already running
    if (get().chatPollingIntervals[eventId]) return;

    const intervalId = setInterval(() => {
      get().fetchChatMessages(eventId);
    }, 5000); // Poll every 5 seconds

    set(state => ({
      chatPollingIntervals: { ...state.chatPollingIntervals, [eventId]: intervalId }
    }));
  },

  stopChatPolling: (eventId) => {
    const intervalId = get().chatPollingIntervals[eventId];
    if (intervalId) {
      clearInterval(intervalId);
      set(state => {
        const updated = { ...state.chatPollingIntervals };
        delete updated[eventId];
        return { chatPollingIntervals: updated };
      });
    }
  },

  // Legacy getter for backward compatibility
  getChatMessages: (eventId) => {
    const msgs = get().chatMessages[eventId];
    if (msgs) return msgs;

    // Seed defaults
    set(state => ({
      chatMessages: { ...state.chatMessages, [eventId]: DEFAULT_CHAT_MESSAGES }
    }));
    return DEFAULT_CHAT_MESSAGES;
  },
}));
