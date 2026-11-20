import { createDataTableColumnHelper } from '@/components/data-table'
import { COLUMN_ALIGNS } from '@/components/ui/variants'
import { FIELD_LABELS } from '@/constants/labels'
import { formatDate, formatMoney } from '@/utils/format'
import { EXPENSE_LABELS } from '../constants'
import type { ExpenseListItem } from '../types/expense.types'

const column = createDataTableColumnHelper<ExpenseListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const expenseColumns = column.columns([
  column.accessor('date', {
    header: FIELD_LABELS.date,
    meta: { cellClassName: 'whitespace-nowrap text-gray-600' },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  column.accessor('name', {
    header: EXPENSE_LABELS.expense,
    meta: muted,
  }),
  column.accessor('type', { header: FIELD_LABELS.type, meta: muted }),
  column.accessor('invoiceNumber', {
    header: EXPENSE_LABELS.invoiceNumber,
    meta: muted,
    cell: ({ getValue }) => getValue() || '—',
  }),
  column.accessor('paymentThrough', { header: EXPENSE_LABELS.paidBy, meta: muted }),
  column.accessor('amount', {
    header: 'Amount',
    meta: { align: COLUMN_ALIGNS.right, cellClassName: 'whitespace-nowrap font-medium text-gray-900' },
    cell: ({ getValue }) => formatMoney(getValue()),
  }),
  column.accessor('instituteName', { header: FIELD_LABELS.institute, meta: muted }),
])
