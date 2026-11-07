import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { formatList } from '@/utils/format'
import type { SubjectGroupListItem } from '../types/subjectGroup.types'

const column = createDataTableColumnHelper<SubjectGroupListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const subjectGroupColumns = column.columns([
  column.accessor('name', {
    header: 'Name',
    meta: muted,
  }),
  column.accessor('className', { header: 'Class', meta: muted }),
  column.accessor('sections', {
    header: 'Sections',
    enableSorting: false,
    meta: muted,
    cell: ({ getValue }) => formatList(getValue()),
  }),
  column.accessor('subjects', {
    header: 'Subjects',
    enableSorting: false,
    meta: { cellClassName: 'max-w-xs truncate text-gray-600' },
    cell: ({ getValue }) => formatList(getValue()),
  }),
  column.accessor('instituteName', { header: 'Institute', meta: muted }),
  column.accessor('isActive', {
    header: 'Status',
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
