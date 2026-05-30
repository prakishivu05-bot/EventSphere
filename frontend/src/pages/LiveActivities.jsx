import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Radio, MapPin, Users, Zap, Clock, TrendingUp, MessageSquare,
  Bell, Globe, Activity, Filter, RefreshCcw, ChevronRight, Eye,
  Heart, Share2, AlertCircle, CheckCircle, Ticket, Star
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';

// ──────────────────────────────────────────────────
// MOCK DATA
// ──────────────────────────────────────────────────
const LIVE_EVENTS = [
  {
    id: 'live-1', title: 'Global AI Summit 2026', location: 'San Francisco, CA',
    lat: 37.7749, lng: -122.4194, attendees: 2840, capacity: 3000,
    stage: 'KEYNOTE LIVE', speaker: 'Dr. Aria Chen', topic: 'The Singularity Horizon',
    color: '#6C47FF', status: 'live', category: 'Technology', duration: '2h 14m'
  },
  {
    id: 'live-2', title: 'Neon Dreams Festival', location: 'Miami, FL',
    lat: 25.7617, lng: -80.1918, attendees: 8200, capacity: 10000,
    stage: 'MAINSTAGE LIVE', speaker: 'DJ Axiom', topic: 'Quantum Beats Set 3',
    color: '#EC4899', status: 'live', category: 'Music', duration: '1h 02m'
  },
  {
    id: 'live-3', title: 'FinTech Futures Forum', location: 'New York, NY',
    lat: 40.7128, lng: -74.0060, attendees: 420, capacity: 500,
    stage: 'PANEL DISCUSSION', speaker: 'Marcus Wells', topic: 'DeFi 2.0 Outlook',
    color: '#00C896', status: 'live', category: 'Business', duration: '45m'
  },
  {
    id: 'live-4', title: 'DevCon Asia 2026', location: 'Online',
    lat: 1.3521, lng: 103.8198, attendees: 14500, capacity: 20000,
    stage: 'WORKSHOP LIVE', speaker: 'Priya Nair', topic: 'Serverless at Scale',
    color: '#F59E0B', status: 'live', category: 'Technology', duration: '30m'
  },
];

const ACTIVITY_TEMPLATES = [
  { icon: Ticket, color: '#00C896', msg: (e) => `🎟️ ${3 + Math.floor(Math.random() * 12)} tickets purchased for ${e}` },
  { icon: Users, color: '#6C47FF', msg: (e) => `👤 ${Math.floor(Math.random() * 50) + 1} new attendees joined ${e}` },
  { icon: Heart, color: '#EC4899', msg: (e) => `❤️ Someone saved ${e} to their wishlist` },
  { icon: Star, color: '#F59E0B', msg: (e) => `⭐ New 5-star review posted for ${e}` },
  { icon: CheckCircle, color: '#00C896', msg: (e) => `✅ ${Math.floor(Math.random() * 30) + 5} attendees checked in at ${e}` },
  { icon: MessageSquare, color: '#6C47FF', msg: (e) => `💬 New Q&A question submitted at ${e}` },
  { icon: Share2, color: '#EC4899', msg: (e) => `🔗 ${e} was just shared ${Math.floor(Math.random() * 20) + 1} times` },
  { icon: AlertCircle, color: '#F59E0B', msg: (e) => `⚡ Flash ticket sale started at ${e}` },
];

const EVENT_NAMES = ['Global AI Summit', 'Neon Dreams Festival', 'FinTech Forum', 'DevCon Asia'];

const CHECKIN_DATA = [
  { time: '08:00', checkins: 12 }, { time: '09:00', checkins: 45 },
  { time: '10:00', checkins: 89 }, { time: '11:00', checkins: 134 },
  { time: '12:00', checkins: 67 }, { time: '13:00', checkins: 110 },
  { time: '14:00', checkins: 145 }, { time: 'Now', checkins: 98 },
];

const ENGAGEMENT_DATA = [
  { name: 'Tickets', value: 340 }, { name: 'Saves', value: 120 },
  { name: 'Shares', value: 89 }, { name: 'Reviews', value: 56 },
  { name: 'Q&A', value: 210 },
];

// ──────────────────────────────────────────────────
// PULSE DOT COMPONENT
// ──────────────────────────────────────────────────
const PulseDot = ({ color = '#00C896', size = 12 }) => (
  <span className="relative flex" style={{ width: size, height: size }}>
    <span
      className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping"
      style={{ backgroundColor: color }}
    />
    <span className="relative inline-flex rounded-full" style={{ width: size, height: size, backgroundColor: color }} />
  </span>
);

// ──────────────────────────────────────────────────
// INTERACTIVE SVG MAP COMPONENT
// ──────────────────────────────────────────────────
const LiveMap = ({ events, selectedEvent, onSelectEvent }) => {
  // Simple Mercator projection for map pins
  const mapWidth = 800;
  const mapHeight = 400;

  const project = (lat, lng) => {
    const x = ((lng + 180) / 360) * mapWidth;
    const latRad = (lat * Math.PI) / 180;
    const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
    const y = mapHeight / 2 - (mapWidth * mercN) / (2 * Math.PI);
    return { x, y };
  };

  return (
    <div className="relative w-full h-full bg-[#0d1117] rounded-2xl overflow-hidden border border-white/10">
      {/* Grid lines */}
      <svg className="absolute inset-0 w-full h-full opacity-10" viewBox={`0 0 ${mapWidth} ${mapHeight}`} preserveAspectRatio="xMidYMid meet">
        {[...Array(9)].map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * mapHeight / 8} x2={mapWidth} y2={i * mapHeight / 8} stroke="#ffffff" strokeWidth="0.5" />
        ))}
        {[...Array(17)].map((_, i) => (
          <line key={`v${i}`} x1={i * mapWidth / 16} y1="0" x2={i * mapWidth / 16} y2={mapHeight} stroke="#ffffff" strokeWidth="0.5" />
        ))}
      </svg>

      {/* World map SVG path (simplified continents outline) */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox={`0 0 ${mapWidth} ${mapHeight}`}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Simplified continent fills */}
        <ellipse cx="380" cy="180" rx="70" ry="50" fill="#ffffff08" stroke="#ffffff10" strokeWidth="1" /> {/* Europe */}
        <ellipse cx="480" cy="230" rx="100" ry="65" fill="#ffffff08" stroke="#ffffff10" strokeWidth="1" /> {/* Asia */}
        <ellipse cx="150" cy="190" rx="80" ry="70" fill="#ffffff08" stroke="#ffffff10" strokeWidth="1" /> {/* N America */}
        <ellipse cx="200" cy="290" rx="40" ry="50" fill="#ffffff08" stroke="#ffffff10" strokeWidth="1" /> {/* S America */}
        <ellipse cx="390" cy="270" rx="55" ry="45" fill="#ffffff08" stroke="#ffffff10" strokeWidth="1" /> {/* Africa */}
        <ellipse cx="600" cy="300" rx="60" ry="40" fill="#ffffff08" stroke="#ffffff10" strokeWidth="1" /> {/* Australia */}

        {/* Event markers */}
        {events.map((ev) => {
          const pos = project(ev.lat, ev.lng);
          const isSelected = selectedEvent?.id === ev.id;
          return (
            <g
              key={ev.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              className="cursor-pointer"
              onClick={() => onSelectEvent(ev)}
            >
              {/* Pulsing ring */}
              <circle r={isSelected ? 22 : 16} fill={ev.color} opacity="0.15">
                <animate attributeName="r" from={isSelected ? 18 : 12} to={isSelected ? 28 : 20} dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.3" to="0" dur="2s" repeatCount="indefinite" />
              </circle>
              {/* Core dot */}
              <circle r={isSelected ? 8 : 6} fill={ev.color} stroke="white" strokeWidth={isSelected ? 2 : 1} />
              {/* Live label */}
              {isSelected && (
                <text x="12" y="4" fill="white" fontSize="8" fontWeight="bold" className="select-none">
                  {ev.title.split(' ').slice(0, 2).join(' ')}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 flex items-center gap-3">
        <PulseDot color="#00C896" size={8} />
        <span className="text-[10px] text-gray-400 font-mono">{events.length} LIVE NOW</span>
      </div>
    </div>
  );
};

// ──────────────────────────────────────────────────
// MAIN COMPONENT
// ──────────────────────────────────────────────────
export const LiveActivities = () => {
  const navigate = useNavigate();
  const [selectedEvent, setSelectedEvent] = useState(LIVE_EVENTS[0]);
  const [activityFeed, setActivityFeed] = useState([]);
  const [filter, setFilter] = useState('All');
  const [totalActive, setTotalActive] = useState(25960);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [tickRate, setTickRate] = useState(0);
  const feedRef = useRef(null);

  // Simulated real-time activity feed
  const pushActivity = useCallback(() => {
    const template = ACTIVITY_TEMPLATES[Math.floor(Math.random() * ACTIVITY_TEMPLATES.length)];
    const eventName = EVENT_NAMES[Math.floor(Math.random() * EVENT_NAMES.length)];
    const newEntry = {
      id: Date.now() + Math.random(),
      Icon: template.icon,
      color: template.color,
      message: template.msg(eventName),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      isNew: true,
    };
    setActivityFeed(prev => [newEntry, ...prev].slice(0, 40));
    setTotalActive(prev => prev + Math.floor(Math.random() * 5));
    setTickRate(Math.floor(Math.random() * 50) + 20);
  }, []);

  // Live ticker — every 2s a new activity
  useEffect(() => {
    const interval = setInterval(pushActivity, 2000);
    // Seed initial feed
    for (let i = 0; i < 8; i++) setTimeout(pushActivity, i * 100);
    return () => clearInterval(interval);
  }, [pushActivity]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1200);
  };

  const filteredEvents = filter === 'All' ? LIVE_EVENTS : LIVE_EVENTS.filter(e => e.category === filter);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* ── Top Nav ── */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between px-6 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white transition">
            <ChevronRight className="w-5 h-5 rotate-180" />
          </button>
          <div className="flex items-center gap-2">
            <PulseDot color="#EC4899" size={10} />
            <h1 className="text-lg font-black tracking-wide">Live Activities</h1>
          </div>
          <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs font-bold rounded-full border border-red-500/30 animate-pulse">
            LIVE
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10 text-sm">
            <Users className="w-4 h-4 text-[#00C896]" />
            <span className="font-bold font-mono">{totalActive.toLocaleString()}</span>
            <span className="text-gray-400 text-xs">active now</span>
          </div>
          <button
            onClick={handleRefresh}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition"
          >
            <RefreshCcw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#00C896]' : 'text-gray-400'}`} />
          </button>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto px-6 py-8 grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-8">

        {/* ── LEFT COLUMN ── */}
        <div className="space-y-8">

          {/* ── Global Stats Bar ── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Live Events', value: LIVE_EVENTS.length, icon: Radio, color: '#EC4899' },
              { label: 'Global Attendees', value: totalActive.toLocaleString(), icon: Globe, color: '#00C896' },
              { label: 'Activity Rate', value: `${tickRate}/min`, icon: Zap, color: '#F59E0B' },
              { label: 'Avg Engagement', value: '94.2%', icon: TrendingUp, color: '#6C47FF' },
            ].map(stat => (
              <Card key={stat.label} className="p-4 bg-white/5 border-white/10 flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ backgroundColor: `${stat.color}20` }}>
                  <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-wide">{stat.label}</p>
                  <p className="text-xl font-black font-mono text-white">{stat.value}</p>
                </div>
              </Card>
            ))}
          </div>

          {/* ── Interactive Live Map ── */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#00C896]" /> Live Event Map
              </h2>
              <div className="flex gap-2">
                {['All', 'Technology', 'Music', 'Business'].map(f => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${filter === f ? 'bg-[#6C47FF] text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-72 rounded-2xl overflow-hidden">
              <LiveMap events={filteredEvents} selectedEvent={selectedEvent} onSelectEvent={setSelectedEvent} />
            </div>
          </div>

          {/* ── Live Event Cards Grid ── */}
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Radio className="w-5 h-5 text-red-400 animate-pulse" /> Happening Now
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEvents.map(ev => {
                const fillPct = (ev.attendees / ev.capacity) * 100;
                const isSelected = selectedEvent?.id === ev.id;
                return (
                  <Card
                    key={ev.id}
                    className={`p-5 cursor-pointer transition-all duration-300 border-2 ${
                      isSelected
                        ? 'border-current bg-white/8'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                    style={{ borderColor: isSelected ? ev.color : undefined }}
                    onClick={() => setSelectedEvent(ev)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <PulseDot color={ev.color} size={10} />
                        <span className="text-xs font-black uppercase tracking-widest" style={{ color: ev.color }}>
                          {ev.stage}
                        </span>
                      </div>
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" /> {ev.duration}
                      </span>
                    </div>

                    <h3 className="font-bold text-white text-lg mb-1 line-clamp-1">{ev.title}</h3>
                    <p className="text-sm text-gray-300 mb-1">
                      <span className="font-semibold">{ev.speaker}</span> — {ev.topic}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-4">
                      <MapPin className="w-3 h-3" /> {ev.location}
                    </p>

                    {/* Attendance bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-gray-400">{ev.attendees.toLocaleString()} attending</span>
                        <span style={{ color: ev.color }}>{fillPct.toFixed(0)}% full</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000"
                          style={{ width: `${fillPct}%`, backgroundColor: ev.color }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <Button
                        className="flex-1 text-xs py-2"
                        style={{ backgroundColor: ev.color }}
                        onClick={(e) => { e.stopPropagation(); navigate('/events'); }}
                      >
                        <Eye className="w-3 h-3 mr-1" /> Watch Live
                      </Button>
                      <button className="p-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition">
                        <Bell className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* ── Live Analytics Charts ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-5 bg-white/5 border-white/10">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#00C896]" /> Hourly Check-ins
              </h3>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={CHECKIN_DATA}>
                    <defs>
                      <linearGradient id="checkGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00C896" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#00C896" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" stroke="#52525b" fontSize={9} tickLine={false} />
                    <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f0f0f', border: '1px solid #27272a', borderRadius: 8, fontSize: 11 }} />
                    <Area type="monotone" dataKey="checkins" stroke="#00C896" strokeWidth={2} fill="url(#checkGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5 bg-white/5 border-white/10">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#6C47FF]" /> Engagement Breakdown
              </h3>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ENGAGEMENT_DATA}>
                    <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
                    <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f0f0f', border: '1px solid #27272a', borderRadius: 8, fontSize: 11 }} />
                    <Bar dataKey="value" fill="#6C47FF" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>

        {/* ── RIGHT COLUMN: Live Activity Feed ── */}
        <div className="space-y-6">

          {/* Selected event detail card */}
          {selectedEvent && (
            <Card
              className="p-5 border-2 bg-gradient-to-br from-white/5 to-transparent sticky top-24"
              style={{ borderColor: `${selectedEvent.color}60` }}
            >
              <div className="flex items-center gap-2 mb-3">
                <PulseDot color={selectedEvent.color} size={10} />
                <span className="text-xs font-black tracking-widest uppercase" style={{ color: selectedEvent.color }}>
                  SPOTLIGHT
                </span>
              </div>
              <h3 className="text-xl font-black text-white mb-1">{selectedEvent.title}</h3>
              <p className="text-sm text-gray-300 mb-3">{selectedEvent.speaker} — {selectedEvent.topic}</p>

              <div className="grid grid-cols-2 gap-3 text-center mb-4">
                <div className="bg-black/40 rounded-lg p-3">
                  <p className="text-xs text-gray-500 font-bold uppercase">Attendees</p>
                  <p className="text-2xl font-black" style={{ color: selectedEvent.color }}>
                    {selectedEvent.attendees.toLocaleString()}
                  </p>
                </div>
                <div className="bg-black/40 rounded-lg p-3">
                  <p className="text-xs text-gray-500 font-bold uppercase">Duration</p>
                  <p className="text-2xl font-black text-white">{selectedEvent.duration}</p>
                </div>
              </div>

              <Button
                className="w-full text-sm font-bold"
                style={{ backgroundColor: selectedEvent.color }}
                onClick={() => navigate('/events')}
              >
                Join Event Stream
              </Button>
            </Card>
          )}

          {/* Live feed */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#F59E0B]" /> Live Activity Feed
              </h2>
              <span className="text-xs text-gray-500 font-mono">
                {activityFeed.length} events
              </span>
            </div>

            <div
              ref={feedRef}
              className="space-y-2 max-h-[600px] overflow-y-auto pr-1"
              style={{ scrollbarWidth: 'thin', scrollbarColor: '#27272a transparent' }}
            >
              {activityFeed.map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex items-start gap-3 p-3 rounded-xl border transition-all duration-500 ${
                    idx === 0
                      ? 'bg-white/8 border-white/20 scale-[1.01]'
                      : 'bg-white/3 border-white/5'
                  }`}
                  style={{
                    animation: idx === 0 ? 'slideIn 0.3s ease-out' : 'none',
                  }}
                >
                  <div
                    className="mt-0.5 p-1.5 rounded-lg flex-shrink-0"
                    style={{ backgroundColor: `${item.color}20` }}
                  >
                    <item.Icon className="w-3.5 h-3.5" style={{ color: item.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-200 leading-tight">{item.message}</p>
                    <p className="text-[10px] text-gray-600 font-mono mt-0.5">{item.time}</p>
                  </div>
                  {idx === 0 && (
                    <span className="text-[9px] font-black text-[#00C896] bg-[#00C896]/10 px-1.5 py-0.5 rounded-full border border-[#00C896]/20 flex-shrink-0">
                      NEW
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1.01); }
        }
      `}</style>
    </div>
  );
};
