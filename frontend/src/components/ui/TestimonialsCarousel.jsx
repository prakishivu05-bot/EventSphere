import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

const TESTIMONIALS = [
  {
    quote: "EventSphere AI changed the way we host our developer events. The automated check-ins and AI landing page builder alone saved us weeks of manual programming.",
    author: "Elena Rostova",
    role: "VP of Developer Experience, Vercel-like Startup",
    company: "DevSync",
    rating: 5,
    glow: "rgba(6, 182, 212, 0.15)",
  },
  {
    quote: "The certificate generator and secure QR check-in pipeline are extremely fast. Handles 10k+ attendees without breaking a sweat. The metrics dashboard is absolute state-of-the-art.",
    author: "Marcus Vance",
    role: "Chief of Staff, Linear-like Systems",
    company: "SentryCore",
    rating: 5,
    glow: "rgba(139, 92, 246, 0.15)",
  },
  {
    quote: "Our audience loved the interactive offline check-in and custom NFT ticket designs. It feels less like event hosting and more like deploying high-performance software.",
    author: "Sarah Connor",
    role: "Creative Director, Framer-inspired Studio",
    company: "StudioNova",
    rating: 5,
    glow: "rgba(236, 72, 153, 0.15)",
  },
];

export const TestimonialsCarousel = () => {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0); // -1 for left, 1 for right
  const timerRef = useRef(null);

  const resetTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      handleNext();
    }, 6000);
  };

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [index]);

  const handlePrev = () => {
    setDirection(-1);
    setIndex((prev) => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setDirection(1);
    setIndex((prev) => (prev === TESTIMONIALS.length - 1 ? 0 : prev + 1));
  };

  // Animation variants for slider slide effect
  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 150 : -150,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: 'spring', stiffness: 350, damping: 30 },
        opacity: { duration: 0.3 },
      },
    },
    exit: (dir) => ({
      x: dir < 0 ? 150 : -150,
      opacity: 0,
      transition: {
        x: { type: 'spring', stiffness: 350, damping: 30 },
        opacity: { duration: 0.2 },
      },
    }),
  };

  const current = TESTIMONIALS[index];

  return (
    <div className="relative w-full max-w-4xl mx-auto px-4">
      {/* Background radial glow */}
      <div
        className="absolute inset-0 m-auto h-52 w-52 rounded-full blur-[100px] transition-all duration-700 pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${current.glow} 0%, transparent 70%)`,
        }}
      />

      <div className="relative overflow-hidden min-h-[290px] flex items-center justify-center">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={index}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="w-full"
          >
            <SpotlightCard
              className="bg-black/30 border-white/5 p-8 md:p-12 rounded-2xl flex flex-col md:flex-row gap-8 items-start md:items-center relative"
              glowColor={current.glow}
            >
              <div className="absolute top-6 right-8 opacity-[0.04] text-white">
                <Quote className="h-32 w-32 rotate-180" />
              </div>

              {/* Company Logo and Info */}
              <div className="md:w-1/3 space-y-4">
                <div className="flex gap-1">
                  {[...Array(current.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <div>
                  <h5 className="text-2xl font-black tracking-tight text-white">
                    {current.company}
                  </h5>
                  <p className="text-[10px] tracking-wider font-extrabold text-brand-cyan uppercase mt-1">
                    VERIFIED CUSTOMER
                  </p>
                </div>
              </div>

              {/* Divider for MD and above */}
              <div className="hidden md:block w-[1px] h-32 bg-card-border/60" />

              {/* Quote details */}
              <div className="flex-1 space-y-5">
                <p className="text-zinc-100 text-md md:text-lg font-medium leading-relaxed italic">
                  &ldquo;{current.quote}&rdquo;
                </p>
                <div>
                  <div className="text-sm font-bold text-white">{current.author}</div>
                  <div className="text-xs text-brand-muted mt-0.5">{current.role}</div>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Control Buttons */}
      <div className="flex justify-between items-center mt-6 relative z-30">
        {/* Indicators */}
        <div className="flex gap-2">
          {TESTIMONIALS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setDirection(idx > index ? 1 : -1);
                setIndex(idx);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === idx ? 'w-6 bg-brand-cyan' : 'w-1.5 bg-card-border hover:bg-brand-muted'
              }`}
            />
          ))}
        </div>

        {/* Next / Prev buttons */}
        <div className="flex gap-3">
          <button
            onClick={handlePrev}
            className="h-10 w-10 rounded-lg border border-card-border bg-black/40 hover:bg-white/5 hover:border-brand-muted/30 transition-all flex items-center justify-center text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={handleNext}
            className="h-10 w-10 rounded-lg border border-card-border bg-black/40 hover:bg-white/5 hover:border-brand-muted/30 transition-all flex items-center justify-center text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
