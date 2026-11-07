import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { formatDate } from '@/utils/format'
import type { InstituteListItem } from '../types/institute.types'

const column = createDataTableColumnHelper<InstituteListItem>()

export const instituteColumns = column.columns([
  column.accessor('name', {
    header: 'Name',
    meta: { cellClassName: 'text-gray-600' },
  }),
  column.accessor('address', {
    header: 'Address',
    meta: { cellClassName: 'max-w-sm truncate text-gray-600' },
    cell: ({ getValue }) => getValue() || '—',
  }),
  column.accessor('createdAt', {
    header: 'Added',
    meta: { cellClassName: 'whitespace-nowrap text-gray-600' },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  column.accessor('isActive', {
    header: 'Status',
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
