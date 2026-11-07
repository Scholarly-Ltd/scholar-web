import { createDataTableColumnHelper } from '@/components/data-table'
import { formatDate, formatMoney } from '@/utils/format'
import type { ExpenseListItem } from '../types/expense.types'

const column = createDataTableColumnHelper<ExpenseListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const expenseColumns = column.columns([
  column.accessor('date', {
    header: 'Date',
    meta: { cellClassName: 'whitespace-nowrap text-gray-600' },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  column.accessor('name', {
    header: 'Expense',
    meta: muted,
  }),
  column.accessor('type', { header: 'Type', meta: muted }),
  column.accessor('invoiceNumber', {
    header: 'Invoice no.',
    meta: muted,
    cell: ({ getValue }) => getValue() || '—',
  }),
  column.accessor('paymentThrough', { header: 'Paid by', meta: muted }),
  column.accessor('amount', {
    header: 'Amount',
    meta: { align: 'right', cellClassName: 'whitespace-nowrap font-medium text-gray-900' },
    cell: ({ getValue }) => formatMoney(getValue()),
  }),
  column.accessor('instituteName', { header: 'Institute', meta: muted }),
])
