import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { FIELD_LABELS } from '@/constants/labels'
import { STUDENT_LABELS } from '../constants'
import type { StudentListItem } from '../types/student.types'

const column = createDataTableColumnHelper<StudentListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const studentColumns = column.columns([
  column.accessor('fullName', {
    header: FIELD_LABELS.name,
    meta: muted,
  }),
  column.accessor('rollNumber', { header: 'Roll no.', meta: muted }),
  column.accessor('className', { header: FIELD_LABELS.class, meta: muted }),
  column.accessor('section', { header: FIELD_LABELS.section, meta: muted }),
  column.accessor('instituteName', { header: FIELD_LABELS.institute, meta: muted }),
  column.accessor('guardianName', { header: STUDENT_LABELS.guardian, meta: muted }),
  column.accessor('phoneNumber', { header: 'Phone', meta: muted }),
  column.accessor('isActive', {
    header: FIELD_LABELS.status,
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
