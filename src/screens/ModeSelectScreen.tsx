import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { ModeCard } from '../components/ui/ModeCard';
import { TopBar } from '../components/ui/TopBar';
import type { GameMode } from '../core/types';

export interface ModeChoice {
  mode: GameMode;
  whiteName: string;
  blackName: string;
}

function NameInput({ label, value, onChange, id }: { label: string; value: string; onChange: (v: string) => void; id: string }) {
  return (
    <label htmlFor={id} className="flex w-full flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{label}</span>
      <input
        id={id}
        value={value}
        maxLength={20}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-line bg-elevated px-4 py-3 text-[15px] text-ink outline-none transition focus:border-gold"
      />
    </label>
  );
}

export function ModeSelectScreen({ initial, onBack, onNext, onHome }: { initial: ModeChoice; onBack: () => void; onNext: (c: ModeChoice) => void; onHome: () => void }) {
  const [mode, setMode] = useState<GameMode>(initial.mode);
  const [white, setWhite] = useState(initial.whiteName);
  const [black, setBlack] = useState(initial.blackName);
  const submit = () => onNext({ mode, whiteName: white.trim() || 'White', blackName: black.trim() || 'Black' });
  return (
    <>
      <TopBar onLogo={onHome} actions={<Button variant="ghost" size="sm" onClick={onBack}>Back</Button>} />
      <section className="mx-auto flex w-full max-w-[1100px] flex-col items-center gap-7 px-5 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold">Step 1 of {mode === 'pvp' ? 1 : 2}</p>
        <h1 className="text-center font-display text-4xl font-bold text-ink sm:text-[44px]">Choose a game mode</h1>
        <div role="radiogroup" aria-label="Game mode" className="grid w-full gap-6 md:grid-cols-3">
          <ModeCard testId="mode-pvp" title="Player vs Player" description="Two players take turns on the same device. Perfect for playing with a friend." icon={['w', 'n']} selected={mode === 'pvp'} onSelect={() => setMode('pvp')} />
          <ModeCard testId="mode-pvc" title="Player vs Computer" description="Challenge the Stockfish engine. Choose Easy, Medium or Hard on the next step." icon={['b', 'q']} selected={mode === 'pvc'} onSelect={() => setMode('pvc')} />
          <ModeCard testId="mode-online" title="Play Online" description="Play a friend on another device. Create a game and share the code, or join with a code." icon={['w', 'k']} selected={mode === 'online'} onSelect={() => setMode('online')} />
        </div>
        <div className="grid w-full gap-6 sm:grid-cols-2">
          <NameInput id="white-name" label={mode === 'pvp' ? 'White player' : 'Your name'} value={white} onChange={setWhite} />
          {mode === 'pvp' && <NameInput id="black-name" label="Black player" value={black} onChange={setBlack} />}
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={onBack}>Back</Button>
          <Button onClick={submit} data-testid="mode-next">{mode === 'pvp' ? 'Start Game' : 'Next'}</Button>
        </div>
      </section>
    </>
  );
}
