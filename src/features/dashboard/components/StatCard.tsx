import { clsx } from 'clsx'
import type { CSSProperties } from 'react'
import { useCountUp } from '@/hooks/useCountUp'
import { STATS_COUNT_DELAY } from '../constants'
import type { Stat } from '../types/dashboard.types'
import { TrendBadge } from './TrendBadge'

const accents: Record<NonNullable<Stat['accent']>, string> = {
  violet: 'bg-brand-50 text-brand-600',
  orange: 'bg-orange-50 text-orange-600',
  emerald: 'bg-emerald-50 text-emerald-600',
}

interface StatCardProps extends Stat {
  className?: string
  style?: CSSProperties
}

export function StatCard({ label, value, hint, trend, icon: Icon, accent = 'violet', className, style }: StatCardProps) {
  const shown = useCountUp(value, STATS_COUNT_DELAY)

  return (
    <article className={clsx('@container h-full rounded-xl border border-gray-200 bg-white', className)} style={style}>
      <div className="flex flex-col gap-4 p-4 @[13rem]:flex-row-reverse @[13rem]:items-start @[13rem]:justify-between @[13rem]:p-5">
        <div className={clsx('w-fit shrink-0 rounded-lg p-2.5', accents[accent])}>
          <Icon aria-hidden className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-gray-500">{label}</p>
          <p className="mt-1.5 text-3xl leading-none font-medium tracking-tight text-gray-900 tabular-nums">{shown.toLocaleString()}</p>
          {trend && <TrendBadge {...trend} />}
          {hint && <p className="mt-2 text-[11px] leading-4 text-gray-500">{hint}</p>}
        </div>
      </div>
    </article>
  )
}
