import React, { useState, useMemo, useEffect } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Ticket, CalendarCheck, Bookmark, Settings, Star, Bell, Download, Radio, Sparkles, Brain } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useEventStore } from '../../stores/useEventStore';
import { useRecommendationStore } from '../../stores/useRecommendationStore';
import { useSocialStore } from '../../stores/useSocialStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { AIScoreBadge } from '../../components/ai/AIEventCard';
import { AIRecsWidget } from '../../components/ai/AIRecsWidget';
import { PreferenceQuiz } from '../../components/ai/PreferenceQuiz';

// Dummy Data
const MOCK_STATS = { attended: 12, spent: 450, reviews: 8, unreadNotifications: 3 };
const MOCK_EVENTS = [
  { id: 1, title: 'TechNova Summit 2026', date: '2026-06-15', location: 'San Francisco, CA', image: 'https://via.placeholder.com/150' },
  { id: 2, title: 'AI Founders Meetup', date: '2026-06-22', location: 'Online', image: 'https://via.placeholder.com/150' },
];

const OverviewTab = ({ user, onOpenQuiz }) => {
  const navigate = useNavigate();
  const { getUnreadCount } = useNotificationStore();
  const unreadCount = getUnreadCount();
  const { activities, fetchActivities, isLoadingActivities } = useSocialStore();

  // Fetch real activities from backend on mount
  useEffect(() => {
    fetchActivities();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Welcome back, {user?.name || 'User'}! 👋</h2>
        <div className="relative">
          <Bell className="w-6 h-6 text-gray-400 cursor-pointer" onClick={() => navigate('/notifications')} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white animate-pulse">
              {unreadCount}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
          <p className="text-gray-400 text-sm">Events Attended</p>
          <p className="text-3xl font-bold text-[#00C896]">{MOCK_STATS.attended}</p>
        </Card>
        <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
          <p className="text-gray-400 text-sm">Total Spent</p>
          <p className="text-3xl font-bold text-[#6C47FF]">${MOCK_STATS.spent}</p>
        </Card>
        <Card className="p-6 bg-white/5 backdrop-blur-md border-white/10">
          <p className="text-gray-400 text-sm">Reviews Given</p>
          <p className="text-3xl font-bold text-white">{MOCK_STATS.reviews}</p>
        </Card>
      </div>

      <h3 className="text-xl font-semibold mt-8 mb-4">Upcoming Events</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_EVENTS.map(ev => (
          <Card key={ev.id} className="overflow-hidden bg-white/5 border-white/10 hover:border-[#6C47FF]/50 transition-colors">
            <img src={ev.image} alt={ev.title} className="w-full h-32 object-cover" />
            <div className="p-4">
              <h4 className="font-semibold text-lg">{ev.title}</h4>
              <p className="text-sm text-gray-400 mt-1">{ev.date} • {ev.location}</p>
              <Button className="w-full mt-4 bg-[#6C47FF] hover:bg-[#5835e5]">View Ticket</Button>
            </div>
          </Card>
        ))}
      </div>

      <h3 className="text-xl font-semibold mt-8 mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-[#00C896]" /> Community Activity Feed
      </h3>
      <Card className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-3">
        {isLoadingActivities ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-white/5 last:border-none animate-pulse">
                <div className="h-3 bg-white/10 rounded w-3/4"></div>
                <div className="h-3 bg-white/10 rounded w-16"></div>
              </div>
            ))}
          </div>
        ) : (
          activities.map(act => (
            <div key={act.id} className="flex justify-between items-center text-xs py-2 border-b border-white/5 last:border-none">
              <div className="flex items-center gap-2">
                {act.user?.avatarUrl ? (
                  <img src={act.user.avatarUrl} alt="" className="w-5 h-5 rounded-full" />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#6C47FF] to-[#00C896] flex items-center justify-center text-[8px] font-bold text-white">
                    {act.user?.name?.slice(0, 1) || '?'}
                  </div>
                )}
                <span className="text-gray-300 font-bold">{act.text}</span>
              </div>
              <span className="text-gray-500 font-mono flex-shrink-0">{act.time}</span>
            </div>
          ))
        )}
      </Card>
      <AIRecsWidget navigate={navigate} onOpenQuiz={onOpenQuiz} />
    </div>
  );
};

const TicketsTab = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">My Tickets</h2>
    <div className="grid grid-cols-1 gap-4">
      {MOCK_EVENTS.map(ev => (
        <Card key={ev.id} className="p-6 bg-white/5 border-white/10 flex flex-col md:flex-row gap-6 items-center">
          <div className="w-32 h-32 bg-white rounded-lg flex items-center justify-center flex-shrink-0">
             {/* Placeholder for QR Code */}
             <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=example" alt="QR" className="w-full h-full object-cover rounded-lg" />
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-white">{ev.title}</h3>
                <p className="text-gray-400">{ev.date} • {ev.location}</p>
                <span className="inline-block mt-2 px-3 py-1 bg-[#00C896]/20 text-[#00C896] rounded-full text-xs font-medium">Valid</span>
              </div>
              <Button variant="outline" className="border-white/20 hover:bg-white/10">
                <Download className="w-4 h-4 mr-2" /> Download PNG
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

const RegistrationsTab = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">My Registrations</h2>
    <div className="grid grid-cols-1 gap-4">
      {MOCK_EVENTS.map(ev => (
        <Card key={ev.id} className="p-6 bg-white/5 border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h3 className="text-xl font-bold text-white">{ev.title}</h3>
            <p className="text-gray-400">{ev.date} • {ev.location}</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-medium">Confirmed</span>
            <Button variant="outline" className="border-red-500/50 text-red-400 hover:bg-red-500/10">Cancel</Button>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

const SavedEventsTab = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">Saved Events</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {MOCK_EVENTS.map(ev => (
        <Card key={ev.id} className="overflow-hidden bg-white/5 border-white/10 hover:border-[#6C47FF]/50 transition-colors">
          <img src={ev.image} alt={ev.title} className="w-full h-32 object-cover" />
          <div className="p-4">
            <h4 className="font-semibold text-lg">{ev.title}</h4>
            <p className="text-sm text-gray-400 mt-1">{ev.date} • {ev.location}</p>
            <div className="mt-4 flex gap-2">
              <Button className="flex-1 bg-[#6C47FF] hover:bg-[#5835e5]">Register</Button>
              <Button variant="outline" className="border-white/20 hover:bg-white/10"><Bookmark className="w-4 h-4 fill-current" /></Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

const ReviewsTab = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">My Reviews</h2>
    <div className="grid grid-cols-1 gap-4">
      <Card className="p-6 bg-white/5 border-white/10">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-bold text-lg">TechNova Summit 2025</h3>
            <div className="flex text-yellow-400 mt-1">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
            </div>
          </div>
          <Button variant="outline" className="text-xs border-white/20 hover:bg-white/10">Edit</Button>
        </div>
        <p className="text-gray-300">"Amazing event! The speakers were top notch and the networking opportunities were incredible. Highly recommended."</p>
      </Card>
    </div>
  </div>
);

const SettingsTab = ({ user }) => {
  const { updateProfile } = useSocialStore();
  const { setUser } = useAuthStore();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    interests: user?.interests?.join(', ') || '',
  });
  const [saveStatus, setSaveStatus] = useState(null); // 'saving' | 'success' | 'error'

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      const interestsArray = formData.interests
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const updated = await updateProfile({
        name: formData.name,
        bio: formData.bio,
        interests: interestsArray,
      });

      // Sync auth store with updated profile
      if (updated) {
        setUser({ ...user, ...updated });
      }
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-bold">Profile Settings</h2>
      <Card className="p-6 bg-white/5 border-white/10 space-y-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-r from-[#6C47FF] to-[#00C896] flex items-center justify-center text-2xl font-bold">
            {formData.name?.charAt(0) || 'U'}
          </div>
          <Button variant="outline" className="border-white/20 hover:bg-white/10">Change Avatar</Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400">Full Name</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-[#6C47FF]" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400">Email Address</label>
            <input type="email" defaultValue={user?.email} disabled className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-gray-500 cursor-not-allowed" />
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-400">Bio</label>
          <textarea 
            rows={3} 
            value={formData.bio}
            onChange={(e) => handleInputChange('bio', e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-[#6C47FF]" 
            placeholder="Tell us about yourself..."
          ></textarea>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-400">Interests <span className="text-gray-600 text-xs">(comma-separated)</span></label>
          <input 
            type="text" 
            value={formData.interests}
            onChange={(e) => handleInputChange('interests', e.target.value)}
            placeholder="e.g. AI & ML, Web3, Design"
            className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-[#6C47FF]" 
          />
        </div>

        <div className="pt-4 border-t border-white/10 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Button 
              onClick={handleSave}
              disabled={saveStatus === 'saving'}
              className="bg-[#6C47FF] hover:bg-[#5835e5] disabled:opacity-50"
            >
              {saveStatus === 'saving' ? 'Saving...' : 'Save Changes'}
            </Button>
            {saveStatus === 'success' && (
              <span className="text-xs font-bold text-emerald-400 animate-fade-in">✓ Profile saved successfully</span>
            )}
            {saveStatus === 'error' && (
              <span className="text-xs font-bold text-rose-400 animate-fade-in">✗ Failed to save — try again</span>
            )}
          </div>
          <Button variant="outline" className="text-red-400 border-red-500/30 hover:bg-red-500/10">Delete Account</Button>
        </div>
      </Card>
    </div>
  );
};

export const UserDashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const { quizCompleted } = useRecommendationStore();
  const [showQuiz, setShowQuiz] = useState(false);

  // Trigger preference quiz automatically if not completed
  useEffect(() => {
    if (!quizCompleted) {
      const timer = setTimeout(() => {
        setShowQuiz(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [quizCompleted]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'tickets', label: 'My Tickets', icon: Ticket },
    { id: 'registrations', label: 'My Registrations', icon: CalendarCheck },
    { id: 'saved', label: 'Saved Events', icon: Bookmark },
    { id: 'reviews', label: 'My Reviews', icon: Star },
    { id: 'settings', label: 'Profile Settings', icon: Settings },
    { id: 'ai', label: 'AI For You', icon: Sparkles, ai: true },
    { id: 'live', label: 'Live Activities', icon: Radio, live: true },
  ];

  return (
    <div className="flex min-h-screen bg-[#0a0a0a] text-white">
      {/* Quiz Modal */}
      {showQuiz && (
        <PreferenceQuiz onComplete={() => setShowQuiz(false)} />
      )}

      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 p-6 hidden md:flex flex-col gap-2">
        <div className="mb-8 px-4">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#6C47FF] to-[#00C896]">EventSphere</h1>
        </div>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() =>
                tab.id === 'live' ? navigate('/live')
                : tab.id === 'ai' ? navigate('/recommendations')
                : setActiveTab(tab.id)
              }
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive ? 'bg-[#6C47FF]/20 text-[#6C47FF]'
                : tab.live ? 'text-red-400 hover:bg-red-500/10'
                : tab.ai ? 'text-[#a78bfa] hover:bg-[#6C47FF]/10'
                : 'hover:bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 ${tab.live ? 'animate-pulse' : ''}`} />
              <span className="font-medium">{tab.label}</span>
              {tab.live && (
                <span className="ml-auto px-1.5 py-0.5 bg-red-500/20 text-red-400 text-[9px] font-black rounded-full border border-red-500/30">
                  LIVE
                </span>
              )}
              {tab.ai && (
                <span className="ml-auto px-1.5 py-0.5 bg-[#6C47FF]/20 text-[#a78bfa] text-[9px] font-black rounded-full border border-[#6C47FF]/20">
                  AI
                </span>
              )}
            </button>
          );
        })}
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Mobile Nav Toggle could go here */}
        <div className="max-w-5xl mx-auto">
          {activeTab === 'overview' && <OverviewTab user={user} onOpenQuiz={() => setShowQuiz(true)} />}
          {activeTab === 'tickets' && <TicketsTab />}
          {activeTab === 'registrations' && <RegistrationsTab />}
          {activeTab === 'saved' && <SavedEventsTab />}
          {activeTab === 'reviews' && <ReviewsTab />}
          {activeTab === 'settings' && <SettingsTab user={user} />}
        </div>
      </main>
    </div>
  );
};
