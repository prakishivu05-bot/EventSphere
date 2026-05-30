import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocialStore } from '../stores/useSocialStore';
import { useEventStore } from '../stores/useEventStore';
import { useAuthStore } from '../stores/useAuthStore';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ArrowLeft, Users, Star, Sparkles, MapPin, Calendar, Globe, Twitter, Linkedin, Github, Loader2 } from 'lucide-react';

const MOCK_ORGANIZERS = {
  'techx': { name: 'TechX', bio: 'Pioneers of technology summits and developers roundtables since 2018.', location: 'San Francisco, CA', rating: 4.9, baseFollowers: 3420 },
  'rave-corp': { name: 'Rave Corp', bio: 'Bringing neon music dreams and live festival events closer to you.', location: 'Miami, FL', rating: 4.7, baseFollowers: 8900 },
  'startupgen': { name: 'StartupGen', bio: 'Fostering entrepreneurship and venture investor pitching ecosystems.', location: 'Online & Silicon Valley', rating: 4.6, baseFollowers: 1250 },
  'ui/ux-pro': { name: 'UI/UX Pro', bio: 'Design educational networks, workshops, and immersive spatial computed showcases.', location: 'London, UK', rating: 4.8, baseFollowers: 5120 },
  'crypto-guild': { name: 'Crypto Guild', bio: 'DeFi protocols, zero-knowledge scalability hacks, and Web3 developers forums.', location: 'Dubai, UAE', rating: 4.8, baseFollowers: 2800 },
  'green-eats': { name: 'Green Eats', bio: 'Eco-conscious local culinary fairs and plant-based recipe explorations.', location: 'Austin, TX', rating: 4.5, baseFollowers: 940 },
};

const SOCIAL_ICONS = {
  website: Globe,
  twitter: Twitter,
  linkedin: Linkedin,
  github: Github,
};

export const OrganizerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events } = useEventStore();
  const { isAuthenticated } = useAuthStore();
  const { following, follow, unfollow, fetchUserProfile, profileCache } = useSocialStore();

  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [apiProfile, setApiProfile] = useState(null);

  const orgKey = id ? id.toLowerCase() : 'techx';
  const localOrg = MOCK_ORGANIZERS[orgKey] || {
    name: id ? id.replace(/-/g, ' ') : 'Independent Organizer',
    bio: 'Curator of modern platforms and community meetups on EventSphere AI.',
    location: 'Global / Virtual',
    rating: 4.5,
    baseFollowers: 120,
  };

  // Attempt to fetch real profile data from API
  useEffect(() => {
    const loadProfile = async () => {
      if (!isAuthenticated) return;
      // Try fetching by the orgKey (could be a UUID or slug)
      setIsLoadingProfile(true);
      try {
        const profile = await fetchUserProfile(orgKey);
        if (profile) {
          setApiProfile(profile);
        }
      } catch (err) {
        // Silently fall back to mock data
      }
      setIsLoadingProfile(false);
    };
    loadProfile();
  }, [orgKey, isAuthenticated]);

  // Merge API data over local mock (API takes priority)
  const organizer = useMemo(() => {
    if (apiProfile) {
      return {
        name: apiProfile.name || localOrg.name,
        bio: apiProfile.bio || localOrg.bio,
        location: localOrg.location, // API doesn't store location yet
        rating: apiProfile.rating || localOrg.rating,
        baseFollowers: apiProfile.followersCount || localOrg.baseFollowers,
        followingCount: apiProfile.followingCount || 0,
        avatarUrl: apiProfile.avatarUrl,
        bannerUrl: apiProfile.bannerUrl,
        socialLinks: apiProfile.socialLinks || {},
        interests: apiProfile.interests || [],
        isFollowingFromApi: apiProfile.isFollowing || false,
        upcomingEvents: apiProfile.upcomingEvents || [],
        pastEvents: apiProfile.pastEvents || [],
      };
    }
    return { ...localOrg, followingCount: 0, socialLinks: {}, interests: [], isFollowingFromApi: false, upcomingEvents: [], pastEvents: [] };
  }, [apiProfile, localOrg]);

  const isFollowed = following.includes(orgKey) || !!organizer.isFollowingFromApi;
  const totalFollowers = organizer.baseFollowers + (following.includes(orgKey) && !organizer.isFollowingFromApi ? 1 : 0);

  // Split events into upcoming vs past
  const orgEvents = useMemo(() => {
    if (apiProfile && (organizer.upcomingEvents.length || organizer.pastEvents.length)) {
      return [...organizer.upcomingEvents, ...organizer.pastEvents].map(evt => ({
        ...evt,
        price: evt.ticketPrice,
        location: 'EventSphere venue',
        category: 'Hosted Event',
      }));
    }
    return events.filter(evt => {
      const orgName = evt.organizer || '';
      return orgName.toLowerCase().replace(/\s/g, '-') === orgKey || 
             orgName.toLowerCase() === organizer.name.toLowerCase();
    });
  }, [apiProfile, events, orgKey, organizer.name, organizer.upcomingEvents, organizer.pastEvents]);

  const now = new Date();
  const upcomingEvents = orgEvents.filter(evt => new Date(evt.date) >= now);
  const pastEvents = orgEvents.filter(evt => new Date(evt.date) < now);

  const handleFollowToggle = () => {
    if (isFollowed) {
      unfollow(orgKey);
    } else {
      follow(orgKey);
    }
  };

  // Parse social links
  const socialLinksArray = useMemo(() => {
    if (!organizer.socialLinks || typeof organizer.socialLinks !== 'object') return [];
    return Object.entries(organizer.socialLinks).filter(([, url]) => url);
  }, [organizer.socialLinks]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Banner header area */}
      <div className="relative border-b border-white/10 overflow-hidden">
        {/* Banner background */}
        {organizer.bannerUrl ? (
          <div className="absolute inset-0">
            <img src={organizer.bannerUrl} alt="Banner" className="w-full h-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-[#0a0a0a]/70 to-[#0a0a0a]" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-[#6C47FF]/10 to-transparent" />
        )}

        <div className="max-w-6xl mx-auto px-6 py-8 relative z-10">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-white transition-colors mb-6 font-bold">
            <ArrowLeft className="w-4 h-4" /> Back to Event Details
          </button>

          <div className="flex flex-col md:flex-row gap-6 items-start justify-between">
            {/* Avatar & details info */}
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-[#6C47FF] to-[#00C896] flex items-center justify-center text-3xl font-black text-white shadow-xl relative overflow-hidden">
                {organizer.avatarUrl ? (
                  <img src={organizer.avatarUrl} alt={organizer.name} className="w-full h-full object-cover" />
                ) : (
                  organizer.name.slice(0, 2).toUpperCase()
                )}
                <div className="absolute inset-0 bg-white/5 pointer-events-none" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-black text-white">{organizer.name}</h1>
                <p className="text-sm text-gray-400 max-w-xl">{organizer.bio}</p>

                {/* Interests/tags */}
                {organizer.interests.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {organizer.interests.map(interest => (
                      <span key={interest} className="px-2 py-0.5 bg-[#6C47FF]/10 text-[#a78bfa] border border-[#6C47FF]/20 rounded-md text-[10px] font-bold">
                        {interest}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-gray-500 mt-2 font-bold">
                  <span className="flex items-center gap-1 text-gray-300">
                    <MapPin className="w-3.5 h-3.5" /> {organizer.location}
                  </span>
                  <span className="flex items-center gap-1 text-yellow-400">
                    <Star className="w-3.5 h-3.5 fill-current" /> {organizer.rating} Average Rating
                  </span>
                  <span className="flex items-center gap-1 text-gray-400">
                    <Users className="w-3.5 h-3.5" /> {totalFollowers.toLocaleString()} Followers
                  </span>
                  {organizer.followingCount > 0 && (
                    <span className="flex items-center gap-1 text-gray-400">
                      Following {organizer.followingCount.toLocaleString()}
                    </span>
                  )}
                </div>

                {/* Social links */}
                {socialLinksArray.length > 0 && (
                  <div className="flex items-center gap-3 pt-2">
                    {socialLinksArray.map(([platform, url]) => {
                      const Icon = SOCIAL_ICONS[platform] || Globe;
                      return (
                        <a
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 hover:border-white/20 transition-all"
                          title={platform}
                        >
                          <Icon className="w-4 h-4 text-gray-400 hover:text-white transition-colors" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Follow Action */}
            <div className="w-full sm:w-auto self-center md:self-start">
              <Button
                onClick={handleFollowToggle}
                className={`w-full sm:w-auto font-black px-8 py-2.5 rounded-xl transition-all ${
                  isFollowed
                    ? 'border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                    : 'bg-[#6C47FF] hover:bg-[#5835e5] text-white shadow-glow-purple/20'
                }`}
              >
                {isFollowed ? 'Unfollow Host' : 'Follow Host'}
              </Button>
            </div>

          </div>
        </div>
      </div>

      {/* Main events listing */}
      <div className="max-w-6xl mx-auto px-6 py-10 space-y-12">

        {isLoadingProfile && (
          <div className="flex items-center justify-center py-8 gap-2 text-gray-500 text-sm font-semibold">
            <Loader2 className="w-5 h-5 animate-spin" />
            Syncing profile data...
          </div>
        )}

        {/* Upcoming Events */}
        <div>
          <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#6C47FF]" /> Upcoming Events
          </h2>

          {upcomingEvents.length === 0 ? (
            <Card className="p-10 text-center border-dashed border-white/10 bg-transparent">
              <Calendar className="w-10 h-10 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 text-sm">No upcoming events scheduled. Check back later!</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingEvents.map(evt => (
                <Card 
                  key={evt.id} 
                  onClick={() => navigate(`/events/${evt.id}`)}
                  className="group overflow-hidden bg-white/5 border-white/10 hover:border-[#6C47FF]/50 transition-all flex flex-col cursor-pointer"
                >
                  <div className="relative h-40 overflow-hidden bg-zinc-900">
                    {evt.banner ? (
                      <img src={evt.banner} alt={evt.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${evt.gradient || 'from-[#6C47FF] to-[#00C896]'} opacity-75`} />
                    )}
                    <div className="absolute top-3 right-3 bg-black/75 backdrop-blur px-2 py-0.5 rounded text-xs font-bold border border-white/10">
                      {Number(evt.price) === 0 ? 'FREE' : `$${Number(evt.price).toFixed(2)}`}
                    </div>
                    {/* Live badge for upcoming */}
                    <div className="absolute top-3 left-3 px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/30 rounded text-[10px] font-bold text-emerald-400">
                      UPCOMING
                    </div>
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <span className="text-[10px] font-bold text-[#00C896] uppercase tracking-wider mb-1">{evt.category}</span>
                    <h4 className="font-bold text-white text-base leading-snug line-clamp-2 group-hover:text-[#6C47FF] transition-colors">{evt.title}</h4>
                    <div className="mt-4 pt-3 border-t border-white/5 flex flex-col gap-1.5 text-xs text-gray-500 font-bold">
                      <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(evt.date).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {evt.location}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Past Events */}
        {pastEvents.length > 0 && (
          <div>
            <h2 className="text-2xl font-black mb-6 flex items-center gap-2 text-gray-400">
              <Calendar className="w-5 h-5 text-gray-600" /> Past Events
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastEvents.map(evt => (
                <Card 
                  key={evt.id} 
                  onClick={() => navigate(`/events/${evt.id}`)}
                  className="group overflow-hidden bg-white/[0.03] border-white/5 hover:border-white/10 transition-all flex flex-col cursor-pointer opacity-75 hover:opacity-100"
                >
                  <div className="relative h-40 overflow-hidden bg-zinc-900">
                    {evt.banner ? (
                      <img src={evt.banner} alt={evt.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 grayscale-[30%]" />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${evt.gradient || 'from-[#6C47FF] to-[#00C896]'} opacity-40`} />
                    )}
                    <div className="absolute top-3 left-3 px-2 py-0.5 bg-zinc-800/80 border border-zinc-700/50 rounded text-[10px] font-bold text-zinc-400">
                      COMPLETED
                    </div>
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">{evt.category}</span>
                    <h4 className="font-bold text-gray-300 text-base leading-snug line-clamp-2 group-hover:text-white transition-colors">{evt.title}</h4>
                    <div className="mt-4 pt-3 border-t border-white/5 flex flex-col gap-1.5 text-xs text-gray-600 font-bold">
                      <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(evt.date).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {evt.location}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Show all events if no categorization applies */}
        {upcomingEvents.length === 0 && pastEvents.length === 0 && orgEvents.length > 0 && (
          <div>
            <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#6C47FF]" /> Events Hosted by {organizer.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {orgEvents.map(evt => (
                <Card 
                  key={evt.id} 
                  onClick={() => navigate(`/events/${evt.id}`)}
                  className="group overflow-hidden bg-white/5 border-white/10 hover:border-[#6C47FF]/50 transition-all flex flex-col cursor-pointer"
                >
                  <div className="relative h-40 overflow-hidden bg-zinc-900">
                    {evt.banner ? (
                      <img src={evt.banner} alt={evt.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${evt.gradient || 'from-[#6C47FF] to-[#00C896]'} opacity-75`} />
                    )}
                    <div className="absolute top-3 right-3 bg-black/75 backdrop-blur px-2 py-0.5 rounded text-xs font-bold border border-white/10">
                      {Number(evt.price) === 0 ? 'FREE' : `$${Number(evt.price).toFixed(2)}`}
                    </div>
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <span className="text-[10px] font-bold text-[#00C896] uppercase tracking-wider mb-1">{evt.category}</span>
                    <h4 className="font-bold text-white text-base leading-snug line-clamp-2 group-hover:text-[#6C47FF] transition-colors">{evt.title}</h4>
                    <div className="mt-4 pt-3 border-t border-white/5 flex flex-col gap-1.5 text-xs text-gray-500 font-bold">
                      <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(evt.date).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {evt.location}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
