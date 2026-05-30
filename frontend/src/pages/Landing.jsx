import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar as CalendarIcon, Filter, ChevronRight, Users, Sparkles, TrendingUp, Star, Bell } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useRecommendationStore, scoreEvent } from '../stores/useRecommendationStore';
import { AIScoreBadge } from '../components/ai/AIEventCard';
import { useAuthStore } from '../stores/useAuthStore';
import { useNotificationStore } from '../stores/useNotificationStore';

const MOCK_CATEGORIES = ['All', 'Technology', 'Music', 'Business', 'Art', 'Food', 'Sports'];

const FEATURED_EVENTS = [
  { id: 1, title: 'Global Tech Summit 2026', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80', date: 'Jul 15-18, 2026', location: 'San Francisco, CA', price: '₹4,999', organizer: 'TechX', attendees: 2500, category: 'Technology' },
  { id: 2, title: 'Neon Dreams Music Festival', image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80', date: 'Aug 05, 2026', location: 'Miami, FL', price: '₹2,500', organizer: 'Rave Corp', attendees: 8400, category: 'Music' },
  { id: 3, title: 'Founder Founders Pitch Night', image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80', date: 'Sep 12, 2026', location: 'Online', price: 'Free', organizer: 'StartupGen', attendees: 450, category: 'Business' }
];

const EVENTS_FEED = [
  ...FEATURED_EVENTS,
  { id: 4, title: 'Design System Masterclass', image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&q=80', date: 'Oct 01, 2026', location: 'London, UK', price: '₹1,500', organizer: 'UI/UX Pro', attendees: 120, category: 'Art' },
  { id: 5, title: 'Web3 & Crypto Meetup', image: 'https://images.unsplash.com/photo-1621504450181-5d156fd1a46b?auto=format&fit=crop&q=80', date: 'Oct 15, 2026', location: 'Dubai, UAE', price: 'Free', organizer: 'Crypto Guild', attendees: 300, category: 'Technology' },
  { id: 6, title: 'Vegan Food Expo', image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&q=80', date: 'Nov 20, 2026', location: 'Austin, TX', price: '₹500', organizer: 'Green Eats', attendees: 1200, category: 'Food' },
];

export const Landing = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All');
  const { preferences, quizCompleted } = useRecommendationStore();
  const { isAuthenticated } = useAuthStore();
  const { getUnreadCount } = useNotificationStore();
  const unreadCount = getUnreadCount();

  const [q, setQ] = useState('');
  const [city, setCity] = useState('');

  const handleSearchSubmit = () => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (city) params.set('city', city);
    navigate(`/search?${params.toString()}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden font-sans">
      {/* Top Navbar */}
      <header className="flex h-20 items-center justify-between px-6 md:px-12 border-b border-white/10 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-[#6C47FF] to-[#00C896] text-white shadow-lg">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-lg font-black tracking-wider text-white">EventSphere</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/recommendations')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#6C47FF]/10 border border-[#6C47FF]/30 rounded-full text-[#a78bfa] text-sm font-bold hover:bg-[#6C47FF]/20 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            For You
          </button>
          <button
            onClick={() => navigate('/live')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 border border-red-500/30 rounded-full text-red-400 text-sm font-bold hover:bg-red-500/20 transition-all"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            LIVE
          </button>
          {isAuthenticated ? (
            <>
              <button 
                onClick={() => navigate('/notifications')}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-400 hover:text-white transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-500 text-[9px] font-black text-white animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>
              <Button onClick={() => navigate('/dashboard')} className="bg-[#6C47FF] hover:bg-[#5835e5]">Go to Dashboard</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate('/login')} className="hover:bg-white/5">Sign In</Button>
              <Button onClick={() => navigate('/register')} className="bg-[#6C47FF] hover:bg-[#5835e5]">Create Account</Button>
            </>
          )}
        </div>
      </header>

      {/* Hero Search Section */}
      <section className="relative pt-24 pb-16 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#6C47FF]/20 rounded-full blur-[120px] pointer-events-none -z-10"></div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6">
          Discover incredible <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#6C47FF] to-[#00C896]">events</span>
        </h1>
        <p className="text-lg text-gray-400 mb-10 max-w-2xl">Find the best tech summits, music festivals, and networking meetups near you or online.</p>
        
        {/* Search Bar */}
        <div className="w-full max-w-4xl bg-white/5 border border-white/10 rounded-full p-2 flex flex-col md:flex-row items-center gap-2 backdrop-blur-md shadow-2xl">
          <div className="flex-1 flex items-center px-4 w-full">
            <Search className="w-5 h-5 text-gray-400 mr-3" />
            <input 
              type="text" 
              placeholder="Search events..." 
              value={q}
              onChange={e => setQ(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent border-none text-white outline-none py-2" 
            />
          </div>
          <div className="hidden md:block w-[1px] h-8 bg-white/10"></div>
          <div className="flex-1 flex items-center px-4 w-full">
            <MapPin className="w-5 h-5 text-gray-400 mr-3" />
            <input 
              type="text" 
              placeholder="Location or Online" 
              value={city}
              onChange={e => setCity(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent border-none text-white outline-none py-2" 
            />
          </div>
          <Button onClick={handleSearchSubmit} className="w-full md:w-auto rounded-full bg-[#00C896] hover:bg-[#00b085] text-black font-bold px-8">Find Events</Button>
        </div>
      </section>

      {/* Featured Carousel */}
      <section className="px-6 py-12 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold flex items-center gap-2"><TrendingUp className="text-[#6C47FF]" /> Featured Experiences</h2>
          <div className="flex gap-2">
            <button className="p-2 rounded-full border border-white/10 hover:bg-white/5"><ChevronRight className="w-5 h-5 rotate-180" /></button>
            <button className="p-2 rounded-full border border-white/10 hover:bg-white/5"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>
        <div className="flex gap-6 overflow-x-auto pb-8 snap-x hide-scrollbar">
          {FEATURED_EVENTS.map(ev => (
            <div key={ev.id} className="min-w-[320px] md:min-w-[600px] h-[350px] rounded-3xl overflow-hidden relative group cursor-pointer snap-center" onClick={() => navigate(`/events/${ev.id}`)}>
              <img src={ev.image} alt={ev.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
              <div className="absolute bottom-0 left-0 p-8 w-full">
                <span className="px-3 py-1 bg-[#6C47FF]/80 backdrop-blur text-white text-xs font-bold rounded-full mb-3 inline-block">{ev.category}</span>
                <h3 className="text-3xl font-black text-white mb-2">{ev.title}</h3>
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
                  <span className="flex items-center gap-1"><CalendarIcon className="w-4 h-4" /> {ev.date}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {ev.location}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Feed with Filters */}
      <section className="px-6 py-12 max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 flex-shrink-0 space-y-8">
          <div className="flex items-center gap-2 font-bold text-lg border-b border-white/10 pb-4">
            <Filter className="w-5 h-5" /> Filters
          </div>
          
          <div>
            <h4 className="font-semibold mb-3 text-gray-300">Categories</h4>
            <div className="flex flex-wrap gap-2">
              {MOCK_CATEGORIES.map(cat => (
                <button 
                  key={cat} 
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${activeCategory === cat ? 'bg-[#6C47FF] text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-gray-300">Date Range</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <label className="flex items-center gap-2 cursor-pointer hover:text-white"><input type="radio" name="date" className="accent-[#00C896]" defaultChecked /> Any Time</label>
              <label className="flex items-center gap-2 cursor-pointer hover:text-white"><input type="radio" name="date" className="accent-[#00C896]" /> Today</label>
              <label className="flex items-center gap-2 cursor-pointer hover:text-white"><input type="radio" name="date" className="accent-[#00C896]" /> This Week</label>
              <label className="flex items-center gap-2 cursor-pointer hover:text-white"><input type="radio" name="date" className="accent-[#00C896]" /> This Month</label>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-gray-300">Price</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <label className="flex items-center gap-2 cursor-pointer hover:text-white"><input type="checkbox" className="accent-[#00C896]" /> Free</label>
              <label className="flex items-center gap-2 cursor-pointer hover:text-white"><input type="checkbox" className="accent-[#00C896]" /> Paid</label>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-gray-300">Format</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <label className="flex items-center gap-2 cursor-pointer hover:text-white"><input type="checkbox" className="accent-[#00C896]" defaultChecked /> In Person</label>
              <label className="flex items-center gap-2 cursor-pointer hover:text-white"><input type="checkbox" className="accent-[#00C896]" defaultChecked /> Online</label>
            </div>
          </div>
        </aside>

        {/* Event Grid */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Upcoming Events</h2>
            <select className="bg-white/5 border border-white/10 rounded-md p-2 text-sm text-white outline-none">
              <option>Sort by: Popularity</option>
              <option>Sort by: Date</option>
              <option>Sort by: Price (Low to High)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {EVENTS_FEED.map(ev => {
              const aiScore = quizCompleted ? scoreEvent(ev, preferences) : null;
              return (
                <Card key={ev.id} className="group overflow-hidden bg-white/5 border-white/10 hover:border-[#6C47FF]/50 transition-all flex flex-col h-full cursor-pointer" onClick={() => navigate(`/events/${ev.id}`)}>
                  <div className="relative h-48 overflow-hidden">
                    <img src={ev.image} alt={ev.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur px-2 py-1 rounded text-xs font-bold border border-white/10">{ev.price}</div>
                    
                    {aiScore && (
                      <div className="absolute top-3 left-3 z-10">
                        <AIScoreBadge score={aiScore} />
                      </div>
                    )}
                    
                    {/* Hover Quick Action */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button className="bg-[#6C47FF] hover:bg-[#5835e5] shadow-lg shadow-[#6C47FF]/30">View Details</Button>
                    </div>
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center justify-between text-xs text-[#00C896] font-semibold mb-2 uppercase tracking-wide">
                      {ev.category}
                    </div>
                    <h3 className="text-lg font-bold mb-2 line-clamp-2 flex-1 group-hover:text-[#6C47FF] transition-colors">{ev.title}</h3>
                    <div className="space-y-1.5 text-sm text-gray-400 mb-4">
                      <div className="flex items-center gap-2"><CalendarIcon className="w-4 h-4" /> {ev.date}</div>
                      <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /> {ev.location}</div>
                    </div>
                    <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-gray-500">
                      <span className="font-medium text-gray-300">By {ev.organizer}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {ev.attendees}</span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 px-8 py-6 rounded-full font-bold">Load More Events</Button>
          </div>
        </div>
      </section>
      
      {/* Footer minimal */}
      <footer className="border-t border-white/10 py-12 mt-20 text-center text-gray-500 text-sm">
        <p>&copy; 2026 EventSphere AI. All rights reserved.</p>
      </footer>
    </div>
  );
};
