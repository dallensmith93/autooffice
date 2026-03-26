import type { HTMLAttributes, ReactNode } from 'react'
import { clsx } from '../../utils/cn'

type Tone = 'neutral' | 'clinical' | 'urgent' | 'emergency' | 'success'

type Props = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode
  tone?: Tone
}

const tones: Record<Tone, string> = {
  neutral: 'bg-[var(--color-surface-2)] text-[var(--color-ink-700)]',
  clinical:
    'bg-[var(--color-clinical-100)] text-[var(--color-clinical-600)]',
  urgent: 'bg-[var(--color-urgent-100)] text-[var(--color-urgent-600)]',
  emergency:
    'bg-[var(--color-emergency-100)] text-[var(--color-emergency-700)]',
  success: 'bg-emerald-50 text-emerald-800',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
  ...props
}: Props) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold uppercase tracking-wide',
        tones[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}
