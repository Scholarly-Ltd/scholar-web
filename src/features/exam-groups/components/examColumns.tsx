import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { formatList } from '@/utils/format'
import type { ExamListItem } from '../types/examGroup.types'

const column = createDataTableColumnHelper<ExamListItem>()

const muted = { cellClassName: 'text-gray-600' }
const count = { align: 'right', cellClassName: 'text-gray-600' } as const

// Sections and the counts are computed in SQL, so the API can't sort by them.
export const examColumns = column.columns([
  column.accessor('name', { header: 'Name', meta: { cellClassName: 'whitespace-nowrap text-gray-600' } }),
  column.accessor('session', { header: 'Session', meta: muted, cell: ({ getValue }) => getValue() || '—' }),
  column.accessor('className', { header: 'Class', meta: muted, cell: ({ getValue }) => getValue() || '—' }),
  column.accessor('sections', { header: 'Sections', enableSorting: false, meta: muted, cell: ({ getValue }) => formatList(getValue()) }),
  column.accessor('noOfFailedSubjects', { header: 'Failed subjects', meta: count }),
  column.accessor('subjectCount', { header: 'Subjects', enableSorting: false, meta: count }),
  column.accessor('studentCount', { header: 'Students', enableSorting: false, meta: count }),
  column.accessor('publish', { header: 'Publish', cell: ({ getValue }) => <ActiveBadge active={getValue()} /> }),
  column.accessor('publishResult', { header: 'Publish result', cell: ({ getValue }) => <ActiveBadge active={getValue()} /> }),
])
