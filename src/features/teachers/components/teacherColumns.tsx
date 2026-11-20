import { createDataTableColumnHelper } from '@/components/data-table'
import { FIELD_LABELS } from '@/constants/labels'
import { formatList } from '@/utils/format'
import type { TeacherListItem } from '../types/teacher.types'

const column = createDataTableColumnHelper<TeacherListItem>()

const muted = { cellClassName: 'text-gray-600' }

// Subjects and classes are joined from every assignment in SQL, so the API can't sort by them.
export const teacherColumns = column.columns([
  column.accessor('name', {
    header: FIELD_LABELS.name,
    meta: muted,
    cell: ({ getValue }) => getValue() || '—',
  }),
  column.accessor('subjects', {
    header: FIELD_LABELS.subjects,
    enableSorting: false,
    meta: muted,
    cell: ({ getValue }) => formatList(getValue()),
  }),
  column.accessor('classes', {
    header: FIELD_LABELS.classes,
    enableSorting: false,
    meta: muted,
    cell: ({ getValue }) => formatList(getValue()),
  }),
])
