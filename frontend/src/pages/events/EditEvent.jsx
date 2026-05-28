import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { useEventStore } from '../../stores/useEventStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { SpotlightCard } from '../../components/ui/SpotlightCard';
import { z } from 'zod';
import { 
  ArrowLeft, 
  Check, 
  Upload, 
  Info, 
  Calendar, 
  DollarSign, 
  Users, 
  MapPin,
  Cpu,
  Image as ImageIcon
} from 'lucide-react';

// Zod Validation Schema matching CreateEvent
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

export const EditEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, updateEvent } = useEventStore();
  
  // Find current event details
  const event = events.find((evt) => evt.id === id);

  // Redirect if event not found
  useEffect(() => {
    if (!event) {
      navigate('/events');
    }
  }, [event, navigate]);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    category: 'AI & ML',
    description: '',
    date: '',
    location: '',
    capacity: '',
    price: '',
    banner: ''
  });

  // Pre-fill form on mount
  useEffect(() => {
    if (event) {
      // Format date for datetime-local input (YYYY-MM-DDThh:mm)
      let formattedDate = '';
      try {
        const dateObj = new Date(event.date);
        formattedDate = dateObj.toISOString().slice(0, 16);
      } catch (err) {
        formattedDate = event.date.slice(0, 16);
      }

      setFormData({
        title: event.title || '',
        category: event.category || 'AI & ML',
        description: event.description || '',
        date: formattedDate,
        location: event.location || '',
        capacity: event.capacity?.toString() || '100',
        price: event.price?.toString() || '0',
        banner: event.banner || ''
      });
    }
  }, [event]);

  // UI States
  const [errors, setErrors] = useState({});
  const [isDragOver, setIsDragOver] = useState(false);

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

  const handleUpdateEvent = (e) => {
    e.preventDefault();
    
    try {
      // Validate schema
      eventSchema.parse({
        title: formData.title,
        category: formData.category,
        description: formData.description,
        date: formData.date,
        location: formData.location,
        capacity: formData.capacity,
        price: formData.price
      });

      // Update store
      const finalBanner = formData.banner || UNSPLASH_PRESETS[formData.category];
      
      const updatedFields = {
        title: formData.title,
        category: formData.category,
        description: formData.description,
        date: formData.date,
        location: formData.location,
        capacity: parseInt(formData.capacity),
        price: parseFloat(formData.price),
        banner: finalBanner
      };

      updateEvent(event.id, updatedFields);
      setErrors({});
      navigate(`/events/${event.id}`);
    } catch (err) {
      if (err instanceof z.ZodError) {
        const stepErrors = {};
        err.errors.forEach((zodErr) => {
          stepErrors[zodErr.path[0]] = zodErr.message;
        });
        setErrors(stepErrors);
      }
    }
  };

  if (!event) return null;

  return (
    <PageWrapper className="max-w-3xl mx-auto space-y-6 pb-16 animate-fade-in">
      {/* Back button */}
      <button 
        onClick={() => navigate(`/events/${event.id}`)}
        className="inline-flex items-center gap-2 text-xs font-bold text-brand-muted hover:text-brand-cyan transition-all"
      >
        <ArrowLeft className="h-4 w-4" />
        ABORT MODIFICATION MATRIX
      </button>

      {/* Futuristic status bar */}
      <div className="bg-zinc-950/40 border border-card-border p-4 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-brand-muted font-bold">
          <Cpu className="h-4 w-4 text-brand-purple" />
          <span>SPACE MODIFIER MODULE</span>
        </div>
        <div className="text-[10px] font-mono text-brand-cyan font-bold uppercase tracking-wider">
          ACTIVE DEPLOY: {event.id}
        </div>
      </div>

      {/* Edit Form Glass container */}
      <SpotlightCard className="border-card-border bg-zinc-950/40 backdrop-blur-md overflow-hidden relative shadow-glass animate-fade-in">
        <div className="h-1.5 w-full bg-gradient-to-r from-brand-purple to-brand-cyan" />
        
        <form onSubmit={handleUpdateEvent} className="p-6 md:p-8 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Info className="h-4.5 w-4.5 text-brand-purple" />
              Adjust Coordinates Matrix
            </h3>
            <p className="text-xs text-brand-muted mt-0.5">Modify the metadata, timing bounds, capacity levels, and banner visuals.</p>
          </div>

          <div className="space-y-4">
            <Input
              label="Event Space Title"
              placeholder="e.g. NextGen AI Summit"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              error={errors.title}
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Spheric Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-lg border border-card-border bg-black/40 px-3 py-2 text-sm text-foreground focus:border-brand-purple focus:ring-4 focus:ring-brand-purpleGlow transition-all duration-200 outline-none backdrop-blur-sm"
                >
                  <option value="AI & ML">AI & ML</option>
                  <option value="Web3 & Blockchain">Web3 & Blockchain</option>
                  <option value="Systems">Systems</option>
                  <option value="Design">Design</option>
                  <option value="Security">Security</option>
                </select>
              </div>

              <Input
                label="Space Coordinate Timing"
                type="datetime-local"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                error={errors.date}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                Marketing Overview Matrix (Markdown supported)
              </label>
              <textarea
                rows={6}
                placeholder="Describe the tasks and certified outcomes of this event space..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={`w-full rounded-lg border bg-black/40 px-3 py-2 text-sm text-foreground placeholder-brand-muted/70 transition-all duration-200 outline-none backdrop-blur-sm ${
                  errors.description ? 'border-rose-500/50 focus:border-rose-500' : 'border-card-border focus:border-brand-purple'
                }`}
              />
              {errors.description && (
                <p className="text-xs text-rose-500 font-medium">{errors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Registration Capacity"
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

            <Input
              label="Venue Spatial Coordinates"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              error={errors.location}
              iconLeft={<MapPin className="h-4 w-4 text-brand-muted" />}
              required
            />

            {/* DRAG & DROP BANNER UPLOADER */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-brand-muted block">
                Visual Banner Image
              </label>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 relative ${
                  isDragOver
                    ? 'border-brand-purple bg-brand-purpleGlow/10 shadow-glow-purple'
                    : 'border-card-border bg-black/40 hover:border-brand-purple/40'
                }`}
              >
                <input
                  type="file"
                  id="edit-file-upload"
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
                  <div className="relative h-40 w-full rounded-lg overflow-hidden border border-card-border bg-black">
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
                  <label htmlFor="edit-file-upload" className="cursor-pointer space-y-3 flex flex-col items-center justify-center py-4">
                    <div className="p-3 bg-zinc-900 border border-card-border rounded-xl text-brand-purple">
                      <Upload className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Drag and drop space banner here, or click to upload</p>
                      <p className="text-[10px] text-brand-muted mt-0.5">PNG, JPEG, SVG up to 5MB</p>
                    </div>
                  </label>
                )}
              </div>
            </div>

            {/* Presets Grid */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">
                Select Preset fallback
              </span>
              
              <div className="grid grid-cols-5 gap-2">
                {Object.entries(UNSPLASH_PRESETS).map(([key, url]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handlePresetSelect(url)}
                    className={`relative aspect-square rounded-lg overflow-hidden border transition-all ${
                      formData.banner === url
                        ? 'border-brand-purple ring-2 ring-brand-purple/20 scale-95 shadow-glow-purple'
                        : 'border-card-border hover:border-brand-cyan/45'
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

          </div>

          {/* Form Actions */}
          <div className="flex justify-between items-center pt-6 border-t border-card-border/40">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(`/events/${event.id}`)}
              className="text-xs py-2 text-white"
            >
              Abort Actions
            </Button>

            <Button
              type="submit"
              variant="primary"
              className="text-xs py-2.5 text-white flex items-center gap-1 shadow-glow-purple border border-brand-purple/35 text-white bg-brand-purpleGlow"
            >
              Save Modified Space
              <Check className="h-3.5 w-3.5 text-brand-cyan" />
            </Button>
          </div>

        </form>
      </SpotlightCard>
    </PageWrapper>
  );
};
