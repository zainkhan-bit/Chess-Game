import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { toRecord } from '../../src/core/chessRules';
import { toMoveRows, toPgn } from '../../src/core/notation';

describe('Move history notation (UT-34..UT-35)', () => {
  const c = new Chess();
  const h = ['e4', 'e5', 'Nf3'].map((s) => toRecord(c.move(s)));
  it('UT-34 pairs plies into numbered rows', () => {
    expect(toMoveRows(h)).toEqual([
      { number: 1, white: { san: 'e4', ply: 0 }, black: { san: 'e5', ply: 1 } },
      { number: 2, white: { san: 'Nf3', ply: 2 } },
    ]);
  });
  it('UT-35 exports PGN with tags', () => {
    expect(toPgn(h, { White: 'Zain', Black: 'Sameer' })).toBe('[White "Zain"]\n[Black "Sameer"]\n\n1. e4 e5 2. Nf3');
  });
});
