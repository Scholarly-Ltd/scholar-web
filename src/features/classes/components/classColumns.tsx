import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { FIELD_LABELS } from '@/constants/labels'
import { formatList } from '@/utils/format'
import type { ClassListItem } from '../types/class.types'

const column = createDataTableColumnHelper<ClassListItem>()

const muted = { cellClassName: 'text-gray-600' }

export const classColumns = column.columns([
  column.accessor('name', {
    header: FIELD_LABELS.name,
    meta: muted,
  }),
  column.accessor('sections', {
    header: FIELD_LABELS.sections,
    enableSorting: false,
    meta: muted,
    cell: ({ getValue }) => formatList(getValue()?.map((section) => section.name ?? '')),
  }),
  column.accessor('instituteName', { header: FIELD_LABELS.institute, meta: muted }),
  column.accessor('isActive', {
    header: FIELD_LABELS.status,
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
