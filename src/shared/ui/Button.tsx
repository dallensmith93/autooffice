import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { clsx } from '../../utils/cn'

type Variant = 'primary' | 'secondary' | 'ghost'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  children: ReactNode
}

const variants: Record<Variant, string> = {
  primary:
    'border border-teal-600/20 bg-gradient-to-br from-[var(--color-clinical-600)] via-[var(--color-clinical-500)] to-teal-600 text-white shadow-[var(--shadow-btn)] hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100',
  secondary:
    'border border-[var(--color-border-strong)] bg-[var(--color-surface-1)]/90 text-[var(--color-ink-900)] shadow-sm backdrop-blur-sm hover:bg-[var(--color-surface-2)] hover:shadow-md disabled:opacity-50',
  ghost:
    'text-[var(--color-clinical-600)] hover:bg-[var(--color-clinical-100)]/80 disabled:opacity-50',
}

export function Button({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-clinical-600)]',
        variants[variant],
        className,
      )}
      {...props}
    />
  )
}
