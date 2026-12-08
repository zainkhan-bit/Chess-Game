import { motion } from 'framer-motion';
import type { Color, PromotionPiece } from '../../core/types';
import { PieceIcon } from '../ui/PieceIcon';

const CHOICES: PromotionPiece[] = ['q', 'r', 'b', 'n'];
const NAMES: Record<PromotionPiece, string> = { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' };

/** Lets the player choose the promotion piece (FIDE allows queen, rook, bishop or knight). */
export function PromotionDialog({ color, onChoose, onCancel }: { color: Color; onChoose: (p: PromotionPiece) => void; onCancel: () => void }) {
  return (
    <motion.div className="absolute inset-0 z-50 grid place-items-center bg-black/55 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onCancel}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Choose promotion piece"
        initial={{ scale: 0.85, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        className="rounded-2xl border border-gold/60 bg-surface p-5 shadow-[var(--shadow-card)]"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.1em] text-gold">Promote pawn to</p>
        <div className="flex gap-2">
          {CHOICES.map((p) => (
            <motion.button
              key={p}
              type="button"
              autoFocus={p === 'q'}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onChoose(p)}
              aria-label={NAMES[p]}
              data-testid={`promote-${p}`}
              className="grid h-20 w-20 cursor-pointer place-items-center rounded-xl bg-sq-light transition hover:ring-2 hover:ring-gold"
            >
              <PieceIcon color={color} type={p} className="h-16 w-16" />
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
