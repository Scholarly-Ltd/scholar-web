import {
  type ColumnDef,
  type RowData,
  columnVisibilityFeature,
  createTableHook,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
} from '@tanstack/react-table'
import type { LucideIcon } from 'lucide-react'
import type { ColumnAlign, MenuItemTone } from '@/components/ui/variants'

export interface DataTableColumnMeta {
  align?: ColumnAlign
  headerClassName?: string
  cellClassName?: string
}

export interface RowAction {
  label: string
  icon?: LucideIcon
  onSelect: () => void
  tone?: MenuItemTone
  disabled?: boolean
  separatorBefore?: boolean
}

/**
 * Shows the ⋮ menu column before a table has any actions; the menu says none are available.
 */
export const noRowActions = (): RowAction[] => []

/**
 * getRowId for rows keyed by their `id`: a stable function, and selection follows the record across pages.
 */
export const rowIdFromId = (row: { id?: number | string | null }) => String(row.id)

export interface DataTableMeta {
  // Read by the actions column at render, so a new function each render doesn't rebuild the columns.
  rowActions?(row: unknown): RowAction[]
}

// No client row models: the API pages and sorts.
const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  columnVisibilityFeature,
  rowSelectionFeature,
  columnMeta: metaHelper<DataTableColumnMeta>(),
  tableMeta: metaHelper<DataTableMeta>(),
})

export type DataTableFeatures = typeof dataTableFeatures

export type DataTableColumns<TData extends RowData> = Array<ColumnDef<DataTableFeatures, TData, any>>

export const { createAppColumnHelper: createDataTableColumnHelper, useAppTable: useDataTable } = createTableHook({
  features: dataTableFeatures,
  manualPagination: true,
  manualSorting: true,
  // The API sorts by a single column.
  enableMultiSort: false,
  sortDescFirst: false,
})
