import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEventStore } from '../../stores/useEventStore';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
  LineChart, Line,
  Legend
} from 'recharts';
import { 
  Plus, Users, Calendar, Award, CheckCircle2, ChevronRight, Zap, 
  TrendingUp, DollarSign, Clock, ShieldCheck, Search, Activity, 
  Bell, FileOutput, RefreshCw 
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

// Mock Admin Data
const KPI_STATS = [
  { title: 'Gross Revenue', value: '$142,500', trend: '+18.2% from last week', icon: DollarSign, color: 'text-brand-cyan', glow: 'rgba(6, 182, 212, 0.15)' },
  { title: 'Total Registrations', value: '2,400', trend: '+8.7% from yesterday', icon: Users, color: 'text-brand-purple', glow: 'rgba(139, 92, 246, 0.15)' },
  { title: 'Checked In', value: '1,842 / 2,400', trend: '76.8% entry completed', icon: ShieldCheck, color: 'text-emerald-500', glow: 'rgba(16, 185, 129, 0.15)' },
  { title: 'Uptime Latency', value: '1.8ms', trend: 'Within speed SLA', icon: Clock, color: 'text-pink-500', glow: 'rgba(236, 72, 153, 0.15)' },
];

const REVENUE_DATA = [
  { name: 'Mon', revenue: 12000, registrations: 80 },
  { name: 'Tue', revenue: 18000, registrations: 120 },
  { name: 'Wed', revenue: 15000, registrations: 100 },
  { name: 'Thu', revenue: 26000, registrations: 180 },
  { name: 'Fri', revenue: 22000, registrations: 140 },
  { name: 'Sat', revenue: 32000, registrations: 220 },
  { name: 'Sun', revenue: 42500, registrations: 310 },
];

const ATTENDANCE_DATA = [
  { time: '09:00 AM', entries: 120, rate: 85 },
  { time: '11:00 AM', entries: 380, rate: 92 },
  { time: '01:00 PM', entries: 420, rate: 94 },
  { time: '03:00 PM', entries: 560, rate: 91 },
  { time: '05:00 PM', entries: 280, rate: 89 },
  { time: '07:00 PM', entries: 82, rate: 95 },
];

const MOCK_EVENTS = [
  { id: 'evt-101', name: 'AI Developers Conference 2026', date: 'June 18, 2026', revenue: '$62,400', guests: '420/500', status: 'Active', color: 'bg-brand-cyan/15 text-brand-cyan' },
  { id: 'evt-102', name: 'Web3 Hackathon: Hack the Sphere', date: 'July 04, 2026', revenue: '$32,000', guests: '250/300', status: 'Pending', color: 'bg-brand-purple/15 text-brand-purple' },
  { id: 'evt-103', name: 'SaaS Startup Summit 2026', date: 'August 12, 2026', revenue: '$48,100', guests: '812/1000', status: 'Active', color: 'bg-emerald-500/15 text-emerald-500' },
  { id: 'evt-104', name: 'Mobile Tech Meetup', date: 'September 22, 2026', revenue: '$0 (Free)', guests: '360/400', status: 'Draft', color: 'bg-zinc-500/15 text-zinc-500' },
];

const AUDIT_LOGS = [
  { user: 'Sarah Connor', action: 'VIP gate entry check-in', time: '1m ago', code: 'GATE-A', type: 'success' },
  { user: 'Alex Mercer', action: 'JWT cookie session verify', time: '4m ago', code: 'AUTH-OK', type: 'success' },
  { user: 'Credential Dispatcher', action: 'Emailed 42 PDF Certificates', time: '12m ago', code: 'SMTP-PIPE', type: 'info' },
  { user: 'Invalid QR Ticket', action: 'Check-in validation denied', time: '18m ago', code: 'GATE-C-FAIL', type: 'error' },
];

const NOTIFICATIONS = [
  { id: 1, message: 'AI Developers Conference is at 94% capacity limit.', type: 'warn' },
  { id: 2, message: 'Crypto validation keys rotated successfully.', type: 'info' },
];

export const AdminDashboard = ({ onOpenCreateModal }) => {
  const navigate = useNavigate();
  const { events } = useEventStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [logs, setLogs] = useState(AUDIT_LOGS);

  const handleSyncData = () => {
    // Simulated live refresh
    alert('Synchronizing gate telemetry logs...');
    setLogs([
      { user: 'Marcus Vance', action: 'Attendee ticket scanning check-in', time: 'Just now', code: 'GATE-B', type: 'success' },
      ...logs.slice(0, 3)
    ]);
  };

  const handleExportData = () => {
    alert('Exporting historical CSV audit trails...\nDownloaded 2,400 attendee nodes.');
  };

  const filteredEvents = events.filter((evt) =>
    evt.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12">
      {/* 1. GREETING BANNER / CONTROL HEADER */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            Administrative Space
          </h2>
          <p className="text-xs md:text-sm text-brand-muted">
            Configure secure QR access parameters, inspect sales graphs, and track live attendee flows.
          </p>
        </div>
        
        {/* Quick Action triggers */}
        <div className="flex gap-2.5 items-center">
          <Button 
            variant="secondary" 
            size="sm" 
            iconLeft={<TrendingUp className="h-4 w-4" />}
            onClick={() => navigate('/analytics')}
          >
            Analytics Hub
          </Button>
          <Button 
            variant="secondary" 
            size="sm" 
            iconLeft={<RefreshCw className="h-4 w-4" />}
            onClick={handleSyncData}
          >
            Sync Telemetry
          </Button>
          <Button 
            variant="primary" 
            size="sm" 
            iconLeft={<Plus className="h-4.5 w-4.5" />}
            onClick={onOpenCreateModal}
          >
            Create Event
          </Button>
        </div>
      </div>

      {/* 2. KPI CARDS */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {KPI_STATS.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} glowOnHover className="bg-black/20 border-white/5 relative overflow-hidden">
              {/* Corner ambient glow */}
              <div 
                className="absolute -top-12 -right-12 h-24 w-24 rounded-full blur-[35px]" 
                style={{ background: stat.glow, opacity: 0.15 }}
              />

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
                <p className="text-[10px] text-emerald-400 font-bold mt-1">{stat.trend}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 3. CHARTS ROW (Revenue, Registrations, Attendance Flow) */}
      <div className="grid gap-8 grid-cols-1 lg:grid-cols-12">
        {/* Large Left Chart: Weekly Revenue and Registrations */}
        <div className="lg:col-span-8">
          <Card className="bg-black/20 border-white/5 h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle>Sales & Ticket Velocity</CardTitle>
                <CardDescription>Aggregate metrics comparing gross revenue vs. signups</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorRegistrations" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} />
                    <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#09090b', borderColor: 'rgba(255,255,255,0.1)' }}
                      labelStyle={{ color: '#fff', fontSize: '12px' }}
                      itemStyle={{ color: '#a855f7', fontSize: '12px' }}
                    />
                    <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', color: '#fff' }} />
                    <Area name="Revenue ($)" type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                    <Area name="Registrations" type="monotone" dataKey="registrations" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorRegistrations)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Smaller Chart: Attendance Speed Flow */}
        <div className="lg:col-span-4">
          <Card className="bg-black/20 border-white/5 h-full">
            <CardHeader>
              <CardTitle>Check-In Velocity</CardTitle>
              <CardDescription>Gate entries mapped by hour</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ATTENDANCE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" stroke="#71717a" fontSize={8} tickLine={false} />
                    <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#09090b', borderColor: 'rgba(255,255,255,0.1)' }}
                      labelStyle={{ color: '#fff', fontSize: '11px' }}
                      itemStyle={{ fontSize: '11px' }}
                    />
                    <Bar name="Checked In" dataKey="entries" fill="#ec4899" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 4. MAIN INFORMATION ROW */}
      <div className="grid gap-8 grid-cols-1 lg:grid-cols-12 items-stretch">
        
        {/* Left Side: Recent Managed Events Table */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          <Card className="bg-black/20 border-white/5 flex-1 flex flex-col justify-between">
            <div>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>Recent Event Hubs</CardTitle>
                  <CardDescription>Status check on your upcoming and completed events</CardDescription>
                </div>

                {/* Filter Input */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted" />
                  <input
                    type="text"
                    placeholder="Search space..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-60 bg-black/40 border border-card-border focus:border-brand-cyan hover:border-brand-muted/30 rounded-lg pl-9 pr-4 py-1.8 text-xs text-white outline-none placeholder-brand-muted transition-all"
                  />
                </div>
              </CardHeader>
              
              <CardContent className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-card-border/60 text-brand-muted font-bold uppercase tracking-wider">
                      <th className="pb-3 pl-2">Event Space</th>
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Revenue</th>
                      <th className="pb-3">Guests</th>
                      <th className="pb-3 text-right pr-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEvents.map((evt) => (
                      <tr 
                        key={evt.id} 
                        className="border-b border-card-border/30 hover:bg-white/5 transition-all cursor-pointer group"
                        onClick={() => navigate(`/events/${evt.id}`)}
                      >
                        <td className="py-3.5 pl-2 font-bold text-white group-hover:text-brand-cyan transition-colors">
                          {evt.title}
                        </td>
                        <td className="py-3.5 text-zinc-300">
                          {new Date(evt.date).toLocaleDateString(undefined, { 
                            month: 'short', 
                            day: 'numeric', 
                            year: 'numeric' 
                          })}
                        </td>
                        <td className="py-3.5 text-zinc-300 font-semibold font-mono">
                          ${(parseFloat(evt.price || 0) * evt.registered).toFixed(2)}
                        </td>
                        <td className="py-3.5 text-zinc-300 font-mono">
                          {evt.registered} / {evt.capacity}
                        </td>
                        <td className="py-3.5 text-right pr-2">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Active
                          </span>
                        </td>
                      </tr>
                    ))}
                    {filteredEvents.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-brand-muted">
                          No event spaces found matching your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </CardContent>
            </div>

            <div className="p-4 border-t border-card-border/40 flex justify-between items-center text-[10px] text-brand-muted font-mono uppercase tracking-wider">
              <span>ACTIVE WORKSPACES: 4</span>
              <button 
                onClick={handleExportData}
                className="hover:text-white transition-colors flex items-center gap-1"
              >
                Export CSV <FileOutput className="h-3 w-3" />
              </button>
            </div>
          </Card>
        </div>

        {/* Right Side: Quick Actions, Notifications & Activity Logs */}
        <div className="lg:col-span-4 space-y-8 flex flex-col justify-between">
          
          {/* Notifications Panel */}
          <Card className="bg-black/20 border-white/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-4.5 w-4.5 text-brand-cyan" />
                Administrative Notices
              </CardTitle>
              <CardDescription>Gate alerts and system warnings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {NOTIFICATIONS.map((notif) => (
                <div 
                  key={notif.id}
                  className={`p-3 rounded-lg border text-xs leading-relaxed ${
                    notif.type === 'warn' 
                      ? 'bg-rose-500/5 border-rose-500/20 text-rose-400' 
                      : 'bg-brand-cyanGlow border-brand-cyan/20 text-brand-cyan'
                  }`}
                >
                  {notif.message}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Activity Feed */}
          <Card className="bg-black/20 border-white/5 flex-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-brand-purple animate-pulse" />
                Live Check-in stream
              </CardTitle>
              <CardDescription>Gate telemetry check-in stack</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {logs.map((log, idx) => (
                <div key={idx} className="flex gap-3 text-xs leading-normal">
                  <div className={`shrink-0 h-2 w-2 rounded-full mt-1.5 ${
                    log.type === 'success' ? 'bg-emerald-400' :
                    log.type === 'error' ? 'bg-rose-500 animate-ping' :
                    'bg-brand-purple'
                  }`} />
                  <div>
                    <p className="text-zinc-200 font-semibold">
                      {log.user} <span className="text-brand-muted font-normal">{log.action}</span>
                    </p>
                    <div className="flex gap-2.5 text-[9px] text-zinc-500 font-mono mt-0.5">
                      <span>{log.time}</span>
                      <span>CODE: {log.code}</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};
