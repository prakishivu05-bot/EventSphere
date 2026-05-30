import { create } from 'zustand';

// ─────────────────────────────────────────────────────────
// AI RECOMMENDATION ENGINE (Frontend Simulation)
//
// Scoring model:
//   score = (category_affinity * 0.45)
//         + (trending_score * 0.25)
//         + (capacity_fill * 0.15)
//         + (recency_score * 0.15)
// ─────────────────────────────────────────────────────────

const CATEGORY_WEIGHTS = {
  'AI & ML':         0.95,
  'Web3 & Blockchain': 0.88,
  'Technology':      0.85,
  'Systems':         0.78,
  'Security':        0.75,
  'Design':          0.65,
  'Business':        0.60,
  'Music':           0.40,
  'Food':            0.30,
  'Sports':          0.25,
};

const REASON_TEMPLATES = {
  'AI & ML':         'Because you attended TechNova Summit',
  'Web3 & Blockchain': 'Because you registered for Web3 Hackathon',
  'Technology':      'Trending based on your TechNova history',
  'Systems':         'Based on your Rust Microservices Workshop attendance',
  'Security':        'Recommended because you viewed Cybersecurity Red Team',
  'Design':          'Matches your UX/UI Spatial Computing interest',
  'Business':        'Aligns with your entrepreneur profile',
  'Music':           'Top pick in your city this month',
  'Food':            'Trending locally this weekend',
  'Sports':          'Community favourite near you',
};

const TRENDING_TOPICS = ['AI & ML', 'Web3 & Blockchain', 'Security'];

// Score a single event against the user's preference profile
export const scoreEvent = (event, preferences) => {
  const userCats = preferences?.categories || [];
  const catWeight  = userCats.includes(event.category)
    ? 1.0
    : (CATEGORY_WEIGHTS[event.category] ?? 0.5);
  const trendBoost = TRENDING_TOPICS.includes(event.category) ? 1.0 : 0.5;
  const fillScore  = (event.registered / event.capacity) * 0.8; // busy events attract more
  const daysTill   = Math.max(0, (new Date(event.date) - Date.now()) / 86400000);
  const recency    = daysTill < 30 ? 1.0 : daysTill < 90 ? 0.7 : 0.4;

  const raw = catWeight * 0.45 + trendBoost * 0.25 + fillScore * 0.15 + recency * 0.15;
  return Math.round(raw * 100);
};

const getReason = (event, preferences) => {
  const userCats = preferences?.categories || [];
  if (userCats.includes(event.category)) return REASON_TEMPLATES[event.category] || 'Matches your interests';
  if (TRENDING_TOPICS.includes(event.category)) return '🔥 Trending platform-wide right now';
  return 'Popular with attendees like you';
};

export const useRecommendationStore = create((set, get) => ({
  // User preference profile (set during onboarding quiz)
  preferences: JSON.parse(localStorage.getItem('ai_preferences')) || null,
  quizCompleted: !!localStorage.getItem('ai_preferences'),
  dismissed: JSON.parse(localStorage.getItem('ai_dismissed')) || [],

  setPreferences: (prefs) => {
    localStorage.setItem('ai_preferences', JSON.stringify(prefs));
    set({ preferences: prefs, quizCompleted: true });
  },

  resetPreferences: () => {
    localStorage.removeItem('ai_preferences');
    localStorage.removeItem('ai_dismissed');
    set({ preferences: null, quizCompleted: false, dismissed: [] });
  },

  dismissEvent: (id) => {
    const updated = [...get().dismissed, id];
    localStorage.setItem('ai_dismissed', JSON.stringify(updated));
    set({ dismissed: updated });
  },

  // Core: score + rank all events against preferences
  getRecommendations: (events) => {
    const { preferences, dismissed } = get();
    return events
      .filter(e => !dismissed.includes(e.id))
      .map(e => ({
        ...e,
        aiScore: scoreEvent(e, preferences),
        aiReason: getReason(e, preferences),
        isHot: TRENDING_TOPICS.includes(e.category),
      }))
      .sort((a, b) => b.aiScore - a.aiScore);
  },

  // "Because you attended X" section — highest affinity cluster
  getTopCluster: (events, limit = 3) => {
    const recs = get().getRecommendations(events);
    return recs.slice(0, limit);
  },

  // "Based on Your History" — specifically highlights events with attended reasons
  getHistoryRecommendations: (events, limit = 3) => {
    const recs = get().getRecommendations(events);
    return recs
      .filter(e => e.aiReason.startsWith('Because you') || e.aiReason.startsWith('Based on your Rust'))
      .slice(0, limit);
  },

  // Trending regardless of preferences
  getTrending: (events, limit = 3) => {
    const { dismissed } = get();
    return events
      .filter(e => !dismissed.includes(e.id) && TRENDING_TOPICS.includes(e.category))
      .map(e => ({ ...e, aiScore: scoreEvent(e, null), aiReason: '🔥 Trending platform-wide', isHot: true }))
      .sort((a, b) => b.registered / b.capacity - a.registered / a.capacity)
      .slice(0, limit);
  },

  // "New & Upcoming" — soonest events with good score
  getUpcoming: (events, limit = 3) => {
    const { preferences, dismissed } = get();
    return events
      .filter(e => !dismissed.includes(e.id) && new Date(e.date) > Date.now())
      .map(e => ({ ...e, aiScore: scoreEvent(e, preferences), aiReason: 'New & upcoming event', isHot: false }))
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, limit);
  },
}));
