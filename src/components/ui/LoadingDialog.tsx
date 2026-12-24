import { type ReactNode, useEffect, useEffectEvent } from 'react'
import { Dialog, DialogFrame } from './Dialog'
import { PageSpinner } from './Spinner'
import { DIALOG_SIZES } from './variants'

interface LoadingDialogProps {
  loading: boolean
  /** The title while loading; the Dialog inside sets its own. */
  title: string
  error: unknown
  onClose: () => void
  /** The Dialog to show once loaded. It mounts only then, so a form starts with the loaded values. */
  children: ReactNode
}

/**
 * Wraps a dialog whose record has to load first: one window that shows a spinner, then the dialog.
 * If loading fails, it closes: the query client's toast says why and offers Try again.
 */
export function LoadingDialog({ loading, title, error, onClose, children }: LoadingDialogProps) {
  const close = useEffectEvent(onClose)
  const failed = loading && Boolean(error)

  useEffect(() => {
    if (failed) {
      close()
    }
  }, [failed])

  return (
    <DialogFrame open size={DIALOG_SIZES.lg} onClose={onClose}>
      {loading ? (
        <Dialog open title={title} onClose={onClose}>
          <PageSpinner />
        </Dialog>
      ) : (
        children
      )}
    </DialogFrame>
  )
}
