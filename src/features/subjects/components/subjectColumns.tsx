import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { FIELD_LABELS } from '@/constants/labels'
import type { InstituteSubjectListItem } from '../types/subject.types'

const column = createDataTableColumnHelper<InstituteSubjectListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const subjectColumns = column.columns([
  column.accessor('name', {
    header: FIELD_LABELS.name,
    meta: muted,
  }),
  column.accessor('code', { header: FIELD_LABELS.code, meta: muted }),
  column.accessor('type', { header: FIELD_LABELS.type, meta: muted }),
  column.accessor('instituteName', { header: FIELD_LABELS.institute, meta: muted }),
  column.accessor('isActive', {
    header: FIELD_LABELS.status,
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
