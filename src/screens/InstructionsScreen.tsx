import { AnimatePresence, motion } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PieceIcon } from '../components/ui/PieceIcon';
import { TopBar } from '../components/ui/TopBar';
import type { PieceSymbol } from '../core/types';

type Section = 'objective' | 'pieces' | 'special' | 'endings' | 'controls';

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'objective', label: 'Objective' },
  { id: 'pieces', label: 'The pieces' },
  { id: 'special', label: 'Special moves' },
  { id: 'endings', label: 'Check & draws' },
  { id: 'controls', label: 'Controls' },
];

const PIECES: [PieceSymbol, string, string][] = [
  ['k', 'King', 'One square in any direction. Must never move into check.'],
  ['q', 'Queen', 'Any number of squares along ranks, files or diagonals.'],
  ['r', 'Rook', 'Any number of squares along a rank or file.'],
  ['b', 'Bishop', 'Any number of squares diagonally. Stays on one colour.'],
  ['n', 'Knight', 'Moves in an L-shape (2+1) and can jump over pieces.'],
  ['p', 'Pawn', 'One square forward, two from its start square. Captures one square diagonally forward.'],
];

function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="p-6">
      <h3 className="mb-2 font-semibold text-gold">{title}</h3>
      <div className="text-sm leading-relaxed text-muted">{children}</div>
    </Card>
  );
}

export function InstructionsScreen({ onBack, onHome }: { onBack: () => void; onHome: () => void }) {
  const [section, setSection] = useState<Section>('objective');
  return (
    <>
      <TopBar onLogo={onHome} actions={<Button variant="ghost" size="sm" onClick={onBack}>Back</Button>} />
      <section className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-4 sm:px-10 lg:grid-cols-[220px_1fr] lg:px-14">
        <nav aria-label="Instruction sections" className="flex gap-1 overflow-x-auto lg:flex-col">
          <p className="mb-2 hidden text-xs font-semibold uppercase tracking-[0.12em] text-gold lg:block">How to play</p>
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSection(s.id)}
              aria-current={section === s.id ? 'page' : undefined}
              className={`shrink-0 cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-[15px] transition-colors ${section === s.id ? 'bg-elevated text-ink' : 'text-muted hover:text-ink'}`}
            >
              {s.label}
            </button>
          ))}
        </nav>
        <AnimatePresence mode="wait">
          <motion.div key={section} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }} className="flex flex-col gap-5 pb-10">
            {section === 'objective' && (
              <>
                <h1 className="font-display text-4xl font-bold text-ink sm:text-[44px]">Objective</h1>
                <p className="max-w-3xl leading-relaxed text-muted">
                  Chess is played by two players on an 8×8 board. Each side starts with sixteen pieces: one king, one queen, two rooks, two bishops, two knights and eight pawns. White always moves first and the players then alternate turns, moving exactly one piece per turn.
                </p>
                <p className="max-w-3xl leading-relaxed text-muted">
                  The goal is to <strong className="text-ink">checkmate</strong> the opponent&apos;s king: attack it so that it cannot escape capture on the next move. A game can also end in a draw (see “Check &amp; draws”), by resignation, or when a player runs out of time if a clock is used.
                </p>
              </>
            )}
            {section === 'pieces' && (
              <>
                <h1 className="font-display text-4xl font-bold text-ink sm:text-[44px]">The pieces</h1>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {PIECES.map(([t, name, desc]) => (
                    <Card key={t} className="flex items-center gap-4 p-5">
                      <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-sq-light">
                        <PieceIcon color="w" type={t} className="h-14 w-14" title="" />
                      </span>
                      <span>
                        <span className="block font-semibold text-ink">{name}</span>
                        <span className="block text-sm text-muted">{desc}</span>
                      </span>
                    </Card>
                  ))}
                </div>
              </>
            )}
            {section === 'special' && (
              <>
                <h1 className="font-display text-4xl font-bold text-ink sm:text-[44px]">Special moves</h1>
                <div className="grid gap-4 md:grid-cols-3">
                  <InfoCard title="Castling">The king moves two squares toward a rook and that rook jumps to the square the king crossed. Allowed only if neither piece has moved, the squares between are empty, and the king is not in check, does not pass through an attacked square and does not land in check. Drag the king two squares to castle.</InfoCard>
                  <InfoCard title="En passant">If a pawn advances two squares and lands beside an enemy pawn, that enemy pawn may capture it as if it had moved only one square. This must be done immediately, on the very next move.</InfoCard>
                  <InfoCard title="Promotion">A pawn that reaches the last rank must be promoted to a queen, rook, bishop or knight of the same colour. A dialog lets you choose (or enable Auto-queen in Settings).</InfoCard>
                </div>
              </>
            )}
            {section === 'endings' && (
              <>
                <h1 className="font-display text-4xl font-bold text-ink sm:text-[44px]">Check &amp; draws</h1>
                <div className="grid gap-4 md:grid-cols-2">
                  <InfoCard title="Check">The king is attacked. You must get out of check by moving the king, capturing the attacker or blocking the attack. The king glows red while in check; illegal moves are rejected.</InfoCard>
                  <InfoCard title="Checkmate">The king is in check and no legal move removes the attack. The game ends and the attacking side wins.</InfoCard>
                  <InfoCard title="Stalemate">The side to move has no legal moves but is not in check. The game is drawn.</InfoCard>
                  <InfoCard title="Other draws">Insufficient material (for example king vs king, or king and bishop vs king), threefold repetition of the same position, and the fifty-move rule (50 moves each without a capture or pawn move) are all detected automatically.</InfoCard>
                </div>
              </>
            )}
            {section === 'controls' && (
              <>
                <h1 className="font-display text-4xl font-bold text-ink sm:text-[44px]">Controls</h1>
                <div className="grid gap-4 md:grid-cols-2">
                  <InfoCard title="Click to move">Click one of your pieces to select it. Dots show legal moves and rings show captures. Click a highlighted square to move.</InfoCard>
                  <InfoCard title="Drag and drop">Press on a piece, drag it to a legal square and release. Dropping on an illegal square returns the piece.</InfoCard>
                  <InfoCard title="Keyboard">Tab into the board, use the arrow keys to move between squares and press Enter or Space to select and move.</InfoCard>
                  <InfoCard title="Game controls">Undo takes back your last move (and the computer&apos;s reply). Flip turns the board. Restart begins the same match again. Resign concedes the game.</InfoCard>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </section>
    </>
  );
}
