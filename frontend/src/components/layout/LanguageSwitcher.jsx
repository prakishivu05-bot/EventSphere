import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '../../i18n';

export const LanguageSwitcher = ({ compact = false }) => {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = supportedLanguages.find((language) => language.code === i18n.language) || supportedLanguages[0];

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-sm text-gray-300 hover:text-white"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('language.label')}
      >
        <Globe className="w-3.5 h-3.5 text-[#6C47FF]" />
        {!compact && <span className="text-xs font-medium">{current.nativeName}</span>}
        {compact && <span className="text-xs">{current.code.toUpperCase()}</span>}
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-44 bg-[#111] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 animate-fade-in" role="listbox">
          {supportedLanguages.map((language) => (
            <button
              key={language.code}
              onClick={() => { i18n.changeLanguage(language.code); setOpen(false); }}
              role="option"
              aria-selected={i18n.language === language.code}
              className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                i18n.language === language.code
                  ? 'bg-[#6C47FF]/20 text-[#a78bfa]'
                  : 'hover:bg-white/5 text-gray-300 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <span>{language.nativeName}</span>
              </span>
              {i18n.language === language.code && <Check className="w-3.5 h-3.5 text-[#6C47FF]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
