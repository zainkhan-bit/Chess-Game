import { AnimatePresence, motion } from 'framer-motion';
import type { Color, PieceSymbol } from '../../core/types';
import { PieceIcon } from '../ui/PieceIcon';

/** Pieces captured BY `capturer` (so they are drawn in the opponent's colour). */
export function CapturedPieces({ capturer, pieces, advantage }: { capturer: Color; pieces: PieceSymbol[]; advantage: number }) {
  const victim: Color = capturer === 'w' ? 'b' : 'w';
  return (
    <div className="flex min-h-6 items-center" aria-label={`Pieces captured by ${capturer === 'w' ? 'White' : 'Black'}: ${pieces.length}`} data-testid={`captured-${capturer}`}>
      <AnimatePresence initial={false}>
        {pieces.map((p, i) => (
          <motion.span key={`${p}-${i}`} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} className="-mr-1.5">
            <PieceIcon color={victim} type={p} className="h-5 w-5 sm:h-6 sm:w-6" />
          </motion.span>
        ))}
      </AnimatePresence>
      {advantage > 0 && <span className="ml-3 text-xs font-semibold text-muted">+{advantage}</span>}
    </div>
  );
}
