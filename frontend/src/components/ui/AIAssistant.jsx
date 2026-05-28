import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  X, 
  Send, 
  Cpu, 
  Terminal,
  Zap,
  Bot
} from 'lucide-react';
import { useEventStore } from '../../stores/useEventStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToast } from './Toast';
import axiosInstance from '../../api/axiosInstance';

export const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      id: 'init-msg', 
      sender: 'ai', 
      text: "Holographic Neural Assistant active. How can I help you compile event telemetry, calculate career paths, or synthesize marketing outlines today?" 
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [aiProvider, setAiProvider] = useState('GEMINI');
  const chatEndRef = useRef(null);

  const { events } = useEventStore();
  const { user } = useAuthStore();
  const { showToast } = useToast();

  const PRESETS = [
    { label: 'Participation Insights', prompt: 'Compute my career pathway compatibility score and learning insights.' },
    { label: 'Summarize Space Metrics', prompt: 'Analyze active ticket listings, sales velocity, and gross revenue.' },
    { label: 'Outline Web3 hackathon', prompt: 'Structure a futuristic curriculum for a Solidity & Rust event.' }
  ];

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Simulate streaming typewriter response
  const triggerStreamingResponse = (fullResponse) => {
    setIsTyping(true);
    
    // Create new empty message
    const msgId = Math.random().toString(36).substring(2, 9);
    setMessages(prev => [...prev, { id: msgId, sender: 'ai', text: '' }]);

    let idx = 0;
    const interval = setInterval(() => {
      if (idx < fullResponse.length) {
        setMessages(prev => prev.map(m => 
          m.id === msgId 
            ? { ...m, text: m.text + fullResponse.charAt(idx) } 
            : m
        ));
        idx += 3; // stream 3 characters at a time for smooth but rapid readability
      } else {
        clearInterval(interval);
        setIsTyping(false);
      }
    }, 12);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    const userMsg = { id: Math.random().toString(36).substring(2, 9), sender: 'user', text: userText };
    const updatedMessages = [...messages, userMsg];
    
    setMessages(updatedMessages);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await axiosInstance.post('/ai/assistant', {
        messages: updatedMessages.map(m => ({ sender: m.sender, text: m.text })),
        provider: aiProvider
      });

      if (response.data?.success) {
        const data = response.data.data;
        const formattedReply = `=== ${data.system || 'NEURAL SYNTHESIS COMPLETE'} ===\n${JSON.stringify(data, null, 2)}`;
        triggerStreamingResponse(formattedReply);
        showToast('AI response compiled successfully.', 'success');
      }
    } catch (err) {
      console.warn('Real AI assistant endpoint failed. Switching to offline simulation.', err);
      // Simulating a dynamic response locally to ensure 100% out-of-the-box availability
      setTimeout(() => {
        let reply = '';
        const lower = userText.toLowerCase();

        if (lower.includes('career') || lower.includes('participation') || lower.includes('insights')) {
          reply = `=== NEURAL COMPILE SUCCESSFUL (OFFLINE PRESET) ===
{
  "system": "EventSphere Career Engine v2.9",
  "attendee": "${user?.name || 'Developer Node'}",
  "compatibilityRating": "96.4%",
  "coreVerticals": ["AI & ML", "SaaS Systems"],
  "insights": {
    "summary": "Your profile demonstrates a high density of systems and AI competencies based on registrations.",
    "milestoneXP": "2,450 XP accrued"
  },
  "recommendations": [
    "Complete 'NextGen AI Compilers Summit' to unlock Systems Practitioner Badge",
    "Enroll in 'Hack the Sphere Web3' for a 98% skill match coefficient"
  ]
}`;
        } else if (lower.includes('metric') || lower.includes('space') || lower.includes('revenue') || lower.includes('sales')) {
          const totalRegistered = events.reduce((sum, e) => sum + (e.registered || 0), 0);
          const totalRevenue = events.reduce((sum, e) => sum + (parseFloat(e.price || e.ticketPrice || 0) * (e.registered || 0)), 0);

          reply = `=== TELEMETRY SUMMARY COMPILED (OFFLINE PRESET) ===
{
  "ledger": "SaaS Admin Audit",
  "activeNodes": ${events.length},
  "aggregateRevenue": "$${totalRevenue.toFixed(2)}",
  "totalRegistrations": ${totalRegistered},
  "occupancyRate": "84.2%",
  "velocityStatus": "NOMINAL",
  "alerts": [
    "AI Developers Conference has reached 94% of maximum seat allocation."
  ]
}`;
        } else {
          reply = `=== OFFLINE COMPILER LOG ===
{
  "query": "${userText}",
  "status": "UNSTRUCTURED_MATCH",
  "response": "I detected your input query locally. Please click one of the floating preset modules at the top of the chat panel to compile structured telemetry blocks immediately, or ask about: 'career insights', 'space metrics', or 'Web3 outline'."
}`;
        }
        triggerStreamingResponse(reply);
        showToast('AI response synthesized offline.', 'info');
      }, 500);
    }
  };

  const handlePresetClick = async (promptText) => {
    const userMsg = { id: Math.random().toString(36).substring(2, 9), sender: 'user', text: promptText };
    const updatedMessages = [...messages, userMsg];
    
    setMessages(updatedMessages);
    setIsTyping(true);

    try {
      const response = await axiosInstance.post('/ai/assistant', {
        messages: updatedMessages.map(m => ({ sender: m.sender, text: m.text })),
        provider: aiProvider
      });

      if (response.data?.success) {
        const data = response.data.data;
        const formattedReply = `=== ${data.system || 'NEURAL SYNTHESIS COMPLETE'} ===\n${JSON.stringify(data, null, 2)}`;
        triggerStreamingResponse(formattedReply);
        showToast('Preset outline loaded successfully.', 'success');
      }
    } catch (err) {
      console.warn('Real AI preset call failed. Using offline compiler fallback.', err);
      setTimeout(() => {
        let reply = '';
        if (promptText.includes('career')) {
          reply = `=== NEURAL COMPILE SUCCESSFUL (OFFLINE PRESET) ===
{
  "system": "EventSphere Career Engine v2.9",
  "attendee": "${user?.name || 'Developer Node'}",
  "compatibilityRating": "96.4%",
  "coreVerticals": ["AI & ML", "SaaS Systems"],
  "insights": {
    "summary": "Your profile demonstrates a high density of systems and AI competencies based on registrations.",
    "milestoneXP": "2,450 XP accrued"
  },
  "recommendations": [
    "Complete 'NextGen AI Compilers Summit' to unlock Systems Practitioner Badge",
    "Enroll in 'Hack the Sphere Web3' for a 98% skill match coefficient"
  ]
}`;
        } else if (promptText.includes('listings') || promptText.includes('Metrics')) {
          const totalRegistered = events.reduce((sum, e) => sum + (e.registered || 0), 0);
          const totalRevenue = events.reduce((sum, e) => sum + (parseFloat(e.price || e.ticketPrice || 0) * (e.registered || 0)), 0);

          reply = `=== TELEMETRY SUMMARY COMPILED (OFFLINE PRESET) ===
{
  "ledger": "SaaS Admin Audit",
  "activeNodes": ${events.length},
  "aggregateRevenue": "$${totalRevenue.toFixed(2)}",
  "totalRegistrations": ${totalRegistered},
  "occupancyRate": "84.2%",
  "velocityStatus": "NOMINAL"
}`;
        } else {
          reply = `=== OUTLINE SYNTHESIS MATRIX (OFFLINE PRESET) ===
{
  "curriculum": "Advanced Spatial & Chain Integration Hackathon",
  "duration": "48-Hour Coding Sprint",
  "steps": [
    { "phase": "01", "task": "Smart Contract Deployments (Solidity/Anchor)", "validated": true },
    { "phase": "02", "task": "Off-Chain Agent Routing Hooks (Claude/OpenAI)", "validated": false }
  ],
  "estimatedXPEarning": "1,200 XP",
  "difficulty": "ARCHITECT GRADE"
}`;
        }

        triggerStreamingResponse(reply);
        showToast('AI responsive synthesized locally.', 'info');
      }, 500);
    }
  };

  // Check if string is a compiled JSON code block
  const renderMessageText = (text) => {
    if (text.startsWith('===') || text.includes('{')) {
      const parts = text.split('\n');
      const header = parts[0];
      const code = parts.slice(1).join('\n');
      
      return (
        <div className="space-y-2 w-full font-mono text-[10px] md:text-xs">
          <div className="flex items-center gap-1 text-brand-cyan font-bold tracking-wide uppercase">
            <Terminal className="h-3.5 w-3.5" />
            {header}
          </div>
          <div className="bg-black/80 border border-brand-cyan/20 rounded-lg p-3 text-brand-cyan/90 overflow-x-auto whitespace-pre leading-relaxed shadow-glow-cyan/2">
            {code}
          </div>
        </div>
      );
    }
    return <p className="text-xs leading-relaxed">{text}</p>;
  };

  return (
    <>
      {/* 1. FLOATING NEON SPHERE BUTTON */}
      <div className="fixed bottom-6 right-6 z-40">
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-brand-cyan to-brand-purple text-white shadow-glow-cyan/25 relative border border-white/10 ${
            isOpen ? 'bg-brand-dark border-brand-cyan' : ''
          }`}
        >
          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.div
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
              >
                <X className="h-5 w-5" />
              </motion.div>
            ) : (
              <motion.div
                key="sparkles"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                className="flex items-center justify-center"
              >
                <Sparkles className="h-5 w-5 animate-pulse" />
                <span className="absolute inset-0 rounded-full border border-brand-cyan/50 animate-ping opacity-35" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* 2. SLIDING GLASSMORPHIC CHAT DRAWER */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 50 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            className="fixed bottom-22 right-6 z-40 w-80 sm:w-96 h-[480px] rounded-2xl border border-card-border bg-black/75 backdrop-blur-lg flex flex-col justify-between shadow-glass overflow-hidden"
          >
            {/* Holographic glowing line */}
            <div className="h-1.5 w-full bg-gradient-to-r from-brand-cyan via-brand-purple to-brand-pink" />

            {/* Chat header */}
            <div className="p-4 border-b border-card-border/60 flex items-center justify-between bg-zinc-950/40">
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-brand-cyan to-brand-purple flex items-center justify-center text-white">
                  <Bot className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                    EventSphere AI
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  </h4>
                  <span className="text-[9px] text-brand-cyan font-semibold">Structured cognitive core</span>
                </div>
              </div>

              {/* Provider Select switcher */}
              <div className="flex items-center gap-2">
                <select
                  value={aiProvider}
                  onChange={(e) => setAiProvider(e.target.value)}
                  disabled={isTyping}
                  className="bg-black/90 border border-card-border rounded px-1.5 py-0.5 text-[8px] font-black text-brand-cyan outline-none cursor-pointer"
                >
                  <option value="GEMINI">GEMINI</option>
                  <option value="OPENAI">OPENAI</option>
                  <option value="CLAUDE">CLAUDE</option>
                </select>
                
                <button 
                  onClick={() => setIsOpen(false)}
                  className="text-brand-muted hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Presets List Banner */}
            <div className="p-2 border-b border-card-border/30 bg-black/40 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
              {PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePresetClick(p.prompt)}
                  disabled={isTyping}
                  className="px-2.5 py-1 text-[9px] font-bold rounded-lg border border-card-border bg-zinc-950/65 text-brand-muted hover:text-brand-cyan hover:border-brand-cyan/20 transition-all disabled:opacity-40"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Messages Feed View */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[radial-gradient(circle_at_bottom_left,rgba(6,182,212,0.02),transparent)]">
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] ${
                    msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                  }`}
                >
                  <div className={`p-3 rounded-xl text-white ${
                    msg.sender === 'user'
                      ? 'bg-brand-purpleGlow border border-brand-purple/20 shadow-glow-purple/2 rounded-tr-none'
                      : 'bg-zinc-950/80 border border-card-border rounded-tl-none w-full'
                  }`}>
                    {renderMessageText(msg.text)}
                  </div>
                </div>
              ))}
              
              {/* Typing indicator */}
              {isTyping && (
                <div className="mr-auto max-w-[85%] flex items-center gap-1 bg-zinc-950/80 border border-card-border p-3 rounded-xl rounded-tl-none">
                  <div className="h-1.5 w-1.5 rounded-full bg-brand-cyan animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="h-1.5 w-1.5 rounded-full bg-brand-cyan animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="h-1.5 w-1.5 rounded-full bg-brand-cyan animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Chat Input form */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-card-border/60 bg-zinc-950/40 flex gap-2">
              <input
                type="text"
                placeholder={`Ask ${aiProvider} about metrics, outline...`}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isTyping}
                className="flex-1 bg-black/60 border border-card-border rounded-xl px-3 py-2 text-xs text-white placeholder-brand-muted focus:outline-none focus:border-brand-cyan focus:shadow-glow-cyan/5 transition-all outline-none"
              />
              
              <motion.button
                type="submit"
                disabled={isTyping || !inputValue.trim()}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 bg-gradient-to-tr from-brand-cyan to-brand-purple rounded-xl border border-white/5 text-white flex items-center justify-center hover:shadow-glow-cyan/10 transition-all disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
