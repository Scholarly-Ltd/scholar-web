import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { formatDate } from '@/utils/format'
import type { ExamGroupListItem } from '../types/examGroup.types'

const column = createDataTableColumnHelper<ExamGroupListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const examGroupColumns = column.columns([
  column.accessor('name', {
    header: 'Name',
    meta: muted,
  }),
  column.accessor('examType', { header: 'Type', meta: muted }),
  column.accessor('date', {
    header: 'Date',
    meta: { cellClassName: 'whitespace-nowrap text-gray-600' },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  column.accessor('examCount', { header: 'Exams', meta: { align: 'right', cellClassName: 'text-gray-600' } }),
  column.accessor('instituteName', { header: 'Institute', meta: muted }),
  column.accessor('isActive', {
    header: 'Status',
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
