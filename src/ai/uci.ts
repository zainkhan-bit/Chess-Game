import type { MoveInput, PromotionPiece, Square } from '../core/types';

/** Parse a UCI long-algebraic move such as "e2e4" or "e7e8q". */
export function parseUciMove(uci: string): MoveInput | null {
  const m = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(uci.trim());
  if (!m) return null;
  return { from: m[1] as Square, to: m[2] as Square, promotion: m[3] as PromotionPiece | undefined };
}

/** Build the UCI "go" command for a search limit. */
export function goCommand(limits: { depth?: number; movetime?: number }): string {
  const parts = ['go'];
  if (limits.depth) parts.push('depth', String(limits.depth));
  if (limits.movetime) parts.push('movetime', String(limits.movetime));
  if (parts.length === 1) parts.push('depth', '10');
  return parts.join(' ');
}
