/**
 * Chess Rules Engine + Move Validation module.
 *
 * Thin, pure wrappers around chess.js. Every function takes a move list (or FEN) and
 * returns new data instead of mutating shared state, which makes the game state easy
 * to undo, replay, persist and unit-test. No UI code lives here.
 */
import { Chess, type Move } from 'chess.js';
import type { Color, GameOutcome, MoveInput, MoveRecord, PieceSymbol, PromotionPiece, Square } from './types';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** Rebuild a chess.js instance by replaying moves from the starting position. */
export function replay(moves: readonly MoveInput[], startFen: string = START_FEN): Chess {
  const chess = new Chess(startFen);
  for (const m of moves) chess.move({ from: m.from, to: m.to, promotion: m.promotion });
  return chess;
}

/** Convert a chess.js verbose move into our flattened record. */
export function toRecord(move: Move): MoveRecord {
  return {
    san: move.san,
    from: move.from,
    to: move.to,
    color: move.color,
    piece: move.piece,
    captured: move.captured,
    promotion: move.promotion as PromotionPiece | undefined,
    fenAfter: move.after,
    isCheck: move.san.includes('+') || move.san.includes('#'),
    isCastle: move.isKingsideCastle() || move.isQueensideCastle(),
    isEnPassant: move.isEnPassant(),
  };
}

/**
 * Validate and apply a move. Returns the applied record, or null if the move is illegal.
 * The given chess instance is mutated only when the move is legal.
 */
export function tryMove(chess: Chess, input: MoveInput): MoveRecord | null {
  try {
    const move = chess.move({ from: input.from, to: input.to, promotion: input.promotion });
    return toRecord(move);
  } catch {
    return null; // chess.js throws on illegal moves
  }
}

/** All legal destination squares for the piece on `square` (empty if none or wrong side). */
export function legalTargets(chess: Chess, square: Square): Square[] {
  const targets = chess.moves({ square, verbose: true }).map((m) => m.to);
  return Array.from(new Set(targets));
}

/** True when moving from→to is a pawn promotion that needs a piece choice. */
export function isPromotionMove(chess: Chess, from: Square, to: Square): boolean {
  return chess.moves({ square: from, verbose: true }).some((m) => m.to === to && !!m.promotion);
}

/** Square of the king of `color` (always present in a legal position). */
export function findKing(chess: Chess, color: Color): Square | null {
  for (const row of chess.board()) {
    for (const cell of row) if (cell && cell.type === 'k' && cell.color === color) return cell.square;
  }
  return null;
}

/** Detects the end of the game from the position alone (mate/stalemate/draw rules). */
export function detectOutcome(chess: Chess): GameOutcome | null {
  if (chess.isCheckmate()) return { kind: 'checkmate', winner: chess.turn() === 'w' ? 'b' : 'w' };
  if (chess.isStalemate()) return { kind: 'stalemate', winner: null };
  if (chess.isInsufficientMaterial()) return { kind: 'insufficient-material', winner: null };
  if (chess.isThreefoldRepetition()) return { kind: 'threefold-repetition', winner: null };
  if (chess.isDrawByFiftyMoves()) return { kind: 'fifty-move-rule', winner: null };
  return null;
}

/** Whether `color` still has mating material (used to decide flag-fall results). */
export function hasMatingMaterial(chess: Chess, color: Color): boolean {
  const pieces = chess.board().flat().filter((p) => p && p.color === color && p.type !== 'k');
  if (pieces.some((p) => p!.type === 'q' || p!.type === 'r' || p!.type === 'p')) return true;
  // Two or more minor pieces can (in principle) mate; a lone bishop or knight cannot.
  return pieces.length >= 2;
}

const VALUES: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** Pieces captured by each side, derived from the move history (promotion-safe). */
export function capturedPieces(history: readonly MoveRecord[]): Record<Color, PieceSymbol[]> {
  const result: Record<Color, PieceSymbol[]> = { w: [], b: [] };
  for (const m of history) if (m.captured) result[m.color].push(m.captured);
  const order: PieceSymbol[] = ['q', 'r', 'b', 'n', 'p'];
  for (const c of ['w', 'b'] as const) result[c].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return result;
}

/** Material balance from White's point of view (positive = White ahead), board-based. */
export function materialBalance(chess: Chess): number {
  let score = 0;
  for (const p of chess.board().flat()) if (p) score += (p.color === 'w' ? 1 : -1) * VALUES[p.type];
  return score;
}

export function pieceValue(type: PieceSymbol): number {
  return VALUES[type];
}

/** Human readable description of an outcome, used by the status panel and game-over screen. */
export function describeOutcome(outcome: GameOutcome): { title: string; detail: string } {
  const side = (c: Color) => (c === 'w' ? 'White' : 'Black');
  switch (outcome.kind) {
    case 'checkmate':
      return { title: 'Checkmate', detail: `${side(outcome.winner!)} wins by checkmate.` };
    case 'resignation':
      return { title: 'Resignation', detail: `${side(outcome.winner === 'w' ? 'b' : 'w')} resigned. ${side(outcome.winner!)} wins.` };
    case 'timeout':
      return outcome.winner
        ? { title: 'Time out', detail: `${side(outcome.winner === 'w' ? 'b' : 'w')} ran out of time. ${side(outcome.winner)} wins.` }
        : { title: 'Draw', detail: 'Time ran out, but the opponent has no mating material.' };
    case 'stalemate':
      return { title: 'Stalemate', detail: 'The side to move has no legal moves and is not in check. Draw.' };
    case 'insufficient-material':
      return { title: 'Draw', detail: 'Neither side has enough material to checkmate.' };
    case 'threefold-repetition':
      return { title: 'Draw', detail: 'The same position occurred three times.' };
    case 'fifty-move-rule':
      return { title: 'Draw', detail: 'Fifty moves by each side without a capture or pawn move.' };
  }
}
