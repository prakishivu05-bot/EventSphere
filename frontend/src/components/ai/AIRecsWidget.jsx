import React, { useState, useMemo } from 'react';
import { Sparkles, Brain, Flame, Clock, Heart, ArrowRight } from 'lucide-react';
import { useRecommendationStore } from '../../stores/useRecommendationStore';
import { useEventStore } from '../../stores/useEventStore';
import { AIEventCard } from './AIEventCard';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

export const AIRecsWidget = ({ navigate, onOpenQuiz }) => {
  const { quizCompleted, getRecommendations, getHistoryRecommendations, getTrending } = useRecommendationStore();
  const { events } = useEventStore();
  const [activeSubTab, setActiveSubTab] = useState('foryou');

  const forYouRecs = useMemo(() => getRecommendations(events).slice(0, 3), [events, quizCompleted]);
  const historyRecs = useMemo(() => getHistoryRecommendations(events).slice(0, 3), [events, quizCompleted]);
  const trendingRecs = useMemo(() => getTrending(events).slice(0, 3), [events]);

  if (!quizCompleted) {
    return (
      <Card className="p-8 bg-gradient-to-br from-[#6C47FF]/15 via-[#0a0a0a] to-[#00C896]/5 border-[#6C47FF]/30 text-center space-y-6 relative overflow-hidden my-8">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#6C47FF]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#00C896]/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="mx-auto w-16 h-16 bg-[#6C47FF]/20 rounded-2xl flex items-center justify-center border border-[#6C47FF]/30">
          <Brain className="w-8 h-8 text-[#a78bfa] animate-pulse" />
        </div>
        
        <div className="max-w-md mx-auto space-y-2">
          <h3 className="text-2xl font-black text-white">Unlock Your AI Recommendations</h3>
          <p className="text-sm text-gray-400">
            Tell EventSphere AI your topics, budget, and learning goals, and we'll curate a custom feed tailored to your career path.
          </p>
        </div>

        <Button 
          onClick={onOpenQuiz} 
          className="bg-[#6C47FF] hover:bg-[#5835e5] font-extrabold shadow-[0_0_25px_rgba(108,71,255,0.4)] px-8 py-3 rounded-xl transition-all hover:scale-102"
        >
          Take 1-Min Preference Quiz <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </Card>
    );
  }

  const renderActiveRecs = () => {
    let list = [];
    if (activeSubTab === 'foryou') list = forYouRecs;
    if (activeSubTab === 'history') list = historyRecs;
    if (activeSubTab === 'trending') list = trendingRecs;

    if (list.length === 0) {
      return (
        <div className="text-center py-10 bg-white/5 rounded-xl border border-white/5">
          <p className="text-gray-500 text-sm">No recommendations available yet. Try updating your profile or exploring more events!</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {list.map(evt => (
          <AIEventCard key={evt.id} event={evt} />
        ))}
      </div>
    );
  };

  return (
    <div className="mt-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/15 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#6C47FF]" />
            <h3 className="text-2xl font-black text-white">AI Recommendations</h3>
          </div>
          <p className="text-sm text-gray-500 mt-1">Smart scoring & matches computed deterministic-ally just for you.</p>
        </div>
        <button 
          onClick={() => navigate('/recommendations')} 
          className="text-xs font-bold text-[#a78bfa] hover:text-white flex items-center gap-1 transition-colors px-3 py-1.5 bg-white/5 border border-white/10 rounded-full hover:bg-white/10"
        >
          View Full AI Feed <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-white/5 border border-white/10 rounded-xl max-w-lg">
        {[
          { id: 'foryou', label: 'Recommended for You', icon: Brain },
          { id: 'history', label: 'Based on Your History', icon: Heart },
          { id: 'trending', label: 'Trending in Your City', icon: Flame },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex items-center gap-1.5 justify-center flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all ${
                isActive 
                  ? 'bg-[#6C47FF] text-white shadow-[0_0_15px_rgba(108,71,255,0.25)]' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Recommended Content */}
      <div className="pt-2">
        {renderActiveRecs()}
      </div>
    </div>
  );
};
