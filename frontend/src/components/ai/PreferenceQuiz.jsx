import React, { useState } from 'react';
import { Sparkles, ChevronRight, Check } from 'lucide-react';
import { useRecommendationStore } from '../../stores/useRecommendationStore';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

const QUIZ_STEPS = [
  {
    id: 'categories',
    question: 'What topics excite you most?',
    subtitle: 'Pick all that apply — your AI engine tunes itself to these.',
    type: 'multi',
    options: [
      { value: 'AI & ML',          emoji: '🤖', label: 'AI & Machine Learning' },
      { value: 'Web3 & Blockchain', emoji: '⛓️', label: 'Web3 & Blockchain' },
      { value: 'Technology',        emoji: '💻', label: 'Technology' },
      { value: 'Security',          emoji: '🔐', label: 'Cybersecurity' },
      { value: 'Design',            emoji: '🎨', label: 'Design & UX' },
      { value: 'Systems',           emoji: '⚙️', label: 'Systems & DevOps' },
      { value: 'Business',          emoji: '📈', label: 'Business & Startups' },
      { value: 'Music',             emoji: '🎵', label: 'Music & Entertainment' },
    ],
  },
  {
    id: 'format',
    question: 'How do you prefer to attend?',
    subtitle: 'This shapes your feed towards in-person or virtual events.',
    type: 'single',
    options: [
      { value: 'in-person', emoji: '📍', label: 'In-Person Only' },
      { value: 'online',    emoji: '🌐', label: 'Online / Virtual' },
      { value: 'hybrid',    emoji: '🔀', label: 'Both — show me everything' },
    ],
  },
  {
    id: 'budget',
    question: 'What is your typical ticket budget?',
    subtitle: 'We will prioritize events within your comfort zone.',
    type: 'single',
    options: [
      { value: 'free',   emoji: '🆓', label: 'Free events only' },
      { value: 'budget', emoji: '💵', label: 'Under $50' },
      { value: 'mid',    emoji: '💳', label: '$50 – $150' },
      { value: 'premium',emoji: '💎', label: 'No limit — show me the best' },
    ],
  },
  {
    id: 'goals',
    question: 'What are you looking for?',
    subtitle: 'Your goals help us weigh networking vs. learning vs. fun.',
    type: 'multi',
    options: [
      { value: 'learn',    emoji: '📚', label: 'Learn new skills' },
      { value: 'network',  emoji: '🤝', label: 'Network & meet people' },
      { value: 'career',   emoji: '🚀', label: 'Career growth' },
      { value: 'fun',      emoji: '🎉', label: 'Entertainment & fun' },
      { value: 'invest',   emoji: '💼', label: 'Find investment / deals' },
    ],
  },
];

export const PreferenceQuiz = ({ onComplete }) => {
  const { setPreferences } = useRecommendationStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ categories: [], format: '', budget: '', goals: [] });

  const current = QUIZ_STEPS[step];
  const isMulti = current.type === 'multi';

  const toggle = (value) => {
    if (isMulti) {
      setAnswers(prev => {
        const arr = prev[current.id] || [];
        return {
          ...prev,
          [current.id]: arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value],
        };
      });
    } else {
      setAnswers(prev => ({ ...prev, [current.id]: value }));
    }
  };

  const isSelected = (value) => {
    const val = answers[current.id];
    return isMulti ? (val || []).includes(value) : val === value;
  };

  const canProceed = isMulti
    ? (answers[current.id] || []).length > 0
    : !!answers[current.id];

  const handleNext = () => {
    if (step < QUIZ_STEPS.length - 1) {
      setStep(s => s + 1);
    } else {
      setPreferences(answers);
      onComplete?.(answers);
    }
  };

  const progress = ((step + 1) / QUIZ_STEPS.length) * 100;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl bg-[#0f0f0f] border-white/10 p-8 space-y-8 relative overflow-hidden">

        {/* Ambient glow */}
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-[#6C47FF]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-[#00C896]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded-lg bg-[#6C47FF]/20">
              <Sparkles className="w-4 h-4 text-[#6C47FF]" />
            </div>
            <span className="text-xs font-black text-[#6C47FF] uppercase tracking-widest">AI Preference Setup</span>
          </div>
          <h2 className="text-2xl font-black text-white">{current.question}</h2>
          <p className="text-sm text-gray-400 mt-1">{current.subtitle}</p>
        </div>

        {/* Progress bar */}
        <div className="relative z-10 space-y-1">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Step {step + 1} of {QUIZ_STEPS.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#6C47FF] to-[#00C896] rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Options Grid */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {current.options.map(opt => {
            const selected = isSelected(opt.value);
            return (
              <button
                key={opt.value}
                onClick={() => toggle(opt.value)}
                className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-sm font-bold transition-all duration-200 ${
                  selected
                    ? 'border-[#6C47FF] bg-[#6C47FF]/15 text-white scale-105 shadow-[0_0_20px_rgba(108,71,255,0.2)]'
                    : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/30 hover:text-white hover:bg-white/8'
                }`}
              >
                {selected && (
                  <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#6C47FF] flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-white" />
                  </span>
                )}
                <span className="text-2xl">{opt.emoji}</span>
                <span className="text-center leading-tight">{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Navigation */}
        <div className="relative z-10 flex justify-between items-center pt-2">
          <button
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            className="text-sm text-gray-500 hover:text-white disabled:opacity-30 transition-colors"
          >
            ← Back
          </button>
          <Button
            onClick={handleNext}
            disabled={!canProceed}
            className={`px-8 py-2.5 font-bold transition-all ${
              canProceed
                ? 'bg-[#6C47FF] hover:bg-[#5835e5] shadow-[0_0_20px_rgba(108,71,255,0.3)]'
                : 'bg-white/10 text-gray-500 cursor-not-allowed'
            }`}
          >
            {step === QUIZ_STEPS.length - 1 ? '✨ Build My Feed' : 'Next'}
            {step < QUIZ_STEPS.length - 1 && <ChevronRight className="w-4 h-4 ml-1 inline" />}
          </Button>
        </div>
      </Card>
    </div>
  );
};
