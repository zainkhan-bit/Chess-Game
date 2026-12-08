import { motion } from 'framer-motion';
import type { GameOutcome } from '../../core/types';
import { describeOutcome } from '../../core/chessRules';
import { Button } from '../ui/Button';
import { PieceIcon } from '../ui/PieceIcon';

interface Props {
  outcome: GameOutcome;
  winnerName: string | null;
  moves: number;
  captures: number;
  durationText: string;
  onPlayAgain: () => void;
  onReview: () => void;
  onMenu: () => void;
  playAgainLabel?: string;
  playAgainDisabled?: boolean;
}

/** Game Over screen (Figma 06): animated modal over the final position. */
export function GameOverModal({ outcome, winnerName, moves, captures, durationText, onPlayAgain, onReview, onMenu, playAgainLabel = 'Play Again', playAgainDisabled = false }: Props) {
  const { title, detail } = describeOutcome(outcome);
  const headline = outcome.winner ? `${winnerName} wins!` : 'Draw';
  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-[#05070c]/70 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gameover-title"
        initial={{ scale: 0.85, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.35 }}
        className="w-full max-w-xl rounded-3xl border border-gold/70 bg-surface px-6 py-9 text-center shadow-[var(--shadow-card)] sm:px-12"
        data-testid="game-over"
      >
        <motion.div initial={{ rotate: -20, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', delay: 0.55 }} className="mx-auto mb-4 grid h-22 w-22 place-items-center rounded-full bg-gold/15">
          <PieceIcon color={outcome.winner ?? 'w'} type={outcome.winner ? 'k' : 'q'} className="h-16 w-16" title="" />
        </motion.div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold">{title}</p>
        <h2 id="gameover-title" className="mt-2 font-display text-4xl font-bold text-ink sm:text-[44px]">{headline}</h2>
        <p className="mt-3 text-[15px] text-muted">{detail}</p>
        <div className="mt-6 flex justify-center gap-3">
          {[
            [String(moves), 'Moves'],
            [String(captures), 'Captures'],
            [durationText, 'Duration'],
          ].map(([v, k]) => (
            <div key={k} className="rounded-xl bg-elevated px-5 py-3">
              <div className="font-display text-2xl font-semibold text-ink">{v}</div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{k}</div>
            </div>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Button variant="ghost" onClick={onMenu}>Main Menu</Button>
          <Button variant="secondary" onClick={onReview}>Review Board</Button>
          <Button variant="primary" onClick={onPlayAgain} disabled={playAgainDisabled} autoFocus data-testid="play-again">{playAgainLabel}</Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
