import { clsx } from 'clsx'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { STATS_COUNT_DELAY } from '../constants'
import type { Trend } from '../types/dashboard.types'

/**
 * The period's additions against the period before, as a percentage: a green rising line, a red falling
 * line, or a plain 0% when they're equal. The line draws itself as the card's number counts up.
 */
export function TrendBadge({ current = 0, previous = 0 }: Trend) {
  const change = current - previous
  const TrendIcon = change > 0 ? TrendingUp : TrendingDown

  return (
    <p
      className={clsx(
        'mt-2 flex items-center gap-1 text-xs font-semibold tabular-nums',
        change > 0 && 'text-emerald-700',
        change < 0 && 'text-red-600',
        change === 0 && 'text-gray-500',
      )}
    >
      {change !== 0 && (
        <>
          {/* Keyed by the figures, so choosing another period plays it again. */}
          <TrendIcon
            key={`${current}/${previous}`}
            aria-hidden
            className={clsx('size-4', change > 0 ? 'trend-up' : 'trend-down')}
            style={{ animationDelay: `${STATS_COUNT_DELAY}ms` }}
            strokeWidth={2.5}
          />
          <span className="sr-only">{change > 0 ? 'Up' : 'Down'}</span>
        </>
      )}
      {formatPercent(changeRatio(current, previous))}%
    </p>
  )
}

// Growth from zero has no true percentage; it counts as 100%.
function changeRatio(current: number, previous: number) {
  if (previous === 0) {
    return current === 0 ? 0 : 1
  }

  return Math.abs(current - previous) / previous
}

// One decimal below 10%, so a small change doesn't round to 0%.
function formatPercent(ratio: number) {
  const percent = ratio * 100
  return (percent < 10 ? Math.round(percent * 10) / 10 : Math.round(percent)).toLocaleString()
}
