import { createDataTableColumnHelper } from '@/components/data-table'
import { FIELD_LABELS } from '@/constants/labels'
import type { TestSubjectRow } from '../types/testGroup.types'
import { MarksInput } from './MarksInput'

const column = createDataTableColumnHelper<TestSubjectRow>()

// The list is loaded whole and is short, so nothing sorts.
export const testSubjectColumns = column.columns([
  column.accessor('name', {
    header: FIELD_LABELS.subject,
    enableSorting: false,
    meta: { cellClassName: 'text-gray-600' },
  }),
  column.accessor('code', { header: FIELD_LABELS.code, enableSorting: false, meta: { cellClassName: 'text-gray-600' } }),
  column.display({
    id: 'maxMarks',
    header: 'Max marks',
    cell: ({ row }) => (
      <MarksInput
        subjectId={row.original.subjectId ?? 0}
        field="maxMarks"
        label={`${row.original.name} max marks`}
        disabled={!row.getIsSelected()}
      />
    ),
  }),
  column.display({
    id: 'passingMarks',
    header: 'Passing marks',
    cell: ({ row }) => (
      <MarksInput
        subjectId={row.original.subjectId ?? 0}
        field="passingMarks"
        label={`${row.original.name} passing marks`}
        disabled={!row.getIsSelected()}
      />
    ),
  }),
])
