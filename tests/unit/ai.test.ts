import { describe, expect, it, vi } from 'vitest';
import { Chess } from 'chess.js';
import { createAiPlayer, randomLegalMove } from '../../src/ai/aiPlayer';
import { DIFFICULTIES } from '../../src/ai/difficulty';
import { evaluate, searchBestMove } from '../../src/ai/fallbackEngine';
import { goCommand, parseUciMove } from '../../src/ai/uci';

const isLegal = (fen: string, m: { from: string; to: string; promotion?: string }) => {
  try {
    new Chess(fen).move(m);
    return true;
  } catch {
    return false;
  }
};

describe('AI opponent module (UT-47..UT-55)', () => {
  it('UT-47 parses UCI moves including promotion', () => {
    expect(parseUciMove('e2e4')).toEqual({ from: 'e2', to: 'e4', promotion: undefined });
    expect(parseUciMove('e7e8q')).toEqual({ from: 'e7', to: 'e8', promotion: 'q' });
    expect(parseUciMove('(none)')).toBeNull();
  });
  it('UT-48 builds UCI go commands for each difficulty', () => {
    expect(goCommand({ depth: 1 })).toBe('go depth 1');
    expect(goCommand({ depth: 8, movetime: 500 })).toBe('go depth 8 movetime 500');
    expect(goCommand({})).toBe('go depth 10');
  });
  it('UT-49 defines three increasing difficulty levels', () => {
    expect(Object.keys(DIFFICULTIES)).toEqual(['easy', 'medium', 'hard']);
    expect(DIFFICULTIES.easy.skill).toBeLessThan(DIFFICULTIES.medium.skill);
    expect(DIFFICULTIES.medium.skill).toBeLessThan(DIFFICULTIES.hard.skill);
  });
  it('UT-50 fallback engine finds mate in one', () => {
    const fen = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
    expect(searchBestMove(fen, 2)).toMatchObject({ from: 'h5', to: 'f7' });
  });
  it('UT-51 fallback engine wins a hanging queen', () => {
    const fen = '4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1';
    expect(searchBestMove(fen, 2)).toMatchObject({ from: 'd1', to: 'd5' });
  });
  it('UT-52 evaluation is symmetric at the start position', () => {
    expect(evaluate(new Chess())).toBe(0);
  });
  it('UT-53 random move is always legal', () => {
    const fen = new Chess().fen();
    for (let i = 0; i < 20; i++) expect(isLegal(fen, randomLegalMove(fen))).toBe(true);
  });
  it('UT-54 uses the Stockfish engine when available', async () => {
    const bestMove = vi.fn().mockResolvedValue({ from: 'e7', to: 'e5' });
    const ai = createAiPlayer({ engineFactory: () => ({ bestMove, stop: vi.fn(), dispose: vi.fn(), whenReady: () => Promise.resolve() }), rng: () => 0.99 });
    const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
    await expect(ai.getMove(fen, 'hard')).resolves.toEqual({ from: 'e7', to: 'e5' });
    expect(bestMove).toHaveBeenCalledWith(fen, { skill: 20, depth: undefined, movetime: 1500 });
    expect(ai.engineKind()).toBe('stockfish');
  });
  it('UT-55 falls back to the built-in engine when Stockfish fails', async () => {
    const ai = createAiPlayer({ engineFactory: () => ({ bestMove: () => Promise.reject(new Error('crash')), stop: vi.fn(), dispose: vi.fn(), whenReady: () => Promise.resolve() }), rng: () => 0.99 });
    const fen = new Chess().fen();
    const m = await ai.getMove(fen, 'medium');
    expect(isLegal(fen, m)).toBe(true);
    expect(ai.engineKind()).toBe('fallback');
  });
  it('UT-56 easy level sometimes plays a random legal move', async () => {
    const bestMove = vi.fn();
    const ai = createAiPlayer({ engineFactory: () => ({ bestMove, stop: vi.fn(), dispose: vi.fn() }), rng: () => 0.1 });
    const fen = new Chess().fen();
    expect(isLegal(fen, await ai.getMove(fen, 'easy'))).toBe(true);
    expect(bestMove).not.toHaveBeenCalled();
  });
});
