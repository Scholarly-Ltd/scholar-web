import type { ColumnDef, RowData } from '@tanstack/react-table'
import { A11Y_LABELS } from '@/constants/labels'
import { RowActionsMenu } from './RowActionsMenu'
import { createDataTableColumnHelper, type DataTableFeatures } from './table-hook'

const ROW_ACTIONS_COLUMN_ID = 'actions'

export function rowActionsColumn<TData extends RowData>(): ColumnDef<DataTableFeatures, TData, unknown> {
  return createDataTableColumnHelper<TData>().display({
    id: ROW_ACTIONS_COLUMN_ID,
    enableSorting: false,
    enableHiding: false,
    meta: { headerClassName: 'w-12 px-1', cellClassName: 'w-12 px-1' },
    header: () => <span className="sr-only">{A11Y_LABELS.rowActionsColumn}</span>,
    cell: ({ row, table }) => <RowActionsMenu actions={table.options.meta?.rowActions?.(row.original) ?? []} />,
  })
}
