/** Shared domain types for the chess application. */
import type { Color, PieceSymbol, Square } from 'chess.js';

export type { Color, PieceSymbol, Square };

export type GameMode = 'pvp' | 'pvc' | 'online';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type PromotionPiece = 'q' | 'r' | 'b' | 'n';

/** High-level state of a game, derived from the position plus external events (resign, timeout). */
export type GameOutcomeKind =
  | 'checkmate'
  | 'stalemate'
  | 'insufficient-material'
  | 'threefold-repetition'
  | 'fifty-move-rule'
  | 'resignation'
  | 'timeout';

export interface GameOutcome {
  kind: GameOutcomeKind;
  /** Winning colour, or null for a draw. */
  winner: Color | null;
}

/** A move in the history, flattened from chess.js verbose moves. */
export interface MoveRecord {
  san: string;
  from: Square;
  to: Square;
  color: Color;
  piece: PieceSymbol;
  captured?: PieceSymbol;
  promotion?: PromotionPiece;
  /** Position after the move. */
  fenAfter: string;
  isCheck: boolean;
  isCastle: boolean;
  isEnPassant: boolean;
}

/** A piece on the board with a stable identity used for movement animation. */
export interface TrackedPiece {
  id: string;
  type: PieceSymbol;
  color: Color;
  square: Square;
}

export interface MoveInput {
  from: Square;
  to: Square;
  promotion?: PromotionPiece;
}
