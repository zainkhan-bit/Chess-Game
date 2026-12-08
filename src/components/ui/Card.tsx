import type { HTMLAttributes } from 'react';

/** Elevated surface used for panels and dialogs. */
export function Card({ className = '', ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`relative rounded-[20px] border border-line bg-surface p-6 shadow-[var(--shadow-card)] ${className}`} {...rest} />;
}
