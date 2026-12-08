import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { toRecord } from '../../src/core/chessRules';
import { trackPieces } from '../../src/core/pieceTracking';

const history = (sans: string[], fen?: string) => {
  const c = new Chess(fen);
  return sans.map((s) => toRecord(c.move(s)));
};

describe('Piece tracking for animation (UT-30..UT-33)', () => {
  it('UT-30 starts with 32 pieces with unique ids', () => {
    const p = trackPieces([]);
    expect(p).toHaveLength(32);
    expect(new Set(p.map((x) => x.id)).size).toBe(32);
  });
  it('UT-31 keeps a piece id when it moves and removes captured pieces', () => {
    const p = trackPieces(history(['e4', 'd5', 'exd5']));
    expect(p).toHaveLength(31);
    expect(p.find((x) => x.square === 'd5')?.id).toBe('wp-e2');
  });
  it('UT-32 moves the rook when castling', () => {
    const p = trackPieces(history(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'O-O']));
    expect(p.find((x) => x.square === 'f1')?.id).toBe('wr-h1');
    expect(p.find((x) => x.square === 'g1')?.id).toBe('wk-e1');
  });
  it('UT-33 handles en passant and promotion', () => {
    const ep = trackPieces(history(['e4', 'a6', 'e5', 'd5', 'exd6']));
    expect(ep.find((x) => x.square === 'd5')).toBeUndefined();
    expect(ep).toHaveLength(31);
    const promo = trackPieces(history(['h4', 'g5', 'hxg5', 'Nf6', 'gxf6', 'h5', 'fxe7', 'h4', 'exd8=N']));
    const n = promo.find((x) => x.square === 'd8')!;
    expect(n.type).toBe('n');
    expect(n.id).toBe('wp-h2');
  });
});
