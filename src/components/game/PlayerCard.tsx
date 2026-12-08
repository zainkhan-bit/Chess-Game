import { motion } from 'framer-motion';
import type { Color, PieceSymbol } from '../../core/types';
import { PieceIcon } from '../ui/PieceIcon';
import { CapturedPieces } from './CapturedPieces';

export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface Props {
  name: string;
  color: Color;
  active: boolean;
  thinking?: boolean;
  captured: PieceSymbol[];
  advantage: number;
  clockMs: number | null;
}

/** Player strip shown above and below the board (name, colour, captures, clock). */
export function PlayerCard({ name, color, active, thinking, captured, advantage, clockMs }: Props) {
  const low = clockMs !== null && clockMs < 20_000;
  return (
    <motion.div
      animate={{ borderColor: active ? 'var(--color-gold)' : 'var(--c-border)' }}
      className={`flex items-center gap-3 rounded-2xl border px-3 py-2 sm:px-4 sm:py-2.5 ${active ? 'bg-elevated' : 'bg-surface'}`}
      data-testid={`player-${color}`}
      aria-current={active ? 'true' : undefined}
    >
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${color === 'w' ? 'bg-sq-light' : 'bg-base border border-line'}`}>
        <PieceIcon color={color} type="k" className="h-8 w-8" title="" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-semibold text-ink">{name}</span>
          {thinking && (
            <span className="flex items-center gap-1 text-xs text-info" aria-live="polite">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-info" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-info [animation-delay:120ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-info [animation-delay:240ms]" />
              <span className="ml-1">thinking</span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <span>{color === 'w' ? 'White' : 'Black'}</span>
          <CapturedPieces capturer={color} pieces={captured} advantage={advantage} />
        </div>
      </div>
      {clockMs !== null && (
        <span
          className={`rounded-lg px-3 py-1.5 font-semibold tabular-nums ${active ? (low ? 'bg-danger text-white' : 'bg-gold text-inverse') : 'bg-base text-muted'}`}
          data-testid={`clock-${color}`}
        >
          {formatClock(clockMs)}
        </span>
      )}
    </motion.div>
  );
}
