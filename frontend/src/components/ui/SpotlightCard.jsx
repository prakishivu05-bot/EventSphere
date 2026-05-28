import React, { useRef } from 'react';
import { cn } from '../../utils/cn';

export const SpotlightCard = ({
  children,
  className,
  glowColor = 'rgba(139, 92, 246, 0.15)', // Default purple glow
  borderColor = 'rgba(139, 92, 246, 0.3)',
  ...props
}) => {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={cn(
        'relative overflow-hidden rounded-xl border border-card-border bg-card/40 backdrop-blur-sm p-6 group transition-all duration-300',
        className
      )}
      {...props}
    >
      {/* Background spotlight overlay */}
      <div
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(400px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), ${glowColor}, transparent 80%)`,
        }}
      />

      {/* Border spotlight overlay */}
      <div
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
        style={{
          background: `radial-gradient(120px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), ${borderColor}, transparent 80%)`,
          padding: '1px',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />

      <div className="relative z-20 h-full flex flex-col">{children}</div>
    </div>
  );
};
