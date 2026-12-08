import { motion } from 'framer-motion';

export type BadgeTone = 'turn' | 'check' | 'win' | 'info' | 'draw';

const TONES: Record<BadgeTone, string> = {
  turn: 'bg-gold/15 text-gold',
  check: 'bg-danger/15 text-danger',
  win: 'bg-success/15 text-success',
  info: 'bg-info/15 text-info',
  draw: 'bg-muted/15 text-muted',
};

/** Figma component "StatusBadge". */
export function Badge({ tone, children, pulse }: { tone: BadgeTone; children: string; pulse?: boolean }) {
  return (
    <motion.span
      key={children}
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      role="status"
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.1em] ${TONES[tone]}`}
    >
      <span className={`h-2 w-2 rounded-full bg-current ${pulse ? 'animate-pulse' : ''}`} />
      {children}
    </motion.span>
  );
}
