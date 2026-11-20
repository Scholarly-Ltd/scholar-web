import { clsx } from 'clsx'
import type { ButtonHTMLAttributes } from 'react'
import { Spinner } from './Spinner'
import { BUTTON_SIZES, BUTTON_VARIANTS, type ButtonSize, type ButtonVariant } from './variants'

const variants: Record<ButtonVariant, string> = {
  [BUTTON_VARIANTS.primary]:
    'border-white/20 bg-gradient-to-br from-white/[0.16] via-white/[0.07] to-white/[0.025] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(255,255,255,0.06),0_10px_30px_rgba(0,0,0,0.16)] hover:from-white/[0.22] hover:via-white/[0.1] hover:to-white/[0.04] focus-visible:ring-white/20',
  [BUTTON_VARIANTS.secondary]:
    'border-gray-300/70 bg-gradient-to-br from-white/70 to-white/35 text-gray-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] hover:from-white/85 hover:to-white/50 focus-visible:ring-gray-200',
  [BUTTON_VARIANTS.glass]: 'glass-accent',
  [BUTTON_VARIANTS.danger]:
    'border-red-300/40 bg-gradient-to-br from-red-400/15 to-red-500/5 text-red-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] hover:from-red-400/25 hover:to-red-500/10 focus-visible:ring-red-200',
  [BUTTON_VARIANTS.ghost]: 'border-transparent text-current hover:bg-white/10 focus-visible:ring-gray-400/20',
}

const sizes: Record<ButtonSize, string> = {
  [BUTTON_SIZES.md]: 'h-11 px-5',
  [BUTTON_SIZES.sm]: 'px-2.5 py-1.5',
  [BUTTON_SIZES.icon]: 'size-9 shrink-0',
  [BUTTON_SIZES.iconLg]: 'size-10 shrink-0',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  /**
   * `icon` is a square button for a lone icon; give it an aria-label.
   */
  size?: ButtonSize
  loading?: boolean
}

export function Button({
  variant = BUTTON_VARIANTS.glass,
  size = BUTTON_SIZES.md,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-full border text-sm font-medium backdrop-blur-xl transition-colors',
        'focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </button>
  )
}
