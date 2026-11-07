import { createDataTableColumnHelper } from '@/components/data-table'
import { formatList } from '@/utils/format'
import type { TeacherListItem } from '../types/teacher.types'

const column = createDataTableColumnHelper<TeacherListItem>()

const muted = { cellClassName: 'text-gray-600' }

// Subjects and classes are joined from every assignment in SQL, so the API can't sort by them.
export const teacherColumns = column.columns([
  column.accessor('name', {
    header: 'Name',
    meta: muted,
    cell: ({ getValue }) => getValue() || '—',
  }),
  column.accessor('subjects', { header: 'Subjects', enableSorting: false, meta: muted, cell: ({ getValue }) => formatList(getValue()) }),
  column.accessor('classes', { header: 'Classes', enableSorting: false, meta: muted, cell: ({ getValue }) => formatList(getValue()) }),
])
