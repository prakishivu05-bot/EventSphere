import React, { createContext, useContext, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertOctagon, Info, AlertTriangle, X } from 'lucide-react';

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, duration }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getToastStyles = (type) => {
    switch (type) {
      case 'success':
        return 'bg-emerald-950/70 border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]';
      case 'error':
        return 'bg-rose-950/70 border-rose-500/30 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.15)]';
      case 'warning':
        return 'bg-amber-950/70 border-amber-500/30 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)]';
      default:
        return 'bg-brand-cyanGlow/50 border-brand-cyan/35 text-brand-cyan shadow-[0_0_15px_rgba(6,182,212,0.15)]';
    }
  };

  const getToastIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 shrink-0" />;
      case 'error':
        return <AlertOctagon className="h-5 w-5 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 shrink-0" />;
      default:
        return <Info className="h-5 w-5 shrink-0" />;
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Floating toast stack viewport */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 450, damping: 28 }}
              className={`pointer-events-auto border rounded-xl p-4 flex gap-3 items-start justify-between backdrop-blur-md relative overflow-hidden ${getToastStyles(toast.type)}`}
            >
              {/* Timing animation line */}
              <motion.div 
                initial={{ width: '100%' }}
                animate={{ width: 0 }}
                transition={{ duration: toast.duration / 1000, ease: 'linear' }}
                className={`absolute bottom-0 left-0 h-0.5 ${
                  toast.type === 'success' ? 'bg-emerald-400' :
                  toast.type === 'error' ? 'bg-rose-400' :
                  toast.type === 'warning' ? 'bg-amber-400' :
                  'bg-brand-cyan'
                }`}
              />

              <div className="flex gap-3">
                <div className="mt-0.5">
                  {getToastIcon(toast.type)}
                </div>
                <div className="text-xs font-bold leading-normal">{toast.message}</div>
              </div>

              <button
                onClick={() => dismissToast(toast.id)}
                className="text-brand-muted hover:text-white p-0.5 rounded transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
