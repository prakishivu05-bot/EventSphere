import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, MapPin, Calendar, DollarSign, Star, SlidersHorizontal, 
  ArrowUpDown, Clock, Navigation, CheckCircle2, RefreshCw, ArrowLeft, HelpCircle
} from 'lucide-react';
import { useEventStore } from '../stores/useEventStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

// Hook to parse query parameters
const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

const TRENDING_KEYWORDS = ['AI', 'Rust', 'Blockchain', 'UX Design', 'Security'];

export const SearchPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = useQuery();
  const { events } = useEventStore();

  // Search States
  const [searchQuery, setSearchQuery] = useState(queryParams.get('q') || '');
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);
  const [cityQuery, setCityQuery] = useState(queryParams.get('city') || '');
  
  // Faceted Filters
  const [selectedFormat, setSelectedFormat] = useState(queryParams.get('format') || 'all'); // 'all' | 'online' | 'in-person'
  const [priceMax, setPriceMax] = useState(Number(queryParams.get('priceMax')) || 200);
  const [selectedDateRange, setSelectedDateRange] = useState(queryParams.get('date') || 'any'); // 'any' | 'today' | 'week' | 'month'
  const [minRating, setMinRating] = useState(Number(queryParams.get('rating')) || 0);
  const [distanceRadius, setDistanceRadius] = useState(Number(queryParams.get('radius')) || 50); // miles

  // Sort State
  const [sortBy, setSortBy] = useState(queryParams.get('sort') || 'relevance'); // 'relevance' | 'date' | 'price' | 'popularity'

  // Recent Searches list stored in local storage
  const [recentSearches, setRecentSearches] = useState(
    JSON.parse(localStorage.getItem('event_sphere_recent_searches')) || ['tech', 'AI', 'design']
  );

  // Debounce logic
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Synchronize state with URL parameters
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQuery) params.set('q', debouncedQuery);
    if (cityQuery) params.set('city', cityQuery);
    if (selectedFormat !== 'all') params.set('format', selectedFormat);
    if (priceMax !== 200) params.set('priceMax', priceMax.toString());
    if (selectedDateRange !== 'any') params.set('date', selectedDateRange);
    if (minRating > 0) params.set('rating', minRating.toString());
    if (sortBy !== 'relevance') params.set('sort', sortBy);
    
    const searchString = params.toString();
    const newPath = searchString ? `/search?${searchString}` : '/search';
    
    // Prevent pushState loops
    if (location.pathname + location.search !== newPath) {
      navigate(newPath, { replace: true });
    }
  }, [debouncedQuery, cityQuery, selectedFormat, priceMax, selectedDateRange, minRating, sortBy]);

  // Save recent search on search trigger
  const triggerSearch = (query) => {
    setSearchQuery(query);
    if (query && !recentSearches.includes(query)) {
      const updated = [query, ...recentSearches.slice(0, 4)];
      setRecentSearches(updated);
      localStorage.setItem('event_sphere_recent_searches', JSON.stringify(updated));
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setCityQuery('');
    setSelectedFormat('all');
    setPriceMax(200);
    setSelectedDateRange('any');
    setMinRating(0);
    setSortBy('relevance');
  };

  // Perform client-side filtering + full text search
  const searchResults = useMemo(() => {
    return events
      .filter(evt => {
        // 1. Text Search matching title, description, category
        if (debouncedQuery) {
          const q = debouncedQuery.toLowerCase();
          const matchesTitle = evt.title.toLowerCase().includes(q);
          const matchesDesc = (evt.description || '').toLowerCase().includes(q);
          const matchesCat = evt.category.toLowerCase().includes(q);
          if (!matchesTitle && !matchesDesc && !matchesCat) return false;
        }

        // 2. City / Location matching
        if (cityQuery) {
          const city = cityQuery.toLowerCase();
          const matchesLocation = evt.location.toLowerCase().includes(city);
          if (!matchesLocation) return false;
        }

        // 3. Format matching
        if (selectedFormat !== 'all') {
          const isOnline = evt.location.toLowerCase().includes('online') || evt.location.toLowerCase().includes('virtual');
          if (selectedFormat === 'online' && !isOnline) return false;
          if (selectedFormat === 'in-person' && isOnline) return false;
        }

        // 4. Price matching
        if (evt.price > priceMax) return false;

        // 5. Date matching
        if (selectedDateRange !== 'any') {
          const eventDate = new Date(evt.date);
          const now = new Date();
          const diffTime = eventDate - now;
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (selectedDateRange === 'today' && (diffDays < 0 || diffDays > 1)) return false;
          if (selectedDateRange === 'week' && (diffDays < 0 || diffDays > 7)) return false;
          if (selectedDateRange === 'month' && (diffDays < 0 || diffDays > 30)) return false;
        }

        // 6. Rating matching (simulating ratings since events don't have them, default to 4+)
        const rating = evt.id === 'evt-1' ? 4.8 : evt.id === 'evt-2' ? 4.5 : 4.0;
        if (rating < minRating) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date') {
          return new Date(a.date) - new Date(b.date);
        }
        if (sortBy === 'price') {
          return a.price - b.price;
        }
        if (sortBy === 'popularity') {
          return b.registered - a.registered;
        }
        // default relevance (just list order / default match score)
        return 0;
      });
  }, [events, debouncedQuery, cityQuery, selectedFormat, priceMax, selectedDateRange, minRating, sortBy]);

  // Helper to highlight matching keywords
  const highlightMatches = (text, query) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) => 
          part.toLowerCase() === query.toLowerCase() 
            ? <mark key={i} className="bg-[#6C47FF]/30 text-[#00C896] rounded px-0.5 font-bold">{part}</mark>
            : part
        )}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Search Header */}
      <div className="border-b border-white/10 bg-gradient-to-b from-[#6C47FF]/10 to-transparent">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => navigate(-1)} className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all">
              <ArrowLeft className="w-5 h-5 text-gray-400" />
            </button>
            <h1 className="text-2xl font-black">Search Experiences</h1>
          </div>

          {/* Search Inputs Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white/5 border border-white/10 rounded-2xl p-2.5 backdrop-blur-md">
            <div className="md:col-span-6 flex items-center px-3">
              <Search className="w-5 h-5 text-gray-400 mr-2 flex-shrink-0" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by title, topic, category..." 
                className="w-full bg-transparent border-none text-white outline-none py-2 text-sm"
              />
            </div>
            <div className="hidden md:block w-px h-8 bg-white/10 self-center" />
            <div className="md:col-span-4 flex items-center px-3">
              <MapPin className="w-5 h-5 text-gray-400 mr-2 flex-shrink-0" />
              <input 
                type="text" 
                value={cityQuery}
                onChange={e => setCityQuery(e.target.value)}
                placeholder="City or 'Online'" 
                className="w-full bg-transparent border-none text-white outline-none py-2 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <Button 
                onClick={() => triggerSearch(searchQuery)}
                className="w-full bg-[#00C896] hover:bg-[#00b085] text-black font-extrabold text-xs h-full rounded-xl py-2.5"
              >
                Search
              </Button>
            </div>
          </div>

          {/* Quick Keywords & History */}
          <div className="flex flex-wrap gap-6 items-center mt-4 text-xs">
            {recentSearches.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Recent:</span>
                <div className="flex gap-1.5">
                  {recentSearches.map(kw => (
                    <button 
                      key={kw} 
                      onClick={() => triggerSearch(kw)}
                      className="px-2 py-1 bg-white/5 hover:bg-white/10 text-gray-300 rounded-md transition-all border border-white/5"
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Trending:</span>
              <div className="flex gap-1.5">
                {TRENDING_KEYWORDS.map(kw => (
                  <button 
                    key={kw} 
                    onClick={() => triggerSearch(kw)}
                    className="px-2 py-1 bg-[#6C47FF]/10 text-[#a78bfa] border border-[#6C47FF]/20 hover:bg-[#6C47FF]/20 rounded-md transition-all font-bold"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Faceted Sidebar Filter Grid (1 col) */}
        <aside className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="font-bold flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#6C47FF]" /> Filters
            </h3>
            <button onClick={clearFilters} className="text-xs text-gray-500 hover:text-white transition-colors">
              Reset All
            </button>
          </div>

          {/* Format */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Attendance Format</label>
            <div className="grid grid-cols-3 gap-2">
              {['all', 'online', 'in-person'].map(fmt => (
                <button
                  key={fmt}
                  onClick={() => setSelectedFormat(fmt)}
                  className={`py-1.5 text-xs font-bold rounded-lg border capitalize transition-all ${
                    selectedFormat === fmt 
                      ? 'bg-[#6C47FF] border-[#6C47FF] text-white shadow-glow-purple' 
                      : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-2.5">
            <div className="flex justify-between text-xs">
              <label className="font-bold text-gray-400 uppercase tracking-wider">Max Ticket Price</label>
              <span className="font-mono font-bold text-[#00C896]">${priceMax}</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="200" 
              step="5"
              value={priceMax} 
              onChange={e => setPriceMax(Number(e.target.value))}
              className="w-full accent-[#6C47FF] bg-white/10 h-1 rounded-lg cursor-pointer"
            />
          </div>

          {/* Date range picker preset */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Date Window</label>
            <select
              value={selectedDateRange}
              onChange={e => setSelectedDateRange(e.target.value)}
              className="w-full bg-white/5 border border-white/10 text-xs rounded-xl p-2.5 outline-none focus:border-[#6C47FF]"
            >
              <option value="any">Any Time</option>
              <option value="today">Today / Tomorrow</option>
              <option value="week">This Week</option>
              <option value="month">This Month (30 Days)</option>
            </select>
          </div>

          {/* Rating filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Minimum Rating</label>
            <div className="flex gap-1">
              {[0, 3, 4, 4.5].map(val => (
                <button
                  key={val}
                  onClick={() => setMinRating(val)}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition-all flex items-center justify-center gap-1 ${
                    minRating === val
                      ? 'bg-[#00C896] border-[#00C896] text-black font-extrabold'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {val === 0 ? 'Any' : `${val}★`}
                </button>
              ))}
            </div>
          </div>

          {/* Distance Radius */}
          <div className="space-y-2.5">
            <div className="flex justify-between text-xs">
              <label className="font-bold text-gray-400 uppercase tracking-wider">Distance Radius</label>
              <span className="font-mono text-[#a78bfa]">{distanceRadius} mi</span>
            </div>
            <input 
              type="range" 
              min="5" 
              max="150" 
              step="5"
              value={distanceRadius} 
              onChange={e => setDistanceRadius(Number(e.target.value))}
              className="w-full accent-[#00C896] bg-white/10 h-1 rounded-lg cursor-pointer"
            />
          </div>

        </aside>

        {/* Right Side: Results feed & sorting options (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Top Sort Header */}
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">{searchResults.length} events found</span>
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-3.5 h-3.5 text-gray-500" />
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="bg-transparent text-xs font-bold text-gray-300 outline-none cursor-pointer border-none"
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="date">Sort: Date</option>
                <option value="price">Sort: Price (Low to High)</option>
                <option value="popularity">Sort: Popularity</option>
              </select>
            </div>
          </div>

          {/* Empty States and Results */}
          {searchResults.length === 0 ? (
            <div className="text-center py-20 space-y-6 bg-white/5 rounded-2xl border border-white/5">
              <Info className="w-12 h-12 text-gray-600 mx-auto" />
              <div className="space-y-2 max-w-sm mx-auto">
                <h3 className="text-lg font-bold text-gray-300">No events found matching filters</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Try adjusting your price range, date windows, or check your spelling for "{searchQuery}".
                </p>
              </div>

              {/* Smart Suggestion Chips */}
              <div className="pt-4 border-t border-white/5 max-w-xs mx-auto">
                <span className="text-[10px] text-gray-500 block uppercase font-bold tracking-wider mb-2">Did you mean?</span>
                <div className="flex flex-wrap gap-2 justify-center">
                  {['AI Developers', 'Web3', 'Rust', 'San Francisco'].map(sug => (
                    <button
                      key={sug}
                      onClick={() => {
                        if (sug === 'San Francisco') {
                          setCityQuery(sug);
                        } else {
                          triggerSearch(sug);
                        }
                      }}
                      className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 text-xs transition-colors"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {searchResults.map(evt => (
                <Card 
                  key={evt.id} 
                  onClick={() => navigate(`/events/${evt.id}`)}
                  className="group overflow-hidden bg-white/5 border-white/10 hover:border-[#6C47FF]/50 transition-all flex flex-col h-full cursor-pointer"
                >
                  <div className="relative h-44 overflow-hidden bg-zinc-900">
                    {evt.banner ? (
                      <img src={evt.banner} alt={evt.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${evt.gradient || 'from-[#6C47FF] to-[#00C896]'} opacity-75`} />
                    )}
                    <div className="absolute top-3 right-3 bg-black/75 backdrop-blur px-2 py-0.5 rounded text-xs font-bold border border-white/10">
                      {Number(evt.price) === 0 ? 'FREE' : `$${Number(evt.price).toFixed(2)}`}
                    </div>
                  </div>

                  <div className="p-4 flex flex-col flex-grow">
                    <span className="text-[10px] font-bold text-[#00C896] uppercase tracking-wider mb-1">
                      {evt.category}
                    </span>
                    <h4 className="font-bold text-white text-base leading-snug line-clamp-2 group-hover:text-[#6C47FF] transition-colors">
                      {highlightMatches(evt.title, searchQuery)}
                    </h4>
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                      {highlightMatches(evt.description || '', searchQuery)}
                    </p>

                    <div className="mt-4 pt-4 border-t border-white/5 flex flex-col gap-1.5 text-xs text-gray-500">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                        {new Date(evt.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{evt.location}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
