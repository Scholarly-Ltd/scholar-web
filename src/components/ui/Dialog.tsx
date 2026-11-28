import { clsx } from 'clsx'
import { X } from 'lucide-react'
import { type ReactNode, useEffect, useId, useRef } from 'react'
import { ACTION_LABELS } from '@/constants/labels'
import { Button } from './Button'
import { BUTTON_SIZES, BUTTON_VARIANTS, DIALOG_SIZES, type DialogSize } from './variants'

interface DialogProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  /**
   * `md` for confirmations; `lg` for forms; `xl` for a workspace that needs room (90% of the window).
   */
  size?: DialogSize
  /**
   * The children fill the body edge to edge and scroll themselves, e.g. a SidebarLayout. For the
   * fixed-height sizes (`lg`, `xl`).
   */
  flush?: boolean
}

// A fixed height, where the header and footer stay put and the body scrolls.
// `open:` because a plain `flex` would override the hidden display of a closed <dialog>.
const FIXED_HEIGHT = 'open:flex open:flex-col'
// `relative`, so absolutely positioned content (sr-only labels) stays inside the scrolling body
// instead of stretching the dialog itself (see SidebarLayout).
const SCROLLING_BODY = 'relative min-h-0 flex-1 overflow-y-auto px-6 py-6'

const sizes: Record<DialogSize, { dialog: string; body: string }> = {
  [DIALOG_SIZES.md]: { dialog: 'max-w-lg', body: 'px-5 py-4' },
  // The window's height less a 1.5rem margin above and below, so a form gets as much room as it can.
  [DIALOG_SIZES.lg]: { dialog: clsx(FIXED_HEIGHT, 'h-[calc(100dvh-3rem)] max-w-2xl'), body: SCROLLING_BODY },
  // 90% of the window; on a phone, the full width less the margin, like the others.
  [DIALOG_SIZES.xl]: { dialog: clsx(FIXED_HEIGHT, 'h-[90dvh] sm:max-w-[90vw]'), body: SCROLLING_BODY },
}

/**
 * Modal built on the native <dialog> element: focus trapping, Esc to close and the
 * backdrop come from the browser.
 */
export function Dialog({ open, title, onClose, children, footer, size = DIALOG_SIZES.md, flush = false }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return
    }

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      aria-labelledby={titleId}
      className={clsx(
        'dialog-motion m-auto w-[calc(100%-2rem)] rounded-xl border border-gray-200 bg-white p-0 shadow-xl backdrop:bg-gray-900/40',
        sizes[size].dialog,
      )}
    >
      <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4">
        <h2 id={titleId} className="text-base font-semibold text-gray-900">
          {title}
        </h2>
        <Button type="button" variant={BUTTON_VARIANTS.ghost} size={BUTTON_SIZES.icon} aria-label={ACTION_LABELS.close} onClick={onClose}>
          <X aria-hidden className="size-5" />
        </Button>
      </div>
      <div className={flush ? 'relative flex min-h-0 flex-1 flex-col' : sizes[size].body}>{children}</div>
      {footer && <div className="flex shrink-0 justify-end gap-2 border-t border-gray-100 px-5 py-3">{footer}</div>}
    </dialog>
  )
}
