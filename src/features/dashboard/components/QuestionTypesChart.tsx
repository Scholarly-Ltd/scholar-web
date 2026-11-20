import { Pie, PieChart, Tooltip } from 'recharts'
import { FIELD_LABELS } from '@/constants/labels'

interface QuestionTypesChartProps {
  mcqs: number
  shortQuestions: number
  longQuestions: number
}

interface Segment {
  label: string
  value: number
  fill: string
}

const SIZE = 192

/**
 * Share of the question bank by type: a donut with the total in the middle and a legend
 * that names every segment with its count and percentage.
 */
export function QuestionTypesChart({ mcqs, shortQuestions, longQuestions }: QuestionTypesChartProps) {
  const segments: Segment[] = [
    { label: 'MCQs', value: mcqs, fill: 'var(--color-chart-1)' },
    { label: 'Short questions', value: shortQuestions, fill: 'var(--color-chart-2)' },
    { label: 'Long questions', value: longQuestions, fill: 'var(--color-chart-3)' },
  ]

  const total = mcqs + shortQuestions + longQuestions
  const percent = (value: number) => (total > 0 ? Math.round((value / total) * 100) : 0)

  return (
    <section className="@container rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="text-base font-semibold text-gray-900">{FIELD_LABELS.questions}</h2>

      {total === 0 ? (
        <p className="py-14 text-center text-sm text-gray-500">No questions yet.</p>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-6 @[28rem]:flex-row">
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
                innerRadius={64}
                outerRadius={90}
                startAngle={90}
                endAngle={-270}
                cornerRadius={4}
                // A 2px white gap between segments.
                stroke="#fff"
                strokeWidth={2}
                rootTabIndex={-1}
              />
              <Tooltip
                cursor={false}
                content={({ active, payload }) => {
                  const segment = payload?.[0]?.payload as Segment | undefined

                  if (!active || !segment) {
                    return null
                  }

                  return (
                    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-lg">
                      <p className="flex items-center gap-2 text-gray-600">
                        <span aria-hidden className="size-2.5 rounded-full" style={{ background: segment.fill }} />
                        {segment.label}
                      </p>
                      <p className="mt-0.5 font-medium text-gray-900 tabular-nums">
                        {segment.value.toLocaleString()} <span className="font-normal text-gray-500">({percent(segment.value)}%)</span>
                      </p>
                    </div>
                  )
                }}
              />
            </PieChart>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-semibold text-gray-900 tabular-nums">{total.toLocaleString()}</span>
              <span className="text-xs text-gray-500">questions</span>
            </div>
          </div>

          <ul className="w-full flex-1 space-y-3">
            {segments.map((segment) => (
              <li key={segment.label} className="flex items-center justify-between gap-4 text-sm">
                <span className="flex items-center gap-2 text-gray-600">
                  <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: segment.fill }} />
                  {segment.label}
                </span>
                <span className="font-medium text-gray-900 tabular-nums">
                  {segment.value.toLocaleString()}
                  <span className="ml-2 inline-block w-10 text-right font-normal text-gray-500">{percent(segment.value)}%</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
