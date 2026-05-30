import React, { useState } from 'react';
import { Clock, Users, Bell, ArrowLeft, AlertTriangle, CheckCircle, XCircle, Plus, Minus, TrendingUp, Mail } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const MOCK_WAITLIST_EVENTS = [
  {
    id: 1, title: 'TechNova Summit 2026', capacity: 500, registered: 500, waitlist: [
      { id: 'w1', name: 'Emily Zhang', email: 'emily@example.com', position: 1, joinedAt: '2026-05-28T10:30:00', status: 'waiting', priority: 'high' },
      { id: 'w2', name: 'James Wilson', email: 'james@example.com', position: 2, joinedAt: '2026-05-28T11:15:00', status: 'waiting', priority: 'normal' },
      { id: 'w3', name: 'Sarah Park', email: 'sarah@example.com', position: 3, joinedAt: '2026-05-28T14:00:00', status: 'waiting', priority: 'normal' },
      { id: 'w4', name: 'Alex Rivera', email: 'alex@example.com', position: 4, joinedAt: '2026-05-29T08:45:00', status: 'notified', priority: 'low' },
      { id: 'w5', name: 'Priya Sharma', email: 'priya@example.com', position: 5, joinedAt: '2026-05-29T09:20:00', status: 'waiting', priority: 'normal' },
    ],
    autoPromote: true, notificationSent: 1, date: '2026-06-15',
  },
  {
    id: 2, title: 'AI Founders Meetup', capacity: 50, registered: 48, waitlist: [
      { id: 'w6', name: 'Kai Chen', email: 'kai@example.com', position: 1, joinedAt: '2026-05-30T07:00:00', status: 'waiting', priority: 'high' },
    ],
    autoPromote: false, notificationSent: 0, date: '2026-06-22',
  },
];

export const WaitlistPage = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState(MOCK_WAITLIST_EVENTS);
  const [selectedEvent, setSelectedEvent] = useState(events[0]);
  const [expandCapacity, setExpandCapacity] = useState(false);
  const [capacityDelta, setCapacityDelta] = useState(0);

  const handlePromoteUser = (eventId, userId) => {
    setEvents(prev => prev.map(ev => {
      if (ev.id !== eventId) return ev;
      return {
        ...ev,
        registered: ev.registered + 1,
        waitlist: ev.waitlist.map(w =>
          w.id === userId ? { ...w, status: 'promoted' } : w
        ),
      };
    }));
    setSelectedEvent(prev => ({
      ...prev,
      registered: prev.registered + 1,
      waitlist: prev.waitlist.map(w =>
        w.id === userId ? { ...w, status: 'promoted' } : w
      ),
    }));
  };

  const handleRemoveUser = (eventId, userId) => {
    setEvents(prev => prev.map(ev => {
      if (ev.id !== eventId) return ev;
      return {
        ...ev,
        waitlist: ev.waitlist.filter(w => w.id !== userId).map((w, i) => ({ ...w, position: i + 1 })),
      };
    }));
    setSelectedEvent(prev => ({
      ...prev,
      waitlist: prev.waitlist.filter(w => w.id !== userId).map((w, i) => ({ ...w, position: i + 1 })),
    }));
  };

  const handleExpandCapacity = () => {
    if (capacityDelta <= 0) return;
    setEvents(prev => prev.map(ev => {
      if (ev.id !== selectedEvent.id) return ev;
      return { ...ev, capacity: ev.capacity + capacityDelta };
    }));
    setSelectedEvent(prev => ({ ...prev, capacity: prev.capacity + capacityDelta }));
    setCapacityDelta(0);
    setExpandCapacity(false);
  };

  const handleToggleAutoPromote = (eventId) => {
    setEvents(prev => prev.map(ev =>
      ev.id === eventId ? { ...ev, autoPromote: !ev.autoPromote } : ev
    ));
    setSelectedEvent(prev => prev.id === eventId ? { ...prev, autoPromote: !prev.autoPromote } : prev);
  };

  const activeWaitlist = selectedEvent.waitlist.filter(w => w.status === 'waiting');
  const promotedCount = selectedEvent.waitlist.filter(w => w.status === 'promoted').length;
  const fillRate = Math.round((selectedEvent.registered / selectedEvent.capacity) * 100);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#F97316]" /> Waitlist & Capacity Manager
              </h1>
              <p className="text-xs text-gray-500">Manage event waitlists and capacity controls</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Event List Sidebar */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Events with Waitlists</h3>
            {events.map(ev => (
              <button
                key={ev.id}
                onClick={() => setSelectedEvent(ev)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedEvent.id === ev.id
                    ? 'bg-[#6C47FF]/10 border-[#6C47FF]/30'
                    : 'bg-white/5 border-white/5 hover:border-white/20'
                }`}
              >
                <p className="font-medium text-sm">{ev.title}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] text-gray-400">{ev.registered}/{ev.capacity} registered</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    ev.waitlist.filter(w => w.status === 'waiting').length > 0
                      ? 'bg-orange-500/20 text-orange-400'
                      : 'bg-[#00C896]/20 text-[#00C896]'
                  }`}>
                    {ev.waitlist.filter(w => w.status === 'waiting').length} waiting
                  </span>
                </div>
                {/* Fill bar */}
                <div className="w-full h-1.5 bg-black/40 rounded-full mt-2 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, (ev.registered / ev.capacity) * 100)}%`,
                      backgroundColor: ev.registered >= ev.capacity ? '#EF4444' : '#00C896',
                    }}
                  />
                </div>
              </button>
            ))}
          </div>

          {/* Main Panel */}
          <div className="lg:col-span-3 space-y-6">
            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Capacity', value: selectedEvent.capacity, icon: Users, color: '#6C47FF' },
                { label: 'Registered', value: selectedEvent.registered, icon: CheckCircle, color: '#00C896' },
                { label: 'In Waitlist', value: activeWaitlist.length, icon: Clock, color: '#F97316' },
                { label: 'Fill Rate', value: `${fillRate}%`, icon: TrendingUp, color: fillRate >= 100 ? '#EF4444' : '#3B82F6' },
              ].map((stat, i) => (
                <Card key={i} className="p-4 bg-white/5 border-white/10">
                  <stat.icon className="w-5 h-5 mb-2" style={{ color: stat.color }} />
                  <p className="text-2xl font-black">{stat.value}</p>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">{stat.label}</p>
                </Card>
              ))}
            </div>

            {/* Controls Row */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => handleToggleAutoPromote(selectedEvent.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                  selectedEvent.autoPromote
                    ? 'bg-[#00C896]/10 border-[#00C896]/30 text-[#00C896]'
                    : 'bg-white/5 border-white/10 text-gray-400'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                Auto-promote: {selectedEvent.autoPromote ? 'ON' : 'OFF'}
              </button>

              <button
                onClick={() => setExpandCapacity(!expandCapacity)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Expand Capacity
              </button>

              {selectedEvent.registered >= selectedEvent.capacity && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] font-bold text-red-400">
                  <AlertTriangle className="w-3 h-3" /> Event at full capacity
                </span>
              )}
            </div>

            {/* Capacity Expander */}
            <AnimatePresence>
              {expandCapacity && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <Card className="p-5 bg-white/5 border-white/10">
                    <h4 className="font-bold text-sm mb-3">Expand Event Capacity</h4>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setCapacityDelta(Math.max(0, capacityDelta - 10))} className="p-1.5 rounded bg-white/10 hover:bg-white/20 transition-colors">
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-xl font-mono font-bold w-16 text-center">+{capacityDelta}</span>
                        <button onClick={() => setCapacityDelta(capacityDelta + 10)} className="p-1.5 rounded bg-white/10 hover:bg-white/20 transition-colors">
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-xs text-gray-500">New capacity: {selectedEvent.capacity + capacityDelta}</span>
                      <Button onClick={handleExpandCapacity} className="ml-auto bg-[#6C47FF] hover:bg-[#5835e5] text-xs">Apply</Button>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Waitlist Table */}
            <Card className="overflow-hidden bg-white/5 border-white/10">
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#F97316]" /> Waitlist Queue
                </h3>
                <span className="text-[10px] text-gray-500">{selectedEvent.waitlist.length} total entries</span>
              </div>
              {selectedEvent.waitlist.length === 0 ? (
                <div className="p-8 text-center text-gray-500 text-sm">No one on the waitlist</div>
              ) : (
                <div className="divide-y divide-white/5">
                  {selectedEvent.waitlist.map((person, idx) => (
                    <motion.div
                      key={person.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`flex items-center gap-4 px-6 py-4 ${
                        person.status === 'promoted' ? 'bg-[#00C896]/5' : 'hover:bg-white/5'
                      } transition-colors`}
                    >
                      <span className="w-8 text-center text-sm font-mono text-gray-500">#{person.position}</span>
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6C47FF]/30 to-[#00C896]/30 border border-white/10 flex items-center justify-center text-[10px] font-bold">
                        {person.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{person.name}</p>
                        <p className="text-[10px] text-gray-500 flex items-center gap-1">
                          <Mail className="w-2.5 h-2.5" /> {person.email}
                        </p>
                      </div>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        person.priority === 'high' ? 'bg-purple-500/20 text-purple-400' :
                        person.priority === 'low' ? 'bg-gray-500/20 text-gray-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {person.priority.toUpperCase()}
                      </span>
                      <span className={`text-[10px] font-medium px-2 py-1 rounded-lg ${
                        person.status === 'promoted' ? 'bg-[#00C896]/10 text-[#00C896]' :
                        person.status === 'notified' ? 'bg-yellow-500/10 text-yellow-400' :
                        'bg-white/5 text-gray-400'
                      }`}>
                        {person.status === 'promoted' ? '✓ Promoted' : person.status === 'notified' ? '📧 Notified' : '⏳ Waiting'}
                      </span>
                      {person.status === 'waiting' && (
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handlePromoteUser(selectedEvent.id, person.id)}
                            className="p-1.5 rounded-lg bg-[#00C896]/10 text-[#00C896] hover:bg-[#00C896]/20 transition-colors"
                            title="Promote to registered"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRemoveUser(selectedEvent.id, person.id)}
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                            title="Remove from waitlist"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
