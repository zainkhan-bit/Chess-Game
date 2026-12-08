/**
 * Game controller hook. Connects the pure reducer to the outside world:
 * the AI opponent, the clock, sound effects, statistics and save/resume.
 */
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { createAiPlayer, randomLegalMove, type AiPlayer, type EngineKind } from '../ai/aiPlayer';
import { capturedPieces, findKing, legalTargets, replay } from '../core/chessRules';
import { trackPieces } from '../core/pieceTracking';
import type { MoveInput, Square } from '../core/types';
import { playSound } from '../audio/sound';
import { canUndo, createGame, DEFAULT_CONFIG, gameReducer, isAiTurn, sideToMove, type GameConfig } from './gameReducer';
import { clearSavedGame, loadSavedGame, saveGame } from './persistence';
import { loadStats, recordResult, saveStats, type Stats } from './stats';

const AI_MIN_THINK_MS = 450;

export function useChessGame(options: { sound: boolean; aiFactory?: () => AiPlayer }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => createGame(DEFAULT_CONFIG, 0));
  const [active, setActive] = useState(false); // a game has been started or resumed
  const [aiThinking, setAiThinking] = useState(false);
  const [stats, setStats] = useState<Stats>(() => loadStats());
  const [engineKind, setEngineKind] = useState<EngineKind | null>(null);
  const aiRef = useRef<AiPlayer | null>(null);
  const soundRef = useRef(options.sound);
  soundRef.current = options.sound;

  // ---- Derived data (single source of truth = move history) ----
  const chess = useMemo(() => replay(state.history), [state.history]);
  const lastMove = state.history[state.history.length - 1] ?? null;
  const turn = sideToMove(state);
  const inCheck = chess.inCheck();
  const checkSquare = inCheck ? findKing(chess, turn) : null;
  const captured = useMemo(() => capturedPieces(state.history), [state.history]);
  const pieces = useMemo(() => trackPieces(state.history), [state.history]);

  const getAi = useCallback(() => {
    aiRef.current ??= (options.aiFactory ?? createAiPlayer)();
    return aiRef.current;
  }, [options.aiFactory]);

  useEffect(() => () => aiRef.current?.dispose(), []);

  // ---- AI turn ----
  useEffect(() => {
    if (!active || !isAiTurn(state)) return;
    const ai = getAi();
    let cancelled = false;
    setAiThinking(true);
    const fen = chess.fen();
    const started = Date.now();
    ai.getMove(fen, state.config.difficulty)
      .then(async (move) => {
        const wait = AI_MIN_THINK_MS - (Date.now() - started);
        if (wait > 0) await new Promise((r) => setTimeout(r, wait));
        if (cancelled) return;
        setEngineKind(ai.engineKind());
        // Defensive: never let a bad engine reply freeze the game.
        const probe = new Chess(fen);
        let legal = true;
        try {
          probe.move(move);
        } catch {
          legal = false;
        }
        dispatch({ type: 'MOVE', move: legal ? move : randomLegalMove(fen) });
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setAiThinking(false);
      });
    return () => {
      cancelled = true;
      ai.cancel();
      setAiThinking(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, state.gameId, state.history.length, state.outcome]);

  // ---- Sound effects ----
  const prevPlies = useRef(0);
  useEffect(() => {
    const plies = state.history.length;
    if (soundRef.current && plies > prevPlies.current && lastMove) {
      if (state.outcome) playSound('gameEnd');
      else if (lastMove.isCheck) playSound('check');
      else if (lastMove.promotion) playSound('promote');
      else if (lastMove.isCastle) playSound('castle');
      else if (lastMove.captured) playSound('capture');
      else playSound('move');
    } else if (soundRef.current && state.outcome && plies === prevPlies.current) {
      playSound('gameEnd'); // resignation / timeout
    }
    prevPlies.current = plies;
  }, [state.history.length, state.outcome, lastMove]);

  // ---- Statistics (recorded exactly once per finished game) ----
  const recorded = useRef<number | null>(null);
  useEffect(() => {
    if (!active || !state.outcome || recorded.current === state.gameId) return;
    recorded.current = state.gameId;
    setStats((prev) => {
      const next = recordResult(prev, state.config, state.outcome!, state.history.length);
      saveStats(next);
      return next;
    });
  }, [active, state.outcome, state.gameId, state.config, state.history.length]);

  // ---- Save & resume ----
  useEffect(() => {
    if (active) saveGame(state);
  }, [active, state]);

  // ---- Clock ----
  const clockRunning = active && !!state.clocks && !state.outcome && state.history.length > 0;
  useEffect(() => {
    if (!clockRunning) return;
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      dispatch({ type: 'TICK', elapsedMs: now - last });
      last = now;
    }, 200);
    return () => clearInterval(id);
  }, [clockRunning]);

  // ---- Commands ----
  const newGame = useCallback((config: GameConfig) => {
    if (config.mode === 'pvc') getAi();
    dispatch({ type: 'NEW_GAME', config });
    setActive(true);
  }, [getAi]);

  const resume = useCallback(() => {
    const saved = loadSavedGame();
    if (!saved) return false;
    if (saved.config.mode === 'pvc') getAi();
    dispatch({ type: 'LOAD', state: saved });
    setActive(true);
    return true;
  }, [getAi]);

  const move = useCallback(
    (input: MoveInput): boolean => {
      if (state.outcome || isAiTurn(state)) return false;
      const ok = legalTargets(chess, input.from).includes(input.to);
      if (!ok) {
        if (soundRef.current) playSound('illegal');
        return false;
      }
      dispatch({ type: 'MOVE', move: input });
      return true;
    },
    [chess, state],
  );

  const targetsFor = useCallback(
    (square: Square): Square[] => {
      if (state.outcome || isAiTurn(state)) return [];
      const piece = chess.get(square);
      if (!piece || piece.color !== turn) return [];
      return legalTargets(chess, square);
    },
    [chess, state, turn],
  );

  const leave = useCallback(() => setActive(false), []);
  const abandonSaved = useCallback(() => clearSavedGame(), []);

  return {
    state,
    chess,
    active,
    turn,
    inCheck,
    checkSquare,
    lastMove,
    captured,
    pieces,
    aiThinking,
    engineKind,
    stats,
    canUndo: canUndo(state) && !aiThinking,
    isAiTurn: isAiTurn(state),
    targetsFor,
    move,
    newGame,
    resume,
    leave,
    abandonSaved,
    undo: () => dispatch({ type: 'UNDO' }),
    restart: () => dispatch({ type: 'RESTART' }),
    resign: () => dispatch({ type: 'RESIGN', color: state.config.mode === 'pvc' ? state.config.humanColor : turn }),
    flip: () => dispatch({ type: 'FLIP' }),
    resetStats: () => {
      const empty = { ...loadStats(), gamesPlayed: 0, vsComputer: { wins: 0, losses: 0, draws: 0 }, vsPlayer: { whiteWins: 0, blackWins: 0, draws: 0 }, lastGame: null };
      saveStats(empty);
      setStats(empty);
    },
  };
}

export type ChessGameController = ReturnType<typeof useChessGame>;
