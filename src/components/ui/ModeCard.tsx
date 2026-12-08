import { motion } from 'framer-motion';
import type { Color, PieceSymbol } from '../../core/types';
import { PieceIcon } from './PieceIcon';

/** Figma component "ModeCard": selectable card used for game mode and AI difficulty. */
export function ModeCard({ title, description, icon, selected, onSelect, testId }: { title: string; description: string; icon: [Color, PieceSymbol]; selected: boolean; onSelect: () => void; testId?: string }) {
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      data-testid={testId}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className={`flex w-full cursor-pointer flex-col items-start gap-3 rounded-[20px] border-2 bg-surface p-6 text-left shadow-[var(--shadow-card)] transition-colors sm:p-8 ${selected ? 'border-gold' : 'border-line hover:border-gold/50'}`}
    >
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gold/15">
        <PieceIcon color={icon[0]} type={icon[1]} className="h-11 w-11" title="" />
      </span>
      <span className="font-display text-[26px] font-semibold leading-tight text-ink sm:text-[28px]">{title}</span>
      <span className="text-[15px] leading-relaxed text-muted">{description}</span>
    </motion.button>
  );
}
