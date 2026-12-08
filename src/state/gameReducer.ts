/**
 * Game State Management module.
 *
 * A pure reducer: (state, action) -> new state. The authoritative game record is the list of
 * moves; the board position is always derived by replaying it through the rules engine.
 * This makes undo, restart, save/resume and testing straightforward and avoids the UI ever
 * holding an inconsistent copy of the position.
 */
import type { Color, Difficulty, GameMode, GameOutcome, MoveInput, MoveRecord } from '../core/types';
import { detectOutcome, hasMatingMaterial, replay, tryMove } from '../core/chessRules';

export interface GameConfig {
  mode: GameMode;
  difficulty: Difficulty;
  /** Colour played by the local human in Player-vs-Computer and Online modes. */
  humanColor: Color;
  players: Record<Color, string>;
  /** Minutes per side, or 0 for no clock. */
  timeControlMinutes: number;
}

export interface GameState {
  /** Increments for every new game so async work (AI search) can detect stale results. */
  gameId: number;
  config: GameConfig;
  history: MoveRecord[];
  outcome: GameOutcome | null;
  /** Remaining milliseconds per side, or null when playing without a clock. */
  clocks: Record<Color, number> | null;
  orientation: Color;
}

export type GameAction =
  | { type: 'NEW_GAME'; config: GameConfig }
  | { type: 'MOVE'; move: MoveInput }
  | { type: 'UNDO' }
  | { type: 'RESTART' }
  | { type: 'RESIGN'; color: Color }
  | { type: 'TICK'; elapsedMs: number }
  | { type: 'FLIP' }
  | { type: 'LOAD'; state: Omit<GameState, 'gameId'> };

export const DEFAULT_CONFIG: GameConfig = {
  mode: 'pvp',
  difficulty: 'medium',
  humanColor: 'w',
  players: { w: 'White', b: 'Black' },
  timeControlMinutes: 0,
};

export function createGame(config: GameConfig, gameId = 1): GameState {
  const ms = config.timeControlMinutes * 60_000;
  return {
    gameId,
    config,
    history: [],
    outcome: null,
    clocks: ms > 0 ? { w: ms, b: ms } : null,
    orientation: config.mode === 'pvp' ? 'w' : config.humanColor,
  };
}

export const sideToMove = (state: GameState): Color => (state.history.length % 2 === 0 ? 'w' : 'b');

export function isAiTurn(state: GameState): boolean {
  return state.config.mode === 'pvc' && !state.outcome && sideToMove(state) !== state.config.humanColor;
}

/** Online: it is the remote player's turn, so the local player must wait. */
export function isRemoteTurn(state: GameState): boolean {
  return state.config.mode === 'online' && !state.outcome && sideToMove(state) !== state.config.humanColor;
}

export function canUndo(state: GameState): boolean {
  if (state.outcome || state.history.length === 0) return false;
  if (state.config.mode === 'online') return false; // take-backs are not supported online
  if (state.config.mode === 'pvc') {
    // Need at least one human move on the board to go back to.
    const humanMoves = state.history.filter((m) => m.color === state.config.humanColor).length;
    return humanMoves > 0;
  }
  return true;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'NEW_GAME':
      return createGame(action.config, state.gameId + 1);

    case 'RESTART':
      return createGame(state.config, state.gameId + 1);

    case 'MOVE': {
      if (state.outcome) return state;
      const chess = replay(state.history);
      const record = tryMove(chess, action.move);
      if (!record) return state; // illegal move: state unchanged
      return { ...state, history: [...state.history, record], outcome: detectOutcome(chess) };
    }

    case 'UNDO': {
      if (!canUndo(state)) return state;
      let history = state.history.slice(0, -1);
      // In PvC, take back the AI reply too so it is the human's turn again.
      if (state.config.mode === 'pvc') {
        while (history.length && (history.length % 2 === 0 ? 'w' : 'b') !== state.config.humanColor) history = history.slice(0, -1);
      }
      return { ...state, history, outcome: null };
    }

    case 'RESIGN':
      if (state.outcome) return state;
      return { ...state, outcome: { kind: 'resignation', winner: action.color === 'w' ? 'b' : 'w' } };

    case 'TICK': {
      if (!state.clocks || state.outcome || state.history.length === 0) return state; // clock starts after White's first move
      const side = sideToMove(state);
      const remaining = Math.max(0, state.clocks[side] - action.elapsedMs);
      const clocks = { ...state.clocks, [side]: remaining };
      if (remaining > 0) return { ...state, clocks };
      const opponent: Color = side === 'w' ? 'b' : 'w';
      const winner = hasMatingMaterial(replay(state.history), opponent) ? opponent : null;
      return { ...state, clocks, outcome: { kind: 'timeout', winner } };
    }

    case 'FLIP':
      return { ...state, orientation: state.orientation === 'w' ? 'b' : 'w' };

    case 'LOAD':
      return { ...action.state, gameId: state.gameId + 1 };
  }
}
