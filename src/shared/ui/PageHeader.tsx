import type { ReactNode } from 'react'
import { clsx } from '../../utils/cn'

type Props = {
  title: string
  description?: string
  eyebrow?: string
  actions?: ReactNode
  className?: string
}

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
}: Props) {
  return (
    <div
      className={clsx(
        'mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div>
        {eyebrow ? (
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-clinical-600)]">
            <span
              className="h-px w-6 bg-gradient-to-r from-teal-400 to-transparent"
              aria-hidden
            />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1 font-display text-3xl tracking-tight text-[var(--color-ink-900)] sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-base text-[var(--color-ink-500)]">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 gap-2">{actions}</div> : null}
    </div>
  )
}
