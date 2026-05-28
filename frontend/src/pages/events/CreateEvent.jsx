import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { useEventStore } from '../../stores/useEventStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { SpotlightCard } from '../../components/ui/SpotlightCard';
import { motion, AnimatePresence } from 'framer-motion';
import { z } from 'zod';
import { 
  Sparkles, 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  Upload, 
  Info, 
  Calendar, 
  DollarSign, 
  Users, 
  MapPin,
  Cpu,
  Loader2,
  Image as ImageIcon,
  BrainCircuit
} from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { useToast } from '../../components/ui/Toast';

// Zod Validation Schema
const eventSchema = z.object({
  title: z.string().min(5, 'Event space title must be at least 5 characters.'),
  category: z.enum(['AI & ML', 'Web3 & Blockchain', 'Systems', 'Design', 'Security'], {
    errorMap: () => ({ message: 'Please select a valid category vertical.' })
  }),
  description: z.string().min(15, 'Marketing overview must be at least 15 characters.'),
  date: z.string().refine((val) => new Date(val) > new Date(), {
    message: 'Event date coordinates must reside in the future.'
  }),
  location: z.string().min(5, 'Physical/Virtual coordinates must be at least 5 characters.'),
  capacity: z.coerce.number().int().min(5, 'Total capacity must be at least 5 attendees.'),
  price: z.coerce.number().min(0, 'Ticket price cannot be negative.')
});

const UNSPLASH_PRESETS = {
  'AI & ML': 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
  'Web3 & Blockchain': 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=800&q=80',
  'Systems': 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&w=800&q=80',
  'Design': 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=800&q=80',
  'Security': 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
};

export const CreateEvent = () => {
  const navigate = useNavigate();
  const { addEvent } = useEventStore();
  const { showToast } = useToast();
  
  // Step tracker (1 to 3)
  const [step, setStep] = useState(1);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    category: 'AI & ML',
    description: '',
    date: '',
    location: '',
    capacity: '100',
    price: '0',
    banner: ''
  });

  // UI States
  const [errors, setErrors] = useState({});
  const [isDragOver, setIsDragOver] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiLog, setAiLog] = useState('');
  const [aiProvider, setAiProvider] = useState('GEMINI');

  // Drag and Drop simulation
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    // Simulate drop reading file
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        setFormData({ ...formData, banner: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePresetSelect = (presetUrl) => {
    setFormData({ ...formData, banner: presetUrl });
  };

  // Connects to actual backend AI description compiler
  const handleGenerateAiDescription = async () => {
    if (!formData.title) {
      setErrors({ ...errors, title: 'Input a valid title before synthesizing.' });
      return;
    }
    
    setAiGenerating(true);
    setAiLog('Initializing dynamic cognitive AI routing...');
    showToast(`Requesting ${aiProvider} neural networks...`, 'info');
    
    try {
      const response = await axiosInstance.post('/ai/generate-description', {
        title: formData.title,
        category: formData.category,
        provider: aiProvider,
        prompt: `Create event marketing copy for a technology space themed around ${formData.category}`
      });

      if (response.data?.success) {
        const result = response.data.data;
        
        setAiLog('AI synthesis completed. Streaming structured layout...');
        
        // Populate optimal parameters
        setFormData(prev => ({
          ...prev,
          price: (result.ticketPrice || 0).toString(),
          capacity: (result.capacity || 100).toString()
        }));

        const compiledDescription = `${result.tagline ? `### 🚀 ${result.tagline}\n\n` : ''}${result.description || ''}`;

        // Dynamic streaming typewriter typing effect
        let idx = 0;
        setFormData(prev => ({ ...prev, description: '' }));
        
        const typeInterval = setInterval(() => {
          if (idx < compiledDescription.length) {
            setFormData(prev => ({
              ...prev,
              description: prev.description + compiledDescription.charAt(idx)
            }));
            idx += 4; // batches of 4 chars for beautiful velocity
          } else {
            clearInterval(typeInterval);
            setAiGenerating(false);
            setAiLog('');
            showToast('AI layout fully compiled and loaded.', 'success');
          }
        }, 15);
      }
    } catch (error) {
      console.error(error);
      setAiGenerating(false);
      setAiLog('');
      showToast('Neural link timeout. Please try again.', 'error');
    }
  };

  // Step Validation logic using Zod
  const validateStep = () => {
    const stepErrors = {};
    
    try {
      if (step === 1) {
        // Validate Title, Category, Description
        eventSchema.pick({ title: true, category: true, description: true }).parse({
          title: formData.title,
          category: formData.category,
          description: formData.description
        });
      } else if (step === 2) {
        // Validate Date, Location
        eventSchema.pick({ date: true, location: true }).parse({
          date: formData.date,
          location: formData.location
        });
      } else if (step === 3) {
        // Validate Capacity, Price
        eventSchema.pick({ capacity: true, price: true }).parse({
          capacity: formData.capacity,
          price: formData.price
        });
      }
      
      setErrors({});
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        err.errors.forEach((zodErr) => {
          stepErrors[zodErr.path[0]] = zodErr.message;
        });
      }
      setErrors(stepErrors);
      return false;
    }
  };

  const handleNextStep = () => {
    if (validateStep()) {
      setStep(step + 1);
    }
  };

  const handlePrevStep = () => {
    setStep(step - 1);
  };

  const handleCreateEvent = (e) => {
    e.preventDefault();
    if (validateStep()) {
      // Set preset banner fallback if left blank
      const finalBanner = formData.banner || UNSPLASH_PRESETS[formData.category];
      
      const eventData = {
        title: formData.title,
        category: formData.category,
        description: formData.description,
        date: formData.date,
        location: formData.location,
        capacity: parseInt(formData.capacity),
        price: parseFloat(formData.price),
        banner: finalBanner
      };

      addEvent(eventData);
      navigate('/events');
    }
  };

  // Form slide step transition directions
  const stepVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, x: -50, transition: { duration: 0.2 } }
  };

  return (
    <PageWrapper className="max-w-3xl mx-auto space-y-6 pb-16 animate-fade-in">
      {/* Back button link */}
      <button 
        onClick={() => navigate('/events')}
        className="inline-flex items-center gap-2 text-xs font-bold text-brand-muted hover:text-brand-cyan transition-all"
      >
        <ArrowLeft className="h-4 w-4" />
        ABORT SYSTEM COORDINATE INITIALIZATION
      </button>

      {/* Futuristic Step Visualizer */}
      <div className="bg-zinc-950/40 border border-card-border p-4 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-brand-muted font-bold">
          <Cpu className="h-4 w-4 text-brand-cyan" />
          <span>EVENT DEPLOYER</span>
        </div>
        
        <div className="flex items-center gap-3">
          {[1, 2, 3].map((num) => (
            <div key={num} className="flex items-center gap-2">
              <div className={`w-7 h-7 text-xs font-bold rounded-lg border flex items-center justify-center transition-all ${
                step === num
                  ? 'bg-brand-cyanGlow border-brand-cyan text-brand-cyan shadow-glow-cyan/5'
                  : step > num
                    ? 'bg-brand-purpleGlow border-brand-purple text-brand-purple'
                    : 'border-card-border text-brand-muted bg-black'
              }`}>
                {step > num ? <Check className="h-4 w-4" /> : num}
              </div>
              {num < 3 && <div className={`w-6 h-0.5 rounded ${step > num ? 'bg-brand-purple' : 'bg-zinc-900'}`} />}
            </div>
          ))}
        </div>
      </div>

      {/* Main Glass form plate */}
      <SpotlightCard className="border-card-border bg-zinc-950/40 backdrop-blur-md overflow-hidden relative shadow-glass">
        <div className="h-1.5 w-full bg-gradient-to-r from-brand-cyan to-brand-purple" />
        
        <form onSubmit={handleCreateEvent} className="p-6 md:p-8 space-y-6">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: BASIC INFO */}
            {step === 1 && (
              <motion.div
                key="step-1"
                variants={stepVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-5"
              >
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Info className="h-4.5 w-4.5 text-brand-cyan" />
                    Step 1: Core Space Coordinates
                  </h3>
                  <p className="text-xs text-brand-muted mt-0.5">Input the primary title and select the categoric sphere.</p>
                </div>

                <Input
                  label="Event Space Title"
                  placeholder="e.g. NextGen AI Compilers Summit"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  error={errors.title}
                  required
                />

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Spheric Vertical Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-lg border border-card-border bg-black/40 px-3 py-2 text-sm text-foreground focus:border-brand-cyan focus:ring-4 focus:ring-brand-cyanGlow transition-all duration-200 outline-none backdrop-blur-sm"
                  >
                    <option value="AI & ML">AI & ML</option>
                    <option value="Web3 & Blockchain">Web3 & Blockchain</option>
                    <option value="Systems">Systems</option>
                    <option value="Design">Design</option>
                    <option value="Security">Security</option>
                  </select>
                </div>

                {/* AI Text Generator container */}
                <div className="space-y-1.5">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                      Marketing Overview Matrix (Markdown supported)
                    </label>
                    
                    <div className="flex items-center gap-2">
                      <select
                        value={aiProvider}
                        onChange={(e) => setAiProvider(e.target.value)}
                        disabled={aiGenerating}
                        className="bg-black/80 border border-card-border/80 rounded-lg px-2 py-1 text-[10px] font-black text-brand-cyan tracking-wider outline-none cursor-pointer focus:border-brand-cyan"
                      >
                        <option value="GEMINI">GEMINI COGNITIVE</option>
                        <option value="OPENAI">OPENAI ARCHITECT</option>
                        <option value="CLAUDE">CLAUDE SYNTHESIS</option>
                      </select>

                      <button
                        type="button"
                        disabled={aiGenerating}
                        onClick={handleGenerateAiDescription}
                        className="text-xs font-bold text-brand-cyan hover:text-brand-purple flex items-center gap-1 transition-all disabled:opacity-40"
                      >
                        {aiGenerating ? (
                          <>
                            <Loader2 className="h-3 w-3 animate-spin" />
                            Synthesizing...
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5 text-brand-cyan animate-pulse" />
                            AI Synthesize Overview
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={6}
                    placeholder="Describe the developer tasks, network nodes, and certified outcomes of this event space..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className={`w-full rounded-lg border bg-black/40 px-3 py-2 text-sm text-foreground placeholder-brand-muted/70 transition-all duration-200 outline-none backdrop-blur-sm ${
                      errors.description ? 'border-rose-500/50 focus:border-rose-500' : 'border-card-border focus:border-brand-cyan'
                    }`}
                  />
                  
                  {errors.description && (
                    <p className="text-xs text-rose-500 font-medium">{errors.description}</p>
                  )}

                  {/* AI logs loading panel */}
                  {aiGenerating && aiLog && (
                    <div className="p-3 border border-brand-cyan/20 bg-brand-cyanGlow/5 rounded-lg text-[10px] font-mono text-brand-cyan animate-pulse">
                      &gt; {aiLog}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* STEP 2: DATE & LOCATION */}
            {step === 2 && (
              <motion.div
                key="step-2"
                variants={stepVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-5"
              >
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Calendar className="h-4.5 w-4.5 text-brand-cyan" />
                    Step 2: Spatiotemporal Coordinates
                  </h3>
                  <p className="text-xs text-brand-muted mt-0.5">Determine the launch timing and network coordinate parameters.</p>
                </div>

                <Input
                  label="Space Coordinate Date & Time"
                  type="datetime-local"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  error={errors.date}
                  required
                />

                <Input
                  label="Spatial Venue Coordinates"
                  placeholder="e.g. San Francisco Lab or Virtual Metropolis Deck"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  error={errors.location}
                  iconLeft={<MapPin className="h-4 w-4 text-brand-muted" />}
                  required
                />
              </motion.div>
            )}

            {/* STEP 3: PRICING, CAPACITY & BANNER UPLOAD */}
            {step === 3 && (
              <motion.div
                key="step-3"
                variants={stepVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-6"
              >
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Users className="h-4.5 w-4.5 text-brand-cyan" />
                    Step 3: Scalability & Credentials
                  </h3>
                  <p className="text-xs text-brand-muted mt-0.5">Define seat allocations, pricing tokens, and the space banner.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Maximum Registration capacity"
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    error={errors.capacity}
                    iconLeft={<Users className="h-4 w-4 text-brand-muted" />}
                    required
                  />

                  <Input
                    label="Ticket Price Token ($)"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    error={errors.price}
                    iconLeft={<DollarSign className="h-4 w-4 text-brand-muted" />}
                    required
                  />
                </div>

                {/* GLOWING DRAG AND DROP FILE UPLOADER */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-brand-muted block">
                    Event Horizon Visual Banner
                  </label>

                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 relative ${
                      isDragOver
                        ? 'border-brand-cyan bg-brand-cyanGlow/10 shadow-glow-cyan'
                        : 'border-card-border bg-black/40 hover:border-brand-purple/40'
                    }`}
                  >
                    <input
                      type="file"
                      id="file-upload"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          const reader = new FileReader();
                          reader.onload = () => setFormData({ ...formData, banner: reader.result });
                          reader.readAsDataURL(e.target.files[0]);
                        }
                      }}
                      className="hidden"
                    />

                    {formData.banner ? (
                      <div className="relative h-44 w-full rounded-lg overflow-hidden border border-card-border bg-black">
                        <img 
                          src={formData.banner} 
                          alt="Banner Preview" 
                          className="h-full w-full object-cover" 
                        />
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, banner: '' })}
                          className="absolute top-2 right-2 bg-black/70 hover:bg-black text-rose-400 border border-rose-500/20 px-2 py-1 rounded text-[10px] font-bold transition-all"
                        >
                          Erase Banner
                        </button>
                      </div>
                    ) : (
                      <label htmlFor="file-upload" className="cursor-pointer space-y-3 flex flex-col items-center justify-center py-4">
                        <div className="p-3 bg-zinc-900 border border-card-border rounded-xl text-brand-cyan">
                          <Upload className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">Drag and drop space banner here, or click to upload</p>
                          <p className="text-[10px] text-brand-muted mt-0.5">Supports high-res PNG, JPEG, SVG up to 5MB</p>
                        </div>
                      </label>
                    )}
                  </div>
                </div>

                {/* Unsplash Presets Select deck */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">
                    Synthesize Preset Banner fallback
                  </span>
                  
                  <div className="grid grid-cols-5 gap-2">
                    {Object.entries(UNSPLASH_PRESETS).map(([key, url]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handlePresetSelect(url)}
                        className={`relative aspect-square rounded-lg overflow-hidden border transition-all ${
                          formData.banner === url
                            ? 'border-brand-cyan ring-2 ring-brand-cyan/20 scale-95 shadow-glow-cyan'
                            : 'border-card-border hover:border-brand-purple/45'
                        }`}
                      >
                        <img src={url} alt={key} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 left-0 right-0 text-[8px] font-bold text-white bg-black/70 py-0.5 text-center truncate px-0.5">
                          {key}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>

          {/* Form Actions Footer block */}
          <div className="flex justify-between items-center pt-6 border-t border-card-border/40">
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={handlePrevStep}
                className="text-xs py-2 text-white flex items-center gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous Step
              </Button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <Button
                type="button"
                variant="primary"
                onClick={handleNextStep}
                className="text-xs py-2 text-white flex items-center gap-1 shadow-glow-cyan border border-brand-cyan/35"
              >
                Next Coordinates
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                className="text-xs py-2.5 text-white flex items-center gap-1 bg-brand-purpleGlow border border-brand-purple/35 hover:bg-brand-purple/30 shadow-glow-purple"
              >
                Launch Coordinate space
                <Check className="h-3.5 w-3.5 text-brand-purple" />
              </Button>
            )}
          </div>

        </form>
      </SpotlightCard>
    </PageWrapper>
  );
};
