import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { formatDate } from '@/utils/format'
import type { TestGroupListItem } from '../types/testGroup.types'

const column = createDataTableColumnHelper<TestGroupListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const testGroupColumns = column.columns([
  column.accessor('name', {
    header: 'Name',
    meta: muted,
  }),
  column.accessor('date', {
    header: 'Date',
    meta: { cellClassName: 'whitespace-nowrap text-gray-600' },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  column.accessor('testCount', { header: 'Tests', meta: { align: 'right', cellClassName: 'text-gray-600' } }),
  column.accessor('instituteName', { header: 'Institute', meta: muted }),
  column.accessor('isActive', {
    header: 'Status',
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
