import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEventStore } from '../../stores/useEventStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Award, 
  TrendingUp, 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  Download, 
  Activity, 
  ArrowRight,
  BookOpen,
  MapPin,
  Tag,
  Share2
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

// Mock Student Data
const STATS = [
  { title: 'Registered Events', value: '4', desc: '2 upcoming this month', icon: Calendar, color: 'text-brand-cyan' },
  { title: 'Certificates Earned', value: '3', desc: 'Fully verified on-chain', icon: Award, color: 'text-brand-purple' },
  { title: 'Check-In Success', value: '100%', desc: 'Avg entry: 1.8 seconds', icon: CheckCircle2, color: 'text-emerald-500' },
  { title: 'Knowledge XP', value: '2,450', desc: 'Rank: Tech Architect', icon: TrendingUp, color: 'text-pink-500' },
];

const UPCOMING_EVENTS = [
  {
    id: 'evt-1',
    title: 'AI Developers Conference 2026',
    date: 'June 18, 2026 09:00:00',
    location: 'San Francisco Hub & Virtual',
    description: 'Quantum reach, LLM models, and local model optimizations.',
    badge: 'Primary Event',
    role: 'VIP Attendee',
  },
  {
    id: 'evt-2',
    title: 'Web3 Hackathon: Hack the Sphere',
    date: 'July 04, 2026 10:00:00',
    location: 'Metropolis Virtual Deck',
    description: 'Build decentralized SaaS integrations in 48 hours.',
    badge: 'Hackathon',
    role: 'Competitor',
  },
  {
    id: 'evt-3',
    title: 'Rust Microservices Workshop',
    date: 'July 20, 2026 14:00:00',
    location: 'Virtual Terminal C',
    description: 'High-performance API networking with Actix-web and gRPC.',
    badge: 'Technical Workshop',
    role: 'General Attendee',
  },
];

const AI_RECOMMENDATIONS = [
  {
    title: 'Docker & Kubernetes Deployment',
    match: '98% Match',
    reason: 'Based on your interest in High Performance Systems',
    date: 'August 02, 2026',
    duration: '3 hours',
    color: 'border-brand-cyan/20 bg-brand-cyanGlow text-brand-cyan'
  },
  {
    title: 'Advanced React Design Patterns',
    match: '95% Match',
    reason: 'Based on your UI/UX masterclass completion',
    date: 'August 14, 2026',
    duration: '4 hours',
    color: 'border-brand-purple/20 bg-brand-purpleGlow text-brand-purple'
  },
  {
    title: 'Python Agentic AI Architectures',
    match: '91% Match',
    reason: 'Based on AI Developers Conference registration',
    date: 'September 05, 2026',
    duration: '5 hours',
    color: 'border-pink-500/10 bg-pink-500/5 text-pink-500'
  }
];

const CERTIFICATES = [
  { id: 'cert-1', name: 'SaaS Startup Summit 2025', date: 'October 12, 2025', uid: 'ESP-9804-2025', color: 'from-brand-cyan to-brand-purple' },
  { id: 'cert-2', name: 'UI/UX Masterclass 2025', date: 'December 18, 2025', uid: 'ESP-1124-2025', color: 'from-brand-purple to-brand-pink' },
  { id: 'cert-3', name: 'Advanced JS & V8 Engine Workshop', date: 'March 04, 2026', uid: 'ESP-4320-2026', color: 'from-pink-500 to-brand-cyan' },
];

const ACTIVITIES = [
  { text: 'Registered for Rust Microservices Workshop', time: '2 hours ago', icon: Calendar, color: 'text-brand-cyan' },
  { text: 'Downloaded certificate for Advanced JS Workshop', time: '1 day ago', icon: Award, color: 'text-brand-purple' },
  { text: 'Completed check-in at Advanced JS gate (Gate B)', time: 'March 04, 2026', icon: CheckCircle2, color: 'text-emerald-500' },
  { text: 'Account created and verified on-chain', time: 'September 01, 2025', icon: BookOpen, color: 'text-brand-muted' },
];

export const StudentDashboard = ({ userName = 'Alex Mercer' }) => {
  const navigate = useNavigate();
  const { events } = useEventStore();
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [activeTab, setActiveTab] = useState('all'); // all, upcoming, completed

  const registeredList = events
    .filter((evt) => localStorage.getItem(`registered_${evt.id}`) === 'true')
    .map((evt) => ({
      ...evt,
      badge: evt.category,
      role: 'VIP Attendee'
    }));

  // Calculate live countdown timer to the next event
  useEffect(() => {
    const nextEvent = registeredList[0] || events[0];
    if (!nextEvent) return;
    const targetDate = new Date(nextEvent.date).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setCountdown({ days, hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [events, registeredList.length]);

  const handleDownloadCertificate = (certName) => {
    alert(`Downloading Credential PDF for "${certName}"...\nVerification hash: SHA256-${Math.random().toString(36).substring(7).toUpperCase()}`);
  };

  const handleRegisterRecommendation = (title) => {
    alert(`Successfully registered for: "${title}".\nAdded to your EventSphere account.`);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* 1. GREETING BANNER */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 p-6 md:p-8 bg-black/40 backdrop-blur-md">
        {/* Glow */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 h-44 w-44 rounded-full bg-brand-cyan/10 blur-[80px] pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-black text-brand-cyan bg-brand-cyanGlow border border-brand-cyan/20 px-2 py-0.5 rounded-full">
                <Sparkles className="h-3 w-3" /> Student Space
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Welcome back, {userName}!
            </h2>
            <p className="text-xs md:text-sm text-brand-muted max-w-xl">
              Monitor your event entries, track live certifications, and explore personalized technical agendas.
            </p>
          </div>

          {/* COUNTDOWN TIMER WIDGET */}
          <div className="flex gap-2.5 items-center p-4 bg-zinc-950/60 border border-card-border rounded-xl font-mono text-center shrink-0 w-full md:w-auto">
            <div className="flex items-center gap-2 text-brand-cyan text-xs font-bold mr-2">
              <Clock className="h-4 w-4 animate-pulse" />
              <span className="hidden sm:inline">NEXT EVENT:</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'd', val: countdown.days },
                { label: 'h', val: countdown.hours },
                { label: 'm', val: countdown.minutes },
                { label: 's', val: countdown.seconds },
              ].map((c, i) => (
                <div key={i} className="bg-black/40 border border-card-border rounded-lg px-2.5 py-1.5 min-w-[42px]">
                  <div className="text-sm font-extrabold text-white">
                    {String(c.val).padStart(2, '0')}
                  </div>
                  <div className="text-[8px] text-brand-muted uppercase font-bold">{c.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. STATS CARDS ROW */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} glowOnHover className="bg-black/20 border-white/5">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[10px] font-black tracking-widest text-brand-muted uppercase">
                  {stat.title}
                </CardTitle>
                <div className="p-1.5 bg-white/5 border border-white/10 rounded-lg">
                  <Icon className={`h-4.5 w-4.5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-white tracking-tight">{stat.value}</div>
                <p className="text-[10px] text-brand-muted mt-1 leading-relaxed">{stat.desc}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 3. MAIN CONTENTS GRID */}
      <div className="grid gap-8 grid-cols-1 lg:grid-cols-12 items-stretch">
        
        {/* Left Side: Upcoming Timeline & Certificates Gallery */}
        <div className="lg:col-span-8 space-y-8 flex flex-col justify-between">
          
          {/* Upcoming Timeline & Registration Cards */}
          <Card className="bg-black/20 border-white/5 flex-1">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Upcoming Registrations</CardTitle>
                <CardDescription>Your schedules and entry access tokens</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant={activeTab === 'all' ? 'glowCyan' : 'outline'} 
                  size="sm"
                  onClick={() => setActiveTab('all')}
                  className="text-xs"
                >
                  All
                </Button>
                <Button 
                  variant={activeTab === 'upcoming' ? 'glowCyan' : 'outline'} 
                  size="sm"
                  onClick={() => setActiveTab('upcoming')}
                  className="text-xs"
                >
                  Upcoming
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="relative border-l border-card-border/80 ml-3 pl-6 space-y-8">
                {registeredList.map((evt, idx) => (
                  <div key={evt.id} className="relative">
                    {/* Circle marker */}
                    <div className="absolute -left-[31px] top-1.5 h-4.5 w-4.5 rounded-full border border-card-border bg-background flex items-center justify-center">
                      <span className={`h-2.5 w-2.5 rounded-full ${idx === 0 ? 'bg-brand-cyan animate-pulse' : 'bg-brand-purple'}`} />
                    </div>

                    <div className="glass-panel border-white/5 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-black/40 hover:border-white/10 transition-all">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black uppercase text-brand-cyan bg-brand-cyanGlow border border-brand-cyan/20 px-2 py-0.5 rounded">
                            {evt.badge}
                          </span>
                          <span className="text-[9px] font-bold text-zinc-400">
                            {evt.role}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-white leading-snug">{evt.title}</h4>
                        <p className="text-xs text-brand-muted max-w-md">{evt.description}</p>
                        
                        <div className="flex gap-4 text-[10px] text-zinc-400 font-medium pt-1">
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-brand-muted" />
                            {new Date(evt.date).toLocaleDateString(undefined, {month: 'long', day: 'numeric', year: 'numeric'})}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-brand-muted" />
                            {evt.location}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 w-full md:w-auto mt-2 md:mt-0">
                        {/* Static QR ticket pass trigger */}
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1 md:flex-none text-xs border-brand-cyan/20 text-brand-cyan hover:bg-brand-cyanGlow/25"
                          onClick={() => navigate(`/events/${evt.id}`)}
                        >
                          Show Pass
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Certificates Gallery */}
          <Card className="bg-black/20 border-white/5">
            <CardHeader>
              <CardTitle>Certificates Vault</CardTitle>
              <CardDescription>Verified attendance credentials and cryptographic badges</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-3">
                {CERTIFICATES.map((cert) => (
                  <div 
                    key={cert.id}
                    className="glass-panel border-white/5 rounded-xl p-4 flex flex-col justify-between aspect-[1.5/1] relative overflow-hidden group hover:border-brand-purple/30 hover:shadow-glow-purple/5 transition-all duration-300"
                  >
                    {/* Tiny neon corner glow */}
                    <div className={`absolute -top-12 -right-12 h-24 w-24 rounded-full bg-gradient-to-tr ${cert.color} blur-[25px] opacity-15`} />
                    
                    <div className="space-y-2 relative z-10">
                      <div className="h-8 w-8 rounded bg-white/5 border border-white/10 flex items-center justify-center text-brand-purple">
                        <Award className="h-4.5 w-4.5" />
                      </div>
                      <h5 className="text-xs font-bold text-white leading-normal line-clamp-2">{cert.name}</h5>
                    </div>

                    <div className="border-t border-card-border/50 pt-3 mt-4 flex items-center justify-between text-[9px] relative z-10">
                      <div className="font-mono text-zinc-500">
                        <div>ID: {cert.uid}</div>
                        <div className="mt-0.5">{cert.date}</div>
                      </div>
                      <button
                        onClick={() => handleDownloadCertificate(cert.name)}
                        className="p-1.5 rounded-lg border border-card-border bg-black/40 hover:bg-white/5 text-zinc-400 hover:text-white transition-all"
                        title="Download Certificate PDF"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: AI recommendations & activity feed */}
        <div className="lg:col-span-4 space-y-8 flex flex-col justify-between">
          
          {/* AI recommendations */}
          <Card className="bg-black/20 border-white/5 flex-1 flex flex-col justify-between">
            <div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-brand-cyan animate-pulse" />
                  AI Course Analytics
                </CardTitle>
                <CardDescription>Matching events to your skill path</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {AI_RECOMMENDATIONS.map((rec, idx) => (
                  <div 
                    key={idx} 
                    className="p-3.5 rounded-xl border border-card-border/60 bg-black/40 hover:border-white/10 transition-all flex flex-col gap-2"
                  >
                    <div className="flex justify-between items-center">
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${rec.color}`}>
                        {rec.match}
                      </span>
                      <span className="text-[9px] text-zinc-400 font-bold">{rec.duration}</span>
                    </div>
                    <h5 className="text-xs font-bold text-white leading-snug">{rec.title}</h5>
                    <p className="text-[9px] text-brand-muted leading-relaxed">{rec.reason}</p>
                    <div className="flex items-center justify-between border-t border-card-border/40 pt-2.5 mt-1">
                      <span className="text-[9px] text-zinc-500 font-mono">Starts: {rec.date}</span>
                      <button 
                        onClick={() => handleRegisterRecommendation(rec.title)}
                        className="text-[9px] font-extrabold text-brand-cyan hover:underline flex items-center gap-0.5"
                      >
                        Sign Up <ArrowRight className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </div>
            
            <div className="p-4 border-t border-card-border/40 text-center text-[10px] text-brand-muted font-mono uppercase tracking-wider">
              Recommendations reload weekly
            </div>
          </Card>

          {/* Activity feed */}
          <Card className="bg-black/20 border-white/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-brand-purple" />
                Live Student Logs
              </CardTitle>
              <CardDescription>Recent transaction and gate audits</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {ACTIVITIES.map((act, idx) => {
                const Icon = act.icon;
                return (
                  <div key={idx} className="flex gap-3 text-xs leading-normal">
                    <div className="shrink-0 p-1 rounded-lg border border-card-border bg-black/40 flex items-center justify-center h-7 w-7 text-zinc-400">
                      <Icon className={`h-3.5 w-3.5 ${act.color}`} />
                    </div>
                    <div>
                      <p className="text-zinc-200 font-medium">{act.text}</p>
                      <span className="text-[9px] text-brand-muted font-mono">{act.time}</span>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};
