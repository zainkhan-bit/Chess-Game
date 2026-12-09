/**
 * First matchmaking route for online play – PeerJS: host a game under a join code, or join one by code.
 * By default the free public PeerJS cloud server is used for signalling; set VITE_PEER_HOST
 * (and optionally VITE_PEER_PORT, VITE_PEER_PATH, VITE_PEER_SECURE) to use your own PeerServer.
 */
import Peer, { type DataConnection, type PeerOptions } from 'peerjs';
import { BaseLink, type Link } from './link';
import { peerIdForCode, type NetMessage } from './protocol';

const CONNECT_TIMEOUT_MS = 20_000;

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
    this.keepAlive();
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

/** Registers `code` with the PeerJS server. `ready` rejects if the server cannot be reached. */
export function hostViaPeerJs(code: string): { ready: Promise<void>; opponent: Promise<Link>; cancel(): void } {
  const peer = new Peer(peerIdForCode(code), peerOptions());
  let cancelled = false;
  let taken = false;
  const ready = new Promise<void>((resolve, reject) => {
    peer.on('open', () => resolve());
    peer.on('error', (e) => reject(new Error(e.type === 'unavailable-id' ? 'Code already in use.' : friendlyError(e.type))));
  });
  const opponent = new Promise<Link>((resolve, reject) => {
    peer.on('connection', (conn) => {
      if (taken) {
        conn.on('open', () => conn.close()); // game is full
        return;
      }
      taken = true;
      conn.on('open', () => resolve(new PeerLink(peer, conn)));
    });
    peer.on('error', (e) => {
      // Lost contact with the server: keep hosting, rejoin() registers the code again.
      if (['network', 'disconnected', 'socket-closed', 'socket-error', 'server-error'].includes(e.type)) return;
      if (!taken && !cancelled) reject(new Error(friendlyError(e.type)));
    });
  });
  ready.catch(() => peer.destroy());
  // A phone that switches to another app (e.g. to send the code) can drop the server connection;
  // register again so the code keeps working.
  const rejoin = () => {
    if (!cancelled && !taken && !peer.destroyed && peer.disconnected) peer.reconnect();
  };
  peer.on('disconnected', () => setTimeout(rejoin, 1_000));
  const onVisible = () => document.visibilityState === 'visible' && rejoin();
  document.addEventListener('visibilitychange', onVisible);
  const stopRejoin = () => document.removeEventListener('visibilitychange', onVisible);
  ready.catch(stopRejoin);
  opponent.then(stopRejoin, stopRejoin);
  opponent.catch(() => undefined);
  return {
    ready,
    opponent,
    cancel: () => {
      cancelled = true;
      stopRejoin();
      if (!taken) peer.destroy();
    },
  };
}

/** Connects to the host that registered `code`. */
export function joinViaPeerJs(code: string): { link: Promise<Link>; cancel(): void } {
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
      if (done) return; // a connected link is closed through Link.close()
      done = true;
      peer.destroy();
    },
  };
}

export function friendlyError(type: string): string {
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
