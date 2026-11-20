import type { ColumnDef, RowData } from '@tanstack/react-table'
import { Checkbox } from '@/components/ui/Checkbox'
import { A11Y_LABELS } from '@/constants/labels'
import { createDataTableColumnHelper, type DataTableFeatures } from './table-hook'

const SELECTION_COLUMN_ID = 'select'

export function selectionColumn<TData extends RowData>(): ColumnDef<DataTableFeatures, TData, unknown> {
  return createDataTableColumnHelper<TData>().display({
    id: SELECTION_COLUMN_ID,
    enableSorting: false,
    enableHiding: false,
    meta: { headerClassName: 'w-12 pr-0 pl-6', cellClassName: 'w-12 pr-0 pl-6' },
    header: ({ table }) => (
      <Checkbox
        aria-label={A11Y_LABELS.selectAllRows}
        checked={table.getIsAllPageRowsSelected()}
        indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
        onChange={(event) => table.toggleAllPageRowsSelected(event.target.checked)}
      />
    ),
    // The row handler (not toggleSelected) supports Shift+click range selection.
    cell: ({ row }) => (
      <Checkbox
        aria-label={A11Y_LABELS.selectRow}
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onChange={row.getToggleSelectedHandler()}
      />
    ),
  })
}
