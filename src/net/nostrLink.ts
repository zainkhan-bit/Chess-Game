/**
 * Second matchmaking route for online play: Trystero over public Nostr relays.
 * Both players join a room named after the join code; Trystero uses several independent
 * relays at once to exchange the WebRTC offer/answer, so no single server has to be up.
 * Moves then travel over the direct WebRTC data channel, exactly like the PeerJS route.
 * Set VITE_NOSTR_RELAYS (comma-separated wss:// URLs) to use specific relays.
 */
import { joinRoom, type Room } from 'trystero';
import { BaseLink, type Link } from './link';
import type { NetMessage } from './protocol';

const APP_ID = 'royal-gambit-chess-v1';

/** Free TURN relays published with PeerJS; used when a direct connection is impossible. */
export const TURN_SERVERS = [
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' },
];

function roomConfig() {
  const relays = (import.meta.env.VITE_NOSTR_RELAYS as string | undefined)?.split(',').map((s) => s.trim()).filter(Boolean);
  return {
    appId: APP_ID,
    maxUsers: 2,
    identity: 'none' as const,
    turnConfig: TURN_SERVERS,
    relayConfig: { warnOnRelayFailure: false, ...(relays?.length ? { urls: relays, redundancy: relays.length } : {}) },
  };
}

class NostrLink extends BaseLink {
  private room: Room;
  private sendAction: (data: NetMessage, options?: { target?: string }) => Promise<void>;
  private peerId: string;
  constructor(room: Room, peerId: string) {
    super();
    this.room = room;
    this.peerId = peerId;
    const action = room.makeAction<NetMessage>('msg');
    this.sendAction = action.send as typeof this.sendAction;
    action.onMessage((data, ctx) => {
      if ((ctx as { peerId?: string }).peerId !== this.peerId) return; // only our opponent
      this.receive(data);
      if ((data as { type?: string })?.type === 'bye') this.markClosed();
    });
    room.onPeerLeave(({ peerId: left }) => {
      if (left === this.peerId) this.markClosed();
    });
    this.keepAlive();
  }
  send(msg: NetMessage) {
    if (!this.closed) void this.sendAction(msg, { target: this.peerId }).catch(() => undefined);
  }
  protected shutdown() {
    setTimeout(() => void this.room.leave().catch(() => undefined), 150);
  }
}

/** Host side: wait in the room for the first opponent. */
export function hostViaNostr(code: string): { opponent: Promise<Link>; cancel(): void } {
  const room = joinRoom(roomConfig(), code);
  let done = false;
  const opponent = new Promise<Link>((resolve) => {
    room.onPeerJoin(({ peerId }) => {
      if (done) return;
      done = true;
      resolve(new NostrLink(room, peerId));
    });
  });
  return {
    opponent,
    cancel: () => {
      if (!done) void room.leave().catch(() => undefined);
      done = true;
    },
  };
}

/** Guest side: join the room and wait for the host to appear. */
export function joinViaNostr(code: string, timeoutMs: number): { link: Promise<Link>; cancel(): void } {
  const room = joinRoom(roomConfig(), code);
  let done = false;
  let timer: ReturnType<typeof setTimeout>;
  const link = new Promise<Link>((resolve, reject) => {
    timer = setTimeout(() => {
      if (done) return;
      done = true;
      void room.leave().catch(() => undefined);
      reject(new Error('timeout'));
    }, timeoutMs);
    room.onPeerJoin(({ peerId }) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(new NostrLink(room, peerId));
    });
  });
  return {
    link,
    cancel: () => {
      clearTimeout(timer);
      if (!done) void room.leave().catch(() => undefined);
      done = true;
    },
  };
}
