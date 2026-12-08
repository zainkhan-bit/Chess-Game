import { describe, expect, it } from 'vitest';
import { canUndo, createGame, gameReducer, isAiTurn, sideToMove, type GameAction, type GameConfig, type GameState } from '../../src/state/gameReducer';

const pvp: GameConfig = { mode: 'pvp', difficulty: 'medium', humanColor: 'w', players: { w: 'A', b: 'B' }, timeControlMinutes: 0 };
const pvc: GameConfig = { ...pvp, mode: 'pvc' };
const run = (s: GameState, ...actions: GameAction[]) => actions.reduce(gameReducer, s);
const mv = (from: string, to: string, promotion?: 'q' | 'r' | 'b' | 'n'): GameAction => ({ type: 'MOVE', move: { from, to, promotion } as never });

describe('Game state reducer (UT-36..UT-46)', () => {
  it('UT-36 starts a new game with white to move and an empty history', () => {
    const s = createGame(pvp);
    expect(s.history).toEqual([]);
    expect(sideToMove(s)).toBe('w');
    expect(s.clocks).toBeNull();
  });
  it('UT-37 applies legal moves and alternates turns', () => {
    const s = run(createGame(pvp), mv('e2', 'e4'), mv('e7', 'e5'));
    expect(s.history.map((m) => m.san)).toEqual(['e4', 'e5']);
    expect(sideToMove(s)).toBe('w');
  });
  it('UT-38 ignores illegal moves (state unchanged)', () => {
    const s0 = createGame(pvp);
    expect(gameReducer(s0, mv('e2', 'e5'))).toBe(s0);
  });
  it('UT-39 records checkmate and blocks further moves', () => {
    const s = run(createGame(pvp), mv('f2', 'f3'), mv('e7', 'e5'), mv('g2', 'g4'), mv('d8', 'h4'));
    expect(s.outcome).toEqual({ kind: 'checkmate', winner: 'b' });
    expect(gameReducer(s, mv('a2', 'a3'))).toBe(s);
    expect(canUndo(s)).toBe(false);
  });
  it('UT-40 undo in PvP removes exactly one ply', () => {
    const s = run(createGame(pvp), mv('e2', 'e4'), mv('e7', 'e5'), { type: 'UNDO' });
    expect(s.history.map((m) => m.san)).toEqual(['e4']);
  });
  it('UT-41 undo in PvC removes the AI reply and the human move', () => {
    const s = run(createGame(pvc), mv('e2', 'e4'), mv('e7', 'e5'), { type: 'UNDO' });
    expect(s.history).toEqual([]);
    expect(isAiTurn(s)).toBe(false);
  });
  it('UT-42 undo is unavailable before the human has moved', () => {
    const asBlack = createGame({ ...pvc, humanColor: 'b' });
    const afterAi = gameReducer(asBlack, mv('e2', 'e4'));
    expect(isAiTurn(asBlack)).toBe(true);
    expect(canUndo(afterAi)).toBe(false);
    expect(afterAi.orientation).toBe('b');
  });
  it('UT-43 restart keeps the configuration and clears the board', () => {
    const s = run(createGame(pvp), mv('e2', 'e4'), { type: 'RESTART' });
    expect(s.history).toEqual([]);
    expect(s.config).toEqual(pvp);
    expect(s.gameId).toBe(2);
  });
  it('UT-44 resignation gives the win to the opponent', () => {
    const s = run(createGame(pvp), mv('e2', 'e4'), { type: 'RESIGN', color: 'b' });
    expect(s.outcome).toEqual({ kind: 'resignation', winner: 'w' });
  });
  it('UT-45 clock ticks for the side to move and flags on timeout', () => {
    let s = createGame({ ...pvp, timeControlMinutes: 5 });
    s = gameReducer(s, { type: 'TICK', elapsedMs: 1000 });
    expect(s.clocks!.w).toBe(300000); // clock starts after White's first move
    s = run(s, mv('e2', 'e4'), { type: 'TICK', elapsedMs: 1500 });
    expect(s.clocks!.b).toBe(298500);
    s = gameReducer(s, { type: 'TICK', elapsedMs: 400000 });
    expect(s.outcome).toEqual({ kind: 'timeout', winner: 'w' });
  });
  it('UT-46 flip toggles the orientation', () => {
    expect(run(createGame(pvp), { type: 'FLIP' }).orientation).toBe('b');
  });
});
