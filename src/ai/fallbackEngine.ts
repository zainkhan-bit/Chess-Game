/**
 * Built-in fallback AI (negamax + alpha-beta pruning with a material/position evaluation).
 *
 * Used automatically when the Stockfish worker cannot be started (for example very old
 * browsers or when WebAssembly is blocked). Also lets the AI module be unit-tested in Node.
 */
import { Chess, type Move } from 'chess.js';
import type { MoveInput, PieceSymbol, PromotionPiece } from '../core/types';

const VALUE: Record<PieceSymbol, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

// Simple piece-square bonuses (White's perspective, a8 = index 0).
const CENTER = [
  0, 0, 0, 0, 0, 0, 0, 0,
  0, 5, 5, 5, 5, 5, 5, 0,
  0, 5, 10, 10, 10, 10, 5, 0,
  0, 5, 10, 20, 20, 10, 5, 0,
  0, 5, 10, 20, 20, 10, 5, 0,
  0, 5, 10, 10, 10, 10, 5, 0,
  0, 5, 5, 5, 5, 5, 5, 0,
  0, 0, 0, 0, 0, 0, 0, 0,
];
const PAWN_ADVANCE = [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0];

/** Static evaluation from the point of view of the side to move. */
export function evaluate(chess: Chess): number {
  if (chess.isCheckmate()) return -100000;
  if (chess.isDraw()) return 0;
  let score = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const p = board[r][f];
      if (!p) continue;
      const idx = p.color === 'w' ? r * 8 + f : (7 - r) * 8 + f;
      let v = VALUE[p.type];
      if (p.type === 'p') v += PAWN_ADVANCE[idx];
      else if (p.type !== 'k') v += CENTER[idx];
      score += p.color === 'w' ? v : -v;
    }
  }
  return chess.turn() === 'w' ? score : -score;
}

function ordered(moves: Move[]): Move[] {
  return moves.sort((a, b) => (b.captured ? VALUE[b.captured] : 0) - (a.captured ? VALUE[a.captured] : 0) + (b.promotion ? 800 : 0) - (a.promotion ? 800 : 0));
}

function negamax(chess: Chess, depth: number, alpha: number, beta: number): number {
  if (depth === 0 || chess.isGameOver()) return evaluate(chess);
  let best = -Infinity;
  for (const move of ordered(chess.moves({ verbose: true }))) {
    chess.move(move);
    const score = -negamax(chess, depth - 1, -beta, -alpha);
    chess.undo();
    if (score > best) best = score;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

/** Choose the best move for the side to move in `fen` with a fixed search depth. */
export function searchBestMove(fen: string, depth: number): MoveInput {
  const chess = new Chess(fen);
  const moves = ordered(chess.moves({ verbose: true }));
  if (!moves.length) throw new Error('No legal moves');
  let bestMove = moves[0];
  let bestScore = -Infinity;
  for (const move of moves) {
    chess.move(move);
    const score = -negamax(chess, depth - 1, -Infinity, -bestScore);
    chess.undo();
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }
  return { from: bestMove.from, to: bestMove.to, promotion: bestMove.promotion as PromotionPiece | undefined };
}
