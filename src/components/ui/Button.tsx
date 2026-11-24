import { clsx } from 'clsx'
import type { ButtonHTMLAttributes } from 'react'
import { Spinner } from './Spinner'
import { BUTTON_SIZES, BUTTON_VARIANTS, type ButtonSize, type ButtonVariant } from './variants'

/**
 * Primary is the one solid, bright pill on a screen (the reference's selected tab); everything else
 * is raised glass (.glass-control in index.css), which also draws hover, pressed, focus and disabled.
 */
const variants: Record<ButtonVariant, string> = {
  [BUTTON_VARIANTS.primary]:
    'border border-white bg-white text-neutral-950 shadow-[inset_0_-1px_0_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.35)] hover:bg-slate-100 active:bg-slate-200 focus-visible:ring-4 focus-visible:ring-white/25 disabled:opacity-60',
  [BUTTON_VARIANTS.secondary]: 'glass-control',
  [BUTTON_VARIANTS.glass]: 'glass-control',
  [BUTTON_VARIANTS.danger]: 'glass-control text-red-300 hover:text-red-200 [--_tint:rgb(60_22_26/0.88)] hover:[--_tint:rgb(80_26_30/0.9)]',
  [BUTTON_VARIANTS.ghost]: 'border border-transparent text-current hover:bg-white/8 focus-visible:ring-4 focus-visible:ring-white/15',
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
        'inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors',
        'focus-visible:outline-none disabled:cursor-not-allowed',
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
