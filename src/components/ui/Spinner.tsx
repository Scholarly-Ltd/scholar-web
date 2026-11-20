import { clsx } from 'clsx'
import { LoaderCircle } from 'lucide-react'
import { PROGRESS_MESSAGES } from '@/constants/messages'
import { PencilLoader } from './PencilLoader'

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle aria-hidden className={clsx('animate-spin', className ?? 'size-5')} />
}

interface PageSpinnerProps {
  label?: string
  // Centre in the whole window, for loading before the layout exists (sign-in, the first route).
  // Without it, the spinner centres in the page area by filling its flex column.
  fullScreen?: boolean
}

/**
 * Centered loader (the drawing pencil) for a whole page or panel that is still loading. Small
 * waits, such as a button's, use Spinner.
 */
export function PageSpinner({ label = PROGRESS_MESSAGES.loading, fullScreen = false }: PageSpinnerProps) {
  return (
    <div
      role="status"
      className={clsx('flex flex-col items-center justify-center gap-2 text-sm text-gray-500', fullScreen ? 'min-h-dvh' : 'flex-1 py-10')}
    >
      <PencilLoader className={fullScreen ? 'size-20' : 'size-16'} />
      <span>{label}</span>
    </div>
  )
}
