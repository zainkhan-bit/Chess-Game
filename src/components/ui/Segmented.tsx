import { motion } from 'framer-motion';
import { useId } from 'react';

/** Segmented control (single choice), used for colour choice, time control and theme. */
export function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex gap-1 rounded-2xl border border-line bg-surface p-1.5">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`relative cursor-pointer rounded-xl px-5 py-2.5 text-[15px] font-semibold transition-colors ${active ? 'text-inverse' : 'text-gold hover:bg-gold/10'}`}
          >
            {active && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-xl bg-gold shadow-[var(--shadow-glow)]" transition={{ type: 'spring', stiffness: 500, damping: 35 }} />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
