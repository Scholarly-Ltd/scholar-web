import { type ReactNode, useState } from 'react'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { toast } from '@/components/ui/toast'
import type { ConfirmTone } from '@/components/ui/variants'

export interface ConfirmRequest {
  title: string
  message: ReactNode
  confirmLabel: string
  tone?: ConfirmTone
  // The API call; the dialog closes when it resolves and shows the API's message if it throws.
  run: () => Promise<unknown>
}

/**
 * One confirm dialog for a page's row actions (delete, activate, send reminder, …):
 * `confirm(request)` opens it, and `dialog` is rendered once on the page.
 */
export function useConfirm() {
  const [request, setRequest] = useState<ConfirmRequest | null>(null)
  const [running, setRunning] = useState(false)

  const close = () => {
    // Closing mid-request would hide the outcome, so wait for it.
    if (running) {
      return
    }

    setRequest(null)
  }

  const onConfirm = async () => {
    if (!request) {
      return
    }

    setRunning(true)

    try {
      await request.run()
      setRequest(null)
    } catch (caught) {
      // Kept open, so the user can try again or cancel.
      toast.error(caught)
    } finally {
      setRunning(false)
    }
  }

  const dialog = (
    <ConfirmDialog
      open={request !== null}
      title={request?.title ?? ''}
      message={request?.message}
      confirmLabel={request?.confirmLabel}
      tone={request?.tone}
      loading={running}
      onConfirm={onConfirm}
      onClose={close}
    />
  )

  return { confirm: setRequest, dialog }
}
