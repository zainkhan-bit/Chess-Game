/** Save & resume: the current game is stored as its config + move list and replayed on load. */
import type { GameState } from './gameReducer';
import type { MoveInput, MoveRecord } from '../core/types';
import { replay, toRecord } from '../core/chessRules';
import { readJsonRaw, remove, writeJson } from './storage';

const KEY = 'royal-gambit:saved-game';

interface SavedGame {
  version: 1;
  config: GameState['config'];
  moves: MoveInput[];
  clocks: GameState['clocks'];
  orientation: GameState['orientation'];
  savedAt: string;
}

export function saveGame(state: GameState) {
  // Online games cannot be resumed without the opponent: never save them, and keep any earlier save.
  if (state.config.mode === 'online') return;
  if (state.outcome || state.history.length === 0) {
    remove(KEY);
    return;
  }
  const data: SavedGame = {
    version: 1,
    config: state.config,
    moves: state.history.map((m) => ({ from: m.from, to: m.to, promotion: m.promotion })),
    clocks: state.clocks,
    orientation: state.orientation,
    savedAt: new Date().toISOString(),
  };
  writeJson(KEY, data);
}

/** Load and validate the saved game. Corrupt data is discarded instead of crashing the app. */
export function loadSavedGame(): Omit<GameState, 'gameId'> | null {
  const data = readJsonRaw<SavedGame>(KEY);
  if (!data || data.version !== 1 || !Array.isArray(data.moves)) return null;
  try {
    const chess = replay([]);
    const history: MoveRecord[] = data.moves.map((m) => toRecord(chess.move(m)));
    return { config: data.config, history, outcome: null, clocks: data.clocks, orientation: data.orientation };
  } catch {
    remove(KEY);
    return null;
  }
}

export function hasSavedGame(): boolean {
  return loadSavedGame() !== null;
}

export function clearSavedGame() {
  remove(KEY);
}
