'use client';

import { motion } from 'framer-motion';

export const REDIRECT_DELAY_MS = 5000;

export default function RedirectProgressBar() {
  return (
    <div className="w-full h-1 bg-gray-200 rounded overflow-hidden mt-4">
      <motion.div
        className="h-full bg-gold"
        initial={{ width: '0%' }}
        animate={{ width: '100%' }}
        transition={{ duration: REDIRECT_DELAY_MS / 1000, ease: 'linear' }}
      />
    </div>
  );
}
