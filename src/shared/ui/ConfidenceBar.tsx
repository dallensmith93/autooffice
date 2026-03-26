import { clsx } from '../../utils/cn'

type Props = {
  value: number
  label?: string
  className?: string
}

export function ConfidenceBar({ value, label, className }: Props) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  const tone =
    pct >= 75 ? 'bg-[var(--color-confidence-high)]' : pct >= 50 ? 'bg-amber-500' : 'bg-[var(--color-confidence-low)]'

  return (
    <div className={clsx('w-full', className)}>
      {label ? (
        <div className="mb-1 flex justify-between text-xs text-[var(--color-ink-500)]">
          <span>{label}</span>
          <span className="font-semibold text-[var(--color-ink-700)]">{pct}%</span>
        </div>
      ) : null}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-surface-2)]">
        <div
          className={clsx('h-full rounded-full transition-all', tone)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
