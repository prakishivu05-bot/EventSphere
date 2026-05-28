import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Users, ArrowUpRight, ShieldCheck, Activity, Bell } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

const REALTIME_MOCK_CHECKINS = [
  { name: 'Sarah Connor', ticket: 'VIP Access', time: 'Just now', color: 'text-pink-400 border-pink-500/20 bg-pink-500/5' },
  { name: 'Alex Mercer', ticket: 'General Admission', time: '1s ago', color: 'text-brand-cyan border-brand-cyan/20 bg-brand-cyanGlow' },
  { name: 'Elena Rostova', ticket: 'Speaker Pass', time: '4s ago', color: 'text-brand-purple border-brand-purple/20 bg-brand-purpleGlow' },
  { name: 'Marcus Vance', ticket: 'VIP Access', time: '7s ago', color: 'text-pink-400 border-pink-500/20 bg-pink-500/5' },
  { name: 'Jane Doe', ticket: 'General Admission', time: '12s ago', color: 'text-brand-cyan border-brand-cyan/20 bg-brand-cyanGlow' },
];

const METRICS = [
  { label: 'Active Check-Ins', value: '1,842', trend: '+12.4%', icon: ShieldCheck, color: 'text-emerald-400' },
  { label: 'Ticket Revenue', value: '$142,500', trend: '+18.2%', icon: TrendingUp, color: 'text-brand-cyan' },
  { label: 'Total Registrations', value: '2,400', trend: '+8.7%', icon: Users, color: 'text-brand-purple' },
];

export const AnalyticsPreview = () => {
  const [checkins, setCheckins] = useState(REALTIME_MOCK_CHECKINS.slice(0, 3));
  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Simulate incoming real-time check-ins
  useEffect(() => {
    const names = ['Damian Lillard', 'Bruce Wayne', 'Selina Kyle', 'Arthur Dent', 'Trillian Astra', 'Diana Prince'];
    const tickets = ['VIP Access', 'General Admission', 'Speaker Pass', 'Press Pass'];
    const colors = [
      'text-pink-400 border-pink-500/20 bg-pink-500/5',
      'text-brand-cyan border-brand-cyan/20 bg-brand-cyanGlow',
      'text-brand-purple border-brand-purple/20 bg-brand-purpleGlow',
    ];

    const interval = setInterval(() => {
      const randomName = names[Math.floor(Math.random() * names.length)];
      const randomTicket = tickets[Math.floor(Math.random() * tickets.length)];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      const newCheckin = {
        name: randomName,
        ticket: randomTicket,
        time: 'Just now',
        color: randomColor,
      };

      setCheckins((prev) => {
        // Shift times on previous check-ins
        const updatedPrev = prev.map((c, idx) => ({
          ...c,
          time: idx === 0 ? '3s ago' : idx === 1 ? '6s ago' : `${(idx + 1) * 4}s ago`,
        }));
        return [newCheckin, ...updatedPrev.slice(0, 2)];
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // SVG Chart points
  const points = [
    { x: 30, y: 140, label: '09:00 AM', value: '250 check-ins' },
    { x: 90, y: 110, label: '11:00 AM', value: '620 check-ins' },
    { x: 150, y: 125, label: '01:00 PM', value: '890 check-ins' },
    { x: 210, y: 60, label: '03:00 PM', value: '1,450 check-ins' },
    { x: 270, y: 80, label: '05:00 PM', value: '1,680 check-ins' },
    { x: 330, y: 30, label: '07:00 PM', value: '1,842 check-ins' },
  ];

  // Convert points to SVG Path
  const dPath = `M ${points.map((p) => `${p.x},${p.y}`).join(' L ')}`;
  const areaPath = `${dPath} L 330,170 L 30,170 Z`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch w-full">
      {/* Chart Section */}
      <div className="lg:col-span-8">
        <SpotlightCard className="bg-black/30 border-white/5 h-full flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <span className="text-[10px] tracking-widest font-black text-brand-cyan uppercase">Live Performance</span>
                <h4 className="text-lg font-bold text-white flex items-center gap-2 mt-0.5">
                  Attendee Entry Flow <Activity className="h-4 w-4 text-brand-purple animate-pulse" />
                </h4>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="font-semibold">Live Monitoring</span>
              </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {METRICS.map((m, idx) => {
                const Icon = m.icon;
                return (
                  <div key={idx} className="p-3.5 rounded-xl border border-card-border/50 bg-black/20">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-bold text-brand-muted uppercase truncate max-w-[90%]">{m.label}</span>
                      <Icon className={`h-3.5 w-3.5 ${m.color}`} />
                    </div>
                    <div className="flex items-baseline gap-1.5 mt-2">
                      <span className="text-md md:text-lg font-extrabold text-white">{m.value}</span>
                      <span className="text-[10px] text-emerald-400 font-bold">{m.trend}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Main Interactive Graph */}
            <div className="relative pt-4 h-48 md:h-56">
              <svg className="w-full h-full" viewBox="0 0 360 180" preserveAspectRatio="none">
                {/* Horizontal Grid Lines */}
                <line x1="20" y1="30" x2="350" y2="30" stroke="rgba(255,255,255,0.05)" strokeDasharray="3,3" />
                <line x1="20" y1="75" x2="350" y2="75" stroke="rgba(255,255,255,0.05)" strokeDasharray="3,3" />
                <line x1="20" y1="120" x2="350" y2="120" stroke="rgba(255,255,255,0.05)" strokeDasharray="3,3" />
                <line x1="20" y1="165" x2="350" y2="165" stroke="rgba(255,255,255,0.08)" />

                {/* Shaded Area under Curve */}
                <motion.path
                  d={areaPath}
                  fill="url(#chartGlow)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.8 }}
                  transition={{ duration: 1, delay: 0.5 }}
                />

                {/* Line Path */}
                <motion.path
                  d={dPath}
                  fill="none"
                  stroke="url(#lineGradient)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, ease: 'easeInOut' }}
                />

                {/* Data Points */}
                {points.map((pt, idx) => (
                  <g key={idx}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4"
                      className="fill-brand-cyan stroke-black stroke-2 cursor-pointer hover:r-6 transition-all"
                      onMouseEnter={() => setHoveredPoint(pt)}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                    {/* Pulsing glow ring around last point */}
                    {idx === points.length - 1 && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="8"
                        className="fill-none stroke-brand-cyan/40 stroke-1 animate-ping"
                        style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}
                      />
                    )}
                  </g>
                ))}

                {/* Gradients */}
                <defs>
                  <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="50%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                  <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(6, 182, 212, 0.15)" />
                    <stop offset="100%" stopColor="rgba(3, 3, 3, 0)" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Tooltip Overlay */}
              <AnimatePresence>
                {hoveredPoint && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute bg-zinc-900 border border-white/10 rounded-lg p-2 text-xs font-mono z-30 pointer-events-none"
                    style={{
                      left: `calc(${(hoveredPoint.x / 360) * 100}% - 40px)`,
                      top: `calc(${(hoveredPoint.y / 180) * 100}% - 50px)`,
                    }}
                  >
                    <div className="text-white font-bold">{hoveredPoint.value}</div>
                    <div className="text-brand-muted text-[10px]">{hoveredPoint.label}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="text-[10px] font-mono text-brand-muted text-right pr-2">
            * Drag or hover points to query historical database entry points
          </div>
        </SpotlightCard>
      </div>

      {/* Live Stream Panel */}
      <div className="lg:col-span-4 flex flex-col justify-between">
        <SpotlightCard className="bg-black/30 border-white/5 flex-1 flex flex-col justify-between" glowColor="rgba(6, 182, 212, 0.15)">
          <div>
            <div className="flex justify-between items-center pb-4 border-b border-card-border/50 mb-6">
              <div className="flex items-center gap-2">
                <Bell className="h-4.5 w-4.5 text-brand-cyan animate-bounce" />
                <h4 className="text-md font-bold text-white">Live Check-In Feed</h4>
              </div>
              <span className="text-[10px] font-mono text-brand-cyan">Active Gate A</span>
            </div>

            {/* Check-ins stream list */}
            <div className="space-y-3.5 min-h-[220px]">
              <AnimatePresence initial={false}>
                {checkins.map((c, idx) => (
                  <motion.div
                    key={c.name + idx}
                    initial={{ opacity: 0, x: -20, height: 0 }}
                    animate={{ opacity: 1, x: 0, height: 'auto' }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="overflow-hidden"
                  >
                    <div className="flex justify-between items-center p-3 rounded-lg border border-card-border bg-black/40">
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-white">{c.name}</div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded border ${c.color.split(' ')[0]} ${c.color.split(' ')[1]} ${c.color.split(' ')[2]}`}>
                            {c.ticket}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] text-brand-muted font-mono">{c.time}</span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <div className="border-t border-card-border/50 pt-5 mt-6 flex justify-between items-center">
            <div>
              <div className="text-xs font-semibold text-white">Security Gateway</div>
              <p className="text-[10px] text-brand-muted">HMAC-SHA256 Encrypted</p>
            </div>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
};
