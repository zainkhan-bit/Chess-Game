/**
 * Online lobby: create a game and share its join code, or join a friend's game with a code.
 * After the connection opens, the two browsers exchange names and colours, then the game starts.
 */
import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Segmented } from '../components/ui/Segmented';
import { TopBar } from '../components/ui/TopBar';
import type { Color } from '../core/types';
import type { Link } from '../net/link';
import { hostGame as defaultHost, joinGame as defaultJoin, type HostedGame } from '../net/matchmaking';
import { normalizeCode, PROTOCOL_VERSION } from '../net/protocol';
import type { ColorChoice } from './DifficultyScreen';

export interface OnlineTransport {
  hostGame: () => Promise<HostedGame>;
  joinGame: (code: string) => { link: Promise<Link>; cancel(): void };
}

const defaultTransport: OnlineTransport = { hostGame: defaultHost, joinGame: defaultJoin };

type Phase =
  | { kind: 'idle' }
  | { kind: 'creating' }
  | { kind: 'waiting'; code: string }
  | { kind: 'joining' }
  | { kind: 'error'; message: string; side: 'host' | 'join' };

interface Props {
  name: string;
  initialCode?: string;
  onReady: (link: Link, localColor: Color, players: Record<Color, string>) => void;
  onBack: () => void;
  onHome: () => void;
  transport?: OnlineTransport;
}

export const inviteLink = (code: string) => `${location.origin}${location.pathname}?join=${code}`;

export function OnlineLobbyScreen({ name: initialName, initialCode = '', onReady, onBack, onHome, transport = defaultTransport }: Props) {
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });
  const [nameInput, setNameInput] = useState(initialName);
  const name = nameInput.trim() || 'Player';
  const [color, setColor] = useState<ColorChoice>('random');
  const [code, setCode] = useState(initialCode);
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const handedOff = useRef(false);

  useEffect(
    () => () => {
      if (!handedOff.current) cleanup.current?.();
    },
    [],
  );

  const reset = () => {
    cleanup.current?.();
    cleanup.current = null;
    setPhase({ kind: 'idle' });
  };

  const handOff = (link: Link, localColor: Color, players: Record<Color, string>) => {
    handedOff.current = true;
    onReady(link, localColor, players);
  };

  const create = async () => {
    reset();
    setPhase({ kind: 'creating' });
    try {
      const hosted = await transport.hostGame();
      let link: Link | null = null;
      cleanup.current = () => {
        hosted.cancel();
        link?.close();
      };
      setPhase({ kind: 'waiting', code: hosted.code });
      link = await hosted.opponent;
      const l = link;
      const off = l.onMessage((msg) => {
        if (msg.type !== 'hello') return;
        off();
        if (msg.version !== PROTOCOL_VERSION) {
          l.close();
          setPhase({ kind: 'error', side: 'host', message: 'Your friend is using a different version of the game. Both players should reload the page.' });
          return;
        }
        const hostColor: Color = color === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : color;
        const guestColor: Color = hostColor === 'w' ? 'b' : 'w';
        l.send({ type: 'start', version: PROTOCOL_VERSION, hostName: name, guestColor, game: 0 });
        handOff(l, hostColor, { [hostColor]: name, [guestColor]: msg.name.trim() || 'Opponent' } as Record<Color, string>);
      });
    } catch (e) {
      setPhase({ kind: 'error', side: 'host', message: (e as Error).message });
    }
  };

  const join = async () => {
    const normalized = normalizeCode(code);
    if (!normalized) {
      setPhase({ kind: 'error', side: 'join', message: 'A game code has 6 letters and numbers, like K7Q2MX.' });
      return;
    }
    reset();
    setPhase({ kind: 'joining' });
    const attempt = transport.joinGame(normalized);
    let link: Link | null = null;
    cleanup.current = () => {
      attempt.cancel();
      link?.close();
    };
    try {
      link = await attempt.link;
      const l = link;
      const off = l.onMessage((msg) => {
        if (msg.type !== 'start') return;
        off();
        if (msg.version !== PROTOCOL_VERSION) {
          l.close();
          setPhase({ kind: 'error', side: 'join', message: 'Your friend is using a different version of the game. Both players should reload the page.' });
          return;
        }
        const hostColor: Color = msg.guestColor === 'w' ? 'b' : 'w';
        handOff(l, msg.guestColor, { [msg.guestColor]: name, [hostColor]: msg.hostName.trim() || 'Opponent' } as Record<Color, string>);
      });
      l.onClose(() => {
        if (!handedOff.current) setPhase({ kind: 'error', side: 'join', message: 'That game is already full or was closed.' });
      });
      l.send({ type: 'hello', version: PROTOCOL_VERSION, name });
    } catch (e) {
      setPhase({ kind: 'error', side: 'join', message: (e as Error).message });
    }
  };

  const copy = async (text: string, what: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      /* clipboard blocked: the code is visible on screen anyway */
    }
  };

  const busy = phase.kind === 'creating' || phase.kind === 'waiting' || phase.kind === 'joining';

  return (
    <>
      <TopBar onLogo={onHome} actions={<Button variant="ghost" size="sm" onClick={onBack}>Back</Button>} />
      <section className="mx-auto flex w-full max-w-[1000px] flex-col items-center gap-7 px-5 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold">Step 2 of 2 · Play Online</p>
        <h1 className="text-center font-display text-4xl font-bold text-ink sm:text-[44px]">Play a friend online</h1>
        <p className="max-w-xl text-center text-[15px] text-muted">
          One player creates a game and shares the code. The other player enters the code to join. Moves travel directly between your two browsers.
        </p>

        <label htmlFor="online-name" className="flex w-full max-w-sm flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Your name</span>
          <input
            id="online-name"
            value={nameInput}
            maxLength={20}
            disabled={phase.kind === 'waiting' || phase.kind === 'joining'}
            onChange={(e) => setNameInput(e.target.value)}
            className="rounded-xl border border-line bg-elevated px-4 py-3 text-[15px] text-ink outline-none transition focus:border-gold"
          />
        </label>
        <div className="grid w-full gap-6 md:grid-cols-2">
          <Card className="flex flex-col gap-5">
            <h2 className="font-display text-2xl font-semibold text-ink">Create a game</h2>
            {phase.kind === 'waiting' ? (
              <div className="flex flex-col items-center gap-4 text-center">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Your game code</span>
                <span className="font-display text-5xl font-bold tracking-[0.18em] text-gold" data-testid="online-code" aria-live="polite">{phase.code}</span>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => copy(phase.code, 'code')}>{copied === 'code' ? 'Copied!' : 'Copy code'}</Button>
                  <Button size="sm" variant="secondary" onClick={() => copy(inviteLink(phase.code), 'link')}>{copied === 'link' ? 'Copied!' : 'Copy invite link'}</Button>
                </div>
                <p className="flex items-center gap-2 text-sm text-muted" role="status">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-gold" /> Waiting for your friend to join…
                </p>
                <Button variant="ghost" size="sm" onClick={reset}>Cancel</Button>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">You play</span>
                  <Segmented label="You play" value={color} onChange={setColor} options={[{ value: 'w', label: 'White' }, { value: 'random', label: 'Random' }, { value: 'b', label: 'Black' }]} />
                </div>
                <Button onClick={create} disabled={busy} data-testid="online-create">{phase.kind === 'creating' ? 'Creating…' : 'Create Game'}</Button>
                {phase.kind === 'error' && phase.side === 'host' && <p className="text-sm text-danger" role="alert">{phase.message}</p>}
              </>
            )}
          </Card>

          <Card className="flex flex-col gap-5">
            <h2 className="font-display text-2xl font-semibold text-ink">Join a game</h2>
            <label htmlFor="join-code" className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Game code</span>
              <input
                id="join-code"
                data-testid="join-code"
                value={code}
                maxLength={9}
                autoComplete="off"
                spellCheck={false}
                placeholder="e.g. K7Q2MX"
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && !busy && join()}
                className="rounded-xl border border-line bg-elevated px-4 py-3 font-display text-2xl tracking-[0.18em] text-ink uppercase outline-none transition placeholder:text-base placeholder:normal-case placeholder:font-sans placeholder:tracking-normal placeholder:text-muted focus:border-gold"
              />
            </label>
            <Button onClick={join} disabled={busy || !code.trim()} data-testid="online-join">{phase.kind === 'joining' ? 'Connecting…' : 'Join Game'}</Button>
            {phase.kind === 'joining' && <Button variant="ghost" size="sm" onClick={reset}>Cancel</Button>}
            {phase.kind === 'error' && phase.side === 'join' && <p className="text-sm text-danger" role="alert" data-testid="join-error">{phase.message}</p>}
          </Card>
        </div>
        <p className="max-w-xl text-center text-xs text-muted">Online games are untimed, have no take-backs and are not saved. If either player closes the page, the game ends.</p>
      </section>
    </>
  );
}
