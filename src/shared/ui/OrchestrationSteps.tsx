import { useEffect, useState } from 'react'
import { clsx } from '../../utils/cn'

const STEPS = [
  'Reading what you wrote',
  'Organizing symptoms, timing, and how soon you need care',
  'Choosing the type of visit that usually fits',
  'Looking at similar sample visits and doctor styles',
  'Finding nearby offices in our sample list',
  'Matching you with possible doctors',
  'Suggesting a few appointment times (demo only)',
] as const

type Props = {
  active: boolean
  className?: string
}

export function OrchestrationSteps({ active, className }: Props) {
  const [i, setI] = useState(0)

  useEffect(() => {
    if (!active) {
      setI(0)
      return
    }
    const t = window.setInterval(() => {
      setI((n) => (n + 1) % STEPS.length)
    }, 520)
    return () => window.clearInterval(t)
  }, [active])

  if (!active) return null

  return (
    <div
      className={clsx(
        'rounded-2xl border border-teal-400/25 bg-gradient-to-br from-teal-950/40 via-[var(--color-surface-1)] to-[var(--color-surface-1)] p-5 shadow-[var(--shadow-glow)]',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ao-ping rounded-full bg-teal-400 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-400" />
        </span>
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Working on your visit plan
        </p>
      </div>
      <p className="mt-3 font-display text-lg text-[var(--color-ink-900)]">
        {STEPS[i]}
      </p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {STEPS.map((label, idx) => (
          <span
            key={label}
            className={clsx(
              'h-1.5 flex-1 min-w-[2.5rem] max-w-[4rem] rounded-full transition-all duration-300',
              idx === i
                ? 'bg-gradient-to-r from-teal-500 to-cyan-400 shadow-[0_0_12px_rgba(20,184,166,0.45)]'
                : idx < i
                  ? 'bg-teal-200/90'
                  : 'bg-[var(--color-surface-2)]',
            )}
          />
        ))}
      </div>
      <p className="mt-3 text-xs text-[var(--color-ink-500)]">
        Practice demo — everything stays in your browser; nothing is sent to a real clinic.
      </p>
    </div>
  )
}
