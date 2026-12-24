import { clsx } from 'clsx'
import { Building2, CircleCheck, FileQuestion, FileStack, FileText, GraduationCap, Users } from 'lucide-react'
import { type CSSProperties, lazy, Suspense, useState } from 'react'
import { type DateRange, DateRangePicker } from '@/components/ui/DateRangePicker'
import { PageSpinner } from '@/components/ui/Spinner'
import { FIELD_LABELS, PAGE_TITLES } from '@/constants/labels'
import { ENTRANCE_BEATS, PastPaperCoverageHeatmap, type Stat, StatCard, useDashboard } from '@/features/dashboard'
import { useAuth } from '@/hooks/useAuth'
import { usePermissions } from '@/hooks/usePermissions'
import { PageHeader } from '@/layouts/components/PageHeader'

// The chart library is most of this page's code, so it loads separately: the stat cards don't wait
// for it. The download starts with the page, alongside the dashboard request, not after it.
const chartModule = import('@/features/dashboard/components/QuestionTypesChart')
const QuestionTypesChart = lazy(() => chartModule.then((module) => ({ default: module.QuestionTypesChart })))

export function DashboardPage() {
  const { user } = useAuth()
  const [range, setRange] = useState<DateRange | null>(null)
  const { data, isPending, isPlaceholderData, error } = useDashboard(range)
  // Past papers are for admins; teachers can't open them.
  const { isAdmin } = usePermissions()

  const greeting = user?.fullName ? `Welcome back, ${user.fullName}` : 'Welcome back'

  const dateFilter = <DateRangePicker value={range} onChange={setRange} />

  if (isPending) {
    return <PageSpinner />
  }

  if (error) {
    // Reported by the query client's toast, with Try again; the page keeps its heading.
    return <PageHeader title={greeting} documentTitle={PAGE_TITLES.dashboard} actions={dateFilter} />
  }

  const totalInstitutes = data.totalInstitutes ?? 0
  const activeInstitutes = data.activeInstitutes ?? 0
  const totalStudents = data.totalStudents ?? 0
  const totalPapers = data.totalTests ?? 0
  // With a period chosen, its count is the value itself.
  const papersHint = range ? undefined : `${data.testsThisMonth ?? 0} this month`

  const stats: Stat[] = data.isSuperAdmin
    ? [
        {
          label: FIELD_LABELS.institutes,
          value: totalInstitutes,
          trend: data.instituteTrend,
          icon: Building2,
          accent: 'violet',
        },
        { label: 'Active institutes', value: activeInstitutes, icon: CircleCheck, accent: 'emerald' },
        { label: FIELD_LABELS.students, value: totalStudents, trend: data.studentTrend, icon: GraduationCap, accent: 'violet' },
        { label: FIELD_LABELS.questions, value: data.totalQuestions ?? 0, icon: FileQuestion, accent: 'orange' },
        { label: 'Papers', value: totalPapers, hint: papersHint, icon: FileText, accent: 'orange' },
        { label: 'Past papers', value: data.totalPastPapers ?? 0, icon: FileStack, accent: 'violet' },
      ]
    : [
        {
          label: FIELD_LABELS.students,
          value: totalStudents,
          trend: data.studentTrend,
          icon: GraduationCap,
          accent: 'violet',
        },
        { label: FIELD_LABELS.teachers, value: data.totalTeachers ?? 0, icon: Users, accent: 'orange' },
        { label: 'Papers', value: totalPapers, hint: papersHint, icon: FileText, accent: 'orange' },
        { label: FIELD_LABELS.questions, value: data.totalQuestions ?? 0, icon: FileQuestion, accent: 'emerald' },
      ]

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <div className="enter-content" style={enterBeat(ENTRANCE_BEATS.heading)}>
        <PageHeader
          title={greeting}
          documentTitle={PAGE_TITLES.dashboard}
          description={range ? 'Added in the selected period.' : 'Your academic activity.'}
          actions={dateFilter}
        />
      </div>

      <div
        aria-busy={isPlaceholderData}
        className={clsx(
          'grid gap-2.5 sm:grid-cols-2 sm:gap-3',
          isPlaceholderData && 'opacity-60',
          stats.length > 4 ? 'lg:grid-cols-3 2xl:grid-cols-6' : 'xl:grid-cols-4',
        )}
      >
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} className="enter-content" style={enterBeat(ENTRANCE_BEATS.stats)} />
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Suspense fallback={<ChartPlaceholder title={FIELD_LABELS.questions} />}>
          <QuestionTypesChart
            mcqs={data.totalMcqs ?? 0}
            shortQuestions={data.totalShortQuestions ?? 0}
            longQuestions={data.totalLongQuestions ?? 0}
            className="enter-content"
            style={enterBeat(ENTRANCE_BEATS.chart)}
          />
        </Suspense>
        {isAdmin && (
          <PastPaperCoverageHeatmap
            coverage={data.pastPaperCoverage ?? []}
            className="enter-content"
            style={enterBeat(ENTRANCE_BEATS.chart)}
          />
        )}
      </div>
    </div>
  )
}

/**
 * A block's beat in the dashboard's entrance (ENTRANCE_BEATS, animated by .enter-content).
 */
function enterBeat(beat: number): CSSProperties {
  return { '--enter-i': beat } as CSSProperties
}

function ChartPlaceholder({ title }: { title: string }) {
  return (
    <section
      role="status"
      className="enter-content rounded-xl border border-gray-200 bg-white p-5 sm:p-6"
      style={enterBeat(ENTRANCE_BEATS.chart)}
    >
      <h2 className="text-base font-semibold text-gray-900">{title}</h2>
      <div className="mt-6 h-64 skeleton rounded-lg bg-gray-100" />
      <span className="sr-only">Loading chart…</span>
    </section>
  )
}
