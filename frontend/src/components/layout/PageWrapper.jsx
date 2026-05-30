import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

export const PageWrapper = ({ children, className }) => {
  return (
    <motion.main
      id="main-content"
      tabIndex={-1}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn(
        'flex-1 overflow-y-auto px-4 py-8 md:px-8 max-w-7xl w-full mx-auto',
        className
      )}
    >
      {children}
    </motion.main>
  );
};
