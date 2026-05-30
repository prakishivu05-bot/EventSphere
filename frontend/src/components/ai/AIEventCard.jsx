import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, X, ChevronDown, ChevronUp, Flame, Clock, Brain } from 'lucide-react';

// AI score ring component
export const AIScoreBadge = ({ score, size = 'sm' }) => {
  const color = score >= 90 ? '#00C896' : score >= 75 ? '#6C47FF' : score >= 60 ? '#F59E0B' : '#71717a';
  const label = score >= 90 ? 'Perfect Match' : score >= 75 ? 'Great Fit' : score >= 60 ? 'Good Fit' : 'Possible';

  if (size === 'lg') {
    return (
      <div className="flex items-center gap-3 px-4 py-2 rounded-full border" style={{ borderColor: `${color}40`, backgroundColor: `${color}10` }}>
        <Brain className="w-4 h-4" style={{ color }} />
        <div>
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">AI Match Score</div>
          <div className="text-lg font-black font-mono" style={{ color }}>{score}%</div>
        </div>
        <div className="text-xs font-bold" style={{ color }}>{label}</div>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black border"
      style={{ borderColor: `${color}40`, backgroundColor: `${color}15`, color }}
    >
      <Brain className="w-2.5 h-2.5" />
      {score}% match
    </div>
  );
};

// Hot/Trending badge
export const HotBadge = () => (
  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black border border-orange-500/40 bg-orange-500/15 text-orange-400">
    <Flame className="w-2.5 h-2.5" />
    Trending
  </div>
);

// "Why am I seeing this?" expandable panel
export const ReasonChip = ({ reason }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      <button
        onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
        className="flex items-center gap-1 text-[10px] text-gray-500 hover:text-[#6C47FF] transition-colors"
      >
        <Sparkles className="w-2.5 h-2.5" />
        Why am I seeing this?
        {open ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
      </button>
      {open && (
        <div className="mt-1.5 px-3 py-2 bg-[#6C47FF]/10 border border-[#6C47FF]/20 rounded-lg text-xs text-[#a78bfa]">
          🤖 <span className="font-semibold">EventSphere AI:</span> {reason}
        </div>
      )}
    </div>
  );
};

// AI Recommendation Card (full)
export const AIEventCard = ({ event, onDismiss }) => {
  const navigate = useNavigate();

  return (
    <div
      className="group relative bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-[#6C47FF]/40 transition-all duration-300 cursor-pointer hover:shadow-[0_0_30px_rgba(108,71,255,0.1)] hover:-translate-y-0.5 flex flex-col"
      onClick={() => navigate(`/events/${event.id}`)}
    >
      {/* Dismiss button */}
      {onDismiss && (
        <button
          onClick={e => { e.stopPropagation(); onDismiss(event.id); }}
          className="absolute top-3 right-3 z-10 w-6 h-6 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X className="w-3 h-3 text-gray-300" />
        </button>
      )}

      {/* Banner */}
      <div className="relative h-44 overflow-hidden bg-zinc-900">
        {event.banner ? (
          <img src={event.banner} alt={event.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${event.gradient || 'from-[#6C47FF] to-[#00C896]'} opacity-60`} />
        )}
        {/* AI score overlay */}
        <div className="absolute top-3 left-3 flex gap-2">
          <AIScoreBadge score={event.aiScore} />
          {event.isHot && <HotBadge />}
        </div>
        {/* Price tag */}
        <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur px-2 py-0.5 rounded text-xs font-bold border border-white/10">
          {Number(event.price) === 0 ? 'FREE' : `$${Number(event.price).toFixed(2)}`}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="text-[10px] font-black text-[#00C896] uppercase tracking-widest mb-1">{event.category}</div>
        <h3 className="font-bold text-white text-base leading-tight mb-1 group-hover:text-[#6C47FF] transition-colors line-clamp-2">{event.title}</h3>
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
          <Clock className="w-3 h-3" />
          {new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
        <ReasonChip reason={event.aiReason} />

        {/* Capacity fill bar */}
        <div className="mt-3 pt-3 border-t border-white/5">
          <div className="flex justify-between text-[10px] text-gray-600 mb-1">
            <span>{event.registered} registered</span>
            <span>{Math.round((event.registered / event.capacity) * 100)}% full</span>
          </div>
          <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#6C47FF] to-[#00C896] rounded-full"
              style={{ width: `${(event.registered / event.capacity) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
