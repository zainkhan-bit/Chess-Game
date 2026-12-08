import { beforeEach, describe, expect, it } from 'vitest';
import { createGame, gameReducer, type GameConfig } from '../../src/state/gameReducer';
import { clearSavedGame, hasSavedGame, loadSavedGame, saveGame } from '../../src/state/persistence';
import { EMPTY_STATS, loadStats, recordResult, saveStats } from '../../src/state/stats';

const cfg: GameConfig = { mode: 'pvc', difficulty: 'easy', humanColor: 'w', players: { w: 'Zain', b: 'AI' }, timeControlMinutes: 0 };

describe('Persistence and statistics (UT-57..UT-61)', () => {
  beforeEach(() => localStorage.clear());
  it('UT-57 saves and resumes a game by replaying its moves', () => {
    let s = createGame(cfg);
    s = gameReducer(s, { type: 'MOVE', move: { from: 'e2', to: 'e4' } });
    s = gameReducer(s, { type: 'MOVE', move: { from: 'c7', to: 'c5' } });
    saveGame(s);
    expect(hasSavedGame()).toBe(true);
    const loaded = loadSavedGame()!;
    expect(loaded.history.map((m) => m.san)).toEqual(['e4', 'c5']);
    expect(loaded.config).toEqual(cfg);
  });
  it('UT-58 does not keep finished games and discards corrupt saves', () => {
    localStorage.setItem('royal-gambit:saved-game', JSON.stringify({ version: 1, moves: [{ from: 'e2', to: 'e5' }] }));
    expect(loadSavedGame()).toBeNull();
    localStorage.setItem('royal-gambit:saved-game', '{not json');
    expect(hasSavedGame()).toBe(false);
    clearSavedGame();
  });
  it('UT-59 records wins, losses and draws against the computer', () => {
    let st = recordResult(EMPTY_STATS, cfg, { kind: 'checkmate', winner: 'w' }, 20);
    st = recordResult(st, cfg, { kind: 'resignation', winner: 'b' }, 10);
    st = recordResult(st, cfg, { kind: 'stalemate', winner: null }, 60);
    expect(st.vsComputer).toEqual({ wins: 1, losses: 1, draws: 1 });
    expect(st.gamesPlayed).toBe(3);
    expect(st.lastGame?.moves).toBe(30);
  });
  it('UT-60 records Player vs Player results by colour', () => {
    const st = recordResult(EMPTY_STATS, { ...cfg, mode: 'pvp' }, { kind: 'checkmate', winner: 'b' }, 4);
    expect(st.vsPlayer).toEqual({ whiteWins: 0, blackWins: 1, draws: 0 });
  });
  it('UT-61 statistics survive a reload', () => {
    saveStats(recordResult(EMPTY_STATS, cfg, { kind: 'checkmate', winner: 'w' }, 20));
    expect(loadStats().vsComputer.wins).toBe(1);
  });
});
