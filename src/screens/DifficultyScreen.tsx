import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { ModeCard } from '../components/ui/ModeCard';
import { Segmented } from '../components/ui/Segmented';
import { TopBar } from '../components/ui/TopBar';
import { DIFFICULTIES } from '../ai/difficulty';
import type { Color, Difficulty, PieceSymbol } from '../core/types';

export type ColorChoice = Color | 'random';

const ICONS: Record<Difficulty, PieceSymbol> = { easy: 'p', medium: 'n', hard: 'q' };

export function DifficultyScreen({ initial, onBack, onStart, onHome }: { initial: Difficulty; onBack: () => void; onStart: (d: Difficulty, c: ColorChoice) => void; onHome: () => void }) {
  const [level, setLevel] = useState<Difficulty>(initial);
  const [color, setColor] = useState<ColorChoice>('w');
  return (
    <>
      <TopBar onLogo={onHome} actions={<Button variant="ghost" size="sm" onClick={onBack}>Back</Button>} />
      <section className="mx-auto flex w-full max-w-[1100px] flex-col items-center gap-7 px-5 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold">Step 2 of 2 · Player vs Computer</p>
        <h1 className="text-center font-display text-4xl font-bold text-ink sm:text-[44px]">Choose difficulty</h1>
        <div role="radiogroup" aria-label="Difficulty" className="grid w-full gap-6 md:grid-cols-3">
          {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => (
            <ModeCard key={d} testId={`level-${d}`} title={DIFFICULTIES[d].label} description={DIFFICULTIES[d].description} icon={['w', ICONS[d]]} selected={level === d} onSelect={() => setLevel(d)} />
          ))}
        </div>
        <div className="flex flex-col items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Play as</span>
          <Segmented label="Play as" value={color} onChange={setColor} options={[{ value: 'w', label: 'White' }, { value: 'random', label: 'Random' }, { value: 'b', label: 'Black' }]} />
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={onBack}>Back</Button>
          <Button onClick={() => onStart(level, color)} data-testid="start-pvc">Start Game</Button>
        </div>
      </section>
    </>
  );
}
