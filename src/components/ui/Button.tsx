import { clsx } from 'clsx'
import type { ButtonHTMLAttributes, Ref } from 'react'
import { Spinner } from './Spinner'
import { BUTTON_SIZES, BUTTON_VARIANTS, type ButtonSize, type ButtonVariant } from './variants'

const variants: Record<ButtonVariant, string> = {
  [BUTTON_VARIANTS.primary]: 'bg-brand-600 text-white hover:bg-brand-700 focus-visible:ring-brand-100',
  [BUTTON_VARIANTS.secondary]: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus-visible:ring-gray-100',
  [BUTTON_VARIANTS.danger]: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-100',
  [BUTTON_VARIANTS.ghost]: 'text-gray-600 hover:bg-gray-100 focus-visible:ring-gray-100',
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
  ref?: Ref<HTMLButtonElement>
}

export function Button({
  variant = BUTTON_VARIANTS.primary,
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
        'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors',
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
