import { create } from 'zustand';

const ACHIEVEMENTS = [
  { id: 'first_event', title: 'First Steps', desc: 'Attend your first event', icon: '🎯', xp: 50, tier: 'bronze' },
  { id: 'social_butterfly', title: 'Social Butterfly', desc: 'Follow 5 organizers', icon: '🦋', xp: 100, tier: 'bronze' },
  { id: 'reviewer', title: 'Critic', desc: 'Write your first review', icon: '✍️', xp: 75, tier: 'bronze' },
  { id: 'explorer', title: 'Explorer', desc: 'Attend events in 3 categories', icon: '🧭', xp: 150, tier: 'silver' },
  { id: 'vip', title: 'VIP Status', desc: 'Spend $500+ on events', icon: '💎', xp: 300, tier: 'gold' },
  { id: 'streak_3', title: 'On Fire', desc: '3-day login streak', icon: '🔥', xp: 100, tier: 'silver' },
  { id: 'streak_7', title: 'Unstoppable', desc: '7-day login streak', icon: '⚡', xp: 250, tier: 'gold' },
  { id: 'early_bird', title: 'Early Bird', desc: 'Register within 1 hour of event launch', icon: '🐦', xp: 80, tier: 'bronze' },
  { id: 'networker', title: 'Networker', desc: 'Connect with 10 attendees', icon: '🤝', xp: 200, tier: 'silver' },
  { id: 'master', title: 'EventSphere Master', desc: 'Earn 1000+ XP total', icon: '👑', xp: 500, tier: 'platinum' },
];

const TIER_CONFIG = {
  bronze: { name: 'Bronze', color: '#CD7F32', minXP: 0, perks: ['Basic badge display'] },
  silver: { name: 'Silver', color: '#C0C0C0', minXP: 300, perks: ['Priority check-in', 'Silver badge'] },
  gold: { name: 'Gold', color: '#FFD700', minXP: 750, perks: ['VIP lounge access', 'Gold badge', '5% discount'] },
  platinum: { name: 'Platinum', color: '#E5E4E2', minXP: 1500, perks: ['All Gold perks', 'Free event monthly', 'Platinum badge'] },
};

const loadState = () => {
  try {
    const data = JSON.parse(localStorage.getItem('eventsphere_gamification') || '{}');
    return {
      xp: data.xp || 175,
      level: data.level || 3,
      unlockedAchievements: data.unlockedAchievements || ['first_event', 'reviewer', 'early_bird'],
      loginStreak: data.loginStreak || 4,
      lastLogin: data.lastLogin || new Date().toISOString().split('T')[0],
      leaderboard: data.leaderboard || [
        { rank: 1, name: 'Alice Chen', xp: 2450, tier: 'platinum', avatar: 'AC' },
        { rank: 2, name: 'Marco Silva', xp: 1820, tier: 'gold', avatar: 'MS' },
        { rank: 3, name: 'Priya Patel', xp: 1650, tier: 'gold', avatar: 'PP' },
        { rank: 4, name: 'You', xp: 175, tier: 'bronze', avatar: 'YO', isUser: true },
        { rank: 5, name: 'Jake Williams', xp: 140, tier: 'bronze', avatar: 'JW' },
        { rank: 6, name: 'Mei Lin', xp: 95, tier: 'bronze', avatar: 'ML' },
      ],
    };
  } catch { return { xp: 175, level: 3, unlockedAchievements: ['first_event', 'reviewer', 'early_bird'], loginStreak: 4, lastLogin: new Date().toISOString().split('T')[0], leaderboard: [] }; }
};

const persist = (state) => {
  localStorage.setItem('eventsphere_gamification', JSON.stringify({
    xp: state.xp, level: state.level, unlockedAchievements: state.unlockedAchievements,
    loginStreak: state.loginStreak, lastLogin: state.lastLogin, leaderboard: state.leaderboard,
  }));
};

export const useGamificationStore = create((set, get) => ({
  ...loadState(),
  achievements: ACHIEVEMENTS,
  tierConfig: TIER_CONFIG,

  getCurrentTier: () => {
    const { xp } = get();
    const tiers = Object.entries(TIER_CONFIG).reverse();
    for (const [key, config] of tiers) {
      if (xp >= config.minXP) return { key, ...config };
    }
    return { key: 'bronze', ...TIER_CONFIG.bronze };
  },

  getNextTier: () => {
    const { xp } = get();
    const tiers = Object.entries(TIER_CONFIG);
    for (const [key, config] of tiers) {
      if (xp < config.minXP) return { key, ...config };
    }
    return null;
  },

  getProgressToNextTier: () => {
    const { xp } = get();
    const current = get().getCurrentTier();
    const next = get().getNextTier();
    if (!next) return 100;
    return Math.min(100, Math.round(((xp - current.minXP) / (next.minXP - current.minXP)) * 100));
  },

  unlockAchievement: (achievementId) => {
    const { unlockedAchievements, xp, level } = get();
    if (unlockedAchievements.includes(achievementId)) return false;
    const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
    if (!achievement) return false;

    const newXP = xp + achievement.xp;
    const newLevel = Math.floor(newXP / 100) + 1;
    const newState = {
      unlockedAchievements: [...unlockedAchievements, achievementId],
      xp: newXP,
      level: newLevel,
    };
    set(newState);
    persist({ ...get(), ...newState });
    return true;
  },

  addXP: (amount) => {
    set((state) => {
      const newXP = state.xp + amount;
      const newLevel = Math.floor(newXP / 100) + 1;
      const newState = { xp: newXP, level: newLevel };
      persist({ ...state, ...newState });
      return newState;
    });
  },

  checkLoginStreak: () => {
    const { lastLogin, loginStreak } = get();
    const today = new Date().toISOString().split('T')[0];
    if (lastLogin === today) return;

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const newStreak = lastLogin === yesterday ? loginStreak + 1 : 1;
    const newState = { loginStreak: newStreak, lastLogin: today };
    set(newState);
    persist({ ...get(), ...newState });

    if (newStreak >= 3) get().unlockAchievement('streak_3');
    if (newStreak >= 7) get().unlockAchievement('streak_7');
  },
}));
