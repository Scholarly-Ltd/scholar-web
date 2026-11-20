import { clsx } from 'clsx'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { useId } from 'react'
import { A11Y_LABELS, PAGINATION_TEXT } from '@/constants/labels'
import { Button } from './Button'
import { BUTTON_SIZES, BUTTON_VARIANTS } from './variants'

interface PaginationProps {
  page: number
  pageCount: number
  pageSize: number
  totalCount: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
  pageSizeOptions?: readonly number[]
  disabled?: boolean
}

export function Pagination({
  page,
  pageCount,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions,
  disabled = false,
}: PaginationProps) {
  const pageSizeId = useId()
  const lastPage = Math.max(pageCount, 1)
  const first = totalCount === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, totalCount)
  const canGoBack = !disabled && page > 1
  const canGoForward = !disabled && page < lastPage

  return (
    <nav
      aria-label={A11Y_LABELS.pagination}
      className="flex shrink-0 flex-col gap-3 border-t border-gray-100 px-4 py-3 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <p aria-live="polite">
          {totalCount === 0 ? (
            PAGINATION_TEXT.noResults
          ) : (
            <>
              {PAGINATION_TEXT.showing} <span className="font-medium text-gray-900">{first}</span>–
              <span className="font-medium text-gray-900">{last}</span> {PAGINATION_TEXT.of}{' '}
              <span className="font-medium text-gray-900">{totalCount}</span>
            </>
          )}
        </p>

        {onPageSizeChange && pageSizeOptions && (
          <div className="flex items-center gap-2">
            <label htmlFor={pageSizeId}>{PAGINATION_TEXT.rowsPerPage}</label>
            <select
              id={pageSizeId}
              value={pageSize}
              disabled={disabled}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              className="rounded-lg border border-gray-300 bg-white py-1 pr-7 pl-2 text-sm text-gray-900 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 focus:outline-none"
            >
              {pageSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant={BUTTON_VARIANTS.ghost}
          size={BUTTON_SIZES.icon}
          aria-label={A11Y_LABELS.firstPage}
          disabled={!canGoBack}
          onClick={() => onPageChange(1)}
        >
          <ChevronsLeft aria-hidden className="size-4" />
        </Button>
        <Button
          variant={BUTTON_VARIANTS.ghost}
          size={BUTTON_SIZES.icon}
          aria-label={A11Y_LABELS.previousPage}
          disabled={!canGoBack}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft aria-hidden className="size-4" />
        </Button>

        <ol className="hidden items-center gap-1 sm:flex">
          {pageItems(page, lastPage).map((item, index) =>
            item === 'gap' ? (
              <li key={`gap-${index}`} aria-hidden className="px-1 text-gray-400">
                …
              </li>
            ) : (
              <li key={item}>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`Page ${item}`}
                  aria-current={item === page ? 'page' : undefined}
                  onClick={() => onPageChange(item)}
                  className={clsx(
                    'min-w-9 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:cursor-not-allowed',
                    item === page ? 'bg-brand-600 text-white' : 'text-gray-700 hover:bg-gray-100',
                  )}
                >
                  {item}
                </button>
              </li>
            ),
          )}
        </ol>
        <span className="px-2 sm:hidden">
          {PAGINATION_TEXT.page} {page} {PAGINATION_TEXT.of} {lastPage}
        </span>

        <Button
          variant={BUTTON_VARIANTS.ghost}
          size={BUTTON_SIZES.icon}
          aria-label={A11Y_LABELS.nextPage}
          disabled={!canGoForward}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight aria-hidden className="size-4" />
        </Button>
        <Button
          variant={BUTTON_VARIANTS.ghost}
          size={BUTTON_SIZES.icon}
          aria-label={A11Y_LABELS.lastPage}
          disabled={!canGoForward}
          onClick={() => onPageChange(lastPage)}
        >
          <ChevronsRight aria-hidden className="size-4" />
        </Button>
      </div>
    </nav>
  )
}

/**
 * First, last, and the current page with its neighbours, e.g. 1 … 4 5 6 … 10.
 */
function pageItems(page: number, pageCount: number): Array<number | 'gap'> {
  const shown = new Set([1, pageCount, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pageCount))
  const sorted = [...shown].sort((a, b) => a - b)
  const items: Array<number | 'gap'> = []

  for (const [index, current] of sorted.entries()) {
    const previous = sorted[index - 1]

    if (previous !== undefined && current - previous === 2) {
      // One skipped page takes the same room as a gap marker, so show it.
      items.push(previous + 1)
    } else if (previous !== undefined && current - previous > 2) {
      items.push('gap')
    }

    items.push(current)
  }

  return items
}
