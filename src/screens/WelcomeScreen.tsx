import { motion } from 'framer-motion';
import { Button } from '../components/ui/Button';
import { TopBar } from '../components/ui/TopBar';
import { PieceIcon } from '../components/ui/PieceIcon';
import { FILES } from '../components/board/boardGeometry';
import type { PieceSymbol } from '../core/types';

const BACK: PieceSymbol[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];

/** Decorative, non-interactive board in the starting position (after 1.e4). */
function ShowcaseBoard() {
  return (
    <div className="grid aspect-square w-full grid-cols-8 overflow-hidden rounded-xl shadow-[var(--shadow-card)]" aria-hidden="true">
      {Array.from({ length: 64 }, (_, i) => {
        const r = Math.floor(i / 8);
        const f = i % 8;
        const light = (r + f) % 2 === 0;
        let piece: [('w' | 'b'), PieceSymbol] | null = null;
        if (r === 0) piece = ['b', BACK[f]];
        if (r === 1) piece = ['b', 'p'];
        if (r === 6 && f !== 4) piece = ['w', 'p'];
        if (r === 4 && f === 4) piece = ['w', 'p'];
        if (r === 7) piece = ['w', BACK[f]];
        const hl = (r === 4 || r === 6) && f === 4;
        return (
          <div key={i} className={`relative ${light ? 'bg-sq-light' : 'bg-sq-dark'}`}>
            {hl && <span className="absolute inset-0 bg-[#e9c46a]/50" />}
            {piece && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + (r < 2 ? r : 7 - r) * 0.08 + f * 0.02 }}>
                <PieceIcon color={piece[0]} type={piece[1]} className="relative h-full w-full p-[3%]" title="" />
              </motion.div>
            )}
            {f === 0 && <span className={`absolute left-1 top-0.5 text-[10px] font-semibold ${light ? 'text-sq-dark' : 'text-sq-light'}`}>{8 - r}</span>}
            {r === 7 && <span className={`absolute bottom-0.5 right-1 text-[10px] font-semibold ${light ? 'text-sq-dark' : 'text-sq-light'}`}>{FILES[f]}</span>}
          </div>
        );
      })}
    </div>
  );
}

export function WelcomeScreen({ onPlay, onHowTo, onSettings }: { onPlay: () => void; onHowTo: () => void; onSettings: () => void }) {
  return (
    <>
      <TopBar
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={onHowTo}>How to Play</Button>
            <Button variant="ghost" size="sm" onClick={onSettings}>Settings</Button>
          </>
        }
      />
      <section className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-5 py-8 sm:px-10 lg:grid-cols-[1.15fr_1fr] lg:gap-20 lg:px-[120px]">
        <div className="flex flex-col gap-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold">Software Engineering Project · SDLC</p>
          <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl xl:text-7xl">
            Classic chess,
            <br />
            beautifully played.
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted">
            Play a friend on the same device or challenge the Stockfish engine at three difficulty levels. Every official rule is enforced: castling, en passant, promotion, and all draw conditions.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={onPlay} data-testid="play-now">Play Now</Button>
            <Button size="lg" variant="secondary" onClick={onHowTo}>How to Play</Button>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {['Player vs Player', 'Player vs Computer', '3 AI levels', 'Undo & history'].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.96, rotate: -1.5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }} className="mx-auto w-full max-w-[500px]">
          <ShowcaseBoard />
        </motion.div>
      </section>
      <footer className="flex flex-col gap-1 px-5 py-5 text-sm text-muted sm:flex-row sm:justify-between sm:px-14">
        <span>Team: Zain Khan (66157) · Sameer Abdullah (64860)</span>
        <span>v1.0 · Built with React, chess.js &amp; Stockfish</span>
      </footer>
    </>
  );
}
