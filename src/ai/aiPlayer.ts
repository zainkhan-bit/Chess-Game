/**
 * AI Opponent module – public facade used by the game state layer.
 * Prefers Stockfish; transparently falls back to the built-in engine.
 */
import { Chess } from 'chess.js';
import type { Difficulty, MoveInput, PromotionPiece } from '../core/types';
import { DIFFICULTIES } from './difficulty';
import { searchBestMove } from './fallbackEngine';
import { StockfishEngine, type EngineLike } from './stockfishEngine';

export type EngineKind = 'stockfish' | 'fallback';

export interface AiPlayer {
  getMove(fen: string, difficulty: Difficulty): Promise<MoveInput>;
  cancel(): void;
  dispose(): void;
  readonly engineKind: () => EngineKind;
}

export function randomLegalMove(fen: string, rng: () => number = Math.random): MoveInput {
  const moves = new Chess(fen).moves({ verbose: true });
  const m = moves[Math.floor(rng() * moves.length)];
  return { from: m.from, to: m.to, promotion: m.promotion as PromotionPiece | undefined };
}

export function createAiPlayer(opts: { engineFactory?: () => EngineLike & { whenReady?: () => Promise<void> }; rng?: () => number } = {}): AiPlayer {
  const rng = opts.rng ?? Math.random;
  let engine: (EngineLike & { whenReady?: () => Promise<void> }) | null = null;
  let kind: EngineKind = 'fallback';
  try {
    if (opts.engineFactory) engine = opts.engineFactory();
    else if (typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined') engine = new StockfishEngine();
    if (engine) {
      kind = 'stockfish';
      engine.whenReady?.().catch(() => {
        kind = 'fallback';
        engine?.dispose();
        engine = null;
      });
    }
  } catch {
    engine = null;
    kind = 'fallback';
  }

  return {
    engineKind: () => kind,
    async getMove(fen, difficulty) {
      const cfg = DIFFICULTIES[difficulty];
      if (cfg.randomness > 0 && rng() < cfg.randomness) return randomLegalMove(fen, rng);
      if (engine && kind === 'stockfish') {
        try {
          return await engine.bestMove(fen, { skill: cfg.skill, depth: cfg.depth, movetime: cfg.movetime });
        } catch (e) {
          if ((e as Error).message === 'cancelled') throw e;
          kind = 'fallback'; // engine crashed: degrade gracefully
        }
      }
      // Yield to the event loop so the UI can paint "thinking" before the synchronous search.
      await new Promise((r) => setTimeout(r, 0));
      return searchBestMove(fen, cfg.fallbackDepth);
    },
    cancel() {
      engine?.stop();
    },
    dispose() {
      engine?.dispose();
      engine = null;
    },
  };
}
