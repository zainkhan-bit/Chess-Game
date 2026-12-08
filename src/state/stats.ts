/** Game statistics, stored locally on the device. */
import type { GameOutcome } from '../core/types';
import type { GameConfig } from './gameReducer';
import { describeOutcome } from '../core/chessRules';
import { readJson, writeJson } from './storage';

export interface Stats {
  gamesPlayed: number;
  vsComputer: { wins: number; losses: number; draws: number };
  vsPlayer: { whiteWins: number; blackWins: number; draws: number };
  lastGame: { summary: string; detail: string; moves: number } | null;
}

const KEY = 'royal-gambit:stats';
export const EMPTY_STATS: Stats = {
  gamesPlayed: 0,
  vsComputer: { wins: 0, losses: 0, draws: 0 },
  vsPlayer: { whiteWins: 0, blackWins: 0, draws: 0 },
  lastGame: null,
};

export function loadStats(): Stats {
  return readJson(KEY, EMPTY_STATS);
}

export function recordResult(prev: Stats, config: GameConfig, outcome: GameOutcome, plies: number): Stats {
  const next: Stats = structuredClone(prev);
  next.gamesPlayed += 1;
  if (config.mode === 'pvc') {
    if (!outcome.winner) next.vsComputer.draws += 1;
    else if (outcome.winner === config.humanColor) next.vsComputer.wins += 1;
    else next.vsComputer.losses += 1;
  } else {
    if (!outcome.winner) next.vsPlayer.draws += 1;
    else if (outcome.winner === 'w') next.vsPlayer.whiteWins += 1;
    else next.vsPlayer.blackWins += 1;
  }
  const mode = config.mode === 'pvc' ? `Player vs Computer (${config.difficulty})` : config.mode === 'online' ? 'Online game' : 'Player vs Player';
  next.lastGame = { summary: mode, detail: describeOutcome(outcome).detail, moves: Math.ceil(plies / 2) };
  return next;
}

export function saveStats(stats: Stats) {
  writeJson(KEY, stats);
}
