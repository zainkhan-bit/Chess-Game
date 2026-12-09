import { describe, expect, it } from 'vitest';
import { createMemoryLinkPair } from '../../src/net/link';
import { generateCode, normalizeCode, parseMessage, peerIdForCode } from '../../src/net/protocol';
import { canUndo, createGame, gameReducer, isRemoteTurn, type GameConfig } from '../../src/state/gameReducer';
import { hasSavedGame, loadSavedGame, saveGame } from '../../src/state/persistence';

const online = (humanColor: 'w' | 'b'): GameConfig => ({ mode: 'online', difficulty: 'medium', humanColor, players: { w: 'A', b: 'B' }, timeControlMinutes: 0 });

describe('Online play', () => {
  it('UT-62 join codes are 6 unambiguous characters and normalise user input', () => {
    for (let i = 0; i < 200; i++) expect(generateCode()).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
    expect(normalizeCode(' k7q-2mx ')).toBe('K7Q2MX');
    expect(normalizeCode('K7Q2M')).toBeNull(); // too short
    expect(normalizeCode('K7Q2M0')).toBeNull(); // 0 is not used
    expect(peerIdForCode('K7Q2MX')).toBe('royal-gambit-v1-K7Q2MX');
  });

  it('UT-63 incoming messages are validated and malformed ones rejected', () => {
    expect(parseMessage({ type: 'move', game: 0, ply: 0, move: { from: 'e2', to: 'e4' } })).toEqual({ type: 'move', game: 0, ply: 0, move: { from: 'e2', to: 'e4' } });
    expect(parseMessage({ type: 'move', game: 0, ply: 0, move: { from: 'e2', to: 'e9' } })).toBeNull();
    expect(parseMessage({ type: 'move', game: 0, ply: -1, move: { from: 'e2', to: 'e4' } })).toBeNull();
    expect(parseMessage({ type: 'move', game: 0, ply: 0, move: { from: 'e7', to: 'e8', promotion: 'k' } })).toBeNull();
    expect(parseMessage({ type: 'start', version: 1, hostName: 'x'.repeat(50), guestColor: 'b', game: 0 })).toMatchObject({ hostName: 'x'.repeat(20) });
    expect(parseMessage({ type: 'nonsense' })).toBeNull();
    expect(parseMessage('e2e4')).toBeNull();
  });

  it('UT-64 the local player cannot move on the remote turn and cannot undo', () => {
    let s = createGame(online('b'));
    expect(s.orientation).toBe('b');
    expect(isRemoteTurn(s)).toBe(true);
    s = gameReducer(s, { type: 'MOVE', move: { from: 'e2', to: 'e4' } }); // remote move arrives
    expect(isRemoteTurn(s)).toBe(false);
    expect(canUndo(s)).toBe(false);
    expect(gameReducer(s, { type: 'UNDO' })).toBe(s);
  });

  it('UT-65 online games are never saved and do not delete an earlier saved game', () => {
    localStorage.clear();
    let pvp = createGame({ ...online('w'), mode: 'pvp' });
    pvp = gameReducer(pvp, { type: 'MOVE', move: { from: 'd2', to: 'd4' } });
    saveGame(pvp);
    let net = createGame(online('w'));
    net = gameReducer(net, { type: 'MOVE', move: { from: 'e2', to: 'e4' } });
    saveGame(net);
    expect(hasSavedGame()).toBe(true);
    expect(loadSavedGame()!.history[0].san).toBe('d4');
  });

  it('UT-66 link delivers messages in order, buffers early ones (safe to unsubscribe in the handler) and reports closing', async () => {
    const [a, b] = createMemoryLinkPair();
    a.send({ type: 'resign', game: 1 });
    a.send({ type: 'move', game: 1, ply: 0, move: { from: 'e2', to: 'e4' } });
    await Promise.resolve();
    const got: string[] = [];
    const off = b.onMessage((m) => {
      got.push(m.type);
      off(); // unsubscribing inside the handler must be safe; the rest stays buffered
    });
    await Promise.resolve();
    expect(got).toEqual(['resign']);
    b.onMessage((m) => got.push(m.type));
    await Promise.resolve();
    expect(got).toEqual(['resign', 'move']);
    let closed = false;
    b.onClose(() => (closed = true));
    a.close();
    await Promise.resolve();
    expect(closed).toBe(true);
  });
});
