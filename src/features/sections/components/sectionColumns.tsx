import { createDataTableColumnHelper } from '@/components/data-table'
import { ActiveBadge } from '@/components/ui/Badge'
import { FIELD_LABELS } from '@/constants/labels'
import type { SectionListItem } from '../types/section.types'

const column = createDataTableColumnHelper<SectionListItem>()

export const sectionColumns = column.columns([
  column.accessor('name', {
    header: FIELD_LABELS.name,
    meta: { cellClassName: 'text-gray-600' },
  }),
  column.accessor('instituteName', {
    header: FIELD_LABELS.institute,
    meta: { cellClassName: 'text-gray-600' },
  }),
  column.accessor('isActive', {
    header: FIELD_LABELS.status,
    cell: ({ getValue }) => <ActiveBadge active={getValue()} />,
  }),
])
