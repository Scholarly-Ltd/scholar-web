import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { FIELD_LABELS } from '@/constants/labels'
import { formatDate } from '@/utils/format'
import type { InstituteListItem } from '../types/institute.types'

const column = createDataTableColumnHelper<InstituteListItem>()

export const instituteColumns = column.columns([
  column.accessor('name', {
    header: FIELD_LABELS.name,
    meta: { cellClassName: 'text-gray-600' },
  }),
  column.accessor('address', {
    header: FIELD_LABELS.address,
    meta: { cellClassName: 'max-w-sm truncate text-gray-600' },
    cell: ({ getValue }) => getValue() || '—',
  }),
  column.accessor('createdAt', {
    header: 'Added',
    meta: { cellClassName: 'whitespace-nowrap text-gray-600' },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  column.accessor('isActive', {
    header: FIELD_LABELS.status,
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
