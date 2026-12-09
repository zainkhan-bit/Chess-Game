/**
 * Online matchmaking: runs two independent routes at the same time so a game still connects
 * when one free service is down.
 *   - PeerJS cloud server (fast, but a single server)
 *   - Trystero over several public Nostr relays (redundant)
 * The guest uses whichever route connects first and says hello on it; the host keeps the
 * route on which that hello arrives and closes the others.
 */
import type { Link } from './link';
import { hostViaNostr, joinViaNostr } from './nostrLink';
import { hostViaPeerJs, joinViaPeerJs, type HostedGame } from './peerLink';
import { generateCode } from './protocol';

export type { HostedGame };
export type Route = 'peerjs' | 'nostr';

const ROUTE_OVERRIDE_KEY = 'royal-gambit:signalling';
const HOST_READY_TIMEOUT_MS = 12_000;
const NOSTR_READY_GRACE_MS = 4_000;
const JOIN_TIMEOUT_MS = 25_000;

/** Routes to use. For troubleshooting a single route can be forced with localStorage['royal-gambit:signalling']. */
export function enabledRoutes(): Route[] {
  try {
    const forced = localStorage.getItem(ROUTE_OVERRIDE_KEY);
    if (forced === 'peerjs' || forced === 'nostr') return [forced];
  } catch {
    /* storage unavailable */
  }
  return ['peerjs', 'nostr'];
}

const NO_ROUTE = 'Could not reach any matchmaking server. Check your internet connection, or try another network (for example mobile data).';

export async function hostGame(): Promise<HostedGame> {
  const code = generateCode();
  const routes = enabledRoutes();
  const attempts: { opponent: Promise<Link>; cancel(): void }[] = [];
  const ready: Promise<void>[] = [];
  if (routes.includes('peerjs')) {
    const p = hostViaPeerJs(code);
    attempts.push(p);
    ready.push(p.ready);
  }
  if (routes.includes('nostr')) {
    const n = hostViaNostr(code);
    attempts.push(n);
    // Nostr has no single "registered" moment; give the relays a moment to connect.
    ready.push(new Promise((r) => setTimeout(r, routes.length === 1 ? 500 : NOSTR_READY_GRACE_MS)));
  }
  try {
    await Promise.race([Promise.any(ready), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), HOST_READY_TIMEOUT_MS))]);
  } catch {
    attempts.forEach((a) => a.cancel());
    throw new Error(NO_ROUTE);
  }

  const candidates: Link[] = [];
  let chosen: Link | null = null;
  const opponent = new Promise<Link>((resolve) => {
    for (const a of attempts) {
      a.opponent
        .then((link) => {
          if (chosen) {
            link.close();
            return;
          }
          candidates.push(link);
          // The guest speaks first on the route it picked.
          void (link as Link & { active: Promise<void> }).active.then(() => {
            if (chosen) return;
            chosen = link;
            candidates.filter((c) => c !== link).forEach((c) => c.close());
            attempts.forEach((x) => x !== a && x.cancel());
            resolve(link);
          });
        })
        .catch(() => undefined);
    }
  });
  return {
    code,
    opponent,
    cancel: () => {
      attempts.forEach((a) => a.cancel());
      candidates.forEach((c) => c.close());
    },
  };
}

export function joinGame(code: string): { link: Promise<Link>; cancel(): void } {
  const routes = enabledRoutes();
  const attempts: { link: Promise<Link>; cancel(): void }[] = [];
  if (routes.includes('peerjs')) attempts.push(joinViaPeerJs(code));
  if (routes.includes('nostr')) attempts.push(joinViaNostr(code, JOIN_TIMEOUT_MS));
  const link = Promise.any(attempts.map((a) => a.link))
    .then((l) => {
      attempts.forEach((a) => void a.link.then((other) => other !== l && other.close(), () => undefined));
      attempts.forEach((a) => a.cancel());
      return l;
    })
    .catch((agg: AggregateError) => {
      const messages = agg.errors.map((e) => (e as Error).message);
      const notFound = messages.some((m) => m.startsWith('No game found')) || messages.includes('timeout');
      throw new Error(notFound ? 'No game found with that code. Check the code, or ask your friend to create a new game and keep the page open.' : NO_ROUTE);
    });
  return { link, cancel: () => attempts.forEach((a) => a.cancel()) };
}
