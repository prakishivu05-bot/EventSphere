import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { Spinner } from '../components/ui/Spinner';
import { 
  TrendingUp, Users, DollarSign, Clock, ShieldCheck, 
  RefreshCw, FileOutput, Calendar, Eye, Activity, Sparkles, AlertCircle
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell
} from 'recharts';
import axiosInstance from '../api/axiosInstance';
import { useToast } from '../components/ui/Toast';

// Mock high-fidelity data sets for fallback & beautiful rendering
const MOCK_TIME_DATA = {
  '24h': {
    revenue: [
      { time: '09:00', revenue: 1500, registrations: 12, checkins: 8 },
      { time: '11:00', revenue: 3200, registrations: 24, checkins: 42 },
      { time: '13:00', revenue: 2800, registrations: 18, checkins: 89 },
      { time: '15:00', revenue: 4900, registrations: 38, checkins: 110 },
      { time: '17:00', revenue: 6200, registrations: 52, checkins: 55 },
      { time: '19:00', revenue: 8400, registrations: 68, checkins: 12 },
      { time: '21:00', revenue: 9500, registrations: 80, checkins: 2 }
    ],
    attendance: [
      { hour: '09 AM', present: 22, absent: 5 },
      { hour: '11 AM', present: 88, absent: 10 },
      { hour: '01 PM', present: 142, absent: 15 },
      { hour: '03 PM', present: 198, absent: 18 },
      { hour: '05 PM', present: 244, absent: 20 },
      { hour: '07 PM', present: 282, absent: 22 }
    ]
  },
  '7d': {
    revenue: [
      { day: 'Mon', revenue: 12000, registrations: 80, checkins: 52 },
      { day: 'Tue', revenue: 18000, registrations: 120, checkins: 98 },
      { day: 'Wed', revenue: 15000, registrations: 100, checkins: 122 },
      { day: 'Thu', revenue: 26000, registrations: 180, checkins: 210 },
      { day: 'Fri', revenue: 22000, registrations: 140, checkins: 198 },
      { day: 'Sat', revenue: 32000, registrations: 220, checkins: 322 },
      { day: 'Sun', revenue: 42500, registrations: 310, checkins: 410 }
    ],
    attendance: [
      { day: 'Mon', present: 185, absent: 32 },
      { day: 'Tue', present: 290, absent: 40 },
      { day: 'Wed', present: 210, absent: 25 },
      { day: 'Thu', present: 480, absent: 55 },
      { day: 'Fri', present: 395, absent: 42 },
      { day: 'Sat', present: 680, absent: 68 },
      { day: 'Sun', present: 820, absent: 72 }
    ]
  },
  '30d': {
    revenue: Array.from({ length: 30 }, (_, i) => ({
      day: `Day ${i+1}`,
      revenue: Math.floor(Math.random() * 25000) + 8000,
      registrations: Math.floor(Math.random() * 150) + 40,
      checkins: Math.floor(Math.random() * 120) + 20
    })),
    attendance: Array.from({ length: 6 }, (_, i) => ({
      day: `Week ${i+1}`,
      present: Math.floor(Math.random() * 400) + 200,
      absent: Math.floor(Math.random() * 50) + 10
    }))
  }
};

const MOCK_EVENT_POPULARITY = [
  { name: 'AI Developers Conf', registrations: 420, capacity: 500, revenue: 37800 },
  { name: 'Hack the Sphere Web3', registrations: 250, capacity: 300, revenue: 22500 },
  { name: 'SaaS Startup Summit', registrations: 812, capacity: 1000, revenue: 104748 },
  { name: 'Rust WASM Meetup', registrations: 360, capacity: 400, revenue: 0 },
  { name: 'Cyber Security Drill', registrations: 120, capacity: 150, revenue: 9000 },
];

const MOCK_FUNNEL = [
  { stage: 'Event Page Impressions', count: 12000, percentage: 100, fill: '#06b6d4' },
  { stage: 'Interest / Clicks', count: 7200, percentage: 60, fill: '#3b82f6' },
  { stage: 'Registrations Init', count: 3200, percentage: 26.6, fill: '#8b5cf6' },
  { stage: 'Payments Completed', count: 2400, percentage: 20, fill: '#ec4899' },
  { stage: 'Gate Gate Check-Ins', count: 1842, percentage: 15.3, fill: '#10b981' }
];

// Activity density points mapping days (Mon-Sun) vs active hours (0h - 23h)
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 24 }, (_, i) => `${i}h`);

export const AnalyticsView = () => {
  const [timeHorizon, setTimeHorizon] = useState('7d');
  const [isSyncing, setIsSyncing] = useState(false);
  const [liveData, setLiveData] = useState(null);
  const { showToast } = useToast();

  const activeRevenueData = MOCK_TIME_DATA[timeHorizon].revenue;
  const activeAttendanceData = MOCK_TIME_DATA[timeHorizon].attendance;

  // Retrieve actual payments for dynamic calculation (if backend online)
  const fetchLiveTelemetry = async () => {
    setIsSyncing(true);
    showToast('Synthesizing dynamic ledger telemetry...', 'info');
    
    try {
      const response = await axiosInstance.get('/payments');
      if (response.data?.success) {
        const paymentsList = response.data.data || [];
        setLiveData(paymentsList);
        showToast('Real-time database records integrated.', 'success');
      }
    } catch (err) {
      console.warn('Real API failed. Falling back to sandbox analytics dataset.');
    } finally {
      setTimeout(() => {
        setIsSyncing(false);
      }, 800);
    }
  };

  useEffect(() => {
    fetchLiveTelemetry();
  }, []);

  const handleExportCSV = async () => {
    showToast('Compiling financial transaction node matrix...', 'info');
    try {
      const token = localStorage.getItem('token');
      // Download directly from backend
      const response = await axiosInstance.get('/payments/export', {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'text/csv' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', 'eventsphere_payment_ledger.csv');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      showToast('Payment ledger downloaded successfully.', 'success');
    } catch (err) {
      // Fallback frontend download generator
      const headers = 'Payment ID,Transaction ID,Amount,Date,Method,Status\n';
      const rows = (liveData || []).map(p => 
        `${p.id},${p.transactionId},${p.amount},${p.createdAt},${p.paymentMethod},${p.status}`
      ).join('\n');
      
      const blob = new Blob([headers + rows], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'sandbox_payments_export.csv');
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      showToast('Sandbox payments CSV generated locally.', 'success');
    }
  };

  // Dynamically calculate KPI summary stats from either live data or mock defaults
  const totalPaidRevenue = liveData
    ? liveData.filter(p => p.status === 'COMPLETED').reduce((sum, p) => sum + parseFloat(p.amount), 0)
    : 142500;
  
  const totalRegistrations = liveData ? liveData.length : 2400;

  const KPI_CARDS = [
    { 
      title: 'Aggregate Revenue', 
      value: totalPaidRevenue, 
      isCurrency: true, 
      trend: '+18.2% from last week', 
      icon: DollarSign, 
      color: 'text-brand-cyan', 
      glow: 'rgba(6, 182, 212, 0.12)' 
    },
    { 
      title: 'Gross Registrations', 
      value: totalRegistrations, 
      isCurrency: false, 
      trend: '+8.7% from yesterday', 
      icon: Users, 
      color: 'text-brand-purple', 
      glow: 'rgba(139, 92, 246, 0.12)' 
    },
    { 
      title: 'Entry Check-Ins', 
      value: 1842, 
      isCurrency: false, 
      total: 2400, 
      trend: '76.8% access clearance', 
      icon: ShieldCheck, 
      color: 'text-emerald-400', 
      glow: 'rgba(16, 185, 129, 0.12)' 
    },
    { 
      title: 'Neural API Latency', 
      value: 1.8, 
      suffix: 'ms',
      isCurrency: false, 
      trend: 'Within speed SLA', 
      icon: Clock, 
      color: 'text-pink-500', 
      glow: 'rgba(236, 72, 153, 0.12)' 
    },
  ];

  return (
    <PageWrapper className="space-y-8 pb-16">
      {/* 1. CONTROL HEADER BANNER */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between p-6 bg-zinc-950/40 border border-card-border/60 rounded-2xl backdrop-blur-md relative overflow-hidden">
        {/* Glow ambient */}
        <div className="absolute -left-16 -top-16 h-36 w-36 rounded-full bg-brand-cyan/5 blur-[50px] pointer-events-none" />
        <div className="absolute -right-16 -bottom-16 h-36 w-36 rounded-full bg-brand-purple/5 blur-[50px] pointer-events-none" />

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-brand-cyanGlow border border-brand-cyan/25 text-brand-cyan animate-pulse">
              TELEMETRY CORE ONLINE
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            Premium Trends & Telemetry
          </h2>
          <p className="text-xs md:text-sm text-brand-muted">
            Track entry gate velocities, inspect global sales velocity, and evaluate SaaS funnel analytics.
          </p>
        </div>

        {/* Global Action Switches */}
        <div className="flex flex-wrap gap-3 items-center">
          {/* Time range picker */}
          <div className="flex bg-black/40 border border-card-border p-1 rounded-xl">
            {['24h', '7d', '30d'].map((hz) => (
              <button
                key={hz}
                onClick={() => setTimeHorizon(hz)}
                className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                  timeHorizon === hz
                    ? 'bg-brand-cyanGlow border border-brand-cyan/20 text-white'
                    : 'text-brand-muted hover:text-white'
                }`}
              >
                {hz}
              </button>
            ))}
          </div>

          <Button
            variant="secondary"
            size="sm"
            iconLeft={<RefreshCw className={`h-4.5 w-4.5 ${isSyncing ? 'animate-spin' : ''}`} />}
            onClick={fetchLiveTelemetry}
            disabled={isSyncing}
          >
            {isSyncing ? 'Syncing...' : 'Sync Telemetry'}
          </Button>

          <Button
            variant="primary"
            size="sm"
            iconLeft={<FileOutput className="h-4.5 w-4.5" />}
            onClick={handleExportCSV}
          >
            Export Ledger
          </Button>
        </div>
      </div>

      {/* 2. DYNAMIC KPI BLOCKS */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {KPI_CARDS.map((card, idx) => {
          const Icon = card.icon;
          return (
            <SpotlightCard key={idx} className="bg-black/20 border-white/5 relative overflow-hidden p-6 rounded-2xl flex flex-col justify-between">
              {/* Corner ambient glow */}
              <div 
                className="absolute -top-16 -right-16 h-32 w-32 rounded-full blur-[35px] pointer-events-none" 
                style={{ background: card.glow, opacity: 0.2 }}
              />

              <div className="flex items-center justify-between pb-3">
                <span className="text-[10px] font-black tracking-widest text-brand-muted uppercase">
                  {card.title}
                </span>
                <div className="p-2 bg-white/5 border border-white/10 rounded-xl">
                  <Icon className={`h-4.5 w-4.5 ${card.color}`} />
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-baseline">
                  {card.isCurrency ? '$' : ''}
                  <AnimatedCounter value={card.value} />
                  {card.suffix || ''}
                  {card.total && (
                    <span className="text-xs font-semibold text-brand-muted ml-1.5">
                      / {card.total}
                    </span>
                  )}
                </h3>
                
                {/* Micro Progress Line for entry status */}
                {card.total && (
                  <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden my-2">
                    <div 
                      className="h-full bg-emerald-400 rounded-full" 
                      style={{ width: `${(card.value / card.total) * 100}%` }}
                    />
                  </div>
                )}

                <p className="text-[10px] text-emerald-400 font-black tracking-wide uppercase flex items-center gap-1">
                  <Activity className="h-3 w-3" />
                  {card.trend}
                </p>
              </div>
            </SpotlightCard>
          );
        })}
      </div>

      {/* 3. CHARTS ROW */}
      <div className="grid gap-8 grid-cols-1 lg:grid-cols-12">
        
        {/* Weekly Revenue Flow Area Chart */}
        <div className="lg:col-span-8">
          <Card className="bg-zinc-950/20 border-white/5">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4">
              <div>
                <CardTitle className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp className="h-4.5 w-4.5 text-brand-cyan" />
                  Sales Velocity & Registrations
                </CardTitle>
                <CardDescription>Aggregate metrics comparing cash collection vs signup counts</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activeRevenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorRegistrations" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis 
                      dataKey={timeHorizon === '24h' ? 'time' : 'day'} 
                      stroke="#52525b" 
                      fontSize={10} 
                      tickLine={false} 
                    />
                    <YAxis stroke="#52525b" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#09090b', borderColor: 'rgba(255,255,255,0.1)' }}
                      labelStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                      itemStyle={{ fontSize: '12px' }}
                    />
                    <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', color: '#fff' }} />
                    <Area 
                      name="Revenue ($)" 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#06b6d4" 
                      strokeWidth={2.5} 
                      fillOpacity={1} 
                      fill="url(#colorRevenue)" 
                    />
                    <Area 
                      name="Registrations" 
                      type="monotone" 
                      dataKey="registrations" 
                      stroke="#8b5cf6" 
                      strokeWidth={2.5} 
                      fillOpacity={1} 
                      fill="url(#colorRegistrations)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Check-in Bar Chart */}
        <div className="lg:col-span-4">
          <Card className="bg-zinc-950/20 border-white/5 flex flex-col justify-between h-full">
            <CardHeader>
              <CardTitle className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-brand-pink" />
                Check-In Velocity Flow
              </CardTitle>
              <CardDescription>Gate entries checked-in by hourly flow</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center">
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activeAttendanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis 
                      dataKey={timeHorizon === '24h' ? 'hour' : 'day'} 
                      stroke="#52525b" 
                      fontSize={9} 
                      tickLine={false} 
                    />
                    <YAxis stroke="#52525b" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#09090b', borderColor: 'rgba(255,255,255,0.1)' }}
                      labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                      itemStyle={{ fontSize: '11px' }}
                    />
                    <Bar name="Present" dataKey="present" fill="#ec4899" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>

      {/* 4. ACTIVITY HEATMAP & FUNNEL ROW */}
      <div className="grid gap-8 grid-cols-1 lg:grid-cols-12 items-stretch">
        
        {/* Left Side: Funnel Analytics */}
        <div className="lg:col-span-6 flex flex-col">
          <Card className="bg-zinc-950/20 border-white/5 h-full flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-brand-purple" />
                SaaS Conversion Funnel
              </CardTitle>
              <CardDescription>Conversion steps from page impressions down to physical gate entries</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-4 flex-1 flex flex-col justify-around">
              {MOCK_FUNNEL.map((f, idx) => (
                <div key={idx} className="space-y-1.5 w-full">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-zinc-300 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: f.fill }} />
                      {f.stage}
                    </span>
                    <span className="font-mono text-brand-muted">
                      {f.count.toLocaleString()} ({f.percentage}%)
                    </span>
                  </div>
                  <div className="h-3 w-full bg-zinc-900/60 border border-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${f.percentage}%` }}
                      transition={{ duration: 0.8, delay: idx * 0.1 }}
                      className="h-full rounded-full"
                      style={{ 
                        background: `linear-gradient(90deg, ${f.fill} 0%, rgba(255,255,255,0.1) 100%)`
                      }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Popularity comparing spaces */}
        <div className="lg:col-span-6 flex flex-col">
          <Card className="bg-zinc-950/20 border-white/5 h-full flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-brand-cyan" />
                Event Space Popularity
              </CardTitle>
              <CardDescription>Aggregate registrations vs cash volumes per event</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 flex-1 flex flex-col justify-around">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MOCK_EVENT_POPULARITY} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis type="number" stroke="#52525b" fontSize={9} tickLine={false} />
                    <YAxis dataKey="name" type="category" stroke="#52525b" fontSize={9} tickLine={false} width={80} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09090b', borderColor: 'rgba(255,255,255,0.1)' }}
                      labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                      itemStyle={{ fontSize: '11px' }}
                    />
                    <Legend verticalAlign="top" iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                    <Bar name="Registrations" dataKey="registrations" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                    <Bar name="Revenue ($)" dataKey="revenue" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>

      {/* 5. PEAK ACTIVITY HEATMAP GRID */}
      <Card className="bg-zinc-950/20 border-white/5">
        <CardHeader>
          <CardTitle className="text-md font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Activity className="h-4.5 w-4.5 text-brand-pink" />
            24/7 Peak Gateway Telemetry Activity
          </CardTitle>
          <CardDescription>Hourly density map of transactions, gate scans, and AI assistant compilation requests</CardDescription>
        </CardHeader>
        <CardContent className="pt-4 overflow-x-auto">
          {/* Custom Heatmap Grid */}
          <div className="min-w-[700px] space-y-2">
            <div className="flex items-center text-[10px] text-zinc-500 font-mono">
              <span className="w-12 shrink-0">Day</span>
              <div className="flex-1 flex justify-between">
                {HOURS.filter((_, idx) => idx % 2 === 0).map((h, i) => (
                  <span key={i} className="w-8 text-center">{h}</span>
                ))}
              </div>
            </div>

            {DAYS.map((day, dIdx) => (
              <div key={day} className="flex items-center gap-1.5">
                <span className="w-12 text-[10px] text-zinc-300 font-bold font-mono uppercase">{day}</span>
                <div className="flex-1 flex justify-between gap-1">
                  {HOURS.map((hour, hIdx) => {
                    // Generate pseudo-random density index representing active slots
                    let density = 0.1;
                    if ((hIdx >= 9 && hIdx <= 17) && (dIdx < 5)) {
                      density = 0.7 + (Math.random() * 0.3); // active working day hours
                    } else if (hIdx >= 19 && hIdx <= 22) {
                      density = 0.4 + (Math.random() * 0.4); // evening events
                    } else if (dIdx >= 5) {
                      density = 0.2 + (Math.random() * 0.5); // weekend random activity
                    }

                    // Map density to background color styles
                    let bgStyle = { backgroundColor: 'rgba(255, 255, 255, 0.02)' };
                    if (density > 0.8) {
                      bgStyle = { backgroundColor: '#06b6d4', boxShadow: '0 0 10px rgba(6, 182, 212, 0.5)' };
                    } else if (density > 0.6) {
                      bgStyle = { backgroundColor: 'rgba(6, 182, 212, 0.7)' };
                    } else if (density > 0.4) {
                      bgStyle = { backgroundColor: 'rgba(139, 92, 246, 0.5)' };
                    } else if (density > 0.2) {
                      bgStyle = { backgroundColor: 'rgba(139, 92, 246, 0.2)' };
                    }

                    return (
                      <div 
                        key={hour} 
                        style={bgStyle} 
                        className="flex-1 aspect-square rounded-[3px] border border-white/5 transition-all hover:scale-125 cursor-pointer"
                        title={`${day} at ${hour}: active rate ${(density * 100).toFixed(0)}%`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Heatmap Legend */}
            <div className="flex items-center justify-end gap-3 text-[10px] text-brand-muted pt-4 font-mono uppercase">
              <span>Less Active</span>
              <div className="flex gap-1">
                <span className="w-3.5 h-3.5 rounded bg-white/5 border border-white/5" />
                <span className="w-3.5 h-3.5 rounded bg-[rgba(139,92,246,0.2)]" />
                <span className="w-3.5 h-3.5 rounded bg-[rgba(139,92,246,0.5)]" />
                <span className="w-3.5 h-3.5 rounded bg-[rgba(6,182,212,0.7)]" />
                <span className="w-3.5 h-3.5 rounded bg-[#06b6d4] shadow-[0_0_5px_#06b6d4]" />
              </div>
              <span>Highly Scanned</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </PageWrapper>
  );
};

export default AnalyticsView;
