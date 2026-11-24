import type { ColumnVisibilityState, Header, OnChangeFn, RowData, RowSelectionState } from '@tanstack/react-table'
import { clsx } from 'clsx'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { type ReactNode, useMemo, useState } from 'react'
import { Pagination } from '@/components/ui/Pagination'
import { PencilLoader } from '@/components/ui/PencilLoader'
import { PageSpinner } from '@/components/ui/Spinner'
import { COLUMN_ALIGNS, type ColumnAlign } from '@/components/ui/variants'
import type { PagedResult } from '@/@types/paging'
import { ACTION_LABELS, EMPTY_STATE_TEXT } from '@/constants/labels'
import { PROGRESS_MESSAGES } from '@/constants/messages'
import { DataTableSearch } from './DataTableSearch'
import { rowActionsColumn } from './row-actions-column'
import { selectionColumn } from './selection-column'
import { type DataTableColumns, type DataTableFeatures, type RowAction, useDataTable } from './table-hook'
import { type DataTableState, useClampPage } from './use-data-table-state'

interface DataTableQuery<TData extends RowData> {
  data: PagedResult<TData> | undefined
  isPending: boolean
  isFetching: boolean
  isPlaceholderData: boolean
  error: unknown
}

interface DataTableProps<TData extends RowData> {
  columns: DataTableColumns<TData>
  query: DataTableQuery<TData>
  state: DataTableState
  getRowId: (row: TData) => string
  label: string
  title?: ReactNode
  columnVisibility?: ColumnVisibilityState
  searchable?: boolean
  // False for a short list loaded whole, which needs no pagination bar.
  paginated?: boolean
  searchPlaceholder?: string
  toolbar?: ReactNode
  emptyState?: ReactNode
  // Passing these adds a checkbox column. Selection is by row id, so it survives paging.
  rowSelection?: RowSelectionState
  onRowSelectionChange?: OnChangeFn<RowSelectionState>
  // Adds the checkbox column with the selection kept inside the table, for pages that don't read it yet.
  selectable?: boolean
  // Adds a ⋮ menu column (after the checkboxes) with these actions.
  rowActions?: (row: TData) => RowAction[]
}

const NO_ROWS: never[] = []
const ALL_COLUMNS_VISIBLE: ColumnVisibilityState = {}
const NO_SELECTION: RowSelectionState = {}

// Header and body rows share one height.
const CELL_CLASSES = 'h-[58.5px] px-4'

const alignClasses: Record<ColumnAlign, string> = {
  [COLUMN_ALIGNS.left]: 'text-left',
  [COLUMN_ALIGNS.center]: 'text-center',
  [COLUMN_ALIGNS.right]: 'text-right',
}

export function DataTable<TData extends RowData>({
  columns,
  query,
  state,
  getRowId,
  label,
  title = label,
  columnVisibility = ALL_COLUMNS_VISIBLE,
  searchable = true,
  paginated = true,
  searchPlaceholder = ACTION_LABELS.search,
  toolbar,
  emptyState,
  rowSelection = NO_SELECTION,
  onRowSelectionChange,
  selectable: selectableProp = false,
  rowActions,
}: DataTableProps<TData>) {
  const { data, isPending, isFetching, isPlaceholderData, error } = query
  const [ownSelection, setOwnSelection] = useState<RowSelectionState>({})
  const controlledSelection = onRowSelectionChange !== undefined
  const selectable = controlledSelection || selectableProp

  const hasRowActions = rowActions !== undefined

  const tableColumns = useMemo(
    () => [...(selectable ? [selectionColumn<TData>()] : []), ...(hasRowActions ? [rowActionsColumn<TData>()] : []), ...columns],
    [selectable, hasRowActions, columns],
  )

  const table = useDataTable({
    columns: tableColumns,
    data: data?.items ?? NO_ROWS,
    rowCount: data?.totalCount ?? 0,
    getRowId,
    enableRowSelection: selectable,
    state: {
      pagination: state.pagination,
      sorting: state.sorting,
      columnVisibility,
      rowSelection: controlledSelection ? rowSelection : ownSelection,
    },
    onPaginationChange: state.onPaginationChange,
    onSortingChange: state.onSortingChange,
    onRowSelectionChange: controlledSelection ? onRowSelectionChange : setOwnSelection,
    meta: { rowActions },
  })

  const pageCount = table.getPageCount()
  const { pageIndex, pageSize } = state.pagination

  useClampPage(state, pageCount, data !== undefined && !isPlaceholderData)

  const headerGroups = table.getHeaderGroups()
  const rows = table.getRowModel().rows

  let body: ReactNode

  if (isPending) {
    // The pencil is drawn under the header instead, centred in the space the rows will fill.
    body = null
  } else if (error) {
    // The query client's toast says what failed and offers Try again; the table stays empty.
    body = null
  } else if (rows.length === 0) {
    // Rendered under the table instead, centred in the space the rows would fill.
    body = null
  } else {
    body = rows.map((row) => (
      <tr
        key={row.id}
        data-selected={row.getIsSelected() || undefined}
        className="transition-colors hover:bg-gray-50 data-selected:bg-brand-50"
      >
        {row.getVisibleCells().map((cell) => {
          const meta = cell.column.columnDef.meta

          return (
            <td key={cell.id} className={clsx(CELL_CLASSES, meta?.align && alignClasses[meta.align], meta?.cellClassName)}>
              <table.FlexRender cell={cell} />
            </td>
          )
        })}
      </tr>
    ))
  }

  return (
    <div className="glass-panel -mx-2 flex min-h-80 flex-1 flex-col overflow-hidden rounded-2xl">
      {/* From sm up, as tall as a table row (CELL_CLASSES); it only grows if the filters wrap. */}
      <div className="flex shrink-0 flex-col gap-3 border-b border-gray-200 bg-gray-50 p-4 sm:min-h-[58.5px] sm:flex-row sm:items-center sm:justify-between sm:py-2">
        {/* On phones the page header already names the table, so only the filters stay. */}
        <div className={clsx('flex-wrap items-center gap-3', toolbar ? 'flex' : 'hidden sm:flex')}>
          <h2 className="hidden text-lg font-medium tracking-tight text-gray-900 sm:block">{title}</h2>
          {toolbar}
        </div>
        {searchable && <DataTableSearch value={state.search} onChange={state.onSearchChange} placeholder={searchPlaceholder} />}
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
        {/* A new page, search or sort: the previous rows stay, faded under the pencil, until it arrives. */}
        {isFetching && !isPending && (
          <div
            role="status"
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#090a0f]/55 backdrop-blur-sm"
          >
            <PencilLoader className="size-14" />
            <span className="sr-only">{PROGRESS_MESSAGES.loading}</span>
          </div>
        )}

        <div className="flex min-h-0 flex-1 flex-col overflow-auto">
          <table aria-label={label} aria-busy={isFetching} className="w-full text-sm text-gray-700">
            <thead className="sticky top-0 z-10 bg-(--surface-sticky) text-xs font-medium tracking-wide text-gray-500 uppercase shadow-[inset_0_-1px_0] shadow-gray-200">
              {headerGroups.map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => (
                    <HeaderCell key={header.id} header={header}>
                      {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                    </HeaderCell>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-gray-100">{body}</tbody>
          </table>

          {isPending && <PageSpinner />}

          {/* Not after a failure: "No records" would claim the list is empty when it didn't load. */}
          {!isPending && !error && body === null && (
            <div className="flex flex-1 items-center justify-center">
              {emptyState ?? <p className="px-4 py-14 text-center text-gray-500">{EMPTY_STATE_TEXT.noRecords}</p>}
            </div>
          )}
        </div>
      </div>

      {paginated && !isPending && !error && (
        <Pagination
          page={pageIndex + 1}
          pageCount={pageCount}
          pageSize={pageSize}
          totalCount={table.getRowCount()}
          pageSizeOptions={state.pageSizeOptions}
          onPageChange={(page) => table.setPageIndex(page - 1)}
          onPageSizeChange={(size) => table.setPagination({ pageIndex: 0, pageSize: size })}
        />
      )}
    </div>
  )
}

function HeaderCell<TData extends RowData>({
  header,
  children,
}: {
  header: Header<DataTableFeatures, TData, unknown>
  children: ReactNode
}) {
  const { column } = header
  const meta = column.columnDef.meta
  const align = meta?.align ?? COLUMN_ALIGNS.left
  const className = clsx(CELL_CLASSES, 'whitespace-nowrap', alignClasses[align], meta?.headerClassName)

  if (!column.getCanSort()) {
    return (
      <th scope="col" colSpan={header.colSpan} className={className}>
        {children}
      </th>
    )
  }

  const sorted = column.getIsSorted()
  const SortIcon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ChevronsUpDown

  return (
    <th
      scope="col"
      colSpan={header.colSpan}
      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}
      className={className}
    >
      <button
        type="button"
        onClick={column.getToggleSortingHandler()}
        className={clsx(
          'group inline-flex items-center gap-1 rounded uppercase hover:text-gray-900 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none',
          align === COLUMN_ALIGNS.right && 'flex-row-reverse',
          sorted && 'text-gray-900',
        )}
      >
        {children}
        <SortIcon aria-hidden className={clsx('size-3.5', !sorted && 'text-gray-300 group-hover:text-gray-500')} />
      </button>
    </th>
  )
}
