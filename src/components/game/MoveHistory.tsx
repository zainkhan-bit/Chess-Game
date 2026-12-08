import { useEffect, useRef } from 'react';
import type { MoveRecord } from '../../core/types';
import { toMoveRows } from '../../core/notation';

/** Move History module view: numbered SAN pairs, newest move highlighted and auto-scrolled. */
export function MoveHistory({ history }: { history: MoveRecord[] }) {
  const rows = toMoveRows(history);
  const endRef = useRef<HTMLDivElement>(null);
  const last = history.length - 1;
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [history.length]);
  return (
    <div className="scroll-thin max-h-56 overflow-y-auto rounded-xl bg-base p-2 lg:max-h-[300px]" data-testid="move-history" aria-label="Move history">
      {rows.length === 0 ? (
        <p className="px-3 py-6 text-center text-sm text-muted">No moves yet. White to play.</p>
      ) : (
        <ol>
          {rows.map((r) => (
            <li key={r.number} className={`grid grid-cols-[44px_1fr_1fr] rounded-lg px-3 py-1.5 text-sm ${r.white?.ply === last || r.black?.ply === last ? 'bg-elevated' : ''}`}>
              <span className="text-muted">{r.number}.</span>
              <span className={`font-medium ${r.white?.ply === last ? 'text-gold' : 'text-ink'}`}>{r.white?.san ?? '…'}</span>
              <span className={`font-medium ${r.black?.ply === last ? 'text-gold' : 'text-ink'}`}>{r.black?.san ?? ''}</span>
            </li>
          ))}
        </ol>
      )}
      <div ref={endRef} />
    </div>
  );
}
