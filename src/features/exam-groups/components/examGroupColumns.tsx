import { createDataTableColumnHelper } from '@/components/data-table'
import { COLUMN_ALIGNS } from '@/components/ui/variants'
import { ActiveBadge } from '@/components/ui/Badge'
import { FIELD_LABELS } from '@/constants/labels'
import { formatDate } from '@/utils/format'
import type { ExamGroupListItem } from '../types/examGroup.types'

const column = createDataTableColumnHelper<ExamGroupListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const examGroupColumns = column.columns([
  column.accessor('name', {
    header: FIELD_LABELS.name,
    meta: muted,
  }),
  column.accessor('examType', { header: FIELD_LABELS.type, meta: muted }),
  column.accessor('date', {
    header: FIELD_LABELS.date,
    meta: { cellClassName: 'whitespace-nowrap text-gray-600' },
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  column.accessor('examCount', { header: FIELD_LABELS.exams, meta: { align: COLUMN_ALIGNS.right, cellClassName: 'text-gray-600' } }),
  column.accessor('instituteName', { header: FIELD_LABELS.institute, meta: muted }),
  column.accessor('isActive', {
    header: FIELD_LABELS.status,
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
