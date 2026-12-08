import type { ReactNode } from 'react';
import { PieceIcon } from './PieceIcon';

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex cursor-pointer items-center gap-3" aria-label="Royal Gambit home">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold">
        <PieceIcon color="b" type="n" className="h-8 w-8" title="" />
      </span>
      <span className="whitespace-nowrap font-display text-xl font-semibold text-ink sm:text-[28px]">Royal Gambit</span>
    </button>
  );
}

export function TopBar({ onLogo, center, actions }: { onLogo?: () => void; center?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-4 sm:px-10 lg:px-14 lg:py-5">
      <Logo onClick={onLogo} />
      {center && <div className="hidden text-[15px] text-muted md:block">{center}</div>}
      <nav className="flex items-center gap-1">{actions}</nav>
    </header>
  );
}
