import { Badge } from '@/components/ui/Badge'
import { BADGE_TONES, type BadgeTone } from '@/components/ui/variants'
import { INVOICE_LABELS } from '../constants'
import { INVOICE_STATUSES, type InvoiceListItem } from '../types/invoice.types'

const TONES: Record<string, BadgeTone> = {
  [INVOICE_STATUSES.unpaid]: BADGE_TONES.gray,
  [INVOICE_STATUSES.partial]: BADGE_TONES.amber,
  [INVOICE_STATUSES.paid]: BADGE_TONES.green,
}

export function InvoiceStatusBadge({ status, isOverdue }: Pick<InvoiceListItem, 'status' | 'isOverdue'>) {
  const name = String(status)

  if (isOverdue && name !== INVOICE_STATUSES.paid) {
    return <Badge tone={BADGE_TONES.red}>{INVOICE_LABELS.overdue}</Badge>
  }

  return <Badge tone={TONES[name] ?? BADGE_TONES.gray}>{name}</Badge>
}
