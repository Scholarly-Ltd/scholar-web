import type { ReactNode } from 'react'
import { ACTION_LABELS } from '@/constants/labels'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { BUTTON_VARIANTS, type ConfirmTone, TONES } from './variants'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: ReactNode
  confirmLabel?: string
  /**
   * `danger` for destructive actions (delete, deactivate); `primary` for the rest.
   */
  tone?: ConfirmTone
  loading?: boolean
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = ACTION_LABELS.delete,
  tone = TONES.danger,
  loading = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button variant={BUTTON_VARIANTS.secondary} onClick={onClose} disabled={loading}>
            {ACTION_LABELS.cancel}
          </Button>
          <Button variant={tone} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-gray-600">{message}</p>
    </Dialog>
  )
}
