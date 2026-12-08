import type { Color, Square } from '../../core/types';

export const FILES = 'abcdefgh';

/** Display (row, col) with row 0 at the top -> board square, honouring orientation. */
export function squareAt(row: number, col: number, orientation: Color): Square {
  const file = orientation === 'w' ? col : 7 - col;
  const rank = orientation === 'w' ? 8 - row : row + 1;
  return `${FILES[file]}${rank}` as Square;
}

/** Board square -> display (row, col). */
export function displayPos(square: Square, orientation: Color): { row: number; col: number } {
  const file = FILES.indexOf(square[0]);
  const rank = Number(square[1]);
  return orientation === 'w' ? { row: 8 - rank, col: file } : { row: rank - 1, col: 7 - file };
}

export function isLightSquare(square: Square): boolean {
  const file = FILES.indexOf(square[0]);
  const rank = Number(square[1]);
  return (file + rank) % 2 === 1;
}

/** Square under a point given in board-relative pixels (null when outside the board). */
export function squareFromPoint(x: number, y: number, boardSize: number, orientation: Color): Square | null {
  if (x < 0 || y < 0 || x >= boardSize || y >= boardSize) return null;
  const sq = boardSize / 8;
  return squareAt(Math.floor(y / sq), Math.floor(x / sq), orientation);
}
