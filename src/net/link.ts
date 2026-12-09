/**
 * Online play – transport. A `Link` is a two-way message channel to the other player.
 * The production implementation uses PeerJS (WebRTC data channel; the free public PeerJS
 * server is only used to introduce the two browsers). Tests use an in-memory pair.
 */
import { parseMessage, type NetMessage } from './protocol';

export interface Link {
  send(msg: NetMessage): void;
  /** Subscribe to messages. Messages received before the first subscriber are buffered. */
  onMessage(cb: (msg: NetMessage) => void): () => void;
  onClose(cb: () => void): () => void;
  close(): void;
  readonly closed: boolean;
}

export abstract class BaseLink implements Link {
  private listeners = new Set<(msg: NetMessage) => void>();
  private closeListeners = new Set<() => void>();
  private buffer: NetMessage[] = [];
  closed = false;
  /** Time the last message (including heartbeats) arrived. */
  lastSeen = Date.now();
  private markActive!: () => void;
  /** Resolves when the first message arrives (without consuming it). */
  readonly active = new Promise<void>((r) => (this.markActive = r));

  abstract send(msg: NetMessage): void;
  protected abstract shutdown(): void;

  /**
   * Says goodbye when the tab closes, sends heartbeats, and treats a long silence as the opponent
   * having left. The limit is generous so that briefly switching apps on a phone does not end the game.
   */
  protected keepAlive(heartbeatMs = 3_000, silenceLimitMs = 30_000) {
    const onPageHide = () => this.close();
    window.addEventListener('pagehide', onPageHide);
    const heartbeat = setInterval(() => {
      if (this.closed) return;
      this.send({ type: 'ping' });
      if (Date.now() - this.lastSeen > silenceLimitMs) {
        this.shutdown();
        this.markClosed();
      }
    }, heartbeatMs);
    this.onClose(() => {
      clearInterval(heartbeat);
      window.removeEventListener('pagehide', onPageHide);
    });
  }

  protected receive(data: unknown) {
    const msg = parseMessage(data);
    if (!msg) return; // ignore malformed input
    this.lastSeen = Date.now();
    this.markActive();
    if (msg.type === 'ping') return;
    if (this.listeners.size === 0) this.buffer.push(msg);
    else this.listeners.forEach((l) => l(msg));
  }

  protected markClosed() {
    if (this.closed) return;
    this.closed = true;
    this.closeListeners.forEach((l) => l());
  }

  onMessage(cb: (msg: NetMessage) => void) {
    this.listeners.add(cb);
    const pending = this.buffer;
    this.buffer = [];
    // Replay buffered messages after returning, so the caller can store its unsubscribe function first.
    if (pending.length)
      queueMicrotask(() => {
        for (const m of pending) {
          if (this.listeners.has(cb)) cb(m);
          else this.buffer.push(m); // unsubscribed meanwhile: keep for the next listener
        }
      });
    return () => void this.listeners.delete(cb);
  }

  onClose(cb: () => void) {
    this.closeListeners.add(cb);
    if (this.closed) cb();
    return () => void this.closeListeners.delete(cb);
  }

  close() {
    if (this.closed) return;
    try {
      this.send({ type: 'bye' });
    } catch {
      /* already gone */
    }
    this.shutdown();
    this.markClosed();
  }
}

/** Two linked in-memory endpoints (used by tests). Delivery is asynchronous, like a network. */
export function createMemoryLinkPair(): [Link, Link] {
  class MemoryLink extends BaseLink {
    other!: MemoryLink;
    send(msg: NetMessage) {
      if (this.closed) return;
      const target = this.other;
      queueMicrotask(() => {
        if (target.closed) return;
        target.receive(JSON.parse(JSON.stringify(msg)));
        if (msg.type === 'bye') target.markClosed();
      });
    }
    protected shutdown() {}
  }
  const a = new MemoryLink();
  const b = new MemoryLink();
  a.other = b;
  b.other = a;
  return [a, b];
}
