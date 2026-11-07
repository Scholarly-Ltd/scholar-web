import { functionalUpdate, type OnChangeFn, type PaginationState, type SortingState } from '@tanstack/react-table'
import { useCallback, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { PageQuery } from '@/@types/paging'
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from '@/constants/paging'

export interface DataTableStateOptions<TFilter extends string> {
  defaultPageSize?: number
  // Keeps two tables on one page from sharing URL parameters.
  paramPrefix?: string
  // Extra list filters, each kept in the URL under its own name.
  filterKeys?: readonly TFilter[]
}

export interface DataTableState<TFilter extends string = string> {
  query: PageQuery
  filters: Record<TFilter, string>
  pagination: PaginationState
  sorting: SortingState
  search: string
  // A search or filter is narrowing the list, so an empty one means "no matches", not "none yet".
  isFiltered: boolean
  pageSizeOptions: readonly number[]
  onPaginationChange: OnChangeFn<PaginationState>
  onSortingChange: OnChangeFn<SortingState>
  onSearchChange: (search: string) => void
  clampPage: (pageCount: number) => void
  setFilters(changes: Partial<Record<TFilter, string | null>>): void
}

type ParamChanges = Record<string, string | null>

const NO_FILTERS: readonly never[] = []

/**
 * Paging, search and sort for a DataTable, kept in the URL so back, reload and shared links restore the view.
 */
export function useDataTableState<TFilter extends string = never>({
  defaultPageSize = DEFAULT_PAGE_SIZE,
  paramPrefix = '',
  filterKeys = NO_FILTERS,
}: DataTableStateOptions<TFilter> = {}): DataTableState<TFilter> {
  const [searchParams, setSearchParams] = useSearchParams()

  const pageSizeOptions = useMemo(
    () => [...new Set([...PAGE_SIZE_OPTIONS, defaultPageSize])].sort((a, b) => a - b),
    [defaultPageSize],
  )

  const read = (name: string) => searchParams.get(paramPrefix + name)

  const page = parsePositiveInt(read('page')) ?? 1
  const requestedSize = parsePositiveInt(read('size'))
  const pageSize = requestedSize !== null && pageSizeOptions.includes(requestedSize) ? requestedSize : defaultPageSize
  const search = read('q')?.trim() ?? ''
  const sortBy = read('sort') || undefined
  const sortDesc = sortBy !== undefined && read('order') === 'desc'

  const update = useCallback(
    (changes: ParamChanges, replace = false) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)

          for (const [name, value] of Object.entries(changes)) {
            if (value === null || value === undefined || value === '') {
              next.delete(paramPrefix + name)
            } else {
              next.set(paramPrefix + name, value)
            }
          }

          return next
        },
        { replace },
      )
    },
    [setSearchParams, paramPrefix],
  )

  const pagination = useMemo<PaginationState>(() => ({ pageIndex: page - 1, pageSize }), [page, pageSize])

  const sorting = useMemo<SortingState>(() => (sortBy ? [{ id: sortBy, desc: sortDesc }] : []), [sortBy, sortDesc])

  const filters = useMemo(
    () => Object.fromEntries(filterKeys.map((key) => [key, searchParams.get(paramPrefix + key) ?? ''])) as Record<TFilter, string>,
    [searchParams, filterKeys, paramPrefix],
  )

  const query = useMemo<PageQuery>(
    () => ({ page, pageSize, search, sortBy, sortDesc }),
    [page, pageSize, search, sortBy, sortDesc],
  )

  const isFiltered = search !== '' || Object.values<string>(filters).some(Boolean)

  const onPaginationChange = useCallback<OnChangeFn<PaginationState>>(
    (updater) => {
      const next = functionalUpdate(updater, pagination)

      update({
        page: next.pageIndex > 0 ? String(next.pageIndex + 1) : null,
        size: next.pageSize !== defaultPageSize ? String(next.pageSize) : null,
      })
    },
    [pagination, defaultPageSize, update],
  )

  const onSortingChange = useCallback<OnChangeFn<SortingState>>(
    (updater) => {
      const [next] = functionalUpdate(updater, sorting)

      update({ sort: next?.id ?? null, order: next?.desc ? 'desc' : null, page: null })
    },
    [sorting, update],
  )

  const onSearchChange = useCallback(
    (value: string) => {
      // Replace, so typing doesn't add a history entry per search.
      update({ q: value.trim() || null, page: null }, true)
    },
    [update],
  )

  const clampPage = useCallback(
    (pageCount: number) => {
      if (pageCount > 0 && page > pageCount) {
        // Replace, or Back would return to the out-of-range page and bounce forward again.
        update({ page: pageCount > 1 ? String(pageCount) : null }, true)
      }
    },
    [page, update],
  )

  const setFilters = useCallback(
    (changes: Partial<Record<TFilter, string | null>>) => {
      update({ ...(changes as ParamChanges), page: null })
    },
    [update],
  )

  return {
    query,
    filters,
    pagination,
    sorting,
    search,
    isFiltered,
    pageSizeOptions,
    onPaginationChange,
    onSortingChange,
    onSearchChange,
    clampPage,
    setFilters,
  }
}

/**
 * After a delete empties the last page, or from a stale link, moves to the real last page. Waits for
 * the current page's own data: placeholder data from the previous page has the wrong count.
 */
export function useClampPage({ clampPage }: Pick<DataTableState, 'clampPage'>, pageCount: number, hasCurrentData: boolean) {
  useEffect(() => {
    if (hasCurrentData) {
      clampPage(pageCount)
    }
  }, [hasCurrentData, pageCount, clampPage])
}

function parsePositiveInt(value: string | null): number | null {
  const parsed = Number(value)

  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}
