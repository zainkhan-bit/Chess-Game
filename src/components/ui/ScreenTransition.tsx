import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

/** Animation module: shared enter/exit transition for every screen. */
export function ScreenTransition({ children, id }: { children: ReactNode; id: string }) {
  return (
    <motion.main
      key={id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 flex min-h-full flex-col"
    >
      {children}
    </motion.main>
  );
}
