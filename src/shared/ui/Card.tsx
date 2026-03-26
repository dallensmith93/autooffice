import type { HTMLAttributes, ReactNode } from 'react'
import { clsx } from '../../utils/cn'

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
  padding?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'elevated' | 'glass'
}

const paddingMap = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
}

const variantClass: Record<NonNullable<Props['variant']>, string> = {
  default:
    'rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-1)] shadow-[var(--shadow-card)] transition-all duration-300 hover:border-[var(--color-border-strong)] hover:shadow-[0_20px_50px_rgb(15_23_42_/0.08)]',
  elevated:
    'rounded-2xl border border-white/60 bg-gradient-to-br from-white via-white to-[var(--color-surface-2)]/80 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-clinical-100)]/60 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_60px_rgb(13_122_135_/0.12)]',
  glass:
    'ao-glass rounded-2xl border border-white/70 shadow-[var(--shadow-card)] ring-1 ring-white/40 transition-all duration-300 hover:shadow-[0_20px_50px_rgb(15_23_42_/0.1)]',
}

export function Card({
  children,
  className,
  padding = 'md',
  variant = 'default',
  ...props
}: Props) {
  return (
    <div
      className={clsx(variantClass[variant], paddingMap[padding], className)}
      {...props}
    >
      {children}
    </div>
  )
}
