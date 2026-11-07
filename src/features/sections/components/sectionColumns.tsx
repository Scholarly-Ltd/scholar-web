import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import type { SectionListItem } from '../types/section.types'

const column = createDataTableColumnHelper<SectionListItem>()

export const sectionColumns = column.columns([
  column.accessor('name', {
    header: 'Name',
    meta: { cellClassName: 'text-gray-600' },
  }),
  column.accessor('instituteName', {
    header: 'Institute',
    meta: { cellClassName: 'text-gray-600' },
  }),
  column.accessor('isActive', {
    header: 'Status',
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
