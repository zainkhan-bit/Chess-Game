import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Segmented } from '../components/ui/Segmented';
import { Toggle } from '../components/ui/Toggle';
import { TopBar } from '../components/ui/TopBar';
import { useSettings, type BoardTheme } from '../state/settings';

const BOARD_THEMES: { id: BoardTheme; name: string; light: string; dark: string }[] = [
  { id: 'walnut', name: 'Walnut', light: '#eeddb8', dark: '#b07d56' },
  { id: 'emerald', name: 'Emerald', light: '#eeeed2', dark: '#769656' },
  { id: 'slate', name: 'Slate', light: '#dee3e6', dark: '#8ca2ad' },
  { id: 'rose', name: 'Rose', light: '#f0d9da', dark: '#b5838d' },
];

export function SettingsScreen({ onBack, onHome, onResetStats }: { onBack: () => void; onHome: () => void; onResetStats: () => void }) {
  const { settings, update, reset } = useSettings();
  return (
    <>
      <TopBar onLogo={onHome} actions={<Button variant="ghost" size="sm" onClick={onBack}>Back</Button>} />
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-5 py-4 sm:px-10">
        <h1 className="font-display text-4xl font-bold text-ink sm:text-[44px]">Settings</h1>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="flex flex-col gap-1">
            <h2 className="mb-1 text-xs font-semibold uppercase tracking-[0.1em] text-gold">Gameplay</h2>
            <Toggle label="Show legal moves" description="Dots on squares the selected piece can reach" checked={settings.showLegalMoves} onChange={(v) => update({ showLegalMoves: v })} />
            <Toggle label="Highlight last move" description="Tint the from/to squares of the last move" checked={settings.highlightLastMove} onChange={(v) => update({ highlightLastMove: v })} />
            <Toggle label="Show coordinates" description="Rank and file labels on the board edge" checked={settings.showCoordinates} onChange={(v) => update({ showCoordinates: v })} />
            <Toggle label="Auto-queen" description="Skip the promotion dialog and always promote to a queen" checked={settings.autoQueen} onChange={(v) => update({ autoQueen: v })} />
            <div className="mt-3">
              <p className="mb-2 font-semibold text-ink">Time control (new games)</p>
              <Segmented label="Time control" value={settings.timeControlMinutes} onChange={(v) => update({ timeControlMinutes: v })} options={[{ value: 0, label: 'No clock' }, { value: 5, label: '5 min' }, { value: 10, label: '10 min' }]} />
            </div>
          </Card>
          <Card className="flex flex-col gap-1">
            <h2 className="mb-1 text-xs font-semibold uppercase tracking-[0.1em] text-gold">Sound &amp; appearance</h2>
            <Toggle label="Sound effects" description="Move, capture, check and game-end sounds" checked={settings.sound} onChange={(v) => update({ sound: v })} />
            <Toggle label="Animations" description="Piece movement and interface transitions" checked={settings.animations} onChange={(v) => update({ animations: v })} />
            <div className="mt-3">
              <p className="mb-2 font-semibold text-ink">App theme</p>
              <Segmented label="App theme" value={settings.theme} onChange={(v) => update({ theme: v })} options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} />
            </div>
            <div className="mt-3">
              <p className="mb-2 font-semibold text-ink">Board theme</p>
              <div role="radiogroup" aria-label="Board theme" className="flex gap-3">
                {BOARD_THEMES.map((t) => (
                  <button key={t.id} type="button" role="radio" aria-checked={settings.boardTheme === t.id} onClick={() => update({ boardTheme: t.id })} className="flex cursor-pointer flex-col items-center gap-1.5">
                    <span className={`grid h-14 w-14 grid-cols-2 overflow-hidden rounded-xl border-2 transition ${settings.boardTheme === t.id ? 'border-gold' : 'border-transparent hover:border-line'}`}>
                      {[t.light, t.dark, t.dark, t.light].map((c, i) => (
                        <span key={i} style={{ background: c }} />
                      ))}
                    </span>
                    <span className={`text-sm ${settings.boardTheme === t.id ? 'text-ink' : 'text-muted'}`}>{t.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={onResetStats}>Reset statistics</Button>
          <Button variant="secondary" onClick={reset}>Restore defaults</Button>
          <Button onClick={onBack}>Done</Button>
        </div>
      </section>
    </>
  );
}
