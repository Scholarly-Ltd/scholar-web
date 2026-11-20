import { createDataTableColumnHelper } from '@/components/data-table'
import { COLUMN_ALIGNS } from '@/components/ui/variants'
import { FIELD_LABELS } from '@/constants/labels'
import { formatDate, formatMoney } from '@/utils/format'
import { INVOICE_LABELS } from '../constants'
import type { InvoiceListItem } from '../types/invoice.types'
import { InvoiceStatusBadge } from './InvoiceStatusBadge'

const column = createDataTableColumnHelper<InvoiceListItem>()

const muted = { cellClassName: 'text-gray-600' }
const amount = { align: COLUMN_ALIGNS.right, cellClassName: 'whitespace-nowrap text-gray-600' } as const

export const invoiceColumns = column.columns([
  column.accessor('studentName', {
    header: FIELD_LABELS.student,
    meta: muted,
  }),
  column.accessor('className', { header: FIELD_LABELS.class, meta: muted }),
  column.accessor('period', { header: 'Period', meta: muted }),
  column.accessor('dueDate', {
    header: INVOICE_LABELS.due,
    meta: { cellClassName: 'whitespace-nowrap text-gray-600' },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  column.accessor('total', { header: INVOICE_LABELS.total, meta: amount, cell: ({ getValue }) => formatMoney(getValue()) }),
  column.accessor('paid', { header: INVOICE_LABELS.paid, meta: amount, cell: ({ getValue }) => formatMoney(getValue()) }),
  column.accessor('balance', {
    header: INVOICE_LABELS.balance,
    meta: { align: COLUMN_ALIGNS.right, cellClassName: 'whitespace-nowrap font-medium text-gray-900' },
    cell: ({ getValue }) => formatMoney(getValue()),
  }),
  column.accessor('status', {
    header: FIELD_LABELS.status,
    cell: ({ row }) => <InvoiceStatusBadge status={row.original.status} isOverdue={row.original.isOverdue} />,
  }),
  column.accessor('instituteName', { header: FIELD_LABELS.institute, meta: muted }),
])
