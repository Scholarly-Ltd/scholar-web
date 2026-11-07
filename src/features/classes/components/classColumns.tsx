import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { formatList } from '@/utils/format'
import type { ClassListItem } from '../types/class.types'

const column = createDataTableColumnHelper<ClassListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const classColumns = column.columns([
  column.accessor('name', {
    header: 'Name',
    meta: muted,
  }),
  column.accessor('sections', {
    header: 'Sections',
    enableSorting: false,
    meta: muted,
    cell: ({ getValue }) => formatList(getValue()?.map((section) => section.name ?? '')),
  }),
  column.accessor('instituteName', { header: 'Institute', meta: muted }),
  column.accessor('isActive', {
    header: 'Status',
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
