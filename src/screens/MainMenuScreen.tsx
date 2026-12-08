import { motion } from 'framer-motion';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PieceIcon } from '../components/ui/PieceIcon';
import { TopBar } from '../components/ui/TopBar';
import type { Stats } from '../state/stats';

interface Props {
  stats: Stats;
  hasSaved: boolean;
  onNewGame: () => void;
  onContinue: () => void;
  onHowTo: () => void;
  onSettings: () => void;
  onHome: () => void;
}

export function MainMenuScreen({ stats, hasSaved, onNewGame, onContinue, onHowTo, onSettings, onHome }: Props) {
  const tiles: [string, number, string][] = [
    ['Games', stats.gamesPlayed, 'text-ink'],
    ['Wins', stats.vsComputer.wins, 'text-success'],
    ['Losses', stats.vsComputer.losses, 'text-danger'],
    ['Draws', stats.vsComputer.draws, 'text-muted'],
  ];
  return (
    <>
      <TopBar onLogo={onHome} actions={<Button variant="ghost" size="sm" onClick={onSettings}>Settings</Button>} />
      <section className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-6 sm:px-10 lg:grid-cols-[520px_1fr] lg:gap-10 lg:px-[120px] lg:py-8">
        <div className="flex flex-col gap-3.5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold">Main menu</p>
          <h1 className="font-display text-4xl font-bold text-ink sm:text-[44px]">Ready for a game?</h1>
          <p className="mb-1 text-[15px] text-muted">Start a new game, pick up where you left off, or learn the rules first.</p>
          <Button fullWidth onClick={onNewGame} data-testid="menu-new-game">New Game</Button>
          <Button fullWidth variant="secondary" onClick={onContinue} disabled={!hasSaved} data-testid="menu-continue">
            Continue Saved Game
          </Button>
          <Button fullWidth variant="secondary" onClick={onHowTo}>How to Play</Button>
          <Button fullWidth variant="secondary" onClick={onSettings}>Settings</Button>
        </div>
        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <Card className="flex flex-col gap-4 p-7">
            <div>
              <h2 className="font-display text-[28px] font-semibold text-ink">Your statistics</h2>
              <p className="text-sm text-muted">Stored locally on this device. Wins, losses and draws count games against the computer.</p>
            </div>
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4" data-testid="stats">
              {tiles.map(([k, v, c]) => (
                <div key={k} className="rounded-2xl bg-elevated px-5 py-4">
                  <div className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">{k}</div>
                  <div className={`font-display text-[44px] font-bold leading-tight ${c}`}>{v}</div>
                </div>
              ))}
            </div>
            <div className="text-sm text-muted">
              Player vs Player: White won {stats.vsPlayer.whiteWins}, Black won {stats.vsPlayer.blackWins}, drawn {stats.vsPlayer.draws}.
            </div>
            <div className="flex items-center gap-4 rounded-2xl bg-elevated px-5 py-4">
              <PieceIcon color="w" type="q" className="h-10 w-10" title="" />
              {stats.lastGame ? (
                <div>
                  <div className="font-semibold text-ink">Last game · {stats.lastGame.summary}</div>
                  <div className="text-sm text-muted">{stats.lastGame.detail} ({stats.lastGame.moves} moves)</div>
                </div>
              ) : (
                <div className="text-sm text-muted">No finished games yet. Your last result will appear here.</div>
              )}
            </div>
          </Card>
        </motion.div>
      </section>
    </>
  );
}
