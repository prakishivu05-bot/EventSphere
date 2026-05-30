import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { useEventStore } from '../../stores/useEventStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { SpotlightCard } from '../../components/ui/SpotlightCard';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { 
  Search, 
  SlidersHorizontal, 
  ArrowUpDown, 
  MapPin, 
  Calendar, 
  Users, 
  DollarSign, 
  Bookmark, 
  Sparkles, 
  ExternalLink,
  Plus
} from 'lucide-react';
import { SEO } from '../../components/seo/SEO';
import { formatCurrency, formatDate, formatNumber } from '../../utils/locale';

const CATEGORIES = ['All', 'AI & ML', 'Web3 & Blockchain', 'Systems', 'Design', 'Security'];

export const EventListing = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { events, toggleBookmark } = useEventStore();
  const { user } = useAuthStore();
  
  // State for Searching & Filtering & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState(150);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const eventsPerPage = 6;

  // Filter and Sort calculation
  const filteredEvents = useMemo(() => {
    return events
      .filter((evt) => {
        const matchesSearch = evt.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              evt.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || evt.category === selectedCategory;
        const matchesPrice = parseFloat(evt.price || evt.ticketPrice || 0) <= maxPrice;
        const matchesAvailability = !onlyAvailable || (evt.registered < evt.capacity);
        
        return matchesSearch && matchesCategory && matchesPrice && matchesAvailability;
      })
      .sort((a, b) => {
        const priceA = parseFloat(a.price || a.ticketPrice || 0);
        const priceB = parseFloat(b.price || b.ticketPrice || 0);
        
        if (sortBy === 'newest') {
          return new Date(b.date) - new Date(a.date);
        }
        if (sortBy === 'oldest') {
          return new Date(a.date) - new Date(b.date);
        }
        if (sortBy === 'price-asc') {
          return priceA - priceB;
        }
        if (sortBy === 'price-desc') {
          return priceB - priceA;
        }
        if (sortBy === 'capacity') {
          return b.capacity - a.capacity;
        }
        return 0;
      });
  }, [events, searchQuery, selectedCategory, maxPrice, onlyAvailable, sortBy]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);
  const paginatedEvents = useMemo(() => {
    const startIndex = (currentPage - 1) * eventsPerPage;
    return filteredEvents.slice(startIndex, startIndex + eventsPerPage);
  }, [filteredEvents, currentPage]);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getCategoryBadgeStyle = (category) => {
    switch (category) {
      case 'AI & ML':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 shadow-[0_0_12px_rgba(6,182,212,0.1)]';
      case 'Web3 & Blockchain':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20 shadow-[0_0_12px_rgba(139,92,246,0.1)]';
      case 'Systems':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_12px_rgba(245,158,11,0.1)]';
      case 'Design':
        return 'bg-pink-500/10 text-pink-400 border-pink-500/20 shadow-[0_0_12px_rgba(236,72,153,0.1)]';
      case 'Security':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-[0_0_12px_rgba(244,63,94,0.1)]';
      default:
        return 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20';
    }
  };

  return (
    <PageWrapper className="space-y-8 animate-fade-in pb-16">
      <SEO title={`${t('events.title')} | EventSphere AI`} description={t('events.subtitle')} jsonLd={{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: t('events.title') }} />
      {/* 1. FUTURISTIC HEADER */}
      <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 bg-zinc-950/40 border border-card-border/80 rounded-2xl overflow-hidden shadow-glass backdrop-blur-md">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-cyan/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-60 h-60 bg-brand-purple/5 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-cyanGlow border border-brand-cyan/20 rounded-full text-xs font-bold text-brand-cyan tracking-wider uppercase">
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            {t('events.title')}
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight sm:text-5xl">
            {t('events.title')}
          </h1>
          <p className="text-brand-muted text-sm sm:text-base max-w-xl">
            {t('events.subtitle')}
          </p>
        </div>

        {user?.role === 'ORGANIZER' && (
          <Button 
            variant="primary" 
            onClick={() => navigate('/events/create')}
            className="shadow-glow-purple border border-brand-purple/30 z-10 self-start md:self-center flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            {t('events.create')}
          </Button>
        )}
      </div>

      {/* 2. SEARCH & FILTER SUITE */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Side: Futuristic Filter Panel */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-5 border-card-border bg-zinc-950/50 backdrop-blur-md sticky top-6">
            <div className="flex items-center justify-between pb-4 border-b border-card-border/60 mb-6">
              <h2 className="text-md font-bold text-white flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-brand-cyan" />
                {t('events.filterTitle')}
              </h2>
              <button 
                onClick={() => {
                  setSelectedCategory('All');
                  setMaxPrice(150);
                  setOnlyAvailable(false);
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-brand-cyan hover:underline transition-all"
              >
                {t('common.reset')}
              </button>
            </div>

            {/* Price Slider */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-brand-muted">{t('events.maxTicketPrice')}</span>
                <span className="text-brand-cyan font-mono">{formatCurrency(maxPrice)}</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="250" 
                step="5"
                value={maxPrice} 
                onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                className="w-full h-1 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-brand-cyan"
              />
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                <span>{formatCurrency(0)}</span>
                <span>{formatCurrency(250)}</span>
              </div>
            </div>

            {/* Category Select Vertical List */}
            <div className="space-y-2 mb-6">
              <span className="text-xs font-bold text-brand-muted uppercase tracking-wider">{t('events.category')}</span>
              <div className="flex flex-col gap-1.5 pt-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setCurrentPage(1);
                    }}
                    className={`text-left px-3 py-2 text-xs font-semibold rounded-lg border transition-all ${
                      selectedCategory === cat
                        ? 'bg-brand-cyanGlow/40 border-brand-cyan/30 text-brand-cyan shadow-glow-cyan/5'
                        : 'border-transparent text-brand-muted hover:text-white hover:bg-zinc-900/40'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Toggle Availability */}
            <label className="flex items-center gap-3 cursor-pointer group p-2 rounded-lg hover:bg-zinc-900/20 border border-transparent hover:border-card-border/30 transition-all">
              <input 
                type="checkbox" 
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded border-zinc-800 bg-zinc-950 text-brand-cyan focus:ring-brand-cyan focus:ring-offset-black h-4 w-4"
              />
              <span className="text-xs font-bold text-brand-muted group-hover:text-white transition-all">
                {t('events.availableOnly')}
              </span>
            </label>
          </Card>
        </div>

        {/* Right Side: Grid & Search bar */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Top Panel: Search, Sort */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-zinc-950/30 p-4 border border-card-border/40 rounded-xl">
            {/* Holographic Search Bar */}
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted" />
              <input
                type="text"
                placeholder={t('events.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-black/40 border border-card-border rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-brand-muted focus:outline-none focus:border-brand-cyan focus:shadow-glow-cyan/10 transition-all"
              />
            </div>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2 w-full sm:w-auto self-stretch sm:self-auto justify-between sm:justify-start">
              <span className="text-xs font-bold text-brand-muted whitespace-nowrap flex items-center gap-1">
                <ArrowUpDown className="h-3.5 w-3.5" />
                {t('events.sortBy')}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-black border border-card-border rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-brand-cyan cursor-pointer"
              >
                <option value="newest">{t('events.newest')}</option>
                <option value="oldest">{t('events.oldest')}</option>
                <option value="price-asc">{t('events.priceAsc')}</option>
                <option value="price-desc">{t('events.priceDesc')}</option>
                <option value="capacity">{t('events.capacity')}</option>
              </select>
            </div>
          </div>

          {/* Events Count summary */}
          <div className="text-xs font-semibold text-brand-muted px-1">
            {t('events.eventsFound', { count: filteredEvents.length })}
          </div>

          {/* Grid Render */}
          {paginatedEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {paginatedEvents.map((evt) => {
                const priceValue = parseFloat(evt.price || evt.ticketPrice || 0);
                const isSoldOut = evt.registered >= evt.capacity;
                const remaining = evt.capacity - evt.registered;
                
                return (
                  <SpotlightCard 
                    key={evt.id} 
                    className="flex flex-col h-full border-card-border bg-zinc-950/40 shadow-glass group relative"
                  >
                    {/* Glowing gradient accent bar */}
                    <div className="h-1 w-full bg-gradient-to-r from-brand-cyan to-brand-purple opacity-50 group-hover:opacity-100 transition-all" />

                    {/* Bookmark Absolute Badge */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(evt.id);
                      }}
                      className="absolute top-4 right-4 z-10 p-2 rounded-full border border-card-border/60 bg-black/60 hover:bg-black text-brand-muted hover:text-brand-pink hover:border-brand-pink/35 shadow-sm transition-all"
                    >
                      <Bookmark 
                        className={`h-4.5 w-4.5 ${evt.bookmarked ? 'fill-brand-pink text-brand-pink' : ''}`} 
                      />
                    </button>
                    
                    {/* Event Banner */}
                    <div className="relative h-44 w-full overflow-hidden bg-zinc-900 border-b border-card-border/40">
                      {evt.banner ? (
                        <img 
                          src={evt.banner} 
                          alt={evt.title} 
                          className="h-full w-full object-cover group-hover:scale-105 transition-all duration-700"
                        />
                      ) : (
                        <div className={`h-full w-full bg-gradient-to-br ${evt.gradient || 'from-brand-cyan to-brand-purple'} opacity-60 flex items-center justify-center`}>
                          <Sparkles className="h-10 w-10 text-white opacity-40 animate-pulse" />
                        </div>
                      )}
                      
                      {/* Interactive Seat remaining Badge */}
                      <div className={`absolute bottom-3 left-3 px-2.5 py-1 text-[10px] font-bold rounded-lg ${
                        isSoldOut 
                          ? 'bg-rose-950/80 text-rose-300 border border-rose-500/35' 
                          : remaining <= 20 
                            ? 'bg-amber-950/80 text-amber-300 border border-amber-500/35'
                            : 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/35'
                      }`}>
                        {isSoldOut ? t('events.soldOut') : t('events.seatsLeft', { count: remaining })}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        {/* Categories */}
                        <div className="flex gap-2 flex-wrap">
                          <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${getCategoryBadgeStyle(evt.category)}`}>
                            {evt.category.toUpperCase()}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="text-lg font-bold text-white group-hover:text-brand-cyan line-clamp-1 transition-all">
                          {evt.title}
                        </h3>
                        
                        {/* Description */}
                        <p className="text-brand-muted text-xs line-clamp-2 leading-relaxed">
                          {evt.description}
                        </p>
                      </div>

                      {/* Event Stats */}
                      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-card-border/50 text-[11px] text-brand-muted font-semibold">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-brand-cyan" />
                          <span>
                            {formatDate(evt.date, { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-brand-cyan" />
                          <span className="truncate">{evt.location}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-brand-purple" />
                          <span>{formatNumber(evt.registered)} / {formatNumber(evt.capacity)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-bold text-white font-mono">
                          <DollarSign className="h-3.5 w-3.5 text-brand-cyan" />
                          <span>{priceValue === 0 ? t('common.free') : formatCurrency(priceValue)}</span>
                        </div>
                      </div>
                      
                      {/* Footer Actions */}
                      <div className="pt-2">
                        <Button 
                          variant={isSoldOut ? "outline" : "primary"}
                          className="w-full flex items-center justify-center gap-1.5 text-xs py-2 text-white font-bold"
                          onClick={() => navigate(`/events/${evt.id}`)}
                        >
                          {t('events.accessEvent')}
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          ) : (
            <Card className="flex flex-col items-center justify-center py-16 px-4 text-center border-dashed border-card-border bg-black/20">
              <Search className="h-10 w-10 text-brand-muted mb-4 animate-bounce" />
              <h3 className="text-md font-bold text-white mb-1">{t('events.noMatches')}</h3>
              <p className="text-brand-muted text-xs max-w-xs mb-6">
                {t('events.noMatchesHelp')}
              </p>
              <Button 
                variant="outline"
                onClick={() => {
                  setSelectedCategory('All');
                  setMaxPrice(150);
                  setOnlyAvailable(false);
                  setSearchQuery('');
                }}
              >
                {t('common.reset')}
              </Button>
            </Card>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 pt-6">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-xs font-bold border border-card-border bg-black rounded-lg text-brand-muted disabled:opacity-40 disabled:cursor-not-allowed hover:text-white hover:border-brand-cyan transition-all"
              >
                {t('common.previous')}
              </button>
              
              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pg) => (
                  <button
                    key={pg}
                    onClick={() => handlePageChange(pg)}
                    className={`w-8 h-8 text-xs font-bold rounded-lg border transition-all ${
                      currentPage === pg
                        ? 'bg-brand-cyanGlow border-brand-cyan text-brand-cyan shadow-glow-cyan/5'
                        : 'border-card-border bg-black text-brand-muted hover:text-white hover:border-brand-cyan/50'
                    }`}
                  >
                    {pg}
                  </button>
                ))}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-xs font-bold border border-card-border bg-black rounded-lg text-brand-muted disabled:opacity-40 disabled:cursor-not-allowed hover:text-white hover:border-brand-cyan transition-all"
              >
                {t('common.next')}
              </button>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};
