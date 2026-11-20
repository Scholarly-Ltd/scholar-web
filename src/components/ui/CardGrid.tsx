import { clsx } from 'clsx'
import type { Key, ReactNode } from 'react'
import { PROGRESS_MESSAGES } from '@/constants/messages'

const DEFAULT_COLUMNS = 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

const DEFAULT_SKELETONS = 4

interface CardGridProps<TItem> {
  // Names the list for screen readers: "Examination boards".
  label: string
  items: readonly TItem[] | undefined
  isPending: boolean
  // The load failed: the query client's toast reports it (with Try again), so the grid shows nothing.
  error: unknown
  getKey: (item: TItem) => Key
  renderItem: (item: TItem) => ReactNode
  // One placeholder card, repeated while the list loads.
  skeleton: ReactNode
  skeletonCount?: number
  emptyState: ReactNode
  // Column classes from `sm:` up, for cards that need more room than the default.
  columns?: string
  // The items shown are the previous results while new ones load.
  stale?: boolean
}

/**
 * A responsive grid of cards with the list's loading and empty states.
 */
export function CardGrid<TItem>({
  label,
  items,
  isPending,
  error,
  getKey,
  renderItem,
  skeleton,
  skeletonCount = DEFAULT_SKELETONS,
  emptyState,
  columns = DEFAULT_COLUMNS,
  stale = false,
}: CardGridProps<TItem>) {
  const gridClasses = clsx('grid grid-cols-1 gap-5', columns)

  if (isPending) {
    return (
      <div role="status" className={gridClasses}>
        <span className="sr-only">{PROGRESS_MESSAGES.loadingItems(label)}</span>
        {Array.from({ length: skeletonCount }, (_, index) => (
          <div key={index} className="grid min-w-0">
            {skeleton}
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return null
  }

  if (!items?.length) {
    return <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white">{emptyState}</div>
  }

  return (
    <ul aria-label={label} aria-busy={stale} className={clsx(gridClasses, 'transition-opacity duration-200', stale && 'opacity-60')}>
      {items.map((item) => (
        // A grid item stretches, so every card in a row is as tall as the tallest.
        <li key={getKey(item)} className="grid min-w-0">
          {renderItem(item)}
        </li>
      ))}
    </ul>
  )
}
