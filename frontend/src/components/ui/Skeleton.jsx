import React from 'react';
import { cn } from '../../utils/cn';

export const Skeleton = ({ className, ...props }) => {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-zinc-800/40 border border-zinc-800/20',
        className
      )}
      {...props}
    />
  );
};
