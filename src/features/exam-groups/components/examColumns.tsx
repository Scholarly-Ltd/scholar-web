import { createDataTableColumnHelper } from '@/components/data-table'
import { COLUMN_ALIGNS } from '@/components/ui/variants'
import { ActiveBadge } from '@/components/ui/Badge'
import { FIELD_LABELS } from '@/constants/labels'
import { formatList } from '@/utils/format'
import { EXAM_LABELS } from '../constants'
import type { ExamListItem } from '../types/examGroup.types'

const column = createDataTableColumnHelper<ExamListItem>()

const muted = { cellClassName: 'text-gray-600' }
const count = { align: COLUMN_ALIGNS.right, cellClassName: 'text-gray-600' } as const

// Sections and the counts are computed in SQL, so the API can't sort by them.
export const examColumns = column.columns([
  column.accessor('name', { header: FIELD_LABELS.name, meta: { cellClassName: 'whitespace-nowrap text-gray-600' } }),
  column.accessor('session', { header: EXAM_LABELS.session, meta: muted, cell: ({ getValue }) => getValue() || '—' }),
  column.accessor('className', { header: FIELD_LABELS.class, meta: muted, cell: ({ getValue }) => getValue() || '—' }),
  column.accessor('sections', {
    header: FIELD_LABELS.sections,
    enableSorting: false,
    meta: muted,
    cell: ({ getValue }) => formatList(getValue()),
  }),
  column.accessor('noOfFailedSubjects', { header: EXAM_LABELS.failedSubjects, meta: count }),
  column.accessor('subjectCount', { header: FIELD_LABELS.subjects, enableSorting: false, meta: count }),
  column.accessor('studentCount', { header: FIELD_LABELS.students, enableSorting: false, meta: count }),
  column.accessor('publish', { header: EXAM_LABELS.publish, cell: ({ getValue }) => <ActiveBadge active={getValue()} /> }),
  column.accessor('publishResult', { header: EXAM_LABELS.publishResult, cell: ({ getValue }) => <ActiveBadge active={getValue()} /> }),
])
