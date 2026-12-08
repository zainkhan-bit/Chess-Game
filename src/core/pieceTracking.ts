/**
 * Animation support: gives every piece a stable identity so the UI can animate it
 * from its old square to its new one (instead of re-rendering a new piece).
 * Pure function of the move history, so undo/redo and resume "just work".
 */
import { Chess } from 'chess.js';
import type { MoveRecord, Square, TrackedPiece } from './types';
import { START_FEN } from './chessRules';

export function trackPieces(history: readonly MoveRecord[], startFen: string = START_FEN): TrackedPiece[] {
  const start = new Chess(startFen);
  const bySquare = new Map<Square, TrackedPiece>();
  for (const cell of start.board().flat()) {
    if (cell) bySquare.set(cell.square, { id: `${cell.color}${cell.type}-${cell.square}`, type: cell.type, color: cell.color, square: cell.square });
  }
  for (const m of history) {
    const mover = bySquare.get(m.from);
    if (!mover) continue; // defensive: history should always be consistent
    bySquare.delete(m.from);
    if (m.isEnPassant) {
      const capturedSq = (m.to[0] + m.from[1]) as Square; // pawn sits beside the mover
      bySquare.delete(capturedSq);
    } else {
      bySquare.delete(m.to);
    }
    bySquare.set(m.to, { ...mover, square: m.to, type: m.promotion ?? mover.type });
    if (m.isCastle) {
      const rank = m.from[1];
      const kingSide = m.to[0] === 'g';
      const rookFrom = ((kingSide ? 'h' : 'a') + rank) as Square;
      const rookTo = ((kingSide ? 'f' : 'd') + rank) as Square;
      const rook = bySquare.get(rookFrom);
      if (rook) {
        bySquare.delete(rookFrom);
        bySquare.set(rookTo, { ...rook, square: rookTo });
      }
    }
  }
  return Array.from(bySquare.values());
}
