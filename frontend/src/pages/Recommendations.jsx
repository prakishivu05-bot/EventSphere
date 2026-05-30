import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles, Brain, Flame, Clock, RefreshCcw, SlidersHorizontal,
  ChevronRight, Star, Zap, LayoutGrid, List, Settings2
} from 'lucide-react';
import { useRecommendationStore } from '../stores/useRecommendationStore';
import { useEventStore } from '../stores/useEventStore';
import { useAuthStore } from '../stores/useAuthStore';
import { PreferenceQuiz } from '../components/ai/PreferenceQuiz';
import { AIEventCard, AIScoreBadge } from '../components/ai/AIEventCard';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

// ── Section header helper
const SectionHeader = ({ icon: Icon, title, subtitle, color = '#6C47FF', action }) => (
  <div className="flex items-start justify-between mb-5">
    <div className="flex items-center gap-3">
      <div className="p-2 rounded-xl" style={{ backgroundColor: `${color}20` }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <div>
        <h2 className="text-xl font-black text-white">{title}</h2>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
    {action}
  </div>
);

// ── Compact list-view card
const AIListCard = ({ event, onDismiss, navigate }) => (
  <div
    className="flex gap-4 p-4 bg-white/5 border border-white/10 rounded-xl hover:border-[#6C47FF]/40 transition-all cursor-pointer group"
    onClick={() => navigate(`/events/${event.id}`)}
  >
    <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-zinc-900">
      {event.banner
        ? <img src={event.banner} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        : <div className={`w-full h-full bg-gradient-to-br ${event.gradient}`} />
      }
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 mb-1">
        <AIScoreBadge score={event.aiScore} />
        {event.isHot && (
          <span className="flex items-center gap-0.5 text-[10px] font-bold text-orange-400 border border-orange-500/30 bg-orange-500/10 px-1.5 py-0.5 rounded-full">
            <Flame className="w-2.5 h-2.5" /> Hot
          </span>
        )}
      </div>
      <h3 className="font-bold text-white text-sm line-clamp-1 group-hover:text-[#6C47FF] transition-colors">{event.title}</h3>
      <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
        <Clock className="w-3 h-3" />
        {new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} • {event.location}
      </p>
      <p className="text-[10px] text-[#a78bfa] mt-1 flex items-center gap-1">
        <Sparkles className="w-2.5 h-2.5" /> {event.aiReason}
      </p>
    </div>
    <div className="flex flex-col items-end gap-2 flex-shrink-0">
      <span className="font-mono font-bold text-sm">{Number(event.price) === 0 ? 'FREE' : `$${Number(event.price).toFixed(2)}`}</span>
      {onDismiss && (
        <button
          onClick={e => { e.stopPropagation(); onDismiss(event.id); }}
          className="text-[10px] text-gray-600 hover:text-gray-300 transition-colors"
        >
          Dismiss
        </button>
      )}
    </div>
  </div>
);

// ── Preference Profile Card
const ProfileCard = ({ preferences, onReset }) => {
  const cats = preferences?.categories || [];
  const formatLabel = { 'in-person': '📍 In-Person', 'online': '🌐 Online', 'hybrid': '🔀 Hybrid' };
  const budgetLabel = { free: '🆓 Free', budget: '💵 <$50', mid: '💳 $50–150', premium: '💎 No Limit' };

  return (
    <Card className="p-5 bg-gradient-to-br from-[#6C47FF]/10 to-[#00C896]/5 border-[#6C47FF]/20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-[#6C47FF]" />
          <h3 className="font-bold text-white">Your AI Profile</h3>
        </div>
        <button onClick={onReset} className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1 transition-colors">
          <RefreshCcw className="w-3 h-3" /> Retake Quiz
        </button>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Interests</span>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {cats.length > 0
              ? cats.map(c => (
                  <span key={c} className="px-2 py-0.5 bg-[#6C47FF]/20 text-[#a78bfa] rounded-full text-xs font-medium border border-[#6C47FF]/20">
                    {c}
                  </span>
                ))
              : <span className="text-gray-600 text-xs">No preferences set</span>
            }
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5">
          <div>
            <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Format</span>
            <p className="text-white font-medium mt-0.5">{formatLabel[preferences?.format] || '—'}</p>
          </div>
          <div>
            <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Budget</span>
            <p className="text-white font-medium mt-0.5">{budgetLabel[preferences?.budget] || '—'}</p>
          </div>
        </div>
        {preferences?.goals?.length > 0 && (
          <div className="pt-2 border-t border-white/5">
            <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Goals</span>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {preferences.goals.map(g => (
                <span key={g} className="px-2 py-0.5 bg-[#00C896]/10 text-[#00C896] rounded-full text-xs border border-[#00C896]/20">
                  {g}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

// ─────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────
export const Recommendations = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { events } = useEventStore();
  const {
    quizCompleted, preferences,
    getRecommendations, getTrending, getUpcoming,
    dismissEvent, resetPreferences,
  } = useRecommendationStore();

  const [showQuiz, setShowQuiz] = useState(!quizCompleted);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [activeFilter, setActiveFilter] = useState('all');

  const allRecs     = useMemo(() => getRecommendations(events), [events, preferences]);
  const trending    = useMemo(() => getTrending(events),        [events]);
  const upcoming    = useMemo(() => getUpcoming(events),        [events]);
  const topMatches  = allRecs.filter(e => e.aiScore >= 75);
  const goodMatches = allRecs.filter(e => e.aiScore >= 50 && e.aiScore < 75);

  const filteredRecs = useMemo(() => {
    if (activeFilter === 'top')      return topMatches;
    if (activeFilter === 'trending') return trending;
    if (activeFilter === 'upcoming') return upcoming;
    return allRecs;
  }, [activeFilter, allRecs, trending, upcoming, topMatches]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">

      {/* Preference Quiz Modal */}
      {showQuiz && (
        <PreferenceQuiz onComplete={() => setShowQuiz(false)} />
      )}

      {/* ── Hero Header ── */}
      <div className="relative border-b border-white/10 bg-gradient-to-b from-[#6C47FF]/10 to-transparent">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(108,71,255,0.15)_0%,transparent_70%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 py-12 relative">
          <button onClick={() => navigate('/')} className="flex items-center gap-1 text-gray-500 hover:text-white text-sm mb-6 transition-colors">
            <ChevronRight className="w-4 h-4 rotate-180" /> Back to Events
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 rounded-xl bg-[#6C47FF]/20">
                  <Sparkles className="w-6 h-6 text-[#6C47FF]" />
                </div>
                <span className="text-sm font-black text-[#6C47FF] uppercase tracking-widest">EventSphere AI</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
                Your Personal<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#6C47FF] to-[#00C896]">
                  Event Feed
                </span>
              </h1>
              <p className="text-gray-400 mt-3 max-w-xl">
                Curated by our AI engine across {events.length} live events — ranked by match score, trend momentum, and your profile.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
                <Brain className="w-4 h-4 text-[#6C47FF]" />
                <span className="text-sm font-bold">{allRecs.length} events ranked</span>
              </div>
              {!quizCompleted && (
                <Button
                  onClick={() => setShowQuiz(true)}
                  className="bg-[#6C47FF] hover:bg-[#5835e5] font-bold shadow-[0_0_20px_rgba(108,71,255,0.3)]"
                >
                  <Settings2 className="w-4 h-4 mr-2" /> Set Preferences
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-10">

        {/* ── MAIN FEED ── */}
        <div className="space-y-12">

          {/* Filter Bar */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex gap-2 flex-wrap">
              {[
                { id: 'all',      label: 'All Picks',      icon: Sparkles },
                { id: 'top',      label: 'Top Matches',    icon: Star },
                { id: 'trending', label: 'Trending',       icon: Flame },
                { id: 'upcoming', label: 'Coming Soon',    icon: Clock },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setActiveFilter(f.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all ${
                    activeFilter === f.id
                      ? 'bg-[#6C47FF] text-white shadow-[0_0_15px_rgba(108,71,255,0.3)]'
                      : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <f.icon className="w-3.5 h-3.5" />
                  {f.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-[#6C47FF]/20 text-[#6C47FF]' : 'text-gray-500 hover:text-white'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-[#6C47FF]/20 text-[#6C47FF]' : 'text-gray-500 hover:text-white'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Top Matches Section */}
          {(activeFilter === 'all' || activeFilter === 'top') && topMatches.length > 0 && (
            <section>
              <SectionHeader
                icon={Star}
                title="Top Matches For You"
                subtitle={`${topMatches.length} events with 75%+ AI match score`}
                color="#00C896"
              />
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {topMatches.map(ev => (
                    <AIEventCard key={ev.id} event={ev} onDismiss={dismissEvent} />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {topMatches.map(ev => (
                    <AIListCard key={ev.id} event={ev} onDismiss={dismissEvent} navigate={navigate} />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Trending Section */}
          {(activeFilter === 'all' || activeFilter === 'trending') && trending.length > 0 && (
            <section>
              <SectionHeader
                icon={Flame}
                title="Trending Right Now"
                subtitle="Platform-wide surge in interest across AI, Web3 & Security"
                color="#F59E0B"
              />
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {trending.map(ev => (
                    <AIEventCard key={ev.id} event={ev} onDismiss={dismissEvent} />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {trending.map(ev => (
                    <AIListCard key={ev.id} event={ev} onDismiss={dismissEvent} navigate={navigate} />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Upcoming section */}
          {(activeFilter === 'all' || activeFilter === 'upcoming') && upcoming.length > 0 && (
            <section>
              <SectionHeader
                icon={Clock}
                title="Coming Up Soon"
                subtitle="Events within the next 30 days — book before they fill up"
                color="#6C47FF"
              />
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {upcoming.map(ev => (
                    <AIEventCard key={ev.id} event={ev} onDismiss={dismissEvent} />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {upcoming.map(ev => (
                    <AIListCard key={ev.id} event={ev} onDismiss={dismissEvent} navigate={navigate} />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Good Matches (secondary tier) */}
          {activeFilter === 'all' && goodMatches.length > 0 && (
            <section>
              <SectionHeader
                icon={Zap}
                title="More You Might Like"
                subtitle="50–74% match — broader exploration picks"
                color="#EC4899"
              />
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {goodMatches.map(ev => (
                    <AIEventCard key={ev.id} event={ev} onDismiss={dismissEvent} />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {goodMatches.map(ev => (
                    <AIListCard key={ev.id} event={ev} onDismiss={dismissEvent} navigate={navigate} />
                  ))}
                </div>
              )}
            </section>
          )}

          {filteredRecs.length === 0 && (
            <div className="text-center py-20 space-y-4">
              <Sparkles className="w-12 h-12 text-[#6C47FF] mx-auto opacity-50" />
              <h3 className="text-xl font-bold text-gray-400">No events match this filter</h3>
              <p className="text-gray-600">Try switching to "All Picks" or adjust your preferences.</p>
              <Button onClick={() => setShowQuiz(true)} className="bg-[#6C47FF] hover:bg-[#5835e5] mt-4">
                Update Preferences
              </Button>
            </div>
          )}
        </div>

        {/* ── SIDEBAR ── */}
        <aside className="space-y-6">

          {/* AI Profile */}
          {quizCompleted ? (
            <ProfileCard preferences={preferences} onReset={() => { resetPreferences(); setShowQuiz(true); }} />
          ) : (
            <Card className="p-5 bg-white/5 border-white/10 text-center space-y-4">
              <Brain className="w-10 h-10 text-[#6C47FF] mx-auto opacity-70" />
              <h3 className="font-bold text-white">Set Up Your AI Profile</h3>
              <p className="text-xs text-gray-400">Take the 4-step quiz to unlock personalized scores and ranked recommendations.</p>
              <Button onClick={() => setShowQuiz(true)} className="w-full bg-[#6C47FF] hover:bg-[#5835e5]">
                Start Quiz (1 min)
              </Button>
            </Card>
          )}

          {/* Score Legend */}
          <Card className="p-5 bg-white/5 border-white/10">
            <h4 className="font-bold text-sm mb-4 text-white flex items-center gap-2">
              <Brain className="w-4 h-4 text-[#6C47FF]" /> AI Score Guide
            </h4>
            <div className="space-y-2.5 text-xs">
              {[
                { range: '90–100%', label: 'Perfect Match', color: '#00C896' },
                { range: '75–89%', label: 'Great Fit',     color: '#6C47FF' },
                { range: '60–74%', label: 'Good Fit',      color: '#F59E0B' },
                { range: '<60%',   label: 'Possible',      color: '#71717a' },
              ].map(tier => (
                <div key={tier.range} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tier.color }} />
                    <span className="font-mono font-bold text-gray-300">{tier.range}</span>
                  </div>
                  <span className="text-gray-500">{tier.label}</span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-gray-600 mt-4 border-t border-white/5 pt-3">
              Scores are computed from category affinity (45%), trend momentum (25%), capacity fill (15%), and event recency (15%).
            </p>
          </Card>

          {/* Quick Nav */}
          <Card className="p-5 bg-white/5 border-white/10">
            <h4 className="font-bold text-sm mb-4 text-white">Explore More</h4>
            <div className="space-y-2">
              {[
                { label: 'Browse All Events', path: '/events' },
                { label: 'Live Now', path: '/live' },
                { label: 'My Dashboard', path: '/dashboard' },
              ].map(link => (
                <button
                  key={link.path}
                  onClick={() => navigate(link.path)}
                  className="w-full flex items-center justify-between px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-gray-300 hover:text-white transition-all border border-white/5"
                >
                  {link.label}
                  <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                </button>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
};
