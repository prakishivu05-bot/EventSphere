import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

export const Card = React.forwardRef(({
  className,
  children,
  interactive = false,
  glowOnHover = false,
  ...props
}, ref) => {
  const Component = interactive ? motion.div : 'div';
  
  const hoverProps = interactive ? {
    whileHover: { y: -4 },
    transition: { duration: 0.2, ease: 'easeOut' }
  } : {};

  return (
    <Component
      ref={ref}
      className={cn(
        'rounded-xl border border-card-border bg-card/60 backdrop-blur-md shadow-glass text-card-foreground',
        interactive && 'hover:bg-card-hover/80 hover:border-brand-muted/20 cursor-pointer',
        glowOnHover && 'hover:shadow-glow-purple/5 transition-all duration-300',
        className
      )}
      {...hoverProps}
      {...props}
    >
      {children}
    </Component>
  );
});

Card.displayName = 'Card';

export const CardHeader = ({ className, ...props }) => (
  <div className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />
);
CardHeader.displayName = 'CardHeader';

export const CardTitle = ({ className, ...props }) => (
  <h3 className={cn('text-lg font-semibold leading-none tracking-tight text-white', className)} {...props} />
);
CardTitle.displayName = 'CardTitle';

export const CardDescription = ({ className, ...props }) => (
  <p className={cn('text-sm text-brand-muted', className)} {...props} />
);
CardDescription.displayName = 'CardDescription';

export const CardContent = ({ className, ...props }) => (
  <div className={cn('p-6 pt-0', className)} {...props} />
);
CardContent.displayName = 'CardContent';

export const CardFooter = ({ className, ...props }) => (
  <div className={cn('flex items-center p-6 pt-0 border-t border-card-border/40 mt-4', className)} {...props} />
);
CardFooter.displayName = 'CardFooter';
