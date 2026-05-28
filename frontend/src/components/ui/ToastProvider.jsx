import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotificationStore } from '../../stores/useNotificationStore';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

const typeConfig = {
  success: {
    icon: CheckCircle2,
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/25',
    iconColor: 'text-emerald-400',
    progressColor: 'bg-emerald-400',
  },
  error: {
    icon: XCircle,
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/25',
    iconColor: 'text-rose-400',
    progressColor: 'bg-rose-400',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/25',
    iconColor: 'text-amber-400',
    progressColor: 'bg-amber-400',
  },
  info: {
    icon: Info,
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/25',
    iconColor: 'text-cyan-400',
    progressColor: 'bg-cyan-400',
  },
};

const Toast = ({ notification, onDismiss }) => {
  const config = typeConfig[notification.type] || typeConfig.info;
  const Icon = config.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 80, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 80, scale: 0.95 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className={`relative w-80 overflow-hidden rounded-xl border ${config.border} ${config.bg} backdrop-blur-xl shadow-lg shadow-black/20`}
    >
      <div className="flex items-start gap-3 p-4">
        <div className={`mt-0.5 shrink-0 ${config.iconColor}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white leading-snug">
            {notification.title}
          </p>
          {notification.message && (
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              {notification.message}
            </p>
          )}
        </div>
        <button
          onClick={() => onDismiss(notification.id)}
          className="shrink-0 p-1 rounded-lg text-zinc-500 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Auto-dismiss progress bar */}
      <motion.div
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: 4, ease: 'linear' }}
        className={`h-0.5 ${config.progressColor} origin-left`}
      />
    </motion.div>
  );
};

export const ToastProvider = () => {
  const { notifications, removeNotification } = useNotificationStore();

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {notifications.map((notif) => (
          <div key={notif.id} className="pointer-events-auto">
            <Toast notification={notif} onDismiss={removeNotification} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};
