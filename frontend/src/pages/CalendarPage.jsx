import React, { useState, useMemo } from 'react';
import { CalendarDays, Download, ChevronLeft, ChevronRight, Clock, MapPin, ArrowLeft, Filter, Plus, ExternalLink } from 'lucide-react';
import { useEventStore } from '../../stores/useEventStore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const MOCK_CALENDAR_EVENTS = [
  { id: 1, title: 'TechNova Summit 2026', date: '2026-06-15', time: '09:00 AM', location: 'San Francisco, CA', color: '#6C47FF', type: 'conference' },
  { id: 2, title: 'AI Founders Meetup', date: '2026-06-22', time: '2:00 PM', location: 'Online', color: '#00C896', type: 'meetup' },
  { id: 3, title: 'Design Systems Workshop', date: '2026-06-18', time: '10:00 AM', location: 'New York, NY', color: '#F97316', type: 'workshop' },
  { id: 4, title: 'Web3 Hackathon', date: '2026-07-05', time: '08:00 AM', location: 'Austin, TX', color: '#EC4899', type: 'hackathon' },
  { id: 5, title: 'React Advanced Conf', date: '2026-06-28', time: '11:00 AM', location: 'Berlin, DE', color: '#3B82F6', type: 'conference' },
  { id: 6, title: 'Cloud Native Summit', date: '2026-07-12', time: '09:30 AM', location: 'Seattle, WA', color: '#8B5CF6', type: 'conference' },
];

const generateICS = (event) => {
  const dtStart = event.date.replace(/-/g, '') + 'T090000Z';
  const dtEnd = event.date.replace(/-/g, '') + 'T180000Z';
  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//EventSphere//EN
BEGIN:VEVENT
DTSTART:${dtStart}
DTEND:${dtEnd}
SUMMARY:${event.title}
LOCATION:${event.location}
DESCRIPTION:Event from EventSphere platform
END:VEVENT
END:VCALENDAR`;
};

export const CalendarPage = () => {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 1));
  const [selectedDate, setSelectedDate] = useState(null);
  const [viewMode, setViewMode] = useState('month');
  const [filterType, setFilterType] = useState('all');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const filteredEvents = useMemo(() => {
    if (filterType === 'all') return MOCK_CALENDAR_EVENTS;
    return MOCK_CALENDAR_EVENTS.filter(e => e.type === filterType);
  }, [filterType]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const calendarDays = useMemo(() => {
    const days = [];
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      days.push({ day: prevMonthDays - i, isCurrentMonth: false, date: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const events = filteredEvents.filter(e => e.date === dateStr);
      days.push({ day: d, isCurrentMonth: true, date: dateStr, events });
    }
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      days.push({ day: d, isCurrentMonth: false, date: null });
    }
    return days;
  }, [year, month, filteredEvents, daysInMonth, firstDayOfWeek, prevMonthDays]);

  const handlePrev = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNext = () => setCurrentDate(new Date(year, month + 1, 1));
  const handleToday = () => setCurrentDate(new Date(2026, 5, 1));

  const selectedEvents = selectedDate ? filteredEvents.filter(e => e.date === selectedDate) : [];

  const handleExportICS = (event) => {
    const ics = generateICS(event);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.title.replace(/\s+/g, '_')}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddToGCal = (event) => {
    const dtStart = event.date.replace(/-/g, '');
    const url = `https://calendar.google.com/calendar/event?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${dtStart}/${dtStart}&location=${encodeURIComponent(event.location)}&details=Event from EventSphere`;
    window.open(url, '_blank');
  };

  const upcomingEvents = filteredEvents
    .filter(e => new Date(e.date) >= new Date('2026-06-01'))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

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
                <CalendarDays className="w-5 h-5 text-[#6C47FF]" /> Event Calendar
              </h1>
              <p className="text-xs text-gray-500">Your upcoming events at a glance</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="text-xs bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-gray-300 outline-none focus:border-[#6C47FF]"
            >
              <option value="all">All Types</option>
              <option value="conference">Conferences</option>
              <option value="meetup">Meetups</option>
              <option value="workshop">Workshops</option>
              <option value="hackathon">Hackathons</option>
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Calendar Grid */}
          <div className="lg:col-span-3">
            <Card className="p-6 bg-white/5 border-white/10">
              {/* Month Navigation */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <button onClick={handlePrev} className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <h2 className="text-xl font-bold">{MONTHS[month]} {year}</h2>
                  <button onClick={handleNext} className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
                <button onClick={handleToday} className="text-xs px-3 py-1.5 bg-[#6C47FF]/20 text-[#a78bfa] rounded-lg hover:bg-[#6C47FF]/30 transition-colors font-medium">
                  Today
                </button>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {DAYS.map(day => (
                  <div key={day} className="text-center text-[10px] font-bold text-gray-500 uppercase tracking-wider py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Day Grid */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((dayObj, idx) => {
                  const isToday = dayObj.date === '2026-06-15';
                  const isSelected = dayObj.date === selectedDate;
                  const hasEvents = dayObj.events && dayObj.events.length > 0;

                  return (
                    <button
                      key={idx}
                      onClick={() => dayObj.isCurrentMonth && setSelectedDate(dayObj.date)}
                      className={`relative p-2 rounded-lg min-h-[72px] text-left transition-all border ${
                        !dayObj.isCurrentMonth ? 'text-gray-700 border-transparent' :
                        isSelected ? 'bg-[#6C47FF]/20 border-[#6C47FF]/50 text-white' :
                        isToday ? 'bg-white/10 border-[#00C896]/30 text-white' :
                        hasEvents ? 'bg-white/5 border-white/5 hover:border-white/20 text-white' :
                        'border-transparent hover:bg-white/5 text-gray-400'
                      }`}
                    >
                      <span className={`text-xs font-medium ${isToday ? 'bg-[#00C896] text-black px-1.5 py-0.5 rounded-md font-bold' : ''}`}>
                        {dayObj.day}
                      </span>
                      {hasEvents && (
                        <div className="mt-1 space-y-0.5">
                          {dayObj.events.slice(0, 2).map(ev => (
                            <div key={ev.id} className="flex items-center gap-1">
                              <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: ev.color }} />
                              <span className="text-[9px] truncate leading-tight">{ev.title}</span>
                            </div>
                          ))}
                          {dayObj.events.length > 2 && (
                            <span className="text-[8px] text-gray-500">+{dayObj.events.length - 2} more</span>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Selected Date Events */}
            {selectedDate && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <Card className="p-5 bg-white/5 border-white/10">
                  <h3 className="font-bold text-sm mb-3">{selectedDate}</h3>
                  {selectedEvents.length === 0 ? (
                    <p className="text-xs text-gray-500">No events on this date</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedEvents.map(ev => (
                        <div key={ev.id} className="p-3 rounded-lg bg-white/5 border border-white/5 space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ev.color }} />
                            <span className="font-medium text-sm">{ev.title}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                            <Clock className="w-3 h-3" /> {ev.time}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                            <MapPin className="w-3 h-3" /> {ev.location}
                          </div>
                          <div className="flex gap-1.5 mt-2">
                            <button
                              onClick={() => handleExportICS(ev)}
                              className="flex items-center gap-1 text-[9px] px-2 py-1 bg-white/5 border border-white/10 rounded text-gray-400 hover:text-white transition-colors"
                            >
                              <Download className="w-2.5 h-2.5" /> .ics
                            </button>
                            <button
                              onClick={() => handleAddToGCal(ev)}
                              className="flex items-center gap-1 text-[9px] px-2 py-1 bg-white/5 border border-white/10 rounded text-gray-400 hover:text-white transition-colors"
                            >
                              <ExternalLink className="w-2.5 h-2.5" /> GCal
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </motion.div>
            )}

            {/* Upcoming Events List */}
            <Card className="p-5 bg-white/5 border-white/10">
              <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#00C896]" /> Upcoming
              </h3>
              <div className="space-y-3">
                {upcomingEvents.map(ev => (
                  <div key={ev.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-none">
                    <div className="w-1 h-8 rounded-full" style={{ backgroundColor: ev.color }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{ev.title}</p>
                      <p className="text-[10px] text-gray-500">{ev.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
