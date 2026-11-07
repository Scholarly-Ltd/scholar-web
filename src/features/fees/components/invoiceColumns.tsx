import { createDataTableColumnHelper } from '@/components/data-table'
import { formatDate, formatMoney } from '@/utils/format'
import type { InvoiceListItem } from '../types/invoice.types'
import { InvoiceStatusBadge } from './InvoiceStatusBadge'

const column = createDataTableColumnHelper<InvoiceListItem>()

const muted = { cellClassName: 'text-gray-600' }
const amount = { align: 'right', cellClassName: 'whitespace-nowrap text-gray-600' } as const

export const invoiceColumns = column.columns([
  column.accessor('studentName', {
    header: 'Student',
    meta: muted,
  }),
  column.accessor('className', { header: 'Class', meta: muted }),
  column.accessor('period', { header: 'Period', meta: muted }),
  column.accessor('dueDate', {
    header: 'Due',
    meta: { cellClassName: 'whitespace-nowrap text-gray-600' },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  column.accessor('total', { header: 'Total', meta: amount, cell: ({ getValue }) => formatMoney(getValue()) }),
  column.accessor('paid', { header: 'Paid', meta: amount, cell: ({ getValue }) => formatMoney(getValue()) }),
  column.accessor('balance', {
    header: 'Balance',
    meta: { align: 'right', cellClassName: 'whitespace-nowrap font-medium text-gray-900' },
    cell: ({ getValue }) => formatMoney(getValue()),
  }),
  column.accessor('status', {
    header: 'Status',
    cell: ({ row }) => <InvoiceStatusBadge status={row.original.status} isOverdue={row.original.isOverdue} />,
  }),
  column.accessor('instituteName', { header: 'Institute', meta: muted }),
])
