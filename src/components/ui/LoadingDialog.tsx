import { useEffect, useEffectEvent } from 'react'
import { Dialog } from './Dialog'
import { PageSpinner } from './Spinner'

/**
 * Stands in for an edit dialog while the record it edits loads. If it fails to load, the dialog
 * closes: the query client's toast says why and offers Try again.
 */
export function LoadingDialog({ title, error, onClose }: { title: string; error: unknown; onClose: () => void }) {
  const close = useEffectEvent(onClose)

  useEffect(() => {
    if (error) {
      close()
    }
  }, [error])

  return (
    <Dialog open size="lg" title={title} onClose={onClose}>
      <PageSpinner />
    </Dialog>
  )
}
