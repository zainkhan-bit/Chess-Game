/** Move-history helpers: pair plies into numbered rows and export PGN. */
import type { MoveRecord } from './types';

export interface MoveRow {
  number: number;
  white?: { san: string; ply: number };
  black?: { san: string; ply: number };
}

export function toMoveRows(history: readonly MoveRecord[]): MoveRow[] {
  const rows: MoveRow[] = [];
  history.forEach((m, ply) => {
    const number = Math.floor(ply / 2) + 1;
    if (m.color === 'w') rows.push({ number, white: { san: m.san, ply } });
    else {
      if (!rows.length || rows[rows.length - 1].black) rows.push({ number });
      rows[rows.length - 1].black = { san: m.san, ply };
    }
  });
  return rows;
}

export function toPgn(history: readonly MoveRecord[], tags: Record<string, string> = {}): string {
  const header = Object.entries(tags).map(([k, v]) => `[${k} "${v.replace(/"/g, "'")}"]`).join('\n');
  const body = toMoveRows(history)
    .map((r) => `${r.number}.${r.white ? ' ' + r.white.san : '..'}${r.black ? ' ' + r.black.san : ''}`)
    .join(' ');
  return (header ? header + '\n\n' : '') + body;
}
