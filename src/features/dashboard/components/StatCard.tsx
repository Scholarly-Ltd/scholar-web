import { clsx } from 'clsx'
import type { CSSProperties } from 'react'
import { useCountUp } from '@/hooks/useCountUp'
import { STATS_COUNT_DELAY } from '../constants'
import type { Stat } from '../types/dashboard.types'

const accents: Record<NonNullable<Stat['accent']>, string> = {
  violet: 'border-violet-400/20 bg-violet-500/12 text-violet-300',
  orange: 'border-orange-400/20 bg-orange-500/12 text-orange-300',
  emerald: 'border-emerald-400/20 bg-emerald-500/12 text-emerald-300',
}

interface StatCardProps extends Stat {
  className?: string
  style?: CSSProperties
}

export function StatCard({ label, value, hint, icon: Icon, accent = 'violet', className, style }: StatCardProps) {
  const shown = useCountUp(value, STATS_COUNT_DELAY)

  return (
    <article className={clsx('glass-panel @container relative h-full overflow-hidden rounded-2xl', className)} style={style}>
      <div aria-hidden className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      <div className="flex flex-col gap-4 p-4 @[13rem]:flex-row-reverse @[13rem]:items-start @[13rem]:justify-between @[13rem]:p-5">
        <div className={clsx('w-fit shrink-0 rounded-xl border p-2.5', accents[accent])}>
          <Icon aria-hidden className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-slate-400">{label}</p>
          <p className="mt-1.5 text-3xl leading-none font-medium tracking-tight text-white tabular-nums">{shown.toLocaleString()}</p>
          {hint && <p className="mt-2 text-[11px] leading-4 text-slate-500">{hint}</p>}
        </div>
      </div>
    </article>
  )
}
