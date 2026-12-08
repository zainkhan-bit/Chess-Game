/**
 * PeerJS implementation of `Link`: host a game under a join code, or join one by code.
 * By default the free public PeerJS cloud server is used for signalling; set VITE_PEER_HOST
 * (and optionally VITE_PEER_PORT, VITE_PEER_PATH, VITE_PEER_SECURE) to use your own PeerServer.
 */
import Peer, { type DataConnection, type PeerOptions } from 'peerjs';
import { BaseLink, type Link } from './link';
import { generateCode, peerIdForCode, type NetMessage } from './protocol';

const CONNECT_TIMEOUT_MS = 20_000;
const HEARTBEAT_MS = 3_000;
/** No message for this long means the opponent is gone. */
const SILENCE_LIMIT_MS = 12_000;

function peerOptions(): PeerOptions {
  const env = import.meta.env;
  const opts: PeerOptions = { debug: 0 };
  if (env.VITE_PEER_HOST) {
    opts.host = env.VITE_PEER_HOST;
    if (env.VITE_PEER_PORT) opts.port = Number(env.VITE_PEER_PORT);
    if (env.VITE_PEER_PATH) opts.path = env.VITE_PEER_PATH;
    opts.secure = env.VITE_PEER_SECURE ? env.VITE_PEER_SECURE === 'true' : location.protocol === 'https:';
  }
  return opts;
}

class PeerLink extends BaseLink {
  private peer: Peer;
  private conn: DataConnection;
  constructor(peer: Peer, conn: DataConnection) {
    super();
    this.peer = peer;
    this.conn = conn;
    conn.on('data', (d) => {
      this.receive(d);
      if ((d as { type?: string })?.type === 'bye') this.markClosed();
    });
    conn.on('close', () => this.markClosed());
    conn.on('error', () => this.markClosed());
    peer.on('error', (e) => {
      if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-closed') return; // data channel may still work
      this.markClosed();
    });
    // Say goodbye when the tab closes, and watch for silence if it could not.
    const onPageHide = () => this.close();
    window.addEventListener('pagehide', onPageHide);
    const heartbeat = setInterval(() => {
      if (this.closed) return;
      this.send({ type: 'ping' });
      if (Date.now() - this.lastSeen > SILENCE_LIMIT_MS) {
        this.shutdown();
        this.markClosed();
      }
    }, HEARTBEAT_MS);
    this.onClose(() => {
      clearInterval(heartbeat);
      window.removeEventListener('pagehide', onPageHide);
    });
  }
  send(msg: NetMessage) {
    if (!this.closed && this.conn.open) this.conn.send(msg);
  }
  protected shutdown() {
    setTimeout(() => {
      this.conn.close();
      this.peer.destroy();
    }, 150); // give the 'bye' message time to leave
  }
}

export interface HostedGame {
  code: string;
  /** Resolves when an opponent has connected. */
  opponent: Promise<Link>;
  cancel(): void;
}

/** Registers a join code with the signalling server. Retries with a new code if one is taken. */
export async function hostGame(attempts = 3): Promise<HostedGame> {
  for (let i = 0; i < attempts; i++) {
    const code = generateCode();
    const peer = new Peer(peerIdForCode(code), peerOptions());
    const opened = await new Promise<true | 'taken' | Error>((resolve) => {
      peer.on('open', () => resolve(true));
      peer.on('error', (e) => resolve(e.type === 'unavailable-id' ? 'taken' : new Error(friendlyError(e.type))));
    });
    if (opened === 'taken') {
      peer.destroy();
      continue;
    }
    if (opened instanceof Error) {
      peer.destroy();
      throw opened;
    }
    let cancelled = false;
    const opponent = new Promise<Link>((resolve, reject) => {
      let taken = false;
      peer.on('connection', (conn) => {
        if (taken) {
          conn.on('open', () => conn.close()); // game is full
          return;
        }
        taken = true;
        conn.on('open', () => resolve(new PeerLink(peer, conn)));
      });
      peer.on('error', (e) => {
        if (!taken && !cancelled) reject(new Error(friendlyError(e.type)));
      });
    });
    return {
      code,
      opponent,
      cancel: () => {
        cancelled = true;
        peer.destroy();
      },
    };
  }
  throw new Error('Could not create a game code. Please try again.');
}

/** Connects to the host that registered `code`. */
export function joinGame(code: string): { link: Promise<Link>; cancel(): void } {
  const peer = new Peer(peerOptions());
  let done = false;
  const link = new Promise<Link>((resolve, reject) => {
    const fail = (msg: string) => {
      if (done) return;
      done = true;
      peer.destroy();
      reject(new Error(msg));
    };
    const timer = setTimeout(() => fail('Could not reach the other player. Check the code and try again.'), CONNECT_TIMEOUT_MS);
    peer.on('error', (e) => {
      clearTimeout(timer);
      fail(friendlyError(e.type));
    });
    peer.on('open', () => {
      const conn = peer.connect(peerIdForCode(code), { reliable: true });
      conn.on('open', () => {
        clearTimeout(timer);
        if (done) return;
        done = true;
        resolve(new PeerLink(peer, conn));
      });
    });
  });
  return {
    link,
    cancel: () => {
      done = true;
      peer.destroy();
    },
  };
}

function friendlyError(type: string): string {
  switch (type) {
    case 'peer-unavailable':
      return 'No game found with that code. Check the code, or ask your friend to create a new game.';
    case 'network':
    case 'server-error':
    case 'socket-error':
    case 'socket-closed':
      return 'Could not reach the matchmaking server. Check your internet connection.';
    case 'browser-incompatible':
      return 'This browser does not support online play (WebRTC).';
    default:
      return 'Connection failed. Please try again.';
  }
}
