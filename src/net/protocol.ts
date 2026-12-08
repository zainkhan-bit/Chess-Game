/**
 * Online play – message protocol and join codes.
 *
 * Two browsers talk directly (WebRTC data channel via PeerJS). The host creates a game and
 * gets a short join code; the guest types the code to connect. Only *moves* are exchanged:
 * each side validates every incoming move with its own rules engine, so a tampered client
 * cannot put an illegal position on the other player's board.
 */
import type { Color, MoveInput } from '../core/types';

export const PROTOCOL_VERSION = 1;

export type NetMessage =
  /** Guest → host: first message after connecting. */
  | { type: 'hello'; version: number; name: string }
  /** Host → guest: game setup. `guestColor` is the colour the guest plays. */
  | { type: 'start'; version: number; hostName: string; guestColor: Color; game: number }
  /** A move; `ply` is the index it must occupy in the move list (0 = White's first move). */
  | { type: 'move'; game: number; ply: number; move: MoveInput }
  | { type: 'resign'; game: number }
  /** Start a new game (rematch). The receiver plays the opposite of `senderColor`. */
  | { type: 'rematch'; game: number; senderColor: Color }
  | { type: 'bye' }
  /** Heartbeat, so a vanished opponent (closed laptop, lost network) is noticed. */
  | { type: 'ping' };

/** Unambiguous characters only (no 0/O, 1/I/L). */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 6;

export function generateCode(rng: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) code += ALPHABET[Math.floor(rng() * ALPHABET.length)];
  return code;
}

/** Uppercases, strips spaces/dashes; returns null if the result is not a valid code. */
export function normalizeCode(input: string): string | null {
  const code = input.toUpperCase().replace(/[\s-]/g, '');
  if (code.length !== CODE_LENGTH) return null;
  for (const ch of code) if (!ALPHABET.includes(ch)) return null;
  return code;
}

/** PeerJS id used by the host for a given code (namespaced to avoid clashes with other apps). */
export const peerIdForCode = (code: string) => `royal-gambit-v${PROTOCOL_VERSION}-${code}`;

/** Runtime validation of untrusted incoming data. */
export function parseMessage(data: unknown): NetMessage | null {
  if (!data || typeof data !== 'object') return null;
  const m = data as Record<string, unknown>;
  const isColor = (c: unknown) => c === 'w' || c === 'b';
  const isInt = (n: unknown) => Number.isInteger(n) && (n as number) >= 0;
  const isSq = (s: unknown) => typeof s === 'string' && /^[a-h][1-8]$/.test(s);
  switch (m.type) {
    case 'hello':
      return typeof m.name === 'string' && isInt(m.version) ? { type: 'hello', version: m.version as number, name: m.name.slice(0, 20) } : null;
    case 'start':
      return typeof m.hostName === 'string' && isColor(m.guestColor) && isInt(m.version) && isInt(m.game)
        ? { type: 'start', version: m.version as number, hostName: m.hostName.slice(0, 20), guestColor: m.guestColor as Color, game: m.game as number }
        : null;
    case 'move': {
      const mv = m.move as Record<string, unknown> | undefined;
      if (!isInt(m.game) || !isInt(m.ply) || !mv || !isSq(mv.from) || !isSq(mv.to)) return null;
      if (mv.promotion !== undefined && !['q', 'r', 'b', 'n'].includes(mv.promotion as string)) return null;
      const move: MoveInput = { from: mv.from as MoveInput['from'], to: mv.to as MoveInput['to'] };
      if (mv.promotion) move.promotion = mv.promotion as MoveInput['promotion'];
      return { type: 'move', game: m.game as number, ply: m.ply as number, move };
    }
    case 'resign':
      return isInt(m.game) ? { type: 'resign', game: m.game as number } : null;
    case 'rematch':
      return isInt(m.game) && isColor(m.senderColor) ? { type: 'rematch', game: m.game as number, senderColor: m.senderColor as Color } : null;
    case 'bye':
      return { type: 'bye' };
    case 'ping':
      return { type: 'ping' };
    default:
      return null;
  }
}
