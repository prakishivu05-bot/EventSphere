import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Bot, Terminal, ShieldAlert, Cpu, Calendar, MapPin, Tag } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';
import { Button } from './Button';

const PRESETS = [
  {
    id: 'rave',
    label: 'Cyber Rave 2026',
    prompt: 'Create a high-energy electronic music festival with holographic art, neon themes, and dual-stage DJ schedules.',
    palette: { from: '#ec4899', via: '#a855f7', to: '#6366f1', glow: 'rgba(236, 72, 153, 0.25)' },
    title: 'HYPERDRIVE: OMNI RAVE',
    tagline: 'Step into the holographic frequency. Experience the sound of 2026.',
    date: 'OCTOBER 17, 2026',
    location: 'NEO-TOKYO SECTOR 7',
    price: '$89.00',
    details: 'Featuring DJ Shadow_Byte, NullPointer, and SynthWave Master.',
  },
  {
    id: 'tech',
    label: 'Global Dev Con',
    prompt: 'Build an enterprise developer conference focused on quantum computing, rust programming, and AI agent architectures.',
    palette: { from: '#06b6d4', via: '#3b82f6', to: '#8b5cf6', glow: 'rgba(6, 182, 212, 0.25)' },
    title: 'QUANTUM REACH: DEV CON',
    tagline: 'Uniting 5,000 systems architects. Decenter. Deploy. Scale.',
    date: 'NOVEMBER 04, 2026',
    location: 'VIRTUAL DECK / SAN FRANCISCO',
    price: '$299.00',
    details: 'Keynote panels from world leaders in quantum optimization and decentralization.',
  },
  {
    id: 'art',
    label: 'Solana NFT Gala',
    prompt: 'Design a premium art gala for digital assets, featuring physical-digital hybrid galleries and VIP access tokens.',
    palette: { from: '#f59e0b', via: '#ec4899', to: '#a855f7', glow: 'rgba(245, 158, 11, 0.25)' },
    title: 'AESTHETIX GALA 2026',
    tagline: 'Bridging the canvas and the chain. Curated digital luxury.',
    date: 'DECEMBER 12, 2026',
    location: 'THE METROPOLIS GALLERY, NYC',
    price: '$450.00',
    details: 'Physical display galleries paired with live generative mints on-site.',
  },
];

const STEPS = [
  { id: 1, text: 'Parsing prompt parameters...', icon: Terminal },
  { id: 2, text: 'Constructing sensory color palette...', icon: Cpu },
  { id: 3, text: 'Synthesizing SEO-optimized marketing copy...', icon: Sparkles },
  { id: 4, text: 'Generating futuristic ticket schema & secure QR...', icon: Bot },
];

export const AIShowcase = () => {
  const [selectedPreset, setSelectedPreset] = useState(PRESETS[0]);
  const [activeStep, setActiveStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [typedTagline, setTypedTagline] = useState('');

  const triggerGeneration = (preset) => {
    if (isGenerating) return;
    setSelectedPreset(preset);
    setIsGenerating(true);
    setActiveStep(0);
    setGenerationProgress(0);
    setTypedTagline('');
  };

  useEffect(() => {
    if (!isGenerating) {
      // If not generating, show final text immediately
      setTypedTagline(selectedPreset.tagline);
      return;
    }

    let stepInterval;
    let progressInterval;

    // Progress percentage loader
    progressInterval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 1;
      });
    }, 45);

    // Step sequences
    stepInterval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev >= STEPS.length - 1) {
          clearInterval(stepInterval);
          setIsGenerating(false);
          return STEPS.length;
        }
        return prev + 1;
      });
    }, 1100);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, [isGenerating, selectedPreset]);

  // Typewriter effect for tagline after generation finishes
  useEffect(() => {
    if (isGenerating) return;
    let index = 0;
    const targetText = selectedPreset.tagline;
    setTypedTagline('');

    const type = () => {
      if (index < targetText.length) {
        setTypedTagline((prev) => prev + targetText.charAt(index));
        index++;
        setTimeout(type, 20);
      }
    };
    type();
  }, [isGenerating, selectedPreset]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch w-full">
      {/* Left Input Controller Panel */}
      <div className="lg:col-span-5 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-brand-cyanGlow border border-brand-cyan/20">
              <Bot className="h-5 w-5 text-brand-cyan" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-widest text-brand-cyan font-semibold">Interactive Sandbox</span>
              <h3 className="text-xl font-bold text-white">Event Engine AI</h3>
            </div>
          </div>

          <p className="text-brand-muted text-sm leading-relaxed">
            Select a target template below or click generate to simulate how the EventSphere AI engine structures layouts, details, and schedules from a single prompt.
          </p>

          {/* Preset Buttons */}
          <div className="space-y-3 pt-2">
            {PRESETS.map((preset) => {
              const isActive = selectedPreset.id === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => triggerGeneration(preset)}
                  disabled={isGenerating}
                  className={`w-full text-left p-3.5 rounded-lg border transition-all duration-300 relative overflow-hidden group ${
                    isActive
                      ? 'border-brand-purple/40 bg-brand-purpleGlow text-white'
                      : 'border-card-border bg-black/20 text-brand-muted hover:border-brand-muted/30 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <div className="flex justify-between items-center relative z-10">
                    <span className="font-semibold text-sm">{preset.label}</span>
                    <Sparkles className={`h-4 w-4 opacity-50 group-hover:opacity-100 transition-opacity ${isActive ? 'text-brand-purple' : ''}`} />
                  </div>
                  <p className="text-xs mt-1.5 opacity-80 line-clamp-1">{preset.prompt}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Console / Status Terminal */}
        <div className="mt-8 border border-card-border bg-black/40 rounded-xl p-4 font-mono text-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 opacity-10">
            <Cpu className="h-20 w-20 text-brand-purple" />
          </div>
          
          <div className="flex items-center justify-between pb-3 border-b border-card-border/40 text-brand-muted">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>TERMINAL SESSION</span>
            </div>
            <span>v1.0.4-beta</span>
          </div>

          <div className="space-y-2.5 pt-3">
            {isGenerating ? (
              <>
                {STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  const isDone = activeStep > idx;
                  const isActive = activeStep === idx;
                  return (
                    <div
                      key={step.id}
                      className={`flex items-center gap-2.5 transition-all duration-300 ${
                        isDone ? 'text-emerald-400 opacity-70' : isActive ? 'text-brand-cyan animate-pulse' : 'text-zinc-600'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                      <span className="truncate">{step.text}</span>
                      {isDone && <span className="ml-auto">✓</span>}
                    </div>
                  );
                })}
                <div className="pt-2">
                  <div className="flex justify-between text-[10px] text-brand-cyan mb-1 font-semibold">
                    <span>SYNTHESIS PROGRESS</span>
                    <span>{generationProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-cyan to-brand-purple transition-all duration-300 ease-out"
                      style={{ width: `${generationProgress}%` }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="text-zinc-400 space-y-1.5">
                <div className="text-brand-purple">&gt; status: idle</div>
                <div>&gt; ready to deploy prompts.</div>
                <div>&gt; last execution succeeded. latency: 420ms</div>
                <div className="text-[10px] text-zinc-600 mt-2">
                  Engine: Llama-3-Event-70B | Temperature: 0.2
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Generated Card Output */}
      <div className="lg:col-span-7 flex items-center justify-center relative">
        {/* Glow behind the ticket */}
        <div
          className="absolute h-72 w-72 rounded-full blur-[100px] transition-all duration-1000"
          style={{
            background: `radial-gradient(circle, ${selectedPreset.palette.glow} 0%, transparent 70%)`,
          }}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={selectedPreset.id + isGenerating}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-lg z-10"
          >
            {isGenerating ? (
              /* Generating Loading Card Skeleton */
              <div className="glass-panel border-white/5 p-8 rounded-2xl relative overflow-hidden flex flex-col justify-between aspect-[1.6/1] md:aspect-[1.8/1]">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
                <div className="flex justify-between items-start">
                  <div className="space-y-2.5 w-2/3">
                    <div className="h-6 w-3/4 bg-white/5 rounded animate-pulse" />
                    <div className="h-4 w-1/2 bg-white/5 rounded animate-pulse" />
                  </div>
                  <div className="h-10 w-10 bg-white/5 rounded-lg animate-pulse" />
                </div>
                <div className="space-y-2 w-full pt-6">
                  <div className="h-3 w-full bg-white/5 rounded animate-pulse" />
                  <div className="h-3 w-5/6 bg-white/5 rounded animate-pulse" />
                </div>
                <div className="flex justify-between items-end border-t border-white/5 pt-4 mt-6">
                  <div className="flex gap-4">
                    <div className="h-8 w-16 bg-white/5 rounded animate-pulse" />
                    <div className="h-8 w-24 bg-white/5 rounded animate-pulse" />
                  </div>
                  <div className="h-12 w-12 bg-white/5 rounded-lg animate-pulse" />
                </div>
              </div>
            ) : (
              /* Simulated Generated Ticket Card */
              <div className="relative group">
                {/* Border neon glow styling */}
                <div
                  className="absolute -inset-px rounded-2xl opacity-70 blur-[8px] group-hover:opacity-100 transition duration-700"
                  style={{
                    background: `linear-gradient(135deg, ${selectedPreset.palette.from}, ${selectedPreset.palette.via}, ${selectedPreset.palette.to})`,
                  }}
                />

                <div className="relative glass-panel bg-black/80 rounded-2xl border-white/10 p-8 flex flex-col justify-between overflow-hidden">
                  {/* Decorative mesh inside card */}
                  <div
                    className="absolute -top-24 -right-24 h-48 w-48 rounded-full blur-[40px]"
                    style={{
                      background: `linear-gradient(135deg, ${selectedPreset.palette.from}, ${selectedPreset.palette.to})`,
                      opacity: 0.15,
                    }}
                  />

                  {/* Top Bar: Event Category & Logo */}
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <Tag className="h-3.5 w-3.5" style={{ color: selectedPreset.palette.from }} />
                        <span className="text-[10px] tracking-widest font-black uppercase" style={{ color: selectedPreset.palette.from }}>
                          SPHERE CERTIFIED
                        </span>
                      </div>
                      <h4 className="text-xl md:text-2xl font-black tracking-tight text-white">
                        {selectedPreset.title}
                      </h4>
                    </div>
                    <div
                      className="h-10 w-10 rounded-lg flex items-center justify-center text-white font-bold"
                      style={{
                        background: `linear-gradient(135deg, ${selectedPreset.palette.from}, ${selectedPreset.palette.to})`,
                      }}
                    >
                      <Sparkles className="h-5 w-5 animate-pulse" />
                    </div>
                  </div>

                  {/* Body: Generated copy */}
                  <div className="my-3 flex-1">
                    <p className="text-sm font-medium text-zinc-100 min-h-[40px] leading-relaxed">
                      {typedTagline}
                    </p>
                    <p className="text-xs text-brand-muted mt-3 leading-relaxed">
                      {selectedPreset.details}
                    </p>
                  </div>

                  {/* Footer: Date, Location & simulated QR */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-t border-card-border/50 pt-5 mt-6 gap-4">
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-zinc-300 font-semibold">
                        <Calendar className="h-3.5 w-3.5 text-brand-muted" />
                        <span>{selectedPreset.date}</span>
                      </div>
                      <div className="flex items-center gap-2 text-brand-muted">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="truncate max-w-[180px]">{selectedPreset.location}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 ml-auto sm:ml-0">
                      <div className="text-right">
                        <div className="text-[10px] text-brand-muted font-bold">TIER TICKET</div>
                        <div className="text-md font-extrabold text-white" style={{ color: selectedPreset.palette.from }}>
                          {selectedPreset.price}
                        </div>
                      </div>
                      {/* Interactive mock QR code */}
                      <div className="p-1.5 bg-white rounded-lg relative group-hover:scale-105 transition-transform duration-300">
                        <svg className="w-12 h-12 text-black" viewBox="0 0 100 100">
                          {/* Top-left locator */}
                          <rect x="10" y="10" width="25" height="25" fill="currentColor" />
                          <rect x="15" y="15" width="15" height="15" fill="white" />
                          <rect x="20" y="20" width="5" height="5" fill="currentColor" />
                          {/* Top-right locator */}
                          <rect x="65" y="10" width="25" height="25" fill="currentColor" />
                          <rect x="70" y="15" width="15" height="15" fill="white" />
                          <rect x="75" y="20" width="5" height="5" fill="currentColor" />
                          {/* Bottom-left locator */}
                          <rect x="10" y="65" width="25" height="25" fill="currentColor" />
                          <rect x="15" y="70" width="15" height="15" fill="white" />
                          <rect x="20" y="75" width="5" height="5" fill="currentColor" />
                          {/* Random noise bits */}
                          <rect x="45" y="10" width="5" height="15" fill="currentColor" />
                          <rect x="55" y="20" width="5" height="5" fill="currentColor" />
                          <rect x="40" y="30" width="10" height="5" fill="currentColor" />
                          <rect x="10" y="45" width="15" height="5" fill="currentColor" />
                          <rect x="30" y="45" width="5" height="15" fill="currentColor" />
                          <rect x="45" y="45" width="15" height="10" fill="currentColor" />
                          <rect x="70" y="45" width="10" height="5" fill="currentColor" />
                          <rect x="85" y="45" width="5" height="15" fill="currentColor" />
                          <rect x="40" y="60" width="5" height="15" fill="currentColor" />
                          <rect x="50" y="70" width="15" height="5" fill="currentColor" />
                          <rect x="70" y="60" width="15" height="10" fill="currentColor" />
                          <rect x="70" y="80" width="10" height="10" fill="currentColor" />
                          <rect x="45" y="85" width="15" height="5" fill="currentColor" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
