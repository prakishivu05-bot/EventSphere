import React from 'react';
import { cn } from '../../utils/cn';

export const Input = React.forwardRef(({
  className,
  type = 'text',
  label,
  error,
  iconLeft,
  iconRight,
  ...props
}, ref) => {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {iconLeft && (
          <div className="absolute left-3 text-brand-muted pointer-events-none">
            {iconLeft}
          </div>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            'w-full rounded-lg border border-card-border bg-black/40 px-3 py-2 text-sm text-foreground placeholder-brand-muted/70 transition-all duration-200 outline-none backdrop-blur-sm',
            'focus:border-brand-cyan focus:ring-4 focus:ring-brand-cyanGlow',
            'disabled:cursor-not-allowed disabled:opacity-55',
            error && 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/10',
            iconLeft && 'pl-10',
            iconRight && 'pr-10',
            className
          )}
          {...props}
        />
        {iconRight && (
          <div className="absolute right-3 text-brand-muted cursor-pointer select-none">
            {iconRight}
          </div>
        )}
      </div>
      {error && (
        <p className="text-xs text-rose-500 font-medium">
          {error}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
