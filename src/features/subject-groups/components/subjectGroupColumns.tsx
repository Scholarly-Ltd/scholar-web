import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { FIELD_LABELS } from '@/constants/labels'
import { formatList } from '@/utils/format'
import type { SubjectGroupListItem } from '../types/subjectGroup.types'

const column = createDataTableColumnHelper<SubjectGroupListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const subjectGroupColumns = column.columns([
  column.accessor('name', {
    header: FIELD_LABELS.name,
    meta: muted,
  }),
  column.accessor('className', { header: FIELD_LABELS.class, meta: muted }),
  column.accessor('sections', {
    header: FIELD_LABELS.sections,
    enableSorting: false,
    meta: muted,
    cell: ({ getValue }) => formatList(getValue()),
  }),
  column.accessor('subjects', {
    header: FIELD_LABELS.subjects,
    enableSorting: false,
    meta: { cellClassName: 'max-w-xs truncate text-gray-600' },
    cell: ({ getValue }) => formatList(getValue()),
  }),
  column.accessor('instituteName', { header: FIELD_LABELS.institute, meta: muted }),
  column.accessor('isActive', {
    header: FIELD_LABELS.status,
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
