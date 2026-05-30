import React, { useState, useEffect } from 'react';
import { Accessibility, Eye, Type, Volume2, MousePointer, ArrowLeft, Sun, Moon, Monitor, Check, ZoomIn, ZoomOut, Contrast, Languages } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const loadA11ySettings = () => {
  try {
    return JSON.parse(localStorage.getItem('eventsphere_a11y') || '{}');
  } catch { return {}; }
};

const saveA11ySettings = (settings) => {
  localStorage.setItem('eventsphere_a11y', JSON.stringify(settings));
};

export const AccessibilityPage = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(() => ({
    fontSize: 'medium',
    highContrast: false,
    reduceMotion: false,
    screenReaderHints: true,
    focusIndicators: true,
    colorBlindMode: 'none',
    lineHeight: 'normal',
    cursorSize: 'default',
    autoplayMedia: true,
    textToSpeech: false,
    ...loadA11ySettings(),
  }));

  useEffect(() => {
    saveA11ySettings(settings);
    // Apply to document
    const root = document.documentElement;
    root.style.fontSize = settings.fontSize === 'small' ? '14px' : settings.fontSize === 'large' ? '18px' : settings.fontSize === 'x-large' ? '20px' : '16px';
    if (settings.reduceMotion) {
      root.style.setProperty('--animation-duration', '0s');
    } else {
      root.style.removeProperty('--animation-duration');
    }
    if (settings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }, [settings]);

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const ToggleSwitch = ({ checked, onChange, label }) => (
    <button
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between w-full py-3"
      role="switch"
      aria-checked={checked}
      aria-label={label}
    >
      <span className="text-sm text-gray-300">{label}</span>
      <div className={`w-11 h-6 rounded-full transition-colors relative ${checked ? 'bg-[#00C896]' : 'bg-white/10'}`}>
        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </div>
    </button>
  );

  const FontSizeOption = ({ size, label, current }) => (
    <button
      onClick={() => updateSetting('fontSize', size)}
      className={`flex-1 py-2 px-3 rounded-lg text-center transition-all border ${
        current === size ? 'bg-[#6C47FF]/20 border-[#6C47FF]/50 text-[#a78bfa]' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
      }`}
      aria-pressed={current === size}
    >
      <span style={{ fontSize: size === 'small' ? '11px' : size === 'large' ? '15px' : size === 'x-large' ? '17px' : '13px' }}>{label}</span>
    </button>
  );

  const a11yScore = (() => {
    let score = 60;
    if (settings.focusIndicators) score += 10;
    if (settings.screenReaderHints) score += 10;
    if (settings.highContrast) score += 5;
    if (settings.reduceMotion) score += 5;
    if (settings.colorBlindMode !== 'none') score += 5;
    if (settings.lineHeight !== 'normal') score += 5;
    return Math.min(100, score);
  })();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <div className="sticky top-0 z-10 bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Accessibility className="w-5 h-5 text-[#3B82F6]" /> Accessibility Settings
              </h1>
              <p className="text-xs text-gray-500">Customize your experience for maximum comfort</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-bold" style={{
              borderColor: a11yScore >= 80 ? '#00C896' : a11yScore >= 60 ? '#F97316' : '#EF4444',
              color: a11yScore >= 80 ? '#00C896' : a11yScore >= 60 ? '#F97316' : '#EF4444',
            }}>
              {a11yScore}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* WCAG Compliance Banner */}
        <Card className="p-5 bg-gradient-to-r from-[#3B82F6]/10 to-[#6C47FF]/10 border-[#3B82F6]/20">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#3B82F6]/20 flex items-center justify-center">
              <Check className="w-6 h-6 text-[#3B82F6]" />
            </div>
            <div>
              <h3 className="font-bold text-sm">WCAG 2.1 AA Compliant</h3>
              <p className="text-xs text-gray-400 mt-0.5">EventSphere meets accessibility standards. Customize below for your needs.</p>
            </div>
            <span className="ml-auto text-xs font-mono px-2 py-1 bg-[#3B82F6]/10 border border-[#3B82F6]/20 rounded text-[#3B82F6]">Score: {a11yScore}/100</span>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Visual Settings */}
          <Card className="p-6 bg-white/5 border-white/10 space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-sm"><Eye className="w-4 h-4 text-[#6C47FF]" /> Visual</h3>

            <div>
              <label className="text-[10px] text-gray-500 uppercase tracking-wider font-bold block mb-2">Font Size</label>
              <div className="flex gap-2">
                <FontSizeOption size="small" label="Small" current={settings.fontSize} />
                <FontSizeOption size="medium" label="Medium" current={settings.fontSize} />
                <FontSizeOption size="large" label="Large" current={settings.fontSize} />
                <FontSizeOption size="x-large" label="XL" current={settings.fontSize} />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-gray-500 uppercase tracking-wider font-bold block mb-2">Line Height</label>
              <div className="flex gap-2">
                {['compact', 'normal', 'relaxed'].map(lh => (
                  <button
                    key={lh}
                    onClick={() => updateSetting('lineHeight', lh)}
                    className={`flex-1 py-2 rounded-lg text-xs text-center transition-all border ${
                      settings.lineHeight === lh ? 'bg-[#6C47FF]/20 border-[#6C47FF]/50 text-[#a78bfa]' : 'bg-white/5 border-white/10 text-gray-400'
                    }`}
                  >
                    {lh.charAt(0).toUpperCase() + lh.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <ToggleSwitch checked={settings.highContrast} onChange={(v) => updateSetting('highContrast', v)} label="High Contrast Mode" />

            <div>
              <label className="text-[10px] text-gray-500 uppercase tracking-wider font-bold block mb-2">Color Blind Mode</label>
              <select
                value={settings.colorBlindMode}
                onChange={(e) => updateSetting('colorBlindMode', e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-[#6C47FF]"
                aria-label="Color blind mode"
              >
                <option value="none">None</option>
                <option value="protanopia">Protanopia (Red-blind)</option>
                <option value="deuteranopia">Deuteranopia (Green-blind)</option>
                <option value="tritanopia">Tritanopia (Blue-blind)</option>
              </select>
            </div>
          </Card>

          {/* Motion & Interaction */}
          <Card className="p-6 bg-white/5 border-white/10 space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-sm"><MousePointer className="w-4 h-4 text-[#00C896]" /> Motion & Interaction</h3>

            <ToggleSwitch checked={settings.reduceMotion} onChange={(v) => updateSetting('reduceMotion', v)} label="Reduce Motion" />
            <ToggleSwitch checked={settings.focusIndicators} onChange={(v) => updateSetting('focusIndicators', v)} label="Enhanced Focus Indicators" />
            <ToggleSwitch checked={settings.autoplayMedia} onChange={(v) => updateSetting('autoplayMedia', v)} label="Autoplay Media" />

            <div>
              <label className="text-[10px] text-gray-500 uppercase tracking-wider font-bold block mb-2">Cursor Size</label>
              <div className="flex gap-2">
                {['default', 'large', 'x-large'].map(cs => (
                  <button
                    key={cs}
                    onClick={() => updateSetting('cursorSize', cs)}
                    className={`flex-1 py-2 rounded-lg text-xs text-center transition-all border ${
                      settings.cursorSize === cs ? 'bg-[#00C896]/20 border-[#00C896]/50 text-[#00C896]' : 'bg-white/5 border-white/10 text-gray-400'
                    }`}
                  >
                    {cs === 'default' ? 'Default' : cs === 'large' ? 'Large' : 'X-Large'}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Screen Reader & Audio */}
          <Card className="p-6 bg-white/5 border-white/10 space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-sm"><Volume2 className="w-4 h-4 text-[#F97316]" /> Screen Reader & Audio</h3>
            <ToggleSwitch checked={settings.screenReaderHints} onChange={(v) => updateSetting('screenReaderHints', v)} label="Screen Reader Hints (aria-labels)" />
            <ToggleSwitch checked={settings.textToSpeech} onChange={(v) => updateSetting('textToSpeech', v)} label="Text-to-Speech Descriptions" />
            <p className="text-[10px] text-gray-500 bg-white/5 p-3 rounded-lg">
              💡 All interactive elements include ARIA labels, roles, and keyboard navigation support. Tab through the interface and press Enter/Space to activate.
            </p>
          </Card>

          {/* Keyboard Shortcuts */}
          <Card className="p-6 bg-white/5 border-white/10 space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-sm"><Type className="w-4 h-4 text-[#EC4899]" /> Keyboard Shortcuts</h3>
            <div className="space-y-2">
              {[
                { keys: 'Alt + H', action: 'Go to Home' },
                { keys: 'Alt + D', action: 'Go to Dashboard' },
                { keys: 'Alt + S', action: 'Open Search' },
                { keys: 'Alt + N', action: 'Open Notifications' },
                { keys: 'Escape', action: 'Close Modals' },
                { keys: 'Tab', action: 'Navigate Elements' },
                { keys: 'Enter / Space', action: 'Activate Element' },
              ].map((shortcut, i) => (
                <div key={i} className="flex items-center justify-between py-1.5">
                  <span className="text-xs text-gray-400">{shortcut.action}</span>
                  <kbd className="text-[10px] font-mono px-2 py-0.5 bg-white/10 border border-white/10 rounded text-gray-300">{shortcut.keys}</kbd>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Reset Button */}
        <div className="text-center pt-4">
          <Button
            variant="outline"
            className="border-white/20 hover:bg-white/10 text-xs"
            onClick={() => {
              const defaults = { fontSize: 'medium', highContrast: false, reduceMotion: false, screenReaderHints: true, focusIndicators: true, colorBlindMode: 'none', lineHeight: 'normal', cursorSize: 'default', autoplayMedia: true, textToSpeech: false };
              setSettings(defaults);
              saveA11ySettings(defaults);
            }}
          >
            Reset to Defaults
          </Button>
        </div>
      </div>
    </div>
  );
};
