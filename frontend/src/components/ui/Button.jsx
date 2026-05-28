import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';
import { Spinner } from './Spinner';

export const Button = React.forwardRef(({
  className,
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  type = 'button',
  iconLeft,
  iconRight,
  ...props
}, ref) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black disabled:opacity-50 disabled:pointer-events-none';
  
  const variants = {
    primary: 'bg-gradient-to-r from-brand-cyan to-brand-purple text-white hover:opacity-90 shadow-glow-cyan/15 focus:ring-brand-cyan',
    secondary: 'glass-panel text-white hover:bg-white/10 hover:border-white/20 focus:ring-zinc-500',
    outline: 'border border-card-border bg-transparent text-foreground hover:bg-zinc-900/60 hover:text-white focus:ring-zinc-700',
    ghost: 'bg-transparent text-foreground hover:bg-zinc-900 hover:text-white focus:ring-zinc-800',
    danger: 'bg-gradient-to-r from-rose-500 to-red-600 text-white hover:opacity-90 focus:ring-red-500',
    glowCyan: 'border border-brand-cyan bg-brand-cyanGlow text-brand-cyan shadow-glow-cyan hover:bg-brand-cyan/20 focus:ring-brand-cyan',
    glowPurple: 'border border-brand-purple bg-brand-purpleGlow text-brand-purple shadow-glow-purple hover:bg-brand-purple/20 focus:ring-brand-purple',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={disabled || isLoading ? {} : { scale: 0.98 }}
      disabled={disabled || isLoading}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {isLoading && (
        <span className="mr-2">
          <Spinner size="sm" color="current" />
        </span>
      )}
      {!isLoading && iconLeft && <span className="mr-2 inline-flex">{iconLeft}</span>}
      {children}
      {!isLoading && iconRight && <span className="ml-2 inline-flex">{iconRight}</span>}
    </motion.button>
  );
});

Button.displayName = 'Button';
