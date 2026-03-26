import { clsx } from '../../utils/cn'

const COPY = {
  short:
    'Practice demo only — not a diagnosis. Does not replace your doctor. Call 911 or your local emergency number for emergencies.',
  full: `AutoOffice is a practice demo for scheduling and front-office workflows. It uses what you tell us and sample data to suggest types of care and doctors — not to diagnose you or give emergency advice. Always follow your own doctor’s guidance for health decisions.`,
} as const

type Variant = 'compact' | 'banner' | 'footer'

type Props = {
  variant?: Variant
  className?: string
}

export function Disclaimer({ variant = 'compact', className }: Props) {
  if (variant === 'banner') {
    return (
      <div
        role="note"
        className={clsx(
          'ao-glass relative overflow-hidden rounded-2xl border border-teal-200/60 px-4 py-3.5 text-sm leading-relaxed text-[var(--color-ink-700)] shadow-[var(--shadow-card)] ring-1 ring-white/60',
          className,
        )}
      >
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-teal-400 to-cyan-500"
          aria-hidden
        />
        <p className="pl-2 font-semibold text-[var(--color-ink-900)]">
          Please read — practice demo, not medical advice
        </p>
        <p className="mt-1 pl-2">{COPY.full}</p>
      </div>
    )
  }

  if (variant === 'footer') {
    return (
      <p
        role="note"
        className={clsx(
          'text-center text-xs leading-relaxed text-[var(--color-ink-500)]',
          className,
        )}
      >
        {COPY.full}
      </p>
    )
  }

  return (
    <p
      role="note"
      className={clsx('text-xs text-[var(--color-ink-500)]', className)}
    >
      {COPY.short}
    </p>
  )
}
