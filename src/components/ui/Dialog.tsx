import { clsx } from 'clsx'
import { X } from 'lucide-react'
import { createContext, type ReactNode, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef } from 'react'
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

interface DialogFrameContextValue {
  size: DialogSize
  titleId: string
  isOpen: () => boolean
  // The content on show decides what closing does, e.g. a form that ignores it while saving.
  setOnClose: (onClose: () => void) => void
}

const DialogFrameContext = createContext<DialogFrameContextValue | null>(null)

interface DialogFrameProps {
  open: boolean
  onClose: () => void
  size?: DialogSize
  children: ReactNode
}

/**
 * The window itself, for a dialog whose content is swapped while it is open (see LoadingDialog). A
 * Dialog inside it fills this window instead of opening its own, so the swap doesn't close one
 * window and animate in another. The frame's size applies to every Dialog inside.
 */
export function DialogFrame({ open, onClose, size = DIALOG_SIZES.md, children }: DialogFrameProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const onCloseRef = useRef(onClose)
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

  const frame = useMemo<DialogFrameContextValue>(
    () => ({
      size,
      titleId,
      isOpen: () => dialogRef.current?.open ?? false,
      setOnClose: (next) => {
        onCloseRef.current = next
      },
    }),
    [size, titleId],
  )

  return (
    <dialog
      ref={dialogRef}
      onClose={() => onCloseRef.current()}
      onCancel={(event) => {
        event.preventDefault()
        onCloseRef.current()
      }}
      aria-labelledby={titleId}
      className={clsx(
        'dialog-motion m-auto w-[calc(100%-2rem)] rounded-xl border border-gray-200 bg-white p-0 shadow-xl backdrop:bg-gray-900/40',
        sizes[size].dialog,
      )}
    >
      <DialogFrameContext value={frame}>{children}</DialogFrameContext>
    </dialog>
  )
}

/**
 * Modal built on the native <dialog> element: focus trapping, Esc to close and the
 * backdrop come from the browser.
 */
export function Dialog({ open, size, onClose, ...content }: DialogProps) {
  const isFramed = useContext(DialogFrameContext) !== null
  const body = <DialogContent onClose={onClose} {...content} />

  if (isFramed) {
    return body
  }

  return (
    <DialogFrame open={open} size={size} onClose={onClose}>
      {body}
    </DialogFrame>
  )
}

function useDialogFrame(): DialogFrameContextValue {
  const frame = useContext(DialogFrameContext)

  if (!frame) {
    throw new Error('DialogContent must be rendered inside <DialogFrame>.')
  }

  return frame
}

function DialogContent({ title, onClose, children, footer, flush = false }: Omit<DialogProps, 'open' | 'size'>) {
  const frame = useDialogFrame()
  const closeRef = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => frame.setOnClose(onClose), [frame, onClose])

  // Swapped into a window that is already open: whatever had focus went with the old content, so
  // start on the close button, where the browser puts it when a dialog opens.
  useLayoutEffect(() => {
    if (frame.isOpen()) {
      closeRef.current?.focus({ preventScroll: true })
    }
  }, [frame])

  return (
    // A dialog opened from within this one is a window of its own.
    <DialogFrameContext value={null}>
      <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4">
        <h2 id={frame.titleId} className="text-base font-semibold text-gray-900">
          {title}
        </h2>
        <Button
          ref={closeRef}
          type="button"
          variant={BUTTON_VARIANTS.ghost}
          size={BUTTON_SIZES.icon}
          aria-label={ACTION_LABELS.close}
          onClick={onClose}
        >
          <X aria-hidden className="size-5" />
        </Button>
      </div>
      <div className={flush ? 'relative flex min-h-0 flex-1 flex-col' : sizes[frame.size].body}>{children}</div>
      {footer && <div className="flex shrink-0 justify-end gap-2 border-t border-gray-100 px-5 py-3">{footer}</div>}
    </DialogFrameContext>
  )
}
