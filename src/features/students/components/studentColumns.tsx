import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import type { StudentListItem } from '../types/student.types'

const column = createDataTableColumnHelper<StudentListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const studentColumns = column.columns([
  column.accessor('fullName', {
    header: 'Name',
    meta: muted,
  }),
  column.accessor('rollNumber', { header: 'Roll no.', meta: muted }),
  column.accessor('className', { header: 'Class', meta: muted }),
  column.accessor('section', { header: 'Section', meta: muted }),
  column.accessor('instituteName', { header: 'Institute', meta: muted }),
  column.accessor('guardianName', { header: 'Guardian', meta: muted }),
  column.accessor('phoneNumber', { header: 'Phone', meta: muted }),
  column.accessor('isActive', {
    header: 'Status',
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
