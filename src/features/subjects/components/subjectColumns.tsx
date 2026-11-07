import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import type { InstituteSubjectListItem } from '../types/subject.types'

const column = createDataTableColumnHelper<InstituteSubjectListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const subjectColumns = column.columns([
  column.accessor('name', {
    header: 'Name',
    meta: muted,
  }),
  column.accessor('code', { header: 'Code', meta: muted }),
  column.accessor('type', { header: 'Type', meta: muted }),
  column.accessor('instituteName', { header: 'Institute', meta: muted }),
  column.accessor('isActive', {
    header: 'Status',
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
