import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// UI and Logic Components
import { Button } from '../components/ui/Button';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { CanvasParticles } from '../components/ui/CanvasParticles';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { AIShowcase } from '../components/ui/AIShowcase';
import { AnalyticsPreview } from '../components/ui/AnalyticsPreview';
import { TestimonialsCarousel } from '../components/ui/TestimonialsCarousel';

// Icons
import {
  Sparkles,
  Calendar,
  Zap,
  Shield,
  ArrowRight,
  Layers,
  Bot,
  Activity,
  QrCode,
  FileCheck,
  CheckCircle2,
  Mail,
  Lock,
  Globe
} from 'lucide-react';

export const Landing = () => {
  const navigate = useNavigate();
  const heroTriggerRef = useRef(null);
  const [emailValue, setEmailValue] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Fade-in sections on scroll
    const sections = gsap.utils.toArray('.scroll-reveal-section');
    sections.forEach((sec) => {
      gsap.fromTo(
        sec,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sec,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    // Bento grid reveal stagger
    gsap.fromTo(
      '.bento-item',
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.bento-grid-container',
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      }
    );

    // Parallax scrolling for floating hero cards
    gsap.to('.hero-float-card-left', {
      yPercent: -25,
      rotate: -12,
      ease: 'none',
      scrollTrigger: {
        trigger: heroTriggerRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    });

    gsap.to('.hero-float-card-right', {
      yPercent: -35,
      rotate: 15,
      ease: 'none',
      scrollTrigger: {
        trigger: heroTriggerRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    });

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  const handleSubscribeSubmit = (e) => {
    e.preventDefault();
    if (emailValue.trim()) {
      setSubscribed(true);
      setEmailValue('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-background relative flex flex-col justify-between overflow-x-hidden bg-grid-pattern">
      {/* Cinematic Animated Background Elements */}
      <CanvasParticles density={70} speed={0.4} />

      {/* Decorative blurred blobs */}
      <div className="absolute top-[-10%] left-[-15%] h-[70vh] w-[70vw] rounded-full bg-brand-purple/10 blur-[130px] pointer-events-none z-0" />
      <div className="absolute bottom-[30%] right-[-15%] h-[60vh] w-[60vw] rounded-full bg-brand-cyan/8 blur-[130px] pointer-events-none z-0" />
      <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 h-[50vh] w-[50vw] rounded-full bg-brand-pink/5 blur-[150px] pointer-events-none z-0" />

      {/* Top Navbar */}
      <header className="flex h-20 items-center justify-between px-6 md:px-12 border-b border-card-border/40 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-cyan via-brand-purple to-brand-pink text-white shadow-glow-purple/20">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-lg font-black tracking-wider text-white">
            EventSphere<span className="bg-gradient-to-r from-brand-cyan to-brand-purple bg-clip-text text-transparent">AI</span>
          </span>
        </div>
        
        {/* Navigation Middle (Desktop) */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-brand-muted">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#ai-engine" className="hover:text-white transition-colors">AI Engine</a>
          <a href="#analytics" className="hover:text-white transition-colors">Analytics</a>
          <a href="#testimonials" className="hover:text-white transition-colors">Reviews</a>
        </nav>

        <div className="flex gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
            Sign In
          </Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
            Get Started
          </Button>
        </div>
      </header>

      {/* Main Landing Content Container */}
      <main className="flex-1 relative z-10 w-full">
        
        {/* 1. HERO SECTION */}
        <section 
          ref={heroTriggerRef}
          className="relative min-h-[90vh] flex flex-col items-center justify-center text-center px-6 pt-16 pb-24 max-w-6xl mx-auto overflow-visible hero-trigger"
        >
          {/* Floating Card Left (Parallax) */}
          <div className="hidden lg:block absolute left-[-60px] top-[30%] hero-float-card-left z-20 pointer-events-none select-none">
            <div className="glass-panel border-white/10 p-5 rounded-2xl bg-black/60 shadow-glass w-64 rotate-[-6deg] backdrop-blur-lg">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="h-2.5 w-16 bg-brand-cyanGlow border border-brand-cyan/20 rounded-full text-[8px] text-brand-cyan flex items-center justify-center font-bold px-1 py-0.5">
                    GATE ENTRY
                  </div>
                  <h5 className="text-xs font-bold text-white mt-1">Sarah Connor</h5>
                </div>
                <div className="h-7 w-7 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
              <p className="text-[10px] text-brand-muted mb-3">Ticket: VIP Suite Access</p>
              <div className="flex justify-between items-center text-[8px] font-mono text-zinc-500">
                <span>SECTOR 7 GALA</span>
                <span>STATUS: VERIFIED</span>
              </div>
            </div>
          </div>

          {/* Floating Card Right (Parallax) */}
          <div className="hidden lg:block absolute right-[-60px] top-[22%] hero-float-card-right z-20 pointer-events-none select-none">
            <div className="glass-panel border-white/10 p-5 rounded-2xl bg-black/60 shadow-glass w-64 rotate-[8deg] backdrop-blur-lg">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="h-2.5 w-16 bg-brand-purpleGlow border border-brand-purple/20 rounded-full text-[8px] text-brand-purple flex items-center justify-center font-bold px-1 py-0.5">
                    AI DESIGNS
                  </div>
                  <h5 className="text-xs font-bold text-white mt-1">OMNI RAVE PASS</h5>
                </div>
                <div className="h-7 w-7 rounded-full bg-brand-purpleGlow flex items-center justify-center border border-brand-purple/20 text-brand-purple animate-pulse">
                  <Sparkles className="h-4 w-4" />
                </div>
              </div>
              <p className="text-[10px] text-brand-muted mb-3">Layout generation complete</p>
              <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-brand-cyan to-brand-purple w-full" />
              </div>
            </div>
          </div>

          {/* Floating badge */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 rounded-full border border-brand-cyan/35 bg-brand-cyanGlow px-4.5 py-1.8 text-xs text-brand-cyan mb-8 shadow-glow-cyan/15 hover:border-brand-cyan/50 hover:bg-brand-cyanGlow/30 transition-all cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            <span className="font-bold tracking-wide">Introducing EventSphere AI v1.0</span>
          </motion.div>

          {/* Main Title Heading */}
          <motion.h1 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-white mb-6 leading-[1.05]"
          >
            SaaS Architecture for <br />
            <span className="bg-gradient-to-r from-brand-cyan via-brand-purple to-brand-pink bg-clip-text text-transparent text-glow-cyan">
              Futuristic Event Management
            </span>
          </motion.h1>

          {/* Description Paragraph */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-md sm:text-lg md:text-xl text-brand-muted max-w-3xl mb-12 leading-relaxed"
          >
            Deploy high-performance event landing copy, automated certificate builders, static check-in gates, and live analytics dashboards in a single command.
          </motion.p>

          {/* Hero CTAs */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-4 mb-20 w-full sm:w-auto z-30"
          >
            <Button 
              variant="primary" 
              size="lg" 
              iconRight={<ArrowRight className="h-4.5 w-4.5" />} 
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto font-bold px-8 shadow-glow-cyan/20"
            >
              Deploy Your First Event
            </Button>
            <Button 
              variant="secondary" 
              size="lg" 
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto font-bold px-8"
            >
              Access Demo Sandbox
            </Button>
          </motion.div>
        </section>

        {/* 2. STATS / METRICS SECTION */}
        <section className="border-y border-card-border/50 bg-black/40 backdrop-blur-md relative z-20 py-16 scroll-reveal-section">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 text-center">
              <div>
                <h4 className="text-3xl md:text-4xl font-extrabold text-white">
                  <AnimatedCounter value={250} suffix="K+" />
                </h4>
                <p className="text-xs text-brand-muted uppercase font-bold tracking-widest mt-2">Check-ins Processed</p>
              </div>
              <div>
                <h4 className="text-3xl md:text-4xl font-extrabold text-white">
                  <AnimatedCounter value={99.9} decimals={1} suffix="%" />
                </h4>
                <p className="text-xs text-brand-muted uppercase font-bold tracking-widest mt-2">Gateway Uptime</p>
              </div>
              <div>
                <h4 className="text-3xl md:text-4xl font-extrabold text-white">
                  <AnimatedCounter value={1200} suffix="+" />
                </h4>
                <p className="text-xs text-brand-muted uppercase font-bold tracking-widest mt-2">Active Organizations</p>
              </div>
              <div>
                <h4 className="text-3xl md:text-4xl font-extrabold text-white">
                  <AnimatedCounter value={15} suffix="M+" />
                </h4>
                <p className="text-xs text-brand-muted uppercase font-bold tracking-widest mt-2">Gross Transacted</p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. BENTO FEATURE GRID */}
        <section id="features" className="py-28 max-w-6xl mx-auto px-6 scroll-reveal-section bento-grid-container">
          <div className="text-center mb-16">
            <span className="text-[10px] tracking-widest font-black text-brand-cyan uppercase">Core Architecture</span>
            <h2 className="text-3xl md:text-5xl font-black text-white mt-2">Engineered to scale. Built to amaze.</h2>
            <p className="text-brand-muted text-sm max-w-xl mx-auto mt-4 leading-relaxed">
              Every detail is optimized for high performance, smooth interactions, and absolute reliability.
            </p>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Bento Item 1: Large Col Span 2 */}
            <SpotlightCard className="bento-item md:col-span-2 group min-h-[300px] flex flex-col justify-between" glowColor="rgba(139, 92, 246, 0.12)">
              <div className="flex h-10 w-10 rounded-lg bg-brand-purpleGlow border border-brand-purple/20 items-center justify-center mb-6">
                <Bot className="h-5 w-5 text-brand-purple" />
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-bold text-white mb-2">AI Coprocessor Engine</h3>
                <p className="text-xs text-brand-muted leading-relaxed max-w-lg">
                  EventSphere’s layout engines synthesize beautiful flyers, draft attendee newsletters, structure schedule outlines, and build landing copywriting dynamically.
                </p>
              </div>
              <div className="mt-8 border-t border-card-border/50 pt-4 flex items-center justify-between text-[10px] text-brand-purple font-mono">
                <span>MODULE: COGNITIVE SCHEMA SYNTHESIS</span>
                <span>LATENCY: ~180ms</span>
              </div>
            </SpotlightCard>

            {/* Bento Item 2: Col Span 1 */}
            <SpotlightCard className="bento-item flex flex-col justify-between" glowColor="rgba(6, 182, 212, 0.12)">
              <div className="flex h-10 w-10 rounded-lg bg-brand-cyanGlow border border-brand-cyan/20 items-center justify-center mb-6">
                <QrCode className="h-5 w-5 text-brand-cyan" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">High-Speed QR Entry</h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Fast, cryptographically secure QR ticket builds featuring static, dynamic, and offline check-in credentials.
                </p>
              </div>
              <div className="mt-8 border-t border-card-border/50 pt-4 text-[10px] text-brand-cyan font-mono">
                <span>GATEWAY SECURITY: CRYPTO_VERIFY</span>
              </div>
            </SpotlightCard>

            {/* Bento Item 3: Col Span 1 */}
            <SpotlightCard className="bento-item flex flex-col justify-between" glowColor="rgba(236, 72, 153, 0.12)">
              <div className="flex h-10 w-10 rounded-lg bg-pink-500/10 border border-pink-500/20 items-center justify-center mb-6">
                <Activity className="h-5 w-5 text-pink-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">Live Analytics Feed</h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Real-time reporting dashboards visualizing user entry counts, revenue graphs, ticket tier breakdowns, and gate activity.
                </p>
              </div>
              <div className="mt-8 border-t border-card-border/50 pt-4 text-[10px] text-pink-500 font-mono">
                <span>STREAM: WS://LIVE_PERF.EVENTS</span>
              </div>
            </SpotlightCard>

            {/* Bento Item 4: Col Span 2 */}
            <SpotlightCard className="bento-item md:col-span-2 flex flex-col justify-between" glowColor="rgba(139, 92, 246, 0.12)">
              <div className="flex h-10 w-10 rounded-lg bg-brand-purpleGlow border border-brand-purple/20 items-center justify-center mb-6">
                <Lock className="h-5 w-5 text-brand-purple" />
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-bold text-white mb-2">Secure SaaS Architecture</h3>
                <p className="text-xs text-brand-muted leading-relaxed max-w-lg">
                  Enterprise-grade authentication with secure, encrypted JWT cookies, route defenses, and isolated client workspaces mapping events to custom domains.
                </p>
              </div>
              <div className="mt-8 border-t border-card-border/50 pt-4 flex items-center justify-between text-[10px] text-brand-purple font-mono">
                <span>STANDARD: JWT AUTH / SHA-256</span>
                <span>Uptime: 99.99%</span>
              </div>
            </SpotlightCard>

            {/* Bento Item 5: Col Span 1 */}
            <SpotlightCard className="bento-item flex flex-col justify-between" glowColor="rgba(6, 182, 212, 0.12)">
              <div className="flex h-10 w-10 rounded-lg bg-brand-cyanGlow border border-brand-cyan/20 items-center justify-center mb-6">
                <FileCheck className="h-5 w-5 text-brand-cyan" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-2">Auto Certificates</h3>
                <p className="text-xs text-brand-muted leading-relaxed">
                  Deploy dynamic certificate layouts that automatically sign and email PDF credentials to attendees upon event checkout.
                </p>
              </div>
              <div className="mt-8 border-t border-card-border/50 pt-4 text-[10px] text-brand-cyan font-mono">
                <span>MAILING PIPE: SMTP / NODE_MAIL</span>
              </div>
            </SpotlightCard>
          </div>
        </section>

        {/* 4. INTERACTIVE AI PLAYGROUND SHOWCASE */}
        <section id="ai-engine" className="py-24 border-t border-card-border/40 bg-black/20 scroll-reveal-section">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <span className="text-[10px] tracking-widest font-black text-brand-purple uppercase">Synthesizer Sandbox</span>
              <h2 className="text-3xl md:text-5xl font-black text-white mt-2">See EventSphere AI in Action</h2>
              <p className="text-brand-muted text-sm max-w-xl mx-auto mt-4 leading-relaxed">
                Click a prompt preset below to simulate how the model dynamically renders layouts, ticket details, and marketing copies.
              </p>
            </div>
            
            <AIShowcase />
          </div>
        </section>

        {/* 5. ANALYTICS PREVIEW SECTION */}
        <section id="analytics" className="py-24 border-t border-card-border/40 scroll-reveal-section">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <span className="text-[10px] tracking-widest font-black text-brand-cyan uppercase">Live Operations</span>
              <h2 className="text-3xl md:text-5xl font-black text-white mt-2">Monitor entry flow in real time</h2>
              <p className="text-brand-muted text-sm max-w-xl mx-auto mt-4 leading-relaxed">
                Your check-in systems connect automatically to EventSphere telemetry, aggregating entries and displaying stats instantly.
              </p>
            </div>

            <AnalyticsPreview />
          </div>
        </section>

        {/* 6. TESTIMONIALS SECTION */}
        <section id="testimonials" className="py-24 border-t border-card-border/40 bg-black/20 scroll-reveal-section">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <span className="text-[10px] tracking-widest font-black text-brand-purple uppercase">Global Impact</span>
              <h2 className="text-3xl md:text-5xl font-black text-white mt-2">Loved by event architects</h2>
              <p className="text-brand-muted text-sm max-w-xl mx-auto mt-4 leading-relaxed">
                See how leading technology startups and creators deploy EventSphere to supercharge entry channels.
              </p>
            </div>

            <TestimonialsCarousel />
          </div>
        </section>

        {/* 7. HIGH-IMPACT CTA SECTION */}
        <section className="py-28 max-w-5xl mx-auto px-6 scroll-reveal-section">
          <div className="relative group rounded-3xl overflow-hidden border border-white/10 p-10 md:p-16 text-center">
            {/* Background neon mesh glow */}
            <div className="absolute inset-0 bg-black/80 z-0" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-72 w-72 rounded-full bg-brand-cyan/10 blur-[100px] pointer-events-none group-hover:scale-110 transition-transform duration-1000 z-0" />
            
            <div className="relative z-10 space-y-6">
              <span className="inline-flex items-center gap-2.5 rounded-full border border-brand-purple/35 bg-brand-purpleGlow px-4 py-1 text-xs text-brand-purple">
                <Zap className="h-3.5 w-3.5 animate-pulse" />
                <span className="font-bold">Instant Setup</span>
              </span>
              
              <h2 className="text-3xl md:text-6xl font-black tracking-tight text-white max-w-2xl mx-auto">
                Ready to deploy your next high-performance event?
              </h2>

              <p className="text-brand-muted text-sm md:text-md max-w-lg mx-auto">
                Initialize EventSphere AI and start generating tickets, certificate workflows, and check-in schedules in less than 3 minutes.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center items-center w-full sm:w-auto">
                <Button 
                  variant="primary" 
                  size="lg" 
                  iconRight={<ArrowRight className="h-4.5 w-4.5" />} 
                  onClick={() => navigate('/register')}
                  className="w-full sm:w-auto font-bold px-8 shadow-glow-cyan/20"
                >
                  Create Account Now
                </Button>
                <Button 
                  variant="secondary" 
                  size="lg" 
                  onClick={() => navigate('/login')}
                  className="w-full sm:w-auto font-bold px-8"
                >
                  Contact Systems Architect
                </Button>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* 8. FOOTER */}
      <footer className="border-t border-card-border/40 bg-black/60 backdrop-blur-md relative z-20 py-16 text-xs text-brand-muted">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-10">
          
          {/* Logo & Pitch */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2 text-white">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-gradient-to-tr from-brand-cyan to-brand-purple text-white">
                <Layers className="h-4 w-4" />
              </div>
              <span className="font-black text-sm tracking-wide">
                EventSphere<span className="text-brand-cyan">AI</span>
              </span>
            </div>
            <p className="leading-relaxed">
              Design, check in, and verify at scale. Next-generation platform engineered with JWT defenses, static QR gates, and cognitive AI layout generators.
            </p>
            <div className="text-[10px] text-zinc-600 font-mono">
              IP GATEWAY: 192.168.10.254 | SECURE ENGINE SSL
            </div>
          </div>

          {/* Links Column 1: Product */}
          <div className="md:col-span-2 space-y-3">
            <h6 className="font-bold text-white uppercase tracking-wider text-[10px]">Product</h6>
            <ul className="space-y-2">
              <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#ai-engine" className="hover:text-white transition-colors">AI Engine</a></li>
              <li><a href="#analytics" className="hover:text-white transition-colors">Analytics Feed</a></li>
              <li><a href="#testimonials" className="hover:text-white transition-colors">Reviews</a></li>
            </ul>
          </div>

          {/* Links Column 2: Resources */}
          <div className="md:col-span-2 space-y-3">
            <h6 className="font-bold text-white uppercase tracking-wider text-[10px]">Resources</h6>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-white transition-colors">API Docs</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Security Sandbox</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Uptime Telemetry</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Support Channels</a></li>
            </ul>
          </div>

          {/* Links Column 3: Newsletter Sign-up */}
          <div className="md:col-span-4 space-y-4">
            <h6 className="font-bold text-white uppercase tracking-wider text-[10px]">Stay Updated</h6>
            <p className="leading-relaxed">
              Subscribe to receive updates on architectural improvements, API capabilities, and engine updates.
            </p>
            
            {subscribed ? (
              <div className="p-3.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="h-4.5 w-4.5" />
                <span>Subscription successful. Thank you!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribeSubmit} className="flex gap-2">
                <input
                  type="email"
                  required
                  placeholder="name@domain.com"
                  value={emailValue}
                  onChange={(e) => setEmailValue(e.target.value)}
                  className="flex-1 bg-black/40 border border-card-border hover:border-brand-muted/30 focus:border-brand-cyan rounded-lg px-3 py-2 text-xs text-white placeholder-brand-muted outline-none transition-all"
                />
                <button
                  type="submit"
                  className="bg-white hover:bg-zinc-200 text-black px-4 py-2 rounded-lg text-xs font-extrabold transition-all active:scale-95"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="max-w-6xl mx-auto px-6 border-t border-card-border/40 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px]">
          <div>
            &copy; {new Date().getFullYear()} EventSphere AI. All rights reserved.
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Operations</a>
            <a href="#" className="hover:text-white transition-colors flex items-center gap-1">
              <span>Security Audits</span>
              <Globe className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>

    </div>
  );
};
