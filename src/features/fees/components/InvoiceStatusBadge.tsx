import { Badge } from '@/components/ui/Badge'
import type { InvoiceListItem } from '../types/invoice.types'

// The API sends InvoiceStatus by name.
const TONES: Record<string, 'gray' | 'amber' | 'green'> = { Unpaid: 'gray', Partial: 'amber', Paid: 'green' }

export function InvoiceStatusBadge({ status, isOverdue }: Pick<InvoiceListItem, 'status' | 'isOverdue'>) {
  const name = String(status)

  if (isOverdue && name !== 'Paid') {
    return <Badge tone="red">Overdue</Badge>
  }

  return <Badge tone={TONES[name] ?? 'gray'}>{name}</Badge>
}
