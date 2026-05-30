import React, { useState, useRef } from 'react';
import { Award, Download, Palette, Eye, ArrowLeft, Type, Image, Sparkles, Layout, Check } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/useAuthStore';

const CERTIFICATE_TEMPLATES = [
  {
    id: 'elegant',
    name: 'Elegant Dark',
    bg: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
    borderColor: '#6C47FF',
    titleColor: '#ffffff',
    accentColor: '#6C47FF',
    bodyColor: '#a1a1aa',
    fontFamily: "'Georgia', serif",
  },
  {
    id: 'modern',
    name: 'Modern Gradient',
    bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderColor: '#ffffff40',
    titleColor: '#ffffff',
    accentColor: '#fbbf24',
    bodyColor: '#e5e7eb',
    fontFamily: "'Inter', sans-serif",
  },
  {
    id: 'classic',
    name: 'Classic White',
    bg: 'linear-gradient(135deg, #fefefe 0%, #f0f0f0 100%)',
    borderColor: '#d4af37',
    titleColor: '#1a1a1a',
    accentColor: '#d4af37',
    bodyColor: '#4a4a4a',
    fontFamily: "'Times New Roman', serif",
  },
  {
    id: 'tech',
    name: 'Cyberpunk',
    bg: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
    borderColor: '#00C896',
    titleColor: '#00C896',
    accentColor: '#00C896',
    bodyColor: '#94a3b8',
    fontFamily: "'Courier New', monospace",
  },
];

const CertificatePreview = ({ template, recipientName, eventTitle, date, certId }) => (
  <div
    className="relative w-full aspect-[1.414/1] rounded-xl overflow-hidden shadow-2xl"
    style={{
      background: template.bg,
      border: `3px solid ${template.borderColor}`,
      fontFamily: template.fontFamily,
    }}
  >
    {/* Decorative corners */}
    <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2" style={{ borderColor: template.accentColor }} />
    <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2" style={{ borderColor: template.accentColor }} />
    <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2" style={{ borderColor: template.accentColor }} />
    <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2" style={{ borderColor: template.accentColor }} />

    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      {/* Logo */}
      <div className="mb-2">
        <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#6C47FF] to-[#00C896]">EventSphere</span>
      </div>

      {/* Title */}
      <h1 className="text-2xl md:text-3xl font-bold tracking-wider uppercase mb-1" style={{ color: template.titleColor }}>
        Certificate of Attendance
      </h1>
      <div className="w-24 h-0.5 rounded-full mb-4" style={{ backgroundColor: template.accentColor }} />

      {/* Body */}
      <p className="text-sm mb-1" style={{ color: template.bodyColor }}>This certifies that</p>
      <p className="text-xl md:text-2xl font-bold mb-2" style={{ color: template.accentColor }}>
        {recipientName || 'Your Name Here'}
      </p>
      <p className="text-sm mb-1" style={{ color: template.bodyColor }}>has successfully attended</p>
      <p className="text-lg font-bold mb-3" style={{ color: template.titleColor }}>
        {eventTitle || 'Event Title'}
      </p>
      <p className="text-xs" style={{ color: template.bodyColor }}>
        Date: {date || '2026-06-15'} • Certificate ID: {certId || 'EVS-2026-001'}
      </p>

      {/* Signature area */}
      <div className="flex items-end gap-12 mt-6">
        <div className="text-center">
          <div className="w-28 border-b mb-1" style={{ borderColor: template.bodyColor + '60' }} />
          <p className="text-[10px]" style={{ color: template.bodyColor }}>Event Organizer</p>
        </div>
        <div className="text-center">
          <div className="w-28 border-b mb-1" style={{ borderColor: template.bodyColor + '60' }} />
          <p className="text-[10px]" style={{ color: template.bodyColor }}>Platform Director</p>
        </div>
      </div>

      {/* Verification QR placeholder */}
      <div className="absolute bottom-5 right-6 w-10 h-10 border border-dashed rounded flex items-center justify-center text-[8px]" style={{ borderColor: template.bodyColor + '40', color: template.bodyColor }}>
        QR
      </div>
    </div>
  </div>
);

export const CertificatePage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [selectedTemplate, setSelectedTemplate] = useState(CERTIFICATE_TEMPLATES[0]);
  const [recipientName, setRecipientName] = useState(user?.name || 'John Doe');
  const [eventTitle, setEventTitle] = useState('TechNova Summit 2026');
  const [eventDate, setEventDate] = useState('2026-06-15');
  const [customAccent, setCustomAccent] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [generated, setGenerated] = useState([]);
  const previewRef = useRef(null);

  const certId = `EVS-2026-${String(generated.length + 1).padStart(3, '0')}`;

  const activeTemplate = customAccent
    ? { ...selectedTemplate, accentColor: customAccent }
    : selectedTemplate;

  const handleGenerate = () => {
    const newCert = {
      id: certId,
      recipientName,
      eventTitle,
      eventDate,
      template: activeTemplate.id,
      generatedAt: new Date().toISOString(),
    };
    setGenerated(prev => [newCert, ...prev]);
  };

  const handleDownloadSVG = () => {
    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="566" viewBox="0 0 800 566">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0a0a0a"/><stop offset="100%" stop-color="#1a1a2e"/></linearGradient></defs>
  <rect width="800" height="566" fill="url(#bg)" rx="12"/>
  <rect x="8" y="8" width="784" height="550" fill="none" stroke="${activeTemplate.borderColor}" stroke-width="2" rx="8"/>
  <text x="400" y="100" text-anchor="middle" font-size="16" fill="${activeTemplate.accentColor}" font-family="sans-serif">EventSphere</text>
  <text x="400" y="160" text-anchor="middle" font-size="28" fill="${activeTemplate.titleColor}" font-family="serif" font-weight="bold">CERTIFICATE OF ATTENDANCE</text>
  <line x1="340" y1="175" x2="460" y2="175" stroke="${activeTemplate.accentColor}" stroke-width="2"/>
  <text x="400" y="220" text-anchor="middle" font-size="14" fill="${activeTemplate.bodyColor}">This certifies that</text>
  <text x="400" y="265" text-anchor="middle" font-size="26" fill="${activeTemplate.accentColor}" font-weight="bold">${recipientName}</text>
  <text x="400" y="300" text-anchor="middle" font-size="14" fill="${activeTemplate.bodyColor}">has successfully attended</text>
  <text x="400" y="340" text-anchor="middle" font-size="20" fill="${activeTemplate.titleColor}" font-weight="bold">${eventTitle}</text>
  <text x="400" y="380" text-anchor="middle" font-size="12" fill="${activeTemplate.bodyColor}">Date: ${eventDate} • Certificate ID: ${certId}</text>
  <line x1="200" y1="460" x2="340" y2="460" stroke="${activeTemplate.bodyColor}40" stroke-width="1"/>
  <text x="270" y="478" text-anchor="middle" font-size="10" fill="${activeTemplate.bodyColor}">Event Organizer</text>
  <line x1="460" y1="460" x2="600" y2="460" stroke="${activeTemplate.bodyColor}40" stroke-width="1"/>
  <text x="530" y="478" text-anchor="middle" font-size="10" fill="${activeTemplate.bodyColor}">Platform Director</text>
</svg>`;
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `certificate_${recipientName.replace(/\s+/g, '_')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
                <Award className="w-5 h-5 text-[#FFD700]" /> Certificate Generator
              </h1>
              <p className="text-xs text-gray-500">Create and customize event certificates</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Controls */}
          <div className="lg:col-span-2 space-y-6">
            {/* Template Selector */}
            <Card className="p-5 bg-white/5 border-white/10 space-y-4">
              <h3 className="font-bold text-sm flex items-center gap-2"><Layout className="w-4 h-4 text-[#6C47FF]" /> Template</h3>
              <div className="grid grid-cols-2 gap-2">
                {CERTIFICATE_TEMPLATES.map(tmpl => (
                  <button
                    key={tmpl.id}
                    onClick={() => setSelectedTemplate(tmpl)}
                    className={`p-3 rounded-xl text-left transition-all border ${
                      selectedTemplate.id === tmpl.id
                        ? 'border-[#6C47FF]/50 bg-[#6C47FF]/10'
                        : 'border-white/5 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="w-full h-6 rounded-md mb-2" style={{ background: tmpl.bg }} />
                    <p className="text-[10px] font-bold">{tmpl.name}</p>
                  </button>
                ))}
              </div>
            </Card>

            {/* Form Fields */}
            <Card className="p-5 bg-white/5 border-white/10 space-y-4">
              <h3 className="font-bold text-sm flex items-center gap-2"><Type className="w-4 h-4 text-[#00C896]" /> Details</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] text-gray-500 uppercase tracking-wider font-bold block mb-1">Recipient Name</label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-[#6C47FF]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-500 uppercase tracking-wider font-bold block mb-1">Event Title</label>
                  <input
                    type="text"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-[#6C47FF]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-500 uppercase tracking-wider font-bold block mb-1">Event Date</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-[#6C47FF]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-500 uppercase tracking-wider font-bold block mb-1">Custom Accent Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={customAccent || activeTemplate.accentColor}
                      onChange={(e) => setCustomAccent(e.target.value)}
                      className="w-10 h-10 rounded border border-white/10 cursor-pointer bg-transparent"
                    />
                    <input
                      type="text"
                      value={customAccent}
                      onChange={(e) => setCustomAccent(e.target.value)}
                      placeholder="#6C47FF"
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-[#6C47FF] font-mono"
                    />
                    {customAccent && (
                      <button onClick={() => setCustomAccent('')} className="text-xs text-gray-500 hover:text-white px-2">Reset</button>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* Actions */}
            <div className="flex gap-3">
              <Button onClick={handleGenerate} className="flex-1 bg-[#6C47FF] hover:bg-[#5835e5] flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" /> Generate
              </Button>
              <Button onClick={handleDownloadSVG} variant="outline" className="border-white/20 hover:bg-white/10 flex items-center gap-2">
                <Download className="w-4 h-4" /> SVG
              </Button>
            </div>

            {/* Generated History */}
            {generated.length > 0 && (
              <Card className="p-5 bg-white/5 border-white/10">
                <h3 className="font-bold text-sm mb-3">Generated Certificates ({generated.length})</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {generated.map((cert) => (
                    <div key={cert.id} className="flex items-center gap-3 p-2 bg-white/5 rounded-lg">
                      <Award className="w-4 h-4 text-[#FFD700] flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{cert.recipientName}</p>
                        <p className="text-[10px] text-gray-500">{cert.id} • {cert.eventTitle}</p>
                      </div>
                      <Check className="w-3.5 h-3.5 text-[#00C896]" />
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Preview */}
          <div className="lg:col-span-3">
            <div className="sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Eye className="w-4 h-4 text-gray-400" /> Live Preview
                </h3>
                <span className="text-[10px] text-gray-500 font-mono">{certId}</span>
              </div>
              <motion.div
                ref={previewRef}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <CertificatePreview
                  template={activeTemplate}
                  recipientName={recipientName}
                  eventTitle={eventTitle}
                  date={eventDate}
                  certId={certId}
                />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
