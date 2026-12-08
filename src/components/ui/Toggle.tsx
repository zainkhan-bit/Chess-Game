import { motion } from 'framer-motion';

/** Accessible switch (Figma component "Toggle"). */
export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-2">
      <span>
        <span className="block font-semibold text-ink">{label}</span>
        {description && <span className="block text-sm text-muted">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border border-line transition-colors ${checked ? 'bg-gold' : 'bg-elevated'}`}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 600, damping: 35 }}
          className={`absolute top-[2px] h-[18px] w-[18px] rounded-full ${checked ? 'right-[2px] bg-inverse' : 'left-[2px] bg-muted'}`}
        />
      </button>
    </label>
  );
}
