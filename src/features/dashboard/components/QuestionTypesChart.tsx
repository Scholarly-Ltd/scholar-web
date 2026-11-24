import { clsx } from 'clsx'
import type { CSSProperties } from 'react'
import { Pie, PieChart, Tooltip } from 'recharts'
import { useCountUp } from '@/hooks/useCountUp'
import { CHART_GROW_DELAY } from '../constants'

// The donut sweeps round and the bars grow as the chart arrives (see ENTRANCE_BEATS).
const GROW_DURATION = 700
const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A figure in the chart, counting up as the chart arrives.
 */
function CountUp({ value }: { value: number }) {
  return useCountUp(value, CHART_GROW_DELAY).toLocaleString()
}

interface QuestionTypesChartProps {
  mcqs: number
  shortQuestions: number
  longQuestions: number
  className?: string
  style?: CSSProperties
}

interface Segment {
  label: string
  value: number
  fill: string
}

const SIZE = 208

export function QuestionTypesChart({ mcqs, shortQuestions, longQuestions, className, style }: QuestionTypesChartProps) {
  const segments: Segment[] = [
    { label: 'MCQs', value: mcqs, fill: 'var(--color-chart-1)' },
    { label: 'Short questions', value: shortQuestions, fill: 'var(--color-chart-2)' },
    { label: 'Long questions', value: longQuestions, fill: 'var(--color-chart-3)' },
  ]

  const total = mcqs + shortQuestions + longQuestions
  const percent = (value: number) => (total > 0 ? Math.round((value / total) * 100) : 0)

  return (
    <section className={clsx('glass-panel @container relative overflow-hidden rounded-2xl p-5 sm:p-6', className)} style={style}>
      <div aria-hidden className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-base font-semibold text-white">Question bank</h1>
            <p className="mt-1 text-xs text-slate-500">Distribution by question type</p>
          </div>
          <span className="rounded-full border border-white/8 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-400 tabular-nums">
            <CountUp value={total} /> total
          </span>
        </div>

        {total === 0 ? (
          <p className="py-20 text-center text-sm text-slate-500">No questions yet.</p>
        ) : (
          <div className="mt-7 flex flex-col items-center gap-8 @[32rem]:flex-row @[32rem]:gap-10">
            <div
              role="img"
              aria-label={segments.map((s) => `${s.label}: ${s.value.toLocaleString()}`).join(', ')}
              // Recharts still makes each segment click-focusable (tabindex -1); hide the focus box it draws.
              className="relative shrink-0 [&_*:focus]:outline-none"
              style={{ width: SIZE, height: SIZE }}
            >
              {/* Not focusable: clicking a segment drew a focus box, and the label and legend already give the numbers. */}
              <PieChart width={SIZE} height={SIZE} accessibilityLayer={false}>
                <Pie
                  data={segments}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={70}
                  outerRadius={96}
                  startAngle={90}
                  endAngle={-270}
                  cornerRadius={6}
                  stroke="#12131a"
                  strokeWidth={4}
                  rootTabIndex={-1}
                  isAnimationActive={!reducedMotion}
                  animationBegin={CHART_GROW_DELAY}
                  animationDuration={GROW_DURATION}
                  animationEasing="ease-out"
                />
                <Tooltip
                  cursor={false}
                  content={({ active, payload }) => {
                    const segment = payload?.[0]?.payload as Segment | undefined

                    if (!active || !segment) {
                      return null
                    }

                    return (
                      <div className="glass-panel glass-elevated rounded-xl px-3 py-2 text-sm">
                        <p className="flex items-center gap-2 text-slate-300">
                          <span aria-hidden className="size-2.5 rounded-full" style={{ background: segment.fill }} />
                          {segment.label}
                        </p>
                        <p className="mt-0.5 font-medium text-white tabular-nums">
                          {segment.value.toLocaleString()} <span className="font-normal text-slate-500">({percent(segment.value)}%)</span>
                        </p>
                      </div>
                    )
                  }}
                />
              </PieChart>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-semibold tracking-tight text-white tabular-nums">
                  <CountUp value={total} />
                </span>
                <span className="mt-1 text-[11px] tracking-wide text-slate-500 uppercase">questions</span>
              </div>
            </div>

            <ul className="w-full flex-1 space-y-3">
              {segments.map((segment) => (
                <li key={segment.label} className="rounded-2xl border border-white/6 bg-black/10 p-3.5">
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2.5 text-xs font-medium text-slate-300">
                      <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: segment.fill }} />
                      {segment.label}
                    </span>
                    <span className="text-sm font-semibold text-white tabular-nums">
                      <CountUp value={segment.value} />
                      <span className="ml-2 inline-block w-10 text-right text-xs font-normal text-slate-500">
                        {percent(segment.value)}%
                      </span>
                    </span>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/6">
                    <div
                      aria-hidden
                      className="grow-x h-full rounded-full"
                      style={{ width: `${percent(segment.value)}%`, background: segment.fill, animationDelay: `${CHART_GROW_DELAY}ms` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
