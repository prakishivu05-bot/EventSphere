import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { useEventStore } from '../../stores/useEventStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { SpotlightCard } from '../../components/ui/SpotlightCard';
import { generateCertificate, downloadCertificateAsPNG, downloadCertificateAsPDF } from '../../utils/certificateGenerator';
import { 
  Calendar, 
  MapPin, 
  Users, 
  DollarSign, 
  Bookmark, 
  ArrowLeft, 
  Clock, 
  QrCode, 
  CheckCircle, 
  TrendingUp, 
  Camera, 
  AlertTriangle,
  Award,
  Sparkles,
  Download,
  Check,
  Shield,
  FileText
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, toggleBookmark, updateEvent } = useEventStore();
  const { user } = useAuthStore();
  const canvasRef = useRef(null);

  // Find current event details
  const event = events.find((evt) => evt.id === id);

  // Redirect if event not found
  useEffect(() => {
    if (!event) {
      navigate('/events');
    }
  }, [event, navigate]);

  // QR Code Canvas local drawing
  const qrCanvasRef = useRef(null);
  useEffect(() => {
    if (qrCanvasRef.current && event) {
      const ctx = qrCanvasRef.current.getContext('2d');
      const canvas = qrCanvasRef.current;
      canvas.width = 160;
      canvas.height = 160;
      
      // Background
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw QR Finder Patterns (Corners)
      const drawFinder = (x, y) => {
        ctx.fillStyle = '#06b6d4'; // Cyan
        ctx.fillRect(x, y, 35, 35);
        ctx.fillStyle = '#0a0a0c';
        ctx.fillRect(x + 5, y + 5, 25, 25);
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(x + 10, y + 10, 15, 15);
      };
      
      drawFinder(10, 10);
      drawFinder(canvas.width - 45, 10);
      drawFinder(10, canvas.height - 45);
      
      // Small alignment pattern
      ctx.fillStyle = '#8b5cf6'; // Purple
      ctx.fillRect(canvas.width - 30, canvas.height - 30, 15, 15);
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(canvas.width - 25, canvas.height - 25, 5, 5);
      
      // Generate deterministic random-like code cells based on event title
      const str = (event.title + user?.name || 'DefaultCode').repeat(3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      const cellSize = 5;
      
      for (let r = 0; r < canvas.height / cellSize; r++) {
        for (let c = 0; c < canvas.width / cellSize; c++) {
          // Avoid overwriting finder patterns
          if ((r < 9 && c < 9) || (r < 9 && c > 22) || (r > 22 && c < 9)) {
            continue;
          }
          // Hash-like deterministic check
          const charCode = str.charCodeAt((r * 13 + c * 7) % str.length);
          if (charCode % 2 === 0) {
            ctx.fillStyle = (charCode % 5 === 0) ? '#06b6d4' : (charCode % 7 === 0) ? '#8b5cf6' : 'rgba(255, 255, 255, 0.85)';
            ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
          }
        }
      }
    }
  }, [event, user]);

  // Certificate Render Effect
  const [certRendered, setCertRendered] = useState(false);
  const handleRenderCertificate = () => {
    if (canvasRef.current && event && user) {
      generateCertificate(canvasRef.current, {
        attendeeName: user.name || 'Alex Mercer',
        eventTitle: event.title,
        completionDate: new Date(event.date).toLocaleDateString(undefined, { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        }),
        certificateId: `CRT-${event.id.toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
      });
      setCertRendered(true);
    }
  };

  // Trigger cert drawing automatically when page finishes check-in simulation
  const [checkedInUsers, setCheckedInUsers] = useState(
    JSON.parse(localStorage.getItem(`checked_in_${id}`)) || []
  );

  const isUserRegistered = event ? (event.registered > 0 && localStorage.getItem(`registered_${event.id}`) === 'true') : false;
  const isUserCheckedIn = checkedInUsers.includes(user?.email || 'student@eventsphere.ai');

  // Load certificate automatically if user is checked in
  useEffect(() => {
    if (isUserCheckedIn && !certRendered) {
      setTimeout(handleRenderCertificate, 300);
    }
  }, [isUserCheckedIn, certRendered]);

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    if (!event) return;
    const interval = setInterval(() => {
      const difference = new Date(event.date) - new Date();
      if (difference <= 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [event]);

  // QR Check-in Simulator States
  const [scannerOpen, setScannerOpen] = useState(false);
  const [selectedAttendee, setSelectedAttendee] = useState('student@eventsphere.ai');
  const [scanMessage, setScanMessage] = useState(null);
  const [scanSuccess, setScanSuccess] = useState(false);

  // Dummy attendees list for scanner check-in simulation
  const ATTENDEES = [
    { name: user?.name || 'Alex Mercer', email: user?.email || 'student@eventsphere.ai', role: 'STUDENT' },
    { name: 'Sarah Connor', email: 'sarah.c@gmail.com', role: 'STUDENT' },
    { name: 'Bruce Wayne', email: 'bruce@waynecorp.com', role: 'STUDENT' },
    { name: 'Diana Prince', email: 'diana@themyscira.gov', role: 'STUDENT' },
  ];

  // Live Check-in Simulation Function
  const handleCheckInAttendee = () => {
    const attendee = ATTENDEES.find(a => a.email === selectedAttendee);
    if (!attendee) return;
    
    // Duplicate scan prevention
    if (checkedInUsers.includes(selectedAttendee)) {
      setScanSuccess(false);
      setScanMessage({
        type: 'error',
        title: 'SECURITY BLOCK: DUPLICATE SCAN',
        desc: `${attendee.name} (${attendee.email}) has already checked in! Badge authorization is void.`
      });
      return;
    }

    // Success Scan
    const newCheckedInList = [...checkedInUsers, selectedAttendee];
    setCheckedInUsers(newCheckedInList);
    localStorage.setItem(`checked_in_${id}`, JSON.stringify(newCheckedInList));
    
    setScanSuccess(true);
    setScanMessage({
      type: 'success',
      title: 'ACCESS GRANTED: TICK CHECK-IN',
      desc: `Attendee: ${attendee.name} | Verified Secure ID: ${Math.random().toString(36).substring(5, 10).toUpperCase()}`
    });
  };

  // Register Ticket flow
  const handleRegister = () => {
    if (!event) return;
    if (event.registered >= event.capacity) {
      alert('Space capacity fully occupied.');
      return;
    }
    // Update store state
    updateEvent(event.id, { registered: event.registered + 1 });
    localStorage.setItem(`registered_${event.id}`, 'true');
  };

  // Unregister Ticket flow
  const handleUnregister = () => {
    if (!event) return;
    updateEvent(event.id, { registered: Math.max(0, event.registered - 1) });
    localStorage.removeItem(`registered_${event.id}`);
    
    // Clean up checked in state too if applicable
    const cleanList = checkedInUsers.filter(email => email !== user?.email);
    setCheckedInUsers(cleanList);
    localStorage.setItem(`checked_in_${id}`, JSON.stringify(cleanList));
  };

  // Recommendations Carousel
  const recommendedEvents = useMemo(() => {
    if (!event) return [];
    return events
      .filter((evt) => evt.id !== event.id && evt.category === event.category)
      .slice(0, 3);
  }, [events, event]);

  if (!event) return null;

  const priceValue = parseFloat(event.price || event.ticketPrice || 0);
  const remainingSeats = event.capacity - event.registered;
  const seatFillPercentage = (event.registered / event.capacity) * 100;
  const isSoldOut = event.registered >= event.capacity;

  // Chart data for Live check-in attendance speed analytics
  const analyticsData = [
    { name: '08:30 AM', checkedIn: 2 },
    { name: '08:45 AM', checkedIn: 10 },
    { name: '09:00 AM', checkedIn: checkedInUsers.length + 8 },
    { name: '09:15 AM', checkedIn: checkedInUsers.length + 15 },
    { name: '09:30 AM', checkedIn: checkedInUsers.length + 18 },
  ];

  return (
    <PageWrapper className="space-y-8 animate-fade-in pb-16">
      {/* 1. BACK BUTTON & TITLE ACCENT */}
      <div className="flex items-center justify-between">
        <Link 
          to="/events" 
          className="inline-flex items-center gap-2 text-xs font-bold text-brand-muted hover:text-brand-cyan transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          BACK TO EVENT HORIZON
        </Link>
        <button
          onClick={() => toggleBookmark(event.id)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
            event.bookmarked
              ? 'bg-brand-pink/10 border-brand-pink/35 text-brand-pink shadow-[0_0_12px_rgba(236,72,153,0.1)]'
              : 'border-card-border bg-black/40 text-brand-muted hover:text-white'
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${event.bookmarked ? 'fill-brand-pink text-brand-pink' : ''}`} />
          {event.bookmarked ? 'Bookmarked' : 'Bookmark Space'}
        </button>
      </div>

      {/* 2. MAIN LAYOUT DECK: Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Main Details, Portals, Certs */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Banner Graphic Banner */}
          <div className="relative h-72 md:h-96 w-full rounded-2xl overflow-hidden border border-card-border shadow-glass">
            {event.banner ? (
              <img 
                src={event.banner} 
                alt={event.title} 
                className="h-full w-full object-cover"
              />
            ) : (
              <div className={`h-full w-full bg-gradient-to-br ${event.gradient || 'from-brand-cyan to-brand-purple'} opacity-65 flex items-center justify-center`}>
                <Sparkles className="h-16 w-16 text-white opacity-40 animate-pulse" />
              </div>
            )}
            
            {/* Banner Category Tag */}
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="px-3 py-1 text-xs font-bold bg-black/85 text-brand-cyan border border-brand-cyan/20 rounded-lg shadow-sm tracking-wider">
                {event.category.toUpperCase()}
              </span>
            </div>

            {/* Glowing neon title plate */}
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col justify-end">
              <h2 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
                {event.title}
              </h2>
            </div>
          </div>

          {/* About Event Description */}
          <Card className="p-6 border-card-border bg-zinc-950/40 backdrop-blur-md space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-card-border/40 pb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-cyan" />
              Overview Matrix
            </h3>
            <p className="text-brand-muted text-sm sm:text-base leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </Card>

          {/* ATTENDEE PORTAL (Visible if Registered) */}
          {isUserRegistered && (
            <Card className="p-6 border-brand-cyan/20 bg-brand-cyanGlow/5 backdrop-blur-md space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-brand-cyan/5 rounded-full blur-[80px] pointer-events-none" />
              
              <h3 className="text-lg font-bold text-white border-b border-brand-cyan/15 pb-2 flex items-center gap-2">
                <QrCode className="h-4 w-4 text-brand-cyan" />
                Attendee Portal: Verified Access Badge
              </h3>

              <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
                
                {/* QR Generation element */}
                <div className="flex flex-col items-center gap-3 p-4 bg-zinc-950 border border-brand-cyan/25 rounded-xl">
                  <div className="relative p-2 bg-white rounded-lg shadow-[0_0_20px_rgba(255,255,255,0.08)]">
                    <canvas ref={qrCanvasRef} className="rounded" style={{ width: 140, height: 140 }} />
                    <div className="absolute top-0 left-0 bottom-0 right-0 border-4 border-zinc-950 rounded-lg pointer-events-none" />
                  </div>
                  
                  <span className="text-[10px] font-mono font-semibold text-brand-cyan tracking-widest uppercase">
                    SECURE TOKEN BADGE
                  </span>
                </div>

                {/* Info and Check-in validation */}
                <div className="flex-1 space-y-4 text-center md:text-left">
                  <div className="space-y-1">
                    <h4 className="text-md font-bold text-white">{user?.name || 'Alex Mercer'}</h4>
                    <p className="text-xs text-brand-muted font-mono">{user?.email || 'student@eventsphere.ai'}</p>
                  </div>

                  {/* Attendance validation state */}
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold ${
                      isUserCheckedIn 
                        ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400' 
                        : 'bg-zinc-950/60 border-zinc-800 text-brand-muted'
                    }`}>
                      {isUserCheckedIn ? (
                        <>
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                          <span>Status: Checked In</span>
                        </>
                      ) : (
                        <>
                          <Clock className="h-4 w-4 text-brand-muted animate-spin" />
                          <span>Status: Scan Required</span>
                        </>
                      )}
                    </div>

                    {!isUserCheckedIn && (
                      <span className="text-[11px] text-brand-muted italic max-w-xs text-center md:text-left">
                        Show this QR code at the entrance scanner to validate attendance.
                      </span>
                    )}
                  </div>

                  <div className="pt-2 flex justify-center md:justify-start">
                    <Button 
                      variant="outline" 
                      onClick={handleUnregister}
                      className="text-xs border-rose-500/20 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/35 py-1.5 px-3"
                    >
                      Cancel Registration
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* CERTIFICATE CENTER (Show if user checked in) */}
          {isUserCheckedIn && (
            <Card className="p-6 border-brand-purple/20 bg-brand-purpleGlow/5 backdrop-blur-md space-y-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-48 h-48 bg-brand-purple/5 rounded-full blur-[80px] pointer-events-none" />
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-brand-purple/15 pb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Award className="h-5 w-5 text-brand-purple" />
                  Cryptographic Certificate Center
                </h3>
                
                <div className="flex gap-2">
                  <Button 
                    variant="primary" 
                    onClick={() => downloadCertificateAsPNG(canvasRef.current, user?.name || 'Alex Mercer')}
                    className="text-xs py-1.5 px-3 flex items-center gap-1 bg-brand-purpleGlow border border-brand-purple/35 text-white hover:bg-brand-purple/30 shadow-glow-purple/5"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PNG
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={() => downloadCertificateAsPDF(canvasRef.current, user?.name || 'Alex Mercer')}
                    className="text-xs py-1.5 px-3 flex items-center gap-1 hover:border-brand-purple/40"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Print PDF
                  </Button>
                </div>
              </div>

              {/* High-res Canvas Wrapper */}
              <div className="space-y-4">
                <div className="relative aspect-[16/9] w-full max-w-xl mx-auto border border-brand-purple/30 rounded-xl overflow-hidden shadow-lg bg-zinc-950">
                  <canvas ref={canvasRef} className="w-full h-full object-contain" />
                  
                  {/* Subtle hover zoom warning details */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 flex flex-col items-center justify-center text-center transition-all p-4">
                    <Sparkles className="h-8 w-8 text-brand-purple mb-2 animate-pulse" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Holographic Secure Signature Attached</span>
                    <p className="text-[10px] text-brand-muted max-w-xs mt-1">
                      Rendered locally in high-definition (1920x1080) for absolute visual fidelity. Use download buttons to save.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* DYNAMIC SCANNERS & LIVE ANALYTICS (Organizer Admin Controls) */}
          {user?.role === 'ORGANIZER' && (
            <Card className="p-6 border-zinc-800 bg-zinc-950/70 backdrop-blur-md space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-card-border/60 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Shield className="h-4 w-4 text-brand-cyan" />
                    QR Attendance Scanner & Simulator
                  </h3>
                  <p className="text-xs text-brand-muted mt-0.5">
                    Authorized Organizer portal to manage attendance checks, review logs, and audit duplicate blockages.
                  </p>
                </div>

                <Button
                  variant="outline"
                  onClick={() => setScannerOpen(!scannerOpen)}
                  className={`text-xs py-1.5 px-3 flex items-center gap-1.5 transition-all ${
                    scannerOpen ? 'border-brand-cyan text-brand-cyan' : 'border-card-border'
                  }`}
                >
                  <Camera className="h-3.5 w-3.5" />
                  {scannerOpen ? 'Close Scanner Panel' : 'Open Scanner Panel'}
                </Button>
              </div>

              {/* SCANNER VIEWPORT */}
              {scannerOpen && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border border-card-border/40 bg-black/40 rounded-xl">
                  
                  {/* Left: Holographic Camera Feed Mock */}
                  <div className="relative aspect-video w-full rounded-lg bg-zinc-900/60 border border-brand-cyan/20 overflow-hidden flex flex-col items-center justify-center text-center">
                    {/* Glowing Scanner Matrix grid lines */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
                    
                    {/* Scanning Laser Line */}
                    <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-brand-cyan to-transparent shadow-[0_0_15px_#06b6d4] animate-pulse-glow" style={{
                      animation: 'pulseGlow 2.5s infinite ease-in-out'
                    }} />

                    {/* Tech HUD Corners */}
                    <div className="absolute top-2 left-2 border-t-2 border-l-2 border-brand-cyan/40 w-4 h-4" />
                    <div className="absolute top-2 right-2 border-t-2 border-r-2 border-brand-cyan/40 w-4 h-4" />
                    <div className="absolute bottom-2 left-2 border-b-2 border-l-2 border-brand-cyan/40 w-4 h-4" />
                    <div className="absolute bottom-2 right-2 border-b-2 border-r-2 border-brand-cyan/40 w-4 h-4" />

                    <Camera className="h-8 w-8 text-brand-cyan/40 mb-2" />
                    <span className="text-xs font-bold text-white tracking-widest uppercase">SCANNER CAMERA ACTIVE</span>
                    <p className="text-[10px] text-brand-muted max-w-xs mt-1">
                      Align attendee QR badge inside grid area to trigger automatic decryption.
                    </p>
                  </div>

                  {/* Right: Scan controls, Selector & Success log */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-muted uppercase tracking-wider block">
                        Select Demo Attendee QR to Scan:
                      </label>
                      
                      <div className="flex gap-2">
                        <select
                          value={selectedAttendee}
                          onChange={(e) => {
                            setSelectedAttendee(e.target.value);
                            setScanMessage(null);
                          }}
                          className="flex-1 bg-black border border-card-border rounded-lg px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-brand-cyan"
                        >
                          {ATTENDEES.map((att) => (
                            <option key={att.email} value={att.email}>
                              {att.name} ({att.email})
                            </option>
                          ))}
                        </select>

                        <Button 
                          variant="primary" 
                          onClick={handleCheckInAttendee}
                          className="text-xs py-2 px-4 shadow-glow-cyan border border-brand-cyan/35 text-white"
                        >
                          Scan QR Code
                        </Button>
                      </div>
                    </div>

                    {/* Scan Message Display with animated states */}
                    {scanMessage && (
                      <div className={`p-4 border rounded-xl animate-slide-up flex gap-3 ${
                        scanMessage.type === 'success'
                          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400'
                          : 'bg-rose-950/20 border-rose-500/30 text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.06)]'
                      }`}>
                        {scanMessage.type === 'success' ? (
                          <Check className="h-5 w-5 shrink-0" />
                        ) : (
                          <AlertTriangle className="h-5 w-5 shrink-0" />
                        )}
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold uppercase tracking-wider">{scanMessage.title}</h4>
                          <p className="text-[11px] font-semibold leading-relaxed text-brand-muted">{scanMessage.desc}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SCANNERS ANALYTICS DASH */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="p-4 border border-card-border bg-black/45 rounded-xl text-center space-y-1">
                  <span className="text-[10px] font-bold text-brand-muted uppercase">ATTENDANCE RATIO</span>
                  <div className="text-2xl font-bold text-white font-mono">
                    {checkedInUsers.length} / <span className="text-brand-cyan">{event.registered}</span>
                  </div>
                  <div className="w-full bg-zinc-900 rounded-full h-1.5 mt-2">
                    <div 
                      className="bg-brand-cyan h-1.5 rounded-full shadow-glow-cyan" 
                      style={{ width: `${(event.registered > 0 ? (checkedInUsers.length / event.registered) * 100 : 0)}%` }}
                    />
                  </div>
                </div>

                <div className="p-4 border border-card-border bg-black/45 rounded-xl text-center space-y-1">
                  <span className="text-[10px] font-bold text-brand-muted uppercase">CHECK-IN VELOCITY</span>
                  <div className="text-2xl font-bold text-white font-mono flex items-center justify-center gap-1">
                    <TrendingUp className="h-4.5 w-4.5 text-emerald-400" />
                    <span>0.8 <span className="text-xs text-brand-muted">scans/m</span></span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold block mt-1">Normal Rate</span>
                </div>

                <div className="p-4 border border-card-border bg-black/45 rounded-xl text-center space-y-1">
                  <span className="text-[10px] font-bold text-brand-muted uppercase">COMPLETION STATE</span>
                  <div className="text-2xl font-bold text-white font-mono">
                    {remainingSeats <= 0 ? 'FULL' : 'OPEN'}
                  </div>
                  <span className="text-[10px] text-brand-muted font-semibold block mt-1">
                    {remainingSeats} seats available
                  </span>
                </div>
              </div>

              {/* Recharts Analytics curve */}
              <div className="p-4 border border-card-border bg-black/45 rounded-xl space-y-3">
                <h4 className="text-xs font-bold text-brand-muted uppercase tracking-wider">
                  Hourly Check-in Velocity
                </h4>
                
                <div className="h-44 w-full text-xs font-semibold">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsData}>
                      <XAxis dataKey="name" stroke="#52525b" fontSize={9} tickLine={false} />
                      <YAxis stroke="#52525b" fontSize={9} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#0a0a0c', 
                          border: '1px solid #1e1e24',
                          color: '#fff',
                          fontSize: '10px',
                          borderRadius: '8px'
                        }} 
                      />
                      <Bar dataKey="checkedIn" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right 1 Column: Date, Location, Radial seats, Actions */}
        <div className="space-y-6">
          
          {/* Action registration card */}
          <Card className="p-6 border-card-border bg-zinc-950/50 backdrop-blur-md space-y-6">
            
            {/* Price section */}
            <div className="flex justify-between items-center pb-4 border-b border-card-border/60">
              <span className="text-xs font-bold text-brand-muted uppercase">TICKET COORDINATE</span>
              <div className="text-3xl font-extrabold text-white font-mono flex items-center">
                <DollarSign className="h-6 w-6 text-brand-cyan" />
                {priceValue === 0 ? '0.00' : priceValue.toFixed(2)}
                {priceValue === 0 && <span className="text-xs text-emerald-400 font-bold ml-1 border border-emerald-500/20 px-1.5 py-0.5 rounded-lg bg-emerald-500/10">FREE</span>}
              </div>
            </div>

            {/* Event Meta Details Grid */}
            <div className="space-y-3.5 text-xs font-bold">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-zinc-900 border border-card-border/60 rounded-lg text-brand-cyan">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-white">
                    {new Date(event.date).toLocaleDateString(undefined, { 
                      weekday: 'long', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div className="text-brand-muted text-[10px] font-semibold mt-0.5">
                    {new Date(event.date).toLocaleTimeString(undefined, { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-zinc-900 border border-card-border/60 rounded-lg text-brand-cyan">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-white truncate max-w-xs">{event.location}</div>
                  <div className="text-brand-muted text-[10px] font-semibold mt-0.5">PHYSICAL COORDINATE</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-zinc-900 border border-card-border/60 rounded-lg text-brand-purple">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-white">
                    {event.registered} Registered / {event.capacity} Capacity
                  </div>
                  <div className="text-brand-muted text-[10px] font-semibold mt-0.5">ACTIVE SEAT TRACKING</div>
                </div>
              </div>
            </div>

            {/* SEAT TRACKING GAUGE (Futuristic design) */}
            <div className="p-4 bg-black/40 border border-card-border rounded-xl space-y-3">
              <div className="flex justify-between items-center text-[10px] font-bold text-brand-muted">
                <span>SEAT VACANCY STATE</span>
                <span className={isSoldOut ? 'text-rose-400' : remainingSeats <= 20 ? 'text-amber-400' : 'text-emerald-400'}>
                  {isSoldOut ? 'SOLD OUT' : `${remainingSeats} SEATS VACANT`}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2.5 bg-zinc-900 border border-card-border rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 shadow-sm ${
                    isSoldOut 
                      ? 'bg-rose-500 shadow-glow-cyan/5' 
                      : remainingSeats <= 20 
                        ? 'bg-amber-500 shadow-glow-cyan/5'
                        : 'bg-brand-cyan shadow-glow-cyan/10'
                  }`} 
                  style={{ width: `${seatFillPercentage}%` }}
                />
              </div>
              
              <div className="flex justify-between text-[9px] text-zinc-600 font-mono">
                <span>0% ACCRUED</span>
                <span>{seatFillPercentage.toFixed(0)}% FILL</span>
                <span>100% MAX</span>
              </div>
            </div>

            {/* Live TICKING Countdown Timer */}
            <div className="p-4 bg-zinc-950/70 border border-card-border rounded-xl space-y-2 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-brand-cyan/5 rounded-full blur-xl pointer-events-none" />
              
              <div className="text-[10px] font-bold text-brand-muted uppercase tracking-wider flex items-center justify-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-brand-cyan" />
                TEMPORAL COUNTDOWN UNTIL LAUNCH
              </div>
              
              <div className="grid grid-cols-4 gap-2 pt-2 text-white font-mono">
                <div className="bg-black/60 py-2 border border-card-border/50 rounded-lg">
                  <div className="text-lg font-bold">{timeLeft.days}</div>
                  <div className="text-[8px] text-brand-muted font-bold">DAYS</div>
                </div>
                <div className="bg-black/60 py-2 border border-card-border/50 rounded-lg">
                  <div className="text-lg font-bold">{timeLeft.hours}</div>
                  <div className="text-[8px] text-brand-muted font-bold">HOURS</div>
                </div>
                <div className="bg-black/60 py-2 border border-card-border/50 rounded-lg">
                  <div className="text-lg font-bold">{timeLeft.minutes}</div>
                  <div className="text-[8px] text-brand-muted font-bold">MINUTES</div>
                </div>
                <div className="bg-black/60 py-2 border border-card-border/50 rounded-lg animate-pulse">
                  <div className="text-lg font-bold text-brand-cyan">{timeLeft.seconds}</div>
                  <div className="text-[8px] text-brand-muted font-bold">SECONDS</div>
                </div>
              </div>
            </div>

            {/* ACTION REGISTRATION BUTTON */}
            <div>
              {isUserRegistered ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 p-3 bg-emerald-950/20 border border-emerald-500/25 rounded-xl text-center justify-center">
                    <CheckCircle className="h-4.5 w-4.5 text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      Secure Access Authenticated
                    </span>
                  </div>
                </div>
              ) : (
                <Button
                  variant={isSoldOut ? "outline" : "primary"}
                  disabled={isSoldOut}
                  onClick={handleRegister}
                  className="w-full text-xs font-extrabold uppercase py-3.5 text-white tracking-widest shadow-glow-cyan border border-brand-cyan/25 flex items-center justify-center gap-1.5"
                >
                  {isSoldOut ? 'Space Fully Occupied' : 'Aquire Space Ticket'}
                </Button>
              )}
            </div>
          </Card>
          
          {/* Organizer Card info */}
          {user?.role === 'STUDENT' && (
            <Card className="p-4 border-card-border bg-zinc-950/30 text-xs font-bold text-brand-muted space-y-2">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest block">ADMIN VERIFICATION BLOCK</span>
              <div className="flex justify-between items-center">
                <span>ORGANIZER SIGNATURE</span>
                <span className="text-white text-[10px] font-mono">AUTHORIZED SHA-256</span>
              </div>
              <div className="text-[10px] text-brand-cyan font-mono border-dashed border border-brand-cyan/15 p-2 rounded-lg bg-black/30">
                0xCAFEBABE...DDFD7789
              </div>
            </Card>
          )}

          {/* Quick Edit portal for organizers */}
          {user?.role === 'ORGANIZER' && (
            <Card className="p-4 border-brand-purple/20 bg-brand-purpleGlow/5 space-y-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1">
                <Shield className="h-3.5 w-3.5 text-brand-purple" />
                Event Space Management
              </h4>

              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                <Button 
                  variant="outline" 
                  onClick={() => navigate(`/events/${event.id}/edit`)}
                  className="py-2 hover:border-brand-purple/35 text-white flex items-center justify-center gap-1.5"
                >
                  Modify Space
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => {
                    if (confirm('Verify deleting event?')) {
                      // Trigger delete inside store
                      useEventStore.getState().deleteEvent(event.id);
                      navigate('/events');
                    }
                  }}
                  className="py-2 border-rose-500/20 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/35"
                >
                  Purge Space
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* 3. EVENT RECOMMENDATIONS DECK */}
      {recommendedEvents.length > 0 && (
        <div className="space-y-6 pt-8 border-t border-card-border/40">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-brand-purple" />
              Similar Node Horizons
            </h3>
            <span className="text-xs text-brand-muted font-bold font-mono">SPHERE RADAR SELECTIONS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recommendedEvents.map((evt) => (
              <SpotlightCard 
                key={evt.id} 
                className="flex flex-col h-full border-card-border bg-zinc-950/40 hover:bg-zinc-950/80 shadow-glass group relative"
              >
                <div className="relative h-32 w-full overflow-hidden bg-zinc-900 border-b border-card-border/40">
                  {evt.banner ? (
                    <img 
                      src={evt.banner} 
                      alt={evt.title} 
                      className="h-full w-full object-cover group-hover:scale-105 transition-all duration-700"
                    />
                  ) : (
                    <div className={`h-full w-full bg-gradient-to-br ${evt.gradient || 'from-brand-cyan to-brand-purple'} opacity-65 flex items-center justify-center`}>
                      <Sparkles className="h-8 w-8 text-white opacity-40" />
                    </div>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="px-2 py-0.5 text-[8px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-full">
                      {evt.category.toUpperCase()}
                    </span>
                    <h4 className="text-sm font-bold text-white group-hover:text-brand-cyan line-clamp-1 transition-all mt-1">
                      {evt.title}
                    </h4>
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-brand-muted font-semibold">
                    <span>
                      {new Date(evt.date).toLocaleDateString(undefined, { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </span>
                    <span className="text-white font-mono">
                      {parseFloat(evt.price || 0) === 0 ? 'FREE' : `$${parseFloat(evt.price || 0).toFixed(2)}`}
                    </span>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full text-[10px] py-1.5 text-white font-bold"
                    onClick={() => {
                      navigate(`/events/${evt.id}`);
                      window.scrollTo(0, 0);
                    }}
                  >
                    View Details
                  </Button>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      )}
    </PageWrapper>
  );
};
