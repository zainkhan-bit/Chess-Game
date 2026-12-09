/**
 * Third route for online play: relay every message through public MQTT brokers over a secure
 * WebSocket (wss://). Unlike the PeerJS and Nostr routes this needs no direct device-to-device
 * (WebRTC) connection, so it also works when both players are behind strict networks such as
 * mobile data or university Wi-Fi, where direct links often fail.
 *
 * - Several free brokers are used at once; a message is sent to all of them and duplicates are dropped.
 * - The topic is a hash of the join code, and every message is encrypted (AES-GCM) with a key derived
 *   from the code, so the brokers only see opaque bytes.
 * - Set VITE_RELAY_BROKERS (comma-separated ws(s):// URLs) to use other brokers.
 */
import mqtt, { type MqttClient } from 'mqtt';
import { BaseLink, type Link } from './link';
import type { NetMessage } from './protocol';

const DEFAULT_BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const KNOCK_EVERY_MS = 2_000;
const READY_TIMEOUT_MS = 10_000;

export function relayBrokers(): string[] {
  const env = (import.meta.env.VITE_RELAY_BROKERS as string | undefined)?.split(',').map((s) => s.trim()).filter(Boolean);
  return env?.length ? env : DEFAULT_BROKERS;
}

type Body = { kind: 'knock' } | { to: string; kind: 'welcome' | 'full' } | { to: string; kind: 'msg'; m: NetMessage };
type Envelope =
  | { id: string; from: string; kind: 'knock' }
  | { id: string; from: string; to: string; kind: 'welcome' | 'full' }
  | { id: string; from: string; to: string; kind: 'msg'; m: NetMessage };

const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => b.toString(16).padStart(2, '0')).join('');
const enc = new TextEncoder();
const toB64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function deriveChannel(code: string) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(`royal-gambit-topic:${code}`)));
  const topic = `royal-gambit/v1/${Array.from(digest.slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('')}`;
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: enc.encode('royal-gambit-relay-v1'), iterations: 50_000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
  return { topic, key };
}

/** A shared encrypted channel on several brokers at once. */
class RelayBus {
  readonly me = randomId();
  private clients: MqttClient[] = [];
  private seen = new Set<string>();
  private handlers = new Set<(e: Envelope) => void>();
  private channel: Promise<{ topic: string; key: CryptoKey }>;
  private stopped = false;
  /** Resolves once at least one broker is connected and subscribed; rejects if none is within the time limit. */
  readonly ready: Promise<void>;

  constructor(code: string) {
    this.channel = deriveChannel(code);
    this.ready = new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('relay-unreachable')), READY_TIMEOUT_MS);
      void this.channel.then(({ topic }) => {
        if (this.stopped) return;
        for (const url of relayBrokers()) {
          const client = mqtt.connect(url, { clientId: `rg-${randomId()}`, clean: true, connectTimeout: 8_000, reconnectPeriod: 2_000, keepalive: 30 });
          client.on('connect', () =>
            client.subscribe(topic, { qos: 0 }, (err) => {
              if (err) return;
              clearTimeout(timer);
              resolve();
            }),
          );
          client.on('message', (_t, payload) => void this.onPayload(payload));
          client.on('error', () => undefined); // other brokers carry on
          this.clients.push(client);
        }
      }, reject);
    });
    this.ready.catch(() => this.stop());
  }

  private async onPayload(payload: Uint8Array) {
    try {
      const { key } = await this.channel;
      const raw = fromB64(new TextDecoder().decode(payload));
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, key, raw.slice(12));
      const env = JSON.parse(new TextDecoder().decode(plain)) as Envelope;
      if (!env || typeof env.id !== 'string' || env.from === this.me || this.seen.has(env.id)) return;
      if ('to' in env && env.to !== this.me) return;
      this.seen.add(env.id);
      if (this.seen.size > 2_000) this.seen = new Set(Array.from(this.seen).slice(-1_000));
      this.handlers.forEach((h) => h(env));
    } catch {
      /* not for us, or tampered with */
    }
  }

  on(h: (e: Envelope) => void) {
    this.handlers.add(h);
    return () => void this.handlers.delete(h);
  }

  async publish(body: Body) {
    if (this.stopped) return;
    const env = { id: randomId(), from: this.me, ...body };
    const { topic, key } = await this.channel;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(env))));
    const packed = new Uint8Array(iv.length + cipher.length);
    packed.set(iv);
    packed.set(cipher, iv.length);
    const payload = toB64(packed);
    for (const c of this.clients) if (c.connected) c.publish(topic, payload, { qos: 0 });
  }

  stop() {
    if (this.stopped) return;
    this.stopped = true;
    this.handlers.clear();
    for (const c of this.clients) c.end(true);
  }
}

class RelayLink extends BaseLink {
  private bus: RelayBus;
  private peer: string;
  constructor(bus: RelayBus, peer: string) {
    super();
    this.bus = bus;
    this.peer = peer;
    bus.on((e) => {
      if (e.from !== this.peer || e.kind !== 'msg') return;
      this.receive(e.m);
      if (e.m?.type === 'bye') this.markClosed();
    });
    this.keepAlive();
  }
  send(msg: NetMessage) {
    if (!this.closed) void this.bus.publish({ kind: 'msg', to: this.peer, m: msg }).catch(() => undefined);
  }
  protected shutdown() {
    setTimeout(() => this.bus.stop(), 300); // give the 'bye' message time to leave
  }
}

/** Host side: listen on the code's channel and accept the first player who knocks. */
export function hostViaRelay(code: string): { ready: Promise<void>; opponent: Promise<Link>; cancel(): void } {
  const bus = new RelayBus(code);
  let guest: string | null = null;
  let link: RelayLink | null = null;
  let cancelled = false;
  const opponent = new Promise<Link>((resolve) => {
    bus.on((e) => {
      if (e.kind !== 'knock' || cancelled) return;
      if (guest && e.from !== guest) {
        void bus.publish({ kind: 'full', to: e.from });
        return;
      }
      guest = e.from;
      void bus.publish({ kind: 'welcome', to: e.from }); // repeated knocks get another welcome
      if (!link) {
        link = new RelayLink(bus, e.from);
        resolve(link);
      }
    });
  });
  return {
    ready: bus.ready,
    opponent,
    cancel: () => {
      cancelled = true;
      if (!link) bus.stop();
    },
  };
}

/** Guest side: knock on the code's channel until the host answers. */
export function joinViaRelay(code: string, timeoutMs: number): { link: Promise<Link>; cancel(): void } {
  const bus = new RelayBus(code);
  let done = false;
  let knocker: ReturnType<typeof setInterval> | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const finish = () => {
    done = true;
    clearInterval(knocker);
    clearTimeout(timer);
  };
  const link = new Promise<Link>((resolve, reject) => {
    timer = setTimeout(() => {
      if (done) return;
      finish();
      bus.stop();
      reject(new Error('timeout'));
    }, timeoutMs);
    bus.ready.then(
      () => {
        if (done) return;
        const knock = () => void bus.publish({ kind: 'knock' }).catch(() => undefined);
        knock();
        knocker = setInterval(knock, KNOCK_EVERY_MS);
      },
      () => {
        if (done) return;
        finish();
        reject(new Error('relay-unreachable'));
      },
    );
    bus.on((e) => {
      if (done) return;
      if (e.kind === 'full') {
        finish();
        bus.stop();
        reject(new Error('This game already has two players. Ask your friend for a new code.'));
      } else if (e.kind === 'welcome') {
        finish();
        resolve(new RelayLink(bus, e.from));
      }
    });
  });
  return {
    link,
    cancel: () => {
      if (done) return; // a connected link is closed through Link.close()
      finish();
      bus.stop();
    },
  };
}
