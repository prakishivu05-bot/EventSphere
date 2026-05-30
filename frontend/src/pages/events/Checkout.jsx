import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CreditCard, CheckCircle, ArrowLeft, ShieldCheck, Ticket } from 'lucide-react';
import { useEventStore } from '../../stores/useEventStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export const Checkout = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, updateEvent } = useEventStore();
  const { user } = useAuthStore();
  const [event, setEvent] = useState(null);
  
  const [step, setStep] = useState(1); // 1: Ticket Selection, 2: Info & Payment, 3: Success
  const [selectedTier, setSelectedTier] = useState('general');
  const [quantity, setQuantity] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const found = events.find(e => e.id === id);
    if (found) setEvent(found);
    else navigate('/events');
  }, [id, events, navigate]);

  const handleCheckout = () => {
    setIsProcessing(true);
    // Simulate Stripe processing delay
    setTimeout(() => {
      setIsProcessing(false);
      setStep(3);
      triggerConfetti();
      // Update store
      if (event) {
        updateEvent(event.id, { registered: event.registered + quantity });
        localStorage.setItem(`registered_${event.id}`, 'true');
      }
    }, 3000);
  };

  const triggerConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#00C896', '#6C47FF', '#EC4899']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#00C896', '#6C47FF', '#EC4899']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  if (!event) return null;

  const getTierPrice = () => {
    if (selectedTier === 'vip') return 199.99;
    if (selectedTier === 'early') return 49.99;
    return 99.99;
  };
  const total = getTierPrice() * quantity;

  return (
    <PageWrapper className="min-h-screen bg-[#0a0a0a] text-white py-12 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        {step < 3 && (
          <div className="flex items-center gap-4 border-b border-white/10 pb-6">
            <button onClick={() => step === 1 ? navigate(`/events/${id}`) : setStep(1)} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold">Checkout: {event.title}</h1>
              <p className="text-sm text-gray-400">{event.date} • {event.location}</p>
            </div>
          </div>
        )}

        {/* Step Indicator */}
        {step < 3 && (
          <div className="flex items-center justify-center gap-4 text-sm font-bold text-gray-400">
            <span className={step === 1 ? "text-[#00C896]" : "text-white"}>1. Tickets</span>
            <div className="w-8 h-px bg-white/20"></div>
            <span className={step === 2 ? "text-[#00C896]" : ""}>2. Payment</span>
          </div>
        )}

        {/* STEP 1: Ticket Selection */}
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h2 className="text-xl font-bold mb-4">Select Ticket Tier</h2>
              
              <Card 
                className={`p-4 cursor-pointer border-2 transition-all ${selectedTier === 'early' ? 'border-[#00C896] bg-[#00C896]/5' : 'border-white/10 bg-white/5 hover:border-white/30'}`}
                onClick={() => setSelectedTier('early')}
              >
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-bold text-lg">Early Bird</h3>
                  <span className="text-lg font-mono font-bold">$49.99</span>
                </div>
                <p className="text-xs text-gray-400">Sales end in 2 days. Save 50% off general admission.</p>
              </Card>

              <Card 
                className={`p-4 cursor-pointer border-2 transition-all ${selectedTier === 'general' ? 'border-[#00C896] bg-[#00C896]/5' : 'border-white/10 bg-white/5 hover:border-white/30'}`}
                onClick={() => setSelectedTier('general')}
              >
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-bold text-lg">General Admission</h3>
                  <span className="text-lg font-mono font-bold">$99.99</span>
                </div>
                <p className="text-xs text-gray-400">Standard entry ticket with access to all public zones.</p>
              </Card>

              <Card 
                className={`p-4 cursor-pointer border-2 transition-all ${selectedTier === 'vip' ? 'border-[#00C896] bg-[#00C896]/5' : 'border-white/10 bg-white/5 hover:border-white/30'}`}
                onClick={() => setSelectedTier('vip')}
              >
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-bold text-lg text-[#6C47FF]">VIP Access</h3>
                  <span className="text-lg font-mono font-bold">$199.99</span>
                </div>
                <p className="text-xs text-gray-400">Includes backstage pass, exclusive networking lounge, and merch.</p>
              </Card>

              <div className="pt-6">
                <label className="text-sm font-bold text-gray-400 mb-2 block">Quantity</label>
                <div className="flex items-center gap-4 bg-white/5 w-fit rounded-lg p-1 border border-white/10">
                  <button className="w-8 h-8 flex items-center justify-center font-bold text-xl hover:bg-white/10 rounded" onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                  <span className="w-8 text-center font-bold">{quantity}</span>
                  <button className="w-8 h-8 flex items-center justify-center font-bold text-xl hover:bg-white/10 rounded" onClick={() => setQuantity(quantity + 1)}>+</button>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <Card className="p-6 bg-white/5 border-white/10 sticky top-24">
                <h3 className="font-bold text-lg mb-4 border-b border-white/10 pb-4">Order Summary</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">{quantity}x {selectedTier.toUpperCase()} Ticket</span>
                    <span>${(getTierPrice() * quantity).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Platform Fee (1.5%)</span>
                    <span>${(total * 0.015).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-4 border-t border-white/10">
                    <span>Total</span>
                    <span className="text-[#00C896]">${(total * 1.015).toFixed(2)}</span>
                  </div>
                </div>
                <Button className="w-full mt-6 bg-[#6C47FF] hover:bg-[#5835e5] font-bold py-3" onClick={() => setStep(2)}>
                  Continue to Payment
                </Button>
              </Card>
            </div>
          </div>
        )}

        {/* STEP 2: Info & Payment Simulator */}
        {step === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h2 className="text-xl font-bold">Attendee Information</h2>
              
              <Card className="p-6 bg-white/5 border-white/10 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400">First Name</label>
                    <input type="text" defaultValue={user?.name?.split(' ')[0]} className="w-full bg-black/50 border border-white/10 rounded p-2 text-sm text-white outline-none focus:border-[#6C47FF]" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400">Last Name</label>
                    <input type="text" defaultValue={user?.name?.split(' ')[1]} className="w-full bg-black/50 border border-white/10 rounded p-2 text-sm text-white outline-none focus:border-[#6C47FF]" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400">Email Address</label>
                  <input type="email" defaultValue={user?.email} className="w-full bg-black/50 border border-white/10 rounded p-2 text-sm text-white outline-none focus:border-[#6C47FF]" />
                </div>
                
                {/* Custom Question Simulation */}
                <div className="space-y-2 pt-4 border-t border-white/10">
                  <label className="text-xs font-bold text-gray-400">T-Shirt Size (Organizer Question)</label>
                  <select className="w-full bg-black/50 border border-white/10 rounded p-2 text-sm text-white outline-none focus:border-[#6C47FF]">
                    <option>Small</option>
                    <option>Medium</option>
                    <option>Large</option>
                    <option>XL</option>
                  </select>
                </div>
              </Card>

              <h2 className="text-xl font-bold pt-4">Secure Payment</h2>
              <Card className="p-6 bg-zinc-950 border-white/10 space-y-4 relative overflow-hidden">
                {isProcessing && (
                  <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                    <div className="w-10 h-10 border-4 border-[#6C47FF] border-t-transparent rounded-full animate-spin mb-4"></div>
                    <span className="font-bold text-brand-cyan tracking-widest uppercase text-sm animate-pulse">Processing Payment via Stripe...</span>
                  </div>
                )}
                
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-400 mb-4">
                  <ShieldCheck className="w-4 h-4" /> SSL Encrypted Transaction
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400">Card Information</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-2.5 w-5 h-5 text-gray-500" />
                    <input type="text" placeholder="4242 4242 4242 4242" className="w-full bg-white/5 border border-white/10 rounded p-2 pl-10 text-sm text-white outline-none focus:border-[#00C896]" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="MM / YY" className="w-full bg-white/5 border border-white/10 rounded p-2 text-sm text-white outline-none focus:border-[#00C896]" />
                  <input type="text" placeholder="CVC" className="w-full bg-white/5 border border-white/10 rounded p-2 text-sm text-white outline-none focus:border-[#00C896]" />
                </div>
              </Card>
            </div>

            <div>
              <Card className="p-6 bg-white/5 border-white/10 sticky top-24">
                <h3 className="font-bold text-lg mb-4 border-b border-white/10 pb-4">Order Summary</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">{quantity}x {selectedTier.toUpperCase()} Ticket</span>
                    <span>${(getTierPrice() * quantity).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Platform Fee (1.5%)</span>
                    <span>${(total * 0.015).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-xl pt-4 border-t border-white/10">
                    <span>Total</span>
                    <span className="text-[#00C896]">${(total * 1.015).toFixed(2)}</span>
                  </div>
                </div>
                <Button 
                  className="w-full mt-6 bg-[#00C896] hover:bg-[#00b085] text-black font-extrabold py-4 shadow-[0_0_20px_rgba(0,200,150,0.3)]" 
                  onClick={handleCheckout}
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Processing...' : `Pay $${(total * 1.015).toFixed(2)}`}
                </Button>
              </Card>
            </div>
          </div>
        )}

        {/* STEP 3: Success Confirmation */}
        {step === 3 && (
          <div className="flex flex-col items-center justify-center text-center py-12 space-y-6 max-w-xl mx-auto">
            <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-emerald-400" />
            </div>
            <h1 className="text-4xl font-black text-white">You're going to {event.title}!</h1>
            <p className="text-brand-muted text-lg">Your payment was successful. We've sent the ticket receipt to your email.</p>
            
            <Card className="w-full p-6 bg-gradient-to-br from-[#6C47FF]/20 to-[#00C896]/20 border-white/10 mt-8 relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Ticket className="w-32 h-32" />
              </div>
              <div className="relative z-10 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-xl text-white">{event.title}</h3>
                    <p className="text-sm text-gray-300">{event.date} • {event.location}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-cyan block">Order Number</span>
                    <span className="font-mono text-white">#EVT-{Math.random().toString(36).substring(2, 8).toUpperCase()}</span>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-white/10 flex gap-4">
                  <Button className="bg-[#6C47FF] hover:bg-[#5835e5]" onClick={() => navigate('/dashboard')}>
                    View in Dashboard
                  </Button>
                  <Button variant="outline" className="border-white/20 hover:bg-white/10" onClick={() => navigate(`/events/${event.id}`)}>
                    Back to Event
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};
