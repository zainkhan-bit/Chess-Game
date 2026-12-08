import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { capturedPieces, describeOutcome, detectOutcome, findKing, hasMatingMaterial, isPromotionMove, legalTargets, materialBalance, replay, START_FEN, tryMove } from '../../src/core/chessRules';
import type { MoveInput, Square } from '../../src/core/types';

const sorted = (s: Square[]) => [...s].sort();
const play = (sans: string[], fen = START_FEN) => {
  const c = new Chess(fen);
  sans.forEach((s) => c.move(s));
  return c;
};

describe('Piece movement (UT-01..UT-07)', () => {
  it('UT-01 pawn moves one or two squares from its start square', () => {
    expect(sorted(legalTargets(new Chess(), 'e2'))).toEqual(['e3', 'e4']);
  });
  it('UT-02 pawn moves only one square after leaving the start rank and captures diagonally', () => {
    const c = new Chess('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1');
    expect(sorted(legalTargets(c, 'e4'))).toEqual(['d5', 'e5']);
  });
  it('UT-03 knight moves in an L-shape and jumps over pieces', () => {
    expect(sorted(legalTargets(new Chess(), 'g1'))).toEqual(['f3', 'h3']);
    const c = new Chess('4k3/8/8/8/3N4/8/8/4K3 w - - 0 1');
    expect(legalTargets(c, 'd4')).toHaveLength(8);
  });
  it('UT-04 bishop moves diagonally until blocked', () => {
    const c = new Chess('4k3/8/8/8/3B4/8/8/4K3 w - - 0 1');
    expect(legalTargets(c, 'd4')).toHaveLength(13);
    expect(legalTargets(c, 'd4')).not.toContain('d5');
  });
  it('UT-05 rook moves along ranks and files', () => {
    const c = new Chess('4k3/8/8/8/3R4/8/8/4K3 w - - 0 1');
    expect(legalTargets(c, 'd4')).toHaveLength(14);
  });
  it('UT-06 queen combines rook and bishop movement', () => {
    const c = new Chess('4k3/8/8/8/3Q4/8/8/4K3 w - - 0 1');
    expect(legalTargets(c, 'd4')).toHaveLength(27);
  });
  it('UT-07 king moves one square and never into check', () => {
    const c = new Chess('4k3/8/8/8/8/8/3r4/4K3 w - - 0 1');
    // d1,e2,f1,f2 are attacked by the rook on d2 except capturing it on d2
    expect(sorted(legalTargets(c, 'e1'))).toEqual(['d2', 'f1']);
  });
});

describe('Legal move validation (UT-08..UT-11)', () => {
  it('UT-08 accepts a legal move and updates the position', () => {
    const c = new Chess();
    const r = tryMove(c, { from: 'e2', to: 'e4' });
    expect(r?.san).toBe('e4');
    expect(c.turn()).toBe('b');
  });
  it('UT-09 rejects an illegal move without changing the position', () => {
    const c = new Chess();
    expect(tryMove(c, { from: 'e2', to: 'e5' })).toBeNull();
    expect(tryMove(c, { from: 'e7', to: 'e5' })).toBeNull(); // wrong side
    expect(tryMove(c, { from: 'b1', to: 'd2' })).toBeNull(); // own pawn on d2
    expect(c.fen()).toBe(START_FEN);
  });
  it('UT-10 rejects moves that leave the own king in check (pinned piece)', () => {
    const c = new Chess('4k3/4r3/8/8/8/8/4B3/4K3 w - - 0 1');
    expect(legalTargets(c, 'e2')).toEqual([]);
    expect(tryMove(c, { from: 'e2', to: 'd3' })).toBeNull();
  });
  it('UT-11 only offers moves of the side to move', () => {
    expect(legalTargets(new Chess(), 'e7')).toEqual([]);
  });
});

describe('Check, checkmate and stalemate (UT-12..UT-15)', () => {
  it('UT-12 detects check and the king square', () => {
    const c = play(['e4', 'f5', 'Qh5+']);
    expect(c.inCheck()).toBe(true);
    expect(findKing(c, 'b')).toBe('e8');
    expect(detectOutcome(c)).toBeNull();
    expect(sorted(c.moves())).toEqual(['g6']);
  });
  it("UT-13 detects checkmate (Fool's mate) with the correct winner", () => {
    const c = play(['f3', 'e5', 'g4', 'Qh4#']);
    expect(detectOutcome(c)).toEqual({ kind: 'checkmate', winner: 'b' });
  });
  it("UT-14 detects checkmate (Scholar's mate)", () => {
    const c = play(['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#']);
    expect(detectOutcome(c)).toEqual({ kind: 'checkmate', winner: 'w' });
    expect(describeOutcome(detectOutcome(c)!).detail).toMatch(/White wins/);
  });
  it('UT-15 detects stalemate as a draw', () => {
    const c = new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
    expect(c.inCheck()).toBe(false);
    expect(detectOutcome(c)).toEqual({ kind: 'stalemate', winner: null });
  });
});

describe('Special moves (UT-16..UT-22)', () => {
  const castleFen = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
  it('UT-16 kingside and queenside castling move king and rook', () => {
    const c = new Chess(castleFen);
    expect(legalTargets(c, 'e1')).toEqual(expect.arrayContaining(['g1', 'c1']));
    const r = tryMove(c, { from: 'e1', to: 'g1' })!;
    expect(r.isCastle).toBe(true);
    expect(c.get('f1')?.type).toBe('r');
    expect(c.get('h1')).toBeFalsy();
    const r2 = tryMove(c, { from: 'e8', to: 'c8' })!;
    expect(r2.san).toBe('O-O-O');
    expect(c.get('d8')?.type).toBe('r');
  });
  it('UT-17 castling is illegal after the king has moved', () => {
    const c = new Chess(castleFen);
    ['Kf1', 'a6', 'Ke1', 'a5'].forEach((m) => c.move(m));
    expect(legalTargets(c, 'e1')).not.toContain('g1');
    expect(legalTargets(c, 'e1')).not.toContain('c1');
  });
  it('UT-18 castling is illegal through an attacked square or out of check', () => {
    const through = new Chess('4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1'); // f1 attacked... rook on f2 attacks f1
    expect(legalTargets(through, 'e1')).not.toContain('g1');
    const inCheck = new Chess('4k3/8/8/8/8/8/4r3/R3K2R w KQ - 0 1');
    expect(legalTargets(inCheck, 'e1')).not.toContain('g1');
    expect(legalTargets(inCheck, 'e1')).not.toContain('c1');
  });
  it('UT-19 en passant capture removes the passed pawn', () => {
    const c = play(['e4', 'a6', 'e5', 'd5']);
    expect(legalTargets(c, 'e5')).toContain('d6');
    const r = tryMove(c, { from: 'e5', to: 'd6' })!;
    expect(r.isEnPassant).toBe(true);
    expect(r.captured).toBe('p');
    expect(c.get('d5')).toBeFalsy();
  });
  it('UT-20 en passant is only available immediately', () => {
    const c = play(['e4', 'a6', 'e5', 'd5', 'Nf3', 'a5']);
    expect(legalTargets(c, 'e5')).not.toContain('d6');
  });
  it('UT-21 pawn promotion to each piece type', () => {
    for (const p of ['q', 'r', 'b', 'n'] as const) {
      const c = new Chess('8/4P3/8/8/8/k7/8/4K3 w - - 0 1');
      expect(isPromotionMove(c, 'e7', 'e8')).toBe(true);
      const r = tryMove(c, { from: 'e7', to: 'e8', promotion: p })!;
      expect(r.promotion).toBe(p);
      expect(c.get('e8')?.type).toBe(p);
    }
  });
  it('UT-22 promotion with capture and non-promotion moves are distinguished', () => {
    const c = new Chess('3r4/4P3/8/8/8/k7/8/4K3 w - - 0 1');
    expect(isPromotionMove(c, 'e7', 'd8')).toBe(true);
    expect(isPromotionMove(new Chess(), 'e2', 'e4')).toBe(false);
    const r = tryMove(c, { from: 'e7', to: 'd8', promotion: 'q' })!;
    expect(r.captured).toBe('r');
    expect(r.san).toBe('exd8=Q');
  });
});

describe('Draw conditions (UT-23..UT-26)', () => {
  it('UT-23 insufficient material: K v K, K+B v K, K+N v K', () => {
    for (const fen of ['8/8/8/4k3/8/8/8/4K3 w - - 0 1', '8/8/8/4k3/8/8/8/3BK3 w - - 0 1', '8/8/8/4k3/8/8/8/3NK3 w - - 0 1']) {
      expect(detectOutcome(new Chess(fen))?.kind).toBe('insufficient-material');
    }
    expect(detectOutcome(new Chess('8/8/8/4k3/8/8/8/3RK3 w - - 0 1'))).toBeNull();
  });
  it('UT-24 threefold repetition', () => {
    const c = play(['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8']);
    expect(detectOutcome(c)).toEqual({ kind: 'threefold-repetition', winner: null });
  });
  it('UT-25 fifty-move rule', () => {
    const c = new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 99 80');
    c.move('Ra2');
    expect(detectOutcome(c)).toEqual({ kind: 'fifty-move-rule', winner: null });
  });
  it('UT-26 mating material used for flag-fall decisions', () => {
    expect(hasMatingMaterial(new Chess('4k3/8/8/8/8/8/8/3NK3 w - - 0 1'), 'w')).toBe(false);
    expect(hasMatingMaterial(new Chess('4k3/8/8/8/8/8/P7/4K3 w - - 0 1'), 'w')).toBe(true);
    expect(hasMatingMaterial(new Chess('4k3/8/8/8/8/8/8/2BNK3 w - - 0 1'), 'w')).toBe(true);
  });
});

describe('History helpers (UT-27..UT-29)', () => {
  it('UT-27 replay rebuilds the same position as playing the moves', () => {
    const moves: MoveInput[] = [{ from: 'e2', to: 'e4' }, { from: 'e7', to: 'e5' }, { from: 'g1', to: 'f3' }];
    expect(replay(moves).fen()).toBe(play(['e4', 'e5', 'Nf3']).fen());
  });
  it('UT-28 captured pieces and material balance', () => {
    const c = new Chess();
    const hist = ['e4', 'd5', 'exd5', 'Qxd5'].map((s) => {
      const m = c.move(s);
      return { color: m.color, captured: m.captured } as never;
    });
    expect(capturedPieces(hist)).toEqual({ w: ['p'], b: ['p'] });
    expect(materialBalance(c)).toBe(0);
  });
  it('UT-29 every outcome has a human readable description', () => {
    const kinds = ['checkmate', 'stalemate', 'insufficient-material', 'threefold-repetition', 'fifty-move-rule', 'resignation', 'timeout'] as const;
    for (const kind of kinds) expect(describeOutcome({ kind, winner: kind === 'checkmate' || kind === 'resignation' ? 'w' : null }).title).toBeTruthy();
  });
});
